# 🧾 HOME STOCK

**우리 집에 뭐가 있더라?** 자취생을 위한 생활용품·식재료 재고 관리 웹앱

떨어진 물건은 장보기 목록에 자동으로 모이고, 유통기한은 D-day로 한눈에 보여요.
매일 하는 일은 **− / + 버튼 누르기**뿐이 되도록 입력을 최소로 줄였어요.

**👉 [home-stock-a89.pages.dev](https://home-stock-a89.pages.dev)** (폰에서 열고 홈 화면에 추가하면 앱처럼 쓸 수 있어요)

<br>

## 스크린샷

| 재고 | 장보기 | 유통기한 달력 | 확인 창 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/stock.png" width="200" alt="재고 탭: 구역별 물건 목록과 − + 버튼, 유통기한 D-day"> | <img src="docs/screenshots/shopping.png" width="200" alt="장보기 탭: 최소 수량보다 적은 물건이 자동으로 모인 목록"> | <img src="docs/screenshots/calendar.png" width="200" alt="영수증 쪽지 모양의 유통기한 달력"> | <img src="docs/screenshots/dialog.png" width="200" alt="화면 안에 뜨는 삭제 확인 창"> |
| 구역별 보기, − / + 로 수량 조절 | 부족한 물건이 자동으로 모임 | 영수증 느낌으로 꾸민 달력 | 브라우저 기본 창 대신 화면 안 모달 |

레트로 **영수증** 콘셉트로 디자인했어요. 물건 목록은 영수증 품목 줄처럼 `01 우유 ······ 1`, 장보기 합계는 `TOTAL 4 ITEMS`로 보여요.

<br>

## 주요 기능

**재고**
- 구역(냉장고·욕실·주방·생활용품)별로 보기. 구역은 추가·이름 변경·삭제 가능
- − / + 버튼으로 수량 조절, 유통기한 D-day 표시 (3일 이내 주황, 지나면 빨강)
- 소모품은 하나 남으면 `(사용 중)` 표시
- 처음 실행할 때 **자취 필수템 템플릿**에서 골라 한 번에 담기

**장보기**
- 수량이 최소 수량보다 적은 물건이 **자동으로** 목록에 모임
- 재고에 없는 살 것도 직접 적기
- 사 온 것을 체크하면 재고에 바로 채워짐, 목록을 글자로 복사해서 메신저로 보내기

**같이 쓰기 (로그인)**
- Google 로그인 → 노트북·폰 어디서든 같은 재고를 **실시간 동기화**
- 집 코드로 룸메이트 초대 (초대 후 10분 동안만 유효), 방장은 멤버 내보내기 가능
- 다른 집에 참여할 때 지금 재고를 그 집에 합칠지 고르기

**쓰기 편하게**
- **PWA**: 홈 화면에 설치, 인터넷이 끊겨도 앱이 열리고 마지막 재고가 보임
- 글꼴(픽셀 / 고딕)과 글자 크기(작게 / 보통 / 크게) 바꾸기
- 로그인하지 않아도 이 기기에 저장해서 바로 쓸 수 있음

<br>

## 기술 스택

| 분야 | 사용한 것 |
| --- | --- |
| 화면 | React 19, Vite |
| 스타일 | 순수 CSS (CSS 변수, rem 단위) |
| 저장·로그인 | localStorage, Firebase Authentication (Google), Cloud Firestore |
| 배포 | Cloudflare Pages (GitHub에 push하면 자동 배포) |
| 기타 | react-day-picker (달력), Service Worker (PWA) |

### 이렇게 고른 이유

**React + Vite**
부트캠프에서 배운 React(useState, useEffect, props)만으로 만들 수 있는 크기의 앱이라 골랐어요. Vite는 설정 없이 바로 시작할 수 있고, 저장하면 화면이 즉시 바뀌어서 배우면서 만들기 좋았어요.

**순수 CSS (UI 라이브러리 없이)**
영수증 콘셉트는 점선, 바코드, 타자기 글꼴처럼 세세한 모양이 중요해서, 이미 모양이 정해진 UI 라이브러리보다 직접 그리는 게 나았어요. 색과 글꼴을 CSS 변수(`--ink`, `--paper`, `--font`)로 한 곳에 모아서, 글꼴 바꾸기 기능도 변수 하나만 바꾸면 되게 만들었어요. 글자 크기는 `rem` 단위로 써서 `<html>` 글자 크기만 바꾸면 앱 전체가 같이 커져요.

**localStorage → Firebase**
처음에는 백엔드 없이 localStorage에만 저장했어요. 그런데 "폰에서 넣은 재고를 노트북에서도 보고 싶다", "룸메이트와 같이 쓰고 싶다"는 필요가 생겼어요. 서버를 직접 만드는 대신 **로그인 + 데이터베이스 + 실시간 동기화**를 한 번에 주는 Firebase를 골랐어요. 로그인 없이도 쓸 수 있게 localStorage 저장은 그대로 남겨뒀어요.

**Cloudflare Pages**
GitHub에 push만 하면 자동으로 빌드·배포되고, 무료로 https 주소가 생겨요. `_headers` 파일 하나로 보안 헤더도 붙일 수 있어서 골랐어요.

**react-day-picker (유일하게 추가한 화면용 라이브러리)**
외부 라이브러리는 최대한 쓰지 않는 게 원칙이었어요. 그런데 브라우저 기본 날짜 입력칸은 기기마다 모양이 달라서 영수증 디자인과 어울리지 않았어요. react-day-picker는 기본 모양이 단순하고 색·크기를 CSS 변수로 바꿀 수 있어서, 라이브러리 코드는 건드리지 않고 CSS만으로 영수증 느낌을 낼 수 있었어요.

**PWA는 직접 작성**
플러그인 없이 `manifest.webmanifest`와 서비스 워커(`sw.js`)를 직접 썼어요. 화면(html)은 **인터넷 먼저** 확인해서 새로 배포하면 바로 새 화면이 보이게 하고, 파일 이름에 버전이 붙는 js·css는 **저장해둔 것부터** 써서 빠르게 열리게 했어요.

<br>

## 만들면서 고민한 것

**저장 → 받기 → 저장… 무한 반복 막기**
Firestore 실시간 구독은 내가 저장한 것도 다시 알려줘요. 받은 데이터를 화면에 넣으면 "바뀌었으니 저장"이 다시 일어나서 끝없이 반복됐어요. 서버에서 마지막으로 받은 데이터를 기억해두고, 지금 화면과 같으면 저장하지 않게 해서 해결했어요.

**집 코드로 참여하는 보안 규칙**
멤버가 아닌 사람은 집 데이터를 읽을 수 없어요. 그래서 참여할 때는 "멤버 목록 끝에 **나 한 명만** 추가하고, 다른 칸은 하나도 안 건드리는" 경우만 허락하는 규칙을 Firestore에 따로 만들었어요. 화면 코드는 누구나 고칠 수 있으니까, 막아야 하는 건 전부 서버 규칙([`firestore.rules`](firestore.rules))에서 막아요.

**OWASP Top 10 기준 보안 점검**
로그인 기능을 OWASP 기준으로 점검하고 이렇게 고쳤어요.
- 로그아웃하면 기기에 남은 집 재고(localStorage, Firestore 오프라인 저장소)까지 지우기
- 집 코드는 보안용 난수(`crypto.getRandomValues`)로 만들고, 초대 후 10분 동안만 쓸 수 있게
- 방장만 멤버를 내보낼 수 있게 규칙으로 제한
- CSP, 클릭재킹 방지 등 보안 헤더 추가, 외부 글꼴은 버전 고정 + 파일 지문(SRI) 확인

**자정을 넘겨 켜두면 D-day가 밀리는 문제**
오늘 날짜를 앱을 열 때 한 번만 계산해서, 켜둔 채 자정이 지나면 D-day가 하루 늦게 보였어요. 오늘 날짜를 state로 바꾸고, 자정 타이머와 함께 화면을 다시 볼 때(`visibilitychange`)도 날짜를 확인하게 했어요. 폰은 화면이 꺼져 있으면 타이머가 멈출 수 있기 때문이에요.

<br>

## 폴더 구조

```
src/
├─ App.jsx               # 화면 흐름 (탭, 열린 화면, 메뉴)
├─ hooks/
│  ├─ useItems.js        # 재고·구역·살 것 + 고치는 함수 + localStorage 저장
│  ├─ useAuth.js         # Google 로그인
│  ├─ useHouseSync.js    # 집 찾기, 실시간 동기화, 초대·참여·내보내기
│  ├─ useToday.js        # 오늘 날짜 (자정이 지나면 바뀜)
│  └─ useFontSettings.js # 글꼴·글자 크기
├─ components/
│  ├─ StockList.jsx      # 재고 탭 (구역 필터, 관리 모드)
│  ├─ ItemCard.jsx       # 물건 한 줄
│  ├─ ShoppingList.jsx   # 장보기 탭
│  ├─ ItemForm.jsx       # 추가 탭
│  ├─ ExpiryPicker.jsx   # 유통기한 달력
│  ├─ HouseSetup.jsx     # 집 만들기 / 참여하기
│  ├─ Feedback.jsx       # 토스트·확인 창
│  └─ ...
├─ firebase.js           # Firebase 연결
├─ house.js              # Firestore에 집 데이터 저장·구독
├─ merge.js              # 다른 집에 참여할 때 재고 합치기
└─ feedback.js           # toast() / ask()
public/
├─ _headers              # 보안 헤더 (Cloudflare Pages)
├─ manifest.webmanifest  # PWA 정보
└─ sw.js                 # 서비스 워커
firestore.rules          # Firestore 보안 규칙
```

<br>

## 실행 방법

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist 폴더에 배포용 파일 만들기
npm run lint     # 코드 검사 (oxlint)
```

Firebase 설정값(`src/firebase.js`)은 공개돼도 되는 값이에요. 실제 데이터는 [`firestore.rules`](firestore.rules) 보안 규칙이 지켜요. 내 Firebase 프로젝트로 실행하려면 설정값을 바꾸고 규칙을 콘솔에 게시하면 돼요.

<br>

## 앞으로 하고 싶은 것

- **영수증 인식**: 장보기 탭에서 영수증을 찍으면 AI가 산 물건을 읽고 내 재고와 짝지어 보여주기. AI 키는 화면 코드에 넣지 않고 서버(Cloudflare Pages Functions)에 숨길 예정이에요.
