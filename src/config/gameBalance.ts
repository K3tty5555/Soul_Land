// 所有游戏平衡数值的单一来源
export const BALANCE = {
  BATTLE: {
    DEFENSE_MULTIPLIER: 0.45,      // 防御有效减免比例
    MISS_COEFFICIENT: 0.003,       // 速度差→命中率系数
    MAX_MISS_CHANCE: 0.40,         // 最大闪避率上限
    ENEMY_TURN_DELAY_MS: 1200,     // 敌方回合延迟
    BATTLE_LOG_MAX: 30,
  },
  PROGRESSION: {
    SOUL_POWER_CAP: 999,
    EXP_PER_SOUL_POWER: 50,        // 每提升1点魂力需要的经验
    ATTACK_PER_LEVEL: 3,
    DEFENSE_PER_LEVEL: 2,
    SPEED_PER_LEVEL: 1,
    MAX_HP_PER_TIER: 20,           // 每10级增加HP
    MAX_MANA_PER_TIER: 10,
    VICTORY_HEAL_PERCENT: 0.30,
    VICTORY_MANA_PERCENT: 0.50,
    DEFEAT_HP_PERCENT: 0.10,
    DEFEAT_MANA_PERCENT: 0.30,
  },
  ROGUELIKE: {
    MAX_RUN_MODIFIERS: 3,
    CURSE_INTERVAL_FLOORS: 3,      // 每N层添加一个诅咒
    REST_PER_FLOOR: 1,             // 每层最多休息次数
    SCORE_KILL: 100,
    SCORE_FLOOR: 50,
    SCORE_SURVIVE_TURN: 5,
    ACTION_POINTS_PER_FLOOR: 3,   // 每层行动点上限（战斗不消耗，休息/探索/村庄各消耗1点）
  },
  QUEST: {
    MAX_ACTIVE_QUESTS: 3,
    REFRESH_ON_NEW_FLOOR: true,
  },
  ZONE: {
    SOFT_CAPS: {
      spirit_forest: 60,
      shrek_academy: 120,
      tang_sect: 200,
      star_forest: 350,
      sea_god_island: 500,
      god_realm_trial: 999,
    } as Record<string, number>,
    EXP_DECAY_PER_10: 0.20,
    MIN_EXP_EFFICIENCY: 0.10,
  },
  SOUL_BONE: {
    BASE_DROP_CHANCE: 0.12,
    ELITE_DROP_CHANCE: 0.30,
    BOSS_DROP_CHANCE: 1.0,
  },
  COMPANION: {
    BASE_CONTRACT_CHANCE: 0.20,
    STAR_FOREST_BONUS: 0.30,
    MAX_LEVEL: 5,
    UPGRADE_RINGS_BASE: 3,
  },
  SOUL_DEVICE: {
    MAX_EQUIPPED: 3,
  },
  FACTION: {
    REP_MIN: -100,
    REP_MAX: 100,
    REWARD_THRESHOLD_FRIENDLY: 30,
    REWARD_THRESHOLD_HONORED: 70,
  },
  CONSTELLATION: {
    MAX_LEVEL: 3,
  },
  RING_ABSORPTION: {
    // 各魂力段安全吸收年限上限（超出有警告）
    MAX_SAFE_YEARS: [
      { minSP: 1,   maxSP: 10,  maxYears: 300 },
      { minSP: 11,  maxSP: 20,  maxYears: 1000 },
      { minSP: 21,  maxSP: 30,  maxYears: 3000 },
      { minSP: 31,  maxSP: 40,  maxYears: 6000 },
      { minSP: 41,  maxSP: 50,  maxYears: 10000 },
      { minSP: 51,  maxSP: 60,  maxYears: 30000 },
      { minSP: 61,  maxSP: 70,  maxYears: 60000 },
      { minSP: 71,  maxSP: 80,  maxYears: 100000 },
      { minSP: 81,  maxSP: 90,  maxYears: 300000 },
      { minSP: 91,  maxSP: 100, maxYears: 1000000 },
      { minSP: 101, maxSP: 999, maxYears: 99999999 },
    ],
  },
} as const

export function getMaxSafeRingYears(soulPower: number): number {
  const entry = BALANCE.RING_ABSORPTION.MAX_SAFE_YEARS.find(
    e => soulPower >= e.minSP && soulPower <= e.maxSP
  )
  return entry?.maxYears ?? 100
}
