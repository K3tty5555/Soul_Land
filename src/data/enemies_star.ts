import type { EnemyTemplate, SoulSpirit, SoulRing, SoulSkill, StatusEffect } from '../types/game'

const makeSkill = (id: string, name: string, desc: string, mana: number, dmg?: number, heal?: number, cd = 2, effect?: StatusEffect): SoulSkill => ({
  id, name, description: desc, manaCost: mana, damage: dmg, heal, cooldown: cd, currentCooldown: 0, effect
})

const makeRing = (id: string, years: number, skillName: string, source: string): SoulRing => ({
  id,
  years,
  color: years >= 100000 ? 'black' : years >= 10000 ? 'purple' : years >= 1000 ? 'yellow' : 'white',
  source,
  skill: makeSkill(`${id}_skill`, skillName, `${skillName}技能`, 15, years >= 10000 ? 100 : years >= 1000 ? 70 : 40),
})

const makeSpirit = (id: string, name: string, icon: string): SoulSpirit => ({
  id, name, type: 'beast' as const, element: 'attack' as const, description: '', lore: '', icon,
  innateSkill: makeSkill(`${id}_innate`, '野性攻击', '使用武魂发动攻击', 10, 50),
  baseStats: { attack: 90, defense: 70, speed: 80, manaRegen: 10 },
})

