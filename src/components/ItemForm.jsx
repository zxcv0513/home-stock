import { useState } from 'react'
import { toast } from '../feedback.js'
import ExpiryPicker from './ExpiryPicker.jsx'

// 새 물건을 추가하는 폼
function ItemForm({ onAdd, locations }) {
  // 입력칸마다 state 하나씩 (처음 값 = 기본값)
  const [name, setName] = useState('')
  // 위치 기본값은 첫 번째 구역 ('fridge'를 지웠을 수도 있어서)
  const [location, setLocation] = useState(locations[0].value)
  const [quantity, setQuantity] = useState(1)
  const [minQuantity, setMinQuantity] = useState(1)
  const [expiry, setExpiry] = useState('')
  // 대부분 소모품이라 처음엔 체크된 상태로 (입력을 줄이려고)
  const [consumable, setConsumable] = useState(true)

  function handleSubmit(e) {
    e.preventDefault() // 폼 제출 시 페이지가 새로고침되는 걸 막기

    // 이름이 비어 있으면 추가하지 않기 (trim은 앞뒤 공백 제거)
    if (name.trim() === '') {
      toast('이름을 입력해 주세요')
      return
    }

    onAdd({
      // crypto.randomUUID(): 브라우저가 만들어주는 안 겹치는 무작위 id (예: '3f2a…-…')
      // Date.now()는 같은 순간(1000분의 1초)에 만들면 겹칠 수 있어서 바꿈
      id: crypto.randomUUID(),
      name: name.trim(),
      location,
      quantity: Number(quantity), // 입력칸 값은 글자라서 숫자로 바꾸기
      minQuantity: Number(minQuantity),
      expiry,
      consumable,
    })

    // 다음 입력을 위해 칸 비우기
    setName('')
    setQuantity(1)
    setMinQuantity(1)
    setExpiry('')
    setConsumable(true)
  }

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <label>
        이름
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="예: 우유" />
      </label>

      <label>
        위치
        <select value={location} onChange={(e) => setLocation(e.target.value)}>
          {/* 기본 구역 + 직접 추가한 구역 */}
          {locations.map((loc) => (
            <option key={loc.value} value={loc.value}>
              {loc.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        지금 수량
        <input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </label>

      <label>
        최소 수량 (사용 중인 것도 포함해서, 이보다 적으면 장보기 목록에 올라가요)
        <input type="number" min="0" value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} />
      </label>

      {/* label 대신 div: label 안의 버튼은 글자만 눌러도 눌려서 헷갈림 */}
      <div className="form-field">
        유통기한 (선택)
        <ExpiryPicker value={expiry} onChange={setExpiry} />
      </div>

      {/* 체크박스는 value 대신 checked, e.target.value 대신 e.target.checked를 씀 */}
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={consumable}
          onChange={(e) => setConsumable(e.target.checked)}
        />
        소모품 (하나 남으면 '사용 중'으로 표시)
      </label>

      <button type="submit" className="submit-button">추가하기</button>
    </form>
  )
}

export default ItemForm
