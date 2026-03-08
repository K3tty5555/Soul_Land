import { useEffect, useState, useRef, useMemo } from 'react'
import { useGame, getSoulRank } from '../store/gameContext'
import { useBattle, enemyFromTemplate, BASIC_ATTACK } from '../hooks/useBattle'
import type { EnemyTemplate, SoulSkill, SoulRing, SoulSpiritCompanion, SoulDevice } from '../types/game'
import { RING_COLOR_MAP } from '../utils/gameUtils'
import { getEnemiesByFloor } from '../data/enemies'
import { getShrektEnemiesByFloor } from '../data/enemies_shrek'
import { getTangEnemiesByFloor } from '../data/enemies_tang'
import { getStarEnemiesByFloor } from '../data/enemies_star'
import { getSeaEnemiesByFloor } from '../data/enemies_sea'
import { getGodEnemyByFloor } from '../data/enemies_god'
import { COMPANIONS } from '../data/companions'

function getEnemiesByZone(zoneId: string, floor: number): EnemyTemplate[] {
  switch (zoneId) {
    case 'spirit_forest':
      return getEnemiesByFloor(floor)
    case 'shrek_academy':
      return getShrektEnemiesByFloor(floor)
    case 'tang_sect':
      return getTangEnemiesByFloor(floor)
    case 'star_forest':
      return getStarEnemiesByFloor(floor)
    case 'sea_god_island':
      return getSeaEnemiesByFloor(floor)
    case 'god_realm_trial': {
      const godEnemy = getGodEnemyByFloor(floor)
      return godEnemy ? [godEnemy] : []
    }
    default:
      return getEnemiesByFloor(floor)
  }
}

function SoulRingDisplay({ rings, max = 9 }: { rings: SoulRing[]; max?: number }) {
  return (
    <div className="soul-rings">
      {Array.from({ length: Math.min(rings.length + 1, max) }).map((_, i) => {
        const ring = rings[i]
        return (
          <div
            key={i}
            className="soul-ring"
            style={{
              background: ring ? RING_COLOR_MAP[ring.color] : 'transparent',
              border: ring ? `2px solid ${RING_COLOR_MAP[ring.color]}` : '2px dashed #444',
              boxShadow: ring ? `0 0 8px ${RING_COLOR_MAP[ring.color]}88` : 'none',
            }}
            title={ring ? `${ring.years}年 · ${ring.skill.name}` : '空魂环槽'}
          />
        )
      })}
    </div>
  )
}

function HPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100))
  const hpColor = pct > 50 ? '#4CAF80' : pct > 25 ? '#E8A020' : '#E05050'
  return (
    <div className="bar-bg">
      <div className="bar-fill" style={{ width: `${pct}%`, background: hpColor }} />
      <div className="bar-segments" />
      <span className="bar-text">{current} / {max}</span>
    </div>
  )
}

function ManaBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100))
  return (
    <div className="bar-bg mana">
      <div className="bar-fill" style={{ width: `${pct}%`, background: '#00B4D8' }} />
      <div className="bar-segments" />
      <span className="bar-text">{current} / {max}</span>
    </div>
  )
}

interface BattleScreenProps {
  enemyTemplate: EnemyTemplate
  onVictory: (expGained: number, enemyId: string, damageDealt: number, turns: number, skillsUsed: number) => void
  onDefeat: () => void
}

