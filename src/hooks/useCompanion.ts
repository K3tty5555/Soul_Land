import type { SoulSpiritCompanion, Character, BattleLog } from '../types/game'

// 魂灵被动效果：每回合触发
export function applyCompanionPassive(
  companion: SoulSpiritCompanion,
  player: Character,
  makeLog: (msg: string, type: BattleLog['type']) => BattleLog
): { player: Character; logs: BattleLog[] } {
  const logs: BattleLog[] = []
  let updatedPlayer = { ...player }

  const { type, value } = companion.passiveEffect

  if (type === 'regen_hp') {
    const healed = Math.min(value, player.maxHp - player.currentHp)
    if (healed > 0) {
      updatedPlayer = { ...updatedPlayer, currentHp: player.currentHp + healed }
      logs.push(makeLog(`魂灵【${companion.name}】恢复了 ${healed} 点生命`, 'heal'))
    }
  } else if (type === 'regen_mana') {
    const regened = Math.min(value, player.maxMana - player.currentMana)
    if (regened > 0) {
      updatedPlayer = { ...updatedPlayer, currentMana: player.currentMana + regened }
      logs.push(makeLog(`魂灵【${companion.name}】补充了 ${regened} 点魂力`, 'effect'))
    }
  }
  // atk_buff 和 def_buff 是临时加成，在 calcDamage 时判断
  // counter_chance 在受到攻击时判断

  return { player: updatedPlayer, logs }
}

// 魂灵主动技能：每N回合触发一次
export function shouldCompanionActiveTrigger(companion: SoulSpiritCompanion, turn: number): boolean {
  if (!companion.activeSkill) return false
  return turn > 0 && turn % companion.activeSkill.triggerInterval === 0
}

// 计算魂灵主动技能伤害
export function calcCompanionActiveDamage(companion: SoulSpiritCompanion, playerAttack: number): number {
  if (!companion.activeSkill?.damage) return 0
  return Math.round(companion.activeSkill.damage * (1 + playerAttack / 200))
}

// 计算契约概率（基础 + 区域加成）
export function calcContractChance(baseChance: number, isStarForest: boolean): number {
  const bonus = isStarForest ? 0.30 : 0
  return Math.min(0.80, baseChance + bonus)
}
