import { useState, useEffect } from 'react'

// 오늘 날짜 글자로 만들기. 예: '2026-11-30' (스웨덴식 날짜가 이 모양이라 빌려 씀)
function getToday() {
  return new Date().toLocaleDateString('sv-SE')
}

// 오늘 날짜를 돌려주는 커스텀 훅 (영수증 DATE, 유통기한 D-day 계산에 씀)
// 앱을 켜둔 채 자정을 넘기면 저절로 바뀜
export function useToday() {
  const [today, setToday] = useState(getToday)

  // 날짜가 바뀌었는지 다시 확인하는 때
  //  1) 다음 자정: 타이머를 맞춰둠
  //  2) 화면을 다시 볼 때: 폰은 화면이 꺼지거나 다른 앱을 쓰는 동안 타이머가 멈출 수 있어서
  useEffect(() => {
    // 같은 날이면 값이 똑같아서 React가 화면을 다시 그리지 않음
    const refresh = () => setToday(getToday())

    const now = new Date()
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) // 내일 0시
    const timer = setTimeout(refresh, nextMidnight - now + 1000) // 1초 여유
    document.addEventListener('visibilitychange', refresh)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [today]) // 날짜가 바뀌면 이 함수가 다시 돌면서 '그다음 자정' 타이머를 새로 맞춤

  return today
}
