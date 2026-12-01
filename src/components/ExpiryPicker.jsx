import { useState, useEffect, useRef } from 'react'
import { DayPicker } from 'react-day-picker' // 달력 라이브러리
import { ko } from 'react-day-picker/locale' // 한국어 (요일 이름)
import 'react-day-picker/style.css' // 라이브러리 기본 모양 (영수증 느낌은 index.css에서 덮어씀)

// 저장은 '2026-12-05' 같은 글자로, 달력은 Date로 다뤄서 서로 바꿔주는 함수
function toDate(text) {
  return text ? new Date(text + 'T00:00:00') : undefined // 빈 칸이면 '고른 날 없음'
}
function toText(date) {
  return date.toLocaleDateString('sv-SE') // 스웨덴식 날짜가 YYYY-MM-DD 모양
}

// 라이브러리의 '2026년 12월' 제목 줄은 숨김 (연도 버튼이 있는 제목 줄을 직접 만들어서)
// 컴포넌트 밖에 만들어둬야 화면을 다시 그릴 때마다 새로 만들어지지 않음
function NoCaption() {
  return null
}

// 바텀시트로 보이는 화면인지 (index.css의 @media (max-width: 600px)와 같은 기준)
function isSheet() {
  return window.matchMedia('(max-width: 600px)').matches
}

// 연도 목록: 올해 2년 전 ~ 15년 뒤 (유통기한은 대부분 앞으로의 날짜라 뒤쪽을 넉넉하게)
const thisYear = new Date().getFullYear()
const years = Array.from({ length: 18 }, (_, i) => thisYear - 2 + i)

