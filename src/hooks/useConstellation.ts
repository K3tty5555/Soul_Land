import type { ConstellationBonus, ConstellationProgress, ConstellationId, ConstellationLevel } from '../types/game'
import { CONSTELLATIONS, getConstellationBonuses } from '../data/constellations'
import { loadConstellationProgress, saveConstellationProgress, unlockConstellation } from '../store/persistentStorage'

export function useConstellationBonuses(): ConstellationBonus[] {
  const progress = loadConstellationProgress()
  return getConstellationBonuses(progress)
}

// 检查并尝试解锁星座（根据已完成区域/魂力等条件）
export function checkAndUnlockConstellations(
  params: {
    completedZoneId?: string
    soulPower?: number
    factionRep?: Record<string, number>
  }
): ConstellationBonus[] {
  const progress = loadConstellationProgress()
  const newlyUnlocked: ConstellationBonus[] = []

  for (const bonus of CONSTELLATIONS) {
    const existing = progress.find(p => p.constellationId === bonus.constellationId)
    if (existing && existing.currentLevel >= bonus.level) continue

    const cond = bonus.unlockCondition
    let shouldUnlock = false

    if (cond.type === 'win_zone' && params.completedZoneId === cond.requirement) {
      shouldUnlock = true
    } else if (cond.type === 'soul_power' && params.soulPower !== undefined) {
      shouldUnlock = (params.soulPower >= Number(cond.requirement))
    } else if (cond.type === 'faction_rep' && params.factionRep) {
      const reqFaction = bonus.constellationId === 'sea_god_favor' ? 'sea_god_island' : 'shrek_academy'
      shouldUnlock = ((params.factionRep[reqFaction] ?? 0) >= Number(cond.requirement))
    }

    if (shouldUnlock) {
      unlockConstellation(bonus.constellationId, bonus.level as ConstellationLevel)
      newlyUnlocked.push(bonus)
    }
  }

  return newlyUnlocked
}

export function getAllConstellationProgress(): ConstellationProgress[] {
  return loadConstellationProgress()
}

// suppress unused import warning for saveConstellationProgress — available for callers
export { saveConstellationProgress }
