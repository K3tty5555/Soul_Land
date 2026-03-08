import type { Character } from '../types/game'
import { BONUS_SKILL_POOL } from '../utils/gameUtils'

export type BlessingRarity = 'common' | 'rare' | 'epic'

export interface Blessing {
  id: string
  name: string
  description: string
  rarity: BlessingRarity
  apply: (player: Character) => Character
}

// 稀有度权重（用于随机抽取）
export const RARITY_WEIGHT: Record<BlessingRarity, number> = {
  common: 60,
  rare: 30,
  epic: 10,
}

export const BLESSINGS: Blessing[] = [
  // ── 普通（common）──
  {
    id: 'b_atk_15',
    name: '猎杀者之力',
    description: '攻击 +15。长期在魂兽林练出来的，腕力比同阶的人厚实。',
    rarity: 'common',
    apply: (p) => ({ ...p, attack: p.attack + 15 }),
  },
  {
    id: 'b_def_10',
    name: '铁骨修炼法',
    description: '防御 +10。骨骼密度提升，硬挨一下也不会立刻垮。',
    rarity: 'common',
    apply: (p) => ({ ...p, defense: p.defense + 10 }),
  },
  {
    id: 'b_spd_8',
    name: '风步',
    description: '速度 +8。身法轻了不少，对手出手的时候已经让出半步。',
    rarity: 'common',
    apply: (p) => ({ ...p, speed: p.speed + 8 }),
  },
  {
    id: 'b_hp_80',
    name: '厚积',
    description: '最大HP +80。气沉丹田，底子打得扎实。',
    rarity: 'common',
    apply: (p) => ({
      ...p,
      maxHp: p.maxHp + 80,
      currentHp: Math.min(p.maxHp + 80, p.currentHp + 40),
    }),
  },
  {
    id: 'b_mana_60',
    name: '通脉术',
    description: '最大魂力值 +60。魂脉扩宽一截，储量跟着上来了。',
    rarity: 'common',
    apply: (p) => ({
      ...p,
      maxMana: p.maxMana + 60,
      currentMana: Math.min(p.maxMana + 60, p.currentMana + 30),
    }),
  },
  {
    id: 'b_atk_def_small',
    name: '均衡体魄',
    description: '攻击 +8，防御 +8。攻防都顾着，全面才是真的稳。',
    rarity: 'common',
    apply: (p) => ({ ...p, attack: p.attack + 8, defense: p.defense + 8 }),
  },
  {
    id: 'b_heal_15pct',
    name: '战后调息',
    description: '立即回复 15% 最大HP。现在就有效，不等下一场。',
    rarity: 'common',
    apply: (p) => ({
      ...p,
      currentHp: Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.15)),
    }),
  },
  {
    id: 'b_mana_restore',
    name: '纳气入脉',
    description: '立即回复 30% 最大魂力值。天地间的灵气借来用用。',
    rarity: 'common',
    apply: (p) => ({
      ...p,
      currentMana: Math.min(p.maxMana, p.currentMana + Math.floor(p.maxMana * 0.3)),
    }),
  },
  {
    id: 'b_spd_atk',
    name: '迅猛出击',
    description: '速度 +6，攻击 +10。快打慢，先手优势是真实的。',
    rarity: 'common',
    apply: (p) => ({ ...p, speed: p.speed + 6, attack: p.attack + 10 }),
  },

  // ── 稀有（rare）──
  {
    id: 'b_double_atk',
    name: '破军斩',
    description: '攻击 +25。一击打出去，对方的防御少一成效果，凶悍之极。（攻击大幅提升）',
    rarity: 'rare',
    apply: (p) => ({ ...p, attack: p.attack + 25 }),
  },
  {
    id: 'b_def_spd',
    name: '鬼步护甲',
    description: '防御 +18，速度 +10。躲得开，挨得住，两样都要。',
    rarity: 'rare',
    apply: (p) => ({ ...p, defense: p.defense + 18, speed: p.speed + 10 }),
  },
  {
    id: 'b_hp_atk',
    name: '血性觉醒',
    description: '最大HP +120，攻击 +18。打多了反而越来越猛，不知道哪里来的劲。',
    rarity: 'rare',
    apply: (p) => ({
      ...p,
      maxHp: p.maxHp + 120,
      currentHp: Math.min(p.maxHp + 120, p.currentHp + 60),
      attack: p.attack + 18,
    }),
  },
  {
    id: 'b_full_restore',
    name: '大休整',
    description: '立即回满HP和魂力值。难得的喘息机会，好好用。',
    rarity: 'rare',
    apply: (p) => ({ ...p, currentHp: p.maxHp, currentMana: p.maxMana }),
  },
  {
    id: 'b_all_stats',
    name: '三才并进',
    description: '攻击 +12，防御 +10，速度 +8。三项同步，少有人能做到。',
    rarity: 'rare',
    apply: (p) => ({ ...p, attack: p.attack + 12, defense: p.defense + 10, speed: p.speed + 8 }),
  },
  {
    id: 'b_skill_instinct',
    name: '战斗本能',
    description: '获得技能「战斗本能」：高伤害攻击附带眩晕效果。',
    rarity: 'rare',
    apply: (p) => {
      const skill = BONUS_SKILL_POOL['battle_instinct']
      if (!skill) return p
      const alreadyHas = p.skills.some(s => s.id === skill.id)
      if (alreadyHas) return { ...p, attack: p.attack + 20 }
      return { ...p, skills: [...p.skills, { ...skill, currentCooldown: 0 }] }
    },
  },
  {
    id: 'b_skill_iron',
    name: '铁皮修炼',
    description: '获得技能「铁皮功」：战斗中可开启护盾吸收伤害。',
    rarity: 'rare',
    apply: (p) => {
      const skill = BONUS_SKILL_POOL['iron_skin']
      if (!skill) return p
      const alreadyHas = p.skills.some(s => s.id === skill.id)
      if (alreadyHas) return { ...p, defense: p.defense + 20 }
      return { ...p, skills: [...p.skills, { ...skill, currentCooldown: 0 }] }
    },
  },

  // ── 史诗（epic）──
  {
    id: 'b_berserker',
    name: '斗魂觉醒',
    description: '攻击 +40，但防御 -10。斗魂上身，眼里只剩对面那个人。',
    rarity: 'epic',
    apply: (p) => ({ ...p, attack: p.attack + 40, defense: Math.max(10, p.defense - 10) }),
  },
  {
    id: 'b_turtle',
    name: '金刚不坏',
    description: '防御 +35，最大HP +200。硬到一定程度，对面会先烦。',
    rarity: 'epic',
    apply: (p) => ({
      ...p,
      defense: p.defense + 35,
      maxHp: p.maxHp + 200,
      currentHp: Math.min(p.maxHp + 200, p.currentHp + 100),
    }),
  },
  {
    id: 'b_ghost_step',
    name: '鬼影重步',
    description: '速度 +30，攻击 +20。快到别人以为是两个人在打。',
    rarity: 'epic',
    apply: (p) => ({ ...p, speed: p.speed + 30, attack: p.attack + 20 }),
  },
  {
    id: 'b_soul_surge',
    name: '魂力暴走',
    description: '最大魂力值 +150，所有属性 +10。一次魂力暴走，底子都跟着拔高了。',
    rarity: 'epic',
    apply: (p) => ({
      ...p,
      maxMana: p.maxMana + 150,
      currentMana: Math.min(p.maxMana + 150, p.currentMana + 100),
      attack: p.attack + 10,
      defense: p.defense + 10,
      speed: p.speed + 10,
    }),
  },
]

/** 按稀有度权重随机抽取 3 张不重复的天赐 */
export function drawBlessings(count = 3): Blessing[] {
  // 构建权重池
  const pool: Blessing[] = []
  for (const blessing of BLESSINGS) {
    const w = RARITY_WEIGHT[blessing.rarity]
    for (let i = 0; i < w; i++) pool.push(blessing)
  }

  const picked: Blessing[] = []
  const pickedIds = new Set<string>()

  for (let attempt = 0; attempt < 200 && picked.length < count; attempt++) {
    const candidate = pool[Math.floor(Math.random() * pool.length)]
    if (!pickedIds.has(candidate.id)) {
      picked.push(candidate)
      pickedIds.add(candidate.id)
    }
  }

  return picked
}
