import { useState } from 'react'
import { toast, ask } from '../feedback.js'

// 구역 관리: 추가, 이름 변경, 삭제 (재고 탭 관리 모드에서 열림)
function LocationManager({ locations, items, onAdd, onRename, onDelete }) {
  // 새 구역 이름 입력칸
  const [newLocation, setNewLocation] = useState('')
  // 이름 고치는 중인 구역의 value (없으면 null)와, 고치는 동안의 새 이름
  const [editingValue, setEditingValue] = useState(null)
  const [editName, setEditName] = useState('')

  // 구역마다 물건이 몇 개 있는지 세기
  function countItems(value) {
    return items.filter((item) => item.location === value).length
  }

  // 추가 (엔터를 눌러도 되게 form으로 만듦)
  function handleAdd(e) {
    e.preventDefault()
    if (onAdd(newLocation.trim())) {
      setNewLocation('')
    } else {
      toast('비어 있거나 이미 있는 구역 이름이에요')
    }
  }

  // 이름 고치기 시작: 지금 이름을 입력칸에 채워두기
  function startEdit(loc) {
    setEditingValue(loc.value)
    setEditName(loc.label)
  }

  function saveEdit() {
    if (onRename(editingValue, editName.trim())) {
      setEditingValue(null)
    } else {
      toast('비어 있거나 이미 있는 구역 이름이에요')
    }
  }

  // 삭제: 물건이 남아 있거나 마지막 구역이면 막기
  async function handleDelete(loc) {
    const count = countItems(loc.value)
    if (count > 0) {
      toast(`'${loc.label}'에 물건이 ${count}개 있어요. 물건을 다른 구역으로 옮기거나 삭제한 뒤 지워주세요.`)
      return
    }
    if (locations.length === 1) {
      toast('구역은 최소 하나는 있어야 해요')
      return
    }
    if (await ask(`'${loc.label}' 구역을 삭제할까요?`, '삭제')) {
      onDelete(loc.value)
    }
  }

  return (
    <div className="location-manager">
      <form className="location-form" onSubmit={handleAdd}>
        <input
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
          placeholder="새 구역 이름 (예: 냉동실)"
        />
        <button type="submit">+ 구역 추가</button>
      </form>

      <ul className="location-list">
        {locations.map((loc) => (
          <li key={loc.value}>
            {editingValue === loc.value ? (
              // 이름 고치는 중
              <div className="name-edit">
                <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                <button onClick={saveEdit}>저장</button>
                <button onClick={() => setEditingValue(null)}>취소</button>
              </div>
            ) : (
              <>
                <span>
                  {loc.label} <small>({countItems(loc.value)}개)</small>
                </span>
                <div className="manage-buttons">
                  <button className="rename-button" onClick={() => startEdit(loc)}>
                    이름 변경
                  </button>
                  <button className="delete-button" onClick={() => handleDelete(loc)}>
                    삭제
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default LocationManager
