// 화면 아래에 붙어 있는 탭 3개
const tabs = [
  { value: 'stock', label: '재고' },
  { value: 'shopping', label: '장보기' },
  { value: 'add', label: '추가' },
]

function TabBar({ tab, onChangeTab }) {
  return (
    <nav className="tab-bar">
      {tabs.map((t) => (
        <button
          key={t.value}
          className={tab === t.value ? 'active' : ''}
          onClick={() => onChangeTab(t.value)}
        >
          {t.label}
        </button>
      ))}
    </nav>
  )
}

export default TabBar
