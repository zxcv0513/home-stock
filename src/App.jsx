import { useState, useEffect, useRef } from 'react'
import StockList from './components/StockList.jsx'
import ItemForm from './components/ItemForm.jsx'
import TabBar from './components/TabBar.jsx'
import ShoppingList from './components/ShoppingList.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import SideMenu from './components/SideMenu.jsx'
import HouseSetup from './components/HouseSetup.jsx'
import JoinForm from './components/JoinForm.jsx'
import FontSettings from './components/FontSettings.jsx'
import { mergeHouse } from './merge.js'
import { toast, ask } from './feedback.js'
import Feedback from './components/Feedback.jsx'
import { defaultLocations, fontOptions, sizeOptions } from './data.js'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider, clearOfflineData } from './firebase.js'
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
} from './house.js'

// localStorage에 저장할 때 쓰는 이름표
const STORAGE_KEY = 'home-stock-items'
const LOCATION_KEY = 'home-stock-all-locations' // 구역 전체 (기본 + 직접 추가)
const OLD_LOCATION_KEY = 'home-stock-locations' // 예전 방식: 직접 추가한 구역만 저장
const EXTRAS_KEY = 'home-stock-extras' // 장보기 탭에서 직접 적은 살 것
const FONT_KEY = 'home-stock-font' // 글꼴·글자 크기 (이 기기에만 저장)

// 오늘 날짜 글자로 만들기. 예: '2026-11-30' (스웨덴식 날짜가 이 모양이라 빌려 씀)
function getToday() {
  return new Date().toLocaleDateString('sv-SE')
}

// 사용자 이름 (Google 계정에 이름이 없을 수도 있어서)
function nameOf(user) {
  return user.displayName || '이름 없음'
}

