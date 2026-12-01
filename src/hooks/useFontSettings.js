import { useState, useEffect } from 'react'
import { fontOptions, sizeOptions } from '../data.js'

const FONT_KEY = 'home-stock-font' // 글꼴·글자 크기 (이 기기에만 저장)

// 글꼴·글자 크기를 들고 있고, 바뀌면 앱 전체에 적용하는 커스텀 훅
// 서버가 아니라 이 기기에만 저장 (사람·기기마다 보기 편한 게 다르니까)
export function useFontSettings() {
  const [font, setFont] = useState(() => {
    const saved = localStorage.getItem(FONT_KEY)
    return saved ? JSON.parse(saved) : { family: 'galmuri11', size: 'normal' }
  })

  // 글꼴이 바뀔 때마다: 저장하고, 앱 전체에 적용
  useEffect(() => {
    localStorage.setItem(FONT_KEY, JSON.stringify(font))
    const family = fontOptions.find((option) => option.value === font.family) || fontOptions[0]
    const size = sizeOptions.find((option) => option.value === font.size) || sizeOptions[1]
    const html = document.documentElement // <html> 태그
    html.style.setProperty('--font', family.css) // CSS 변수 --font를 쓰는 곳이 전부 바뀜
    html.style.fontSize = `${size.px}px` // rem으로 적은 글자 크기가 전부 같이 바뀜
  }, [font])

  return [font, setFont] // useState처럼 [값, 바꾸는 함수]로
}
