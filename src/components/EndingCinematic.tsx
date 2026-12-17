import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import type { DrawReason, GameResult } from '../types/chess'
import { formatDrawReason } from '../chess/gameController'
import { CinematicVideoPlayer } from './CinematicVideoPlayer'

interface EndingCinematicProps {
  result: Exclude<GameResult, null>
  drawReason: DrawReason | null
  moveCount: number
  onPlayAgain: () => void
}

export function EndingCinematic({
  result,
  drawReason,
  moveCount,
  onPlayAgain,
}: EndingCinematicProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!cardRef.current) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 24, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' },
      )
    }, cardRef)

    return () => ctx.revert()
  }, [result])

  const isWin = result === 'win'
  const isLoss = result === 'loss'

  return (
    <div className="result-overlay" role="dialog" aria-modal="true" aria-label="Match Result">
      <div ref={cardRef} className={`result-card ${result}`}>
        <div className="eyebrow">
          EARTH-616 // {isWin ? 'ENDING A: VICTORY' : isLoss ? 'ENDING B: DEFEAT' : 'STALEMATE PROTOCOL'}
        </div>

        {result !== 'draw' ? (
          <CinematicVideoPlayer scene={isWin ? 'victory' : 'defeat'} />
        ) : (
          <div className="comic-panel-frame ending-panel">
            <svg viewBox="0 0 520 150" className="comic-scene-svg" aria-hidden="true">
              <rect width="520" height="150" fill="#131611" />
              <circle cx="260" cy="75" r="42" fill="none" stroke="#d8b75d" strokeWidth="3" strokeDasharray="8 6" />
              <text x="260" y="81" textAnchor="middle" fill="#d8b75d" fontSize="24" fontWeight="900">
                ½ - ½
              </text>
            </svg>
          </div>
        )}

        <h2>
          {isWin ? 'DOOM IS DOWN.' : isLoss ? 'DOOM PREVAILS.' : 'A TEMPORARY TRUCE.'}
        </h2>
        <p>
          {isWin
            ? 'The Latverian stasis prism shatters in a burst of bio-electric venom. Miles Morales leaps free—Doomstadt’s master has been outplayed.'
            : isLoss
              ? 'Doom’s iron gauntlet claims the final square. Miles Morales remains sealed inside the citadel prism. Rewind the timeline and strike back.'
              : `${drawReason ? formatDrawReason(drawReason) : 'Neither side prevailed.'} Miles remains in stasis until a decisive victor emerges.`}
        </p>

        <div className="result-meta">
          <span>TOTAL PLIES: {moveCount}</span>
          <span>MILES STATUS: {isWin ? 'RESCUED' : 'CAPTURED'}</span>
        </div>

        <button type="button" className="primary-button" onClick={onPlayAgain}>
          {isWin ? 'PLAY ANOTHER MATCH' : 'CHALLENGE DOOM AGAIN'}
        </button>
      </div>
    </div>
  )
}
