import type { ZoneProgress, FactionReputationMap, ConstellationProgress, ZoneId, FactionId, ConstellationId } from '../types/game'

const KEYS = {
  ZONE_PROGRESS: 'soulland_zone_progress',
  FACTION_REP: 'soulland_faction_rep',
  CONSTELLATION: 'soulland_constellation',
  HERITAGE: 'soulland_highscores', // 现有 key 保持兼容
}

// ── 区域进度 ──
export function loadZoneProgress(): ZoneProgress[] {
  try {
    const raw = localStorage.getItem(KEYS.ZONE_PROGRESS)
    if (!raw) return [{ zoneId: 'spirit_forest', unlocked: true, completed: false, chaptersCompleted: [], highestFloor: 0 }]
    return JSON.parse(raw) as ZoneProgress[]
  } catch {
    return [{ zoneId: 'spirit_forest', unlocked: true, completed: false, chaptersCompleted: [], highestFloor: 0 }]
  }
}

export function saveZoneProgress(progress: ZoneProgress[]): void {
  try { localStorage.setItem(KEYS.ZONE_PROGRESS, JSON.stringify(progress)) } catch { /* ignore */ }
}

export function markZoneCompleted(zoneId: ZoneId): void {
  const progress = loadZoneProgress()
  const existing = progress.find(p => p.zoneId === zoneId)
  if (existing) {
    existing.completed = true
  } else {
    progress.push({ zoneId, unlocked: true, completed: true, chaptersCompleted: [], highestFloor: 99 })
  }
  saveZoneProgress(progress)
}

export function unlockZone(zoneId: ZoneId): void {
  const progress = loadZoneProgress()
  if (!progress.find(p => p.zoneId === zoneId)) {
    progress.push({ zoneId, unlocked: true, completed: false, chaptersCompleted: [], highestFloor: 0 })
    saveZoneProgress(progress)
  }
}

// ── 势力好感度 ──
const DEFAULT_FACTION_REP: FactionReputationMap = {
  federation: 0,
  shrek_academy: 0,
  tang_sect: 0,
  holy_spirit_star: 0,
  sea_god_island: 0,
}

export function loadFactionRep(): FactionReputationMap {
  try {
    const raw = localStorage.getItem(KEYS.FACTION_REP)
    if (!raw) return { ...DEFAULT_FACTION_REP }
    return { ...DEFAULT_FACTION_REP, ...JSON.parse(raw) } as FactionReputationMap
  } catch {
    return { ...DEFAULT_FACTION_REP }
  }
}

export function saveFactionRep(rep: FactionReputationMap): void {
  try { localStorage.setItem(KEYS.FACTION_REP, JSON.stringify(rep)) } catch { /* ignore */ }
}

export function applyFactionRepChanges(
  base: FactionReputationMap,
  changes: Partial<FactionReputationMap>
): FactionReputationMap {
  const result = { ...base }
  for (const [key, delta] of Object.entries(changes)) {
    const factionId = key as FactionId
    result[factionId] = Math.max(-100, Math.min(100, (result[factionId] ?? 0) + (delta ?? 0)))
  }
  return result
}

// ── 星际体系 ──
export function loadConstellationProgress(): ConstellationProgress[] {
  try {
    const raw = localStorage.getItem(KEYS.CONSTELLATION)
    if (!raw) return []
    return JSON.parse(raw) as ConstellationProgress[]
  } catch {
    return []
  }
}

export function saveConstellationProgress(progress: ConstellationProgress[]): void {
  try { localStorage.setItem(KEYS.CONSTELLATION, JSON.stringify(progress)) } catch { /* ignore */ }
}

export function unlockConstellation(constellationId: ConstellationId, level: 1 | 2 | 3): void {
  const progress = loadConstellationProgress()
  const existing = progress.find(p => p.constellationId === constellationId)
  if (existing) {
    if (level > existing.currentLevel) existing.currentLevel = level
  } else {
    progress.push({ constellationId, currentLevel: level })
  }
  saveConstellationProgress(progress)
}

// ── 高分榜（兼容现有 heritage.ts 的逻辑）──
export function loadHighscores(): number[] {
  try {
    const raw = localStorage.getItem(KEYS.HERITAGE)
    if (!raw) return []
    return JSON.parse(raw) as number[]
  } catch {
    return []
  }
}

export function saveHighscore(score: number): void {
  try {
    const scores = loadHighscores()
    scores.push(score)
    scores.sort((a, b) => b - a)
    localStorage.setItem(KEYS.HERITAGE, JSON.stringify([...new Set(scores)].slice(0, 10)))
  } catch { /* ignore */ }
}
