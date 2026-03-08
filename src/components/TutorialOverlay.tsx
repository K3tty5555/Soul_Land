import { useState } from 'react'

const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    title: '踏入斗罗大陆',
    content: '欢迎来到魂师修炼之路。每一次修炼（Run）都是独立的冒险，死亡意味着一切重来。',
    highlight: null,
  },
  {
    id: 'explore',
    title: '探索地图',
    content: '选择【猎杀魂兽】进入战斗，获得经验和魂环。每层只有有限的休息次数，合理分配体力。',
    highlight: '.map-cell.hunt-cell',
  },
  {
    id: 'quests',
    title: '完成任务',
    content: '左侧任务面板显示当前目标。完成任务可获得额外经验，是快速成长的捷径。',
    highlight: '.quest-panel',
  },
  {
    id: 'battle',
    title: '回合制战斗',
    content: '战斗按速度决定先手。技能有魂力消耗和冷却时间，普通攻击无消耗无冷却，是底线手段。',
    highlight: null,
  },
  {
    id: 'rings',
    title: '魂环系统',
    content: '击败魂兽后有概率掉落魂环，魂环赋予强力技能。魂环的颜色代表年份：白<黄<紫<黑。',
    highlight: null,
  },
]

export default function TutorialOverlay({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)
  const current = TUTORIAL_STEPS[step]
  const isLast = step === TUTORIAL_STEPS.length - 1

  const next = () => {
    if (isLast) {
      localStorage.setItem('soulland_tutorial_done', '1')
      onDone()
    } else {
      setStep(s => s + 1)
    }
  }

  return (
    <div className="tutorial-overlay">
      <div className="tutorial-card">
        <div className="tutorial-step-indicator">
          {TUTORIAL_STEPS.map((_, i) => (
            <div key={i} className={`tutorial-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
          ))}
        </div>
        <div className="tutorial-title">{current.title}</div>
        <div className="tutorial-content">{current.content}</div>
        <div className="tutorial-actions">
          <button className="tutorial-skip" onClick={() => { localStorage.setItem('soulland_tutorial_done', '1'); onDone() }}>
            跳过引导
          </button>
          <button className="btn-primary" onClick={next}>
            {isLast ? '开始修炼 →' : '下一步'}
          </button>
        </div>
      </div>
    </div>
  )
}
