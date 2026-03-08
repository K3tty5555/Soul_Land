import type { QuestTemplate } from '../types/game'

export const QUEST_TEMPLATES: QuestTemplate[] = [
  {
    id: 'kill_3', icon: '⚔️', type: 'kill_enemies',
    title: '猎魂初试', description: '击败3只魂兽',
    target: 3, rewardExp: 60, rewardDesc: '+60 经验',
  },
  {
    id: 'kill_5', icon: '🗡️', type: 'kill_enemies',
    title: '猎魂达人', description: '击败5只魂兽',
    target: 5, rewardExp: 120, rewardDesc: '+120 经验',
  },
  {
    id: 'damage_500', icon: '💥', type: 'deal_damage',
    title: '摧枯拉朽', description: '单次Run中造成500点总伤害',
    target: 500, rewardExp: 80, rewardDesc: '+80 经验',
  },
  {
    id: 'damage_1000', icon: '🔥', type: 'deal_damage',
    title: '战神之怒', description: '单次Run中造成1000点总伤害',
    target: 1000, rewardExp: 150, rewardDesc: '+150 经验',
  },
  {
    id: 'survive_20', icon: '⏱️', type: 'survive_turns',
    title: '以柔克刚', description: '单场战斗中存活20回合',
    target: 20, rewardExp: 100, rewardDesc: '+100 经验',
  },
  {
    id: 'use_skill_5', icon: '✨', type: 'use_skill',
    title: '熟能生巧', description: '使用技能5次（不含普攻）',
    target: 5, rewardExp: 70, rewardDesc: '+70 经验',
  },
  {
    id: 'gain_ring', icon: '💍', type: 'gain_ring',
    title: '初获魂环', description: '获得第一枚魂环',
    target: 1, rewardExp: 200, rewardDesc: '+200 经验',
  },
  {
    id: 'reach_floor_3', icon: '🗺️', type: 'reach_floor',
    title: '深入丛林', description: '到达第3层',
    target: 3, rewardExp: 150, rewardDesc: '+150 经验',
  },
  {
    id: 'reach_floor_5', icon: '🌋', type: 'reach_floor',
    title: '挑战极限', description: '到达第5层',
    target: 5, rewardExp: 300, rewardDesc: '+300 经验',
  },
  {
    id: 'no_rest_win', icon: '🏆', type: 'kill_enemies',
    title: '硬汉魂师', description: '不休息击败2只魂兽',
    target: 2, rewardExp: 180, rewardDesc: '+180 经验',
  },
]

export function getRandomQuests(count: number, excludeIds: string[] = []): import('../types/game').ActiveQuest[] {
  const available = QUEST_TEMPLATES.filter(t => !excludeIds.includes(t.id))
  const shuffled = [...available].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, shuffled.length)).map(t => ({ template: t, progress: 0, completed: false }))
}