export const STAR_ENEMIES: EnemyTemplate[] = [
  // ── 星辰豹（高速攻击型，可签约） ──
  {
    id: 'star_leopard',
    name: '星辰豹',
    level: 38, soulPower: 210, rank: '封号斗罗',
    maxHp: 3200, maxMana: 900,
    attack: 750, defense: 420, speed: 380,
    soulSpirit: makeSpirit('sl', '星辰豹', '🐆'),
    soulRings: [
      makeRing('sl_r1', 80000, '流星突袭', '星辰豹'),
      makeRing('sl_r2', 100000, '星辰爪击', '星辰豹'),
      makeRing('sl_r3', 100000, '速度领域', '星辰豹'),
      makeRing('sl_r4', 100000, '豹王之怒', '星辰豹'),
    ],
    skills: [
      makeSkill('sl_s1', '流星冲刺', '跑起来像流星，眼睛追不到，等感觉到已经到胸口了', 40, 680, undefined, 2),
      makeSkill('sl_s2', '星辰爪连击', '连续七爪，每爪都带着星辰的光，打完一套对方站不起来', 55, 760, undefined, 4),
      makeSkill('sl_s3', '星辰领域', '开了领域，周围的光全变成星光，在这里它的速度又快了三成', 70, 850, undefined, 5, { type: 'strengthen' as const, duration: 3, value: 100, label: '星辰领域' }),
    ],
    icon: '🐆',
    expReward: 7000,
    ringDropChance: 0.6,
    aiStyle: 'aggressive',
    zoneId: 'star_forest',
    canContract: true,
    contractCompanionId: 'companion_star_leopard',
  },
  // ── 万年猿王（力量型） ──
  {
    id: 'ten_thousand_ape_king',
    name: '万年猿王',
    level: 42, soulPower: 240, rank: '封号斗罗',
    maxHp: 4500, maxMana: 800,
    attack: 900, defense: 600, speed: 200,
    soulSpirit: makeSpirit('tak', '万年猿王', '🦍'),
    soulRings: [
      makeRing('tak_r1', 100000, '猿王巨力', '万年猿王'),
      makeRing('tak_r2', 100000, '大地震击', '万年猿王'),
      makeRing('tak_r3', 100000, '金刚不坏', '万年猿王'),
      makeRing('tak_r4', 100000, '猿王怒啸', '万年猿王'),
      makeRing('tak_r5', 100000, '万年神力', '万年猿王'),
    ],
    skills: [
      makeSkill('tak_s1', '猿王铁拳', '拳头大过脑袋，打下去地面凹进去，人站在旁边震得耳朵嗡嗡', 45, 850, undefined, 3),
      makeSkill('tak_s2', '大地震击', '双拳拍地，震波从地下传出来，在任何方向都没躲的地方', 60, 950, undefined, 4, { type: 'stun' as const, duration: 2, value: 0, label: '震晕' }),
      makeSkill('tak_s3', '猿王怒啸', '一声大吼，周围树木都要倒，声浪打过来先把对方推倒再说', 50, 800, undefined, 3, { type: 'stun' as const, duration: 1, value: 0, label: '音震' }),
    ],
    icon: '🦍',
    expReward: 9000,
    ringDropChance: 0.65,
    aiStyle: 'aggressive',
    zoneId: 'star_forest',
  },
  // ── 星辰龙（幼年，有魂骨掉落） ──
  {
    id: 'star_dragon_young',
    name: '星辰龙（幼年）',
    level: 47, soulPower: 270, rank: '封号斗罗',
    maxHp: 5000, maxMana: 1400,
    attack: 950, defense: 780, speed: 260,
    soulSpirit: {
      id: 'star_dragon_spirit', name: '星辰龙', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🐲',
      innateSkill: makeSkill('sdr_innate', '星龙双爪', '魔法和物理一起来，两只爪子轮着上，防物理的防不住魔法', 35, 200),
      baseStats: { attack: 180, defense: 160, speed: 140, manaRegen: 22 },
    },
    soulRings: [
      makeRing('sdr_r1', 100000, '星辰龙息', '星辰龙'),
      makeRing('sdr_r2', 100000, '龙鳞护体', '星辰龙'),
      makeRing('sdr_r3', 100000, '星辰冲击波', '星辰龙'),
      makeRing('sdr_r4', 100000, '龙威压制', '星辰龙'),
      makeRing('sdr_r5', 100000, '幼龙成长', '星辰龙'),
    ],
    skills: [
      makeSkill('sdr_s1', '星辰龙息', '吸一口气再吐出来，带着星辰魔力的龙息连着物理冲击，两层一起到', 50, 1000, undefined, 3, { type: 'burn' as const, duration: 2, value: 80, label: '星辰灼烧' }),
      makeSkill('sdr_s2', '龙鳞护盾', '鳞片竖起来，一层比一层硬，站着挨打也不是白挨的', 45, undefined, 250, 4, { type: 'shield' as const, duration: 3, value: 500, label: '龙鳞护盾' }),
      makeSkill('sdr_s3', '星辰冲击波', '星辰能量爆炸，物理和魔法双重冲击，覆盖范围大，没处躲', 65, 1100, undefined, 5),
    ],
    icon: '🐲',
    expReward: 12000,
    ringDropChance: 0.7,
    aiStyle: 'defensive',
    zoneId: 'star_forest',
    soulBoneDrops: ['star_dragon_head_bone', 'star_dragon_right_arm_bone'],
    soulBoneDropChance: 0.4,
  },
  // ── 古木精灵（支援型治疗） ──
  {
    id: 'ancient_wood_spirit',
    name: '古木精灵',
    level: 50, soulPower: 290, rank: '封号斗罗',
    maxHp: 4200, maxMana: 2000,
    attack: 720, defense: 850, speed: 180,
    soulSpirit: {
      id: 'aws_spirit', name: '古木精灵', type: 'beast' as const, element: 'support' as const,
      description: '', lore: '', icon: '🌳',
      innateSkill: makeSkill('aws_innate', '生命之力', '古树根系延伸过来，带着生命气息，自身伤势开始回复', 30, undefined, 180),
      baseStats: { attack: 100, defense: 180, speed: 80, manaRegen: 30 },
    },
    soulRings: [
      makeRing('aws_r1', 100000, '生命之林', '古木精灵'),
      makeRing('aws_r2', 100000, '古木护盾', '古木精灵'),
      makeRing('aws_r3', 100000, '森林治愈', '古木精灵'),
      makeRing('aws_r4', 100000, '植物缠绕', '古木精灵'),
      makeRing('aws_r5', 100000, '古木领域', '古木精灵'),
    ],
    skills: [
      makeSkill('aws_s1', '生命之林', '根系从地下钻出来，绕着自己转，一边挡击一边治愈', 50, undefined, 450, 3, { type: 'shield' as const, duration: 3, value: 350, label: '古木护盾' }),
      makeSkill('aws_s2', '植物缠绕', '藤蔓从四面八方蹿出来，快得像有意识，缠住了再说', 40, 680, undefined, 3, { type: 'stun' as const, duration: 2, value: 0, label: '植物缠绕' }),
      makeSkill('aws_s3', '古木治愈', '呼唤森林深处的生命力，受了多重的伤都往回补', 65, undefined, 700, 5),
      makeSkill('aws_s4', '枯木逢春', '自身快倒的时候反而触发更强的治愈，这就是古木的生命力', 80, undefined, 900, 6),
    ],
    icon: '🌳',
    expReward: 15000,
    ringDropChance: 0.65,
    aiStyle: 'defensive',
    zoneId: 'star_forest',
  },
  // ── 星斗林灵兽（精英，可签约） ──
  {
    id: 'star_forest_spirit_beast',
    name: '星斗林灵兽',
    level: 55, soulPower: 320, rank: '封号斗罗',
    maxHp: 5500, maxMana: 1800,
    attack: 1100, defense: 880, speed: 320,
    soulSpirit: {
      id: 'sfsb_spirit', name: '星斗灵兽', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '✨',
      innateSkill: makeSkill('sfsb_innate', '星斗领域', '星光凝聚成领域，在里面的人都感觉到压迫', 40, 250),
      baseStats: { attack: 200, defense: 190, speed: 160, manaRegen: 25 },
    },
    soulRings: [
      makeRing('sfsb_r1', 100000, '星辰之力', '星斗灵兽'),
      makeRing('sfsb_r2', 100000, '灵兽觉醒', '星斗灵兽'),
      makeRing('sfsb_r3', 100000, '星斗轰击', '星斗灵兽'),
      makeRing('sfsb_r4', 100000, '万星归一', '星斗灵兽'),
      makeRing('sfsb_r5', 100000, '传说领域', '星斗灵兽'),
    ],
    skills: [
      makeSkill('sfsb_s1', '星辰轰炸', '天上的星光被拉下来，砸在地上，每一颗都是实质伤害', 60, 1050, undefined, 4),
      makeSkill('sfsb_s2', '万星归一', '所有星辰之力凝聚成一点打出去，这一下是倾尽全力', 80, 1350, undefined, 5),
      makeSkill('sfsb_s3', '灵兽觉醒', '完全觉醒之后，攻击防御全面提升，这才是星斗林真正的守护者', 70, undefined, 400, 4, { type: 'strengthen' as const, duration: 4, value: 150, label: '觉醒强化' }),
    ],
    icon: '✨',
    expReward: 22000,
    ringDropChance: 0.75,
    aiStyle: 'aggressive',
    zoneId: 'star_forest',
    isElite: true,
    canContract: true,
    contractCompanionId: 'companion_star_forest_beast',
    soulBoneDrops: ['star_beast_torso_bone', 'star_beast_head_bone'],
    soulBoneDropChance: 0.45,
  },
  // ── 星斗林护主·千年灵树灵（Boss） ──
  {
    id: 'star_forest_tree_spirit_boss',
    name: '星斗林护主·千年灵树灵',
    level: 60, soulPower: 340, rank: '封号斗罗',
    maxHp: 8000, maxMana: 3000,
    attack: 1300, defense: 1100, speed: 250,
    soulSpirit: {
      id: 'sfts_spirit', name: '千年灵树灵', type: 'beast' as const, element: 'control' as const,
      description: '', lore: '', icon: '🌲',
      innateSkill: makeSkill('sfts_innate', '灵树意志', '千年的积累化作意志力量，这棵树见过太多了，不好骗', 45, 280),
      baseStats: { attack: 220, defense: 230, speed: 120, manaRegen: 40 },
    },
    soulRings: [
      makeRing('sfts_r1', 100000, '古树之力', '千年灵树灵'),
      makeRing('sfts_r2', 100000, '星辰护盾', '千年灵树灵'),
      makeRing('sfts_r3', 100000, '森林主宰', '千年灵树灵'),
      makeRing('sfts_r4', 100000, '生死轮回', '千年灵树灵'),
      makeRing('sfts_r5', 100000, '万年树心', '千年灵树灵'),
      makeRing('sfts_r6', 100000, '星斗林守护主神', '千年灵树灵'),
    ],
    skills: [
      makeSkill('sfts_s1', '星辰木根', '根系在地下延伸千米，同时从地下钻出来困住对方，想跑没地方跑', 60, 1200, undefined, 4, { type: 'stun' as const, duration: 3, value: 0, label: '根系束缚' }),
      makeSkill('sfts_s2', '森林主宰', '整片星斗大森林的力量汇聚过来，这是护主之力，不是战斗技', 80, 1600, undefined, 5),
      makeSkill('sfts_s3', '生死轮回', '受了重伤触发轮回，一半伤势消散，重新站起来，千年灵树不好死', 70, undefined, 1200, 6),
      makeSkill('sfts_s4', '万年树心', '树心脉动，生命之力扩散开来，攻守全面提升，这才是真正的守护者状态', 90, 1800, undefined, 7, { type: 'strengthen' as const, duration: 5, value: 200, label: '树心共鸣' }),
    ],
    icon: '🌲',
    expReward: 40000,
    ringDropChance: 1.0,
    aiStyle: 'defensive',
    zoneId: 'star_forest',
    isBoss: true,
    soulBoneDrops: ['tree_spirit_head_bone', 'tree_spirit_torso_bone', 'tree_spirit_left_leg_bone', 'tree_spirit_right_leg_bone'],
    soulBoneDropChance: 1.0,
  },
]

export const getStarEnemiesByFloor = (floor: number): EnemyTemplate[] => {
  // 星斗大森林楼层分布
  // floor 1-2: 星辰豹
  // floor 3-4: 星辰豹、万年猿王
  // floor 5-6: 万年猿王、星辰龙
  // floor 7-8: 星辰龙、古木精灵、星斗林灵兽
  // floor 9+:  星斗林灵兽、千年灵树灵(Boss)
  if (floor <= 2) return STAR_ENEMIES.slice(0, 2)
  if (floor <= 4) return STAR_ENEMIES.slice(1, 3)
  if (floor <= 6) return STAR_ENEMIES.slice(2, 4)
  if (floor <= 8) return STAR_ENEMIES.slice(3, 5)
  return STAR_ENEMIES.slice(4)
}
