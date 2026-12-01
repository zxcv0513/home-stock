// Firestore(온라인 저장소)와 '집' 데이터를 주고받는 함수들
//
// 저장 모양
//   houses/{집 코드}  →  { items, locations, extras, members: [사용자 id, ...], names: { 사용자 id: 이름 } }
//   (members의 첫 번째 사람 = 집을 만든 사람(방장). 방장만 멤버를 내보낼 수 있음)
//   (extras: 장보기 탭에서 직접 적은 살 것 [{ id, name, location }])
//   (joinUntil: 이 시각 전까지만 집 코드로 참여 가능. 초대 버튼을 누르면 10분 뒤로 정해짐)
//   users/{사용자 id} →  { houseId: 집 코드 }   ← 나는 어느 집 사람인지
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, arrayUnion, arrayRemove, deleteField, Timestamp } from 'firebase/firestore'
import { db } from './firebase.js'

// 헷갈리는 글자(0과 O, 1과 I)는 빼고 6자리 무작위 코드 만들기
// 집 코드는 비밀번호 역할이라, 예측할 수 없는 '보안용 난수'(crypto)를 씀 (Math.random은 예측될 수 있음)
function makeHouseCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 32글자
  const numbers = crypto.getRandomValues(new Uint8Array(6)) // 0~255 사이 숫자 6개
  let code = ''
  for (const n of numbers) {
    code += letters[n % 32] // 256은 32로 딱 나눠떨어져서 모든 글자가 똑같은 확률로 나옴
  }
  return code
}

// 내가 속한 집 코드 찾기. 아직 집이 없으면 null
// async 함수: 안에서 await로 '서버 답이 올 때까지 기다리기'를 할 수 있음
export async function findMyHouseId(uid) {
  const userSnap = await getDoc(doc(db, 'users', uid))
  if (!userSnap.exists()) return null
  return userSnap.data().houseId
}

// 집 데이터 '구독'하기: 처음 한 번 + 누가(어느 기기에서든) 바꿀 때마다 onChange를 불러줌
// onChange(집 데이터, 멤버 정보) — 멤버 정보는 저장 비교에 섞이지 않게 따로 줌
// 돌려주는 함수를 부르면 구독 해제
export function listenHouse(houseId, onChange, onError) {
  return onSnapshot(
    doc(db, 'houses', houseId),
    (snap) => {
      if (!snap.exists()) return
      const data = snap.data()
      // extras는 나중에 생긴 칸이라, 예전에 만든 집에는 없을 수 있음 → 없으면 빈 목록
      onChange(
        { items: data.items, locations: data.locations, extras: data.extras || [] },
        { members: data.members, names: data.names || {} }, // names도 나중에 생긴 칸
      )
    },
    onError,
  )
}

// 새 집 만들기: 지금 가진 재고를 그대로 올리고, 나를 그 집 멤버로 기록
export async function createHouse(uid, name, items, locations, extras) {
  const houseId = makeHouseCode()
  const names = { [uid]: name } // [uid]: 변수 값을 칸 이름으로 쓰기
  await setDoc(doc(db, 'houses', houseId), { items, locations, extras, members: [uid], names })
  await setDoc(doc(db, 'users', uid), { houseId })
  return houseId
}

// 집 코드로 다른 사람의 집에 참여하기
// 아직 멤버가 아니라 집 데이터를 읽을 수는 없고, 멤버 목록에 나를 넣는 것만 할 수 있음
// (없는 집 코드면 Firestore가 거절해서 오류가 남)
export async function joinHouse(uid, name, houseId) {
  // arrayUnion: 목록에 없을 때만 끝에 추가 (이미 있으면 그대로)
  // 'names.아이디': names 안의 내 칸 하나만 바꾸기 (다른 사람 이름은 그대로)
  await updateDoc(doc(db, 'houses', houseId), {
    members: arrayUnion(uid),
    [`names.${uid}`]: name,
  })
  await setDoc(doc(db, 'users', uid), { houseId })
}

// 초대 열기: 지금부터 10분 동안만 집 코드로 참여할 수 있게 하기
// (코드가 단톡방 등에 남아 퍼져도, 10분이 지나면 그 코드로는 못 들어옴)
export function openInvite(houseId) {
  const tenMinutesLater = Timestamp.fromMillis(Date.now() + 10 * 60 * 1000)
  return updateDoc(doc(db, 'houses', houseId), { joinUntil: tenMinutesLater })
}

// 내 이름 적어두기 (names가 생기기 전에 만든·참여한 집이면 내 이름이 없어서)
export function saveMyName(houseId, uid, name) {
  return updateDoc(doc(db, 'houses', houseId), { [`names.${uid}`]: name })
}

// 멤버 내보내기 (방장만 가능, 보안 규칙이 확인함): 멤버 목록과 이름에서 빼기
export function removeMember(houseId, uid) {
  return updateDoc(doc(db, 'houses', houseId), {
    members: arrayRemove(uid),
    [`names.${uid}`]: deleteField(),
  })
}

// 내보내진 사람: '나는 이 집 사람' 기록 지우기 (안 지우면 열 때마다 못 들어가는 집을 찾아감)
export function forgetMyHouse(uid) {
  return deleteDoc(doc(db, 'users', uid))
}

// 집의 재고·구역·직접 적은 살 것 저장하기
export function saveHouse(houseId, items, locations, extras) {
  return updateDoc(doc(db, 'houses', houseId), { items, locations, extras })
}
