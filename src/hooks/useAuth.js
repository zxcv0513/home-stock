import { useState, useEffect } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '../firebase.js'
import { toast } from '../feedback.js'

// Google 로그인 상태를 들고 있는 커스텀 훅
// user: 로그인한 사용자 (안 했으면 null)
export function useAuth() {
  const [user, setUser] = useState(null)

  // 로그인 상태가 바뀔 때마다(로그인, 로그아웃, 새로고침 후 자동 로그인) 알려달라고 Firebase에 등록
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser)
    return unsubscribe // 화면이 사라질 때 등록 해제 (정리)
  }, [])

  // Google 로그인 창 띄우기
  async function login() {
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      // 사용자가 창을 그냥 닫은 경우는 실패 안내를 안 띄움
      if (error.code !== 'auth/popup-closed-by-user') {
        toast(`로그인에 실패했어요 (${error.code})`) // 오류 코드로 원인을 찾을 수 있게
      }
    }
  }

  // 로그아웃만 함 (기기에 남은 집 데이터 지우기는 useHouseSync의 wipeDevice가 맡음)
  function logout() {
    return signOut(auth)
  }

  return { user, login, logout }
}