function BattleCore({ enemyTemplate, onVictory, onDefeat }: BattleScreenProps) {
  const { state } = useGame()
  const companion = state.companion

  // Apply equipped soul device bonuses to player for this battle
  const player = useMemo(() => {
    const base = state.player!
    const devices = Object.values(state.soulDevices) as SoulDevice[]
    if (devices.length === 0) return base
    let p: typeof base = { ...base }
    const extraSkills: typeof base.skills = []
    for (const device of devices) {
      if (device.passiveStats) {
        p = {
          ...p,
          attack: p.attack + (device.passiveStats.attack ?? 0),
          defense: p.defense + (device.passiveStats.defense ?? 0),
          speed: p.speed + (device.passiveStats.speed ?? 0),
          maxHp: p.maxHp + (device.passiveStats.maxHp ?? 0),
          maxMana: p.maxMana + (device.passiveStats.maxMana ?? 0),
          critRate: (p.critRate ?? 0) + (device.passiveStats.critRate ?? 0),
        }
        // Keep currentHp/currentMana within new limits
        p = {
          ...p,
          currentHp: Math.min(p.currentHp, p.maxHp),
          currentMana: Math.min(p.currentMana, p.maxMana),
        }
      }
      if (device.activeSkill) {
        extraSkills.push({ ...device.activeSkill, currentCooldown: 0 })
      }
    }
    if (extraSkills.length > 0) {
      p = { ...p, skills: [...p.skills, ...extraSkills] }
    }
    return p
  }, [state.player, state.soulDevices])
  const enemy = useMemo(() => {
    const m = state.runStats?.modifiers[0]?.effect
    const scaled = m ? {
      ...enemyTemplate,
      maxHp: Math.round(enemyTemplate.maxHp * (m.enemyHpMult ?? 1)),
      attack: Math.round(enemyTemplate.attack * (m.enemyAttackMult ?? 1)),
    } : enemyTemplate
    return enemyFromTemplate(scaled)
  }, [enemyTemplate, state.runStats])
  const { battle, playerAction, getBattleStats } = useBattle(player, enemy)
  const resolvedRef = useRef(false)
  const resolveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onVictoryRef = useRef(onVictory)
  const onDefeatRef = useRef(onDefeat)
  onVictoryRef.current = onVictory
  onDefeatRef.current = onDefeat

  useEffect(() => {
    if (resolvedRef.current) return
    if (battle.phase === 'victory') {
      resolvedRef.current = true
      const stats = getBattleStats()
      resolveTimerRef.current = setTimeout(() => onVictoryRef.current(enemyTemplate.expReward, enemyTemplate.id, stats.damageDealt, battle.turn, stats.skillsUsed), 1500)
    } else if (battle.phase === 'defeat') {
      resolvedRef.current = true
      resolveTimerRef.current = setTimeout(() => onDefeatRef.current(), 1500)
    }
    return () => {
      if (resolveTimerRef.current) clearTimeout(resolveTimerRef.current)
    }
  }, [battle.phase, enemyTemplate.expReward, enemyTemplate.id])

  const p = battle.player
  const e = battle.enemy
  const isPlayerTurn = battle.phase === 'player'

  return (
    <div className="battle-screen">
      <div className="battle-scan-line" />

      {/* 顶部：战斗状态 */}
      <div className="battle-header">
        <span>第 {battle.turn} 回合</span>
        {companion && (
          <span className="companion-badge">{companion.icon} {companion.name}</span>
        )}
        {Object.values(state.soulDevices).length > 0 && (
          <span className="devices-badge">
            {(Object.values(state.soulDevices) as SoulDevice[]).map(d => (
              <span key={d.id} title={`${d.name}: ${d.passiveDescription ?? ''}`}>{d.icon}</span>
            ))}
          </span>
        )}
        {battle.phase === 'victory' && <span className="phase-tag victory">胜利！</span>}
        {battle.phase === 'defeat' && <span className="phase-tag defeat">战败...</span>}
        {battle.phase === 'enemy' && <span className="phase-tag enemy-turn">敌方行动中...</span>}
      </div>

      {/* 战斗区域 */}
      <div className="battle-arena">
        {/* 玩家侧 */}
        <div className="combatant player-side">
          <div className="combatant-icon">{p.soulSpirit.icon}</div>
          <div className="combatant-info">
            <div className="combatant-name">{p.name}</div>
            <div className="combatant-rank">{p.rank} · Lv.{p.soulPower}</div>
            <SoulRingDisplay rings={p.soulRings} />
            <HPBar current={p.currentHp} max={p.maxHp} />
            <ManaBar current={p.currentMana} max={p.maxMana} />
            {p.statusEffects.length > 0 && (
              <div className="status-effects">
                {p.statusEffects.map((e, i) => (
                  <span key={i} className={`status-tag status-${e.type}`}>
                    {e.label} ×{e.duration}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="battle-vs">VS</div>

        {/* 敌方侧 */}
        <div className="combatant enemy-side">
          <div className="combatant-icon">{e.soulSpirit.icon}</div>
          <div className="combatant-info">
            <div className="combatant-name">{e.name}</div>
            <div className="combatant-rank">{e.rank} · Lv.{e.soulPower}</div>
            <SoulRingDisplay rings={e.soulRings} />
            <HPBar current={e.currentHp} max={e.maxHp} />
            <ManaBar current={e.currentMana} max={e.maxMana} />
            {e.statusEffects.length > 0 && (
              <div className="status-effects">
                {e.statusEffects.map((ef, i) => (
                  <span key={i} className={`status-tag status-${ef.type}`}>
                    {ef.label} ×{ef.duration}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 技能区 */}
      <div className="skills-panel">
        <div className="skills-label">
          {!isPlayerTurn ? '等待敌方行动...' : p.statusEffects.some(e => e.type === 'stun') ? '⚠️ 眩晕中，无法行动！' : '选择技能：'}
        </div>
        <div className="skills-grid">
          {(() => {
            const playerStunned = p.statusEffects.some(e => e.type === 'stun')
            const basicDisabled = !isPlayerTurn || playerStunned
            return (
              <button
                key="basic_attack"
                className={`skill-btn ${basicDisabled ? 'disabled' : ''}`}
                onClick={() => !basicDisabled && playerAction(BASIC_ATTACK)}
                disabled={basicDisabled}
                title="基础物理攻击，无需魂力"
              >
                <div className="skill-btn-name">普通攻击</div>
                <div className="skill-btn-stats">
                  <span>⚔️ {BASIC_ATTACK.damage}</span>
                  <span>💧 0</span>
                </div>
              </button>
            )
          })()}
          {p.skills.map((skill: SoulSkill) => {
            const onCd = (skill.currentCooldown ?? 0) > 0
            const noMana = p.currentMana < skill.manaCost
            const playerStunned = p.statusEffects.some(e => e.type === 'stun')
            const disabled = !isPlayerTurn || onCd || noMana || playerStunned
            return (
              <button
                key={skill.id}
                className={`skill-btn ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && playerAction(skill)}
                disabled={disabled}
                title={skill.description}
              >
                <div className="skill-btn-name">{skill.name}</div>
                <div className="skill-btn-stats">
                  {skill.damage && <span>⚔️ {skill.damage}</span>}
                  {skill.heal && <span>💚 {skill.heal}</span>}
                  <span>💧 {skill.manaCost}</span>
                  {onCd && <span className="cooldown-tag">CD:{skill.currentCooldown}</span>}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 战斗日志 */}
      <div className="battle-log">
        {battle.logs.slice(0, 12).map(log => (
          <div key={log.id} className={`log-entry log-${log.type}`}>
            {log.message}
          </div>
        ))}
      </div>
    </div>
  )
}

interface ExploreWrapperProps {
  onBack: () => void
  onVictory: (exp: number, enemyId: string, damageDealt: number, turns: number, skillsUsed: number) => void
  onDefeat: () => void
  floor: number
  zoneId: string
}

function getDifficultyTag(enemySoulPower: number, playerSoulPower: number): { label: string; cls: string } {
  const diff = enemySoulPower - playerSoulPower
  if (diff >= 20) return { label: '极难', cls: 'diff-extreme' }
  if (diff >= 10) return { label: '困难', cls: 'diff-hard' }
  if (diff >= 0) return { label: '适中', cls: 'diff-medium' }
  return { label: '简单', cls: 'diff-easy' }
}

export default function BattleScreen({ onBack, onVictory, onDefeat, floor, zoneId }: ExploreWrapperProps) {
  const [selectedEnemy, setSelectedEnemy] = useState<EnemyTemplate | null>(null)
  const [contractCandidate, setContractCandidate] = useState<EnemyTemplate | null>(null)
  const { state, dispatch } = useGame()
  const playerSoulPower = state.player?.soulPower ?? 10

  const enemies = getEnemiesByZone(zoneId, floor)

  if (contractCandidate && contractCandidate.canContract && contractCandidate.contractCompanionId) {
    const companion = COMPANIONS.find(c => c.id === contractCandidate.contractCompanionId)
    if (companion) {
      return (
        <div className="contract-modal-overlay">
          <div className="contract-modal">
            <div className="contract-icon">{companion.icon}</div>
            <h3 className="contract-title">魂灵契约</h3>
            <p className="contract-desc">{contractCandidate.name}被击败后，它的魂灵向你靠近，似乎愿意与你缔结契约。</p>
            <div className="contract-companion-info">
              <div className="companion-name">{companion.name}</div>
              <div className="companion-rarity">{companion.rarity === 'legendary' ? '传说' : companion.rarity === 'rare' ? '稀有' : '普通'}</div>
              <div className="companion-passive">{companion.passiveEffect.description}</div>
              {companion.activeSkill && (
                <div className="companion-active">主动: {companion.activeSkill.name} - {companion.activeSkill.description}</div>
              )}
            </div>
            <div className="contract-buttons">
              <button className="btn-primary" onClick={() => {
                dispatch({ type: 'SET_COMPANION', companion })
                setContractCandidate(null)
              }}>缔结契约</button>
              <button className="btn-secondary" onClick={() => setContractCandidate(null)}>放弃</button>
            </div>
          </div>
        </div>
      )
    }
  }

  if (selectedEnemy) {
    return (
      <div>
        <button className="btn-back" onClick={() => setSelectedEnemy(null)}>← 撤退</button>
        <BattleCore
          enemyTemplate={selectedEnemy}
          onVictory={(exp, enemyId, dmg, turns, skills) => {
            const enemy = enemies.find(e => e.id === selectedEnemy?.id)
            if (enemy?.canContract && enemy.contractCompanionId) {
              const companion = COMPANIONS.find(c => c.id === enemy.contractCompanionId)
              if (companion && !state.companion) {
                setContractCandidate(selectedEnemy)
              }
            }
            setSelectedEnemy(null)
            onVictory(exp, enemyId, dmg, turns, skills)
          }}
          onDefeat={() => { setSelectedEnemy(null); onDefeat() }}
        />
      </div>
    )
  }

  return (
    <div className="enemy-select">
      <h3 className="enemy-select-title">选择挑战目标</h3>
      <p className="enemy-select-sub">当前区域：第 {floor} 层魂兽森林</p>
      <div className="enemy-list">
        {enemies.map(e => {
          const diff = getDifficultyTag(e.soulPower, playerSoulPower)
          return (
          <div key={e.id} className="enemy-card" onClick={() => setSelectedEnemy(e)}>
            <div className="enemy-card-icon">{e.icon}</div>
            <div className="enemy-card-info">
              <div className="enemy-card-name-row">
                <span className="enemy-card-name">{e.name}</span>
                <span className={`diff-tag ${diff.cls}`}>{diff.label}</span>
              </div>
              <div className="enemy-card-rank">{e.rank} · 魂力 {e.soulPower} · HP {e.maxHp}</div>
              <div className="enemy-card-reward">击败奖励：{e.expReward} 经验</div>
            </div>
            <div className="enemy-card-arrow">⚔️</div>
          </div>
          )
        })}
      </div>
      <button className="btn-secondary" onClick={onBack}>← 返回探索</button>
    </div>
  )
}
