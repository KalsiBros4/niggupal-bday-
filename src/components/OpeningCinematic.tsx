import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { DIFFICULTY_CONFIGS, type DifficultyLevel } from '../types/chess'
import type { EngineStatus } from '../engine/stockfishWorker'
import { CinematicVideoPlayer } from './CinematicVideoPlayer'
import { DoomPortrait } from './DoomPortrait'

interface OpeningCinematicProps {
  engineStatus: EngineStatus
  difficulty: DifficultyLevel
  onSelectDifficulty: (level: DifficultyLevel) => void
  onStartBattle: () => void
}

const DIFFICULTIES: DifficultyLevel[] = [1200, 1500, 1800, 2000]

export function OpeningCinematic({
  engineStatus,
  difficulty,
  onSelectDifficulty,
  onStartBattle,
}: OpeningCinematicProps) {
  const [beat, setBeat] = useState<'capture' | 'challenge'>('capture')
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!cardRef.current) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' },
      )
    }, cardRef)

    return () => ctx.revert()
  }, [beat])

  return (
    <div className="intro-overlay" role="dialog" aria-modal="true" aria-label="Opening Cinematic">
      <div ref={cardRef} className="intro-card">
        <div className="intro-topbar">
          <span className="intro-kicker">EARTH-616 // DOOMSTADT CITADEL // URGENT TRANSMISSION</span>
          {beat === 'capture' && (
            <button type="button" className="skip-link" onClick={() => setBeat('challenge')}>
              SKIP CINEMATIC →
            </button>
          )}
        </div>

        {beat === 'capture' ? (
          <div className="cinematic-beat">
            <CinematicVideoPlayer
              scene="intro"
              onComplete={() => setBeat('challenge')}
            />

            <div className="intro-title">
              DOOMSDAY<span>:</span>
              <br />
              <em>THE FINAL GAMBIT</em>
            </div>
            <p className="intro-threat">“ONE GAME OF CHESS, MORTAL. WIN, AND THE SPIDER WALKS FREE.”</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => setBeat('challenge')}
            >
              ENTER THE ARENA →
            </button>
          </div>
        ) : (
          <div className="cinematic-beat">
            <div className="intro-title small-title">
              CHOOSE YOUR <em>ADVERSARY</em>
            </div>
            <div className="intro-rule" />
            <p>
              Your side (White or Black) is randomly assigned when the match begins. Choose which
              incarnation of Doom you dare face—difficulty is locked once battle starts:
            </p>

            <div className="difficulty-grid" role="radiogroup" aria-label="Select adversary tier">
              {DIFFICULTIES.map((lvl) => {
                const cfg = DIFFICULTY_CONFIGS[lvl]
                const active = difficulty === lvl
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`difficulty-option ${active ? 'active' : ''}`}
                    onClick={() => onSelectDifficulty(lvl)}
                  >
                    <div className="diff-header">
                      <DoomPortrait difficulty={lvl} variant="avatar" />
                      <div className="diff-top-meta">
                        <strong>{cfg.codename}</strong>
                        <span>{cfg.tierTag}</span>
                      </div>
                    </div>
                    <small>{cfg.description}</small>
                  </button>
                )
              })}
            </div>

            <div className="intro-bottom">
              <span>SIDE: RANDOM (WHITE / BLACK)</span>
              <span>NO MID-GAME CHANGES</span>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={onStartBattle}
              disabled={engineStatus !== 'ready'}
            >
              {engineStatus === 'ready'
                ? 'BEGIN THE BATTLE →'
                : engineStatus === 'error'
                  ? 'ENGINE ERROR — RELOAD'
                  : 'DOOM IS PREPARING...'}
            </button>
            <div className="intro-footnote">
              FULL LEGAL CHESS · 16 RANDOMIZED CAPTURE CINEMATICS · NO BACKEND REQUIRED
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
