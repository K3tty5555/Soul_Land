import { useState, useRef, useEffect } from 'react'
import { useGame, getSoulRank } from '../store/gameContext'
import type { Character, SoulRing, ZoneId } from '../types/game'
import { RING_COLOR_MAP, RING_COLOR_CN, getRingStatBonus } from '../utils/gameUtils'
import BattleScreen from './BattleScreen'
import BattleRewardsScreen from './BattleRewardsScreen'
import RingAbsorptionModal from './RingAbsorptionModal'
import { ENEMIES } from '../data/enemies'
import { SHREK_ENEMIES } from '../data/enemies_shrek'
import { TANG_ENEMIES } from '../data/enemies_tang'
import { STAR_ENEMIES } from '../data/enemies_star'
import { SEA_ENEMIES } from '../data/enemies_sea'
import { GOD_ENEMIES } from '../data/enemies_god'
import { BALANCE } from '../config/gameBalance'
import QuestPanel from './QuestPanel'
import TutorialOverlay from './TutorialOverlay'
import STORY_EVENTS, { getZoneStoryById } from '../data/storyEvents'
import type { StoryEvent } from '../data/storyEvents'
import { getRandomEvent, type RandomEvent } from '../data/randomEvents'
import { drawBlessings, type Blessing } from '../data/blessings'
import { ZONES, getZoneById } from '../data/zones'
import { MATERIALS } from '../data/soulDevices'
import { getFixedNpc, getPathNpc, type NpcTemplate } from '../data/npcs'
// @ts-expect-error - components added in Wave 3A
import ZoneSelectScreen from './ZoneSelectScreen'
// @ts-expect-error - components added in Wave 3A
import SoulBonePanel from './SoulBonePanel'
// @ts-expect-error - components added in Wave 3A
import CompanionPanel from './CompanionPanel'
// @ts-expect-error - components added in Wave 3A
import SoulDeviceWorkshop from './SoulDeviceWorkshop'
// @ts-expect-error - components added in Wave 3A
import FactionPanel from './FactionPanel'

const ALL_ENEMIES = [...ENEMIES, ...SHREK_ENEMIES, ...TANG_ENEMIES, ...STAR_ENEMIES, ...SEA_ENEMIES, ...GOD_ENEMIES]

