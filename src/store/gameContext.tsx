import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import type { GameState, GamePhase, Character, SoulSpirit, SoulSkill, RunModifier, RunStats, ActiveQuest, SoulBone, SoulBoneSlot, SoulDevice, SoulDeviceSlot, SoulSpiritCompanion, ZoneId, ChapterProgress, FactionReputationMap, ConstellationBonus } from '../types/game'
import { SOUL_SPIRITS } from '../data/soulSpirits'
import { getRandomQuests } from '../data/quests'
import { BALANCE } from '../config/gameBalance'
import { BONUS_SKILL_POOL } from '../utils/gameUtils'
import { getConstellationBonuses } from '../data/constellations'
import { loadConstellationProgress } from './persistentStorage'

const SAVE_VERSION = 3

// ── 排名计算 ──
export const getSoulRank = (sp: number): string => {
  if (sp < 10) return '普通人'
  if (sp < 20) return '魂士'
  if (sp < 30) return '魂师'
  if (sp < 40) return '大魂师'
  if (sp < 50) return '魂尊'
  if (sp < 60) return '魂王'
  if (sp < 70) return '魂帝'
  if (sp < 80) return '魂宗'
  if (sp < 90) return '魂圣'
  if (sp < 100) return '魂斗罗'
  if (sp === 100) return '封号斗罗'
  if (sp < 200) return '神境修炼'
  if (sp === 200) return '神境觉醒'
  if (sp < 300) return '神境斗罗'
  if (sp === 300) return '神圣'
  if (sp < 400) return '神斗罗'
  if (sp === 400) return '神王'
  if (sp < 500) return '半神'
  if (sp === 500) return '神'
  if (sp < 900) return '神之力'
  return '宇宙神位'
}

export const createPlayer = (name: string, spiritId: string, constellationBonuses: ConstellationBonus[] = []): Character => {
  const spirit = SOUL_SPIRITS.find(s => s.id === spiritId)!
  const baseSkill: SoulSkill = { ...spirit.innateSkill, currentCooldown: 0 }

  let attack = 60 + spirit.baseStats.attack
  let defense = 30 + spirit.baseStats.defense
  let speed = 50 + spirit.baseStats.speed
  let maxHp = 200 + spirit.baseStats.defense * 2
  let maxMana = 100 + spirit.baseStats.manaRegen * 5

  for (const bonus of constellationBonuses) {
    const pb = bonus.passiveBonus
    if (pb.attackPct) attack *= (1 + pb.attackPct)
    if (pb.defensePct) defense *= (1 + pb.defensePct)
    if (pb.speedPct) speed *= (1 + pb.speedPct)
    if (pb.hpPct) maxHp *= (1 + pb.hpPct)
    if (pb.manaPct) maxMana *= (1 + pb.manaPct)
  }

  return {
    id: 'player',
    name,
    level: 1,
    soulPower: 10,
    rank: '魂士',
    maxHp: Math.round(maxHp),
    currentHp: Math.round(maxHp),
    maxMana: Math.round(maxMana),
    currentMana: Math.round(maxMana),
    attack: Math.round(attack),
    defense: Math.round(defense),
    speed: Math.round(speed),
    soulSpirit: spirit,
    soulRings: [],
    skills: [baseSkill],
    statusEffects: [],
    isPlayer: true,
    critRate: 0,
    critMultiplier: 1.5,
  }
}

