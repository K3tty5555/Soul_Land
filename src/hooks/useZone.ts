import { useMemo } from 'react'
import type { ZoneId, ZoneProgress } from '../types/game'
import { ZONES } from '../data/zones'
import { loadZoneProgress } from '../store/persistentStorage'

export function useZone(currentZoneId: ZoneId) {
  const zone = useMemo(() => ZONES.find(z => z.id === currentZoneId), [currentZoneId])
  return { zone }
}

// 检查某个区域是否可以解锁
export function canUnlockZone(
  zoneId: ZoneId,
  zoneProgress: ZoneProgress[],
  soulPower: number
): boolean {
  const zone = ZONES.find(z => z.id === zoneId)
  if (!zone) return false

  const cond = zone.unlockCondition

  if (cond.type === 'default') return true

  if (cond.type === 'complete_zone') {
    const prevZoneCompleted = zoneProgress.find(p => p.zoneId === cond.requiredZoneId)?.completed ?? false
    const soulPowerOk = !cond.requiredSoulPower || soulPower >= cond.requiredSoulPower
    return prevZoneCompleted && soulPowerOk
  }

  if (cond.type === 'soul_power') {
    return soulPower >= (cond.requiredSoulPower ?? 0)
  }

  return false
}

// 获取所有已解锁区域
export function getUnlockedZones(zoneProgress: ZoneProgress[], soulPower: number): ZoneId[] {
  return ZONES.filter(zone => {
    const progress = zoneProgress.find(p => p.zoneId === zone.id)
    if (progress?.unlocked) return true
    return canUnlockZone(zone.id, zoneProgress, soulPower)
  }).map(z => z.id)
}

// 重新导出以便外部使用
export { loadZoneProgress }
