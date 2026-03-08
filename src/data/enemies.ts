import type { EnemyTemplate, SoulSpirit, SoulRing, SoulSkill, StatusEffect } from '../types/game'

const makeSkill = (id: string, name: string, desc: string, mana: number, dmg?: number, heal?: number, cd = 2, effect?: StatusEffect): SoulSkill => ({
  id, name, description: desc, manaCost: mana, damage: dmg, heal, cooldown: cd, currentCooldown: 0, effect
})

const makeRing = (id: string, years: number, skillName: string, source: string): SoulRing => ({
  id,
  years,
  color: years >= 100000 ? 'black' : years >= 10000 ? 'purple' : years >= 1000 ? 'yellow' : 'white',
  source,
  skill: makeSkill(`${id}_skill`, skillName, `${skillName}技能`, 15, years >= 10000 ? 80 : years >= 1000 ? 50 : 30),
})

const makeSpirit = (id: string, name: string, icon: string): SoulSpirit => ({
  id, name, type: 'beast', element: 'attack', description: '', lore: '', icon,
  innateSkill: makeSkill(`${id}_innate`, '野性攻击', '使用武魂发动攻击', 10, 40),
  baseStats: { attack: 80, defense: 60, speed: 70, manaRegen: 8 },
})

export const ENEMIES: EnemyTemplate[] = [
  // ── 第一层：魂兽新手区 ──
  {
    id: 'blue_silver_wolf',
    name: '蓝银狼',
    level: 1, soulPower: 8, rank: '魂士',
    maxHp: 160, maxMana: 80,
    attack: 55, defense: 40, speed: 65,
    soulSpirit: makeSpirit('bsw', '蓝银狼', '🐺'),
    soulRings: [makeRing('bsw_r1', 100, '野性嚎叫', '蓝银狼')],
    skills: [makeSkill('bsw_s1', '爪击', '前爪横扫过来，速度比看起来快', 10, 45)],
    icon: '🐺',
    expReward: 30,
    ringDropChance: 0.2,
    aiStyle: 'aggressive',
    zoneId: 'spirit_forest' as const,
  },
  {
    id: 'fire_ant',
    name: '火焰蚁王',
    level: 2, soulPower: 15, rank: '魂士',
    maxHp: 200, maxMana: 100,
    attack: 70, defense: 50, speed: 55,
    soulSpirit: makeSpirit('fant', '火蚁', '🐜'),
    soulRings: [makeRing('fant_r1', 500, '火焰喷射', '火焰蚁')],
    skills: [makeSkill('fant_s1', '火焰喷射', '腹部一鼓，一股酸臭热流直接喷过来', 15, 65, undefined, 2)],
    icon: '🐜',
    expReward: 50,
    ringDropChance: 0.25,
    aiStyle: 'aggressive',
    zoneId: 'spirit_forest' as const,
  },
  // ── 第一层补充 ──
  {
    id: 'green_horn_deer',
    name: '青角鹿',
    level: 1, soulPower: 10, rank: '魂士',
    maxHp: 140, maxMana: 70,
    attack: 50, defense: 35, speed: 80,
    soulSpirit: makeSpirit('ghd', '青角鹿', '🦌'),
    soulRings: [makeRing('ghd_r1', 150, '角刺', '青角鹿')],
    skills: [
      makeSkill('ghd_s1', '角刺冲锋', '低头，角尖对着你冲过来，速度比外表快得多', 10, 40),
      makeSkill('ghd_s2', '舔伤', '停下来舔了舔伤口，没多严重，但看起来好了些', 8, undefined, 35, 3),
    ],
    icon: '🦌',
    expReward: 35,
    ringDropChance: 0.2,
    aiStyle: 'balanced',
    zoneId: 'spirit_forest' as const,
  },
  {
    id: 'rock_lizard',
    name: '岩皮蜥蜴',
    level: 2, soulPower: 13, rank: '魂士',
    maxHp: 220, maxMana: 60,
    attack: 60, defense: 70, speed: 40,
    soulSpirit: makeSpirit('rlz', '岩皮蜥蜴', '🦎'),
    soulRings: [makeRing('rlz_r1', 300, '甩尾', '岩皮蜥蜴')],
    skills: [
      makeSkill('rlz_s1', '甩尾', '尾巴横扫过来，比看起来重得多，站在它侧面也危险', 12, 55),
    ],
    icon: '🦎',
    expReward: 45,
    ringDropChance: 0.2,
    aiStyle: 'defensive',
    zoneId: 'spirit_forest' as const,
  },
  // ── 第二层：魂师级魂兽 ──
  {
    id: 'ghost_cat',
    name: '幽灵猫',
    level: 3, soulPower: 22, rank: '魂师',
    maxHp: 260, maxMana: 130,
    attack: 85, defense: 55, speed: 95,
    soulSpirit: makeSpirit('gcat', '幽灵猫', '😼'),
    soulRings: [
      makeRing('gcat_r1', 800, '幽灵步', '幽灵猫'),
      makeRing('gcat_r2', 1200, '幽魂爪', '幽灵猫'),
    ],
    skills: [
      makeSkill('gcat_s1', '幽魂爪', '影子里伸出来的爪，等你看见已经到脸上了', 18, 80),
      makeSkill('gcat_s2', '幽灵步', '人没了，下一秒在你背后', 12, 60),
      makeSkill('gcat_s3', '幽灵愈合', '身影消散，伤口悄然弥合，再现时似乎无事发生', 20, undefined, 70, 4),
    ],
    icon: '😼',
    expReward: 80,
    ringDropChance: 0.3,
    aiStyle: 'tactical',
    zoneId: 'spirit_forest' as const,
  },
  {
    id: 'thunder_bear',
    name: '雷暴熊',
    level: 4, soulPower: 30, rank: '魂师',
    maxHp: 380, maxMana: 120,
    attack: 100, defense: 85, speed: 45,
    soulSpirit: makeSpirit('tbear', '雷暴熊', '🐻'),
    soulRings: [
      makeRing('tbear_r1', 1500, '雷爪', '雷暴熊'),
      makeRing('tbear_r2', 3000, '雷霆咆哮', '雷暴熊'),
    ],
    skills: [
      makeSkill('tbear_s1', '雷霆咆哮', '张嘴一吼，雷声跟着出来，耳朵嗡嗡的，脚步跟着乱', 22, 95, undefined, 3),
      makeSkill('tbear_s2', '铁掌', '掌心往下压，力气全在腰上，接住了手也麻', 18, 110, undefined, 3),
    ],
    icon: '🐻',
    expReward: 120,
    ringDropChance: 0.35,
    aiStyle: 'aggressive',
    zoneId: 'spirit_forest' as const,
  },
  // ── 第三层：强力魂兽 ──
  {
    id: 'ice_dragon',
    name: '寒冰幼龙',
    level: 6, soulPower: 42, rank: '魂王',
    maxHp: 480, maxMana: 200,
    attack: 120, defense: 95, speed: 70,
    soulSpirit: makeSpirit('idragon', '寒冰龙', '🐉'),
    soulRings: [
      makeRing('idr_r1', 8000, '冰爪', '寒冰幼龙'),
      makeRing('idr_r2', 12000, '冰息', '寒冰幼龙'),
      makeRing('idr_r3', 20000, '冰晶护甲', '寒冰幼龙'),
    ],
    skills: [
      makeSkill('idr_s1', '龙息冰霜', '一口气喷过来，落地的地方结了层冰，脚踩上去才知道有多滑', 30, 130, undefined, 3),
      makeSkill('idr_s2', '冰晶爪', '爪尖包着冰棱，划进去带着寒气，伤口边上发白', 20, 100),
      makeSkill('idr_s3', '龙脉恢复', '沉下心，龙脉之力涌动，伤势以肉眼可见的速度收合', 35, undefined, 120, 4),
    ],
    icon: '🐉',
    expReward: 200,
    ringDropChance: 0.5,
    aiStyle: 'defensive',
    zoneId: 'spirit_forest' as const,
    canContract: true,
    contractCompanionId: 'companion_ice_dragon',
  },
  // ── 精英：魂王级过渡敌人 ──
  {
    id: 'poison_scorpion',
    name: '幽冥毒蝎王',
    level: 8, soulPower: 48, rank: '魂王',
    maxHp: 560, maxMana: 180,
    attack: 135, defense: 100, speed: 75,
    soulSpirit: makeSpirit('pscorp', '幽冥毒蝎', '🦂'),
    soulRings: [
      makeRing('ps_r1', 15000, '毒刺', '幽冥毒蝎'),
      makeRing('ps_r2', 30000, '幽毒领域', '幽冥毒蝎'),
      makeRing('ps_r3', 50000, '蜕变', '幽冥毒蝎'),
    ],
    skills: [
      makeSkill('ps_s1', '连环毒刺', '尾刺连戳三下，每一刺带着不同毒素，扎进去是三层痛', 28, 110, undefined, 2, { type: 'poison', duration: 3, value: 20, label: '蝎毒' }),
      makeSkill('ps_s2', '蜕甲横扫', '褪去外壳的瞬间速度暴涨，横扫过来像被卡车撞', 35, 140, undefined, 3),
    ],
    icon: '🦂',
    expReward: 350,
    ringDropChance: 0.6,
    aiStyle: 'aggressive',
    zoneId: 'spirit_forest' as const,
    isElite: true,
    soulBoneDrops: ['spider_torso_bone'],
    soulBoneDropChance: 0.3,
  },
  // ── Boss ──
  {
    id: 'ten_thousand_year_beast',
    name: '万年魂兽·暗金蜘蛛王',
    level: 10, soulPower: 60, rank: '魂帝',
    maxHp: 700, maxMana: 300,
    attack: 150, defense: 110, speed: 80,
    soulSpirit: makeSpirit('spider_king', '暗金蜘蛛', '🕷️'),
    soulRings: [
      makeRing('sk_r1', 50000, '暗金丝', '暗金蜘蛛'),
      makeRing('sk_r2', 80000, '幽毒', '暗金蜘蛛'),
      makeRing('sk_r3', 100000, '暗金领域', '暗金蜘蛛'),
      makeRing('sk_r4', 100000, '九死一生', '暗金蜘蛛'),
    ],
    skills: [
      makeSkill('sk_s1', '暗金蛛网', '丝从八条腿同时射出，落下来像个笼子，切肉一样往里收', 35, 160, undefined, 3),
      makeSkill('sk_s2', '幽毒针', '针细得看不见，扎进去没什么感觉，过两秒才开始烧', 25, 100, undefined, 2, { type: 'poison', duration: 3, value: 25, label: '剧毒' }),
      makeSkill('sk_s3', '暗金领域', '周围空气压下来，脚步重了，出手也慢了，它在这片地方是另一套规矩', 50, 200, undefined, 4),
    ],
    icon: '🕷️',
    expReward: 500,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'spirit_forest' as const,
    isElite: false,
    isBoss: true,
    soulBoneDrops: ['spider_head_bone', 'spider_torso_bone'],
    soulBoneDropChance: 0.8,
    canContract: false,
  },
]

export const getEnemiesByFloor = (floor: number): EnemyTemplate[] => {
  // 索引: 0=蓝银狼(spirit_forest), 1=火焰蚁王, 2=青角鹿, 3=岩皮蜥蜴, 4=幽灵猫, 5=雷暴熊, 6=寒冰幼龙(canContract), 7=幽冥毒蝎王(isElite), 8=暗金蜘蛛王(isBoss)
  if (floor <= 1) return ENEMIES.slice(0, 3)      // 蓝银狼、火焰蚁王、青角鹿
  if (floor <= 2) return ENEMIES.slice(0, 4)      // 蓝银狼、火焰蚁王、青角鹿、岩皮蜥蜴
  if (floor <= 4) return ENEMIES.slice(1, 5)      // 火焰蚁王、青角鹿、岩皮蜥蜴、幽灵猫
  if (floor <= 6) return ENEMIES.slice(3, 7)      // 岩皮蜥蜴、幽灵猫、雷暴熊、寒冰幼龙
  if (floor <= 8) return ENEMIES.slice(5, 8)      // 雷暴熊、寒冰幼龙、幽冥毒蝎王
  return ENEMIES.slice(6)                         // 寒冰幼龙、幽冥毒蝎王、暗金蜘蛛王
}
