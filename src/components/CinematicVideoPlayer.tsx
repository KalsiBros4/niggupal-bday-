import { useEffect, useRef, useState } from 'react'

export type CinematicSceneType = 'intro' | 'victory' | 'defeat'

interface CinematicVideoPlayerProps {
  scene: CinematicSceneType
  onComplete?: () => void
  autoAdvance?: boolean
}

interface SubtitleCue {
  start: number
  end: number
  speaker: string
  text: string
}

const DURATION_SEC: Record<CinematicSceneType, number> = {
  intro: 8.5,
  victory: 7.5,
  defeat: 7.5,
}

const SUBTITLES: Record<CinematicSceneType, SubtitleCue[]> = {
  intro: [
    { start: 0.3, end: 2.8, speaker: 'DOOMSTADT CITADEL', text: 'Miles Morales infiltrates Latveria’s inner sanctum...' },
    { start: 2.9, end: 5.5, speaker: 'DOCTOR DOOM', text: '“Foolish Spider. Your bio-electric sparks cannot pierce Doom’s stasis.”' },
    { start: 5.6, end: 8.5, speaker: 'DOCTOR DOOM', text: '“One game of chess. Defeat me—or he stays mine forever.”' },
  ],
  victory: [
    { start: 0.2, end: 2.6, speaker: 'CHECKMATE', text: 'Doom’s king shatters. The citadel’s stasis grid destabilizes!' },
    { start: 2.7, end: 5.2, speaker: 'MILES MORALES', text: '“Venom Strike—MAX OUTPUT! Thanks for the assist!”' },
    { start: 5.3, end: 7.5, speaker: 'MISSION COMPLETE', text: 'Miles Morales escapes into the night. Doom’s gambit has failed.' },
  ],
  defeat: [
    { start: 0.2, end: 2.6, speaker: 'CHECKMATE', text: 'The final square falls. Emerald energy surges across the board.' },
    { start: 2.7, end: 5.2, speaker: 'DOCTOR DOOM', text: '“Predictable. The Spider remains sealed in Latverian custody.”' },
    { start: 5.3, end: 7.5, speaker: 'TIMELINE ALERT', text: 'Rewind the match and challenge Doom again to rescue Miles.' },
  ],
}

function drawDoomFigure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  eyeColor: string,
  cloakColor = '#21361b',
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  // Cloak & hood
  ctx.fillStyle = cloakColor
  ctx.strokeStyle = '#9bc44a'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-48, 90)
  ctx.lineTo(-28, -20)
  ctx.lineTo(0, -48)
  ctx.lineTo(28, -20)
  ctx.lineTo(48, 90)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Iron mask
  ctx.fillStyle = '#a3a895'
  ctx.strokeStyle = '#151811'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-18, -22)
  ctx.lineTo(18, -22)
  ctx.lineTo(22, 14)
  ctx.lineTo(0, 30)
  ctx.lineTo(-22, 14)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Glowing eyes
  ctx.fillStyle = eyeColor
  ctx.shadowColor = eyeColor
  ctx.shadowBlur = 10
  ctx.fillRect(-13, -10, 9, 4)
  ctx.fillRect(4, -10, 9, 4)
  ctx.shadowBlur = 0

  // Mouth grille
  ctx.fillStyle = '#33382e'
  ctx.fillRect(-10, 8, 20, 9)
  ctx.restore()
}

function drawMilesFigure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  venomIntensity: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  // Body
  ctx.fillStyle = '#181920'
  ctx.strokeStyle = '#e34a3b'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(-20, 48)
  ctx.lineTo(-15, 6)
  ctx.lineTo(0, -4)
  ctx.lineTo(15, 6)
  ctx.lineTo(20, 48)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Mask
  ctx.beginPath()
  ctx.arc(0, -18, 17, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Spider eyes
  ctx.fillStyle = '#f2f0e8'
  ctx.beginPath()
  ctx.moveTo(-10, -20)
  ctx.lineTo(-3, -23)
  ctx.lineTo(-5, -15)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(10, -20)
  ctx.lineTo(3, -23)
  ctx.lineTo(5, -15)
  ctx.closePath()
  ctx.fill()

  // Blue venom sparks
  if (venomIntensity > 0) {
    ctx.strokeStyle = '#3ec8ff'
    ctx.lineWidth = 2
    ctx.shadowColor = '#3ec8ff'
    ctx.shadowBlur = 12 * venomIntensity
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + venomIntensity * 3
      const r1 = 22
      const r2 = 34 + venomIntensity * 14
      ctx.beginPath()
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1 - 8)
      ctx.lineTo(Math.cos(ang + 0.25) * ((r1 + r2) / 2), Math.sin(ang + 0.25) * ((r1 + r2) / 2) - 8)
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2 - 8)
      ctx.stroke()
    }
    ctx.shadowBlur = 0
  }

  ctx.restore()
}

