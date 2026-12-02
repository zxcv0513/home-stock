import { useState } from 'react'
import StockList from './components/StockList.jsx'
import ItemForm from './components/ItemForm.jsx'
import TabBar from './components/TabBar.jsx'
import ShoppingList from './components/ShoppingList.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import SideMenu from './components/SideMenu.jsx'
import HouseSetup from './components/HouseSetup.jsx'
import JoinForm from './components/JoinForm.jsx'
import FontSettings from './components/FontSettings.jsx'
import Feedback from './components/Feedback.jsx'
import Coachmark from './components/Coachmark.jsx'
import { ask } from './feedback.js'
import { useItems } from './hooks/useItems.js'
import { useAuth } from './hooks/useAuth.js'
import { useHouseSync } from './hooks/useHouseSync.js'
import { useToday } from './hooks/useToday.js'
import { useFontSettings } from './hooks/useFontSettings.js'

// App: 화면 흐름(어느 탭·어느 화면을 보여줄지)만 맡음
// 데이터와 그 데이터를 바꾸는 일은 커스텀 훅(src/hooks)에 나눠둠
//   useItems        재고·구역·살 것 + 고치는 함수 + localStorage 저장
//   useAuth         Google 로그인
//   useHouseSync    집 찾기·실시간 동기화·초대·참여·내보내기
//   useToday        오늘 날짜 (자정이 지나면 바뀜)
//   useFontSettings 글꼴·글자 크기
function App() {
  const stock = useItems()
  const { items, locations, extras } = stock
  const { user, login, logout } = useAuth()
  const house = useHouseSync(user, stock)
  const today = useToday()
  const [font, setFont] = useFontSettings()

  // ----- 화면 흐름 -----
  // 지금 보고 있는 탭 ('stock' / 'shopping' / 'add')
  const [tab, setTab] = useState('stock')
  // 추가 탭에서 템플릿 고르기 화면을 열었는지
  const [showTemplate, setShowTemplate] = useState(false)
  // 메뉴의 '다른 집에 참여하기' 화면을 열었는지
  const [showJoin, setShowJoin] = useState(false)
  // 글꼴·글자 크기 화면을 열었는지
  const [showFont, setShowFont] = useState(false)
  // 사용법 안내(코치마크)를 보여줄지: 한 번 끝까지 보거나 건너뛰면 localStorage에 기록 → 다음부터 안 뜸
  const [showTour, setShowTour] = useState(() => localStorage.getItem('home-stock-tour-done') !== 'true')

  // 사용법 안내를 끝냈을 때
  function finishTour() {
    localStorage.setItem('home-stock-tour-done', 'true')
    setShowTour(false)
  }

  // 메뉴: 사용법 다시 보기 (재고 탭에서 다시 시작)
  function replayTour() {
    changeTab('stock')
    setShowTour(true)
  }

  // 탭 바꾸기. 다른 탭으로 가면 열려 있던 화면들은 닫기
  function changeTab(newTab) {
    setTab(newTab)
    setShowTemplate(false)
    setShowJoin(false)
    setShowFont(false)
  }

  // 메뉴: '다른 집에 참여하기' 화면 열기
  function openJoin() {
    setShowJoin(true)
    setShowTemplate(false)
    setShowFont(false)
  }

  // 메뉴: 추가 탭의 템플릿 고르기 화면으로 바로 가기
  function openTemplate() {
    setTab('add')
    setShowTemplate(true)
    setShowFont(false)
  }

  // ----- 데이터를 바꾸고 화면도 옮겨야 하는 것들 -----

  // 참여에 성공하면 참여 화면을 닫고 재고 탭으로
  async function handleJoin(code, merge) {
    if (await house.join(code, merge)) {
      setShowJoin(false)
      setTab('stock')
    }
  }

  // 로그아웃: 집에 들어가 있었으면 이 기기에 남은 집 재고도 지우기
  // (집이 없던 사람의 재고는 서버에 없고 이 기기에만 있는 거라 지우면 안 됨)
  async function handleLogout() {
    const wasInHouse = house.houseId !== null
    await logout()
    if (wasInHouse) await house.wipeDevice()
  }

  // 새 물건을 담고 재고 탭으로
  function handleAddItem(newItem) {
    stock.addItem(newItem)
    setTab('stock')
  }

  // 템플릿에서 고른 물건을 담고 재고 탭으로
  function handlePickTemplate(picked) {
    stock.addTemplateItems(picked)
    setShowTemplate(false)
    setTab('stock')
  }

  // 모든 물건과 구역을 지우고 처음 상태로 (물건이 0개라 템플릿 고르기 화면이 뜸)
  async function handleResetAll() {
    if (!(await ask('모든 물건과 구역을 지우고 처음 상태로 돌아갈까요? 되돌릴 수 없어요.', '초기화'))) return
    stock.resetAll()
    setShowTemplate(false)
    setTab('stock')
  }

  // 옆 메뉴 항목 (새 기능은 여기에 한 줄씩 추가하면 됨)
  const menuItems = [
    // 로그인했으면 로그아웃, 아니면 로그인
    user
      ? { label: `로그아웃 (${user.displayName})`, onClick: handleLogout }
      : { label: 'Google로 로그인', onClick: login },
  ]
  // 집에 들어가 있을 때만: 집 코드 공유, 다른 집 참여
  if (house.houseId) {
    menuItems.push({ label: `같이 쓸 사람 초대하기 (10분간 유효)`, onClick: house.invite })
    menuItems.push({ label: '다른 집에 참여하기', onClick: openJoin })
    // 내가 방장(멤버 목록 첫 번째)이면, 나 말고 다른 멤버마다 내보내기 항목
    if (house.isOwner) {
      house.people.members.slice(1).forEach((uid) => {
        // 이름을 아직 안 적은 멤버는 아이디 앞 6글자로 구분
        const name = house.people.names[uid] || `이름 모름 (${uid.slice(0, 6)})`
        menuItems.push({ label: `내보내기: ${name}`, onClick: () => house.kick(uid, name) })
      })
    }
  }
  menuItems.push({ label: '글꼴·글자 크기', onClick: () => setShowFont(true) })
  menuItems.push({ label: '필수템 템플릿에서 고르기', onClick: openTemplate })
  menuItems.push({ label: '사용법 다시 보기', onClick: replayTour })
  menuItems.push({ label: '데이터 초기화', onClick: handleResetAll })

  return (
    <div className="app">
      {/* 화면 안 알림(토스트)·확인 창: 어디서든 toast() / ask()로 띄움 */}
      <Feedback />
      {/* 영수증 맨 위 머리말 */}
      <header className="receipt-header">
        <SideMenu menuItems={menuItems} />
        <h1>HOME STOCK</h1>
        <p>★ 우리 집 재고 영수증 ★</p>
      </header>

      {/* 영수증 정보 줄: 왼쪽 라벨, 오른쪽 값 */}
      <div className="receipt-info">
        <p>
          <span>DATE</span>
          <span>{today}</span>
        </p>
        <p>
          <span>HOUSE NO.</span>
          {/* 집이 있으면 집 코드, 없으면 이 기기에만 저장 중 */}
          <span>{house.houseId ? `#${house.houseId}` : 'LOCAL'}</span>
        </p>
        {user && (
          <p>
            <span>OWNER</span>
            <span>{user.displayName}</span>
          </p>
        )}
      </div>

      {/* 글꼴·글자 크기 화면을 열면 그것만 보여주기 */}
      {showFont && <FontSettings font={font} onChange={setFont} onClose={() => setShowFont(false)} />}

      {/* 로그인 후: 불러오는 중이거나 집이 없으면 그 화면만 보여주기 */}
      {!showFont && house.loading && <p className="empty">불러오는 중...</p>}
      {!showFont && !house.loading && house.needHouse && (
        <HouseSetup
          itemCount={items.length}
          myCount={items.length + extras.length}
          onCreate={house.create}
          onJoin={handleJoin}
        />
      )}
      {/* 메뉴에서 연 '다른 집에 참여하기' 화면 */}
      {!showFont && !house.loading && !house.needHouse && showJoin && (
        <div className="house-setup">
          <h2 className="section-title">다른 집에 참여하기</h2>
          <p className="hint">받은 집 코드를 넣으면 그 집 재고를 같이 써요. (초대 후 10분 안에)</p>
          {/* 지금 집 재고는 서버의 지금 집에 그대로 있음 (이 기기 화면에서만 바뀜) */}
          <JoinForm
            myCount={items.length + extras.length}
            dropNote={`합치지 않아도 지금 재고는 지금 집(#${house.houseId})에 그대로 남아요.`}
            onJoin={handleJoin}
          />
          <button className="copy-button" onClick={() => setShowJoin(false)}>
            취소
          </button>
        </div>
      )}
      {!showFont && !house.loading && !house.needHouse && !showJoin && (
        <>
          {/* 선택된 탭의 화면만 보여주기 */}
          {/* 물건이 하나도 없으면(첫 실행) 재고 대신 템플릿 고르기 */}
          {tab === 'stock' && items.length === 0 && (
            <TemplatePicker existingNames={[]} locations={locations} onPick={handlePickTemplate} />
          )}
          {tab === 'stock' && items.length > 0 && (
            <StockList
              items={items}
              today={today}
              onChangeQuantity={stock.changeQuantity}
              onChangeExpiry={stock.changeExpiry}
              onDelete={stock.deleteItem}
              onRename={stock.renameItem}
              onToggleConsumable={stock.toggleConsumable}
              onChangeMinQuantity={stock.changeMinQuantity}
              onChangeLocation={stock.changeLocation}
              locations={locations}
              onAddLocation={stock.addLocation}
              onRenameLocation={stock.renameLocation}
              onDeleteLocation={stock.deleteLocation}
            />
          )}
          {tab === 'shopping' && (
            <ShoppingList
              items={items}
              extras={extras}
              locations={locations}
              onRestock={stock.restock}
              onAddExtra={stock.addExtra}
              onDeleteExtra={stock.deleteExtra}
            />
          )}
          {tab === 'add' && showTemplate && (
            <TemplatePicker
              existingNames={items.map((item) => item.name)}
              locations={locations}
              onPick={handlePickTemplate}
              onCancel={() => setShowTemplate(false)}
            />
          )}
          {tab === 'add' && !showTemplate && (
            <>
              <button className="template-open-button" onClick={() => setShowTemplate(true)}>
                📋 필수템 템플릿에서 고르기
              </button>
              <ItemForm onAdd={handleAddItem} locations={locations} />
            </>
          )}

          {/* 영수증 맨 아래: 인사말 + 바코드 (꾸미기용) */}
          <footer className="receipt-footer">
            <p>THANK YOU FOR SHOPPING AT HOME</p>
            <div className="barcode"></div>
            <p className="barcode-number">{today.replaceAll('-', ' ')}</p>
          </footer>

          <TabBar tab={tab} onChangeTab={changeTab} />

          {/* 사용법 안내: 재고 탭에 물건이 있을 때만 (− + 버튼을 비춰야 하니까)
              → 첫 실행이면 템플릿을 고른 직후에 뜸 */}
          {showTour && tab === 'stock' && items.length > 0 && <Coachmark onDone={finishTour} />}
        </>
      )}
    </div>
  )
}

export default App
