// 서비스 워커: 브라우저가 앱 뒤에서 따로 돌려주는 작은 프로그램
// 하는 일: 앱 화면 파일을 폰에 저장해두고, 인터넷이 끊겨도 앱 화면은 열리게 하기
// (재고 데이터 자체는 원래처럼 localStorage와 Firestore가 맡음)

// 저장소 이름. 저장 방식을 크게 바꾸면 숫자를 올려서 옛날 저장소를 지우게 함
const CACHE = 'home-stock-v1'

// 새 버전이 설치되면 기다리지 않고 바로 일하기
self.addEventListener('install', () => self.skipWaiting())

// 일을 시작할 때: 이름이 다른(옛날) 저장소 지우기
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  )
})

// 앱이 파일을 요청할 때마다 여기를 거침
self.addEventListener('fetch', (event) => {
  const request = event.request
  // 우리 사이트 파일을 '가져오기'만 다룸 (Firebase·글꼴 같은 다른 사이트 통신은 건드리지 않음)
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  // 화면(html): 인터넷 먼저 → 끊겼으면 저장해둔 화면
  // (인터넷 먼저인 이유: 새로 배포하면 바로 새 화면을 보여주려고)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone() // 응답은 한 번만 읽을 수 있어서 복사본을 저장
          caches.open(CACHE).then((cache) => cache.put('/', copy))
          return response
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  // 나머지 파일(js·css·아이콘): 저장해둔 게 있으면 그걸 쓰고, 없으면 받아서 저장
  // (js·css는 배포할 때마다 파일 이름이 바뀌어서, 옛날 파일을 잘못 쓸 일이 없음)
  event.respondWith(
    caches.match(request).then(
      (saved) =>
        saved ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        }),
    ),
  )
})
