import { useState, useCallback, useRef, useEffect } from 'react'
import type { Character, BattleState, BattleLog, SoulSkill, StatusEffect, EnemyTemplate } from '../types/game'
import { getSoulRank } from '../store/gameContext'
import { BALANCE } from '../config/gameBalance'

export const BASIC_ATTACK: SoulSkill = {
  id: 'basic_attack',
  name: '普通攻击',
  description: '基础物理攻击',
  manaCost: 0,
  damage: 40,
  cooldown: 0,
  currentCooldown: 0,
}

// ── 状态效果计算 ──
function applyStatusEffects(char: Character, makeLog: (message: string, type: BattleLog['type']) => BattleLog): { char: Character; logs: BattleLog[] } {
  const logs: BattleLog[] = []
  let hp = char.currentHp
  const effects = char.statusEffects
    .map(e => ({ ...e, duration: e.duration - 1 }))
    .filter(e => e.duration > 0)

  for (const e of effects) {
    if (e.type === 'burn') {
      hp = Math.max(0, hp - e.value)
      logs.push(makeLog(`${char.name} 受到燃烧伤害 ${e.value}`, 'damage'))
    } else if (e.type === 'poison') {
      hp = Math.max(0, hp - e.value)
      logs.push(makeLog(`${char.name} 受到中毒伤害 ${e.value}`, 'damage'))
    }
  }

  return { char: { ...char, currentHp: hp, statusEffects: effects }, logs }
}

// ── 计算技能伤害 ──
function calcDamage(attacker: Character, target: Character, skill: SoulSkill): { damage: number; isCrit: boolean } {
  if (!skill.damage) return { damage: 0, isCrit: false }
  const base = skill.damage * (attacker.attack / 100)
  const def = target.defense * 0.45
  const raw = Math.max(1, base - def * 0.4)
  const variance = 0.85 + Math.random() * 0.3
  const strengthBonus = attacker.statusEffects.find(e => e.type === 'strengthen')
  const boost = strengthBonus ? (1 + strengthBonus.value / 100) : 1
  const critRate = attacker.critRate ?? 0
  const isCrit = critRate > 0 && Math.random() < critRate
  const critMult = isCrit ? (attacker.critMultiplier ?? 1.5) : 1
  return { damage: Math.round(raw * variance * boost * critMult), isCrit }
}

// ── 冷却时间更新 ──
function tickCooldowns(skills: SoulSkill[]): SoulSkill[] {
  return skills.map(s => ({
    ...s,
    currentCooldown: Math.max(0, (s.currentCooldown ?? 0) - 1),
  }))
}

// ── 敌人AI ──
function enemyChooseSkill(enemy: Character, playerStatusEffects: StatusEffect[], aiStyle: string = 'balanced'): SoulSkill {
  const available = enemy.skills.filter(s => (s.currentCooldown ?? 0) === 0)
  if (available.length === 0) return BASIC_ATTACK

  const hpRatio = enemy.currentHp / enemy.maxHp
  const playerStunned = playerStatusEffects.some(e => e.type === 'stun')
  const selfStrengthened = enemy.statusEffects.some(e => e.type === 'strengthen')

  const highestDmg = () => available.sort((a, b) => (b.damage ?? 0) - (a.damage ?? 0))[0]
  const healSkill = available.find(s => (s.heal ?? 0) > 0)
  const stunSkill = available.find(s => s.effect?.type === 'stun')
  const buffSkill = available.find(s => s.effect?.type === 'strengthen')
  const poisonSkill = available.find(s => s.effect?.type === 'poison')

  if (aiStyle === 'aggressive') {
    // 血量极低时治疗，否则永远选最高伤害
    if (hpRatio < 0.2 && healSkill) return healSkill
    return highestDmg()
  }

  if (aiStyle === 'defensive') {
    // 优先护盾/治疗，其次高伤害
    if (hpRatio < 0.5 && healSkill) return healSkill
    if (!selfStrengthened && buffSkill) return buffSkill
    return highestDmg()
  }

  if (aiStyle === 'tactical') {
    // 先毒后眩晕再强化自身，血量低才考虑治疗
    if (hpRatio < 0.3 && healSkill) return healSkill
    if (poisonSkill) return poisonSkill
    if (!playerStunned && stunSkill) return stunSkill
    if (!selfStrengthened && buffSkill) return buffSkill
    return highestDmg()
  }

  // balanced（默认）
  if (hpRatio < 0.3 && healSkill) return healSkill
  if (!playerStunned && stunSkill) return stunSkill
  if (!selfStrengthened && buffSkill) return buffSkill
  return highestDmg()
}

export function enemyFromTemplate(template: EnemyTemplate): Character {
  return {
    id: template.id,
    name: template.name,
    level: template.level,
    soulPower: template.soulPower,
    rank: template.rank,
    maxHp: template.maxHp,
    currentHp: template.maxHp,
    maxMana: template.maxMana,
    currentMana: template.maxMana,
    attack: template.attack,
    defense: template.defense,
    speed: template.speed,
    soulSpirit: template.soulSpirit,
    soulRings: template.soulRings,
    skills: template.skills.map(s => ({ ...s, currentCooldown: 0 })),
    statusEffects: [],
    isPlayer: false,
    aiStyle: template.aiStyle,
  }
}

