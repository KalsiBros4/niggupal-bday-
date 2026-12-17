import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'
import type { CaptureContext, DrawReason, MoveRecord, PlayerColor, PromotionPiece } from '../types/chess'

export const FILES = 'abcdefgh'
export const RANKS = '12345678'

export const PIECE_GLYPHS: Record<Color, Record<PieceSymbol, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}

export const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
}

/** Randomly assign White or Black to the player using an injectable RNG. */
export function assignRandomColor(rng: () => number = Math.random): PlayerColor {
  return rng() < 0.5 ? 'w' : 'b'
}

export function oppositeColor(color: Color): Color {
  return color === 'w' ? 'b' : 'w'
}

/** Check if moving from `from` to `to` requires a pawn promotion choice. */
export function needsPromotion(game: Chess, from: Square, to: Square): boolean {
  const piece = game.get(from)
  if (!piece || piece.type !== 'p') return false
  const targetRank = to[1]
  if ((piece.color === 'w' && targetRank !== '8') || (piece.color === 'b' && targetRank !== '1')) {
    return false
  }
  const legalMoves = game.moves({ square: from, verbose: true })
  return legalMoves.some((m) => m.to === to && Boolean(m.promotion))
}

/** Get all legal destination squares for a piece on `square`. */
export function getLegalTargets(game: Chess, square: Square): Square[] {
  return game.moves({ square, verbose: true }).map((m) => m.to)
}

/** Find the square of the king currently in check, or null. */
export function findCheckedKingSquare(game: Chess): Square | null {
  if (!game.isCheck()) return null
  const kingColor = game.turn()
  const board = game.board()
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file]
      if (piece?.type === 'k' && piece.color === kingColor) {
        return `${FILES[file]}${8 - rank}` as Square
      }
    }
  }
  return null
}

/** Determine the specific reason for a drawn position. */
export function getDrawReason(game: Chess): DrawReason {
  if (game.isStalemate()) return 'stalemate'
  if (game.isThreefoldRepetition()) return 'threefold'
  if (game.isInsufficientMaterial()) return 'insufficient'
  if (game.isDrawByFiftyMoves()) return 'fifty-move'
  return 'draw'
}

export function formatDrawReason(reason: DrawReason): string {
  switch (reason) {
    case 'stalemate':
      return 'Stalemate — no legal moves remain.'
    case 'threefold':
      return 'Threefold repetition — timeline locked in a loop.'
    case 'insufficient':
      return 'Insufficient material to force checkmate.'
    case 'fifty-move':
      return 'Fifty-move rule — prolonged stalemate.'
    default:
      return 'Draw agreed.'
  }
}

/**
 * Commit a legal move to `game` and build a CaptureContext if a piece was captured.
 * Note: En passant captures occur on `move.to`, while the captured pawn was on
 * `${move.to[0]}${move.from[1]}` — we still anchor the visual capture at `move.to`
 * (or the ep pawn square) cleanly. Using `move.to` or ep square:
 * For en passant, `move.to` is the landing square and `epSquare` is where the pawn stood.
 */
export function executeMove(
  game: Chess,
  from: Square,
  to: Square,
  playerColor: PlayerColor,
  promotion?: PromotionPiece,
): { move: Move; captureContext: CaptureContext | null } | null {
  let move: Move
  try {
    move = game.move({ from, to, promotion })
  } catch {
    return null
  }

  let captureContext: CaptureContext | null = null
  if (move.captured) {
    const isEnPassant = move.isEnPassant()
    const capturedSquare = isEnPassant
      ? (`${to[0]}${from[1]}` as Square)
      : to

    captureContext = {
      capturingPiece: move.piece,
      capturedPiece: move.captured,
      capturingColor: move.color,
      capturedColor: oppositeColor(move.color),
      capturingSquare: from,
      capturedSquare,
      attacker: move.color === playerColor ? 'player' : 'ai',
      fen: game.fen(),
      isCheck: game.isCheck(),
      isCheckmate: game.isCheckmate(),
    }
  }

  return { move, captureContext }
}

/** Undo back to the player's turn (usually 2 plies: AI's reply + player's move). */
export function undoPlayerTurn(game: Chess, playerColor: PlayerColor): boolean {
  if (game.history().length === 0) return false

  // If it's currently the AI's turn (e.g. game ended on player's move), undo 1 ply.
  if (game.turn() !== playerColor) {
    const undone = game.undo()
    return undone !== null
  }

  // It's the player's turn: undo AI's move and player's previous move if 2+ plies exist.
  if (game.history().length >= 2) {
    game.undo()
    game.undo()
    return true
  }

  // If player is Black and AI (White) made only 1 opening move, don't undo AI's opening move alone.
  return false
}

export type CapturedCounts = Record<Exclude<PieceSymbol, 'k'>, number>

export function countCapturedPieces(game: Chess, byColor: Color): CapturedCounts {
  const counts: CapturedCounts = { q: 0, r: 0, b: 0, n: 0, p: 0 }
  for (const move of game.history({ verbose: true })) {
    if (move.color === byColor && move.captured && move.captured !== 'k') {
      counts[move.captured]++
    }
  }
  return counts
}

export function extractMoveRecords(game: Chess): MoveRecord[] {
  return game.history({ verbose: true }).map((m, idx) => ({
    ply: idx + 1,
    san: m.san,
    from: m.from,
    to: m.to,
    color: m.color,
    captured: m.captured,
    promotion: m.promotion,
  }))
}
