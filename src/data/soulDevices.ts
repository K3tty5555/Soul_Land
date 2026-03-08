import type { SoulDeviceMaterial, SoulDevice } from '../types/game'

export const MATERIALS: SoulDeviceMaterial[] = [
  { id: 'basic_core', name: '基础魂核', description: '最常见的魂导器核心材料，到处都有。', icon: '🔮', rarity: 'basic' },
  { id: 'iron_plate', name: '精铁板', description: '魂导器外壳用的铁板，防弹防刺，质量说得过去。', icon: '🔩', rarity: 'basic' },
  { id: 'crystal_chip', name: '魂晶碎片', description: '魂兽晶核破碎后的残片，能量密度高，用在导能回路里效果好。', icon: '💎', rarity: 'basic' },
  { id: 'charged_coil', name: '充能线圈', description: '储能用的，拆下来的时候还带着余电，小心别碰断头。', icon: '⚡', rarity: 'advanced' },
  { id: 'rare_alloy', name: '稀有合金', description: '联邦只在军用装备上用这种材料，价格不便宜，性能确实好。', icon: '🔧', rarity: 'advanced' },
  { id: 'ancient_circuit', name: '古法导魂回路', description: '唐门祖传的电路设计，现代工艺仿不出来，用在魂导器里导魂效率翻倍。', icon: '📡', rarity: 'advanced' },
  { id: 'divine_crystal', name: '神晶碎片', description: '神界流出来的晶体碎片，就这一小块的能量密度已经超过普通魂核千倍。', icon: '✨', rarity: 'rare' },
  { id: 'dragon_scale', name: '龙鳞材料', description: '星斗林的龙族脱落的鳞片，硬度和导魂力的效率都是顶级。', icon: '🐲', rarity: 'rare' },
]

export const SOUL_DEVICES: SoulDevice[] = [
  // ── 武器槽 ──
  {
    id: 'soul_crossbow',
    name: '魂弩',
    description: '唐门改良的弩，用魂石驱动，一弩三箭，每箭都能追踪魂力波动。',
    slot: 'weapon',
    icon: '🏹',
    rarity: 'basic',
    recipe: [
      { materialId: 'basic_core', quantity: 2 },
      { materialId: 'iron_plate', quantity: 1 },
    ],
    passiveStats: { attack: 15 },
    activeSkill: {
      id: 'crossbow_skill',
      name: '连弩射击',
      description: '三箭连发，每箭独立计算伤害',
      manaCost: 20,
      damage: 90,
      cooldown: 2, currentCooldown: 0,
    },
  },
  {
    id: 'lightning_blade',
    name: '雷光刃',
    description: '充能刀刃，出鞘的时候带着雷光，劈下去除了物理伤害还有一股麻电感。',
    slot: 'weapon',
    icon: '⚡',
    rarity: 'advanced',
    recipe: [
      { materialId: 'charged_coil', quantity: 2 },
      { materialId: 'rare_alloy', quantity: 1 },
      { materialId: 'iron_plate', quantity: 1 },
    ],
    passiveStats: { attack: 30, speed: 10 },
    activeSkill: {
      id: 'lightning_blade_skill',
      name: '雷光斩',
      description: '雷能爆发，附带电击效果',
      manaCost: 28,
      damage: 140,
      effect: { type: 'stun', duration: 1, value: 0, label: '电击眩晕' },
      cooldown: 3, currentCooldown: 0,
    },
  },
  {
    id: 'divine_lance',
    name: '神晶长枪',
    description: '神晶为核的武器，刺出去的时候枪身会发光，这光不是装饰用的，是穿透效果。',
    slot: 'weapon',
    icon: '✨',
    rarity: 'masterwork',
    recipe: [
      { materialId: 'divine_crystal', quantity: 1 },
      { materialId: 'rare_alloy', quantity: 2 },
      { materialId: 'ancient_circuit', quantity: 1 },
    ],
    passiveStats: { attack: 55, critRate: 0.10 },
    activeSkill: {
      id: 'divine_lance_skill',
      name: '神晶穿刺',
      description: '神晶能量释放，无视防御直接造成伤害',
      manaCost: 45,
      damage: 220,
      cooldown: 5, currentCooldown: 0,
    },
  },
  // ── 防具槽 ──
  {
    id: 'barrier_armor',
    name: '护障甲',
    description: '联邦制式防具改良版，受到攻击时自动激活短暂能量护盾，不是每次都能挡，但挡了就省了。',
    slot: 'armor',
    icon: '🛡️',
    rarity: 'basic',
    recipe: [
      { materialId: 'iron_plate', quantity: 2 },
      { materialId: 'basic_core', quantity: 1 },
    ],
    passiveStats: { defense: 18, maxHp: 40 },
    passiveDescription: '战斗开始时获得一层护盾（值40）',
  },
  {
    id: 'dragon_scale_armor',
    name: '龙鳞防护甲',
    description: '龙鳞贴合在甲面上，密度够了就不再是普通的防具了，对面的招式打上来能听到"当"的一声。',
    slot: 'armor',
    icon: '🐲',
    rarity: 'rare',
    recipe: [
      { materialId: 'dragon_scale', quantity: 2 },
      { materialId: 'rare_alloy', quantity: 1 },
    ],
    passiveStats: { defense: 40, maxHp: 80 },
    passiveDescription: '受到伤害时有20%概率减伤30%',
  },
  // ── 辅助槽 ──
  {
    id: 'mana_amplifier',
    name: '魂力放大器',
    description: '古法回路改造的魂力导体，自己的魂力走这里一圈出来，消耗少了，威力还大了。',
    slot: 'auxiliary',
    icon: '📡',
    rarity: 'advanced',
    recipe: [
      { materialId: 'ancient_circuit', quantity: 1 },
      { materialId: 'crystal_chip', quantity: 3 },
    ],
    passiveStats: { maxMana: 50, speed: 8 },
    passiveDescription: '所有技能魂力消耗降低15%',
  },
  {
    id: 'recovery_device',
    name: '生命维持器',
    description: '医用魂导器民用改良版，自动检测伤势，严重了会触发紧急修复，感觉像有人在缝伤口。',
    slot: 'auxiliary',
    icon: '💉',
    rarity: 'basic',
    recipe: [
      { materialId: 'crystal_chip', quantity: 2 },
      { materialId: 'basic_core', quantity: 1 },
    ],
    passiveStats: { maxHp: 50 },
    passiveDescription: '每回合回复最大HP的3%',
  },
  {
    id: 'divine_amplifier',
    name: '神晶增幅器',
    description: '神晶驱动的增幅回路，战斗里的每一个技能出去都感觉多了一成，不止一成。',
    slot: 'auxiliary',
    icon: '✨',
    rarity: 'masterwork',
    recipe: [
      { materialId: 'divine_crystal', quantity: 2 },
      { materialId: 'ancient_circuit', quantity: 2 },
    ],
    passiveStats: { attack: 20, maxMana: 80, critRate: 0.08 },
    passiveDescription: '所有主动技能伤害+20%',
  },
]

export const getMaterialById = (id: string): SoulDeviceMaterial | undefined =>
  MATERIALS.find(m => m.id === id)

export const getSoulDeviceById = (id: string): SoulDevice | undefined =>
  SOUL_DEVICES.find(d => d.id === id)
