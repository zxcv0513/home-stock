import { useState } from 'react'
import { toast, ask } from '../feedback.js'
import ExpiryPicker from './ExpiryPicker.jsx'

// 오늘부터 유통기한까지 며칠 남았는지 계산 (지났으면 음수)
// today: App이 들고 있는 오늘 날짜 '2026-12-01' (자정이 지나면 App이 바꿔줌)
function getDaysLeft(expiry, today) {
  const start = new Date(today + 'T00:00:00') // 오늘 0시
  const end = new Date(expiry + 'T00:00:00') // 유통기한 날 0시
  const oneDay = 1000 * 60 * 60 * 24 // 하루를 밀리초로
  return Math.round((end - start) / oneDay)
}

// 남은 날짜를 'D-3', 'D-day', 'D+2' 글자로 바꾸기
function getDdayText(daysLeft) {
  if (daysLeft > 0) return `D-${daysLeft}`
  if (daysLeft === 0) return 'D-day'
  return `D+${-daysLeft} (지남)`
}

// 남은 날짜에 따라 색 정하기: 지남 → 빨강, 3일 이내 → 주황
function getDdayClass(daysLeft) {
  if (daysLeft < 0) return 'item-expiry expired'
  if (daysLeft <= 3) return 'item-expiry soon'
  return 'item-expiry'
}

// 물건 하나를 보여주는 카드
function ItemCard({
  no,
  item,
  today,
  onChangeQuantity,
  onChangeExpiry,
  manageMode,
  onDelete,
  onRename,
  onToggleConsumable,
  onChangeMinQuantity,
  onChangeLocation,
  locations,
  renaming,
  onStartRename,
  onEndRename,
}) {
  // 유통기한 고치는 중인지 (true면 날짜 입력칸을 보여줌)
  const [editingExpiry, setEditingExpiry] = useState(false)

  // 이름 고치는 동안 입력칸에 적힌 새 이름
  // (고치는 중인지 여부는 StockList가 들고 있고, renaming으로 받음)
  const [newName, setNewName] = useState(item.name)

  // 이름 고치기 시작: 입력칸에 지금 이름을 채워두고 열기
  function startRename() {
    setNewName(item.name)
    onStartRename(item.id)
  }

  // 저장: 빈 이름이면 막고, 아니면 바꾸고 입력칸 닫기
  function saveName() {
    if (newName.trim() === '') {
      toast('이름을 입력해 주세요')
      return
    }
    onRename(item.id, newName.trim())
    onEndRename()
  }

  // 실수로 지우지 않게 한 번 더 물어보기
  async function handleDelete() {
    if (await ask(`'${item.name}'을(를) 삭제할까요?`, '삭제')) {
      onDelete(item.id)
    }
  }

  return (
    <li className="item-card">
      {/* 순서 번호: 1 → '01' 처럼 두 자리로 */}
      <span className="item-no">{String(no).padStart(2, '0')}</span>
      <div className="item-info">
        {/* 이름: 관리 모드에서 고치는 중이면 입력칸, 아니면 그냥 이름 */}
        {renaming ? (
          <div className="name-edit">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} />
            <button onClick={saveName}>저장</button>
          </div>
        ) : (
          <p className="item-name">
            {item.name}
            {/* 소모품이 하나 남았으면 지금 쓰고 있는 것 */}
            {item.consumable && item.quantity === 1 && <span className="in-use">(사용 중)</span>}
          </p>
        )}
        {/* 유통기한: 고치는 중이면 달력, 아니면 D-day(누르면 고치기) */}
        {editingExpiry ? (
          <ExpiryPicker
            value={item.expiry}
            onChange={(text) => onChangeExpiry(item.id, text)}
            defaultOpen
            onClose={() => setEditingExpiry(false)}
          />
        ) : item.expiry ? (
          <button
            className={'text-button ' + getDdayClass(getDaysLeft(item.expiry, today))}
            onClick={() => setEditingExpiry(true)}
          >
            {getDdayText(getDaysLeft(item.expiry, today))} · {item.expiry} ✎
          </button>
        ) : (
          <button className="text-button item-expiry" onClick={() => setEditingExpiry(true)}>
            + 유통기한
          </button>
        )}

        {/* 관리 모드에서만: 최소 수량 − + (누르는 즉시 저장) */}
        {manageMode && (
          <div className="min-edit">
            <span>최소 수량</span>
            <button
              onClick={() => onChangeMinQuantity(item.id, -1)}
              disabled={item.minQuantity === 0}
            >
              −
            </button>
            <span className="min-number">{item.minQuantity}</span>
            <button onClick={() => onChangeMinQuantity(item.id, 1)}>+</button>
          </div>
        )}

        {/* 관리 모드에서만: 구역 옮기기 (고르는 즉시 저장) */}
        {manageMode && (
          <label className="min-edit">
            <span>구역</span>
            <select
              className="location-select"
              value={item.location}
              onChange={(e) => onChangeLocation(item.id, e.target.value)}
            >
              {locations.map((loc) => (
                <option key={loc.value} value={loc.value}>
                  {loc.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* 이름과 수량 사이를 잇는 점선 (영수증 느낌) */}
      <span className="leader"></span>

      {/* 관리 모드면 이름 변경·삭제 버튼, 아니면 − + 버튼 */}
      {manageMode ? (
        <div className="manage-buttons">
          {/* 소모품 체크: 켜져 있으면 1개 남았을 때 (사용 중) 표시 */}
          <label className="consumable-toggle">
            <input
              type="checkbox"
              checked={item.consumable === true}
              onChange={() => onToggleConsumable(item.id)}
            />
            소모품
          </label>
          <button className="rename-button" onClick={startRename}>
            이름 변경
          </button>
          <button className="delete-button" onClick={handleDelete}>
            삭제
          </button>
        </div>
      ) : (
        <div className="counter">
          {/* 수량이 0이면 − 버튼을 못 누르게 */}
          <button
            onClick={() => onChangeQuantity(item.id, -1)}
            disabled={item.quantity === 0}
          >
            −
          </button>
          <span>{item.quantity}</span>
          <button onClick={() => onChangeQuantity(item.id, 1)}>+</button>
        </div>
      )}
    </li>
  )
}

export default ItemCard
