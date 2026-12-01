// 다른 집에 참여할 때, 내 재고를 그 집 재고에 합치기
// house: 그 집 데이터, mine: 참여 전 내 데이터 (둘 다 { items, locations, extras })
// 합치는 규칙
//   구역: 이름이 같으면 같은 구역으로 보고, 그 집에 없는 구역만 뒤에 붙이기
//   물건: 이름이 같으면 수량 더하기 (같이 살게 되면 물건도 실제로 합쳐지니까)
//         없으면 새로 추가
//   살 것: 이름이 같으면 하나만 남기기
export function mergeHouse(house, mine) {
  const locations = [...house.locations]
  // 내 구역 value → 합친 뒤의 구역 value (예: 'custom-123' → 그 집의 같은 이름 구역 value)
  const locationMap = {}
  mine.locations.forEach((loc, index) => {
    const sameName = locations.find((l) => l.label === loc.label)
    if (sameName) {
      locationMap[loc.value] = sameName.value
      return
    }
    // value가 이미 쓰이고 있으면(이름만 다른 구역) 새 value 만들기
    const taken = locations.some((l) => l.value === loc.value)
    const value = taken ? `custom-${Date.now()}-${index}` : loc.value
    locations.push({ value, label: loc.label })
    locationMap[loc.value] = value
  })

  // id가 겹치지 않게, 지금 있는 id들보다 큰 숫자를 하나씩 나눠주기
  let nextId = Math.max(0, ...house.items.map((i) => i.id), ...house.extras.map((e) => e.id)) + 1

  // 그 집 물건을 복사해서 시작 (원래 데이터를 직접 바꾸지 않으려고)
  const items = house.items.map((item) => ({ ...item }))
  mine.items.forEach((myItem) => {
    const same = items.find((item) => item.name === myItem.name)
    if (same) {
      same.quantity += myItem.quantity
    } else {
      items.push({ ...myItem, id: nextId++, location: locationMap[myItem.location] || myItem.location })
    }
  })

  const extras = [...house.extras]
  mine.extras.forEach((myExtra) => {
    if (extras.some((extra) => extra.name === myExtra.name)) return
    extras.push({ ...myExtra, id: nextId++, location: locationMap[myExtra.location] || myExtra.location })
  })

  return { items, locations, extras }
}
