import { useState } from 'react'
import ItemCard from './ItemCard.jsx'
import LocationManager from './LocationManager.jsx'

function StockList({
  items,
  today,
  onChangeQuantity,
  onChangeExpiry,
  onDelete,
  onRename,
  onToggleConsumable,
  onChangeMinQuantity,
  onChangeLocation,
  locations,
  onAddLocation,
  onRenameLocation,
  onDeleteLocation,
}) {
  // 지금 선택된 위치 (처음엔 '전체')
  const [selected, setSelected] = useState('all')
  // 관리 모드인지 (켜면 물건마다 삭제 버튼이 보임)
  const [manageMode, setManageMode] = useState(false)
  // 이름 고치는 중인 물건의 id (없으면 null)
  const [renamingId, setRenamingId] = useState(null)
  // 관리 모드에서 구역 관리 칸을 열었는지
  const [showLocations, setShowLocations] = useState(false)

  // 위치 필터 버튼 목록: 맨 앞에 '전체'를 붙이기
  const filters = [{ value: 'all', label: '전체' }, ...locations]

  // 관리 ↔ 완료 바꾸기. 바꿀 때마다 이름 고치던 칸, 구역 관리 칸은 닫기
  function toggleManageMode() {
    setManageMode(!manageMode)
    setRenamingId(null)
    setShowLocations(false)
  }

  // 구역 삭제. 지금 보고 있던 구역이 지워지면 '전체'로 돌아가기
  function handleDeleteLocation(value) {
    onDeleteLocation(value)
    if (selected === value) setSelected('all')
  }

  // '전체'면 모두, 아니면 선택한 위치의 물건만 남기기
  const filteredItems =
    selected === 'all' ? items : items.filter((item) => item.location === selected)

  return (
    <div>
      <div className="filter">
        {filters.map((loc) => (
          <button
            key={loc.value}
            className={selected === loc.value ? 'active' : ''}
            onClick={() => setSelected(loc.value)}
          >
            {loc.label}
          </button>
        ))}
        {/* 관리 버튼도 구역 버튼과 같은 줄·같은 크기로 (창 크기를 바꿔도 혼자 움직이지 않게) */}
        {/* 누를 때마다 켜고 끄기. 관리 모드에서는 구역 관리 버튼도 */}
        <button className="manage-button" onClick={toggleManageMode}>
          {manageMode ? '완료' : '관리'}
        </button>
        {manageMode && (
          <button className="manage-button" onClick={() => setShowLocations(!showLocations)}>
            {showLocations ? '구역 관리 닫기' : '구역 관리'}
          </button>
        )}
      </div>

      {manageMode && showLocations && (
        <LocationManager
          locations={locations}
          items={items}
          onAdd={onAddLocation}
          onRename={onRenameLocation}
          onDelete={handleDeleteLocation}
        />
      )}

      {/* 영수증 표 머리: NO ITEM ······ QTY */}
      {filteredItems.length > 0 && (
        <p className="column-header">
          <span>NO ITEM</span>
          <span>{manageMode ? 'EDIT' : 'QTY'}</span>
        </p>
      )}

      <ul className="item-list">
        {/* map의 두 번째 값 index: 0, 1, 2... 순서 번호 */}
        {filteredItems.map((item, index) => (
          <ItemCard
            key={item.id}
            no={index + 1}
            item={item}
            today={today}
            onChangeQuantity={onChangeQuantity}
            onChangeExpiry={onChangeExpiry}
            manageMode={manageMode}
            onDelete={onDelete}
            onRename={onRename}
            onToggleConsumable={onToggleConsumable}
            onChangeMinQuantity={onChangeMinQuantity}
            onChangeLocation={onChangeLocation}
            locations={locations}
            renaming={renamingId === item.id}
            onStartRename={setRenamingId}
            onEndRename={() => setRenamingId(null)}
          />
        ))}
      </ul>

      {/* 이 구역에 물건이 없을 때 (새로 만든 구역 등) */}
      {filteredItems.length === 0 && <p className="empty">이 구역에는 아직 물건이 없어요</p>}
    </div>
  )
}

export default StockList
