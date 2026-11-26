import { useState } from 'react'
import { templateItems } from '../data.js'

// 자취 필수템 템플릿에서 골라 한 번에 담는 화면
// existingNames: 이미 가진 물건 이름들 (겹치지 않게 템플릿에서 빼기)
// locations: 지금 있는 구역들 (삭제된 구역의 템플릿 물건은 빼고, 바뀐 구역 이름으로 보여줌)
// onCancel: 있으면 '취소' 버튼을 보여줌 (첫 실행 화면에는 없음)
function TemplatePicker({ existingNames, locations, onPick, onCancel }) {
  // 아직 안 가진 물건 중, 구역이 지금도 있는 것만
  const available = templateItems.filter(
    (t) => !existingNames.includes(t.name) && locations.some((loc) => loc.value === t.location),
  )

  // 고른 물건 이름들 (처음엔 전부 고른 상태 → 필요 없는 것만 끄면 됨)
  const [selectedNames, setSelectedNames] = useState(available.map((t) => t.name))

  // 체크 켜기/끄기 (장보기 체크와 같은 방식)
  function toggle(name) {
    if (selectedNames.includes(name)) {
      setSelectedNames(selectedNames.filter((n) => n !== name))
    } else {
      setSelectedNames([...selectedNames, name])
    }
  }

  function handlePick() {
    onPick(available.filter((t) => selectedNames.includes(t.name)))
  }

  return (
    <div className="template-picker">
      <h2 className="section-title">자취 필수템 고르기</h2>
      <p className="hint">필요 없는 건 체크를 끄고 담아주세요. 수량은 나중에 − + 로 맞추면 돼요.</p>

      {available.length === 0 && <p className="empty">템플릿 물건을 이미 다 가지고 있어요</p>}

      {/* 위치별로 묶어서 보여주기 */}
      {locations.map((loc) => {
        const group = available.filter((t) => t.location === loc.value)
        if (group.length === 0) return null // 이 위치에 남은 물건이 없으면 제목도 숨기기

        return (
          <div key={loc.value} className="template-group">
            <h3>{loc.label}</h3>
            {group.map((t) => (
              <label key={t.name} className="shopping-item">
                <input
                  type="checkbox"
                  checked={selectedNames.includes(t.name)}
                  onChange={() => toggle(t.name)}
                />
                {t.name}
              </label>
            ))}
          </div>
        )
      })}

      <button className="submit-button" onClick={handlePick} disabled={selectedNames.length === 0}>
        {selectedNames.length}개 담기
      </button>
      {onCancel && (
        <button className="cancel-button" onClick={onCancel}>
          취소
        </button>
      )}
    </div>
  )
}

export default TemplatePicker
