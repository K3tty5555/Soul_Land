import { GameProvider, useGame } from './store/gameContext'
import TitleScreen from './components/TitleScreen'
import RunStartScreen from './components/RunStartScreen'
import SoulAwakening from './components/SoulAwakening'
import ExploreScreen from './components/ExploreScreen'
import ZoneSelectScreen from './components/ZoneSelectScreen'
import { checkAndUnlockHeritage, type HeritageUnlock } from './data/heritage'
import './index.css'

function GameRouter() {
  const { state, dispatch } = useGame()

  switch (state.phase) {
    case 'title':
      return <TitleScreen />
    case 'run_start':
      return <RunStartScreen />
    case 'awakening':
      return <SoulAwakening />
    case 'zone_select':
      return <ZoneSelectScreen onBack={() => dispatch({ type: 'SET_PHASE', phase: 'explore' })} />
    case 'explore':
    case 'battle':
      return <ExploreScreen />
    case 'gameover': {
      const isVictory = state.gameOverVictory
      const rs = state.runStats
      let highScores: number[] = []
      try { highScores = JSON.parse(localStorage.getItem('soulland_highscores') ?? '[]') } catch {}

      // 传承解锁检查（副作用在渲染路径里只执行一次，用 let 缓存）
      let newUnlocks: HeritageUnlock[] = []
      if (rs && rs.score > 0) {
        const result = checkAndUnlockHeritage(rs.score)
        newUnlocks = result.newUnlocks
      }

      return (
        <div className="gameover-screen">
          <div className="gameover-content">
            <div className="gameover-icon">{isVictory ? '⚡' : '💀'}</div>
            <h2 className={isVictory ? 'gameover-victory' : 'gameover-defeat'}>
              {isVictory ? '封号斗罗' : '魂断大陆'}
            </h2>
            <p className="gameover-subtitle">
              {isVictory ? '走到了这片大陆最强的位置，但路是自己一步步趟出来的。' : '修炼之路从不平坦，这次的败局不是终点。'}
            </p>
            {rs && (
              <div className="gameover-stats">
                <div className="go-stat"><span>最终得分</span><span className="go-val">{rs.score}</span></div>
                <div className="go-stat"><span>通关层数</span><span className="go-val">{rs.floorsCleared}</span></div>
                <div className="go-stat"><span>击败魂兽</span><span className="go-val">{rs.enemiesKilled}</span></div>
                <div className="go-stat"><span>累计伤害</span><span className="go-val">{rs.damageDealt}</span></div>
                <div className="go-stat"><span>魂环收集</span><span className="go-val">{rs.ringsCollected}</span></div>
                <div className="go-stat"><span>战斗回合</span><span className="go-val">{rs.turnsPlayed}</span></div>
              </div>
            )}
            {newUnlocks.length > 0 && (
              <div className="heritage-unlocks">
                <div className="heritage-title">传承解锁</div>
                {newUnlocks.map(h => (
                  <div key={h.spiritId} className="heritage-item">
                    <span className="heritage-icon">{h.icon}</span>
                    <div>
                      <div className="heritage-name">{h.name} 已解锁</div>
                      <div className="heritage-desc">{h.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {highScores.length > 0 && (
              <div className="gameover-highscores">
                <div className="go-scores-title">最高分记录</div>
                {highScores.slice(0, 5).map((s, i) => (
                  <div key={i} className="go-score-row">
                    <span>#{i + 1}</span><span>{s}</span>
                  </div>
                ))}
              </div>
            )}
            <button className="btn-start" onClick={() => window.location.reload()}>
              重新修炼
            </button>
          </div>
        </div>
      )
    }
    default:
      return <TitleScreen />
  }
}

export default function App() {
  return (
    <GameProvider>
      <div className="app-container">
        <GameRouter />
      </div>
    </GameProvider>
  )
}
