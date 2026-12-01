import { useState } from 'react'

// 집 코드로 참여하는 입력칸 + '내 재고 합치기' 체크박스
// (집 만들기 화면, 메뉴의 '다른 집에 참여하기' 화면이 같이 씀)
// myCount: 지금 내 재고 + 살 것 개수
// dropNote: 합치지 않을 때 내 재고가 어떻게 되는지 안내 문구
function JoinForm({ myCount, dropNote, onJoin }) {
  const [code, setCode] = useState('')
  // 합치기: 기본으로 켜두기 (실수로 재고를 잃지 않게)
  const [merge, setMerge] = useState(true)

  function handleSubmit(e) {
    e.preventDefault() // 페이지 새로고침 막기
    onJoin(code, myCount > 0 && merge) // 합칠 게 없으면 합치기 안 함
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="location-form">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="예: ABC123"
          autoCapitalize="characters"
        />
        <button type="submit" disabled={code.trim() === ''}>
          참여
        </button>
      </div>

      {/* 합칠 재고가 있을 때만 고르게 하기 */}
      {myCount > 0 && (
        <>
          <label className="merge-label">
            <input type="checkbox" checked={merge} onChange={(e) => setMerge(e.target.checked)} />
            지금 재고 {myCount}개를 그 집 재고에 합치기
          </label>
          {/* 체크를 끄면 무슨 일이 생기는지 미리 알려주기 */}
          <p className="hint">
            {merge ? '같은 이름의 물건은 수량을 더해요.' : `⚠️ ${dropNote}`}
          </p>
        </>
      )}
    </form>
  )
}

export default JoinForm
