// 여러 컴포넌트가 같이 쓰는 데이터를 모아둔 파일

// 기본 구역 목록 (처음 실행할 때 이걸로 시작, 이후엔 사용자가 바꿀 수 있음)
// value는 데이터에 저장되는 값, label은 화면에 보이는 글자
export const defaultLocations = [
  { value: 'fridge', label: '냉장고' },
  { value: 'bath', label: '욕실' },
  { value: 'kitchen', label: '주방' },
  { value: 'living', label: '생활용품' },
]

// 자취 필수템 템플릿 (처음 시작할 때 골라서 한 번에 담기)
export const templateItems = [
  { name: '우유', location: 'fridge', minQuantity: 1, consumable: true },
  { name: '계란', location: 'fridge', minQuantity: 4, consumable: false },
  { name: '생수', location: 'fridge', minQuantity: 2, consumable: false },
  { name: '김치', location: 'fridge', minQuantity: 1, consumable: true },
  { name: '휴지', location: 'bath', minQuantity: 2, consumable: true },
  { name: '샴푸', location: 'bath', minQuantity: 1, consumable: true },
  { name: '바디워시', location: 'bath', minQuantity: 1, consumable: true },
  { name: '치약', location: 'bath', minQuantity: 1, consumable: true },
  { name: '칫솔', location: 'bath', minQuantity: 1, consumable: true },
  { name: '쌀', location: 'kitchen', minQuantity: 1, consumable: true },
  { name: '라면', location: 'kitchen', minQuantity: 3, consumable: false },
  { name: '식용유', location: 'kitchen', minQuantity: 1, consumable: true },
  { name: '주방세제', location: 'kitchen', minQuantity: 1, consumable: true },
  { name: '키친타월', location: 'kitchen', minQuantity: 1, consumable: true },
  { name: '세탁세제', location: 'living', minQuantity: 1, consumable: true },
  { name: '섬유유연제', location: 'living', minQuantity: 1, consumable: true },
  { name: '쓰레기봉투', location: 'living', minQuantity: 5, consumable: false },
  { name: '물티슈', location: 'living', minQuantity: 1, consumable: true },
]

// 글꼴 고르기 (메뉴의 '글꼴·글자 크기'). css는 CSS 변수 --font에 넣을 값
// 갈무리 글꼴들은 index.html에서 불러온 galmuri.css에 다 들어 있음
// 기본 고딕은 기기에 원래 있는 글꼴이라 따로 내려받지 않음
export const fontOptions = [
  { value: 'galmuri11', label: '갈무리', css: "'Galmuri11', 'Courier New', monospace" },
  { value: 'galmuri14', label: '갈무리 굵은 픽셀', css: "'Galmuri14', 'Courier New', monospace" },
  {
    value: 'system',
    label: '기본 고딕',
    css: "-apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif",
  },
]

// 글자 크기 고르기. px는 html 글자 크기 (CSS의 rem이 이 값을 기준으로 커지고 작아짐)
export const sizeOptions = [
  { value: 'small', label: '작게', px: 14 },
  { value: 'normal', label: '보통', px: 16 },
  { value: 'large', label: '크게', px: 18 },
]
