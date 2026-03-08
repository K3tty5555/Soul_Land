import { useGame } from '../store/gameContext'
import { ZONES } from '../data/zones'
import type { ZoneId } from '../types/game'

interface ZoneSelectScreenProps {
  onBack: () => void
}

export default function ZoneSelectScreen({ onBack }: ZoneSelectScreenProps) {
  const { state, dispatch } = useGame()
  const player = state.player!
  const currentZoneId = state.currentZoneId

  const canAccessZone = (zoneId: ZoneId): boolean => {
    const zone = ZONES.find(z => z.id === zoneId)
    if (!zone) return false
    const cond = zone.unlockCondition
    if (cond.type === 'default') return true
    if (cond.type === 'complete_zone') {
      return player.soulPower >= (cond.requiredSoulPower ?? 0)
    }
    return false
  }

  return (
    <div className="zone-select-screen">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="zone-select-title">选择修炼区域</h3>
      <p className="zone-select-sub">当前区域：{ZONES.find(z => z.id === currentZoneId)?.name ?? currentZoneId}</p>
      <div className="zone-list">
        {ZONES.map(zone => {
          const unlocked = canAccessZone(zone.id as ZoneId)
          const isActive = zone.id === currentZoneId
          return (
            <div
              key={zone.id}
              className={`zone-card ${isActive ? 'zone-card-active' : ''} ${!unlocked ? 'zone-card-locked' : 'selectable'}`}
              style={{ borderColor: unlocked ? zone.ambientColor : '#333' }}
              onClick={() => {
                if (unlocked && !isActive) {
                  dispatch({ type: 'CHANGE_ZONE', zoneId: zone.id as ZoneId })
                  onBack()
                }
              }}
            >
              <div className="zone-card-icon">{zone.icon}</div>
              <div className="zone-card-info">
                <div className="zone-card-name">
                  {zone.name}
                  {isActive && <span className="zone-active-tag"> [当前]</span>}
                </div>
                <div className="zone-card-subtitle">{zone.subtitle}</div>
                <div className="zone-card-desc">{zone.description}</div>
                <div className="zone-card-range">推荐魂力：{zone.soulPowerRecommended[0]}-{zone.soulPowerRecommended[1]}</div>
                {zone.specialMechanic && (
                  <div className="zone-card-mechanic">特色：{zone.specialMechanic}</div>
                )}
                {!unlocked && (
                  <div className="zone-card-lock">🔒 {zone.unlockCondition.description}</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
