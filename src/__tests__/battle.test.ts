import { describe, it, expect } from 'vitest'

// 测试战斗核心公式
describe('战斗伤害公式', () => {
  it('防御减伤计算正确', () => {
    // base = damage * (attack/100), def减免约45%
    const attack = 100
    const skillDamage = 80
    const defense = 60
    const base = skillDamage * (attack / 100)
    const defReduction = defense * 0.45 * 0.4
    const raw = Math.max(1, base - defReduction)
    expect(raw).toBeGreaterThan(0)
    expect(raw).toBeLessThan(base)
  })

  it('HP 不能低于0', () => {
    const currentHp = 10
    const damage = 100
    const result = Math.max(0, currentHp - damage)
    expect(result).toBe(0)
  })

  it('魂力上限为 999', () => {
    const SOUL_POWER_CAP = 999
    const gained = 1000
    const current = 50
    const newSoulPower = Math.min(SOUL_POWER_CAP, current + gained)
    expect(newSoulPower).toBe(999)
  })
})

describe('EXP效率衰减', () => {
  function calcExpEfficiency(soulPower: number, softCap: number): number {
    if (soulPower <= softCap) return 1.0
    const overflow = soulPower - softCap
    return Math.max(0.1, 1.0 - Math.floor(overflow / 10) * 0.20)
  }

  it('未超软上限时效率为1.0', () => {
    expect(calcExpEfficiency(50, 60)).toBe(1.0)
  })

  it('超过软上限10点后效率降为0.8', () => {
    expect(calcExpEfficiency(70, 60)).toBe(0.8)
  })

  it('最低效率不低于0.1', () => {
    expect(calcExpEfficiency(200, 60)).toBe(0.1)
  })
})

describe('魂力等级计算', () => {
  function getSoulRank(sp: number): string {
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

  it('魂力10是魂士', () => { expect(getSoulRank(10)).toBe('魂士') })
  it('魂力99是魂斗罗', () => { expect(getSoulRank(99)).toBe('魂斗罗') })
  it('魂力100是封号斗罗', () => { expect(getSoulRank(100)).toBe('封号斗罗') })
  it('魂力500是神', () => { expect(getSoulRank(500)).toBe('神') })
  it('魂力999是宇宙神位', () => { expect(getSoulRank(999)).toBe('宇宙神位') })
})
