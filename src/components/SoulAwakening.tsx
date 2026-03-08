import { useState } from 'react'
import { useGame, SOUL_SPIRITS } from '../store/gameContext'
import type { SoulSpirit } from '../types/game'
import { ELEMENT_COLOR, ELEMENT_LABEL } from '../utils/gameUtils'
import { isSpiritUnlocked, HERITAGE_SPIRITS } from '../data/heritage'

export default function SoulAwakening() {
  const { dispatch } = useGame()
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<SoulSpirit | null>(null)
  const [step, setStep] = useState<'name' | 'spirit' | 'confirm'>('name')

  const handleNameSubmit = () => {
    if (name.trim().length < 1) return
    setStep('spirit')
  }

  const handleConfirm = () => {
    if (!selected) return
    dispatch({ type: 'AWAKEN', name: name.trim(), spiritId: selected.id })
  }

  return (
    <div className="awakening-screen">
      <div className="awakening-header">
        <div className="awakening-corner-decoration" />
        <h2 className="awakening-title">武魂觉醒仪式</h2>
        <p className="awakening-subtitle">六岁·霍雨浩圣学院·觉醒大厅</p>
      </div>

      {step === 'name' && (
        <div className="awakening-step">
          <div className="step-lore">
            <p>六岁，每个孩子都要来这里一次。</p>
            <p>魂导仪亮起的那一刻，你就知道自己是什么了。</p>
          </div>
          <div className="name-input-group">
            <label>你的名字是？</label>
            <input
              className="name-input"
              type="text"
              placeholder="输入角色名..."
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
              maxLength={10}
              autoFocus
            />
            <button
              className="btn-primary"
              onClick={handleNameSubmit}
              disabled={name.trim().length < 1}
            >
              确认
            </button>
          </div>
        </div>
      )}

      {step === 'spirit' && (
        <div className="awakening-step">
          <div className="step-lore">
            <p>把手放上去，别想太多。武魂自己会出来的。</p>
          </div>
          <div className="spirit-grid">
            {SOUL_SPIRITS.map(spirit => {
              const unlocked = isSpiritUnlocked(spirit.id)
              const heritageInfo = HERITAGE_SPIRITS.find(h => h.spiritId === spirit.id)
              const isHeritageSpirit = !!heritageInfo
              return (
                <div
                  key={spirit.id}
                  className={`spirit-card ${selected?.id === spirit.id ? 'selected' : ''} ${!unlocked ? 'spirit-locked' : ''}`}
                  onClick={() => unlocked && setSelected(spirit)}
                  title={!unlocked ? `得分超过 ${heritageInfo?.scoreThreshold ?? 0} 后解锁` : undefined}
                >
                  <div className="spirit-card-accent" />
                  {isHeritageSpirit && unlocked && (
                    <div className="spirit-heritage-badge" title="传承解锁武魂">传承</div>
                  )}
                  <div className="spirit-icon">{unlocked ? spirit.icon : '🔒'}</div>
                  <div className="spirit-name">{spirit.name}</div>
                  {!unlocked && heritageInfo && (
                    <div className="spirit-lock-hint">得分达 {heritageInfo.scoreThreshold} 后解锁</div>
                  )}
                  {unlocked && (
                    <>
                      <div
                        className="spirit-element"
                        style={{ color: ELEMENT_COLOR[spirit.element] }}
                      >
                        {ELEMENT_LABEL[spirit.element]}
                      </div>
                      <div className="spirit-desc">{spirit.description}</div>
                      <div className="spirit-stats">
                        <span title="攻击">⚔️ {spirit.baseStats.attack}</span>
                        <span title="防御">🛡️ {spirit.baseStats.defense}</span>
                        <span title="速度">💨 {spirit.baseStats.speed}</span>
                      </div>
                      <div className="spirit-skill-preview">
                        <span className="skill-tag">天赋技能：{spirit.innateSkill.name}</span>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
          {selected && (
            <div className="spirit-detail">
              <blockquote className="spirit-lore">"{selected.lore}"</blockquote>
              <button className="btn-primary" onClick={() => setStep('confirm')}>
                选择 {selected.icon} {selected.name}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'confirm' && selected && (
        <div className="awakening-step confirm-step">
          <div className="awakening-flash">
            <div className="spirit-big-icon">{selected.icon}</div>
            <h3>武魂觉醒！</h3>
            <h2>{selected.name}</h2>
            <p className="confirm-rank">初始魂力：10级 · 魂士</p>
            <div className="confirm-skill">
              <span>天赋技能：</span>
              <strong>{selected.innateSkill.name}</strong>
              <p>{selected.innateSkill.description}</p>
            </div>
            <div className="confirm-lore">
              <p>{name}，路是你自己走的。</p>
              <p>魂环要靠猎，等级要靠练，没有捷径。</p>
            </div>
            <button className="btn-start" onClick={handleConfirm}>
              踏上修炼之路 →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
