import { useState } from 'react'

// 장보기 목록: 수량이 최소 수량보다 적은 물건이 자동으로 모임
function ShoppingList({ items, onRestock }) {
  // 체크한 물건들의 id 목록
  const [checkedIds, setCheckedIds] = useState([])
  // 방금 복사했는지 (버튼 글자를 잠깐 '복사됐어요'로 바꾸려고)
  const [copied, setCopied] = useState(false)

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

  // 장보기 목록을 글자로 만들어서 클립보드에 복사
  function handleCopy() {
    // 예: "[장보기 목록]\n- 우유\n- 샴푸"
    const lines = needItems.map((item) => `- ${item.name}`)
    const text = ['[장보기 목록]', ...lines].join('\n')

    // 복사는 시간이 조금 걸리는 일이라, 끝나면(then) / 실패하면(catch) 할 일을 정해둠
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000) // 2초 뒤 원래 글자로
      })
      .catch(() => alert('복사에 실패했어요'))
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
            <span className="leader"></span>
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
        <span>{needItems.length} ITEMS</span>
      </p>

      <button className="copy-button" onClick={handleCopy}>
        {copied ? '복사됐어요 ✓' : '📋 목록 복사하기'}
      </button>

      {/* 체크한 게 하나도 없으면 버튼 끄기 */}
      <button className="submit-button" onClick={handleRestock} disabled={checkedIds.length === 0}>
        사 온 것 재고에 채우기 ({checkedIds.length})
      </button>
    </div>
  )
}

export default ShoppingList
