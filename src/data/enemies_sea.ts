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

export const SEA_ENEMIES: EnemyTemplate[] = [
  // ── 海族战灵（水系，aggressive） ──
  {
    id: 'sea_clan_warrior',
    name: '海族战灵',
    level: 62, soulPower: 360, rank: '封号斗罗',
    maxHp: 7500, maxMana: 2500,
    attack: 1400, defense: 1000, speed: 400,
    soulSpirit: {
      id: 'scw_spirit', name: '深海战灵', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🐋',
      innateSkill: makeSkill('scw_innate', '海族战技', '深海里磨出来的打法，在水里陆地上都一样狠', 40, 280),
      baseStats: { attack: 230, defense: 180, speed: 200, manaRegen: 28 },
    },
    soulRings: [
      makeRing('scw_r1', 100000, '海潮冲击', '深海战灵'),
      makeRing('scw_r2', 100000, '水刃连斩', '深海战灵'),
      makeRing('scw_r3', 100000, '深海压力', '深海战灵'),
      makeRing('scw_r4', 100000, '海族之力', '深海战灵'),
      makeRing('scw_r5', 100000, '暗涌之怒', '深海战灵'),
    ],
    skills: [
      makeSkill('scw_s1', '海潮冲击', '海水凝聚成冲击波，不是普通水流，打过来有实质重量', 50, 1300, undefined, 3),
      makeSkill('scw_s2', '水刃连斩', '水凝成刃，连续七斩，每一斩都带着海族的愤怒', 65, 1500, undefined, 4),
      makeSkill('scw_s3', '深海压力', '把深海的压力凝缩出来打出去，被打到的人感觉全身被挤压', 55, 1200, undefined, 3, { type: 'stun' as const, duration: 2, value: 0, label: '深海压制' }),
    ],
    icon: '🐋',
    expReward: 45000,
    ringDropChance: 0.7,
    aiStyle: 'aggressive',
    zoneId: 'sea_god_island',
    soulBoneDrops: ['sea_clan_warrior_torso_bone'],
    soulBoneDropChance: 0.35,
  },
  // ── 海底古兽（高防高HP，defensive） ──
  {
    id: 'deep_sea_ancient_beast',
    name: '海底古兽',
    level: 67, soulPower: 390, rank: '封号斗罗',
    maxHp: 12000, maxMana: 2000,
    attack: 1500, defense: 1800, speed: 200,
    soulSpirit: makeSpirit('dsab', '海底古兽', '🦑'),
    soulRings: [
      makeRing('dsab_r1', 100000, '远古铠甲', '海底古兽'),
      makeRing('dsab_r2', 100000, '古兽鸣啸', '海底古兽'),
      makeRing('dsab_r3', 100000, '深海再生', '海底古兽'),
      makeRing('dsab_r4', 100000, '古兽领域', '海底古兽'),
      makeRing('dsab_r5', 100000, '远古之怒', '海底古兽'),
      makeRing('dsab_r6', 100000, '不死古兽', '海底古兽'),
    ],
    skills: [
      makeSkill('dsab_s1', '远古铠甲', '远古时代留下来的甲壳，打上去的伤害一半反弹回来', 55, undefined, 500, 4, { type: 'shield' as const, duration: 4, value: 1200, label: '远古护甲' }),
      makeSkill('dsab_s2', '深海再生', '海水涌过来治愈，在海边的古兽几乎杀不死，只能耗', 70, undefined, 1500, 5),
      makeSkill('dsab_s3', '古兽重压', '整个身体压过来，光靠体重就把地面压碎了，人站着更别说', 60, 1600, undefined, 4, { type: 'stun' as const, duration: 2, value: 0, label: '古兽碾压' }),
    ],
    icon: '🦑',
    expReward: 55000,
    ringDropChance: 0.7,
    aiStyle: 'defensive',
    zoneId: 'sea_god_island',
  },
  // ── 海神岛守卫（人类精英，balanced） ──
  {
    id: 'sea_god_island_guard',
    name: '海神岛守卫',
    level: 72, soulPower: 420, rank: '封号斗罗',
    maxHp: 9000, maxMana: 3500,
    attack: 1700, defense: 1400, speed: 320,
    soulSpirit: {
      id: 'sgig_spirit', name: '海神传承灵', type: 'beast' as const, element: 'defense' as const,
      description: '', lore: '', icon: '🔱',
      innateSkill: makeSkill('sgig_innate', '海神守护', '传承自海神的守护之力，守卫职责不可违背', 45, 320),
      baseStats: { attack: 240, defense: 260, speed: 180, manaRegen: 32 },
    },
    soulRings: [
      makeRing('sgig_r1', 100000, '传承护盾', '海神传承灵'),
      makeRing('sgig_r2', 100000, '海神制裁', '海神传承灵'),
      makeRing('sgig_r3', 100000, '守岛之誓', '海神传承灵'),
      makeRing('sgig_r4', 100000, '海神庇佑', '海神传承灵'),
      makeRing('sgig_r5', 100000, '传承战技', '海神传承灵'),
    ],
    skills: [
      makeSkill('sgig_s1', '传承护盾', '海神传承的防护，厚得像海底的岩层，正面砸下去纹丝不动', 55, undefined, 600, 4, { type: 'shield' as const, duration: 3, value: 800, label: '传承护盾' }),
      makeSkill('sgig_s2', '海神制裁', '守岛令不可违，这一击是海神的意志，不是他个人的愤怒', 65, 1750, undefined, 4),
      makeSkill('sgig_s3', '守岛之誓', '血脉中刻进去的誓言，负伤之后反而更强，这就是守卫的特质', 50, undefined, 400, 3, { type: 'strengthen' as const, duration: 3, value: 150, label: '誓言强化' }),
    ],
    icon: '🔱',
    expReward: 65000,
    ringDropChance: 0.72,
    aiStyle: 'balanced',
    zoneId: 'sea_god_island',
    factionBias: 'sea_god_island' as const,
  },
  // ── 海族巫祝（法术型，大量状态技能） ──
  {
    id: 'sea_clan_shaman',
    name: '海族巫祝',
    level: 78, soulPower: 450, rank: '封号斗罗',
    maxHp: 8500, maxMana: 6000,
    attack: 1600, defense: 1100, speed: 280,
    soulSpirit: {
      id: 'scs_spirit', name: '深海巫祝', type: 'beast' as const, element: 'control' as const,
      description: '', lore: '', icon: '🧿',
      innateSkill: makeSkill('scs_innate', '巫祝诅咒', '海族巫祝的诅咒从嘴里唱出来，听着像祷词，但对方的魂力开始乱', 50, undefined, undefined, 2, { type: 'poison' as const, duration: 3, value: 80, label: '海族诅咒' }),
      baseStats: { attack: 180, defense: 150, speed: 160, manaRegen: 50 },
    },
    soulRings: [
      makeRing('scs_r1', 100000, '海族巫术', '深海巫祝'),
      makeRing('scs_r2', 100000, '冰封深海', '深海巫祝'),
      makeRing('scs_r3', 100000, '巫祝领域', '深海巫祝'),
      makeRing('scs_r4', 100000, '深海幻象', '深海巫祝'),
      makeRing('scs_r5', 100000, '神圣诅咒', '深海巫祝'),
      makeRing('scs_r6', 100000, '海神意志', '深海巫祝'),
    ],
    skills: [
      makeSkill('scs_s1', '冰封深海', '海水突然结冰，把对方冻在原地，冰层从脚底往上长', 60, 1400, undefined, 4, { type: 'freeze' as const, duration: 2, value: 0, label: '深海冰封' }),
      makeSkill('scs_s2', '海族巫毒', '巫祝把毒素融进海水里打出去，渗进皮肤，慢慢发作', 55, 1200, undefined, 3, { type: 'poison' as const, duration: 5, value: 100, label: '海族巫毒' }),
      makeSkill('scs_s3', '灵魂冲击', '直接冲击精神，魂力乱了，手脚不听使唤', 70, 1600, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '灵魂震荡' }),
      makeSkill('scs_s4', '海祝恢复', '用巫术把自身的伤势转化成魂力，越打越满血', 65, undefined, 1200, 5),
    ],
    icon: '🧿',
    expReward: 80000,
    ringDropChance: 0.75,
    aiStyle: 'tactical',
    zoneId: 'sea_god_island',
    factionBias: 'sea_god_island' as const,
  },
  // ── 海神传承卫士（精英，有魂骨掉落） ──
  {
    id: 'sea_god_inheritance_guard',
    name: '海神传承卫士',
    level: 83, soulPower: 470, rank: '封号斗罗',
    maxHp: 11000, maxMana: 5000,
    attack: 2000, defense: 1700, speed: 340,
    soulSpirit: {
      id: 'sgig2_spirit', name: '海神传承卫士灵', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '⚓',
      innateSkill: makeSkill('sgig2_innate', '传承者之怒', '海神传承注入身体，这一刻他不是守卫，是海神本人的延伸', 55, 400),
      baseStats: { attack: 280, defense: 260, speed: 200, manaRegen: 40 },
    },
    soulRings: [
      makeRing('sgig2_r1', 100000, '海神之矛', '海神传承卫士灵'),
      makeRing('sgig2_r2', 100000, '传承爆发', '海神传承卫士灵'),
      makeRing('sgig2_r3', 100000, '深海护甲', '海神传承卫士灵'),
      makeRing('sgig2_r4', 100000, '海神领域', '海神传承卫士灵'),
      makeRing('sgig2_r5', 100000, '不死传承', '海神传承卫士灵'),
      makeRing('sgig2_r6', 100000, '卫士终焉', '海神传承卫士灵'),
    ],
    skills: [
      makeSkill('sgig2_s1', '海神之矛', '传承的矛凝出来，不是物质的，是纯粹海神之力的结晶，扎进去连魂力都碎', 70, 2000, undefined, 4),
      makeSkill('sgig2_s2', '传承爆发', '传承之力全部爆发，短时间内力量倍增，这是拼命的打法', 80, 2200, undefined, 5, { type: 'strengthen' as const, duration: 3, value: 250, label: '传承爆发' }),
      makeSkill('sgig2_s3', '深海护甲', '深海最坚硬的护甲护体，加上治愈，这一关很难打穿', 65, undefined, 800, 4, { type: 'shield' as const, duration: 4, value: 1500, label: '深海护甲' }),
    ],
    icon: '⚓',
    expReward: 100000,
    ringDropChance: 0.8,
    aiStyle: 'balanced',
    zoneId: 'sea_god_island',
    isElite: true,
    factionBias: 'sea_god_island' as const,
    soulBoneDrops: ['sea_guardian_head_bone', 'sea_guardian_torso_bone', 'sea_guardian_right_arm_bone'],
    soulBoneDropChance: 0.5,
  },
  // ── 海神传承幻影（Boss） ──
  {
    id: 'sea_god_phantom',
    name: '海神传承幻影',
    level: 88, soulPower: 490, rank: '封号斗罗',
    maxHp: 18000, maxMana: 10000,
    attack: 2500, defense: 2000, speed: 380,
    soulSpirit: {
      id: 'sgp_spirit', name: '海神幻影', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🌊',
      innateSkill: makeSkill('sgp_innate', '海神法则', '这已经不是技能，是法则层面的力量，站在幻影面前就感觉到了', 60, 500),
      baseStats: { attack: 360, defense: 320, speed: 220, manaRegen: 60 },
    },
    soulRings: [
      makeRing('sgp_r1', 100000, '海神审判', '海神幻影'),
      makeRing('sgp_r2', 100000, '海神领域', '海神幻影'),
      makeRing('sgp_r3', 100000, '幻影重生', '海神幻影'),
      makeRing('sgp_r4', 100000, '海神之怒', '海神幻影'),
      makeRing('sgp_r5', 100000, '深海时停', '海神幻影'),
      makeRing('sgp_r6', 100000, '海神终极传承', '海神幻影'),
    ],
    skills: [
      makeSkill('sgp_s1', '海神审判', '传承幻影代表海神本人审判，这一击打过来天色都暗了', 80, 2600, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '海神审判' }),
      makeSkill('sgp_s2', '海神领域', '领域展开，整个战场变成深海，在里面移动要慢，出手要慢，只有他是例外', 90, 3000, undefined, 6),
      makeSkill('sgp_s3', '幻影重生', '被打到快死了，海神之力重塑幻影，三成血量直接回来，这才是幻影的本质', 100, undefined, 5400, 7),
      makeSkill('sgp_s4', '海神之怒', '最后的愤怒，所有积蓄的力量一次性打出去，这一击是终结者', 120, 3500, undefined, 8, { type: 'burn' as const, duration: 3, value: 200, label: '海神天火' }),
    ],
    icon: '🌊',
    expReward: 200000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'sea_god_island',
    isBoss: true,
    factionBias: 'sea_god_island' as const,
    soulBoneDrops: ['sea_god_head_bone', 'sea_god_torso_bone', 'sea_god_left_arm_bone', 'sea_god_right_arm_bone', 'sea_god_left_leg_bone'],
    soulBoneDropChance: 1.0,
  },
]

export const getSeaEnemiesByFloor = (floor: number): EnemyTemplate[] => {
  // 海神岛楼层分布
  // floor 1-2: 海族战灵
  // floor 3-4: 海族战灵、海底古兽
  // floor 5-6: 海底古兽、海神岛守卫
  // floor 7-8: 海神岛守卫、海族巫祝、海神传承卫士
  // floor 9+:  海神传承卫士、海神传承幻影(Boss)
  if (floor <= 2) return SEA_ENEMIES.slice(0, 2)
  if (floor <= 4) return SEA_ENEMIES.slice(1, 3)
  if (floor <= 6) return SEA_ENEMIES.slice(2, 4)
  if (floor <= 8) return SEA_ENEMIES.slice(3, 5)
  return SEA_ENEMIES.slice(4)
}
