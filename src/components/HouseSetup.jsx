// 로그인했는데 아직 집이 없을 때 보여주는 화면
function HouseSetup({ itemCount, onCreate }) {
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
    </div>
  )
}

export default HouseSetup
