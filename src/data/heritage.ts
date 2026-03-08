// 传承解锁系统
// 根据分数解锁特定武魂，让死亡有意义

export interface HeritageUnlock {
  spiritId: string
  name: string
  scoreThreshold: number
  description: string
  icon: string
}

// 传承武魂列表（满足阈值时解锁）
// 其余武魂默认已解锁
export const HERITAGE_SPIRITS: HeritageUnlock[] = [
  {
    spiritId: 'clear_sky_hammer',
    name: '昊天锤',
    scoreThreshold: 200,
    description: '昊天宗的传承之锤。分数超过 200 时，其锻骨之道才向你敞开。',
    icon: '🔨',
  },
  {
    spiritId: 'white_tiger',
    name: '白虎',
    scoreThreshold: 500,
    description: '变异白虎，百年一遇。凡人说这是天命，但天命得自己挣来。',
    icon: '🐯',
  },
  {
    spiritId: 'fire_phoenix',
    name: '火凤凰',
    scoreThreshold: 1000,
    description: '邪火凤凰，焚天之焰。唯有经历过足够多的败局，才有资格驾驭这把火。',
    icon: '🦅',
  },
]

// 默认解锁的武魂（无需分数）
export const DEFAULT_UNLOCKED_SPIRITS = ['blue_silver_grass', 'seven_treasures']

const HERITAGE_KEY = 'soulland_heritage'

export function loadHeritage(): string[] {
  try {
    const raw = localStorage.getItem(HERITAGE_KEY)
    if (!raw) return [...DEFAULT_UNLOCKED_SPIRITS]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [...DEFAULT_UNLOCKED_SPIRITS]
    // 确保默认武魂始终在列表中
    const set = new Set<string>([...DEFAULT_UNLOCKED_SPIRITS, ...parsed])
    return Array.from(set)
  } catch {
    return [...DEFAULT_UNLOCKED_SPIRITS]
  }
}

export function saveHeritage(unlockedIds: string[]): void {
  try {
    localStorage.setItem(HERITAGE_KEY, JSON.stringify(unlockedIds))
  } catch {}
}

/** 根据分数检查新解锁了哪些武魂，返回本次新解锁的武魂列表 */
export function checkAndUnlockHeritage(score: number): { newUnlocks: HeritageUnlock[]; allUnlocked: string[] } {
  const current = loadHeritage()
  const currentSet = new Set(current)
  const newUnlocks: HeritageUnlock[] = []

  for (const h of HERITAGE_SPIRITS) {
    if (!currentSet.has(h.spiritId) && score >= h.scoreThreshold) {
      currentSet.add(h.spiritId)
      newUnlocks.push(h)
    }
  }

  const allUnlocked = Array.from(currentSet)
  if (newUnlocks.length > 0) {
    saveHeritage(allUnlocked)
  }

  return { newUnlocks, allUnlocked }
}

export function isSpiritUnlocked(spiritId: string): boolean {
  return loadHeritage().includes(spiritId)
}
