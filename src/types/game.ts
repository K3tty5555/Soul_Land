// ===== 核心数据类型 =====

export type SoulSpiritType = 'beast' | 'tool'
export type SoulElement = 'attack' | 'defense' | 'control' | 'support' | 'agility' | 'fire'
export type RingColor = 'white' | 'yellow' | 'purple' | 'black' | 'red' | 'green_gold' | 'gold'
export type GamePhase = 'title' | 'run_start' | 'awakening' | 'explore' | 'battle' | 'levelup' | 'gameover' | 'zone_select'
export type BattlePhase = 'player' | 'enemy' | 'animating' | 'victory' | 'defeat'
export type StatusEffectType = 'burn' | 'freeze' | 'stun' | 'poison' | 'strengthen' | 'shield'

export interface StatusEffect {
  type: StatusEffectType
  duration: number
  value: number
  label: string
}

export interface SoulSkill {
  id: string
  name: string
  description: string
  manaCost: number
  damage?: number
  heal?: number
  effect?: StatusEffect
  isPassive?: boolean
  cooldown: number
  currentCooldown?: number
}

export interface SoulRing {
  id: string
  years: number
  color: RingColor
  skill: SoulSkill
  source: string
}

export interface SoulSpirit {
  id: string
  name: string
  type: SoulSpiritType
  element: SoulElement
  description: string
  lore: string
  innateSkill: SoulSkill
  baseStats: {
    attack: number
    defense: number
    speed: number
    manaRegen: number
  }
  icon: string // emoji icon
}

export interface Character {
  id: string
  name: string
  level: number
  soulPower: number       // 魂力等级 1-99
  rank: string            // 魂士/魂师/etc.
  maxHp: number
  currentHp: number
  maxMana: number
  currentMana: number
  attack: number
  defense: number
  speed: number
  soulSpirit: SoulSpirit
  soulRings: SoulRing[]
  skills: SoulSkill[]
  statusEffects: StatusEffect[]
  title?: string
  isPlayer?: boolean
  aiStyle?: EnemyAIStyle
  critRate?: number
  critMultiplier?: number
}

export interface BattleLog {
  id: number
  message: string
  type: 'damage' | 'heal' | 'skill' | 'effect' | 'system' | 'miss'
}

export interface BattleState {
  player: Character
  enemy: Character
  phase: BattlePhase
  turn: number
  logs: BattleLog[]
  playerSelectedSkill: SoulSkill | null
  rewards?: {
    exp: number
    soulRing?: SoulRing
  }
}

export interface GameState {
  phase: GamePhase
  player: Character | null
  currentFloor: number
  defeatedEnemies: number
  totalExp: number
  availableEnemies: EnemyTemplate[]
  activeQuests: ActiveQuest[]
  runStats: RunStats | null
  restUsedThisFloor: number
  isFirstRun: boolean
  gameOverVictory?: boolean
  villageVisited: boolean
  currentZoneId: ZoneId
  currentZoneFloor: number
  chapterProgress: ChapterProgress[]
  soulBones: SoulBoneEquipment
  soulDevices: SoulDeviceEquipment
  deviceMaterials: SoulDeviceMaterial[]
  companion: SoulSpiritCompanion | null
  factionRepChanges: Partial<FactionReputationMap>
  questCompletionNotify?: string  // 最近完成的任务标题，用于显示通知
  actionPoints: number            // 当前剩余行动点
  npcFavorability: Record<string, number>  // NPC好感度，key=npcId，value=0-100
}

export interface StoryChoice {
  label: string
  outcome: string
  effect?: (player: Character) => Character
}

export type EnemyAIStyle = 'aggressive' | 'tactical' | 'defensive' | 'balanced'

export interface EnemyTemplate {
  id: string
  name: string
  level: number
  soulPower: number
  rank: string
  maxHp: number
  maxMana: number
  attack: number
  defense: number
  speed: number
  soulSpirit: SoulSpirit
  soulRings: SoulRing[]
  skills: SoulSkill[]
  icon: string
  expReward: number
  ringDropChance: number
  aiStyle?: EnemyAIStyle
  zoneId?: ZoneId
  isElite?: boolean
  isBoss?: boolean
  soulBoneDrops?: string[]
  soulBoneDropChance?: number
  canContract?: boolean
  contractCompanionId?: string
  materialDrops?: string[]
  materialDropChance?: number
  factionBias?: FactionId
}

// ===== Roguelike Run System =====
export type RunModifierType = 'buff' | 'debuff' | 'curse'

export interface RunModifier {
  id: string
  name: string
  description: string
  type: RunModifierType
  icon: string
  effect: {
    attackMult?: number      // 攻击倍率, e.g. 1.2 = +20%
    defenseMult?: number
    speedMult?: number
    hpMult?: number
    manaMult?: number
    expMult?: number
    ringDropMult?: number
    enemyHpMult?: number     // 敌人HP倍率
    enemyAttackMult?: number
    startingSkill?: string   // 额外起始技能ID
  }
}

// ===== Quest System =====
export type QuestType = 'kill_enemies' | 'deal_damage' | 'use_skill' | 'survive_turns' | 'gain_ring' | 'reach_floor'

export interface QuestTemplate {
  id: string
  title: string
  description: string
  type: QuestType
  target: number
  rewardExp: number
  rewardDesc: string
  icon: string
  category?: 'main' | 'side'
}

export interface ActiveQuest {
  template: QuestTemplate
  progress: number
  completed: boolean
  claimed?: boolean
}

