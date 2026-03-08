import type { ConstellationBonus, ConstellationProgress } from '../types/game'

export const CONSTELLATIONS: ConstellationBonus[] = [
  // 蓝银皇星座
  {
    constellationId: 'blue_silver_emperor',
    level: 1,
    name: '蓝银皇·初醒',
    description: '蓝银草进化的初步感应，攻击和魂力同步提升。',
    passiveBonus: { attackPct: 0.05, expPct: 0.10 },
    unlockCondition: { type: 'win_zone', description: '首次通关魂兽森林', requirement: 'spirit_forest' },
  },
  {
    constellationId: 'blue_silver_emperor',
    level: 2,
    name: '蓝银皇·成长',
    description: '皇者气息初现，控制能力强化，魂环掉落也多了。',
    passiveBonus: { attackPct: 0.10, expPct: 0.15, ringDropPct: 0.10 },
    unlockCondition: { type: 'win_zone', description: '通关史莱克学院', requirement: 'shrek_academy' },
  },
  {
    constellationId: 'blue_silver_emperor',
    level: 3,
    name: '蓝银皇·极境',
    description: '皇者血脉觉醒，攻击、经验、魂环全面提升。',
    passiveBonus: { attackPct: 0.18, expPct: 0.25, ringDropPct: 0.20 },
    unlockCondition: { type: 'soul_power', description: '魂力达到500', requirement: 500 },
  },
  // 昊天至尊星座
  {
    constellationId: 'clear_sky_supreme',
    level: 1,
    name: '昊天至尊·初握',
    description: '昊天锤的力量初步激发，防御和生命提升。',
    passiveBonus: { defensePct: 0.08, hpPct: 0.10 },
    unlockCondition: { type: 'win_zone', description: '首次通关魂兽森林', requirement: 'spirit_forest' },
  },
  {
    constellationId: 'clear_sky_supreme',
    level: 2,
    name: '昊天至尊·破晓',
    description: '力量到了一定程度就不只是伤害了，防御和速度都有了质变。',
    passiveBonus: { defensePct: 0.15, hpPct: 0.15, speedPct: 0.05 },
    unlockCondition: { type: 'win_zone', description: '通关唐门基地', requirement: 'tang_sect' },
  },
  {
    constellationId: 'clear_sky_supreme',
    level: 3,
    name: '昊天至尊·极致',
    description: '昊天至极，防御触及上限，生命厚实如山。',
    passiveBonus: { defensePct: 0.25, hpPct: 0.25, speedPct: 0.08 },
    unlockCondition: { type: 'soul_power', description: '魂力达到600', requirement: 600 },
  },
  // 史莱克七怪星座
  {
    constellationId: 'shrek_seven',
    level: 1,
    name: '史莱克七怪·聚首',
    description: '七人并行的气场，全属性小幅提升。',
    passiveBonus: { attackPct: 0.04, defensePct: 0.04, speedPct: 0.04, hpPct: 0.04 },
    unlockCondition: { type: 'win_zone', description: '通关史莱克学院', requirement: 'shrek_academy' },
  },
  {
    constellationId: 'shrek_seven',
    level: 2,
    name: '史莱克七怪·协同',
    description: '七怪协同作战的默契，经验和魂环获取全面提升。',
    passiveBonus: { attackPct: 0.08, defensePct: 0.08, expPct: 0.15, ringDropPct: 0.15 },
    unlockCondition: { type: 'win_zone', description: '通关星斗大森林', requirement: 'star_forest' },
  },
  {
    constellationId: 'shrek_seven',
    level: 3,
    name: '史莱克七怪·传承',
    description: '七怪精神传承，全属性大幅提升，附加额外起始技能。',
    passiveBonus: { attackPct: 0.12, defensePct: 0.12, speedPct: 0.10, hpPct: 0.12, startingSkillId: 'teamwork_aura' },
    unlockCondition: { type: 'soul_power', description: '魂力达到700', requirement: 700 },
  },
  // 海神眷顾星座
  {
    constellationId: 'sea_god_favor',
    level: 1,
    name: '海神眷顾·初沐',
    description: '海神留下的一丝眷顾，防御和魂力恢复提升。',
    passiveBonus: { defensePct: 0.06, manaPct: 0.15 },
    unlockCondition: { type: 'win_zone', description: '通关海神岛', requirement: 'sea_god_island' },
  },
  {
    constellationId: 'sea_god_favor',
    level: 2,
    name: '海神眷顾·潮涌',
    description: '海神之力涌入，防御和生命大幅提升。',
    passiveBonus: { defensePct: 0.12, manaPct: 0.25, hpPct: 0.10 },
    unlockCondition: { type: 'faction_rep', description: '海神岛好感度达到70', requirement: 70 },
  },
  {
    constellationId: 'sea_god_favor',
    level: 3,
    name: '海神眷顾·海主',
    description: '海神认可，全面属性提升，魂力充沛如海。',
    passiveBonus: { defensePct: 0.20, manaPct: 0.40, hpPct: 0.20, speedPct: 0.08 },
    unlockCondition: { type: 'soul_power', description: '魂力达到800', requirement: 800 },
  },
  // 神界传承星座
  {
    constellationId: 'god_realm_inheritance',
    level: 1,
    name: '神界传承·接触',
    description: '第一次触碰神界的力量，全属性获得神力加持。',
    passiveBonus: { attackPct: 0.08, defensePct: 0.08, speedPct: 0.08, hpPct: 0.08 },
    unlockCondition: { type: 'win_zone', description: '通关神界试炼第一层', requirement: 'god_realm_trial' },
  },
  {
    constellationId: 'god_realm_inheritance',
    level: 2,
    name: '神界传承·融合',
    description: '神力开始与自身融合，属性突破凡人界限。',
    passiveBonus: { attackPct: 0.18, defensePct: 0.18, speedPct: 0.15, hpPct: 0.18, expPct: 0.20 },
    unlockCondition: { type: 'soul_power', description: '魂力达到900', requirement: 900 },
  },
  {
    constellationId: 'god_realm_inheritance',
    level: 3,
    name: '神界传承·神裔',
    description: '神界传承完整接收，达到凡人所能触及的极限。',
    passiveBonus: { attackPct: 0.30, defensePct: 0.30, speedPct: 0.25, hpPct: 0.30, expPct: 0.35, ringDropPct: 0.30 },
    unlockCondition: { type: 'soul_power', description: '魂力达到999', requirement: 999 },
  },
]

export function getConstellationBonuses(progress: ConstellationProgress[]): ConstellationBonus[] {
  return progress
    .filter(p => p.currentLevel > 0)
    .flatMap(p => {
      const bonuses: ConstellationBonus[] = []
      for (let level = 1; level <= p.currentLevel; level++) {
        const bonus = CONSTELLATIONS.find(
          c => c.constellationId === p.constellationId && c.level === level
        )
        if (bonus) bonuses.push(bonus)
      }
      return bonuses
    })
}