function CharacterPanel({ player }: { player: Character }) {
  return (
    <div className="char-panel">
      <div className="char-header">
        <div className="char-spirit-icon">{player.soulSpirit.icon}</div>
        <div>
          <div className="char-name">{player.name}</div>
          <div className="char-rank">{player.rank} · 魂力 {player.soulPower}</div>
        </div>
      </div>
      <div className="char-stats">
        <div className="stat-row"><span>❤️ 生命</span><span>{player.currentHp} / {player.maxHp}</span></div>
        <div className="stat-row"><span>💧 魂力值</span><span>{player.currentMana} / {player.maxMana}</span></div>
        <div className="stat-row"><span>⚔️ 攻击</span><span>{player.attack}</span></div>
        <div className="stat-row"><span>🛡️ 防御</span><span>{player.defense}</span></div>
        <div className="stat-row"><span>💨 速度</span><span>{player.speed}</span></div>
      </div>
      <div className="char-rings-section">
        <div className="section-label">魂环</div>
        {player.soulRings.length === 0 ? (
          <p className="empty-hint">尚未获得魂环</p>
        ) : (
          <div className="ring-list">
            {player.soulRings.map((ring: SoulRing) => (
              <div key={ring.id} className="ring-item">
                <div
                  className="ring-dot"
                  style={{
                    background: RING_COLOR_MAP[ring.color],
                    boxShadow: `0 0 10px ${RING_COLOR_MAP[ring.color]}`,
                  }}
                />
                <div>
                  <div className="ring-name">{ring.years}年 · {ring.skill.name}</div>
                  <div className="ring-source">来自：{ring.source}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="char-skills-section">
        <div className="section-label">技能</div>
        <div className="skill-list">
          {player.skills.map(skill => (
            <div key={skill.id} className="skill-item">
              <div className="skill-item-name">{skill.name}</div>
              <div className="skill-item-desc">{skill.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// 路径节点类型定义
// ─────────────────────────────────────────
type NodeType = 'battle' | 'elite' | 'event' | 'rest' | 'shop' | 'npc'

interface PathNode {
  type: NodeType
  label: string
  icon: string
  desc: string
  riskLabel?: string
}

const NODE_DEFINITIONS: Record<NodeType, Omit<PathNode, 'type'>> = {
  battle: { icon: '⚔️', label: '魂兽巢穴', desc: '遭遇一只魂兽，击败可获得经验和魂环。' },
  elite: { icon: '💀', label: '强敌现身', desc: '实力更强的魂兽，危险更高，但奖励也丰厚得多。', riskLabel: '高风险' },
  event: { icon: '❓', label: '奇遇', desc: '遇到一件说不准好坏的事，选择不同，结果各异。' },
  rest: { icon: '🏕️', label: '营地', desc: '找到一处避风的地方，好好歇一觉，恢复状态。' },
  shop: { icon: '🏘️', label: '圣魂村', desc: '村里的人见过不少修炼之人，愿意传授一门学问。' },
  npc: { icon: '💬', label: '奇人相遇', desc: '遇到了一个有意思的人，也许能帮上忙。' },
}

// 权重池：battle 60, event 15, rest 10, elite 10, shop 5, npc 10
const NODE_WEIGHT_POOL: NodeType[] = [
  ...Array<NodeType>(60).fill('battle'),
  ...Array<NodeType>(15).fill('event'),
  ...Array<NodeType>(10).fill('rest'),
  ...Array<NodeType>(10).fill('elite'),
  ...Array<NodeType>(5).fill('shop'),
  ...Array<NodeType>(10).fill('npc'),
]

function drawPathNodes(count = 3, canVisitShop: boolean): PathNode[] {
  const pool = canVisitShop ? NODE_WEIGHT_POOL : NODE_WEIGHT_POOL.filter(n => n !== 'shop')
  const picked: NodeType[] = []
  const pickedTypes = new Set<NodeType>()
  for (let attempt = 0; attempt < 300 && picked.length < count; attempt++) {
    const candidate = pool[Math.floor(Math.random() * pool.length)]
    if (!pickedTypes.has(candidate)) {
      picked.push(candidate)
      pickedTypes.add(candidate)
    }
  }
  return picked.map(type => ({ type, ...NODE_DEFINITIONS[type] }))
}

// 天赐稀有度显示
const RARITY_COLOR: Record<string, string> = {
  common: '#9ca3af',
  rare: '#60a5fa',
  epic: '#c084fc',
}
const RARITY_LABEL: Record<string, string> = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
}

type ExploreView = 'map' | 'battle' | 'char' | 'village' | 'story' | 'blessing_choice' | 'path_choice' | 'event' | 'zone_select' | 'soul_bone' | 'companion' | 'workshop' | 'faction' | 'battle_rewards' | 'ring_absorption' | 'npc_encounter'

export default function ExploreScreen() {
  const { state, dispatch } = useGame()
  const [view, setView] = useState<ExploreView>('map')
  const [expNotify, setExpNotify] = useState<string | null>(null)
  const expNotifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [showTutorial, setShowTutorial] = useState(() => !localStorage.getItem('soulland_tutorial_done') && (state.isFirstRun ?? true))
  const [currentStoryEvent, setCurrentStoryEvent] = useState<StoryEvent | null>(null)
  const triggeredFloorsRef = useRef<Set<number>>(new Set())

  // 天赐选择状态
  const [pendingBlessings, setPendingBlessings] = useState<Blessing[]>([])
  const [blessingOutcome, setBlessingOutcome] = useState<string | null>(null)
  // 路径节点状态
  const [pathNodes, setPathNodes] = useState<PathNode[]>([])
  // 随机事件状态
  const [currentEvent, setCurrentEvent] = useState<RandomEvent | null>(null)
  const [eventOutcome, setEventOutcome] = useState<string | null>(null)
  // NPC 遭遇状态
  const [currentNpc, setCurrentNpc] = useState<NpcTemplate | null>(null)
  const [npcOutcome, setNpcOutcome] = useState<string | null>(null)
  // 暂存战斗胜利参数（等天赐选完后提交）
  const pendingVictoryRef = useRef<{ exp: number; enemyId?: string; damageDealt: number; turns: number; skillsUsed: number } | null>(null)

  // Battle rewards state
  const [battleRewardsData, setBattleRewardsData] = useState<{
    enemyName: string
    isBoss: boolean
    expGained: number
    spBefore: number
    spAfter: number
    rankBefore: string
    rankAfter: string
    attackBefore: number
    attackAfter: number
    defenseBefore: number
    defenseAfter: number
    speedBefore: number
    speedAfter: number
    maxHpBefore: number
    maxHpAfter: number
    materialsGained: string[]
    ringAvailable: SoulRing | null
    canAbsorb: boolean
  } | null>(null)

  // Ring absorption state
  const [absorptionRings, setAbsorptionRings] = useState<SoulRing[]>([])
  const [absorptionEnemyName, setAbsorptionEnemyName] = useState('')

  // Zone completion state
  const [pendingZoneStoryId, setPendingZoneStoryId] = useState<string | null>(null)
  const [pendingNextZoneId, setPendingNextZoneId] = useState<ZoneId | null>(null)

  // Quest notification
  const [questNotifyText, setQuestNotifyText] = useState<string | null>(null)
  const questNotifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (expNotifyTimerRef.current) clearTimeout(expNotifyTimerRef.current)
    if (questNotifyTimerRef.current) clearTimeout(questNotifyTimerRef.current)
  }, [])

  // 监听楼层变化，检查是否有关联剧情需要触发
  useEffect(() => {
    const floor = state.currentFloor
    if (triggeredFloorsRef.current.has(floor)) return
    const event = STORY_EVENTS.find(e => e.triggerFloor === floor)
    if (!event) return
    triggeredFloorsRef.current.add(floor)
    setCurrentStoryEvent(event)
    setView('story')
  }, [state.currentFloor])

  // 任务完成通知
  useEffect(() => {
    if (state.questCompletionNotify) {
      setQuestNotifyText(`任务完成：${state.questCompletionNotify}`)
      if (questNotifyTimerRef.current) clearTimeout(questNotifyTimerRef.current)
      questNotifyTimerRef.current = setTimeout(() => {
        setQuestNotifyText(null)
        dispatch({ type: 'CLEAR_QUEST_NOTIFY' })
      }, 3000)
    }
  }, [state.questCompletionNotify])

  const player = state.player!
  const floor = state.currentFloor

  // 当前区域信息
  const currentZone = getZoneById(state.currentZoneId) ?? ZONES[0]
  const [spMin, spMax] = currentZone.soulPowerRecommended

  // ── 核心胜利统计逻辑（接受 basePlayer 参数，天赐已提前应用）──
  const applyVictory = (
    basePlayer: Character,
    exp: number,
    enemyId?: string,
    damageDealt = 0,
    turns = 0,
    skillsUsed = 0,
  ) => {
    const modifier = state.runStats?.modifiers[0]
    const expMult = modifier?.effect.expMult ?? 1

    const scaledExp = Math.floor(exp * expMult)
    const soulPowerGain = Math.floor(scaledExp / BALANCE.PROGRESSION.EXP_PER_SOUL_POWER)
    const newSoulPower = Math.min(BALANCE.PROGRESSION.SOUL_POWER_CAP, basePlayer.soulPower + soulPowerGain)
    const newRank = getSoulRank(newSoulPower)

    const statGain = newSoulPower - basePlayer.soulPower
    const newAttack = basePlayer.attack + statGain * BALANCE.PROGRESSION.ATTACK_PER_LEVEL
    const newDefense = basePlayer.defense + statGain * BALANCE.PROGRESSION.DEFENSE_PER_LEVEL
    const newSpeed = basePlayer.speed + statGain * BALANCE.PROGRESSION.SPEED_PER_LEVEL

    const oldTier = Math.floor(basePlayer.soulPower / 10)
    const newTier = Math.floor(newSoulPower / 10)
    const tierGain = newTier - oldTier
    const newMaxHp = basePlayer.maxHp + tierGain * BALANCE.PROGRESSION.MAX_HP_PER_TIER
    const newMaxMana = basePlayer.maxMana + tierGain * BALANCE.PROGRESSION.MAX_MANA_PER_TIER

    const healAmount = Math.floor(newMaxHp * BALANCE.PROGRESSION.VICTORY_HEAL_PERCENT)
    const manaAmount = Math.floor(newMaxMana * BALANCE.PROGRESSION.VICTORY_MANA_PERCENT)

    let notifyMsg = `+${scaledExp} 经验，魂力涨了 ${statGain} 级`

    if (newSoulPower >= BALANCE.PROGRESSION.SOUL_POWER_CAP) {
      notifyMsg += ' · 封号斗罗，修炼已至极限！'
    }

    const updatedPlayer: Character = {
      ...basePlayer,
      soulPower: newSoulPower,
      rank: newRank,
      attack: newAttack,
      defense: newDefense,
      speed: newSpeed,
      maxHp: newMaxHp,
      maxMana: newMaxMana,
      currentHp: Math.min(newMaxHp, basePlayer.currentHp + healAmount),
      currentMana: Math.min(newMaxMana, basePlayer.currentMana + manaAmount),
    }

    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
    dispatch({ type: 'NEXT_FLOOR' })
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'kill_enemies', amount: 1 })
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'reach_floor', amount: 1 })
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'deal_damage', amount: damageDealt })
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'survive_turns', amount: turns })
    dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'use_skill', amount: skillsUsed })

    // Track ring gain if rings were added (when called after ring absorption)
    if (basePlayer.soulRings.length > (state.player?.soulRings.length ?? 0)) {
      const ringsAdded = basePlayer.soulRings.length - (state.player?.soulRings.length ?? 0)
      dispatch({ type: 'UPDATE_QUEST_PROGRESS', questType: 'gain_ring', amount: ringsAdded })
      dispatch({ type: 'UPDATE_RUN_STATS', stats: { ringsCollected: (state.runStats?.ringsCollected ?? 0) + ringsAdded } })
    }

    dispatch({ type: 'UPDATE_RUN_STATS', stats: {
      damageDealt: (state.runStats?.damageDealt ?? 0) + damageDealt,
      turnsPlayed: (state.runStats?.turnsPlayed ?? 0) + turns,
    }})

    setExpNotify(notifyMsg)
    if (newSoulPower >= BALANCE.PROGRESSION.SOUL_POWER_CAP) {
      expNotifyTimerRef.current = setTimeout(() => dispatch({ type: 'GAME_OVER', victory: true }), 4000)
    } else {
      expNotifyTimerRef.current = setTimeout(() => setExpNotify(null), 4000)
    }
  }

  // ── 新版战斗胜利：显示奖励界面 ──
  const handleVictory = (exp: number, enemyId?: string, damageDealt = 0, turns = 0, skillsUsed = 0, isBossKill = false) => {
    const modifier = state.runStats?.modifiers[0]
    const expMult = modifier?.effect.expMult ?? 1
    const scaledExp = Math.floor(exp * expMult)

    // Calculate SP changes
    const spBefore = player.soulPower
    const soulPowerGain = Math.floor(scaledExp / BALANCE.PROGRESSION.EXP_PER_SOUL_POWER)
    const spAfter = Math.min(BALANCE.PROGRESSION.SOUL_POWER_CAP, spBefore + soulPowerGain)

    // Calculate stat changes (for display only, actual update in applyVictory)
    const statGain = spAfter - spBefore
    const oldTier = Math.floor(spBefore / 10)
    const newTier = Math.floor(spAfter / 10)
    const tierGain = newTier - oldTier

    // Material drops
    const materialsGained: string[] = []
    if (enemyId) {
      const enemy = ALL_ENEMIES.find(e => e.id === enemyId)
      if (enemy?.materialDrops && enemy.materialDropChance && Math.random() < enemy.materialDropChance) {
        const matId = enemy.materialDrops[Math.floor(Math.random() * enemy.materialDrops.length)]
        const mat = MATERIALS.find(m => m.id === matId)
        if (mat) {
          dispatch({ type: 'ADD_MATERIALS', materials: [mat] })
          materialsGained.push(mat.icon)
        }
      }
    }

    // Check ring absorption eligibility
    const ringSlotAvailable = player.soulRings.length < Math.floor(spAfter / 10)
    let ringAvailable: SoulRing | null = null
    let newAbsorptionRings: SoulRing[] = []
    let newAbsorptionEnemyName = ''

    if (ringSlotAvailable && enemyId) {
      const enemy = ALL_ENEMIES.find(e => e.id === enemyId)
      if (enemy && enemy.soulRings.length > 0) {
        ringAvailable = enemy.soulRings[0]
        newAbsorptionRings = enemy.soulRings
        newAbsorptionEnemyName = enemy.name
      }
    }

    const canAbsorb = ringSlotAvailable && newAbsorptionRings.length > 0

    // Check zone boss kill
    if (isBossKill) {
      const zoneStoryId = `zone_${state.currentZoneId}_complete`
      const zoneOrder: ZoneId[] = ['spirit_forest', 'shrek_academy', 'tang_sect', 'star_forest', 'sea_god_island', 'god_realm_trial']
      const currentIdx = zoneOrder.indexOf(state.currentZoneId)
      const nextZoneId = currentIdx >= 0 && currentIdx < zoneOrder.length - 1 ? zoneOrder[currentIdx + 1] : null
      if (nextZoneId) {
        setPendingZoneStoryId(zoneStoryId)
        setPendingNextZoneId(nextZoneId)
      }
    }

    // Store pending victory for later
    pendingVictoryRef.current = { exp, enemyId, damageDealt, turns, skillsUsed }

    // Set ring absorption info
    setAbsorptionRings(newAbsorptionRings)
    setAbsorptionEnemyName(newAbsorptionEnemyName)

    // Show battle rewards screen
    setBattleRewardsData({
      enemyName: ALL_ENEMIES.find(e => e.id === enemyId)?.name ?? '未知魂兽',
      isBoss: isBossKill,
      expGained: scaledExp,
      spBefore,
      spAfter,
      rankBefore: getSoulRank(spBefore),
      rankAfter: getSoulRank(spAfter),
      attackBefore: player.attack,
      attackAfter: player.attack + statGain * BALANCE.PROGRESSION.ATTACK_PER_LEVEL,
      defenseBefore: player.defense,
      defenseAfter: player.defense + statGain * BALANCE.PROGRESSION.DEFENSE_PER_LEVEL,
      speedBefore: player.speed,
      speedAfter: player.speed + statGain * BALANCE.PROGRESSION.SPEED_PER_LEVEL,
      maxHpBefore: player.maxHp,
      maxHpAfter: player.maxHp + tierGain * BALANCE.PROGRESSION.MAX_HP_PER_TIER,
      materialsGained,
      ringAvailable,
      canAbsorb,
    })
    setView('battle_rewards')
  }

  // ── 奖励界面"继续"按钮 ──
  const handleRewardsContinue = () => {
    const pv = pendingVictoryRef.current
    if (!pv) return

    const blessings = drawBlessings(3)
    setPendingBlessings(blessings)
    setBlessingOutcome(null)

    if (battleRewardsData?.canAbsorb && absorptionRings.length > 0) {
      // Show ring absorption modal
      setView('ring_absorption')
    } else {
      // Apply victory and go to blessings
      applyVictory(player, pv.exp, pv.enemyId, pv.damageDealt, pv.turns, pv.skillsUsed)
      pendingVictoryRef.current = null
      setView('blessing_choice')
    }
  }

  // ── 魂环吸收 ──
  const handleRingAbsorb = (ring: SoulRing) => {
    const newSkill = { ...ring.skill, currentCooldown: 0 }
    const updatedPlayer: Character = {
      ...player,
      soulRings: [...player.soulRings, ring],
      skills: [...player.skills, newSkill],
    }
    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })

    // Apply victory with the updated player (has new ring)
    const pv = pendingVictoryRef.current
    if (pv) {
      applyVictory(updatedPlayer, pv.exp, pv.enemyId, pv.damageDealt, pv.turns, pv.skillsUsed)
      pendingVictoryRef.current = null
    }

    setAbsorptionRings([])
    const blessings = drawBlessings(3)
    setPendingBlessings(blessings)
    setBlessingOutcome(null)
    setView('blessing_choice')
  }

  const handleAbsorptionSkip = () => {
    setAbsorptionRings([])
    const pv = pendingVictoryRef.current
    if (pv) {
      applyVictory(player, pv.exp, pv.enemyId, pv.damageDealt, pv.turns, pv.skillsUsed)
      pendingVictoryRef.current = null
    }
    const blessings = drawBlessings(3)
    setPendingBlessings(blessings)
    setBlessingOutcome(null)
    setView('blessing_choice')
  }

  // ── 天赐选定：应用天赐 → 进路径选择 ──
  const handleBlessingPick = (blessing: Blessing) => {
    const blessedPlayer = blessing.apply(player)
    dispatch({ type: 'UPDATE_PLAYER', player: blessedPlayer })
    setBlessingOutcome(`获得天赐：${blessing.name}`)
    const nodes = drawPathNodes(3, floor >= 3 && !state.villageVisited)
    setPathNodes(nodes)
    setView('path_choice')
  }

  // ── 路径选定 ──
  const handlePathChoice = (node: PathNode) => {
    switch (node.type) {
      case 'battle':
      case 'elite':
        setView('battle')
        break
      case 'event': {
        const ev = getRandomEvent()
        setCurrentEvent(ev)
        setEventOutcome(null)
        setView('event')
        break
      }
      case 'rest':
        handleRest()
        setView('map')
        break
      case 'shop':
        setView('village')
        break
      case 'npc': {
        const npc = getPathNpc(state.currentZoneId)
        if (npc) {
          setCurrentNpc(npc)
          setNpcOutcome(null)
          setView('npc_encounter')
        } else {
          setView('map')
        }
        break
      }
    }
  }

  const handleDefeat = () => {
    // 战败后生命回到10%
    const updatedPlayer: Character = {
      ...player,
      currentHp: Math.max(1, Math.floor(player.maxHp * 0.1)),
      currentMana: Math.floor(player.maxMana * 0.3),
    }
    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
    setView('map')
  }

  const handleRest = () => {
    if (state.actionPoints <= 0) {
      setExpNotify('行动点已耗尽，今日无法休息')
      expNotifyTimerRef.current = setTimeout(() => setExpNotify(null), 2500)
      return
    }
    if (state.restUsedThisFloor >= BALANCE.ROGUELIKE.REST_PER_FLOOR) {
      setExpNotify(`这层已经歇过 ${BALANCE.ROGUELIKE.REST_PER_FLOOR} 次了，继续走吧`)
      expNotifyTimerRef.current = setTimeout(() => setExpNotify(null), 2500)
      return
    }
    const updatedPlayer: Character = {
      ...player,
      currentHp: player.maxHp,
      currentMana: player.maxMana,
    }
    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
    dispatch({ type: 'REST_USED' })
    dispatch({ type: 'USE_ACTION_POINT' })
    setExpNotify('扎营歇了一觉，伤和魂力都回来了')
    expNotifyTimerRef.current = setTimeout(() => setExpNotify(null), 2000)
  }

  const VILLAGE_BUFFS = [
    { id: 'atk', icon: '⚔️', label: '传授攻击要诀', stat: '攻击 +15', apply: (p: Character): Character => ({ ...p, attack: p.attack + 15 }) },
    { id: 'def', icon: '🛡️', label: '传授防御心法', stat: '防御 +10', apply: (p: Character): Character => ({ ...p, defense: p.defense + 10 }) },
    { id: 'hp', icon: '❤️', label: '传授养生功法', stat: '最大HP +50', apply: (p: Character): Character => ({ ...p, maxHp: p.maxHp + 50, currentHp: Math.min(p.maxHp + 50, p.currentHp + 50) }) },
    { id: 'spd', icon: '💨', label: '传授步法秘术', stat: '速度 +8', apply: (p: Character): Character => ({ ...p, speed: p.speed + 8 }) },
  ]

  const handleVillageChoice = (buffId: string) => {
    if (state.villageVisited) return
    const buff = VILLAGE_BUFFS.find(b => b.id === buffId)
    if (!buff) return
    const updatedPlayer = buff.apply(player)
    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
    dispatch({ type: 'VISIT_VILLAGE' })
    dispatch({ type: 'USE_ACTION_POINT' })
    setExpNotify(`村民指点：${buff.stat}`)
    expNotifyTimerRef.current = setTimeout(() => setExpNotify(null), 3000)
    setView('map')
  }

  // ── 战斗奖励界面 ──
  if (view === 'battle_rewards' && battleRewardsData) {
    return (
      <div className="explore-layout">
        <BattleRewardsScreen
          {...battleRewardsData}
          onContinue={handleRewardsContinue}
        />
      </div>
    )
  }

  // ── 魂环吸收界面 ──
  if (view === 'ring_absorption') {
    return (
      <div className="explore-layout">
        <RingAbsorptionModal
          enemyName={absorptionEnemyName}
          rings={absorptionRings}
          playerSoulPower={player.soulPower}
          currentRingCount={player.soulRings.length}
          onAbsorb={handleRingAbsorb}
          onSkip={handleAbsorptionSkip}
        />
      </div>
    )
  }

  if (view === 'story' && currentStoryEvent) {
    return (
      <div className="story-overlay">
        <div className="story-panel">
          <div className="story-title">{currentStoryEvent.title}</div>
          <div className="story-lines">
            {currentStoryEvent.lines.map((line, idx) => (
              line.speaker ? (
                <div key={idx} className="story-dialogue">
                  <span className="story-speaker">{line.speaker}：</span>
                  <span className="story-text">{line.text}</span>
                </div>
              ) : (
                <div key={idx} className="story-narration">
                  {line.text}
                </div>
              )
            ))}
          </div>
          {currentStoryEvent.choices && currentStoryEvent.choices.length > 0 ? (
            <div className="story-choices">
              {currentStoryEvent.choices.map((choice, idx) => (
                <button key={idx} className="story-choice-btn" onClick={() => {
                  if (choice.effect) {
                    const updatedPlayer = choice.effect(player)
                    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
                  }
                  // 显示结果后继续
                  setCurrentStoryEvent({ ...currentStoryEvent, choices: undefined, lines: [{ text: choice.outcome }] })
                }}>
                  {choice.label}
                </button>
              ))}
            </div>
          ) : (
            <button
              className="story-continue-btn"
              onClick={() => {
                setCurrentStoryEvent(null)
                // Detect zone transition story
                if (pendingNextZoneId && currentStoryEvent?.id?.startsWith('zone_')) {
                  dispatch({ type: 'CHANGE_ZONE', zoneId: pendingNextZoneId })
                  setPendingZoneStoryId(null)
                  setPendingNextZoneId(null)
                }
                setView('map')
              }}
            >
              继续
            </button>
          )}
        </div>
      </div>
    )
  }

  // ── NPC 遭遇 ──
  if (view === 'npc_encounter' && currentNpc) {
    const favor = state.npcFavorability[currentNpc.id] ?? 0
    const greeting = (currentNpc.warmGreeting && favor >= 50) ? currentNpc.warmGreeting : currentNpc.greeting

    return (
      <div className="explore-layout">
        <div className="npc-encounter-screen">
          <div className="npc-header">
            <div className="npc-icon">{currentNpc.icon}</div>
            <div>
              <div className="npc-name">{currentNpc.name}</div>
              <div className="npc-title">{currentNpc.title}</div>
              <div className="npc-favor-bar">
                <div className="npc-favor-fill" style={{ width: `${favor}%` }} />
              </div>
            </div>
          </div>

          <div className="npc-greeting">「{greeting}」</div>

          {npcOutcome ? (
            <div>
              <div className="npc-outcome">{npcOutcome}</div>
              <button className="btn-primary" style={{ marginTop: '1rem', width: '100%' }}
                onClick={() => {
                  setNpcOutcome(null)
                  setCurrentNpc(null)
                  setView('map')
                }}
              >继续</button>
            </div>
          ) : (
            <div className="npc-choices">
              {currentNpc.choices.map((choice, idx) => (
                <button key={idx} className="npc-choice-btn" onClick={() => {
                  const updatedPlayer = choice.effect(player)
                  dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
                  if (choice.favorGain && choice.favorGain > 0) {
                    dispatch({ type: 'GAIN_NPC_FAVOR', npcId: currentNpc.id, amount: choice.favorGain })
                  }
                  setNpcOutcome(choice.outcome)
                }}>
                  {choice.label}
                </button>
              ))}
              <button className="btn-secondary" style={{ marginTop: '0.5rem' }}
                onClick={() => { setCurrentNpc(null); setView('map') }}>
                告辞
              </button>
            </div>
          )}

          {currentNpc.favorThresholds?.map(t => favor >= t.level && (
            <div key={t.level} style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#c8a03c' }}>
              ✨ {t.unlockText}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (view === 'village') {
    return (
      <div className="explore-layout">
        <button className="btn-back" onClick={() => setView('map')}>← 返回</button>
        <div className="village-panel">
          <div className="village-header">
            <div className="village-icon">🏘️</div>
            <h3 className="village-title">圣魂村</h3>
            <p className="village-sub">这里的村民见过不少修炼之人，愿为你传授一门学问。</p>
          </div>
          {state.villageVisited ? (
            <div className="village-visited-msg">
              <p>村里的人说，一次指点已经够了，剩下的路得自己走。</p>
              <button className="btn-secondary" style={{ marginTop: '1rem' }} onClick={() => setView('map')}>← 返回地图</button>
            </div>
          ) : (
            <>
              <div className="village-options">
                {VILLAGE_BUFFS.map(b => (
                  <div key={b.id} className="village-option selectable" onClick={() => handleVillageChoice(b.id)}>
                    <span className="village-opt-icon">{b.icon}</span>
                    <div className="village-opt-info">
                      <span className="village-opt-label">{b.label}</span>
                      <span className="village-opt-stat">{b.stat}</span>
                    </div>
                    <span className="village-opt-arrow">→</span>
                  </div>
                ))}
              </div>
              <p className="village-note">每次探索只能接受一次指点</p>
            </>
          )}
        </div>
      </div>
    )
  }

  if (view === 'battle') {
    return (
      <BattleScreen
        floor={floor}
        zoneId={state.currentZoneId}
        onBack={() => setView('map')}
        onVictory={(exp, enemyId, dmg, turns, skills) => {
          const enemy = ALL_ENEMIES.find(e => e.id === enemyId)
          const isBoss = enemy?.isBoss === true
          handleVictory(exp, enemyId, dmg, turns, skills, isBoss)
        }}
        onDefeat={handleDefeat}
      />
    )
  }

  if (view === 'char') {
    const boneCount = Object.keys(state.soulBones).length
    const companion = state.companion
    return (
      <div className="explore-layout">
        <button className="btn-back" onClick={() => setView('map')}>← 返回</button>
        <CharacterPanel player={player} />
        <div className="char-extra-panels">
          <button className="char-panel-btn" onClick={() => setView('soul_bone')}>
            🦴 魂骨 ({boneCount}/6)
          </button>
          <button className="char-panel-btn" onClick={() => setView('companion')}>
            {companion ? `${companion.icon} ${companion.name}` : '🌑 魂灵 (未契约)'}
          </button>
          <button className="char-panel-btn" onClick={() => setView('workshop')}>
            ⚙️ 魂导器工坊
          </button>
        </div>
      </div>
    )
  }

  if (view === 'zone_select') {
    return (
      <div className="explore-layout">
        <ZoneSelectScreen onBack={() => setView('map')} />
      </div>
    )
  }

  if (view === 'soul_bone') {
    return (
      <div className="explore-layout">
        <SoulBonePanel onBack={() => setView('char')} />
      </div>
    )
  }

  if (view === 'companion') {
    return (
      <div className="explore-layout">
        <CompanionPanel onBack={() => setView('char')} />
      </div>
    )
  }

  if (view === 'workshop') {
    return (
      <div className="explore-layout">
        <SoulDeviceWorkshop onBack={() => setView('map')} />
      </div>
    )
  }

  if (view === 'faction') {
    return (
      <div className="explore-layout">
        <FactionPanel onBack={() => setView('map')} />
      </div>
    )
  }

  // ─── 天赐选择 ───
  if (view === 'blessing_choice') {
    return (
      <div className="explore-layout">
        <div className="blessing-screen">
          <div className="blessing-header">
            <div className="blessing-title-icon">✨</div>
            <h3 className="blessing-title">天赐降临</h3>
            <p className="blessing-subtitle">选择一项，永久生效。</p>
          </div>
          <div className="blessing-cards">
            {pendingBlessings.map((b) => (
              <div
                key={b.id}
                className="blessing-card selectable"
                onClick={() => handleBlessingPick(b)}
                style={{ borderColor: RARITY_COLOR[b.rarity] }}
              >
                <div className="blessing-rarity" style={{ color: RARITY_COLOR[b.rarity] }}>
                  {RARITY_LABEL[b.rarity]}
                </div>
                <div className="blessing-name">{b.name}</div>
                <div className="blessing-desc">{b.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ─── 路径选择 ───
  if (view === 'path_choice') {
    return (
      <div className="explore-layout">
        <div className="path-screen">
          <div className="path-header">
            <h3 className="path-title">选择去处</h3>
            {blessingOutcome && <p className="path-blessing-note">{blessingOutcome}</p>}
            <p className="path-subtitle">前方分叉，三条路，选一条走。</p>
          </div>
          <div className="path-nodes">
            {pathNodes.map((node, idx) => (
              <div
                key={idx}
                className={`path-node selectable${node.type === 'elite' ? ' path-node-elite' : ''}`}
                onClick={() => handlePathChoice(node)}
              >
                <div className="path-node-icon">{node.icon}</div>
                <div className="path-node-label">{node.label}</div>
                <div className="path-node-desc">{node.desc}</div>
                {node.riskLabel && <div className="path-node-risk">{node.riskLabel}</div>}
              </div>
            ))}
            {pendingZoneStoryId && pendingNextZoneId && (
              <div
                className="path-node selectable path-node-zone"
                onClick={() => {
                  const story = getZoneStoryById(pendingZoneStoryId)
                  if (story) {
                    setCurrentStoryEvent(story)
                    setView('story')
                  }
                }}
              >
                <div className="path-node-icon">🌟</div>
                <div className="path-node-label">前往下一区域</div>
                <div className="path-node-desc">区域探索完毕，踏上新的旅途</div>
              </div>
            )}
          </div>
          <button className="btn-back path-back-map" onClick={() => setView('map')}>
            ← 回到地图
          </button>
        </div>
      </div>
    )
  }

  // ─── 随机事件 ───
  if (view === 'event' && currentEvent) {
    return (
      <div className="explore-layout">
        <div className="event-screen">
          <div className="event-header">
            <div className="event-icon">❓</div>
            <h3 className="event-title">{currentEvent.title}</h3>
          </div>
          <p className="event-desc">{currentEvent.description}</p>
          {eventOutcome ? (
            <div className="event-outcome">
              <p className="event-outcome-text">{eventOutcome}</p>
              <button className="btn-primary event-continue" onClick={() => {
                setEventOutcome(null)
                setCurrentEvent(null)
                setView('map')
              }}>
                继续
              </button>
            </div>
          ) : (
            <div className="event-choices">
              {currentEvent.choices.map((choice, idx) => (
                <button
                  key={idx}
                  className="event-choice-btn"
                  onClick={() => {
                    const updatedPlayer = choice.effect(player)
                    dispatch({ type: 'UPDATE_PLAYER', player: updatedPlayer })
                    setEventOutcome(choice.outcome)
                  }}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const apExhausted = state.actionPoints <= 0

  return (
    <div className="explore-screen">
      <div className="explore-grid-bg" />
      <QuestPanel />
      {showTutorial && <TutorialOverlay onDone={() => setShowTutorial(false)} />}
      {expNotify && <div className="exp-notify">{expNotify}</div>}
      {questNotifyText && (
        <div className="quest-notify-toast">{questNotifyText}</div>
      )}

      {/* 顶部角色简略信息 */}
      <div className="explore-topbar">
        <div className="topbar-spirit">
          <span>{player.soulSpirit.icon}</span>
          <span className="topbar-name">{player.name}</span>
          <span className="topbar-rank">{player.rank}</span>
        </div>
        <div className="topbar-stats">
          <span>❤️ {player.currentHp}/{player.maxHp}</span>
          <span>💧 {player.currentMana}/{player.maxMana}</span>
          <span>⭐ 魂力 {player.soulPower}</span>
          <span>⚡ {state.actionPoints}/{BALANCE.ROGUELIKE.ACTION_POINTS_PER_FLOOR}</span>
          <span>🏆 {state.runStats?.score ?? 0}</span>
        </div>
        <button className="btn-icon" onClick={() => setView('char')} title="角色面板">📋</button>
      </div>

      {/* 地图区域 */}
      <div className="explore-map">
        <h3 className="map-title">{currentZone.name} · 第 {floor} 层</h3>
        <p className="map-subtitle">
          推荐魂力：{spMin}-{spMax} · 已击败：{state.defeatedEnemies}
        </p>

        <div className="map-floor-label">FLOOR {floor} · {currentZone.name.toUpperCase()}</div>

        <div className="map-grid">
          <div className="map-cell hunt-cell" onClick={() => setView('battle')}>
            <div className="cell-icon">▲</div>
            <div className="cell-label">猎杀魂兽</div>
            <div className="cell-desc">挑战魂兽，获取魂环和经验</div>
          </div>

          <div
            className={`map-cell rest-cell ${(state.restUsedThisFloor >= BALANCE.ROGUELIKE.REST_PER_FLOOR || apExhausted) ? 'rest-exhausted' : ''}`}
            onClick={handleRest}
          >
            <div className="cell-icon">■</div>
            <div className="cell-label">营地休息</div>
            <div className="cell-desc">恢复全部生命和魂力</div>
            <div className="cell-desc">可用: {Math.max(0, BALANCE.ROGUELIKE.REST_PER_FLOOR - state.restUsedThisFloor)}/{BALANCE.ROGUELIKE.REST_PER_FLOOR} 次</div>
            {apExhausted && <div className="cell-desc" style={{ color: '#ef4444' }}>无行动点</div>}
          </div>

          <div className="map-cell info-cell" onClick={() => setView('char')}>
            <div className="cell-icon">◈</div>
            <div className="cell-label">角色面板</div>
            <div className="cell-desc">查看技能和魂环信息</div>
          </div>

          <div
            className={`map-cell event-cell${apExhausted ? ' ap-exhausted' : ''}`}
            onClick={() => {
              if (apExhausted) return
              dispatch({ type: 'USE_ACTION_POINT' })
              const ev = getRandomEvent()
              setCurrentEvent(ev)
              setEventOutcome(null)
              setView('event')
            }}
          >
            <div className="cell-icon">❓</div>
            <div className="cell-label">深入森林</div>
            <div className="cell-desc">{apExhausted ? '今日已探索' : '进去看看，说不定有什么意外'}</div>
            {!apExhausted && <div className="cell-desc" style={{ color: '#94a3b8' }}>消耗 1 行动点</div>}
          </div>

          {floor >= 3 && !state.villageVisited && !apExhausted ? (
            <div className="map-cell village-cell" onClick={() => setView('village')}>
              <div className="cell-icon">⬡</div>
              <div className="cell-label">圣魂村</div>
              <div className="cell-desc">村民可以给予帮助</div>
              <div className="cell-desc" style={{ color: 'var(--teal)' }}>今日可拜访</div>
            </div>
          ) : floor >= 3 && !state.villageVisited && apExhausted ? (
            <div className="map-cell locked-cell">
              <div className="cell-icon">⬡</div>
              <div className="cell-label">圣魂村</div>
              <div className="cell-desc" style={{ color: '#ef4444' }}>无行动点</div>
            </div>
          ) : floor >= 3 ? (
            <div className="map-cell locked-cell">
              <div className="cell-icon">⬡</div>
              <div className="cell-label">圣魂村（已拜访）</div>
              <div className="cell-desc">本次探索已获得帮助</div>
            </div>
          ) : (
            <div className="map-cell locked-cell">
              <div className="cell-icon">×</div>
              <div className="cell-label">圣魂村（第3层解锁）</div>
              <div className="cell-desc">当前：第 {floor} 层</div>
            </div>
          )}

          {(state.currentZoneId === 'tang_sect' || state.currentZoneId === 'star_forest' || state.currentZoneId === 'sea_god_island' || state.currentZoneId === 'god_realm_trial') ? (
            <div className="map-cell workshop-cell selectable" onClick={() => setView('workshop')}>
              <div className="cell-icon">⚙️</div>
              <div className="cell-label">魂导器工坊</div>
              <div className="cell-desc">合成魂导器强化战力</div>
            </div>
          ) : null}

          <div className="map-cell faction-cell selectable" onClick={() => setView('faction')}>
            <div className="cell-icon">🏛️</div>
            <div className="cell-label">势力</div>
            <div className="cell-desc">查看各方势力关系</div>
          </div>

          {(() => {
            const fixedNpc = getFixedNpc(state.currentZoneId)
            if (!fixedNpc) return null
            const favor = state.npcFavorability[fixedNpc.id] ?? 0
            return (
              <div className="map-cell npc-map-cell selectable" onClick={() => {
                setCurrentNpc(fixedNpc)
                setNpcOutcome(null)
                setView('npc_encounter')
              }}>
                <div className="cell-icon">{fixedNpc.icon}</div>
                <div className="cell-label">{fixedNpc.name}</div>
                <div className="cell-desc">{fixedNpc.title}</div>
                <div className="cell-desc" style={{ color: '#c8a03c' }}>好感度 {favor}/100</div>
              </div>
            )
          })()}
        </div>
      </div>

      {/* 底部状态 */}
      <div className="explore-footer">
        <div className="footer-progress">
          <span>修炼进度：</span>
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill"
              style={{ width: `${(player.soulPower % 10) * 10}%` }}
            />
          </div>
          <span>{player.soulPower} / {Math.ceil(player.soulPower / 10) * 10}</span>
        </div>
        <button
          className="btn-abandon"
          onClick={() => {
            if (window.confirm('放弃本局修炼？进度不会保存，可以选择新武魂重新开始。')) {
              dispatch({ type: 'RESET_GAME' })
            }
          }}
        >
          放弃本局
        </button>
      </div>
    </div>
  )
}
