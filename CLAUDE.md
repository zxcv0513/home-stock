# home-stock

## 프로젝트
- 이름: home-stock
- 위치: ~/Desktop/개인 프로젝트/home-stock (Vite + React)
- 목적: 자취생이 집에 있는 물건 수량을 관리하고, 장 보러 갈 때 뭐가 없는지 바로 알 수 있게
- 핵심: 입력은 최소로. 매일 하는 건 + / − 버튼 누르기뿐이어야 함

## 기술 (내가 배운 것만 사용)
- React (useState, useEffect, props, map, filter, 폼), HTML, CSS
- 저장은 localStorage (백엔드 없음)
- 외부 라이브러리는 최대한 쓰지 않기 (예외: 유통기한 달력은 react-day-picker, 내가 요청함)
- 나중에 GitHub → Cloudflare Pages로 배포 예정

## 화면 (폰에서 쓰기 좋게, 아래 탭 3개)
1. 재고: 위치별로 보기(전체/냉장고/욕실/주방/생활용품), 물건마다 − + 버튼, 유통기한 있으면 D-day 표시
2. 장보기: quantity가 minQuantity보다 적은 물건이 자동으로 모이는 목록, 사 온 건 체크하면 수량을 minQuantity만큼 채우기
   + 재고에 없는 살 것을 직접 적기 (extras: [{ id, name, location }], localStorage 'home-stock-extras', 사 온 걸 체크하면 그 구역의 재고로 들어감: 수량 1·최소 1, 같은 이름이 있으면 수량 +1)
3. 추가: 이름, 위치, 수량, 최소 수량(사용 중인 것 포함), 유통기한(선택), 소모품 체크박스(기본 체크)

## 데이터 모양
{ id: crypto.randomUUID(), name: '우유', location: 'fridge', quantity: 1, minQuantity: 1, expiry: '2026-11-29', consumable: true }
location: 구역의 value. 구역 목록은 localStorage 'home-stock-all-locations'에 [{ value, label }]로 저장 (기본 fridge / bath / kitchen / living으로 시작, 추가·이름 변경·삭제 가능, 새 구역 value는 'custom-무작위id'. 예전에 만든 물건은 id가 Date.now() 숫자라, id는 숫자·글자가 섞여 있을 수 있음 → 항상 ===로만 비교), expiry는 없으면 ''
consumable: 소모품이면 true (수량이 1이면 '(사용 중)' 표시)

## 컴포넌트 구조
App (화면 흐름만: 탭·열린 화면·메뉴. 데이터는 src/hooks의 커스텀 훅)
├─ StockList (재고 탭, 위치 필터, 관리 모드)
│  ├─ LocationManager (구역 추가·이름 변경·삭제)
│  └─ ItemCard (물건 하나)
│     └─ ExpiryPicker (유통기한 달력: react-day-picker를 영수증 느낌으로 꾸민 것, 추가 폼에서도 씀)
├─ ShoppingList (장보기 탭)
├─ ItemForm (추가 탭)
├─ TemplatePicker (필수템 템플릿 고르기: 첫 실행 시 재고 탭, 또는 추가 탭에서 열기)
├─ HouseSetup (로그인했는데 집이 없을 때: 새 집 만들기 또는 집 코드로 참여하기)
│  └─ JoinForm (집 코드 입력 + '지금 재고 합치기' 체크박스, 메뉴의 '다른 집에 참여하기' 화면도 같이 씀)
├─ FontSettings (메뉴의 '글꼴·글자 크기': 글꼴 3종·크기 3단계, localStorage 'home-stock-font', CSS는 rem 단위)
├─ SideMenu (헤더 오른쪽 위 햄버거 버튼 → 옆에서 나오는 메뉴 패널, 항목은 App의 menuItems 배열)
├─ Feedback (화면 안 토스트·확인 창. feedback.js의 toast('글') / await ask('글', '확인 버튼 글자')로 띄움 — alert·confirm·prompt는 쓰지 않기)
└─ TabBar (아래 탭)
hooks/: useItems(재고·구역·살 것 + 고치는 함수 + localStorage), useAuth(로그인), useHouseSync(집 찾기·실시간 동기화·초대·참여·내보내기·로그아웃 후 기기 정리), useToday(자정에 바뀌는 오늘 날짜), useFontSettings(글꼴)
data.js: 기본 구역(defaultLocations), 필수템 템플릿(templateItems)
merge.js: 다른 집에 참여할 때 내 재고를 그 집에 합치기 (같은 이름 물건은 수량 더하기, 같은 이름 구역은 하나로)
firebase.js: Firebase 연결(auth, googleProvider, db — 오프라인 저장(persistentLocalCache) 켜짐, 로그아웃 시 clearOfflineData로 지우고 새로고침) / house.js: Firestore와 집 데이터 주고받기
Firestore: houses/{집 코드} = { items, locations, extras, members: [uid], names: { uid: 이름 }, joinUntil }, users/{uid} = { houseId }
멤버 내보내기: members[0] = 방장(집 만든 사람)만 가능, 메뉴의 '내보내기: 이름'. 내보내진 사람은 읽기 거절(permission-denied)을 받으면 users 문서를 지우고 집 만들기 화면으로
집 코드로 참여: 멤버가 메뉴에서 초대하기를 누르면 joinUntil = 10분 뒤 → 그 안에만 houses/{코드}의 members에 내 uid 추가(arrayUnion) 가능 (보안 규칙이 막음)
PWA: public/manifest.webmanifest(이름·아이콘), public/sw.js(앱 화면 파일 저장 → 오프라인에서도 열림, 배포 사이트에서만 등록), 아이콘 원본 public/icon.svg
로그인 안 했으면 localStorage에만 저장. 보안 규칙은 firestore.rules (콘솔에 붙여넣어 게시)

## 만드는 순서
1. Vite 프로젝트 만들기 + 가짜 데이터 배열로 재고 목록 화면 그리기
2. + − 버튼으로 수량 바꾸기
3. 추가 폼
4. localStorage 저장
5. 장보기 목록
6. 유통기한 D-day
7. 디자인 (레트로 영수증 콘셉트) + 배포
8. 기기 간 동기화: 로그인해서 노트북/폰 어디서든 같은 데이터 보기 (Firebase 사용: Google 로그인 + Firestore의 '집' 문서(houses/{집 코드}, members에 사용자 id 목록) 하나에 items·locations 저장. 8-1 로그인, 8-2 데이터 동기화로 나눠 진행. 이 단계에서만 "백엔드 없음 / 외부 라이브러리 최소" 규칙의 예외)
9. 영수증 인식: 장보기 탭에서 영수증을 찍으면 AI(예: Claude)가 산 물건을 읽고 내 재고와 짝지어 보여줌 → 체크한 것만 재고에 넣기. AI 키는 화면 코드에 넣지 않고 서버(Cloudflare Pages Functions)에 숨김. 8단계와 함께 또는 그다음에 진행 (이 단계도 "백엔드 없음" 규칙의 예외)
추가로 넣고 싶은 것: 처음 실행할 때 자취 필수템 템플릿 고르기, 장보기 목록 복사하기

## 작업 방식
- 나는 부트캠프 수강생이라 아직 코딩이 익숙하지 않아. 쉬운 말로, 왜 그렇게 하는지 같이 설명해줘
- 한 번에 한 단계만 진행하고, 끝나면 무엇을 만들었는지 설명한 뒤 내 확인을 기다려줘
- 코드는 짧고 읽기 쉽게, 주석은 한국어로
- 응답은 항상 한국어로
- 커밋은 내가 하라고 할 때만
