// 화면 안 알림(토스트)과 확인 창(모달)
// 브라우저 기본 alert/confirm은 폰에서 화면 흐름을 끊어서, 앱 화면 안에 띄우는 걸로 바꿈
//
// 쓰는 법 (alert, confirm과 거의 똑같이)
//   toast('저장했어요')                               ← alert 대신: 아래에 잠깐 떴다 사라짐
//   if (await ask('지울까요?', '삭제')) { ... }        ← confirm 대신: 두 번째 값은 확인 버튼 글자
//
// 실제로 그리는 건 components/Feedback.jsx. 여기는 '띄워 달라'는 부탁만 전달함

// Feedback 컴포넌트가 등록해두는 함수 (아직 화면에 없으면 null)
let show = null

export function setFeedbackHandler(handler) {
  show = handler
}

// 토스트: 몇 초 뒤 저절로 사라지는 알림
export function toast(message) {
  if (show) show({ type: 'toast', message })
}

// 확인 창: 사용자가 버튼을 누를 때까지 기다렸다가 true(확인) / false(취소)를 돌려줌
// Promise: '나중에 답이 오는 값'. await로 답이 올 때까지 기다릴 수 있음
export function ask(message, okLabel = '확인') {
  return new Promise((resolve) => {
    if (!show) return resolve(false)
    show({ type: 'ask', message, okLabel, resolve })
  })
}
