import { useState, useEffect } from 'react'

// 사용법 안내 순서: 비출 곳(CSS 선택자) + 설명 글
const steps = [
  {
    target: '.filter',
    title: '구역별로 보기',
    text: '냉장고·욕실처럼 구역을 눌러서 그 구역 물건만 볼 수 있어요.',
  },
  {
    target: '.item-card .counter',
    title: '− + 버튼',
    text: '다 쓰면 −, 사 오면 + 를 눌러요. 매일 하는 건 이것뿐이에요!',
  },
  {
    target: '.tab-bar button:nth-child(2)',
    title: '장보기 탭',
    text: '수량이 최소 수량보다 적어진 물건이 여기에 저절로 모여요. 사 온 걸 체크하면 수량이 채워져요.',
  },
  {
    target: '.tab-bar button:nth-child(3)',
    title: '추가 탭',
    text: '새 물건을 등록하거나, 필수템 템플릿에서 한 번에 고를 수 있어요.',
  },
  {
    target: '.menu-button',
    title: '메뉴',
    text: '로그인·같이 쓰기·글꼴 설정은 여기에 있어요. 이 안내도 메뉴에서 다시 볼 수 있어요.',
  },
]

// 처음 접속했을 때 화면 위에 뜨는 코치마크(손전등처럼 한 곳씩 비추며 설명)
// onDone: 끝까지 보거나 '건너뛰기'를 누르면 부름
function Coachmark({ onDone }) {
  // 지금 몇 번째 설명인지 (0부터)
  const [stepIndex, setStepIndex] = useState(0)
  // 비출 곳의 화면 위치 { top, left, width, height } (아직 못 찾았으면 null)
  const [rect, setRect] = useState(null)

  const step = steps[stepIndex]
  const isLast = stepIndex === steps.length - 1

  // 단계가 바뀔 때마다: 비출 곳을 찾아서 화면 안으로 스크롤하고 위치 재기
  useEffect(() => {
    const el = document.querySelector(step.target)
    // 비출 곳이 화면에 없으면(예: 물건이 없는 구역) 그 단계는 건너뛰기
    if (!el) {
      if (isLast) onDone()
      else setStepIndex(stepIndex + 1)
      return
    }

    el.scrollIntoView({ block: 'center' })

    // 지금 위치를 재서 저장 (창 크기를 바꾸거나 스크롤하면 다시 재기)
    function measure() {
      const r = el.getBoundingClientRect()
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [stepIndex])

  function next() {
    if (isLast) onDone()
    else setStepIndex(stepIndex + 1)
  }

  if (!rect) return null

  // 비추는 곳 둘레에 여유 6px
  const pad = 6
  // 비추는 곳이 화면 아래쪽 절반에 있으면 설명 쪽지를 위에, 아니면 아래에
  const targetIsLow = rect.top + rect.height / 2 > window.innerHeight / 2
  const noteStyle = targetIsLow
    ? { bottom: window.innerHeight - rect.top + pad + 12 }
    : { top: rect.top + rect.height + pad + 12 }

  return (
    <>
      {/* 화면 전체를 덮는 투명 판: 안내 중에는 뒤의 버튼이 눌리지 않게 */}
      <div className="coach-blocker" />

      {/* 손전등: 비출 곳 크기의 구멍 + 바깥을 아주 큰 그림자로 어둡게 칠하기 */}
      <div
        className="coach-spotlight"
        style={{
          top: rect.top - pad,
          left: rect.left - pad,
          width: rect.width + pad * 2,
          height: rect.height + pad * 2,
        }}
      />

      {/* 설명 쪽지 */}
      <div className="coach-note" style={noteStyle} role="dialog" aria-live="polite">
        <p className="coach-step">
          STEP {stepIndex + 1} / {steps.length}
        </p>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className="coach-actions">
          <button type="button" className="text-button" onClick={onDone}>
            건너뛰기
          </button>
          <button type="button" className="coach-next" onClick={next}>
            {isLast ? '시작하기' : '다음'}
          </button>
        </div>
      </div>
    </>
  )
}

export default Coachmark
