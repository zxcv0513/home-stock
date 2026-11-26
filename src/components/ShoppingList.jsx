import { useState } from 'react'

// 장보기 목록: 수량이 최소 수량보다 적은 물건이 자동으로 모임
function ShoppingList({ items, onRestock }) {
  // 체크한 물건들의 id 목록
  const [checkedIds, setCheckedIds] = useState([])

  // 사야 하는 물건만 고르기
  const needItems = items.filter((item) => item.quantity < item.minQuantity)

  // 체크 켜기/끄기: 이미 있으면 빼고, 없으면 넣기
  function toggle(id) {
    if (checkedIds.includes(id)) {
      setCheckedIds(checkedIds.filter((checkedId) => checkedId !== id))
    } else {
      setCheckedIds([...checkedIds, id])
    }
  }

  // 체크한 물건들을 재고에 반영하고, 체크 목록 비우기
  function handleRestock() {
    onRestock(checkedIds)
    setCheckedIds([])
  }

  if (needItems.length === 0) {
    return <p className="empty">살 물건이 없어요 👍</p>
  }

  return (
    <div>
      <ul className="item-list">
        {needItems.map((item) => (
          <li key={item.id} className="item-card">
            <label className="shopping-item">
              <input
                type="checkbox"
                checked={checkedIds.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              {/* 체크하면 줄 긋기 */}
              <span className={checkedIds.includes(item.id) ? 'checked' : ''}>{item.name}</span>
            </label>
            <span className="item-expiry">
              남은 {item.quantity}
              {item.consumable && item.quantity === 1 && ' (사용 중)'} / 최소 {item.minQuantity}
            </span>
          </li>
        ))}
      </ul>

      {/* 영수증 합계 줄 */}
      <p className="total">
        <span>TOTAL</span>
        <span>{needItems.length}개</span>
      </p>

      {/* 체크한 게 하나도 없으면 버튼 끄기 */}
      <button className="submit-button" onClick={handleRestock} disabled={checkedIds.length === 0}>
        사 온 것 재고에 채우기 ({checkedIds.length})
      </button>
    </div>
  )
}

export default ShoppingList
