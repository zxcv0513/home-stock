// Firebase 연결 설정 (로그인 기능을 여기서 준비해서 다른 파일에 빌려줌)
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// 어느 Firebase 프로젝트인지 알려주는 값 (비밀번호가 아니라 공개돼도 되는 값)
const firebaseConfig = {
  apiKey: 'AIzaSyBkMBNlDGsxr6BM0-8QwIjWHR1dFTkaugY',
  authDomain: 'home-stock-c283a.firebaseapp.com',
  projectId: 'home-stock-c283a',
  storageBucket: 'home-stock-c283a.firebasestorage.app',
  messagingSenderId: '246128415651',
  appId: '1:246128415651:web:517312c612a945573d4016',
}

const app = initializeApp(firebaseConfig)

// 로그인 담당
export const auth = getAuth(app)
// 'Google로 로그인' 방식
export const googleProvider = new GoogleAuthProvider()
// 온라인 저장소(Firestore) 담당
export const db = getFirestore(app)
