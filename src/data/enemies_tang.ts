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

export const TANG_ENEMIES: EnemyTemplate[] = [
  // ── 联邦哨兵 ──
  {
    id: 'federation_sentinel',
    name: '联邦哨兵',
    level: 22, soulPower: 125, rank: '魂斗罗',
    maxHp: 1600, maxMana: 500,
    attack: 320, defense: 270, speed: 180,
    soulSpirit: {
      id: 'sentinel_spirit', name: '钢铁战灵', type: 'beast' as const, element: 'defense' as const,
      description: '', lore: '', icon: '🛡️',
      innateSkill: makeSkill('sentinel_innate', '哨兵守备', '标准哨兵打法，中规中矩，但配合制式魂导器就不一样了', 20, 100),
      baseStats: { attack: 110, defense: 120, speed: 100, manaRegen: 12 },
    },
    soulRings: [
      makeRing('fs_r1', 20000, '制式魂导炮', '联邦战魂'),
      makeRing('fs_r2', 45000, '防御阵型', '联邦战魂'),
      makeRing('fs_r3', 75000, '哨卫反制', '联邦战魂'),
      makeRing('fs_r4', 100000, '联邦铁壁', '联邦战魂'),
    ],
    skills: [
      makeSkill('fs_s1', '魂导步枪', '制式魂导步枪扣扳机，能量弹打出来速度很快，贴着皮过去烫一下也受不了', 25, 270),
      makeSkill('fs_s2', '联邦阵型', '后退一步，两人协防阵型，防御直接硬了一档', 20, undefined, 100, 3, { type: 'shield' as const, duration: 2, value: 180, label: '联邦护盾' }),
    ],
    icon: '🛡️',
    expReward: 1800,
    ringDropChance: 0.4,
    aiStyle: 'balanced',
    zoneId: 'tang_sect',
    factionBias: 'federation' as const,
  },
  // ── 联邦魂导特工 ──
  {
    id: 'federation_agent',
    name: '联邦魂导特工',
    level: 25, soulPower: 140, rank: '魂斗罗',
    maxHp: 1750, maxMana: 680,
    attack: 370, defense: 250, speed: 220,
    soulSpirit: {
      id: 'agent_spirit', name: '暗影鹰', type: 'beast' as const, element: 'agility' as const,
      description: '', lore: '', icon: '🦅',
      innateSkill: makeSkill('agent_innate', '暗影突袭', '从盲区切进来，魂导器装备和武魂一起发动，双重伤害', 25, 120),
      baseStats: { attack: 130, defense: 90, speed: 150, manaRegen: 14 },
    },
    soulRings: [
      makeRing('fa_r1', 30000, '魂导飞刀', '暗影鹰'),
      makeRing('fa_r2', 58000, '隐身装置', '暗影鹰'),
      makeRing('fa_r3', 85000, '特工战技', '暗影鹰'),
      makeRing('fa_r4', 100000, '致命特训', '暗影鹰'),
      makeRing('fa_r5', 100000, '联邦密令', '暗影鹰'),
    ],
    skills: [
      makeSkill('fa_s1', '魂导飞刀连发', '袖管一抖，五把飞刀同时出去，精准得像是算好了你的每一步', 30, 310, undefined, 2),
      makeSkill('fa_s2', '隐形突击', '启动隐身装置消失一秒，下一刻已经到背后，刀已经进去了', 40, 380, undefined, 4, { type: 'stun' as const, duration: 1, value: 0, label: '背刺' }),
      makeSkill('fa_s3', '毒导弹', '装填的是毒素能量弹，打进去就开始渗，不疼但持续', 35, 280, undefined, 3, { type: 'poison' as const, duration: 3, value: 40, label: '联邦毒素' }),
    ],
    icon: '🦅',
    expReward: 2300,
    ringDropChance: 0.45,
    aiStyle: 'tactical',
    zoneId: 'tang_sect',
    factionBias: 'federation' as const,
  },
  // ── 机关魂导兽 ──
  {
    id: 'mechanical_soul_beast',
    name: '机关魂导兽',
    level: 27, soulPower: 150, rank: '魂斗罗',
    maxHp: 2200, maxMana: 400,
    attack: 420, defense: 360, speed: 120,
    soulSpirit: {
      id: 'mech_spirit', name: '机械战兽', type: 'tool' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🤖',
      innateSkill: makeSkill('mech_innate', '机械炮击', '胸口炮口开了，蓄能一秒，轰出去的能量弹把地面砸出个坑', 30, 150),
      baseStats: { attack: 150, defense: 160, speed: 60, manaRegen: 8 },
    },
    soulRings: [
      makeRing('msb_r1', 40000, '装甲强化', '机械战兽'),
      makeRing('msb_r2', 65000, '火力压制', '机械战兽'),
      makeRing('msb_r3', 90000, '自我修复', '机械战兽'),
      makeRing('msb_r4', 100000, '过载爆发', '机械战兽'),
    ],
    skills: [
      makeSkill('msb_s1', '三联炮击', '三门炮轮流打，连续轰三发，停都不停，想躲也没空间', 35, 380, undefined, 3),
      makeSkill('msb_s2', '自我修复', '机关运转，受损部件自动更换，HP往上回，就这么简单', 40, undefined, 200, 4),
      makeSkill('msb_s3', '过载爆发', '超频运转，魂力输出翻倍，整台机器都开始发烫', 50, 480, undefined, 5, { type: 'strengthen' as const, duration: 2, value: 80, label: '过载' }),
    ],
    icon: '🤖',
    expReward: 2800,
    ringDropChance: 0.5,
    aiStyle: 'aggressive',
    zoneId: 'tang_sect',
    materialDrops: ['magic_alloy_plate', 'soul_circuit_core', 'precision_gear'],
    materialDropChance: 0.6,
  },
  // ── 联邦精英特工（精英） ──
  {
    id: 'federation_elite_agent',
    name: '联邦精英特工',
    level: 30, soulPower: 165, rank: '魂斗罗',
    maxHp: 2100, maxMana: 800,
    attack: 490, defense: 320, speed: 260,
    soulSpirit: {
      id: 'elite_spirit', name: '血影猎豹', type: 'beast' as const, element: 'agility' as const,
      description: '', lore: '', icon: '🐆',
      innateSkill: makeSkill('elite_innate', '猎豹疾影', '人已经到你背后了你才反应过来，那就已经来不及了', 28, 160),
      baseStats: { attack: 160, defense: 110, speed: 180, manaRegen: 16 },
    },
    soulRings: [
      makeRing('fea_r1', 50000, '血影突刺', '血影猎豹'),
      makeRing('fea_r2', 75000, '特工格杀', '血影猎豹'),
      makeRing('fea_r3', 95000, '多重打击', '血影猎豹'),
      makeRing('fea_r4', 100000, '精英特训', '血影猎豹'),
      makeRing('fea_r5', 100000, '影杀领域', '血影猎豹'),
    ],
    skills: [
      makeSkill('fea_s1', '多重暗器', '同时打出七件暗器，角度各不相同，全格挡住一件都做不到', 38, 440, undefined, 3),
      makeSkill('fea_s2', '格杀令', '联邦最高级的暗杀指令，持令者出手没有留情这一说', 50, 520, undefined, 4),
      makeSkill('fea_s3', '血影连击', '连击六下，每一下都是要害，最后一下是合力爆发', 45, 480, undefined, 4, { type: 'poison' as const, duration: 2, value: 35, label: '血毒' }),
    ],
    icon: '🐆',
    expReward: 3500,
    ringDropChance: 0.6,
    aiStyle: 'tactical',
    zoneId: 'tang_sect',
    isElite: true,
    factionBias: 'federation' as const,
    soulBoneDrops: ['elite_left_arm_bone', 'elite_head_bone'],
    soulBoneDropChance: 0.35,
  },
  // ── 叛门唐门弟子 ──
  {
    id: 'rogue_tang_disciple',
    name: '叛门唐门弟子',
    level: 32, soulPower: 175, rank: '魂斗罗',
    maxHp: 2000, maxMana: 750,
    attack: 520, defense: 280, speed: 300,
    soulSpirit: {
      id: 'rtd_spirit', name: '暗器魂灵', type: 'tool' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🗡️',
      innateSkill: makeSkill('rtd_innate', '暗器连发', '叛门的人下手没顾忌，暗器打出去没打算留活口', 22, 130),
      baseStats: { attack: 145, defense: 95, speed: 170, manaRegen: 15 },
    },
    soulRings: [
      makeRing('rtd_r1', 55000, '毒针连发', '暗器魂灵'),
      makeRing('rtd_r2', 80000, '唐门绝学', '暗器魂灵'),
      makeRing('rtd_r3', 100000, '背叛者之怒', '暗器魂灵'),
      makeRing('rtd_r4', 100000, '暗器迷阵', '暗器魂灵'),
      makeRing('rtd_r5', 100000, '门规禁技', '暗器魂灵'),
    ],
    skills: [
      makeSkill('rtd_s1', '唐门毒针', '唐门的毒不是吓人的，渗进去之后你才知道它有多毒', 32, 400, undefined, 2, { type: 'poison' as const, duration: 4, value: 50, label: '唐门剧毒' }),
      makeSkill('rtd_s2', '暗器迷阵', '从四面八方打出来，正面只是幌子，侧面才是真的', 45, 470, undefined, 4),
      makeSkill('rtd_s3', '门规禁技', '叛门之后再无顾忌，把唐门最狠的那几手全使出来', 55, 560, undefined, 5, { type: 'burn' as const, duration: 2, value: 60, label: '禁技灼烧' }),
    ],
    icon: '🗡️',
    expReward: 4200,
    ringDropChance: 0.55,
    aiStyle: 'tactical',
    zoneId: 'tang_sect',
    factionBias: 'tang_sect' as const,
  },
  // ── 联邦指挥官（Boss） ──
  {
    id: 'federation_commander',
    name: '联邦指挥官',
    level: 35, soulPower: 190, rank: '封号斗罗',
    maxHp: 3500, maxMana: 1200,
    attack: 650, defense: 480, speed: 220,
    soulSpirit: {
      id: 'commander_spirit', name: '战争魂灵', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '👑',
      innateSkill: makeSkill('commander_innate', '指挥官压制', '这个级别的指挥官出手，光是气势就先把对方压住了', 35, 200),
      baseStats: { attack: 200, defense: 170, speed: 130, manaRegen: 20 },
    },
    soulRings: [
      makeRing('fc_r1', 60000, '战场掌控', '战争魂灵'),
      makeRing('fc_r2', 85000, '魂导炮阵', '战争魂灵'),
      makeRing('fc_r3', 100000, '联邦精锐', '战争魂灵'),
      makeRing('fc_r4', 100000, '指挥官领域', '战争魂灵'),
      makeRing('fc_r5', 100000, '钢铁意志', '战争魂灵'),
      makeRing('fc_r6', 100000, '联邦最高指挥', '战争魂灵'),
    ],
    skills: [
      makeSkill('fc_s1', '魂导炮阵齐射', '一声令下，十二门魂导炮同时开火，打过去的地方什么都没了', 55, 600, undefined, 4),
      makeSkill('fc_s2', '指挥官意志', '联邦最高机密，意志力量化，打出去的不是技能，是压迫感', 65, 700, undefined, 5, { type: 'stun' as const, duration: 2, value: 0, label: '指挥官压制' }),
      makeSkill('fc_s3', '联邦护盾阵', '魂导防护阵列展开，站在里面的人受到的伤害减半', 50, undefined, 350, 4, { type: 'shield' as const, duration: 3, value: 400, label: '联邦防护阵' }),
      makeSkill('fc_s4', '钢铁意志强化', '绝境下的爆发，魂力输出上限突破，这就是顶级指挥官的底气', 60, undefined, 200, 5, { type: 'strengthen' as const, duration: 4, value: 100, label: '钢铁强化' }),
    ],
    icon: '👑',
    expReward: 6000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'tang_sect',
    isBoss: true,
    factionBias: 'federation' as const,
    soulBoneDrops: ['commander_head_bone', 'commander_torso_bone', 'commander_right_leg_bone'],
    soulBoneDropChance: 1.0,
  },
]

export const getTangEnemiesByFloor = (floor: number): EnemyTemplate[] => {
  // 唐门区域楼层分布（对应区域内楼层）
  // floor 1-2: 联邦哨兵
  // floor 3-4: 哨兵、魂导特工
  // floor 5-6: 魂导特工、机关魂导兽
  // floor 7-8: 机关魂导兽、精英特工、叛门弟子
  // floor 9+:  叛门弟子、联邦指挥官(Boss)
  if (floor <= 2) return TANG_ENEMIES.slice(0, 2)
  if (floor <= 4) return TANG_ENEMIES.slice(1, 3)
  if (floor <= 6) return TANG_ENEMIES.slice(2, 4)
  if (floor <= 8) return TANG_ENEMIES.slice(3, 5)
  return TANG_ENEMIES.slice(4)
}
