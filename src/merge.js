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
  mine.locations.forEach((loc) => {
    const sameName = locations.find((l) => l.label === loc.label)
    if (sameName) {
      locationMap[loc.value] = sameName.value
      return
    }
    // value가 이미 쓰이고 있으면(이름만 다른 구역) 새 value 만들기
    const taken = locations.some((l) => l.value === loc.value)
    const value = taken ? `custom-${crypto.randomUUID()}` : loc.value
    locations.push({ value, label: loc.label })
    locationMap[loc.value] = value
  })

  // 그 집 물건을 복사해서 시작 (원래 데이터를 직접 바꾸지 않으려고)
  // 합쳐서 새로 들어가는 물건·살 것은 새 id를 받음
  // (예전 id는 Date.now() 숫자라, 다른 집에서 만든 물건과 우연히 같을 수 있어서)
  const items = house.items.map((item) => ({ ...item }))
  mine.items.forEach((myItem) => {
    const same = items.find((item) => item.name === myItem.name)
    if (same) {
      same.quantity += myItem.quantity
    } else {
      items.push({ ...myItem, id: crypto.randomUUID(), location: locationMap[myItem.location] || myItem.location })
    }
  })

  const extras = [...house.extras]
  mine.extras.forEach((myExtra) => {
    if (extras.some((extra) => extra.name === myExtra.name)) return
    extras.push({ ...myExtra, id: crypto.randomUUID(), location: locationMap[myExtra.location] || myExtra.location })
  })

  return { items, locations, extras }
}
