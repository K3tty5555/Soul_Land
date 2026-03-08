import { useState } from 'react'
import { useGame } from '../store/gameContext'
import { SOUL_DEVICES, MATERIALS } from '../data/soulDevices'

const RARITY_COLOR: Record<string, string> = {
  basic: '#9ca3af',
  advanced: '#60a5fa',
  rare: '#c084fc',
  masterwork: '#f59e0b',
}

const RARITY_LABEL: Record<string, string> = {
  basic: '基础',
  advanced: '精良',
  rare: '稀有',
  masterwork: '极品',
}

const SLOT_LABEL: Record<string, string> = {
  weapon: '武器',
  armor: '防具',
  auxiliary: '辅助',
}

interface SoulDeviceWorkshopProps {
  onBack: () => void
}

export default function SoulDeviceWorkshop({ onBack }: SoulDeviceWorkshopProps) {
  const { state, dispatch } = useGame()
  const [tab, setTab] = useState<'craft' | 'equipped'>('craft')
  const materials = state.deviceMaterials
  const equipped = state.soulDevices

  const getMaterialCount = (materialId: string): number =>
    materials.filter(m => m.id === materialId).length

  const canCraft = (deviceId: string): boolean => {
    const device = SOUL_DEVICES.find(d => d.id === deviceId)
    if (!device) return false
    return device.recipe.every(req => getMaterialCount(req.materialId) >= req.quantity)
  }

  const handleCraft = (deviceId: string) => {
    const device = SOUL_DEVICES.find(d => d.id === deviceId)
    if (!device || !canCraft(deviceId)) return
    dispatch({ type: 'CONSUME_MATERIALS', recipe: device.recipe })
    dispatch({ type: 'EQUIP_SOUL_DEVICE', device })
  }

  return (
    <div className="workshop-panel">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h3 className="panel-title">魂导器工坊</h3>
      <p className="panel-subtitle">使用材料合成魂导器，强化战斗能力。</p>

      <div className="workshop-tabs">
        <button className={`tab-btn ${tab === 'craft' ? 'active' : ''}`} onClick={() => setTab('craft')}>合成</button>
        <button className={`tab-btn ${tab === 'equipped' ? 'active' : ''}`} onClick={() => setTab('equipped')}>已装备</button>
      </div>

      {tab === 'craft' && (
        <>
          <div className="materials-section">
            <div className="section-label">持有材料</div>
            {materials.length === 0 ? (
              <p className="empty-hint">尚无材料，在唐门及更高区域战斗可获得</p>
            ) : (
              <div className="material-list">
                {MATERIALS.filter(m => getMaterialCount(m.id) > 0).map(m => (
                  <div key={m.id} className="material-item">
                    <span>{m.icon}</span>
                    <span>{m.name}</span>
                    <span className="material-count">×{getMaterialCount(m.id)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="device-list">
            {SOUL_DEVICES.map(device => {
              const craftable = canCraft(device.id)
              return (
                <div key={device.id} className={`device-card ${craftable ? 'craftable' : ''}`}>
                  <div className="device-header">
                    <span className="device-icon">{device.icon}</span>
                    <div>
                      <div className="device-name" style={{ color: RARITY_COLOR[device.rarity] }}>
                        {device.name}
                        <span className="device-slot-tag">[{SLOT_LABEL[device.slot]}]</span>
                        <span className="device-rarity-tag">{RARITY_LABEL[device.rarity]}</span>
                      </div>
                      <div className="device-desc">{device.description}</div>
                    </div>
                  </div>
                  <div className="device-recipe">
                    {device.recipe.map(req => {
                      const mat = MATERIALS.find(m => m.id === req.materialId)
                      const have = getMaterialCount(req.materialId)
                      return (
                        <span key={req.materialId} className={`recipe-item ${have >= req.quantity ? 'have' : 'missing'}`}>
                          {mat?.icon} {mat?.name} {have}/{req.quantity}
                        </span>
                      )
                    })}
                  </div>
                  {device.passiveStats && (
                    <div className="device-stats">
                      {device.passiveStats.attack && <span>⚔️ +{device.passiveStats.attack}</span>}
                      {device.passiveStats.defense && <span>🛡️ +{device.passiveStats.defense}</span>}
                      {device.passiveStats.speed && <span>💨 +{device.passiveStats.speed}</span>}
                      {device.passiveStats.maxHp && <span>❤️ +{device.passiveStats.maxHp}</span>}
                      {device.passiveStats.maxMana && <span>💧 +{device.passiveStats.maxMana}</span>}
                      {device.passiveStats.critRate && <span>💥 暴击 +{Math.round(device.passiveStats.critRate * 100)}%</span>}
                    </div>
                  )}
                  {device.passiveDescription && <div className="device-passive">{device.passiveDescription}</div>}
                  <button
                    className={`btn-primary device-craft-btn ${!craftable ? 'disabled' : ''}`}
                    disabled={!craftable}
                    onClick={() => handleCraft(device.id)}
                  >
                    {craftable ? '合成' : '材料不足'}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {tab === 'equipped' && (
        <div className="equipped-devices">
          {Object.keys(equipped).length === 0 ? (
            <p className="empty-hint">尚未装备任何魂导器</p>
          ) : (
            Object.values(equipped).map(device => (
              <div key={device.id} className="device-card equipped">
                <div className="device-header">
                  <span className="device-icon">{device.icon}</span>
                  <div>
                    <div className="device-name" style={{ color: RARITY_COLOR[device.rarity] }}>
                      {device.name} <span className="device-slot-tag">[{SLOT_LABEL[device.slot]}]</span>
                    </div>
                    <div className="device-desc">{device.description}</div>
                  </div>
                </div>
                {device.passiveDescription && <div className="device-passive">{device.passiveDescription}</div>}
                <button
                  className="btn-secondary"
                  onClick={() => dispatch({ type: 'UNEQUIP_SOUL_DEVICE', slot: device.slot })}
                >
                  卸下
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
