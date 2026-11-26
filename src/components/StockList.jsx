import { useState } from 'react'
import ItemCard from './ItemCard.jsx'

// 위치 필터 버튼 목록 (value는 데이터에 저장되는 값, label은 화면에 보이는 글자)
const locations = [
  { value: 'all', label: '전체' },
  { value: 'fridge', label: '냉장고' },
  { value: 'bath', label: '욕실' },
  { value: 'kitchen', label: '주방' },
  { value: 'living', label: '생활용품' },
]

function StockList({
  items,
  onChangeQuantity,
  onChangeExpiry,
  onDelete,
  onRename,
  onToggleConsumable,
}) {
  // 지금 선택된 위치 (처음엔 '전체')
  const [selected, setSelected] = useState('all')
  // 관리 모드인지 (켜면 물건마다 삭제 버튼이 보임)
  const [manageMode, setManageMode] = useState(false)
  // 이름 고치는 중인 물건의 id (없으면 null)
  const [renamingId, setRenamingId] = useState(null)

  // 관리 ↔ 완료 바꾸기. 바꿀 때마다 이름 고치던 칸은 닫기
  function toggleManageMode() {
    setManageMode(!manageMode)
    setRenamingId(null)
  }

  // '전체'면 모두, 아니면 선택한 위치의 물건만 남기기
  const filteredItems =
    selected === 'all' ? items : items.filter((item) => item.location === selected)

  return (
    <div>
      {/* 관리 버튼: 누를 때마다 켜고 끄기 */}
      <div className="list-header">
        <button className="manage-button" onClick={toggleManageMode}>
          {manageMode ? '완료' : '관리'}
        </button>
      </div>

      <div className="filter">
        {locations.map((loc) => (
          <button
            key={loc.value}
            className={selected === loc.value ? 'active' : ''}
            onClick={() => setSelected(loc.value)}
          >
            {loc.label}
          </button>
        ))}
      </div>

      <ul className="item-list">
        {filteredItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            onChangeQuantity={onChangeQuantity}
            onChangeExpiry={onChangeExpiry}
            manageMode={manageMode}
            onDelete={onDelete}
            onRename={onRename}
            onToggleConsumable={onToggleConsumable}
            renaming={renamingId === item.id}
            onStartRename={setRenamingId}
            onEndRename={() => setRenamingId(null)}
          />
        ))}
      </ul>
    </div>
  )
}

export default StockList