// ── Actions ──
type Action =
  | { type: 'START_GAME' }
  | { type: 'AWAKEN'; name: string; spiritId: string }
  | { type: 'SET_PHASE'; phase: GamePhase }
  | { type: 'UPDATE_PLAYER'; player: Character }
  | { type: 'NEXT_FLOOR' }
  | { type: 'GAME_OVER'; victory?: boolean }
  | { type: 'SELECT_RUN_MODIFIER'; modifier: RunModifier | null }
  | { type: 'START_RUN' }
  | { type: 'UPDATE_RUN_STATS'; stats: Partial<RunStats> }
  | { type: 'COMPLETE_QUEST'; questId: string }
  | { type: 'UPDATE_QUEST_PROGRESS'; questType: string; amount: number }
  | { type: 'REST_USED' }
  | { type: 'VISIT_VILLAGE' }
  | { type: 'RESET_GAME' }
  | { type: 'CHANGE_ZONE'; zoneId: ZoneId }
  | { type: 'EQUIP_SOUL_BONE'; bone: SoulBone }
  | { type: 'UNEQUIP_SOUL_BONE'; slot: SoulBoneSlot }
  | { type: 'EQUIP_SOUL_DEVICE'; device: SoulDevice }
  | { type: 'UNEQUIP_SOUL_DEVICE'; slot: SoulDeviceSlot }
  | { type: 'ADD_MATERIALS'; materials: Array<{ id: string; name: string; description: string; icon: string; rarity: 'basic' | 'advanced' | 'rare' }> }
  | { type: 'CONSUME_MATERIALS'; recipe: Array<{ materialId: string; quantity: number }> }
  | { type: 'SET_COMPANION'; companion: SoulSpiritCompanion | null }
  | { type: 'UPDATE_FACTION_REP'; factionId: keyof FactionReputationMap; delta: number }
  | { type: 'COMPLETE_CHAPTER_OBJECTIVE'; chapterId: string; objectiveId: string }
  | { type: 'CLAIM_QUEST_REWARD'; questId: string }
  | { type: 'CLEAR_QUEST_NOTIFY' }
  | { type: 'USE_ACTION_POINT' }
  | { type: 'GAIN_NPC_FAVOR'; npcId: string; amount: number }

