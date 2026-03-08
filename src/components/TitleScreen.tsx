import { useState } from 'react'
import { useGame } from '../store/gameContext'
import ConstellationScreen from './ConstellationScreen'

export default function TitleScreen() {
  const { dispatch } = useGame()
  const [showConstellations, setShowConstellations] = useState(false)

  if (showConstellations) {
    return <ConstellationScreen onBack={() => setShowConstellations(false)} />
  }

  return (
    <div className="title-screen">
      <div className="title-bg-overlay" />
      <div className="title-scan-overlay" />

      <div className="title-content">
        <div className="title-corner-tl" />

        <div className="title-operator-tag">SOUL_LAND_OPS · v0.2.0</div>

        <div className="title-emblem">☯</div>
        <h1 className="title-main">斗罗大陆</h1>
        <h2 className="title-sub">Soul Land · 武魂觉醒</h2>

        <div className="title-divider">
          <span>✦</span>
          <span>✦</span>
          <span>✦</span>
        </div>

        <p className="title-quote">
          "这个世界没有魔法，没有斗气，没有武术，
          <br />
          唯有武魂。"
        </p>

        <div className="title-intro">
          <div className="intro-item">
            <span className="intro-icon">⚔️</span>
            <span>回合制战斗</span>
          </div>
          <div className="intro-item">
            <span className="intro-icon">💍</span>
            <span>猎杀魂兽·夺取魂环</span>
          </div>
          <div className="intro-item">
            <span className="intro-icon">✨</span>
            <span>五种武魂，各有路数</span>
          </div>
        </div>

        <button
          className="btn-start"
          onClick={() => dispatch({ type: 'START_GAME' })}
        >
          开始修炼
        </button>

        <button
          className="btn-secondary constellation-btn"
          onClick={() => setShowConstellations(true)}
        >
          ✨ 星际传承
        </button>

        <div className="title-corner-br" />
      </div>
    </div>
  )
}
