import type { FactionReputationMap, FactionId } from '../types/game'
import { loadFactionRep, saveFactionRep, applyFactionRepChanges } from '../store/persistentStorage'
import { BALANCE } from '../config/gameBalance'

export function getFactionRepLabel(rep: number): string {
  if (rep >= BALANCE.FACTION.REWARD_THRESHOLD_HONORED) return '崇敬'
  if (rep >= BALANCE.FACTION.REWARD_THRESHOLD_FRIENDLY) return '友好'
  if (rep >= 0) return '中立'
  if (rep >= -30) return '冷淡'
  return '敌对'
}

export function getFactionRepColor(rep: number): string {
  if (rep >= 70) return '#4CAF80'
  if (rep >= 30) return '#00B4D8'
  if (rep >= 0) return '#9ca3af'
  if (rep >= -30) return '#E8A020'
  return '#E05050'
}

// 将本局好感度变化合并到全局持久存储
export function commitFactionRepChanges(changes: Partial<FactionReputationMap>): void {
  const base = loadFactionRep()
  const merged = applyFactionRepChanges(base, changes)
  saveFactionRep(merged)
}

// 检查是否满足好感度要求
export function checkFactionRepRequirement(factionId: FactionId, required: number): boolean {
  const rep = loadFactionRep()
  return (rep[factionId] ?? 0) >= required
}