const initialState: GameState = {
  phase: 'title',
  player: null,
  currentFloor: 1,
  defeatedEnemies: 0,
  totalExp: 0,
  availableEnemies: [],
  activeQuests: [],
  runStats: null,
  restUsedThisFloor: 0,
  isFirstRun: true,
  villageVisited: false,
  currentZoneId: 'spirit_forest',
  currentZoneFloor: 1,
  chapterProgress: [],
  soulBones: {},
  soulDevices: {},
  deviceMaterials: [],
  companion: null,
  factionRepChanges: {},
  actionPoints: BALANCE.ROGUELIKE.ACTION_POINTS_PER_FLOOR,
  npcFavorability: {},
}

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME':
      return { ...state, phase: 'run_start' }
    case 'SELECT_RUN_MODIFIER':
      return {
        ...state,
        phase: 'awakening',
        runStats: {
          runId: Date.now().toString(),
          startTime: Date.now(),
          floorsCleared: 0,
          enemiesKilled: 0,
          damageDealt: 0,
          turnsPlayed: 0,
          ringsCollected: 0,
          modifiers: action.modifier ? [action.modifier] : [],
          score: 0,
        },
      }
    case 'AWAKEN': {
      const constellationBonuses = getConstellationBonuses(loadConstellationProgress())
      const player = createPlayer(action.name, action.spiritId, constellationBonuses)
      const modifier = state.runStats?.modifiers[0]
      if (modifier) {
        if (modifier.effect.attackMult) player.attack = Math.round(player.attack * modifier.effect.attackMult)
        if (modifier.effect.defenseMult) player.defense = Math.round(player.defense * modifier.effect.defenseMult)
        if (modifier.effect.speedMult) player.speed = Math.round(player.speed * modifier.effect.speedMult)
        if (modifier.effect.hpMult) { player.maxHp = Math.round(player.maxHp * modifier.effect.hpMult); player.currentHp = player.maxHp }
        if (modifier.effect.manaMult) { player.maxMana = Math.round(player.maxMana * modifier.effect.manaMult); player.currentMana = player.maxMana }
        if (modifier.effect.startingSkill) {
          const bonusSkill = BONUS_SKILL_POOL[modifier.effect.startingSkill]
          if (bonusSkill) player.skills = [...player.skills, { ...bonusSkill, currentCooldown: 0 }]
        }
      }
      return {
        ...state,
        phase: 'explore',
        player,
        activeQuests: getRandomQuests(BALANCE.QUEST.MAX_ACTIVE_QUESTS),
      }
    }
    case 'SET_PHASE':
      return { ...state, phase: action.phase }
    case 'UPDATE_PLAYER':
      return { ...state, player: action.player }
    case 'NEXT_FLOOR': {
      // Replace completed quests with fresh ones on floor advance
      let newActiveQuests = state.activeQuests
      if (BALANCE.QUEST.REFRESH_ON_NEW_FLOOR) {
        const completedCount = state.activeQuests.filter(q => q.completed).length
        if (completedCount > 0) {
          const ongoing = state.activeQuests.filter(q => !q.completed)
          const excludeIds = ongoing.map(q => q.template.id)
          newActiveQuests = [...ongoing, ...getRandomQuests(completedCount, excludeIds)]
        }
      }
      return {
        ...state,
        currentFloor: state.currentFloor + 1,
        currentZoneFloor: state.currentZoneFloor + 1,
        defeatedEnemies: state.defeatedEnemies + 1,
        restUsedThisFloor: 0,
        actionPoints: BALANCE.ROGUELIKE.ACTION_POINTS_PER_FLOOR,
        activeQuests: newActiveQuests,
        runStats: state.runStats ? {
          ...state.runStats,
          floorsCleared: state.runStats.floorsCleared + 1,
          enemiesKilled: state.runStats.enemiesKilled + 1,
          score: state.runStats.score + 100 + state.currentFloor * 50,
        } : null,
      }
    }
    case 'REST_USED':
      return { ...state, restUsedThisFloor: state.restUsedThisFloor + 1 }
    case 'VISIT_VILLAGE':
      return { ...state, villageVisited: true }
    case 'START_RUN':
      return { ...state }
    case 'UPDATE_RUN_STATS':
      return {
        ...state,
        runStats: state.runStats ? { ...state.runStats, ...action.stats } : null,
      }
    case 'COMPLETE_QUEST':
      return {
        ...state,
        activeQuests: state.activeQuests.map(q =>
          q.template.id === action.questId ? { ...q, completed: true } : q
        ),
      }
    case 'UPDATE_QUEST_PROGRESS': {
      let rewardSoulPower = 0
      let questCompletionNotify: string | undefined
      const newActiveQuests = state.activeQuests.map(q => {
        if (q.completed || q.template.type !== action.questType) return q
        const newProgress = q.progress + action.amount
        const justCompleted = newProgress >= q.template.target
        if (justCompleted) {
          rewardSoulPower += Math.floor(q.template.rewardExp / BALANCE.PROGRESSION.EXP_PER_SOUL_POWER)
          if (!questCompletionNotify) questCompletionNotify = q.template.title
        }
        return { ...q, progress: newProgress, completed: justCompleted, claimed: justCompleted ? false : q.claimed }
      })
      if (!state.player || rewardSoulPower === 0) return { ...state, activeQuests: newActiveQuests, questCompletionNotify: questCompletionNotify ?? state.questCompletionNotify }
      const newSoulPower = Math.min(BALANCE.PROGRESSION.SOUL_POWER_CAP, state.player.soulPower + rewardSoulPower)
      return {
        ...state,
        activeQuests: newActiveQuests,
        player: { ...state.player, soulPower: newSoulPower },
        questCompletionNotify: questCompletionNotify ?? state.questCompletionNotify,
      }
    }
    case 'GAME_OVER': {
      if (state.runStats && state.runStats.score > 0) {
        try {
          const raw = localStorage.getItem('soulland_highscores')
          const scores: number[] = raw ? JSON.parse(raw) : []
          scores.push(state.runStats.score)
          scores.sort((a, b) => b - a)
          localStorage.setItem('soulland_highscores', JSON.stringify([...new Set(scores)].slice(0, 10)))
        } catch {}
      }
      return { ...initialState, phase: 'gameover', runStats: state.runStats, isFirstRun: false, gameOverVictory: action.victory ?? false }
    }
    case 'RESET_GAME': {
      try { localStorage.removeItem('soulland_save') } catch {}
      return { ...initialState, isFirstRun: false }
    }
    case 'CHANGE_ZONE':
      return {
        ...state,
        currentZoneId: action.zoneId,
        currentZoneFloor: 1,
        currentFloor: 1,
        restUsedThisFloor: 0,
        actionPoints: BALANCE.ROGUELIKE.ACTION_POINTS_PER_FLOOR,
        villageVisited: false,
      }
    case 'EQUIP_SOUL_BONE':
      return {
        ...state,
        soulBones: { ...state.soulBones, [action.bone.slot]: action.bone },
      }
    case 'UNEQUIP_SOUL_BONE': {
      const { [action.slot]: _removedBone, ...restBones } = state.soulBones
      return { ...state, soulBones: restBones }
    }
    case 'EQUIP_SOUL_DEVICE':
      return {
        ...state,
        soulDevices: { ...state.soulDevices, [action.device.slot]: action.device },
      }
    case 'UNEQUIP_SOUL_DEVICE': {
      const { [action.slot]: _removedDevice, ...restDevices } = state.soulDevices
      return { ...state, soulDevices: restDevices }
    }
    case 'ADD_MATERIALS': {
      const existing = [...state.deviceMaterials]
      for (const mat of action.materials) {
        if (!existing.find(m => m.id === mat.id)) {
          existing.push(mat)
        }
      }
      return { ...state, deviceMaterials: existing }
    }
    case 'CONSUME_MATERIALS': {
      const remaining = [...state.deviceMaterials]
      for (const req of action.recipe) {
        const idx = remaining.findIndex(m => m.id === req.materialId)
        if (idx !== -1) remaining.splice(idx, 1)
      }
      return { ...state, deviceMaterials: remaining }
    }
    case 'SET_COMPANION':
      return { ...state, companion: action.companion }
    case 'UPDATE_FACTION_REP': {
      const current = state.factionRepChanges[action.factionId] ?? 0
      return {
        ...state,
        factionRepChanges: {
          ...state.factionRepChanges,
          [action.factionId]: Math.max(-100, Math.min(100, current + action.delta)),
        },
      }
    }
    case 'COMPLETE_CHAPTER_OBJECTIVE': {
      const existing = state.chapterProgress.find(cp => cp.chapterId === action.chapterId)
      if (existing) {
        const newProgress = state.chapterProgress.map(cp =>
          cp.chapterId === action.chapterId
            ? {
                ...cp,
                objectivesCompleted: cp.objectivesCompleted.includes(action.objectiveId)
                  ? cp.objectivesCompleted
                  : [...cp.objectivesCompleted, action.objectiveId],
              }
            : cp
        )
        return { ...state, chapterProgress: newProgress }
      }
      return {
        ...state,
        chapterProgress: [
          ...state.chapterProgress,
          { chapterId: action.chapterId, objectivesCompleted: [action.objectiveId], completed: false },
        ],
      }
    }
    case 'CLAIM_QUEST_REWARD':
      return {
        ...state,
        activeQuests: state.activeQuests.map(q =>
          q.template.id === action.questId ? { ...q, claimed: true } : q
        ),
      }
    case 'CLEAR_QUEST_NOTIFY':
      return { ...state, questCompletionNotify: undefined }
    case 'USE_ACTION_POINT':
      return { ...state, actionPoints: Math.max(0, state.actionPoints - 1) }
    case 'GAIN_NPC_FAVOR':
      return {
        ...state,
        npcFavorability: {
          ...state.npcFavorability,
          [action.npcId]: Math.min(100, (state.npcFavorability[action.npcId] ?? 0) + action.amount),
        },
      }
    default:
      return state
  }
}

