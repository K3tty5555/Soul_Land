import { useState } from 'react'
import { useGame } from '../store/gameContext'
import type { RunModifier } from '../types/game'
import { getRandomModifiers } from '../data/runModifiers'

function getEffectSummary(effect: RunModifier['effect']): string {
  const parts: string[] = []
  if (effect.attackMult !== undefined) {
    const pct = Math.round((effect.attackMult - 1) * 100)
    parts.push(`攻击 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.defenseMult !== undefined) {
    const pct = Math.round((effect.defenseMult - 1) * 100)
    parts.push(`防御 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.speedMult !== undefined) {
    const pct = Math.round((effect.speedMult - 1) * 100)
    parts.push(`速度 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.hpMult !== undefined) {
    const pct = Math.round((effect.hpMult - 1) * 100)
    parts.push(`HP ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.manaMult !== undefined) {
    const pct = Math.round((effect.manaMult - 1) * 100)
    parts.push(`魂力值 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.expMult !== undefined) {
    const pct = Math.round((effect.expMult - 1) * 100)
    parts.push(`经验 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.ringDropMult !== undefined) {
    const pct = Math.round((effect.ringDropMult - 1) * 100)
    parts.push(`魂环掉落 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.enemyHpMult !== undefined) {
    const pct = Math.round((effect.enemyHpMult - 1) * 100)
    parts.push(`敌人HP ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  if (effect.enemyAttackMult !== undefined) {
    const pct = Math.round((effect.enemyAttackMult - 1) * 100)
    parts.push(`敌人攻击 ${pct >= 0 ? '+' : ''}${pct}%`)
  }
  return parts.join(' · ')
}

const TYPE_LABEL: Record<RunModifier['type'], string> = {
  buff: '祝福',
  debuff: '代价',
  curse: '诅咒',
}

function getRiskLevel(modifier: RunModifier): { label: string; cls: string } {
  const e = modifier.effect
  const hasHpPenalty = e.hpMult !== undefined && e.hpMult < 1
  const hasDefPenalty = e.defenseMult !== undefined && e.defenseMult < 1
  const hasEnemyBuff = (e.enemyHpMult ?? 1) > 1 || (e.enemyAttackMult ?? 1) > 1
  if (modifier.type === 'curse' || (hasHpPenalty && e.hpMult! < 0.85)) return { label: '⚠️ 高风险', cls: 'risk-high' }
  if (hasDefPenalty || hasEnemyBuff) return { label: '⚡ 中风险', cls: 'risk-medium' }
  return { label: '✓ 低风险', cls: 'risk-low' }
}

interface ModifierCardProps {
  modifier: RunModifier
  selected: boolean
  onClick: () => void
}

function ModifierCard({ modifier, selected, onClick }: ModifierCardProps) {
  const risk = getRiskLevel(modifier)
  return (
    <div
      className={`run-modifier-card ${modifier.type}${selected ? ' selected' : ''}`}
      onClick={onClick}
    >
      <div className="modifier-card-header">
        <div className="modifier-icon">{modifier.icon}</div>
        <div className={`modifier-type-badge`}>{TYPE_LABEL[modifier.type]}</div>
        <div className={`modifier-risk ${risk.cls}`}>{risk.label}</div>
      </div>
      <div className="modifier-name">{modifier.name}</div>
      <div className="modifier-desc">{modifier.description}</div>
      <div className="modifier-effect">{getEffectSummary(modifier.effect)}</div>
    </div>
  )
}

export default function RunStartScreen() {
  const { dispatch } = useGame()
  const [modifiers] = useState<RunModifier[]>(() => getRandomModifiers(3))
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const handleConfirm = () => {
    const selected = modifiers.find(m => m.id === selectedId) ?? null
    dispatch({ type: 'SELECT_RUN_MODIFIER', modifier: selected })
  }

  const handleSkip = () => {
    dispatch({ type: 'SELECT_RUN_MODIFIER', modifier: null })
  }

  return (
    <div className="run-start-screen">
      <div className="run-start-title">本次修炼——选择命运</div>
      <div className="run-start-sub">从命运之轮中抽取三张牌，选择你的道路</div>

      <div className="run-cards-row">
        {modifiers.map(modifier => (
          <ModifierCard
            key={modifier.id}
            modifier={modifier}
            selected={selectedId === modifier.id}
            onClick={() => setSelectedId(prev => prev === modifier.id ? null : modifier.id)}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button
          className="btn-primary"
          disabled={selectedId === null}
          onClick={handleConfirm}
        >
          确认选择
        </button>
        <button className="run-skip-btn" onClick={handleSkip}>
          纯粹修炼
        </button>
      </div>

      <div style={{ fontSize: '11px', color: 'var(--text-2)', letterSpacing: '0.08em' }}>
        "纯粹修炼"将不附加任何命运效果
      </div>
    </div>
  )
}
