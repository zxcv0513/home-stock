import { useState, useEffect, useRef, useCallback } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, clearOfflineData } from '../firebase.js'
import { mergeHouse } from '../merge.js'
import { toast, ask } from '../feedback.js'
import {
  findMyHouseId,
  createHouse,
  joinHouse,
  saveHouse,
  listenHouse,
  openInvite,
  saveMyName,
  removeMember,
  forgetMyHouse,
} from '../house.js'

// 사용자 이름 (Google 계정에 이름이 없을 수도 있어서)
function nameOf(user) {
  return user.displayName || '이름 없음'
}

// '집'(Firestore의 houses 문서)과 재고를 동기화하는 커스텀 훅
// user: useAuth의 로그인 사용자 / stock: useItems가 돌려준 묶음
// 하는 일
//  - 로그인하면 내 집 찾기 → 실시간 구독 (다른 기기에서 바꿔도 바로 반영)
//  - 재고가 바뀌면 서버에 저장
//  - 집 만들기, 참여하기, 초대하기, 멤버 내보내기
export function useHouseSync(user, stock) {
  const { items, locations, extras, replaceAll, resetAll, clearSaved } = stock

  // 내가 속한 집 코드 (로그인 안 했거나 집이 없으면 null → 이 기기에만 저장)
  const [houseId, setHouseId] = useState(null)
  // 로그인했는데 집이 없는 상태 (집 만들기 화면을 보여줌)
  const [needHouse, setNeedHouse] = useState(false)
  // 집 정보를 불러오는 중
  const [loading, setLoading] = useState(false)
  // 집 멤버 정보: members[0]이 방장, names는 { 사용자 id: 이름 }
  const [people, setPeople] = useState({ members: [], names: {} })
  // 서버에서 마지막으로 받은 데이터 (글자로 바꿔서 기억). 아직 못 받았으면 ''
  const [serverData, setServerData] = useState('')
  // 다른 집에 참여할 때 합칠 내 재고 (참여 직후 그 집 데이터가 처음 오면 합치고 비움)
  // useRef: 바뀌어도 화면을 다시 그리지 않는 '메모 칸'. 구독 함수 안에서도 최신 값을 읽을 수 있음
  const pendingMerge = useRef(null)

  // 로그인 상태가 바뀔 때마다 Firebase가 알려주면:
  // 로그인했으면 내 집 찾기, 로그아웃했으면 다시 이 기기에만 저장
  useEffect(() => {
    // 내 집 코드 찾기 (실제 데이터는 아래 '실시간 구독'이 받아옴)
    async function loadHouse(uid) {
      setLoading(true)
      try {
        const myHouseId = await findMyHouseId(uid) // 답이 올 때까지 여기서 기다림
        if (myHouseId) {
          setHouseId(myHouseId) // → 구독이 시작되고, 첫 데이터가 오면 loading이 끝남
          setNeedHouse(false)
          return
        }
        setNeedHouse(true) // 아직 집이 없으면 집 만들기 화면으로
      } catch (error) {
        toast(`집 정보를 불러오지 못했어요 (${error.code})`)
      }
      setLoading(false)
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        loadHouse(currentUser.uid)
      } else {
        setHouseId(null)
        setNeedHouse(false)
      }
    })
    return unsubscribe // 화면이 사라질 때 등록 해제
  }, [])

  // 이 기기에 남은 집 재고를 지우고 '집 없음' 상태로 (로그아웃·내보내졌을 때)
  // houseId를 같이 비워야 '온라인 저장'이 빈 목록을 서버에 올리지 않음
  // (useCallback: 구독 useEffect의 의존성에 넣으려고 '같은 함수'로 유지)
  const clearHouseData = useCallback(() => {
    setHouseId(null)
    resetAll()
  }, [resetAll])

  // 집에 들어가면 실시간 구독 시작
  useEffect(() => {
    if (!houseId) return
    const unsubscribe = listenHouse(
      houseId,
      (house, info) => {
        setServerData(JSON.stringify(house)) // 서버와 같은 상태라고 기억
        // 합칠 내 재고가 있으면 합친 걸 보여줌 → 서버와 달라졌으니 '온라인 저장'이 합친 걸 올림
        const shown = pendingMerge.current ? mergeHouse(house, pendingMerge.current) : house
        pendingMerge.current = null // 한 번만 합치기
        replaceAll(shown)
        setPeople(info)
        setLoading(false)
        // 예전에 만든·참여한 집이라 내 이름이 없으면 적어두기 (방장이 누군지 알아볼 수 있게)
        const me = auth.currentUser
        if (me && !info.names[me.uid]) saveMyName(houseId, me.uid, nameOf(me)).catch(() => {})
      },
      (error) => {
        setLoading(false)
        // 읽기 규칙은 '그 집 멤버인지'만 봄 → 거절당했다 = 내보내져서 멤버가 아님
        if (error.code === 'permission-denied' && auth.currentUser) {
          toast('이 집에서 내보내졌어요. 새 집을 만들거나 초대를 받아 참여해 주세요.')
          forgetMyHouse(auth.currentUser.uid).catch(() => {})
          clearHouseData()
          setNeedHouse(true) // 집 만들기·참여 화면으로
          return
        }
        toast(`실시간 동기화가 끊겼어요 (${error.code})`)
      },
    )
    // 로그아웃하거나 집이 바뀌면 구독 해제하고, 받은 데이터 기억도 지우기
    return () => {
      unsubscribe()
      setServerData('')
      setPeople({ members: [], names: {} })
    }
    // replaceAll·clearHouseData는 항상 같은 함수라, 실제로는 houseId가 바뀔 때만 다시 구독함
  }, [houseId, replaceAll, clearHouseData])

  // 집에 들어가 있으면, 재고·구역·살 것이 바뀔 때마다 온라인에도 저장
  useEffect(() => {
    if (!houseId) return
    // 서버 데이터를 아직 못 받았으면 저장 안 함 (이 기기의 옛날 데이터로 덮어쓰지 않게)
    if (serverData === '') return
    // 방금 서버에서 받은 것과 똑같으면 저장 안 함 (받기 → 저장 → 받기... 무한 반복 막기)
    // (서버에서 받은 것과 순서까지 같아야 비교가 되니 items, locations, extras 순서로)
    if (JSON.stringify({ items, locations, extras }) === serverData) return
    saveHouse(houseId, items, locations, extras).catch((error) => {
      toast(`온라인 저장에 실패했어요 (${error.code})`)
    })
  }, [houseId, items, locations, extras, serverData])

  // 새 집 만들기: 지금 이 기기의 재고로 시작
  async function create() {
    try {
      const newHouseId = await createHouse(user.uid, nameOf(user), items, locations, extras)
      setHouseId(newHouseId)
      setNeedHouse(false)
    } catch (error) {
      toast(`집을 만들지 못했어요 (${error.code})`)
    }
  }

  // 집 코드로 다른 사람의 집에 참여하기. 성공하면 true
  // merge가 true면 지금 재고를 그 집에 합치고, false면 그 집 재고만 보게 됨
  async function join(code, merge) {
    // ' #abc123 ' → 'ABC123' (공백·#을 빼고 대문자로)
    const houseCode = code.trim().replace('#', '').toUpperCase()
    if (houseCode === '' || houseCode === houseId) return false
    try {
      await joinHouse(user.uid, nameOf(user), houseCode)
      // 참여에 성공한 다음에 합칠 재고를 기억 (실패하면 합칠 일도 없으니까)
      pendingMerge.current = merge ? { items, locations, extras } : null
      setServerData('') // 새 집 데이터를 받기 전에 지금 재고로 덮어쓰지 않게
      setHouseId(houseCode) // → 실시간 구독이 새 집으로 바뀜
      setNeedHouse(false)
      return true
    } catch (error) {
      toast(`집에 참여하지 못했어요. 코드가 틀렸거나 초대 시간(10분)이 지났어요 (${error.code})`)
      return false
    }
  }

  // 초대하기 = 집 코드 복사 + 10분 동안 참여 열기
  // 복사를 먼저 하는 이유: 사파리는 버튼을 누른 '바로 그때'만 복사를 허락해서,
  // 서버 답을 기다린 뒤에 복사하면 거절될 수 있음
  async function invite() {
    try {
      await navigator.clipboard.writeText(houseId)
      await openInvite(houseId)
      toast(`집 코드 ${houseId}를 복사했어요. 10분 안에 같이 쓸 사람이 참여해야 해요!`)
    } catch (error) {
      toast(`초대하지 못했어요 (${error.code || '복사 실패'})`)
    }
  }

  // 방장: 멤버 내보내기
  async function kick(memberUid, name) {
    if (!(await ask(`${name}님을 집에서 내보낼까요? 다시 들어오려면 새로 초대해야 해요.`, '내보내기'))) return
    try {
      await removeMember(houseId, memberUid)
    } catch (error) {
      toast(`내보내지 못했어요 (${error.code})`)
    }
  }

  // 로그아웃한 뒤: 이 기기에 남은 집 재고 복사본을 전부 지우고 페이지 새로 열기
  // (같이 쓰는 기기에서 다음 사람이 우리 집 재고를 보거나, 자기 새 집으로 복사해가지 않게)
  async function wipeDevice() {
    clearHouseData()
    clearSaved() // 페이지를 새로 열기 전에 localStorage를 직접 비움
    try {
      await clearOfflineData() // 기기에 저장된 Firestore 데이터도 지우기
    } catch {
      // 다른 탭에 앱이 열려 있으면 못 지울 수 있음 (드문 경우라 로그아웃은 그대로 진행)
    }
    location.reload() // 멈춘 Firestore를 다시 쓰려면 페이지를 새로 열어야 함
  }

  // 내가 방장(멤버 목록 첫 번째)인지
  const isOwner = user !== null && people.members[0] === user.uid

  return { houseId, needHouse, loading, people, isOwner, create, join, invite, kick, wipeDevice }
}
