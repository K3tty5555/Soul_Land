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

// 神界级百万年魂环（全部黑色）
const makeGodRing = (id: string, skillName: string, source: string): SoulRing =>
  makeRing(id, 1000000, skillName, source)

const makeGodSpirit = (id: string, name: string, icon: string): SoulSpirit => ({
  id, name, type: 'beast' as const, element: 'attack' as const, description: '', lore: '', icon,
  innateSkill: makeSkill(`${id}_innate`, '神界压制', '神界层次的存在，单是出现就带着压迫', 80, 600),
  baseStats: { attack: 500, defense: 400, speed: 300, manaRegen: 80 },
})

export const GOD_ENEMIES: EnemyTemplate[] = [
  // ── 第1层：海神试炼官（魂力500） ──
  {
    id: 'sea_god_trial_official',
    name: '海神试炼官',
    level: 90, soulPower: 500, rank: '神界',
    maxHp: 20000, maxMana: 8000,
    attack: 3000, defense: 2200, speed: 450,
    soulSpirit: makeGodSpirit('sgto', '海神试炼官', '🌊'),
    soulRings: [
      makeGodRing('sgto_r1', '海神裁决', '海神试炼官'),
      makeGodRing('sgto_r2', '浪潮覆灭', '海神试炼官'),
      makeGodRing('sgto_r3', '试炼领域', '海神试炼官'),
      makeGodRing('sgto_r4', '海神意志', '海神试炼官'),
      makeGodRing('sgto_r5', '传承考验', '海神试炼官'),
      makeGodRing('sgto_r6', '深渊压制', '海神试炼官'),
    ],
    skills: [
      makeSkill('sgto_s1', '海神裁决', '试炼官代表海神本人，这一击是资格审查，过不了的会被打回原形', 80, 3200, undefined, 4, { type: 'stun' as const, duration: 2, value: 0, label: '海神审判' }),
      makeSkill('sgto_s2', '浪潮覆灭', '把整个海神岛的水凝成一击打出去，这已经不是技能，是法则', 100, 4000, undefined, 6),
      makeSkill('sgto_s3', '试炼恢复', '试炼是双向的，伤害越大恢复越多，这是考验意志力的方式', 90, undefined, 5000, 6),
      makeSkill('sgto_s4', '传承压制', '海神传承之力，让你感觉自己从来没有资格站在这里', 70, 2800, undefined, 4, { type: 'freeze' as const, duration: 2, value: 0, label: '海神压制' }),
    ],
    icon: '🌊',
    expReward: 300000,
    ringDropChance: 1.0,
    aiStyle: 'balanced',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['sea_god_trial_head_bone', 'sea_god_trial_torso_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第2层：武神拟态（魂力550） ──
  {
    id: 'war_god_mimic',
    name: '武神拟态',
    level: 92, soulPower: 550, rank: '神界',
    maxHp: 24000, maxMana: 9000,
    attack: 4500, defense: 2500, speed: 600,
    soulSpirit: makeGodSpirit('wgm', '武神拟态', '⚔️'),
    soulRings: [
      makeGodRing('wgm_r1', '武神之刃', '武神拟态'),
      makeGodRing('wgm_r2', '战神怒斩', '武神拟态'),
      makeGodRing('wgm_r3', '拟态领域', '武神拟态'),
      makeGodRing('wgm_r4', '武神韵律', '武神拟态'),
    ],
    skills: [
      makeSkill('wgm_s1', '武神之刃', '武神拟态出的刃不是物质构成的，是纯粹力量意志的边界，格挡时连意志一起被切', 90, 4800, undefined, 4),
      makeSkill('wgm_s2', '战神怒斩', '拟态完全展开，攻击力达到峰值，这一斩是武神战技的完全体', 110, 5500, undefined, 5, { type: 'strengthen' as const, duration: 3, value: 300, label: '武神爆发' }),
      makeSkill('wgm_s3', '拟态恢复', '拟态重组受损部分，就像没受过伤一样', 80, undefined, 6000, 5),
      makeSkill('wgm_s4', '武神韵律', '出手的节奏和韵律让你根本预判不了下一击从哪来', 75, 4200, undefined, 4, { type: 'stun' as const, duration: 2, value: 0, label: '韵律困惑' }),
    ],
    icon: '⚔️',
    expReward: 400000,
    ringDropChance: 1.0,
    aiStyle: 'aggressive',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['war_god_mimic_right_arm_bone', 'war_god_mimic_head_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第3层：空间之神分身（魂力600） ──
  {
    id: 'space_god_avatar',
    name: '空间之神分身',
    level: 94, soulPower: 600, rank: '神界',
    maxHp: 28000, maxMana: 12000,
    attack: 4200, defense: 3200, speed: 800,
    soulSpirit: makeGodSpirit('sga', '空间之神', '🌀'),
    soulRings: [
      makeGodRing('sga_r1', '空间切割', '空间之神'),
      makeGodRing('sga_r2', '维度跳跃', '空间之神'),
      makeGodRing('sga_r3', '空间压缩', '空间之神'),
      makeGodRing('sga_r4', '空间领域', '空间之神'),
    ],
    skills: [
      makeSkill('sga_s1', '空间切割', '把空间本身切开，伤口不在你身上，在你周围的空间里，但效果是一样的', 90, 4800, undefined, 4),
      makeSkill('sga_s2', '维度压缩', '把对方周围的空间压缩，人站着不动，空间却把他往里挤', 100, 5200, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '空间封锁' }),
      makeSkill('sga_s3', '空间回归', '在空间中操控自身状态，使伤势重归于好', 85, undefined, 7000, 5),
      makeSkill('sga_s4', '维度撕裂', '撕裂三个维度，打出去的伤害在三个层次同时生效', 120, 6500, undefined, 6, { type: 'burn' as const, duration: 3, value: 150, label: '空间灼烧' }),
    ],
    icon: '🌀',
    expReward: 500000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['space_god_head_bone', 'space_god_torso_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第4层：时间之神分身（魂力650） ──
  {
    id: 'time_god_avatar',
    name: '时间之神分身',
    level: 95, soulPower: 650, rank: '神界',
    maxHp: 32000, maxMana: 15000,
    attack: 4500, defense: 3800, speed: 500,
    soulSpirit: makeGodSpirit('tga', '时间之神', '⏳'),
    soulRings: [
      makeGodRing('tga_r1', '时间停滞', '时间之神'),
      makeGodRing('tga_r2', '时光回溯', '时间之神'),
      makeGodRing('tga_r3', '时间加速', '时间之神'),
      makeGodRing('tga_r4', '时间领域', '时间之神'),
    ],
    skills: [
      makeSkill('tga_s1', '时间停滞', '时间停了，对方停着，他不停，这一击是单方面的', 100, 5500, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '时间停滞' }),
      makeSkill('tga_s2', '时光回溯', '把自身状态回溯到几秒前，伤势消失，魂力回满，就像没打过一样', 110, undefined, 10000, 6),
      makeSkill('tga_s3', '时间加速', '自身时间加速，在对方眼里他变成了残影，这一轮他打三下你才能打一下', 90, 4800, undefined, 5, { type: 'strengthen' as const, duration: 4, value: 280, label: '时间加速' }),
      makeSkill('tga_s4', '年代冲击', '把百万年的时间压缩成一击打出去，这不是力量，这是时间的重量', 130, 7000, undefined, 7),
    ],
    icon: '⏳',
    expReward: 650000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['time_god_head_bone', 'time_god_left_arm_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第5层：生命之神分身（魂力700） ──
  {
    id: 'life_god_avatar',
    name: '生命之神分身',
    level: 96, soulPower: 700, rank: '神界',
    maxHp: 45000, maxMana: 18000,
    attack: 4000, defense: 4500, speed: 420,
    soulSpirit: makeGodSpirit('lga', '生命之神', '🌿'),
    soulRings: [
      makeGodRing('lga_r1', '生命之力', '生命之神'),
      makeGodRing('lga_r2', '生命领域', '生命之神'),
      makeGodRing('lga_r3', '无尽生机', '生命之神'),
      makeGodRing('lga_r4', '生命奇迹', '生命之神'),
    ],
    skills: [
      makeSkill('lga_s1', '生命之力', '生命能量打出去，生和死都在他一念之间，这一击能活能死', 100, 5000, undefined, 4, { type: 'poison' as const, duration: 4, value: 150, label: '生命腐蚀' }),
      makeSkill('lga_s2', '无尽生机', '生命之神最可怕的地方不是攻击，是他根本杀不死，每次快死都会重生', 120, undefined, 15000, 6),
      makeSkill('lga_s3', '生命领域', '领域展开，周围所有的生命气息都被他掌控，他在这里就是生命法则本身', 110, 5500, undefined, 5, { type: 'strengthen' as const, duration: 5, value: 300, label: '生命领域' }),
      makeSkill('lga_s4', '生命奇迹', '把自身生命力全爆发出去，这一击是生命极限的力量，与死亡等价', 150, 8000, undefined, 8),
    ],
    icon: '🌿',
    expReward: 800000,
    ringDropChance: 1.0,
    aiStyle: 'defensive',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['life_god_head_bone', 'life_god_torso_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第6层：死亡之神分身（魂力750） ──
  {
    id: 'death_god_avatar',
    name: '死亡之神分身',
    level: 97, soulPower: 750, rank: '神界',
    maxHp: 36000, maxMana: 16000,
    attack: 6000, defense: 3500, speed: 500,
    soulSpirit: makeGodSpirit('dga', '死亡之神', '💀'),
    soulRings: [
      makeGodRing('dga_r1', '死亡镰刃', '死亡之神'),
      makeGodRing('dga_r2', '灵魂摄取', '死亡之神'),
      makeGodRing('dga_r3', '死亡领域', '死亡之神'),
      makeGodRing('dga_r4', '终结之力', '死亡之神'),
    ],
    skills: [
      makeSkill('dga_s1', '死亡镰刃', '死亡之神的镰刀，不是用来切身体的，是用来切生命线的', 100, 7000, undefined, 5, { type: 'poison' as const, duration: 5, value: 200, label: '死亡腐蚀' }),
      makeSkill('dga_s2', '灵魂摄取', '不打你的身体，直接抓你的灵魂，痛是真实的，但伤在更深的地方', 120, 6500, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '灵魂震慑' }),
      makeSkill('dga_s3', '死亡领域', '死亡的气息弥漫开来，在这个领域里活着的都感觉到了，脚步本能地退', 110, 7500, undefined, 6),
      makeSkill('dga_s4', '终结之力', '死亡是终结，这一击带着法则层面的终结之意，没有挡得住的', 150, 9500, undefined, 7, { type: 'stun' as const, duration: 2, value: 0, label: '终结压制' }),
    ],
    icon: '💀',
    expReward: 1000000,
    ringDropChance: 1.0,
    aiStyle: 'aggressive',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['death_god_head_bone', 'death_god_right_arm_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第7层：欲望之神分身（魂力800） ──
  {
    id: 'desire_god_avatar',
    name: '欲望之神分身',
    level: 98, soulPower: 800, rank: '神界',
    maxHp: 40000, maxMana: 20000,
    attack: 5500, defense: 4200, speed: 550,
    soulSpirit: makeGodSpirit('dsg', '欲望之神', '🔮'),
    soulRings: [
      makeGodRing('dsg_r1', '欲望镜像', '欲望之神'),
      makeGodRing('dsg_r2', '欲望腐化', '欲望之神'),
      makeGodRing('dsg_r3', '欲望领域', '欲望之神'),
      makeGodRing('dsg_r4', '深渊欲念', '欲望之神'),
    ],
    skills: [
      makeSkill('dsg_s1', '欲望镜像', '把对方内心最深处的欲望映射出来打回去，用你自己的力量伤害你自己', 110, 6000, undefined, 5, { type: 'stun' as const, duration: 2, value: 0, label: '欲望迷惑' }),
      makeSkill('dsg_s2', '欲望腐化', '欲望渗进去，从内部腐化，受到的伤害持续扩大', 100, 5500, undefined, 4, { type: 'poison' as const, duration: 6, value: 180, label: '欲望腐化' }),
      makeSkill('dsg_s3', '欲望领域', '领域内的人被欲望侵蚀，魂力开始紊乱，越强大的人受到的侵蚀越深', 130, 7000, undefined, 6, { type: 'burn' as const, duration: 4, value: 200, label: '欲望灼烧' }),
      makeSkill('dsg_s4', '深渊欲念', '所有欲望汇聚成一点爆发，这一击不是物理不是魔法，是精神深处的崩溃', 150, 9000, undefined, 7),
    ],
    icon: '🔮',
    expReward: 1300000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['desire_god_head_bone', 'desire_god_torso_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第8层：大自然之神（魂力850） ──
  {
    id: 'nature_god',
    name: '大自然之神',
    level: 99, soulPower: 850, rank: '神界',
    maxHp: 55000, maxMana: 25000,
    attack: 6500, defense: 5500, speed: 480,
    soulSpirit: makeGodSpirit('ng', '大自然之神', '🌍'),
    soulRings: [
      makeGodRing('ng_r1', '自然律令', '大自然之神'),
      makeGodRing('ng_r2', '元素崩溃', '大自然之神'),
      makeGodRing('ng_r3', '自然再生', '大自然之神'),
      makeGodRing('ng_r4', '万物领域', '大自然之神'),
    ],
    skills: [
      makeSkill('ng_s1', '自然律令', '大自然不是在帮你，它永远都是中立的，但律令面前没有例外', 120, 7500, undefined, 5, { type: 'stun' as const, duration: 3, value: 0, label: '自然律令' }),
      makeSkill('ng_s2', '元素崩溃', '四种元素同时爆发，不是一种一种来，是同时，四倍的伤害叠在一起', 140, 10000, undefined, 6, { type: 'burn' as const, duration: 4, value: 250, label: '元素灼烧' }),
      makeSkill('ng_s3', '自然再生', '大自然本来就是生生不息的，受了多重的伤也能从零开始', 130, undefined, 18000, 7),
      makeSkill('ng_s4', '万物领域', '领域展开，整个世界的力量都成了大自然之神的手，你只是其中一粒尘', 160, 12000, undefined, 8, { type: 'freeze' as const, duration: 3, value: 0, label: '自然封印' }),
    ],
    icon: '🌍',
    expReward: 1800000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: ['nature_god_head_bone', 'nature_god_torso_bone', 'nature_god_left_arm_bone'],
    soulBoneDropChance: 1.0,
  },
  // ── 第9层：神王转世（魂力950） ──
  {
    id: 'god_king_reincarnation',
    name: '神王转世',
    level: 99, soulPower: 950, rank: '神界至尊',
    maxHp: 80000, maxMana: 40000,
    attack: 10000, defense: 8000, speed: 700,
    soulSpirit: {
      id: 'gkr_spirit', name: '神王本源', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '👑',
      innateSkill: makeSkill('gkr_innate', '神王压制', '神王的意志化成实质，站在对面的人感觉天在往下压', 100, 800),
      baseStats: { attack: 800, defense: 700, speed: 500, manaRegen: 100 },
    },
    soulRings: [
      makeGodRing('gkr_r1', '神王裁决', '神王本源'),
      makeGodRing('gkr_r2', '法则之力', '神王本源'),
      makeGodRing('gkr_r3', '神王领域', '神王本源'),
      makeGodRing('gkr_r4', '神王不灭', '神王本源'),
      makeGodRing('gkr_r5', '转世之力', '神王本源'),
      makeGodRing('gkr_r6', '众神之上', '神王本源'),
      makeGodRing('gkr_r7', '神王终焉', '神王本源'),
      makeGodRing('gkr_r8', '轮回主宰', '神王本源'),
      makeGodRing('gkr_r9', '无上神王', '神王本源'),
    ],
    skills: [
      makeSkill('gkr_s1', '神王裁决', '神王这个位置本身就是判决，这一击打过来的时候你就已经被裁定了', 150, 12000, undefined, 6, { type: 'stun' as const, duration: 3, value: 0, label: '神王裁决' }),
      makeSkill('gkr_s2', '法则之力', '凌驾于所有法则之上的力量，连空间时间都要屈服，这一击没有规则可以抵挡', 180, 16000, undefined, 7, { type: 'burn' as const, duration: 5, value: 400, label: '法则灼烧' }),
      makeSkill('gkr_s3', '神王不灭', '神王之所以是神王，就是因为他不会死，每次被打倒都会以更强的状态归来', 200, undefined, 30000, 8, { type: 'strengthen' as const, duration: 6, value: 500, label: '神王不灭' }),
      makeSkill('gkr_s4', '神王领域', '领域覆盖整个战场，在这里只有神王的规则，其他所有法则失效', 170, 18000, undefined, 8, { type: 'freeze' as const, duration: 4, value: 0, label: '神王封锁' }),
    ],
    icon: '👑',
    expReward: 9999999,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'god_realm_trial',
    isBoss: true,
    soulBoneDrops: [
      'god_king_head_bone', 'god_king_torso_bone',
      'god_king_left_arm_bone', 'god_king_right_arm_bone',
      'god_king_left_leg_bone', 'god_king_right_leg_bone',
    ],
    soulBoneDropChance: 1.0,
  },
]

export const getGodEnemyByFloor = (floor: number): EnemyTemplate | undefined => {
  // 神界试炼，1-9层各对应一个固定Boss
  // floor 1 → 海神试炼官 (500)
  // floor 2 → 武神拟态 (550)
  // floor 3 → 空间之神分身 (600)
  // floor 4 → 时间之神分身 (650)
  // floor 5 → 生命之神分身 (700)
  // floor 6 → 死亡之神分身 (750)
  // floor 7 → 欲望之神分身 (800)
  // floor 8 → 大自然之神 (850)
  // floor 9 → 神王转世 (950)
  if (floor < 1 || floor > 9) return undefined
  return GOD_ENEMIES[floor - 1]
}
