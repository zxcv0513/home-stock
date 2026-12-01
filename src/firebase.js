// Firebase 연결 설정 (로그인 기능을 여기서 준비해서 다른 파일에 빌려줌)
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  terminate,
  clearIndexedDbPersistence,
} from 'firebase/firestore'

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
// 오프라인 저장 켜기: 받은 데이터를 기기(IndexedDB)에도 저장해둠
//  - 인터넷이 끊겨도 마지막으로 받은 재고를 보여주고, 바꾼 것도 저장해뒀다가 다시 연결되면 서버에 올림
//  - persistentMultipleTabManager: 탭을 여러 개 열어도 저장소 하나를 같이 쓰게
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

// 기기에 저장된 Firestore 데이터 지우기 (로그아웃할 때)
// Firestore를 먼저 멈춰야(terminate) 지울 수 있음 → 멈춘 뒤엔 못 쓰니까 이 다음엔 페이지를 새로 열어야 함
export async function clearOfflineData() {
  await terminate(db)
  await clearIndexedDbPersistence(db)
}
