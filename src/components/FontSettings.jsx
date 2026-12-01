import { fontOptions, sizeOptions } from '../data.js'

// 글꼴·글자 크기 고르기 화면
// 누르는 즉시 앱 전체에 바뀐 모습이 보여서, 따로 '저장' 버튼은 없음
// font: { family: 'galmuri11', size: 'normal' }
function FontSettings({ font, onChange, onClose }) {
  // 버튼 한 줄 그리기 (글꼴 줄, 크기 줄이 똑같이 씀)
  // key: font 안에서 바꿀 칸 이름 ('family' 또는 'size')
  function renderChoices(options, key) {
    return (
      <div className="filter">
        {options.map((option) => (
          <button
            key={option.value}
            className={font[key] === option.value ? 'active' : ''}
            // 글꼴 버튼은 그 글꼴로 보여주기 (미리보기)
            style={key === 'family' ? { fontFamily: option.css } : undefined}
            // ...font: 원래 값을 복사하고, 고른 칸 하나만 바꾸기
            onClick={() => onChange({ ...font, [key]: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="house-setup">
      <h2 className="section-title">글꼴</h2>
      {renderChoices(fontOptions, 'family')}

      <h2 className="section-title join-title">글자 크기</h2>
      {renderChoices(sizeOptions, 'size')}

      <p className="hint">이 기기에만 저장돼요. 같이 쓰는 사람 화면은 안 바뀌어요.</p>
      <button className="copy-button" onClick={onClose}>
        닫기
      </button>
    </div>
  )
}

export default FontSettings
