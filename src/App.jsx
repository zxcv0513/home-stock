import { useState, useEffect } from 'react'
import StockList from './components/StockList.jsx'
import ItemForm from './components/ItemForm.jsx'
import TabBar from './components/TabBar.jsx'
import ShoppingList from './components/ShoppingList.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import SideMenu from './components/SideMenu.jsx'
import { defaultLocations } from './data.js'

// localStorage에 저장할 때 쓰는 이름표
const STORAGE_KEY = 'home-stock-items'
const LOCATION_KEY = 'home-stock-all-locations' // 구역 전체 (기본 + 직접 추가)
const OLD_LOCATION_KEY = 'home-stock-locations' // 예전 방식: 직접 추가한 구역만 저장

// 영수증에 찍을 오늘 날짜 (앱을 열 때 한 번만 계산)
const today = new Date().toLocaleDateString('ko-KR')

function App() {
  // 물건 목록은 App이 들고 있고, 필요한 컴포넌트에 props로 내려줌
  // 저장된 게 있으면 그걸 쓰고, 없으면(첫 실행) 빈 목록으로 시작
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  })
  // 지금 보고 있는 탭 ('stock' / 'shopping' / 'add')
  const [tab, setTab] = useState('stock')
  // 추가 탭에서 템플릿 고르기 화면을 열었는지
  const [showTemplate, setShowTemplate] = useState(false)

  // 탭 바꾸기. 다른 탭으로 가면 템플릿 화면은 닫기
  function changeTab(newTab) {
    setTab(newTab)
    setShowTemplate(false)
  }

  // items가 바뀔 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // 구역 목록 (이름 변경·삭제가 되도록 기본 구역까지 전부 저장)
  const [locations, setLocations] = useState(() => {
    const saved = localStorage.getItem(LOCATION_KEY)
    if (saved) return JSON.parse(saved)
    // 처음이면 기본 구역으로 시작 (예전 방식으로 추가해둔 구역이 있으면 뒤에 붙이기)
    const oldCustom = localStorage.getItem(OLD_LOCATION_KEY)
    return [...defaultLocations, ...(oldCustom ? JSON.parse(oldCustom) : [])]
  })

  // 구역 목록이 바뀔 때마다 저장
  useEffect(() => {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(locations))
  }, [locations])

  // 이름이 비었거나, (자기 자신 말고) 같은 이름의 구역이 이미 있으면 true
  function isBadLocationName(label, exceptValue) {
    return label === '' || locations.some((loc) => loc.label === label && loc.value !== exceptValue)
  }

  // 새 구역 추가. 성공하면 true, 이름이 잘못됐으면 false
  function addLocation(label) {
    if (isBadLocationName(label)) return false
    // value는 데이터에 저장되는 이름표라 겹치지 않게 시간으로 만들기
    setLocations([...locations, { value: 'custom-' + Date.now(), label }])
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

  // 장보기에서 체크한 물건들의 수량을 최소 수량만큼 채우기
  // (최소 수량보다 적을 때만 장보기 목록에 올라가니까, 최소 수량만큼 채우면 목록에서 빠짐)
  function restock(ids) {
    const newItems = items.map((item) =>
      ids.includes(item.id) ? { ...item, quantity: item.minQuantity } : item,
    )
    setItems(newItems)
  }

  // 새 물건을 목록 끝에 붙이고, 재고 탭으로 돌아가기
  function addItem(newItem) {
    setItems([...items, newItem])
    setTab('stock')
  }

  // 템플릿에서 고른 물건들을 한 번에 담기
  function addTemplateItems(picked) {
    const newItems = picked.map((t, index) => ({
      ...t, // name, location, minQuantity, consumable
      id: Date.now() + index, // 한 번에 여러 개라 시간이 같으니 순서 번호를 더해 id 겹침 막기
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
  }

  // 모든 물건과 구역을 지우고 처음 상태로 (물건이 0개라 템플릿 고르기 화면이 뜸)
  function resetAll() {
    if (!confirm('모든 물건과 구역을 지우고 처음 상태로 돌아갈까요? 되돌릴 수 없어요.')) return
    setItems([])
    setLocations(defaultLocations)
    setShowTemplate(false)
    setTab('stock')
  }

  // 옆 메뉴 항목 (새 기능은 여기에 한 줄씩 추가하면 됨)
  const menuItems = [
    { label: '로그인 (준비 중)', onClick: () => {}, disabled: true },
    { label: '필수템 템플릿에서 고르기', onClick: openTemplate },
    { label: '데이터 초기화', onClick: resetAll },
  ]

  return (
    <div className="app">
      {/* 영수증 맨 위 머리말 */}
      <header className="receipt-header">
        <SideMenu menuItems={menuItems} />
        <h1>HOME-STOCK</h1>
        <p>*** 우리 집 재고 영수증 ***</p>
        <p>{today}</p>
      </header>

      {/* 선택된 탭의 화면만 보여주기 */}
      {/* 물건이 하나도 없으면(첫 실행) 재고 대신 템플릿 고르기 */}
      {tab === 'stock' && items.length === 0 && (
        <TemplatePicker existingNames={[]} locations={locations} onPick={addTemplateItems} />
      )}
      {tab === 'stock' && items.length > 0 && (
        <StockList
          items={items}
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
      {tab === 'shopping' && <ShoppingList items={items} onRestock={restock} />}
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

      <TabBar tab={tab} onChangeTab={changeTab} />
    </div>
  )
}

export default App
