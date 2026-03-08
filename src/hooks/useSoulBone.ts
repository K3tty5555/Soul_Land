import type { SoulBone, SoulBoneEquipment, SoulBoneSet, Character } from '../types/game'
import { SOUL_BONE_SETS } from '../data/soulBones'

// 计算所有已装备魂骨的被动属性总和
export function calcBonePassives(bones: SoulBoneEquipment): {
  attack: number
  defense: number
  speed: number
  maxHp: number
  maxMana: number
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

// 检查是否激活套装效果
export function checkSetBonus(bones: SoulBoneEquipment): SoulBoneSet | null {
  const equippedIds = Object.values(bones)
    .filter((b): b is SoulBone => b !== undefined)
    .map(b => b.id)

  for (const set of SOUL_BONE_SETS) {
    if (set.requiredBones.every(id => equippedIds.includes(id))) {
      return set
    }
  }
  return null
}

// 将魂骨被动 bake 进角色属性
export function applyBonesToCharacter(player: Character, bones: SoulBoneEquipment): Character {
  const passives = calcBonePassives(bones)
  const set = checkSetBonus(bones)

  let extraAttack = passives.attack
  let extraDefense = passives.defense
  let extraSpeed = passives.speed
  let extraHp = passives.maxHp
  let extraMana = passives.maxMana

  if (set) {
    extraAttack += set.setBonusStats.attack ?? 0
    extraDefense += set.setBonusStats.defense ?? 0
    extraSpeed += set.setBonusStats.speed ?? 0
    extraHp += set.setBonusStats.maxHp ?? 0
  }

  // 收集魂骨主动技能
  const boneSkills = Object.values(bones)
    .filter((b): b is SoulBone => b !== undefined && b.activeSkill !== undefined)
    .map(b => ({ ...b.activeSkill!, currentCooldown: 0 }))

  if (set?.setBonusSkill) {
    boneSkills.push({ ...set.setBonusSkill, currentCooldown: 0 })
  }

  // 过滤掉已有的魂骨技能，避免重复
  const existingSkillIds = new Set(player.skills.map(s => s.id))
  const newSkills = boneSkills.filter(s => !existingSkillIds.has(s.id))

  return {
    ...player,
    attack: player.attack + extraAttack,
    defense: player.defense + extraDefense,
    speed: player.speed + extraSpeed,
    maxHp: player.maxHp + extraHp,
    currentHp: Math.min(player.currentHp + extraHp, player.maxHp + extraHp),
    maxMana: player.maxMana + extraMana,
    currentMana: Math.min(player.currentMana + extraMana, player.maxMana + extraMana),
    skills: [...player.skills, ...newSkills],
  }
}

// 从角色中移除魂骨属性（卸下时使用）
export function removeBoneFromCharacter(player: Character, bone: SoulBone): Character {
  const passives = bone.passiveStats
  const skillIds = new Set([
    bone.activeSkill?.id,
  ].filter(Boolean) as string[])

  return {
    ...player,
    attack: player.attack - (passives.attack ?? 0),
    defense: player.defense - (passives.defense ?? 0),
    speed: player.speed - (passives.speed ?? 0),
    maxHp: player.maxHp - (passives.maxHp ?? 0),
    currentHp: Math.min(player.currentHp, player.maxHp - (passives.maxHp ?? 0)),
    maxMana: player.maxMana - (passives.maxMana ?? 0),
    currentMana: Math.min(player.currentMana, player.maxMana - (passives.maxMana ?? 0)),
    skills: player.skills.filter(s => !skillIds.has(s.id)),
  }
}
