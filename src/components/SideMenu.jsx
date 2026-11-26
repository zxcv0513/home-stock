import { useState } from 'react'

// 헤더 오른쪽 위 햄버거 버튼(☰) + 옆에서 나오는 메뉴 패널
// menuItems: [{ label: '보이는 글자', onClick: 누르면 실행할 함수, disabled: 못 누르게 할지 }]
function SideMenu({ menuItems }) {
  // 패널이 열려 있는지
  const [open, setOpen] = useState(false)

  // 메뉴 항목을 누르면: 패널을 닫고 그 기능 실행
  function handleClick(menuItem) {
    setOpen(false)
    menuItem.onClick()
  }

  return (
    <>
      <button className="menu-button" onClick={() => setOpen(true)} aria-label="메뉴 열기">
        ☰
      </button>

      {/* 패널과 뒤 판은 항상 그려두고, open 클래스로 보이기/숨기기 (그래야 스르륵 움직임) */}
      <div className={open ? 'menu-backdrop open' : 'menu-backdrop'} onClick={() => setOpen(false)} />

      <nav className={open ? 'side-menu open' : 'side-menu'}>
        <div className="side-menu-header">
          <h2>MENU</h2>
          <button onClick={() => setOpen(false)} aria-label="메뉴 닫기">
            ✕
          </button>
        </div>

        <ul>
          {menuItems.map((menuItem) => (
            <li key={menuItem.label}>
              <button onClick={() => handleClick(menuItem)} disabled={menuItem.disabled}>
                {menuItem.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

export default SideMenu
