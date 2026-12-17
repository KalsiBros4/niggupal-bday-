import { useEffect, useLayoutEffect, useRef } from 'react'
import { FILES, PIECE_GLYPHS } from '../chess/gameController'
import type { PlayerColor } from '../types/chess'
import type { SelectedElimination } from './types'
import { runEliminationTimeline } from './gsapEffects'

interface CaptureOverlayProps {
  elimination: SelectedElimination
  playerColor: PlayerColor
  boardRef: React.RefObject<HTMLDivElement | null>
  onComplete: (id: number) => void
}

/**
 * Computes square center coordinates relative to the 8x8 board container,
 * accounting for board orientation (White at bottom vs Black at bottom).
 */
function getSquarePosition(square: string, playerColor: PlayerColor, boardSize: number) {
  const fileIndex = FILES.indexOf(square[0])
  const rankNumber = Number(square[1]) // 1..8
  const col = playerColor === 'w' ? fileIndex : 7 - fileIndex
  const row = playerColor === 'w' ? 8 - rankNumber : rankNumber - 1
  const squareSize = boardSize / 8
  return {
    cx: (col + 0.5) * squareSize,
    cy: (row + 0.5) * squareSize,
    squareSize,
  }
}

export function CaptureOverlay({
  elimination,
  playerColor,
  boardRef,
  onComplete,
}: CaptureOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pieceRef = useRef<HTMLSpanElement>(null)
  const fxRef = useRef<HTMLDivElement>(null)
  const calloutRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useLayoutEffect(() => {
    const overlayEl = overlayRef.current
    const stageEl = stageRef.current
    const pieceEl = pieceRef.current
    const fxEl = fxRef.current
    const calloutEl = calloutRef.current
    const boardEl = boardRef.current

    if (!overlayEl || !stageEl || !pieceEl || !fxEl || !calloutEl || !boardEl) {
      onCompleteRef.current(elimination.id)
      return
    }

    const rect = boardEl.getBoundingClientRect()
    const { cx, cy, squareSize } = getSquarePosition(
      elimination.context.capturedSquare,
      playerColor,
      rect.width,
    )

    stageEl.style.left = `${cx}px`
    stageEl.style.top = `${cy}px`
    pieceEl.style.fontSize = `${Math.round(squareSize * 0.68)}px`

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const cleanup = runEliminationTimeline(
      elimination,
      {
        overlayEl,
        stageEl,
        pieceEl,
        fxEl,
        calloutEl,
        boardEl,
        squareSize,
        reducedMotion,
      },
      () => onCompleteRef.current(elimination.id),
    )

    return cleanup
  }, [elimination, playerColor, boardRef])

  const { spec, variantLabel, isQueenEnhanced, context } = elimination
  const capturedGlyph = PIECE_GLYPHS[context.capturedColor][context.capturedPiece]

  return (
    <div
      ref={overlayRef}
      className="capture-overlay"
      aria-hidden="true"
      data-elimination-id={spec.id}
    >
      <div ref={stageRef} className="capture-stage">
        <div ref={fxRef} className="capture-fx-layer" />
        <span
          ref={pieceRef}
          className={`capture-ghost-piece ${context.capturedColor === 'w' ? 'white-piece' : 'black-piece'}`}
        >
          {capturedGlyph}
        </span>
        <div
          ref={calloutRef}
          className="capture-callout"
          style={{
            borderColor: spec.primaryColor,
            boxShadow: `4px 4px 0 #070a06, 0 0 18px ${spec.primaryColor}55`,
          }}
        >
          <strong style={{ color: spec.primaryColor }}>{spec.callout}</strong>
          <span>
            {spec.name.toUpperCase()} · {variantLabel.toUpperCase()}
            {isQueenEnhanced ? ' ★' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
