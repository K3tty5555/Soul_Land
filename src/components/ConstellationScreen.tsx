import { useState } from 'react'
import { CONSTELLATIONS } from '../data/constellations'
import { loadConstellationProgress } from '../store/persistentStorage'

const CONSTELLATION_NAMES: Record<string, string> = {
  blue_silver_emperor: '蓝银皇',
  clear_sky_supreme: '昊天至尊',
  shrek_seven: '史莱克七怪',
  sea_god_favor: '海神眷顾',
  god_realm_inheritance: '神界传承',
}

const CONSTELLATION_ICONS: Record<string, string> = {
  blue_silver_emperor: '🌿',
  clear_sky_supreme: '🔨',
  shrek_seven: '⚡',
  sea_god_favor: '🌊',
  god_realm_inheritance: '✨',
}

interface ConstellationScreenProps {
  onBack: () => void
}

export default function ConstellationScreen({ onBack }: ConstellationScreenProps) {
  const [progress] = useState(() => loadConstellationProgress())

  const getProgress = (constellationId: string) =>
    progress.find(p => p.constellationId === constellationId)?.currentLevel ?? 0

  const constellationIds = [...new Set(CONSTELLATIONS.map(c => c.constellationId))]

  return (
    <div className="constellation-screen">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="constellation-title">星际传承</h3>
      <p className="constellation-subtitle">跨越轮回的传承，解锁后永久生效，每次开局均可受益。</p>

      <div className="constellation-list">
        {constellationIds.map(cid => {
          const currentLevel = getProgress(cid)
          const levels = CONSTELLATIONS.filter(c => c.constellationId === cid).sort((a, b) => a.level - b.level)
          return (
            <div key={cid} className="constellation-card">
              <div className="constellation-header">
                <span className="constellation-icon">{CONSTELLATION_ICONS[cid] ?? '⭐'}</span>
                <div>
                  <div className="constellation-name">{CONSTELLATION_NAMES[cid] ?? cid}</div>
                  <div className="constellation-progress">已解锁 {currentLevel}/{levels.length} 阶</div>
                </div>
              </div>
              <div className="constellation-levels">
                {levels.map(lvl => {
                  const unlocked = currentLevel >= lvl.level
                  return (
                    <div key={lvl.level} className={`constellation-level ${unlocked ? 'unlocked' : 'locked'}`}>
                      <div className="level-header">
                        <span className={`level-badge ${unlocked ? 'level-unlocked' : ''}`}>{lvl.level}阶</span>
                        <span className="level-name">{lvl.name}</span>
                        {!unlocked && <span className="level-lock">🔒</span>}
                      </div>
                      <div className="level-desc">{lvl.description}</div>
                      <div className="level-unlock-cond">解锁条件：{lvl.unlockCondition.description}</div>
                      {unlocked && (
                        <div className="level-bonuses">
                          {lvl.passiveBonus.attackPct && <span>⚔️ 攻击 +{Math.round(lvl.passiveBonus.attackPct * 100)}%</span>}
                          {lvl.passiveBonus.defensePct && <span>🛡️ 防御 +{Math.round(lvl.passiveBonus.defensePct * 100)}%</span>}
                          {lvl.passiveBonus.speedPct && <span>💨 速度 +{Math.round(lvl.passiveBonus.speedPct * 100)}%</span>}
                          {lvl.passiveBonus.hpPct && <span>❤️ 生命 +{Math.round(lvl.passiveBonus.hpPct * 100)}%</span>}
                          {lvl.passiveBonus.manaPct && <span>💧 魂力 +{Math.round(lvl.passiveBonus.manaPct * 100)}%</span>}
                          {lvl.passiveBonus.expPct && <span>⭐ 经验 +{Math.round(lvl.passiveBonus.expPct * 100)}%</span>}
                          {lvl.passiveBonus.ringDropPct && <span>💍 魂环 +{Math.round(lvl.passiveBonus.ringDropPct * 100)}%</span>}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
