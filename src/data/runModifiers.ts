import type { RunModifier } from '../types/game'

export const RUN_MODIFIERS: RunModifier[] = [
  // ── Buffs ──
  {
    id: 'iron_body', name: '铁甲护身', icon: '🛡️', type: 'buff',
    description: '武魂之力强化肉体，防御提升30%',
    effect: { defenseMult: 1.3 },
  },
  {
    id: 'berserk', name: '狂战士之怒', icon: '⚔️', type: 'buff',
    description: '放弃防御，攻击提升40%，但防御降低20%',
    effect: { attackMult: 1.4, defenseMult: 0.8 },
  },
  {
    id: 'swift_wind', name: '疾风步', icon: '💨', type: 'buff',
    description: '脚踏疾风，速度提升35%',
    effect: { speedMult: 1.35 },
  },
  {
    id: 'vast_sea', name: '沧海魂力', icon: '🌊', type: 'buff',
    description: '魂力储备提升50%，魂力值上限增加',
    effect: { manaMult: 1.5 },
  },
  {
    id: 'undying', name: '不死之躯', icon: '❤️', type: 'buff',
    description: '生命力异常旺盛，HP上限提升40%',
    effect: { hpMult: 1.4 },
  },
  {
    id: 'ring_blessing', name: '魂环感召', icon: '💍', type: 'buff',
    description: '与天地感应，魂环掉落率提升50%',
    effect: { ringDropMult: 1.5 },
  },
  {
    id: 'double_exp', name: '悟性天才', icon: '✨', type: 'buff',
    description: '学习能力超凡，经验获取提升30%',
    effect: { expMult: 1.3 },
  },
  // ── Debuffs（玩家主动选择，换取更好奖励）──
  {
    id: 'glass_cannon', name: '琉璃躯', icon: '💎', type: 'debuff',
    description: '攻击大幅提升60%，但HP上限降低30%',
    effect: { attackMult: 1.6, hpMult: 0.7 },
  },
  {
    id: 'ancient_curse', name: '远古诅咒', icon: '💀', type: 'curse',
    description: '所有敌人HP提升30%，但经验获取增加20%',
    effect: { enemyHpMult: 1.3, expMult: 1.2 },
  },
  {
    id: 'blood_price', name: '以血换力', icon: '🩸', type: 'curse',
    description: '攻击提升50%，但HP上限削减25%，用生命换战力',
    effect: { attackMult: 1.5, hpMult: 0.75 },
  },
  {
    id: 'frail', name: '体弱多病', icon: '🤒', type: 'debuff',
    description: '身体虚弱，HP上限和防御各降低20%',
    effect: { hpMult: 0.8, defenseMult: 0.8 },
  },
  {
    id: 'battle_legacy', name: '战灵传承', icon: '⚡', type: 'buff',
    description: '获得前辈斗师的战斗本能，初始额外掌握一个控制技能',
    effect: { startingSkill: 'battle_instinct' },
  },
  {
    id: 'iron_will', name: '铁意修炼', icon: '🪨', type: 'buff',
    description: '以坚铁之志淬炼肉身，初始额外掌握护盾技能',
    effect: { startingSkill: 'iron_skin' },
  },
]

export function getRandomModifiers(count: number, excludeIds: string[] = []): RunModifier[] {
  const available = RUN_MODIFIERS.filter(m => !excludeIds.includes(m.id))
  const shuffled = [...available].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, available.length))
}
