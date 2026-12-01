import { useState } from 'react'
import { toast } from '../feedback.js'

// 장보기 목록
// - 자동: 수량이 최소 수량보다 적은 재고
// - 직접: 위 입력칸에 적은 살 것 (extras). 사 오면 고른 구역의 재고로 들어감
function ShoppingList({ items, extras, locations, onRestock, onAddExtra, onDeleteExtra }) {
  // 체크한 물건들의 id 목록
  const [checkedIds, setCheckedIds] = useState([])
  // 방금 복사했는지 (버튼 글자를 잠깐 '복사됐어요'로 바꾸려고)
  const [copied, setCopied] = useState(false)
  // 입력칸에 적고 있는 살 것 이름
  const [newName, setNewName] = useState('')
  // 사 오면 넣을 구역 (처음엔 첫 번째 구역)
  const [newLocation, setNewLocation] = useState(locations[0].value) // 구역은 최소 1개가 항상 남아 있음

  // 사야 하는 재고만 고르기
  const needItems = items.filter((item) => item.quantity < item.minQuantity)
  // 합계 = 자동 + 직접
  const totalCount = needItems.length + extras.length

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

  // 직접 적은 살 것 지우기 (체크해둔 상태였으면 체크도 같이 풀기)
  function handleDelete(id) {
    setCheckedIds(checkedIds.filter((checkedId) => checkedId !== id))
    onDeleteExtra(id)
  }

  // 폼 제출(추가 버튼 또는 엔터): 빈 칸이 아니면 목록에 넣고 입력칸 비우기
  function handleAdd(e) {
    e.preventDefault() // 폼 제출 시 페이지가 새로고침되는 기본 동작 막기
    if (newName.trim() === '') return
    onAddExtra(newName.trim(), newLocation)
    setNewName('')
  }

  // 장보기 목록을 글자로 만들어서 클립보드에 복사
  function handleCopy() {
    // 예: "[장보기 목록]\n- 우유\n- 샴푸\n- 건전지"
    const names = [...needItems, ...extras].map((thing) => `- ${thing.name}`)
    const text = ['[장보기 목록]', ...names].join('\n')

    // 복사는 시간이 조금 걸리는 일이라, 끝나면(then) / 실패하면(catch) 할 일을 정해둠
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000) // 2초 뒤 원래 글자로
      })
      .catch(() => toast('복사에 실패했어요'))
  }

  // 구역 value('fridge') → 화면에 보일 이름('냉장고'). 못 찾으면 '직접'
  function getLocationLabel(value) {
    const found = locations.find((loc) => loc.value === value)
    return found ? found.label : '직접'
  }

  // 체크박스 + 이름 (자동·직접 목록이 똑같이 씀)
  function renderCheck(thing) {
    const checked = checkedIds.includes(thing.id)
    return (
      <label className="shopping-item">
        <input type="checkbox" checked={checked} onChange={() => toggle(thing.id)} />
        {/* 체크하면 줄 긋기 */}
        <span className={checked ? 'checked' : ''}>{thing.name}</span>
      </label>
    )
  }

  return (
    <div>
      {/* 살 것 직접 적는 칸 */}
      <form className="location-form" onSubmit={handleAdd}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="살 것 적기 (예: 건전지)"
        />
        {/* 사 오면 재고의 어느 구역에 넣을지 */}
        <select
          className="location-select"
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
        >
          {locations.map((loc) => (
            <option key={loc.value} value={loc.value}>
              {loc.label}
            </option>
          ))}
        </select>
        <button type="submit">+ 추가</button>
      </form>

      {totalCount === 0 && <p className="empty">살 물건이 없어요 👍</p>}

      <ul className="item-list">
        {/* 자동으로 모인 재고 */}
        {needItems.map((item) => (
          <li key={item.id} className="item-card">
            {renderCheck(item)}
            <span className="leader"></span>
            <span className="item-expiry">
              남은 {item.quantity}
              {item.consumable && item.quantity === 1 && ' (사용 중)'} / 최소 {item.minQuantity}
            </span>
          </li>
        ))}

        {/* 직접 적은 살 것: 오른쪽에 넣을 구역 이름과 지우기 버튼 */}
        {extras.map((extra) => (
          <li key={extra.id} className="item-card">
            {renderCheck(extra)}
            <span className="leader"></span>
            <span className="item-expiry">{getLocationLabel(extra.location)}</span>
            <button className="extra-delete" onClick={() => handleDelete(extra.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>

      {/* 목록이 비었으면 아래 합계·버튼은 안 보여주기 */}
      {totalCount > 0 && (
        <>
          {/* 영수증 합계 줄 */}
          <p className="total">
            <span>TOTAL</span>
            <span>{totalCount} ITEMS</span>
          </p>

          <button className="copy-button" onClick={handleCopy}>
            {copied ? '복사됐어요 ✓' : '📋 목록 복사하기'}
          </button>

          {/* 체크한 게 하나도 없으면 버튼 끄기 */}
          <button
            className="submit-button"
            onClick={handleRestock}
            disabled={checkedIds.length === 0}
          >
            사 온 것 재고에 채우기 ({checkedIds.length})
          </button>
        </>
      )}
    </div>
  )
}

export default ShoppingList
