import { useState } from 'react'
import { useGame } from '../store/gameContext'

export default function QuestPanel() {
  const { state, dispatch } = useGame()
  const [open, setOpen] = useState(false)
  const quests = state.activeQuests ?? []
  const unclaimed = quests.filter(q => q.completed && !q.claimed).length

  return (
    <div className={`quest-panel ${open ? 'open' : ''}`}>
      <button className="quest-toggle" onClick={() => setOpen(o => !o)}>
        <span>📋</span>
        <span className="quest-toggle-label">任务</span>
        {unclaimed > 0 && <span className="quest-badge">{unclaimed}</span>}
      </button>
      {open && (
        <div className="quest-list">
          <div className="quest-list-header">当前任务</div>
          {quests.length === 0 && <div className="quest-empty">暂无任务</div>}
          {quests.map(q => (
            <div key={q.template.id} className={`quest-item ${q.completed ? 'done' : ''}`}>
              <div className="quest-item-header">
                <span className="quest-icon">{q.template.icon}</span>
                <span className="quest-title">{q.template.title}</span>
                {q.completed && <span className="quest-check">✓</span>}
              </div>
              <div className="quest-desc">{q.template.description}</div>
              <div className="quest-progress-row">
                <div className="quest-progress-bg">
                  <div
                    className="quest-progress-fill"
                    style={{ width: `${Math.min(100, (q.progress / q.template.target) * 100)}%` }}
                  />
                </div>
                <span className="quest-progress-text">{Math.min(q.progress, q.template.target)}/{q.template.target}</span>
              </div>
              {q.completed && (
                <div className="quest-reward-row">
                  <span className="quest-reward-desc">奖励：{q.template.rewardDesc}</span>
                  {!q.claimed ? (
                    <button
                      className="quest-claim-btn"
                      onClick={(e) => { e.stopPropagation(); dispatch({ type: 'CLAIM_QUEST_REWARD', questId: q.template.id }) }}
                    >
                      领取 ✓
                    </button>
                  ) : (
                    <span className="quest-claimed-tag">已领取</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
