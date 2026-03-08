import { useGame } from '../store/gameContext'

const RARITY_COLOR: Record<string, string> = {
  common: '#9ca3af',
  uncommon: '#4ade80',
  rare: '#60a5fa',
  epic: '#c084fc',
  legendary: '#f59e0b',
}

const RARITY_LABEL: Record<string, string> = {
  common: '普通',
  uncommon: '优良',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
}

interface CompanionPanelProps {
  onBack: () => void
}

export default function CompanionPanel({ onBack }: CompanionPanelProps) {
  const { state, dispatch } = useGame()
  const companion = state.companion

  return (
    <div className="companion-panel">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="panel-title">魂灵契约</h3>
      <p className="panel-subtitle">击败特殊魂兽后可契约魂灵，作为战斗伴侣。</p>

      {companion ? (
        <div className="companion-info-card">
          <div className="companion-header">
            <div className="companion-icon">{companion.icon}</div>
            <div>
              <div className="companion-name" style={{ color: RARITY_COLOR[companion.rarity] }}>
                {companion.name}
                <span className="companion-rarity-tag">{RARITY_LABEL[companion.rarity]}</span>
              </div>
              <div className="companion-level">等级 {companion.level}/{companion.maxLevel}</div>
            </div>
          </div>
          <div className="companion-desc">{companion.description}</div>
          <div className="companion-passive-section">
            <div className="section-label">被动效果</div>
            <div className="companion-passive-desc">{companion.passiveEffect.description}</div>
          </div>
          {companion.activeSkill && (
            <div className="companion-active-section">
              <div className="section-label">主动技能</div>
              <div className="companion-active-name">{companion.activeSkill.name}</div>
              <div className="companion-active-desc">{companion.activeSkill.description}</div>
              <div className="companion-active-trigger">每 {companion.activeSkill.triggerInterval} 回合触发一次</div>
            </div>
          )}
          <button
            className="btn-secondary"
            style={{ marginTop: '1rem' }}
            onClick={() => dispatch({ type: 'SET_COMPANION', companion: null })}
          >
            解除契约
          </button>
        </div>
      ) : (
        <div className="companion-empty">
          <div className="companion-empty-icon">🌑</div>
          <p>尚未契约魂灵</p>
          <p className="empty-hint">在战斗中击败带有「可契约」标志的魂兽，胜利后有机会缔结契约。</p>
        </div>
      )}
    </div>
  )
}
