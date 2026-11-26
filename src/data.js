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
