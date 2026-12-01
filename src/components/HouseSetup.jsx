import JoinForm from './JoinForm.jsx'

// 로그인했는데 아직 집이 없을 때 보여주는 화면
// 1) 새 집 만들기  2) 다른 사람에게 받은 집 코드로 참여하기
function HouseSetup({ itemCount, myCount, onCreate, onJoin }) {
  return (
    <div className="house-setup">
      <h2 className="section-title">우리 집 만들기</h2>
      <p className="hint">
        집을 만들면 재고가 온라인에 저장돼서, 같은 계정으로 로그인한 어느 기기에서든 볼 수 있어요.
      </p>

      <button className="submit-button" onClick={onCreate}>
        새 집 만들기
      </button>
      <p className="hint">지금 이 기기에 있는 물건 {itemCount}개로 시작해요.</p>

      <h2 className="section-title join-title">집 코드로 참여하기</h2>
      <p className="hint">
        같이 사는 사람에게 받은 집 코드를 넣으면 그 집 재고를 같이 써요. 코드는 상대가 초대 버튼을 누른 뒤
        10분 동안만 쓸 수 있어요.
      </p>

      {/* 아직 집이 없으니, 합치지 않으면 이 기기에만 있던 재고는 사라짐 */}
      <JoinForm
        myCount={myCount}
        dropNote="합치지 않으면 이 기기에만 있던 재고는 사라져요."
        onJoin={onJoin}
      />
    </div>
  )
}

export default HouseSetup
