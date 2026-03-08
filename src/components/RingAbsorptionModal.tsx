import type { SoulRing } from '../types/game'
import { RING_COLOR_MAP, RING_COLOR_CN } from '../utils/gameUtils'
import { getMaxSafeRingYears } from '../config/gameBalance'

interface RingAbsorptionModalProps {
  enemyName: string
  rings: SoulRing[]
  playerSoulPower: number
  currentRingCount: number
  onAbsorb: (ring: SoulRing) => void
  onSkip: () => void
}

export default function RingAbsorptionModal({
  enemyName, rings, playerSoulPower, currentRingCount, onAbsorb, onSkip
}: RingAbsorptionModalProps) {
  const maxSafeYears = getMaxSafeRingYears(playerSoulPower)
  const ringSlotIndex = currentRingCount + 1

  return (
    <div className="ring-absorption-overlay">
      <div className="ring-absorption-modal">
        <div className="absorption-header">
          <div className="absorption-title-icon">💍</div>
          <h3 className="absorption-title">魂环吸收</h3>
          <p className="absorption-subtitle">
            {enemyName}倒下，留下了魂力残骸。<br />
            这是你的第 {ringSlotIndex} 枚魂环机会。
          </p>
          <p className="absorption-safe-hint">
            当前魂力 {playerSoulPower}，安全吸收上限：{maxSafeYears}年
          </p>
        </div>

        <div className="absorption-rings">
          {rings.map((ring, i) => {
            const isDangerous = ring.years > maxSafeYears
            const isVeryDangerous = ring.years > maxSafeYears * 3
            const ringColor = RING_COLOR_MAP[ring.color] ?? '#888'
            return (
              <div
                key={i}
                className={`absorption-ring-card selectable ${isDangerous ? 'dangerous' : ''}`}
                style={{ borderColor: ringColor }}
                onClick={() => onAbsorb(ring)}
              >
                <div className="absorption-ring-dot" style={{ background: ringColor, boxShadow: `0 0 12px ${ringColor}` }} />
                <div className="absorption-ring-info">
                  <div className="absorption-ring-years" style={{ color: ringColor }}>
                    {ring.years.toLocaleString()}年 · {RING_COLOR_CN[ring.color] ?? ring.color}魂环
                  </div>
                  <div className="absorption-ring-skill">技能：{ring.skill.name}</div>
                  <div className="absorption-ring-skill-desc">{ring.skill.description}</div>
                  {isVeryDangerous && (
                    <div className="absorption-danger extreme">⚠️ 极度危险：年限远超承受上限，可能危及生命</div>
                  )}
                  {isDangerous && !isVeryDangerous && (
                    <div className="absorption-danger">⚠️ 有风险：年限超出安全范围</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <button className="btn-secondary absorption-skip-btn" onClick={onSkip}>
          放弃吸收，继续修炼
        </button>
      </div>
    </div>
  )
}