export function CinematicVideoPlayer({
  scene,
  onComplete,
  autoAdvance = false,
}: CinematicVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [replayNonce, setReplayNonce] = useState(0)
  const [currentSub, setCurrentSub] = useState<SubtitleCue | null>(SUBTITLES[scene][0])
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const totalSec = DURATION_SEC[scene]
    let rafId = 0
    let startTime = performance.now()
    let completed = false

    const renderFrame = (now: number) => {
      const elapsed = playing ? (now - startTime) / 1000 : totalSec
      const t = reducedMotion ? totalSec * 0.65 : Math.min(elapsed, totalSec)
      const pct = Math.min(1, t / totalSec)
      setProgress(pct)

      const cue = SUBTITLES[scene].find((c) => t >= c.start && t <= c.end) ?? null
      setCurrentSub(cue)

      const w = canvas.width
      const h = canvas.height

      // Background
      ctx.fillStyle = '#0c100b'
      ctx.fillRect(0, 0, w, h)

      // Subtle animated radial aura
      const aura = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, w * 0.55)
      if (scene === 'victory') {
        aura.addColorStop(0, 'rgba(62, 200, 255, 0.28)')
        aura.addColorStop(0.55, 'rgba(155, 196, 74, 0.14)')
      } else if (scene === 'defeat') {
        aura.addColorStop(0, 'rgba(227, 74, 59, 0.26)')
        aura.addColorStop(0.6, 'rgba(38, 57, 29, 0.22)')
      } else {
        aura.addColorStop(0, 'rgba(155, 196, 74, 0.26)')
        aura.addColorStop(0.6, 'rgba(22, 31, 19, 0.3)')
      }
      aura.addColorStop(1, 'rgba(8, 10, 8, 0.96)')
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, w, h)

      // Halftone comic grid
      ctx.fillStyle = 'rgba(178, 193, 125, 0.08)'
      for (let gx = 16; gx < w; gx += 22) {
        for (let gy = 28; gy < h - 28; gy += 22) {
          ctx.fillRect(gx, gy, 2, 2)
        }
      }

      // Citadel floor & pillars
      ctx.fillStyle = '#141c12'
      ctx.fillRect(0, h - 54, w, 54)
      ctx.strokeStyle = '#33422b'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, h - 54)
      ctx.lineTo(w, h - 54)
      ctx.stroke()

      if (scene === 'intro') {
        // Scene 1 (0..2.8s): Miles enters, Doom rises
        // Scene 2 (2.8..5.5s): Doom fires emerald stasis beam, cage slams down
        // Scene 3 (5.5..8.5s): Chessboard hologram materializes between them
        const zoom = 1 + pct * 0.06
        ctx.save()
        ctx.translate(w * 0.5, h * 0.5)
        ctx.scale(zoom, zoom)
        ctx.translate(-w * 0.5, -h * 0.5)

        const doomX = 145 + Math.min(1, t / 2.4) * 30
        drawDoomFigure(ctx, doomX, 185, 1.05, '#f3e6ad')

        const milesY = t < 2.2 ? 120 + Math.sin(t * 2.2) * 28 : 178
        const milesX = t < 2.2 ? 490 - t * 35 : 415
        drawMilesFigure(ctx, milesX, milesY, 1.0, t > 2.6 && t < 5.2 ? 0.9 : 0.25)

        // Emerald stasis beam from Doom (2.4s - 4.4s)
        if (t >= 2.2 && t <= 4.6) {
          const beamAlpha = Math.sin(((t - 2.2) / 2.4) * Math.PI)
          ctx.strokeStyle = `rgba(155, 196, 74, ${beamAlpha})`
          ctx.lineWidth = 8
          ctx.shadowColor = '#9bc44a'
          ctx.shadowBlur = 18
          ctx.beginPath()
          ctx.moveTo(doomX + 35, 175)
          ctx.lineTo(milesX - 10, milesY)
          ctx.stroke()
          ctx.shadowBlur = 0
        }

        // Stasis cage slamming down (after 3.2s)
        if (t >= 3.0) {
          const drop = Math.min(1, (t - 3.0) / 0.7)
          const cageY = -140 + drop * 238
          ctx.strokeStyle = '#9bc44a'
          ctx.lineWidth = 3.5
          ctx.strokeRect(350, cageY, 130, 146)
          for (let bx = 376; bx <= 454; bx += 26) {
            ctx.beginPath()
            ctx.moveTo(bx, cageY)
            ctx.lineTo(bx, cageY + 146)
            ctx.stroke()
          }
        }

        // Chessboard challenge hologram (after 5.6s)
        if (t >= 5.5) {
          const boardAlpha = Math.min(1, (t - 5.5) / 0.9)
          ctx.fillStyle = `rgba(216, 183, 93, ${boardAlpha * 0.85})`
          ctx.font = '900 22px "Barlow Condensed", sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('THE FINAL GAMBIT', w * 0.5, 68)
        }
        ctx.restore()
      } else if (scene === 'victory') {
        // Scene 1: Cage cracks with blue venom burst
        // Scene 2: Cage shatters outward, Miles leaps free!
        const burst = Math.min(1, Math.max(0, (t - 1.2) / 1.5))
        drawDoomFigure(ctx, 130 - burst * 28, 192, 0.95, '#6d755e')

        const leapY = t < 2.2 ? 182 : 182 - Math.min(1, (t - 2.2) / 2.2) * 85
        const leapX = t < 2.2 ? 390 : 390 - Math.min(1, (t - 2.2) / 2.2) * 70
        drawMilesFigure(ctx, leapX, leapY, 1.08, 1.1)

        if (t < 2.5) {
          // Cracking cage
          ctx.strokeStyle = t < 1.5 ? '#9bc44a' : '#3ec8ff'
          ctx.lineWidth = 3
          ctx.strokeRect(325, 96, 130, 146)
        } else {
          // Flying shattered shards
          const shardT = t - 2.5
          ctx.strokeStyle = '#9bc44a'
          ctx.lineWidth = 2.5
          for (let i = 0; i < 10; i++) {
            const ang = (i / 10) * Math.PI * 2
            const sx = 390 + Math.cos(ang) * shardT * 95
            const sy = 165 + Math.sin(ang) * shardT * 70
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(sx + Math.cos(ang) * 14, sy + Math.sin(ang) * 14)
            ctx.stroke()
          }
        }
      } else {
        // Defeat: Doom towers in triumph, Miles sealed in emerald prism
        const loom = 1 + Math.min(1, t / 3) * 0.14
        drawDoomFigure(ctx, 185, 182, loom, '#ff5442')
        drawMilesFigure(ctx, 435, 186, 0.88, 0.1)

        ctx.fillStyle = 'rgba(155, 196, 74, 0.14)'
        ctx.strokeStyle = '#9bc44a'
        ctx.lineWidth = 3.5
        ctx.fillRect(375, 94, 120, 148)
        ctx.strokeRect(375, 94, 120, 148)
        for (let bx = 399; bx <= 471; bx += 24) {
          ctx.beginPath()
          ctx.moveTo(bx, 94)
          ctx.lineTo(bx, 242)
          ctx.stroke()
        }
      }

      // Widescreen cinema letterbox bars
      ctx.fillStyle = '#050705'
      ctx.fillRect(0, 0, w, 24)
      ctx.fillRect(0, h - 24, w, 24)

      if (t >= totalSec) {
        if (!completed) {
          completed = true
          if (autoAdvance) onCompleteRef.current?.()
        }
        return
      }
      if (playing) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => cancelAnimationFrame(rafId)
  }, [scene, playing, replayNonce, autoAdvance])

  return (
    <div className="cinema-player">
      <div className="cinema-screen">
        <canvas ref={canvasRef} width={600} height={280} className="cinema-canvas" />
        <div className="cinema-rec-badge">
          <span className="rec-dot" /> CINEMATIC FEED
        </div>
        {currentSub && (
          <div className="cinema-subtitle">
            <strong>{currentSub.speaker}:</strong> {currentSub.text}
          </div>
        )}
      </div>
      <div className="cinema-controls">
        <button
          type="button"
          className="cinema-btn"
          onClick={() => {
            setPlaying(true)
            setReplayNonce((n) => n + 1)
          }}
        >
          ↻ REPLAY
        </button>
        <div className="cinema-progress-track" aria-label="Cinematic progress">
          <div className="cinema-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        {onComplete && (
          <button type="button" className="cinema-btn primary" onClick={onComplete}>
            CONTINUE →
          </button>
        )}
      </div>
    </div>
  )
}
