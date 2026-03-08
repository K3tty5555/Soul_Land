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

export const SHREK_ENEMIES: EnemyTemplate[] = [
  // ── 史莱克学院外围：训练用受控魂兽 ──
  {
    id: 'shrek_tamed_beast',
    name: '院外受控魂兽',
    level: 12, soulPower: 65, rank: '魂帝',
    maxHp: 780, maxMana: 220,
    attack: 160, defense: 130, speed: 100,
    soulSpirit: makeSpirit('stb', '训练场魂兽', '🐗'),
    soulRings: [
      makeRing('stb_r1', 3000, '冲锋', '野猪魂兽'),
      makeRing('stb_r2', 8000, '狂怒强化', '野猪魂兽'),
      makeRing('stb_r3', 15000, '铁甲', '野猪魂兽'),
    ],
    skills: [
      makeSkill('stb_s1', '受控冲锋', '被压制着的魂兽冲过来，身上还带着训练场的气味，但冲劲一点没少', 20, 140),
      makeSkill('stb_s2', '野性爆发', '控制松了一下，野性从眼睛里漏出来，这一击带的是真力气', 30, 175, undefined, 3),
    ],
    icon: '🐗',
    expReward: 600,
    ringDropChance: 0.35,
    aiStyle: 'balanced',
    zoneId: 'shrek_academy',
  },
  // ── 院外游荡魂师学员 ──
  {
    id: 'shrek_student',
    name: '史莱克魂师学员',
    level: 14, soulPower: 75, rank: '魂帝',
    maxHp: 860, maxMana: 320,
    attack: 180, defense: 145, speed: 125,
    soulSpirit: {
      id: 'student_spirit', name: '赤云豹', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🐆',
      innateSkill: makeSkill('student_innate', '豹速冲刺', '化成一道红影冲过来，站不稳的直接撞倒', 18, 90),
      baseStats: { attack: 100, defense: 80, speed: 110, manaRegen: 12 },
    },
    soulRings: [
      makeRing('ss_r1', 5000, '爪刃', '赤云豹'),
      makeRing('ss_r2', 12000, '速攻', '赤云豹'),
      makeRing('ss_r3', 25000, '战术预判', '赤云豹'),
      makeRing('ss_r4', 60000, '豹王领域', '赤云豹'),
    ],
    skills: [
      makeSkill('ss_s1', '连环爪击', '三爪连着来，每一爪都踩着上一爪的劲，越来越重', 25, 150),
      makeSkill('ss_s2', '战术撤步', '往后退了一步，手上同时一推，借力打力，对方反而更难受', 18, 120, undefined, 2),
      makeSkill('ss_s3', '学院战技', '史莱克正经传下来的打法，每一步都有后手，不好应付', 35, 200, undefined, 4),
    ],
    icon: '🐆',
    expReward: 800,
    ringDropChance: 0.4,
    aiStyle: 'tactical',
    zoneId: 'shrek_academy',
  },
  // ── 铁背熊（防御型） ──
  {
    id: 'iron_back_bear',
    name: '铁背熊',
    level: 15, soulPower: 80, rank: '魂圣',
    maxHp: 1200, maxMana: 280,
    attack: 190, defense: 220, speed: 70,
    soulSpirit: makeSpirit('ibb', '铁背熊', '🐻'),
    soulRings: [
      makeRing('ibb_r1', 8000, '铁甲护体', '铁背熊'),
      makeRing('ibb_r2', 20000, '地震踏步', '铁背熊'),
      makeRing('ibb_r3', 35000, '坚壁反弹', '铁背熊'),
      makeRing('ibb_r4', 65000, '铁甲领域', '铁背熊'),
    ],
    skills: [
      makeSkill('ibb_s1', '铁甲护体', '魂力凝在背上，那块铁甲厚得像堆了几层，打下去手都要疼', 28, undefined, 100, 3, { type: 'shield' as const, duration: 3, value: 150, label: '铁甲护盾' }),
      makeSkill('ibb_s2', '地震踏', '后腿一蹬，前掌拍地，震出去的气浪把人推倒', 22, 170),
      makeSkill('ibb_s3', '熊抱压制', '两只前臂一夹，力气大得吓人，被夹住了骨头都要响', 35, 210, undefined, 4, { type: 'stun' as const, duration: 2, value: 0, label: '压制' }),
    ],
    icon: '🐻',
    expReward: 950,
    ringDropChance: 0.4,
    aiStyle: 'defensive',
    zoneId: 'shrek_academy',
  },
  // ── 史莱克院卫（精英） ──
  {
    id: 'shrek_guard',
    name: '史莱克院卫',
    level: 17, soulPower: 95, rank: '魂圣',
    maxHp: 1050, maxMana: 420,
    attack: 240, defense: 195, speed: 150,
    soulSpirit: {
      id: 'guard_spirit', name: '玄铁战灵', type: 'beast' as const, element: 'defense' as const,
      description: '', lore: '', icon: '⚔️',
      innateSkill: makeSkill('guard_innate', '玄铁护盾', '魂力凝成护盾扛在前面，挡下来之后还能反手一击', 20, 80),
      baseStats: { attack: 120, defense: 130, speed: 100, manaRegen: 14 },
    },
    soulRings: [
      makeRing('sg_r1', 10000, '玄铁护体', '玄铁战灵'),
      makeRing('sg_r2', 28000, '院规制裁', '玄铁战灵'),
      makeRing('sg_r3', 55000, '重甲突击', '玄铁战灵'),
      makeRing('sg_r4', 82000, '史莱克院威', '玄铁战灵'),
      makeRing('sg_r5', 100000, '守门者之怒', '玄铁战灵'),
    ],
    skills: [
      makeSkill('sg_s1', '制裁斩', '守卫的制式战技，从右上往左下劈，角度刁钻，格挡了也要退半步', 30, 220),
      makeSkill('sg_s2', '院威震慑', '史莱克的威名打出来，对方先矮了三分，出手都犹豫了', 25, 180, undefined, 3, { type: 'stun' as const, duration: 1, value: 0, label: '震慑' }),
      makeSkill('sg_s3', '铁壁防线', '往那儿一站，后面就是史莱克，没人能过去', 35, undefined, 150, 4, { type: 'shield' as const, duration: 2, value: 200, label: '铁壁' }),
    ],
    icon: '⚔️',
    expReward: 1200,
    ringDropChance: 0.55,
    aiStyle: 'balanced',
    zoneId: 'shrek_academy',
    isElite: true,
    soulBoneDrops: ['guard_right_arm_bone', 'guard_torso_bone'],
    soulBoneDropChance: 0.3,
  },
  // ── 特训战灵 ──
  {
    id: 'training_spirit',
    name: '特训战灵',
    level: 19, soulPower: 100, rank: '魂圣',
    maxHp: 1150, maxMana: 480,
    attack: 280, defense: 170, speed: 175,
    soulSpirit: makeSpirit('ts', '特训战灵', '👹'),
    soulRings: [
      makeRing('ts_r1', 15000, '战灵压制', '特训战灵'),
      makeRing('ts_r2', 38000, '疾风突刺', '特训战灵'),
      makeRing('ts_r3', 68000, '狂暴爆发', '特训战灵'),
      makeRing('ts_r4', 92000, '战灵领域', '特训战灵'),
      makeRing('ts_r5', 100000, '极限突破', '特训战灵'),
    ],
    skills: [
      makeSkill('ts_s1', '疾风突刺', '速度压到极限，一刺过来只看见残影，躲开了也被气浪扫到', 32, 260, undefined, 2),
      makeSkill('ts_s2', '狂暴爆发', '全部魂力灌进去，眼睛红了，这一击拦下来也要让对方吐血', 45, 320, undefined, 4),
      makeSkill('ts_s3', '战灵强化', '自身魂力循环一遍，攻击力直接上台阶', 28, undefined, 80, 3, { type: 'strengthen' as const, duration: 3, value: 60, label: '战灵强化' }),
    ],
    icon: '👹',
    expReward: 1500,
    ringDropChance: 0.5,
    aiStyle: 'aggressive',
    zoneId: 'shrek_academy',
  },
  // ── 毕勒院长（Boss） ──
  {
    id: 'shrek_dean_biller',
    name: '毕勒院长',
    level: 21, soulPower: 110, rank: '魂斗罗',
    maxHp: 1800, maxMana: 700,
    attack: 340, defense: 260, speed: 160,
    soulSpirit: {
      id: 'biller_spirit', name: '恐龙魂灵', type: 'beast' as const, element: 'attack' as const,
      description: '', lore: '', icon: '🦕',
      innateSkill: makeSkill('biller_innate', '恐龙狂压', '恐龙武魂上身，体型直接大了一圈，压过来是真的压', 30, 160),
      baseStats: { attack: 170, defense: 140, speed: 100, manaRegen: 18 },
    },
    soulRings: [
      makeRing('bd_r1', 20000, '恐龙踏地', '恐龙魂灵'),
      makeRing('bd_r2', 45000, '巨口撕裂', '恐龙魂灵'),
      makeRing('bd_r3', 70000, '铁甲压制', '恐龙魂灵'),
      makeRing('bd_r4', 100000, '院长威压', '恐龙魂灵'),
      makeRing('bd_r5', 100000, '史莱克守护', '恐龙魂灵'),
      makeRing('bd_r6', 100000, '远古恐龙领域', '恐龙魂灵'),
    ],
    skills: [
      makeSkill('bd_s1', '院长裁决', '他手里拿的不是规则书，是这辈子打趴过多少人的经验，出手稳准重', 40, 300, undefined, 3),
      makeSkill('bd_s2', '恐龙领域', '领域开了，周围空气凝住，在他地盘里出手要慢半拍', 55, 380, undefined, 5, { type: 'stun' as const, duration: 2, value: 0, label: '领域压制' }),
      makeSkill('bd_s3', '史莱克传承', '百年积累的魂力压下来，不是在比拼技术，是在比底蕴', 60, 350, undefined, 4, { type: 'strengthen' as const, duration: 3, value: 80, label: '传承强化' }),
      makeSkill('bd_s4', '巨龙复苏', '受了重伤也能自愈，这是万年恐龙血脉的底气', 50, undefined, 280, 5),
    ],
    icon: '🦕',
    expReward: 3000,
    ringDropChance: 1.0,
    aiStyle: 'tactical',
    zoneId: 'shrek_academy',
    isBoss: true,
    soulBoneDrops: ['biller_head_bone', 'biller_torso_bone', 'biller_right_arm_bone'],
    soulBoneDropChance: 1.0,
  },
]

export const getShrektEnemiesByFloor = (floor: number): EnemyTemplate[] => {
  // 史莱克区域楼层分布
  // floor 1-2: 受控魂兽、学员
  // floor 3-4: 学员、铁背熊
  // floor 5-6: 铁背熊、院卫
  // floor 7-8: 院卫、特训战灵
  // floor 9+: 特训战灵、毕勒院长(Boss)
  if (floor <= 2) return SHREK_ENEMIES.slice(0, 2)
  if (floor <= 4) return SHREK_ENEMIES.slice(1, 3)
  if (floor <= 6) return SHREK_ENEMIES.slice(2, 4)
  if (floor <= 8) return SHREK_ENEMIES.slice(3, 5)
  return SHREK_ENEMIES.slice(4)
}
