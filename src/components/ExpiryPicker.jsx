import { useState } from 'react'
import { DayPicker } from 'react-day-picker' // 달력 라이브러리
import { ko } from 'react-day-picker/locale' // 한국어 (요일·월 이름)
import 'react-day-picker/style.css' // 라이브러리 기본 모양 (영수증 느낌은 index.css에서 덮어씀)

// 저장은 '2026-12-05' 같은 글자로, 달력은 Date로 다뤄서 서로 바꿔주는 함수
function toDate(text) {
  return text ? new Date(text + 'T00:00:00') : undefined // 빈 칸이면 '고른 날 없음'
}
function toText(date) {
  return date.toLocaleDateString('sv-SE') // 스웨덴식 날짜가 YYYY-MM-DD 모양
}

// 유통기한 고르기: 버튼을 누르면 화면 가운데에 영수증 쪽지 같은 달력이 뜸
// value: '2026-12-05' 또는 ''
// defaultOpen: 처음부터 달력을 열어둘지 (재고 목록에서 유통기한을 고칠 때)
// onClose: 달력이 닫힐 때 알려주기
function ExpiryPicker({ value, onChange, defaultOpen = false, onClose }) {
  const [open, setOpen] = useState(defaultOpen)

  function close() {
    setOpen(false)
    if (onClose) onClose()
  }

  // 날짜를 누르면 바로 저장하고 닫기 (같은 날을 또 누르면 선택이 풀려서 date가 없음 → 빈 칸)
  function handleSelect(date) {
    onChange(date ? toText(date) : '')
    close()
  }

  return (
    <>
      {/* type="button": 폼 안에 있어도 누를 때 폼이 제출되지 않게 */}
      {!defaultOpen && (
        <button type="button" className="expiry-toggle" onClick={() => setOpen(true)}>
          {value || '날짜 고르기'} ▾
        </button>
      )}

      {open && (
        <>
          {/* 뒤 판: 누르면 닫기 */}
          <div className="calendar-backdrop" onClick={close} />
          <div className="calendar">
            <p className="calendar-title">EXPIRY DATE</p>
            <DayPicker
              mode="single"
              locale={ko}
              selected={toDate(value)}
              onSelect={handleSelect}
              defaultMonth={toDate(value)} // 고른 날이 있으면 그 달부터 보여주기
            />
            <div className="calendar-actions">
              <button type="button" onClick={() => handleSelect(undefined)}>
                지우기
              </button>
              <button type="button" onClick={close}>
                닫기
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default ExpiryPicker
