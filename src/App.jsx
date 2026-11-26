import { useState, useEffect } from 'react'
import StockList from './components/StockList.jsx'
import ItemForm from './components/ItemForm.jsx'
import TabBar from './components/TabBar.jsx'
import ShoppingList from './components/ShoppingList.jsx'

// localStorage에 저장할 때 쓰는 이름표
const STORAGE_KEY = 'home-stock-items'

// 처음 실행할 때 보여줄 예시 데이터 (나중에 필수템 템플릿으로 바꿀 예정)
const sampleItems = [
  { id: 1, name: '우유', location: 'fridge', quantity: 1, minQuantity: 1, expiry: '2026-11-29', consumable: true },
  { id: 2, name: '계란', location: 'fridge', quantity: 6, minQuantity: 4, expiry: '2026-12-10', consumable: false },
  { id: 3, name: '휴지', location: 'bath', quantity: 3, minQuantity: 2, expiry: '', consumable: true },
  { id: 4, name: '샴푸', location: 'bath', quantity: 1, minQuantity: 1, expiry: '', consumable: true },
  { id: 5, name: '라면', location: 'kitchen', quantity: 5, minQuantity: 2, expiry: '2027-03-01', consumable: false },
  { id: 6, name: '쌀', location: 'kitchen', quantity: 1, minQuantity: 1, expiry: '', consumable: false },
  { id: 7, name: '세제', location: 'living', quantity: 2, minQuantity: 1, expiry: '', consumable: true },
]

// 영수증에 찍을 오늘 날짜 (앱을 열 때 한 번만 계산)
const today = new Date().toLocaleDateString('ko-KR')

function App() {
  // 물건 목록은 App이 들고 있고, 필요한 컴포넌트에 props로 내려줌
  // 저장된 게 있으면 그걸 쓰고, 없으면(첫 실행) 예시 데이터로 시작
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : sampleItems
  })
  // 지금 보고 있는 탭 ('stock' / 'shopping' / 'add')
  const [tab, setTab] = useState('stock')

  // items가 바뀔 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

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

  return (
    <div className="app">
      {/* 영수증 맨 위 머리말 */}
      <header className="receipt-header">
        <h1>HOME-STOCK</h1>
        <p>*** 우리 집 재고 영수증 ***</p>
        <p>{today}</p>
      </header>

      {/* 선택된 탭의 화면만 보여주기 */}
      {tab === 'stock' && (
        <StockList
          items={items}
          onChangeQuantity={changeQuantity}
          onChangeExpiry={changeExpiry}
          onDelete={deleteItem}
          onRename={renameItem}
          onToggleConsumable={toggleConsumable}
        />
      )}
      {tab === 'shopping' && <ShoppingList items={items} onRestock={restock} />}
      {tab === 'add' && <ItemForm onAdd={addItem} />}

      <TabBar tab={tab} onChangeTab={setTab} />
    </div>
  )
}

export default App
