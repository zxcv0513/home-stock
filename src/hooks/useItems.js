import { useState, useEffect, useCallback } from 'react'
import { defaultLocations } from '../data.js'

// 재고 데이터(물건·구역·살 것)를 들고 있고, 바꾸는 함수들을 모아둔 커스텀 훅
// 커스텀 훅: use로 시작하는 함수. 컴포넌트 안의 useState·useEffect 묶음을 따로 빼둔 것
// 이 기기의 localStorage에 자동 저장까지 여기서 함 (온라인 저장은 useHouseSync가 맡음)

// localStorage에 저장할 때 쓰는 이름표
const STORAGE_KEY = 'home-stock-items'
const LOCATION_KEY = 'home-stock-all-locations' // 구역 전체 (기본 + 직접 추가)
const OLD_LOCATION_KEY = 'home-stock-locations' // 예전 방식: 직접 추가한 구역만 저장
const EXTRAS_KEY = 'home-stock-extras' // 장보기 탭에서 직접 적은 살 것

// localStorage에서 읽기. 없으면(첫 실행) fallback
function load(key, fallback) {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) : fallback
}

export function useItems() {
  // 물건 목록
  const [items, setItems] = useState(() => load(STORAGE_KEY, []))
  // 구역 목록 (이름 변경·삭제가 되도록 기본 구역까지 전부 저장)
  const [locations, setLocations] = useState(() => {
    // 처음이면 기본 구역으로 시작 (예전 방식으로 추가해둔 구역이 있으면 뒤에 붙이기)
    return load(LOCATION_KEY, [...defaultLocations, ...load(OLD_LOCATION_KEY, [])])
  })
  // 장보기 탭에서 직접 적은 살 것 [{ id, name, location }]
  const [extras, setExtras] = useState(() => load(EXTRAS_KEY, []))

  // 바뀔 때마다 localStorage에 저장
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items])
  useEffect(() => localStorage.setItem(LOCATION_KEY, JSON.stringify(locations)), [locations])
  useEffect(() => localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras)), [extras])

  // ----- 통째로 바꾸기 (서버에서 받았을 때, 초기화할 때) -----

  // 서버에서 받은 데이터로 바꾸기
  // useCallback: 화면을 다시 그려도 '같은 함수'를 계속 쓰게 함
  //  → useHouseSync의 구독 useEffect가 이 함수를 의존성에 넣어도, 그때마다 다시 구독하지 않음
  //  (set 함수만 쓰니까 [] = 처음 만든 함수를 계속 써도 안전함)
  const replaceAll = useCallback((data) => {
    setItems(data.items)
    setLocations(data.locations)
    setExtras(data.extras)
  }, [])

  // 처음 상태로 (물건·살 것 비우고 기본 구역만)
  const resetAll = useCallback(() => {
    replaceAll({ items: [], locations: defaultLocations, extras: [] })
  }, [replaceAll])

  // localStorage를 바로 비우기 (로그아웃 후 페이지를 새로 열기 직전에. 자동 저장을 기다릴 시간이 없어서)
  function clearSaved() {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(LOCATION_KEY)
    localStorage.removeItem(EXTRAS_KEY)
  }

  // ----- 물건 하나 고치기 -----

  // id가 같은 물건만 change 함수로 고치고, 나머지는 그대로 (아래 함수들이 같이 씀)
  function updateItem(id, change) {
    setItems(items.map((item) => (item.id === id ? change(item) : item)))
  }

  // 수량을 amount만큼 바꾸기 (+1 또는 -1, 0 밑으로는 안 내려감)
  // 다 쓰면(0개) 유통기한도 지우기 (다 쓴 물건의 날짜라 더 이상 의미 없음)
  function changeQuantity(id, amount) {
    updateItem(id, (item) => {
      const quantity = Math.max(0, item.quantity + amount)
      return { ...item, quantity, expiry: quantity === 0 ? '' : item.expiry }
    })
  }

  // 최소 수량을 amount만큼 바꾸기 (0 밑으로는 안 내려감)
  function changeMinQuantity(id, amount) {
    updateItem(id, (item) => ({ ...item, minQuantity: Math.max(0, item.minQuantity + amount) }))
  }

  // 유통기한 바꾸기 (지우면 '')
  function changeExpiry(id, expiry) {
    updateItem(id, (item) => ({ ...item, expiry }))
  }

  function renameItem(id, name) {
    updateItem(id, (item) => ({ ...item, name }))
  }

  // 다른 구역으로 옮기기
  function changeLocation(id, location) {
    updateItem(id, (item) => ({ ...item, location }))
  }

  // 소모품 여부 뒤집기 (켜져 있으면 끄고, 꺼져 있으면 켜기)
  function toggleConsumable(id) {
    updateItem(id, (item) => ({ ...item, consumable: !item.consumable }))
  }

  // id가 같은 물건만 빼고 나머지로 새 목록 만들기 = 삭제
  function deleteItem(id) {
    setItems(items.filter((item) => item.id !== id))
  }

  // ----- 물건 추가 -----

  // 새 물건을 목록 끝에 붙이기
  function addItem(newItem) {
    setItems([...items, newItem])
  }

  // 템플릿에서 고른 물건들을 한 번에 담기
  function addTemplateItems(picked) {
    const newItems = picked.map((t) => ({
      ...t, // name, location, minQuantity, consumable
      id: crypto.randomUUID(), // 한 번에 여러 개를 만들어도 안 겹치는 무작위 id
      quantity: t.minQuantity, // 일단 '있다'고 보고 최소 수량만큼 (장보기 목록에 바로 안 올라가게)
      expiry: '',
    }))
    setItems([...items, ...newItems])
  }

  // ----- 장보기 -----

  // 장보기에서 체크한 것들을 재고에 반영하기
  // - 재고에 있던 물건: 수량을 최소 수량만큼 채우기 (그러면 장보기 목록에서 빠짐)
  // - 직접 적은 살 것: 재고에 새로 넣기 (같은 이름이 이미 있으면 그 물건 수량 +1)
  function restock(ids) {
    let newItems = items.map((item) =>
      ids.includes(item.id) ? { ...item, quantity: item.minQuantity } : item,
    )

    // 체크한 직접 적은 살 것들을 하나씩 재고에 넣기
    const boughtExtras = extras.filter((extra) => ids.includes(extra.id))
    boughtExtras.forEach((extra) => {
      const same = newItems.find((item) => item.name === extra.name)
      if (same) {
        newItems = newItems.map((item) =>
          item.id === same.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      } else {
        newItems = [
          ...newItems,
          {
            id: extra.id,
            name: extra.name,
            location: extra.location || locations[0].value, // 구역이 없던 예전 메모는 첫 구역으로
            quantity: 1,
            minQuantity: 1,
            expiry: '',
            consumable: true,
          },
        ]
      }
    })

    setItems(newItems)
    // 재고로 옮겼으니 직접 적은 목록에서는 지우기
    setExtras(extras.filter((extra) => !ids.includes(extra.id)))
  }

  // 장보기 목록에 살 것 직접 적기 (사 오면 고른 구역의 재고로 들어감)
  function addExtra(name, location) {
    setExtras([...extras, { id: crypto.randomUUID(), name, location }])
  }

  // 직접 적은 살 것 지우기 (안 사도 되게 됐을 때)
  function deleteExtra(id) {
    setExtras(extras.filter((extra) => extra.id !== id))
  }

  // ----- 구역 -----

  // 이름이 비었거나, (자기 자신 말고) 같은 이름의 구역이 이미 있으면 true
  function isBadLocationName(label, exceptValue) {
    return label === '' || locations.some((loc) => loc.label === label && loc.value !== exceptValue)
  }

  // 새 구역 추가. 성공하면 true, 이름이 잘못됐으면 false
  function addLocation(label) {
    if (isBadLocationName(label)) return false
    // value는 데이터에 저장되는 이름표라 겹치지 않게 무작위 id로 만들기
    setLocations([...locations, { value: 'custom-' + crypto.randomUUID(), label }])
    return true
  }

  // 구역 이름 바꾸기 (물건에는 value가 저장돼 있어서 물건은 안 고쳐도 됨)
  function renameLocation(value, label) {
    if (isBadLocationName(label, value)) return false
    setLocations(locations.map((loc) => (loc.value === value ? { ...loc, label } : loc)))
    return true
  }

  // 구역 삭제 (물건이 남아 있는지는 LocationManager에서 미리 확인함)
  function deleteLocation(value) {
    setLocations(locations.filter((loc) => loc.value !== value))
  }

  // 컴포넌트에서 쓸 값과 함수들을 한 묶음으로 돌려주기
  return {
    items,
    locations,
    extras,
    replaceAll,
    resetAll,
    clearSaved,
    changeQuantity,
    changeMinQuantity,
    changeExpiry,
    renameItem,
    changeLocation,
    toggleConsumable,
    deleteItem,
    addItem,
    addTemplateItems,
    restock,
    addExtra,
    deleteExtra,
    addLocation,
    renameLocation,
    deleteLocation,
  }
}
