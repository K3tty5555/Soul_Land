import type { SoulRing } from '../types/game'
import { RING_COLOR_MAP } from '../utils/gameUtils'

interface BattleRewardsProps {
  enemyName: string
  isBoss: boolean
  expGained: number
  spBefore: number
  spAfter: number
  rankBefore: string
  rankAfter: string
  attackBefore: number
  attackAfter: number
  defenseBefore: number
  defenseAfter: number
  speedBefore: number
  speedAfter: number
  maxHpBefore: number
  maxHpAfter: number
  materialsGained: string[]          // icon strings e.g. ['🔮', '🔩']
  ringAvailable: SoulRing | null     // if player can absorb, show this ring hint
  canAbsorb: boolean
  onContinue: () => void
}

export default function BattleRewardsScreen({
  enemyName, isBoss, expGained, spBefore, spAfter,
  rankBefore, rankAfter, attackBefore, attackAfter,
  defenseBefore, defenseAfter, speedBefore, speedAfter,
  maxHpBefore, maxHpAfter, materialsGained, ringAvailable, canAbsorb,
  onContinue,
}: BattleRewardsProps) {
  const leveledUp = Math.floor(spAfter / 10) > Math.floor(spBefore / 10)
  const rankChanged = rankBefore !== rankAfter

  return (
    <div className="battle-rewards-screen">
      <div className="rewards-header">
        <div className="rewards-icon">{isBoss ? '⚡' : '⚔️'}</div>
        <h3 className="rewards-title">{isBoss ? 'Boss 击败！' : '战斗胜利'}</h3>
        <p className="rewards-enemy">{enemyName} 倒下了</p>
      </div>

      <div className="rewards-exp-row">
        <span className="rewards-exp">+{expGained} 经验</span>
        <span className="rewards-sp">魂力 {spBefore} → {spAfter}</span>
      </div>

      {leveledUp && (
        <div className="rewards-levelup-banner">
          🌟 {rankChanged ? `境界突破！${rankBefore} → ${rankAfter}` : `魂力提升！等级 ${Math.floor(spBefore/10)} → ${Math.floor(spAfter/10)}`}
        </div>
      )}

      {(attackAfter !== attackBefore || defenseAfter !== defenseBefore || speedAfter !== speedBefore || maxHpAfter !== maxHpBefore) && (
        <div className="rewards-stats-table">
          <div className="rewards-stats-header">属性变化</div>
          {attackAfter !== attackBefore && (
            <div className="rewards-stat-row">
              <span>⚔️ 攻击</span>
              <span className="stat-before">{attackBefore}</span>
              <span className="stat-arrow">→</span>
              <span className="stat-after">{attackAfter}</span>
              <span className="stat-delta">+{attackAfter - attackBefore}</span>
            </div>
          )}
          {defenseAfter !== defenseBefore && (
            <div className="rewards-stat-row">
              <span>🛡️ 防御</span>
              <span className="stat-before">{defenseBefore}</span>
              <span className="stat-arrow">→</span>
              <span className="stat-after">{defenseAfter}</span>
              <span className="stat-delta">+{defenseAfter - defenseBefore}</span>
            </div>
          )}
          {speedAfter !== speedBefore && (
            <div className="rewards-stat-row">
              <span>💨 速度</span>
              <span className="stat-before">{speedBefore}</span>
              <span className="stat-arrow">→</span>
              <span className="stat-after">{speedAfter}</span>
              <span className="stat-delta">+{speedAfter - speedBefore}</span>
            </div>
          )}
          {maxHpAfter !== maxHpBefore && (
            <div className="rewards-stat-row">
              <span>❤️ 上限HP</span>
              <span className="stat-before">{maxHpBefore}</span>
              <span className="stat-arrow">→</span>
              <span className="stat-after">{maxHpAfter}</span>
              <span className="stat-delta">+{maxHpAfter - maxHpBefore}</span>
            </div>
          )}
        </div>
      )}

      {materialsGained.length > 0 && (
        <div className="rewards-materials">
          <span className="rewards-materials-label">获得材料：</span>
          {materialsGained.map((icon, i) => <span key={i}>{icon}</span>)}
        </div>
      )}

      {canAbsorb && ringAvailable && (
        <div className="rewards-ring-hint">
          <div className="ring-hint-dot" style={{ background: RING_COLOR_MAP[ringAvailable.color] ?? '#888' }} />
          <span>可吸收 {ringAvailable.years}年 魂环，点击继续选择</span>
        </div>
      )}

      <button className="btn-primary rewards-continue-btn" onClick={onContinue}>
        {canAbsorb ? '继续（选择魂环）→' : '选择天赐 →'}
      </button>
    </div>
  )
}