// 유통기한 고르기: 버튼을 누르면 영수증 쪽지 같은 달력이 뜸 (폰에서는 바텀시트)
// value: '2026-12-05' 또는 ''
// defaultOpen: 처음부터 달력을 열어둘지 (재고 목록에서 유통기한을 고칠 때)
// onClose: 달력이 닫힐 때 알려주기
function ExpiryPicker({ value, onChange, defaultOpen = false, onClose }) {
  const [open, setOpen] = useState(defaultOpen)
  // 지금 보고 있는 달 (그 달 1일). 고른 날이 있으면 그 달, 없으면 이번 달부터
  const [month, setMonth] = useState(() => {
    const start = toDate(value) || new Date()
    return new Date(start.getFullYear(), start.getMonth(), 1)
  })
  // 연도 목록을 펼쳤는지
  const [pickingYear, setPickingYear] = useState(false)
  // 연도 목록에서 지금 보고 있는 연도 버튼 (목록을 열 때 그 자리로 스크롤하려고)
  const currentYearRef = useRef(null)
  // 달력 쪽지(바텀시트) 자체. 끌 때 위치를 직접 옮기려고
  const sheetRef = useRef(null)
  // 끄는 중인 정보 { startY: 누른 높이, dy: 내려간 거리, moves: 최근 움직임 기록 }. 안 끄는 중이면 null
  // (손가락이 움직일 때마다 화면을 다시 그리면 느려서 state 대신 ref에 적어둠)
  const drag = useRef(null)

  // 연도 목록을 펼치면, 지금 연도가 목록 가운데에 오게 스크롤
  useEffect(() => {
    if (pickingYear && currentYearRef.current) {
      currentYearRef.current.scrollIntoView({ block: 'center' })
    }
  }, [pickingYear])

  function close() {
    setOpen(false)
    setPickingYear(false)
    if (onClose) onClose()
  }

  // ----- 아래로 끌어서 닫기 (바텀시트일 때만) -----
  // 손잡이·제목 부분을 누르면 시작
  function handleDragStart(e) {
    if (!isSheet()) return // 컴퓨터의 가운데 창은 끌지 않음
    drag.current = { startY: e.clientY, dy: 0, moves: [{ dy: 0, time: Date.now() }] }
    e.currentTarget.setPointerCapture(e.pointerId) // 손가락이 손잡이 밖으로 나가도 계속 따라가게
    sheetRef.current.style.transition = 'none' // 끄는 동안은 손가락을 바로 따라가게
  }

  // 손가락을 따라 쪽지를 아래로 옮기기 (위로는 안 올라가게 0 이상만)
  function handleDragMove(e) {
    if (!drag.current) return
    const dy = Math.max(0, e.clientY - drag.current.startY)
    drag.current.dy = dy
    // 빠르기를 재려고 '언제 어디까지 왔는지' 기록 (최근 0.1초 것만 남김)
    const now = Date.now()
    drag.current.moves = [...drag.current.moves.filter((m) => now - m.time < 100), { dy, time: now }]
    sheetRef.current.style.transform = `translateY(${dy}px)`
  }

  // 손을 떼면: 충분히 내렸거나 빠르게 휙 내렸으면 닫고, 아니면 제자리로
  function handleDragEnd() {
    if (!drag.current) return
    const { dy, moves } = drag.current
    drag.current = null
    // 최근 0.1초 동안의 빠르기 (1밀리초에 몇 px). 누르고 잠깐 멈췄다가 휙 내려도 '빠르다'로 잡히게
    const first = moves[0]
    const speed = (dy - first.dy) / Math.max(1, Date.now() - first.time)
    const sheet = sheetRef.current
    sheet.style.transition = 'transform 0.2s ease-out'
    if (dy > 100 || (speed > 0.5 && dy > 30)) {
      sheet.style.transform = 'translateY(100%)' // 끝까지 내려가는 모습을 보여주고
      setTimeout(close, 200) // 다 내려가면 닫기
    } else {
      sheet.style.transform = '' // 원래 자리로 돌아가기
    }
  }

  // 날짜를 누르면 바로 저장하고 닫기 (같은 날을 또 누르면 선택이 풀려서 date가 없음 → 빈 칸)
  function handleSelect(date) {
    onChange(date ? toText(date) : '')
    close()
  }

  // 이전 달 / 다음 달 (amount: -1 또는 +1)
  function moveMonth(amount) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1))
  }

  // 연도를 고르면 같은 달의 그 연도로 이동하고 목록 닫기
  function pickYear(year) {
    setMonth(new Date(year, month.getMonth(), 1))
    setPickingYear(false)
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
          <div className="calendar" ref={sheetRef}>
            {/* 손잡이 + 제목: 바텀시트에서 여기를 아래로 끌면 닫힘 */}
            {/* 포인터 이벤트: 마우스·손가락·펜을 한 번에 다루는 이벤트 */}
            <div
              className="sheet-grab"
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
            >
              <div className="sheet-handle" />
              <p className="calendar-title">EXPIRY DATE</p>
            </div>

            {/* 제목 줄: [2026년 ▾] 12월 ............ [<] [>] */}
            <div className="calendar-header">
              <button
                type="button"
                className="year-toggle"
                onClick={() => setPickingYear(!pickingYear)}
                aria-expanded={pickingYear} // 화면 읽기 프로그램에 '목록이 펼쳐졌는지' 알려주기
              >
                {month.getFullYear()}년 {pickingYear ? '▴' : '▾'}
              </button>
              {!pickingYear && <span className="calendar-month">{month.getMonth() + 1}월</span>}
              {!pickingYear && (
                <span className="calendar-nav">
                  <button type="button" onClick={() => moveMonth(-1)} aria-label="이전 달">
                    ‹
                  </button>
                  <button type="button" onClick={() => moveMonth(1)} aria-label="다음 달">
                    ›
                  </button>
                </span>
              )}
            </div>

            {pickingYear ? (
              // 연도 목록: 위아래로 스크롤해서 고르기
              <ul className="year-list">
                {years.map((year) => {
                  const isCurrent = year === month.getFullYear()
                  return (
                    <li key={year}>
                      <button
                        type="button"
                        ref={isCurrent ? currentYearRef : null}
                        className={isCurrent ? 'active' : ''}
                        onClick={() => pickYear(year)}
                      >
                        {year}년
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <DayPicker
                mode="single"
                locale={ko}
                selected={toDate(value)}
                onSelect={handleSelect}
                month={month} // 보여줄 달은 우리가 정함 (연도 목록·화살표로 바꿈)
                onMonthChange={setMonth}
                hideNavigation // 라이브러리 화살표 대신 위 제목 줄의 화살표를 씀
                components={{ MonthCaption: NoCaption }}
              />
            )}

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