export function useBattle(initialPlayer: Character, initialEnemy: Character) {
  const logIdRef = useRef(0)
  const battleStatsRef = useRef({ damageDealt: 0, skillsUsed: 0 })
  const comboRef = useRef(0)
  const makeLog = (message: string, type: BattleLog['type']): BattleLog => ({
    id: logIdRef.current++,
    message,
    type,
  })

  const enemyTurnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [battle, setBattle] = useState<BattleState>(() => {
    logIdRef.current = 0
    battleStatsRef.current = { damageDealt: 0, skillsUsed: 0 }
    comboRef.current = 0
    return {
      player: { ...initialPlayer },
      enemy: { ...initialEnemy },
      phase: 'player',
      turn: 1,
      logs: [makeLog(`战斗开始！${initialEnemy.name} 向你发起挑战！`, 'system')],
      playerSelectedSkill: null,
    }
  })

  const addLogs = (prev: BattleState, newLogs: BattleLog[]): BattleState => ({
    ...prev,
    logs: [...newLogs, ...prev.logs].slice(0, 30),
  })

  const playerAction = useCallback((skill: SoulSkill) => {
    setBattle(prev => {
      if (prev.phase !== 'player') return prev
      if ((skill.currentCooldown ?? 0) > 0) return prev
      if (prev.player.currentMana < skill.manaCost) return prev
      if (prev.player.statusEffects.some(e => e.type === 'stun')) {
        return addLogs(prev, [makeLog(`${prev.player.name} 处于眩晕状态，无法行动！`, 'effect')])
      }

      let player = { ...prev.player, currentMana: prev.player.currentMana - skill.manaCost }
      let enemy = { ...prev.enemy }
      const logs: BattleLog[] = []

      logs.push(makeLog(`${player.name} 使用 【${skill.name}】！`, 'skill'))
      if (skill.id !== 'basic_attack') battleStatsRef.current.skillsUsed += 1

      // 造成伤害（含命中检查和连击加成，连击最多×1.5倍）
      if (skill.damage) {
        const { damage: rawDmg, isCrit } = calcDamage(player, enemy, skill)
        const combo = Math.min(comboRef.current, 10)
        const comboDmg = Math.round(rawDmg * (1 + combo * 0.05))
        const speedDiff = enemy.speed - player.speed
        const missChance = Math.max(0, Math.min(BALANCE.BATTLE.MAX_MISS_CHANCE, speedDiff * BALANCE.BATTLE.MISS_COEFFICIENT))
        if (Math.random() < missChance) {
          logs.push(makeLog(`攻击未命中！`, 'miss'))
          comboRef.current = 0
        } else {
          comboRef.current = combo + 1
          enemy = { ...enemy, currentHp: Math.max(0, enemy.currentHp - comboDmg) }
          const comboSuffix = combo >= 2 ? ` ⚡连击×${combo + 1}` : ''
          const critSuffix = isCrit ? ' 💥暴击！' : ''
          logs.push(makeLog(`对 ${enemy.name} 造成 ${comboDmg} 点伤害${comboSuffix}${critSuffix}`, 'damage'))
          battleStatsRef.current.damageDealt += comboDmg
        }
      }

      // 治疗
      if (skill.heal) {
        const healed = Math.min(skill.heal, player.maxHp - player.currentHp)
        player = { ...player, currentHp: player.currentHp + healed }
        logs.push(makeLog(`恢复了 ${healed} 点生命`, 'heal'))
      }

      // 附加状态效果（对敌人或自身）
      if (skill.effect) {
        const eff: StatusEffect = { ...skill.effect }
        if (['strengthen', 'shield'].includes(eff.type)) {
          player = { ...player, statusEffects: [...player.statusEffects, eff] }
          logs.push(makeLog(`获得 【${eff.label}】效果`, 'effect'))
        } else {
          enemy = { ...enemy, statusEffects: [...enemy.statusEffects, eff] }
          logs.push(makeLog(`${enemy.name} 陷入 【${eff.label}】状态`, 'effect'))
        }
      }

      // 更新冷却
      player = {
        ...player,
        skills: player.skills.map(s => s.id === skill.id ? { ...s, currentCooldown: s.cooldown } : s),
      }

      // 检查敌方死亡
      if (enemy.currentHp <= 0) {
        logs.push(makeLog(`${enemy.name} 被击败了！`, 'system'))
        let result = addLogs({ ...prev, player, enemy }, logs)
        return { ...result, phase: 'victory' }
      }

      // 切换到敌方回合
      let result = addLogs({ ...prev, player, enemy }, logs)
      return { ...result, phase: 'enemy' }
    })

    // 短暂延迟后执行敌方行动
    enemyTurnTimerRef.current = setTimeout(() => {
      setBattle(prev => {
        if (prev.phase !== 'enemy') return prev

        let enemy = { ...prev.enemy }
        let player = { ...prev.player }
        const logs: BattleLog[] = []

        // 敌方状态效果
        const { char: enemyAfterDot, logs: dotLogs } = applyStatusEffects(enemy, makeLog)
        enemy = enemyAfterDot
        logs.push(...dotLogs)

        if (enemy.currentHp <= 0) {
          logs.push(makeLog(`${enemy.name} 因状态效果死亡！`, 'system'))
          let result = addLogs({ ...prev, player, enemy }, logs)
          return { ...result, phase: 'victory' }
        }

        // 检查眩晕：敌方眩晕时跳过行动，敌人冷却不推进
        const enemyStunned = enemy.statusEffects.some(e => e.type === 'stun')
        if (enemyStunned) {
          logs.push(makeLog(`${enemy.name} 处于眩晕状态，无法行动！`, 'effect'))
          player = { ...player, skills: tickCooldowns(player.skills) }
          const { char: pAfterDot, logs: pDotLogs } = applyStatusEffects(player, makeLog)
          player = pAfterDot
          logs.push(...pDotLogs)
          // 敌方眩晕时玩家正常回蓝（眩晕方是敌人，不应惩罚玩家）
          player = { ...player, currentMana: Math.min(player.maxMana, player.currentMana + player.soulSpirit.baseStats.manaRegen) }
          if (player.currentHp <= 0) {
            logs.push(makeLog(`${player.name} 倒下了……`, 'system'))
            return { ...addLogs({ ...prev, player, enemy }, logs), phase: 'defeat' }
          }
          return { ...addLogs({ ...prev, player, enemy }, logs), phase: 'player', turn: prev.turn + 1 }
        }

        // 敌方技能（按 aiStyle 策略）
        const enemySkill = enemyChooseSkill(enemy, player.statusEffects, enemy.aiStyle ?? 'balanced')
        logs.push(makeLog(`${enemy.name} 使用 【${enemySkill.name}】！`, 'skill'))

        if (enemySkill.damage) {
          const { damage: dmg } = calcDamage(enemy, player, enemySkill)
          const speedDiff = player.speed - enemy.speed
          const missChance = Math.max(0, Math.min(BALANCE.BATTLE.MAX_MISS_CHANCE, speedDiff * BALANCE.BATTLE.MISS_COEFFICIENT))
          if (Math.random() < missChance) {
            logs.push(makeLog(`攻击未命中！`, 'miss'))
            comboRef.current = 0
          } else {
            const shieldEffect = player.statusEffects.find(e => e.type === 'shield')
            const absorbed = shieldEffect ? Math.min(dmg, shieldEffect.value) : 0
            const actualDmg = dmg - absorbed
            // 护盾按已吸收伤害扣减剩余值，耗尽则移除
            const newShieldValue = shieldEffect ? shieldEffect.value - absorbed : 0
            const newStatusEffects = shieldEffect
              ? player.statusEffects.map(e =>
                  e.type === 'shield' ? { ...e, value: newShieldValue } : e
                ).filter(e => e.type !== 'shield' || e.value > 0)
              : player.statusEffects
            player = { ...player, currentHp: Math.max(0, player.currentHp - actualDmg), statusEffects: newStatusEffects }
            if (absorbed > 0) {
              logs.push(makeLog(`护盾抵挡了 ${absorbed} 点伤害（剩余 ${newShieldValue}）`, 'effect'))
            }
            logs.push(makeLog(`${player.name} 受到 ${actualDmg} 点伤害`, 'damage'))
            comboRef.current = 0
          }
        }

        // 更新敌方冷却
        enemy = { ...enemy, skills: tickCooldowns(enemy.skills) }
        // 更新玩家冷却
        player = { ...player, skills: tickCooldowns(player.skills) }

        // 玩家回合状态效果
        const { char: playerAfterDot, logs: playerDotLogs } = applyStatusEffects(player, makeLog)
        player = playerAfterDot
        logs.push(...playerDotLogs)

        // 魂力自然回复
        const spiritRegen = player.soulSpirit.baseStats.manaRegen
        player = {
          ...player,
          currentMana: Math.min(player.maxMana, player.currentMana + spiritRegen),
        }

        // 检查玩家死亡
        if (player.currentHp <= 0) {
          logs.push(makeLog(`${player.name} 倒下了……`, 'system'))
          let result = addLogs({ ...prev, player, enemy }, logs)
          return { ...result, phase: 'defeat' }
        }

        let result = addLogs({ ...prev, player, enemy }, logs)
        return { ...result, phase: 'player', turn: prev.turn + 1 }
      })
    }, BALANCE.BATTLE.ENEMY_TURN_DELAY_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (enemyTurnTimerRef.current) clearTimeout(enemyTurnTimerRef.current)
    }
  }, [])

  const getBattleStats = () => ({ ...battleStatsRef.current })

  return { battle, playerAction, getBattleStats }
}
