import { useGame } from '../store/gameContext'
import type { SoulBoneSlot } from '../types/game'

const SLOT_LABELS: Record<SoulBoneSlot, string> = {
  head: '头骨',
  torso: '躯干骨',
  right_arm: '右臂骨',
  left_arm: '左臂骨',
  right_leg: '右腿骨',
  left_leg: '左腿骨',
}

const SLOT_ICONS: Record<SoulBoneSlot, string> = {
  head: '💀',
  torso: '🦴',
  right_arm: '💪',
  left_arm: '🤚',
  right_leg: '🦵',
  left_leg: '🦿',
}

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

interface SoulBonePanelProps {
  onBack: () => void
}

export default function SoulBonePanel({ onBack }: SoulBonePanelProps) {
  const { state, dispatch } = useGame()
  const bones = state.soulBones
  const slots: SoulBoneSlot[] = ['head', 'torso', 'right_arm', 'left_arm', 'right_leg', 'left_leg']

  return (
    <div className="soul-bone-panel">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="panel-title">魂骨系统</h3>
      <p className="panel-subtitle">来自强敌的骨骼，嵌入体内可获得额外能力。</p>
      <div className="bone-slots">
        {slots.map(slot => {
          const bone = bones[slot]
          return (
            <div key={slot} className={`bone-slot ${bone ? 'bone-slot-equipped' : 'bone-slot-empty'}`}>
              <div className="bone-slot-header">
                <span className="bone-slot-icon">{SLOT_ICONS[slot]}</span>
                <span className="bone-slot-label">{SLOT_LABELS[slot]}</span>
              </div>
              {bone ? (
                <div className="bone-info">
                  <div className="bone-name" style={{ color: RARITY_COLOR[bone.rarity] }}>
                    {bone.icon} {bone.name}
                    <span className="bone-rarity-tag">{RARITY_LABEL[bone.rarity]}</span>
                  </div>
                  <div className="bone-source">来源：{bone.sourceName}</div>
                  <div className="bone-desc">{bone.description}</div>
                  <div className="bone-stats">
                    {bone.passiveStats.attack && <span>⚔️ +{bone.passiveStats.attack}</span>}
                    {bone.passiveStats.defense && <span>🛡️ +{bone.passiveStats.defense}</span>}
                    {bone.passiveStats.speed && <span>💨 +{bone.passiveStats.speed}</span>}
                    {bone.passiveStats.maxHp && <span>❤️ +{bone.passiveStats.maxHp}</span>}
                    {bone.passiveStats.maxMana && <span>💧 +{bone.passiveStats.maxMana}</span>}
                  </div>
                  {bone.activeSkill && (
                    <div className="bone-active-skill">
                      主动技能：{bone.activeSkill.name} - {bone.activeSkill.description}
                    </div>
                  )}
                  <button
                    className="btn-secondary bone-unequip-btn"
                    onClick={() => dispatch({ type: 'UNEQUIP_SOUL_BONE', slot })}
                  >
                    取下
                  </button>
                </div>
              ) : (
                <div className="bone-empty-hint">空槽 - 击败特殊敌人后可获得魂骨</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