function App() {
  // 물건 목록은 App이 들고 있고, 필요한 컴포넌트에 props로 내려줌
  // 저장된 게 있으면 그걸 쓰고, 없으면(첫 실행) 빈 목록으로 시작
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  })
  // 구역 목록 (이름 변경·삭제가 되도록 기본 구역까지 전부 저장)
  const [locations, setLocations] = useState(() => {
    const saved = localStorage.getItem(LOCATION_KEY)
    if (saved) return JSON.parse(saved)
    // 처음이면 기본 구역으로 시작 (예전 방식으로 추가해둔 구역이 있으면 뒤에 붙이기)
    const oldCustom = localStorage.getItem(OLD_LOCATION_KEY)
    return [...defaultLocations, ...(oldCustom ? JSON.parse(oldCustom) : [])]
  })
  // 장보기 탭에서 직접 적은 살 것 [{ id, name }] (재고와 상관없는 메모)
  const [extras, setExtras] = useState(() => {
    const saved = localStorage.getItem(EXTRAS_KEY)
    return saved ? JSON.parse(saved) : []
  })
  // 글꼴·글자 크기: 서버가 아니라 이 기기에만 저장 (사람·기기마다 보기 편한 게 다르니까)
  const [font, setFont] = useState(() => {
    const saved = localStorage.getItem(FONT_KEY)
    return saved ? JSON.parse(saved) : { family: 'galmuri11', size: 'normal' }
  })
  // 글꼴·글자 크기 화면을 열었는지
  const [showFont, setShowFont] = useState(false)

  // 글꼴이 바뀔 때마다: 저장하고, 앱 전체에 적용
  useEffect(() => {
    localStorage.setItem(FONT_KEY, JSON.stringify(font))
    const family = fontOptions.find((option) => option.value === font.family) || fontOptions[0]
    const size = sizeOptions.find((option) => option.value === font.size) || sizeOptions[1]
    const html = document.documentElement // <html> 태그
    html.style.setProperty('--font', family.css) // CSS 변수 --font를 쓰는 곳이 전부 바뀜
    html.style.fontSize = `${size.px}px` // rem으로 적은 글자 크기가 전부 같이 바뀜
  }, [font])

  // 지금 보고 있는 탭 ('stock' / 'shopping' / 'add')
  const [tab, setTab] = useState('stock')
  // 오늘 날짜 (영수증 DATE, 유통기한 D-day 계산에 씀)
  // 앱을 켜둔 채 자정을 넘기면 바뀌어야 해서 state로 들고 있음
  const [today, setToday] = useState(getToday)

  // 날짜가 바뀌었는지 다시 확인하는 때
  //  1) 다음 자정: 타이머를 맞춰둠
  //  2) 화면을 다시 볼 때: 폰은 화면이 꺼지거나 다른 앱을 쓰는 동안 타이머가 멈출 수 있어서
  useEffect(() => {
    // 같은 날이면 값이 똑같아서 React가 화면을 다시 그리지 않음
    const refresh = () => setToday(getToday())

    const now = new Date()
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) // 내일 0시
    const timer = setTimeout(refresh, nextMidnight - now + 1000) // 1초 여유
    document.addEventListener('visibilitychange', refresh)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [today]) // 날짜가 바뀌면 이 함수가 다시 돌면서 '그다음 자정' 타이머를 새로 맞춤
  // 로그인한 사용자 (로그인 안 했으면 null)
  const [user, setUser] = useState(null)
  // 내가 속한 집 코드 (로그인 안 했거나 집이 없으면 null → 이 기기에만 저장)
  const [houseId, setHouseId] = useState(null)
  // 로그인했는데 집이 없는 상태 (집 만들기 화면을 보여줌)
  const [needHouse, setNeedHouse] = useState(false)
  // 집 정보를 불러오는 중
  const [loading, setLoading] = useState(false)

  // 로그인 상태가 바뀔 때마다(로그인, 로그아웃, 새로고침 후 자동 로그인) 알려달라고 Firebase에 등록
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        loadHouse(currentUser.uid) // 로그인했으면 내 집 불러오기
      } else {
        setHouseId(null) // 로그아웃하면 다시 이 기기에만 저장
        setNeedHouse(false)
      }
    })
    return unsubscribe // 화면이 사라질 때 등록 해제 (정리)
  }, [])

  // 내 집 코드 찾기 (서버 답을 기다려야 해서 async/await)
  // 실제 데이터는 아래 '실시간 구독' useEffect가 받아옴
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

  // 서버에서 마지막으로 받은 데이터 (글자로 바꿔서 기억). 아직 못 받았으면 ''
  const [serverData, setServerData] = useState('')
  // 집 멤버 정보: members[0]이 방장, names는 { 사용자 id: 이름 }
  const [people, setPeople] = useState({ members: [], names: {} })
  // 다른 집에 참여할 때 합칠 내 재고 (참여 직후 그 집 데이터가 처음 오면 합치고 비움)
  // useRef: 바뀌어도 화면을 다시 그리지 않는 '메모 칸'. 구독 함수 안에서도 최신 값을 읽을 수 있음
  const pendingMerge = useRef(null)
  // 메뉴의 '다른 집에 참여하기' 화면을 열었는지
  const [showJoin, setShowJoin] = useState(false)

  // 이 기기에 남은 집 재고를 지우고 '집 없음' 상태로 (로그아웃·내보내졌을 때)
  // houseId를 같이 비워야 '온라인 저장'이 빈 목록을 서버에 올리지 않음
  function clearHouseData() {
    setHouseId(null)
    setItems([])
    setLocations(defaultLocations)
    setExtras([])
    setTab('stock')
    // localStorage는 items 등이 바뀌면 저장해주는 useEffect가 알아서 비워줌
  }

  // 집에 들어가면 실시간 구독 시작: 다른 기기에서 바꿔도 바로 화면에 반영됨
  useEffect(() => {
    if (!houseId) return
    const unsubscribe = listenHouse(
      houseId,
      (house, info) => {
        setServerData(JSON.stringify(house)) // 서버와 같은 상태라고 기억
        // 합칠 내 재고가 있으면 합친 걸 보여줌 → 서버와 달라졌으니 '온라인 저장'이 합친 걸 올림
        const shown = pendingMerge.current ? mergeHouse(house, pendingMerge.current) : house
        pendingMerge.current = null // 한 번만 합치기
        setItems(shown.items)
        setLocations(shown.locations)
        setExtras(shown.extras)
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
  }, [houseId])

  // 새 집 만들기: 지금 이 기기의 재고로 시작
  async function handleCreateHouse() {
    try {
      const newHouseId = await createHouse(user.uid, nameOf(user), items, locations, extras)
      setHouseId(newHouseId)
      setNeedHouse(false)
    } catch (error) {
      toast(`집을 만들지 못했어요 (${error.code})`)
    }
  }

  // 집 코드로 다른 사람의 집에 참여하기
  // merge가 true면 지금 재고를 그 집에 합치고, false면 그 집 재고만 보게 됨
  async function handleJoinHouse(code, merge) {
    // ' #abc123 ' → 'ABC123' (공백·#을 빼고 대문자로)
    const houseCode = code.trim().replace('#', '').toUpperCase()
    if (houseCode === '' || houseCode === houseId) return
    try {
      await joinHouse(user.uid, nameOf(user), houseCode)
      // 참여에 성공한 다음에 합칠 재고를 기억 (실패하면 합칠 일도 없으니까)
      pendingMerge.current = merge ? { items, locations, extras } : null
      setServerData('') // 새 집 데이터를 받기 전에 지금 재고로 덮어쓰지 않게
      setHouseId(houseCode) // → 실시간 구독이 새 집으로 바뀜
      setNeedHouse(false)
      setShowJoin(false)
      setTab('stock')
    } catch (error) {
      toast(`집에 참여하지 못했어요. 코드가 틀렸거나 초대 시간(10분)이 지났어요 (${error.code})`)
    }
  }

  // 메뉴: '다른 집에 참여하기' 화면 열기
  function openJoin() {
    setShowJoin(true)
    setShowTemplate(false)
    setShowFont(false)
  }

  // 메뉴: 초대하기 = 집 코드 복사 + 10분 동안 참여 열기
  // 복사를 먼저 하는 이유: 사파리는 버튼을 누른 '바로 그때'만 복사를 허락해서,
  // 서버 답을 기다린 뒤에 복사하면 거절될 수 있음
  async function inviteMember() {
    try {
      await navigator.clipboard.writeText(houseId)
      await openInvite(houseId)
      toast(`집 코드 ${houseId}를 복사했어요. 10분 안에 같이 쓸 사람이 참여해야 해요!`)
    } catch (error) {
      toast(`초대하지 못했어요 (${error.code || '복사 실패'})`)
    }
  }

  // Google 로그인 창 띄우기 (시간이 걸리는 일이라 then/catch)
  function login() {
    signInWithPopup(auth, googleProvider).catch((error) => {
      // 사용자가 창을 그냥 닫은 경우는 실패 안내를 안 띄움
      if (error.code !== 'auth/popup-closed-by-user') {
        toast(`로그인에 실패했어요 (${error.code})`) // 오류 코드로 원인을 찾을 수 있게
      }
    })
  }

  // 로그아웃: 집 재고는 서버에 있으니, 이 기기에 남은 복사본은 지우기
  // (같이 쓰는 기기에서 다음 사람이 우리 집 재고를 보거나, 자기 새 집으로 복사해가지 않게)
  async function logout() {
    const wasInHouse = houseId !== null
    await signOut(auth) // 로그아웃이 끝날 때까지 기다림
    // 집이 없던 사람의 재고는 서버에 없고 이 기기에만 있는 거라 지우면 안 됨
    if (!wasInHouse) return
    clearHouseData()
    // 페이지를 새로 열기 전에 localStorage를 직접 비움 (자동 저장 useEffect를 기다리지 않으려고)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(LOCATION_KEY)
    localStorage.removeItem(EXTRAS_KEY)
    try {
      await clearOfflineData() // 기기에 저장된 Firestore 데이터도 지우기
    } catch {
      // 다른 탭에 앱이 열려 있으면 못 지울 수 있음 (드문 경우라 로그아웃은 그대로 진행)
    }
    location.reload() // 멈춘 Firestore를 다시 쓰려면 페이지를 새로 열어야 함
  }

  // 방장 메뉴: 멤버 내보내기
  async function kickMember(uid, name) {
    if (!(await ask(`${name}님을 집에서 내보낼까요? 다시 들어오려면 새로 초대해야 해요.`, '내보내기'))) return
    try {
      await removeMember(houseId, uid)
    } catch (error) {
      toast(`내보내지 못했어요 (${error.code})`)
    }
  }
  // 추가 탭에서 템플릿 고르기 화면을 열었는지
  const [showTemplate, setShowTemplate] = useState(false)

  // 탭 바꾸기. 다른 탭으로 가면 템플릿 화면은 닫기
  function changeTab(newTab) {
    setTab(newTab)
    setShowTemplate(false)
    setShowJoin(false)
    setShowFont(false)
  }

  // items가 바뀔 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])


  // 구역 목록이 바뀔 때마다 저장
  useEffect(() => {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(locations))
  }, [locations])

  // 직접 적은 살 것이 바뀔 때마다 저장
  useEffect(() => {
    localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras))
  }, [extras])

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

  // 이름이 비었거나, (자기 자신 말고) 같은 이름의 구역이 이미 있으면 true
  function isBadLocationName(label, exceptValue) {
    return label === '' || locations.some((loc) => loc.label === label && loc.value !== exceptValue)
  }

  // 새 구역 추가. 성공하면 true, 이름이 잘못됐으면 false
  function addLocation(label) {
    if (isBadLocationName(label)) return false
    // value는 데이터에 저장되는 이름표라 겹치지 않게 시간으로 만들기
    setLocations([...locations, { value: 'custom-' + crypto.randomUUID(), label }])
    return true
  }

  // 구역 이름 바꾸기 (물건에는 value가 저장돼 있어서 물건은 안 고쳐도 됨)
  function renameLocation(value, label) {
    if (isBadLocationName(label, value)) return false
    setLocations(locations.map((loc) => (loc.value === value ? { ...loc, label } : loc)))
    return true
  }

  // 구역 삭제 (물건이 남아 있는지는 LocationManager에서 미리 확인함)
  function deleteLocation(value) {
    setLocations(locations.filter((loc) => loc.value !== value))
  }

  // id가 같은 물건을 다른 구역으로 옮기기
  function changeLocation(id, location) {
    const newItems = items.map((item) => (item.id === id ? { ...item, location } : item))
    setItems(newItems)
  }

  // id가 같은 물건의 수량을 amount만큼 바꾸기 (+1 또는 -1)
  function changeQuantity(id, amount) {
    const newItems = items.map((item) => {
      if (item.id !== id) return item // 다른 물건은 그대로
      const newQuantity = Math.max(0, item.quantity + amount) // 0 밑으로는 안 내려가게
      // 다 쓰면(0개) 유통기한도 지우기 (다 쓴 물건의 날짜라 더 이상 의미 없음)
      const newExpiry = newQuantity === 0 ? '' : item.expiry
      return { ...item, quantity: newQuantity, expiry: newExpiry }
    })
    setItems(newItems)
  }

  // id가 같은 물건의 유통기한을 바꾸기 (지우면 '')
  function changeExpiry(id, expiry) {
    const newItems = items.map((item) => (item.id === id ? { ...item, expiry } : item))
    setItems(newItems)
  }

  // id가 같은 물건의 이름 바꾸기
  function renameItem(id, name) {
    const newItems = items.map((item) => (item.id === id ? { ...item, name } : item))
    setItems(newItems)
  }

  // id가 같은 물건의 소모품 여부를 뒤집기 (켜져 있으면 끄고, 꺼져 있으면 켜기)
  function toggleConsumable(id) {
    const newItems = items.map((item) =>
      item.id === id ? { ...item, consumable: !item.consumable } : item,
    )
    setItems(newItems)
  }

  // id가 같은 물건의 최소 수량을 amount만큼 바꾸기 (+1 또는 -1, 0 밑으로는 안 내려감)
  function changeMinQuantity(id, amount) {
    const newItems = items.map((item) =>
      item.id === id ? { ...item, minQuantity: Math.max(0, item.minQuantity + amount) } : item,
    )
    setItems(newItems)
  }

  // id가 같은 물건만 빼고 나머지로 새 목록 만들기 = 삭제
  function deleteItem(id) {
    setItems(items.filter((item) => item.id !== id))
  }

  // 장보기에서 체크한 것들을 재고에 반영하기
  // - 재고에 있던 물건: 수량을 최소 수량만큼 채우기 (그러면 장보기 목록에서 빠짐)
  // - 직접 적은 살 것: 재고에 새로 넣기 (같은 이름이 이미 있으면 그 물건 수량 +1)
  function restock(ids) {
    let newItems = items.map((item) =>
      ids.includes(item.id) ? { ...item, quantity: item.minQuantity } : item,
    )

    // 체크한 직접 적은 살 것들을 하나씩 재고에 넣기
    const boughtExtras = extras.filter((extra) => ids.includes(extra.id))
    boughtExtras.forEach((extra) => {
      const same = newItems.find((item) => item.name === extra.name)
      if (same) {
        newItems = newItems.map((item) =>
          item.id === same.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      } else {
        newItems = [
          ...newItems,
          {
            id: extra.id,
            name: extra.name,
            location: extra.location || locations[0].value, // 구역이 없던 예전 메모는 첫 구역으로
            quantity: 1,
            minQuantity: 1,
            expiry: '',
            consumable: true,
          },
        ]
      }
    })

    setItems(newItems)
    // 재고로 옮겼으니 직접 적은 목록에서는 지우기
    setExtras(extras.filter((extra) => !ids.includes(extra.id)))
  }

  // 장보기 목록에 살 것 직접 적기 (사 오면 고른 구역의 재고로 들어감)
  function addExtra(name, location) {
    setExtras([...extras, { id: crypto.randomUUID(), name, location }])
  }

  // 직접 적은 살 것 지우기 (안 사도 되게 됐을 때)
  function deleteExtra(id) {
    setExtras(extras.filter((extra) => extra.id !== id))
  }

  // 새 물건을 목록 끝에 붙이고, 재고 탭으로 돌아가기
  function addItem(newItem) {
    setItems([...items, newItem])
    setTab('stock')
  }

  // 템플릿에서 고른 물건들을 한 번에 담기
  function addTemplateItems(picked) {
    const newItems = picked.map((t) => ({
      ...t, // name, location, minQuantity, consumable
      id: crypto.randomUUID(), // 한 번에 여러 개를 만들어도 안 겹치는 무작위 id
      quantity: t.minQuantity, // 일단 '있다'고 보고 최소 수량만큼 (장보기 목록에 바로 안 올라가게)
      expiry: '',
    }))
    setItems([...items, ...newItems])
    setShowTemplate(false)
    setTab('stock')
  }

  // 추가 탭의 템플릿 고르기 화면으로 바로 가기
  function openTemplate() {
    setTab('add')
    setShowTemplate(true)
    setShowFont(false)
  }

  // 모든 물건과 구역을 지우고 처음 상태로 (물건이 0개라 템플릿 고르기 화면이 뜸)
  async function resetAll() {
    if (!(await ask('모든 물건과 구역을 지우고 처음 상태로 돌아갈까요? 되돌릴 수 없어요.', '초기화'))) return
    setItems([])
    setLocations(defaultLocations)
    setExtras([])
    setShowTemplate(false)
    setTab('stock')
  }

  // 옆 메뉴 항목 (새 기능은 여기에 한 줄씩 추가하면 됨)
  const menuItems = [
    // 로그인했으면 로그아웃, 아니면 로그인
    user
      ? { label: `로그아웃 (${user.displayName})`, onClick: logout }
      : { label: 'Google로 로그인', onClick: login },
  ]
  // 집에 들어가 있을 때만: 집 코드 공유, 다른 집 참여
  if (houseId) {
    menuItems.push({ label: `같이 쓸 사람 초대하기 (10분간 유효)`, onClick: inviteMember })
    menuItems.push({ label: '다른 집에 참여하기', onClick: openJoin })
    // 내가 방장(멤버 목록 첫 번째)이면, 나 말고 다른 멤버마다 내보내기 항목
    if (user && people.members[0] === user.uid) {
      people.members.slice(1).forEach((uid) => {
        // 이름을 아직 안 적은 멤버는 아이디 앞 6글자로 구분
        const name = people.names[uid] || `이름 모름 (${uid.slice(0, 6)})`
        menuItems.push({ label: `내보내기: ${name}`, onClick: () => kickMember(uid, name) })
      })
    }
  }
  menuItems.push({ label: '글꼴·글자 크기', onClick: () => setShowFont(true) })
  menuItems.push({ label: '필수템 템플릿에서 고르기', onClick: openTemplate })
  menuItems.push({ label: '데이터 초기화', onClick: resetAll })

  return (
    <div className="app">
      {/* 화면 안 알림(토스트)·확인 창: 어디서든 toast() / ask()로 띄움 */}
      <Feedback />
      {/* 영수증 맨 위 머리말 */}
      <header className="receipt-header">
        <SideMenu menuItems={menuItems} />
        <h1>HOME STOCK</h1>
        <p>★ 우리 집 재고 영수증 ★</p>
      </header>

      {/* 영수증 정보 줄: 왼쪽 라벨, 오른쪽 값 */}
      <div className="receipt-info">
        <p>
          <span>DATE</span>
          <span>{today}</span>
        </p>
        <p>
          <span>HOUSE NO.</span>
          {/* 집이 있으면 집 코드, 없으면 이 기기에만 저장 중 */}
          <span>{houseId ? `#${houseId}` : 'LOCAL'}</span>
        </p>
        {user && (
          <p>
            <span>OWNER</span>
            <span>{user.displayName}</span>
          </p>
        )}
      </div>

      {/* 글꼴·글자 크기 화면을 열면 그것만 보여주기 */}
      {showFont && <FontSettings font={font} onChange={setFont} onClose={() => setShowFont(false)} />}

      {/* 로그인 후: 불러오는 중이거나 집이 없으면 그 화면만 보여주기 */}
      {!showFont && loading && <p className="empty">불러오는 중...</p>}
      {!showFont && !loading && needHouse && (
        <HouseSetup
          itemCount={items.length}
          myCount={items.length + extras.length}
          onCreate={handleCreateHouse}
          onJoin={handleJoinHouse}
        />
      )}
      {/* 메뉴에서 연 '다른 집에 참여하기' 화면 */}
      {!showFont && !loading && !needHouse && showJoin && (
        <div className="house-setup">
          <h2 className="section-title">다른 집에 참여하기</h2>
          <p className="hint">받은 집 코드를 넣으면 그 집 재고를 같이 써요. (초대 후 10분 안에)</p>
          {/* 지금 집 재고는 서버의 지금 집에 그대로 있음 (이 기기 화면에서만 바뀜) */}
          <JoinForm
            myCount={items.length + extras.length}
            dropNote={`합치지 않아도 지금 재고는 지금 집(#${houseId})에 그대로 남아요.`}
            onJoin={handleJoinHouse}
          />
          <button className="copy-button" onClick={() => setShowJoin(false)}>
            취소
          </button>
        </div>
      )}
      {!showFont && !loading && !needHouse && !showJoin && (
        <>
          {/* 선택된 탭의 화면만 보여주기 */}
          {/* 물건이 하나도 없으면(첫 실행) 재고 대신 템플릿 고르기 */}
          {tab === 'stock' && items.length === 0 && (
            <TemplatePicker existingNames={[]} locations={locations} onPick={addTemplateItems} />
          )}
          {tab === 'stock' && items.length > 0 && (
            <StockList
              items={items}
              today={today}
              onChangeQuantity={changeQuantity}
              onChangeExpiry={changeExpiry}
              onDelete={deleteItem}
              onRename={renameItem}
              onToggleConsumable={toggleConsumable}
              onChangeMinQuantity={changeMinQuantity}
              onChangeLocation={changeLocation}
              locations={locations}
              onAddLocation={addLocation}
              onRenameLocation={renameLocation}
              onDeleteLocation={deleteLocation}
            />
          )}
          {tab === 'shopping' && (
            <ShoppingList
              items={items}
              extras={extras}
              locations={locations}
              onRestock={restock}
              onAddExtra={addExtra}
              onDeleteExtra={deleteExtra}
            />
          )}
          {tab === 'add' && showTemplate && (
            <TemplatePicker
              existingNames={items.map((item) => item.name)}
              locations={locations}
              onPick={addTemplateItems}
              onCancel={() => setShowTemplate(false)}
            />
          )}
          {tab === 'add' && !showTemplate && (
            <>
              <button className="template-open-button" onClick={() => setShowTemplate(true)}>
                📋 필수템 템플릿에서 고르기
              </button>
              <ItemForm onAdd={addItem} locations={locations} />
            </>
          )}

          {/* 영수증 맨 아래: 인사말 + 바코드 (꾸미기용) */}
          <footer className="receipt-footer">
            <p>THANK YOU FOR SHOPPING AT HOME</p>
            <div className="barcode"></div>
            <p className="barcode-number">{today.replaceAll('-', ' ')}</p>
          </footer>

          <TabBar tab={tab} onChangeTab={changeTab} />
        </>
      )}
    </div>
  )
}

export default App
