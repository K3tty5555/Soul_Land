import { describe, it, expect } from 'vitest'
import type { SoulBone, SoulBoneEquipment } from '../../types/game'

// 魂骨被动属性汇总
function calcBonePassives(bones: SoulBoneEquipment): {
  attack: number; defense: number; speed: number; maxHp: number; maxMana: number
} {
  const result = { attack: 0, defense: 0, speed: 0, maxHp: 0, maxMana: 0 }
  for (const bone of Object.values(bones)) {
    if (!bone) continue
    result.attack += bone.passiveStats.attack ?? 0
    result.defense += bone.passiveStats.defense ?? 0
    result.speed += bone.passiveStats.speed ?? 0
    result.maxHp += bone.passiveStats.maxHp ?? 0
    result.maxMana += bone.passiveStats.maxMana ?? 0
  }
  return result
}

describe('魂骨属性计算', () => {
  const mockBone: SoulBone = {
    id: 'test_bone',
    name: '测试魂骨',
    description: '测试用',
    slot: 'head',
    sourceEnemyId: 'test_enemy',
    sourceName: '测试魂兽',
    rarity: 'rare',
    icon: '🦴',
    passiveStats: { attack: 20, defense: 10 },
  }

  it('单块魂骨属性正确汇总', () => {
    const bones: SoulBoneEquipment = { head: mockBone }
    const passives = calcBonePassives(bones)
    expect(passives.attack).toBe(20)
    expect(passives.defense).toBe(10)
    expect(passives.speed).toBe(0)
  })

  it('多块魂骨属性叠加', () => {
    const bone2: SoulBone = { ...mockBone, id: 'test_bone2', slot: 'torso', passiveStats: { attack: 15, speed: 8 } }
    const bones: SoulBoneEquipment = { head: mockBone, torso: bone2 }
    const passives = calcBonePassives(bones)
    expect(passives.attack).toBe(35)
    expect(passives.speed).toBe(8)
  })

  it('空槽不影响计算', () => {
    const bones: SoulBoneEquipment = {}
    const passives = calcBonePassives(bones)
    expect(passives.attack).toBe(0)
  })
})