// ── Context ──
interface GameContextValue {
  state: GameState
  dispatch: React.Dispatch<Action>
}

const GameContext = createContext<GameContextValue | null>(null)

function loadSave(): GameState {
  try {
    const raw = localStorage.getItem('soulland_save')
    if (!raw) return initialState
    const parsed = JSON.parse(raw)
    if (!parsed || parsed._version !== SAVE_VERSION) {
      localStorage.removeItem('soulland_save')
      return initialState
    }
    return {
      ...initialState,
      ...parsed,
      currentZoneId: parsed.currentZoneId ?? 'spirit_forest',
      currentZoneFloor: parsed.currentZoneFloor ?? 1,
      chapterProgress: parsed.chapterProgress ?? [],
      soulBones: parsed.soulBones ?? {},
      soulDevices: parsed.soulDevices ?? {},
      deviceMaterials: parsed.deviceMaterials ?? [],
      companion: parsed.companion ?? null,
      factionRepChanges: parsed.factionRepChanges ?? {},
      questCompletionNotify: undefined,
      actionPoints: parsed.actionPoints ?? BALANCE.ROGUELIKE.ACTION_POINTS_PER_FLOOR,
      npcFavorability: parsed.npcFavorability ?? {},
    } as GameState
  } catch {
    return initialState
  }
}

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadSave)

  useEffect(() => {
    // Don't save mid-battle state
    if (state.phase === 'battle') return
    const timer = setTimeout(() => {
      localStorage.setItem('soulland_save', JSON.stringify({ ...state, _version: SAVE_VERSION }))
    }, 500)
    return () => clearTimeout(timer)
  }, [state])

  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>
}

export const useGame = () => {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}

export { SOUL_SPIRITS }