// ===== GameState Extensions =====
// (These will be added to GameState interface)
export interface RunStats {
  runId: string
  startTime: number
  floorsCleared: number
  enemiesKilled: number
  damageDealt: number
  turnsPlayed: number
  ringsCollected: number
  modifiers: RunModifier[]
  score: number
  zoneId?: ZoneId
  soulBonesCollected?: number
  companionContracts?: number
}

// ===== 区域系统 =====
export type ZoneId =
  | 'spirit_forest'
  | 'shrek_academy'
  | 'tang_sect'
  | 'star_forest'
  | 'sea_god_island'
  | 'god_realm_trial'

export interface ZoneUnlockCondition {
  type: 'default' | 'complete_zone' | 'soul_power' | 'score'
  requiredZoneId?: ZoneId
  requiredSoulPower?: number
  requiredScore?: number
  description: string
}

export interface Zone {
  id: ZoneId
  name: string
  subtitle: string
  description: string
  icon: string
  floorRange: [number, number]
  soulPowerRecommended: [number, number]
  unlockCondition: ZoneUnlockCondition
  specialMechanic?: string
  ambientColor: string
  bossId: string
}

export interface ZoneProgress {
  zoneId: ZoneId
  unlocked: boolean
  completed: boolean
  chaptersCompleted: string[]
  highestFloor: number
}

// ===== 剧情章节系统 =====
export type ChapterObjectiveType =
  | 'defeat_enemy'
  | 'complete_event'
  | 'reach_floor'
  | 'reach_soul_power'
  | 'collect_soulbone'
  | 'form_contract'

export interface ChapterObjective {
  id: string
  type: ChapterObjectiveType
  targetId?: string
  targetValue?: number
  description: string
}

export interface Chapter {
  id: string
  zoneId: ZoneId
  title: string
  description: string
  objectives: ChapterObjective[]
  completionStoryId?: string
  rewardDesc: string
  unlockNextZoneId?: ZoneId
}

export interface ChapterProgress {
  chapterId: string
  objectivesCompleted: string[]
  completed: boolean
}

// ===== 魂骨系统 =====
export type SoulBoneSlot = 'head' | 'torso' | 'left_arm' | 'right_arm' | 'left_leg' | 'right_leg'

export interface SoulBone {
  id: string
  name: string
  description: string
  slot: SoulBoneSlot
  sourceEnemyId: string
  sourceName: string
  rarity: 'uncommon' | 'rare' | 'epic' | 'legendary'
  icon: string
  passiveStats: {
    attack?: number
    defense?: number
    speed?: number
    maxHp?: number
    maxMana?: number
  }
  activeSkill?: SoulSkill
  setId?: string
}

export interface SoulBoneSet {
  id: string
  name: string
  description: string
  requiredBones: string[]
  setBonusStats: {
    attack?: number
    defense?: number
    speed?: number
    maxHp?: number
  }
  setBonusSkill?: SoulSkill
}

export type SoulBoneEquipment = Partial<Record<SoulBoneSlot, SoulBone>>

// ===== 魂灵系统 =====
export type SoulSpiritCompanionRarity = 'common' | 'rare' | 'legendary'

export interface SoulSpiritCompanion {
  id: string
  name: string
  description: string
  icon: string
  sourceEnemyId: string
  rarity: SoulSpiritCompanionRarity
  level: number
  maxLevel: number
  passiveEffect: {
    type: 'regen_hp' | 'regen_mana' | 'atk_buff' | 'def_buff' | 'counter_chance'
    value: number
    description: string
  }
  activeSkill?: {
    name: string
    description: string
    triggerInterval: number
    damage?: number
    heal?: number
    effect?: StatusEffect
  }
  upgradeRingRequired: number
}

// ===== 魂导器系统 =====
export type SoulDeviceSlot = 'weapon' | 'armor' | 'auxiliary'

export interface SoulDeviceMaterial {
  id: string
  name: string
  description: string
  icon: string
  rarity: 'basic' | 'advanced' | 'rare'
}

export interface SoulDevice {
  id: string
  name: string
  description: string
  slot: SoulDeviceSlot
  icon: string
  rarity: 'basic' | 'advanced' | 'rare' | 'masterwork'
  recipe: Array<{ materialId: string; quantity: number }>
  passiveStats: {
    attack?: number
    defense?: number
    speed?: number
    maxHp?: number
    maxMana?: number
    critRate?: number
  }
  activeSkill?: SoulSkill
  passiveDescription?: string
}

export type SoulDeviceEquipment = Partial<Record<SoulDeviceSlot, SoulDevice>>

// ===== 势力系统 =====
export type FactionId =
  | 'federation'
  | 'shrek_academy'
  | 'tang_sect'
  | 'holy_spirit_star'
  | 'sea_god_island'

export interface Faction {
  id: FactionId
  name: string
  description: string
  icon: string
  primaryZoneId: ZoneId
}

export type FactionReputationMap = Record<FactionId, number>

// ===== 星际体系 =====
export type ConstellationId =
  | 'blue_silver_emperor'
  | 'clear_sky_supreme'
  | 'shrek_seven'
  | 'sea_god_favor'
  | 'god_realm_inheritance'

export type ConstellationLevel = 1 | 2 | 3

export interface ConstellationBonus {
  constellationId: ConstellationId
  level: ConstellationLevel
  name: string
  description: string
  passiveBonus: {
    attackPct?: number
    defensePct?: number
    speedPct?: number
    hpPct?: number
    manaPct?: number
    expPct?: number
    ringDropPct?: number
    startingSkillId?: string
  }
  unlockCondition: {
    type: 'achievement' | 'win_zone' | 'soul_power' | 'faction_rep'
    description: string
    requirement: string | number
  }
}

export interface ConstellationProgress {
  constellationId: ConstellationId
  currentLevel: ConstellationLevel | 0
}
