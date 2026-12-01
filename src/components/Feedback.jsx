import { useState, useEffect } from 'react'
import { setFeedbackHandler } from '../feedback.js'

// 토스트(아래에 잠깐 뜨는 알림)와 확인 모달을 그리는 컴포넌트
// App에 한 번만 넣어두면, 어느 파일에서든 toast() / ask()로 띄울 수 있음
function Feedback() {
  // 지금 보이는 토스트 글자 ('' 이면 안 보임)
  const [toastText, setToastText] = useState('')
  // 지금 떠 있는 확인 창 ({ message, okLabel, resolve } 또는 null)
  const [dialog, setDialog] = useState(null)

  useEffect(() => {
    let timer = null
    setFeedbackHandler((request) => {
      if (request.type === 'toast') {
        setToastText(request.message)
        clearTimeout(timer) // 앞의 토스트가 아직 있으면 그 타이머는 취소하고 새로 시작
        // 글자가 길면 조금 더 오래 보여주기 (최소 2.5초)
        timer = setTimeout(() => setToastText(''), Math.max(2500, request.message.length * 80))
      } else {
        setDialog(request)
      }
    })
    // 화면에서 사라질 때 정리
    return () => {
      clearTimeout(timer)
      setFeedbackHandler(null)
    }
  }, [])

  // 확인 창 버튼: 기다리고 있던 ask()에 답을 주고 창 닫기
  function answer(ok) {
    dialog.resolve(ok)
    setDialog(null)
  }

  return (
    <>
      {/* role="status": 화면 읽기 프로그램이 토스트 내용을 읽어주게 */}
      <div className={toastText ? 'toast show' : 'toast'} role="status">
        {toastText}
      </div>

      {dialog && (
        <>
          {/* 뒤 판을 누르면 '취소' */}
          <div className="calendar-backdrop" onClick={() => answer(false)} />
          <div className="calendar dialog" role="alertdialog" aria-modal="true">
            <p className="dialog-message">{dialog.message}</p>
            <div className="calendar-actions">
              <button type="button" onClick={() => answer(false)}>
                취소
              </button>
              <button type="button" className="dialog-ok" onClick={() => answer(true)}>
                {dialog.okLabel}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default Feedback
