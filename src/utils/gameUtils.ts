import type { RingColor, SoulElement, SoulSkill, SoulBoneSlot, FactionId, ZoneId } from '../types/game'

export const RING_COLOR_MAP: Record<RingColor, string> = {
  white: '#c8c8c8',
  yellow: '#f0c040',
  purple: '#a855f7',
  black: '#1a0828',
  red: '#FF4040',
  green_gold: 'linear-gradient(135deg, #39ff14, #ffd700)',
  gold: '#FFD700',
}

export const RING_GLOW_MAP: Record<RingColor, string> = {
  white: 'rgba(200,200,200,0.6)',
  yellow: 'rgba(240,192,64,0.6)',
  purple: 'rgba(168,85,247,0.6)',
  black: 'rgba(100,40,120,0.8)',
  red: 'rgba(255,64,64,0.8)',
  green_gold: 'rgba(57,255,20,0.7)',
  gold: 'rgba(255,215,0,0.8)',
}

export const ELEMENT_COLOR: Record<SoulElement, string> = {
  attack: '#cf4343',
  defense: '#4a8fd4',
  control: '#9333ea',
  support: '#3fad6e',
  agility: '#d48a30',
  fire: '#e05c20',
}

export const ELEMENT_LABEL: Record<SoulElement, string> = {
  attack: '攻击系',
  defense: '防御系',
  control: '控制系',
  support: '辅助系',
  agility: '速度系',
  fire: '火焰系',
}

export const RING_COLOR_CN: Record<RingColor, string> = {
  white: '白',
  yellow: '黄',
  purple: '紫',
  black: '黑',
  red: '红色',
  green_gold: '绿金色',
  gold: '金色',
}

// 魂环属性加成（按年份）
export function getRingStatBonus(years: number): { attack: number; defense: number } {
  if (years >= 1000000) return { attack: 50, defense: 30 }
  if (years >= 100000) return { attack: 30, defense: 20 }
  if (years >= 10000) return { attack: 20, defense: 12 }
  if (years >= 1000) return { attack: 8, defense: 5 }
  return { attack: 2, defense: 1 }
}

// 可通过 startingSkill modifier ID 引用的额外技能池
export const BONUS_SKILL_POOL: Record<string, SoulSkill> = {
  'battle_instinct': {
    id: 'battle_instinct',
    name: '战斗本能',
    description: '本能地发动一次凌厉攻击，伤害较高且附带轻微眩晕',
    manaCost: 20,
    damage: 90,
    effect: { type: 'stun', duration: 1, value: 0, label: '短晕' },
    cooldown: 3,
    currentCooldown: 0,
  },
  'iron_skin': {
    id: 'iron_skin',
    name: '铁皮功',
    description: '短暂强化自身防御，形成护盾层吸收伤害',
    manaCost: 15,
    effect: { type: 'shield', duration: 2, value: 60, label: '铁盾' },
    cooldown: 4,
    currentCooldown: 0,
  },
}

export const getSoulRankColor = (rank: string): string => {
  const map: Record<string, string> = {
    '普通人': '#6b7280',
    '魂士': '#9ca3af',
    '魂师': '#60a5fa',
    '大魂师': '#34d399',
    '魂尊': '#a78bfa',
    '魂王': '#f59e0b',
    '魂帝': '#fb923c',
    '魂宗': '#ef4444',
    '魂圣': '#ec4899',
    '魂斗罗': '#8b5cf6',
    '封号斗罗': '#d4b896',
  }
  return map[rank] ?? '#9ca3af'
}

export const SOUL_BONE_SLOT_LABEL: Record<SoulBoneSlot, string> = {
  head: '头骨',
  torso: '躯干骨',
  left_arm: '左臂骨',
  right_arm: '右臂骨',
  left_leg: '左腿骨',
  right_leg: '右腿骨',
}

export const FACTION_COLOR: Record<FactionId, string> = {
  federation: '#5B8DEF',
  shrek_academy: '#4CAF80',
  tang_sect: '#E8A020',
  holy_spirit_star: '#C084FC',
  sea_god_island: '#00B4D8',
}

export const FACTION_LABEL: Record<FactionId, string> = {
  federation: '联邦政府',
  shrek_academy: '史莱克学院',
  tang_sect: '唐门',
  holy_spirit_star: '圣武星',
  sea_god_island: '海神岛',
}

export function getZoneSoftCap(zoneId: ZoneId): number {
  const caps: Record<ZoneId, number> = {
    spirit_forest: 60,
    shrek_academy: 120,
    tang_sect: 200,
    star_forest: 350,
    sea_god_island: 500,
    god_realm_trial: 999,
  }
  return caps[zoneId]
}

export function calcExpEfficiency(soulPower: number, zoneId: ZoneId): number {
  const softCap = getZoneSoftCap(zoneId)
  if (soulPower <= softCap) return 1.0
  const overflow = soulPower - softCap
  return Math.max(0.1, 1.0 - Math.floor(overflow / 10) * 0.20)
}
