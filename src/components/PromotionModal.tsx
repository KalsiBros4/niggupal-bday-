import { PIECE_GLYPHS } from '../chess/gameController'
import type { PlayerColor, PromotionPiece } from '../types/chess'

interface PromotionModalProps {
  color: PlayerColor
  onSelect: (piece: PromotionPiece) => void
  onCancel: () => void
}

const PROMOTION_OPTIONS: { piece: PromotionPiece; label: string }[] = [
  { piece: 'q', label: 'QUEEN' },
  { piece: 'r', label: 'ROOK' },
  { piece: 'b', label: 'BISHOP' },
  { piece: 'n', label: 'KNIGHT' },
]

export function PromotionModal({ color, onSelect, onCancel }: PromotionModalProps) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Choose pawn promotion">
      <div className="promotion-card">
        <div className="eyebrow">PAWN ASCENSION</div>
        <h3>CHOOSE PROMOTION</h3>
        <div className="promotion-grid">
          {PROMOTION_OPTIONS.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              className="promotion-option"
              onClick={() => onSelect(piece)}
            >
              <span className={`piece ${color === 'w' ? 'white-piece' : 'black-piece'}`}>
                {PIECE_GLYPHS[color][piece]}
              </span>
              <small>{label}</small>
            </button>
          ))}
        </div>
        <button type="button" className="control-button promotion-cancel" onClick={onCancel}>
          CANCEL MOVE
        </button>
      </div>
    </div>
  )
}
