import { useGame } from '../store/gameContext'
import { FACTIONS } from '../data/factions'
import type { FactionReputationMap } from '../types/game'

const REP_LEVELS = [
  { min: 80, label: '崇拜', color: '#f59e0b' },
  { min: 60, label: '尊敬', color: '#60a5fa' },
  { min: 40, label: '友好', color: '#4ade80' },
  { min: 20, label: '中立', color: '#9ca3af' },
  { min: 0, label: '冷淡', color: '#6b7280' },
  { min: -100, label: '敌对', color: '#ef4444' },
]

function getRepLabel(rep: number): { label: string; color: string } {
  return REP_LEVELS.find(r => rep >= r.min) ?? REP_LEVELS[REP_LEVELS.length - 1]
}

interface FactionPanelProps {
  onBack: () => void
}

export default function FactionPanel({ onBack }: FactionPanelProps) {
  const { state } = useGame()
  const repChanges = state.factionRepChanges as FactionReputationMap

  return (
    <div className="faction-panel">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="panel-title">势力关系</h3>
      <p className="panel-subtitle">与各势力的好感度影响后续区域的开放与奖励。</p>
      <div className="faction-list">
        {FACTIONS.map(faction => {
          const rep = (repChanges[faction.id as keyof FactionReputationMap] ?? 0)
          const repInfo = getRepLabel(rep)
          const pct = Math.max(0, Math.min(100, (rep + 100) / 2))
          return (
            <div key={faction.id} className="faction-card">
              <div className="faction-header">
                <span className="faction-icon">{faction.icon}</span>
                <div>
                  <div className="faction-name">{faction.name}</div>
                  <div className="faction-desc">{faction.description}</div>
                </div>
              </div>
              <div className="faction-rep-row">
                <span className="faction-rep-label" style={{ color: repInfo.color }}>
                  {repInfo.label}
                </span>
                <div className="faction-rep-bar">
                  <div
                    className="faction-rep-fill"
                    style={{ width: `${pct}%`, background: repInfo.color }}
                  />
                </div>
                <span className="faction-rep-value">{rep > 0 ? '+' : ''}{rep}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
