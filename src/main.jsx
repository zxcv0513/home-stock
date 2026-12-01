import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: 서비스 워커 등록 (앱 화면 파일을 폰에 저장해서, 인터넷이 끊겨도 열리게)
// 배포된 사이트에서만 (개발 중에 켜면 고친 코드 대신 저장된 옛날 화면이 보여서 헷갈림)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js')
}
