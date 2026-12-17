import { useRef } from 'react'
import type { Chess, Color, PieceSymbol, Square } from 'chess.js'
import { FILES, PIECE_GLYPHS, PIECE_NAMES } from '../chess/gameController'
import { CaptureOverlay } from '../animations/CaptureOverlay'
import type { SelectedElimination } from '../animations/types'
import type { PlayerColor } from '../types/chess'

interface ChessBoardProps {
  game: Chess
  playerColor: PlayerColor
  selected: Square | null
  legalTargets: Square[]
  lastMove: { from: Square; to: Square } | null
  checkedKing: Square | null
  activeElimination: SelectedElimination | null
  checkmateBanner: { winner: 'player' | 'ai' } | null
  onSquareClick: (square: Square) => void
  onEliminationComplete: (id: number) => void
}

export function ChessBoard({
  game,
  playerColor,
  selected,
  legalTargets,
  lastMove,
  checkedKing,
  activeElimination,
  checkmateBanner,
  onSquareClick,
  onEliminationComplete,
}: ChessBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)
  const board = game.board()

  // Flip visual rows/cols when player is Black so player's pieces are at the bottom
  const rankIndices = playerColor === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0]
  const fileIndices = playerColor === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0]

  return (
    <div className="board-frame">
      <div className="board-rim">
        <div ref={boardRef} className="chessboard">
          {rankIndices.map((rankIndex, visualRow) =>
            fileIndices.map((fileIndex, visualCol) => {
              const square = `${FILES[fileIndex]}${8 - rankIndex}` as Square
              const piece = board[rankIndex][fileIndex] as { type: PieceSymbol; color: Color } | null
              const isLight = (rankIndex + fileIndex) % 2 === 0
              const isSelected = selected === square
              const isTarget = legalTargets.includes(square)
              const isLast = lastMove?.from === square || lastMove?.to === square
              const isKingCheck = checkedKing === square

              return (
                <button
                  type="button"
                  key={square}
                  aria-label={`${square}${
                    piece
                      ? ` ${piece.color === 'w' ? 'white' : 'black'} ${PIECE_NAMES[piece.type]}`
                      : ''
                  }`}
                  className={`square ${isLight ? 'light' : 'dark'} ${
                    isSelected ? 'selected' : ''
                  } ${isLast ? 'last-move' : ''} ${isKingCheck ? 'king-check' : ''}`}
                  onClick={() => onSquareClick(square)}
                >
                  {visualCol === 0 && (
                    <span className="coordinate rank-coordinate">{8 - rankIndex}</span>
                  )}
                  {visualRow === 7 && (
                    <span className="coordinate file-coordinate">{FILES[fileIndex]}</span>
                  )}
                  {piece && (
                    <span
                      className={`piece ${
                        piece.color === 'w' ? 'white-piece' : 'black-piece'
                      }`}
                    >
                      {PIECE_GLYPHS[piece.color][piece.type]}
                    </span>
                  )}
                  {isTarget && <span className={piece ? 'capture-ring' : 'move-dot'} />}
                </button>
              )
            }),
          )}

          {activeElimination && (
            <CaptureOverlay
              elimination={activeElimination}
              playerColor={playerColor}
              boardRef={boardRef}
              onComplete={onEliminationComplete}
            />
          )}

          {checkmateBanner && (
            <div className="checkmate-finisher" aria-live="polite">
              <div className="checkmate-burst">
                <span>CHECKMATE!</span>
                <small>
                  {checkmateBanner.winner === 'player'
                    ? 'DOOM’S CITADEL FALLS'
                    : 'DOOM CLAIMS THE BOARD'}
                </small>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
