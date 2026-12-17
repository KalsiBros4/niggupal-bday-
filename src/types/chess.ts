import type { Color, PieceSymbol, Square } from 'chess.js'

export type PlayerColor = Color // 'w' | 'b'

export type DifficultyLevel = 1200 | 1500 | 1800 | 2000

export interface DifficultyConfig {
  level: DifficultyLevel
  codename: string
  tierTag: string
  description: string
  /** Stockfish UCI_LimitStrength flag */
  limitStrength: boolean
  /** Stockfish UCI_Elo (min 1320 in Stockfish 19) */
  uciElo?: number
  /** Stockfish Skill Level (0-20), used when limitStrength is false */
  skillLevel?: number
  /** Search time budget in ms */
  moveTimeMs: number
  /** Optional depth cap for lower tiers */
  maxDepth?: number
}

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  1200: {
    level: 1200,
    codename: 'DOOMBOT SENTRY',
    tierTag: 'TIER I · AUTOMATON',
    description: 'Mechanical perimeter unit. Aggressive but prone to tactical oversights.',
    limitStrength: false,
    skillLevel: 3,
    moveTimeMs: 350,
    maxDepth: 5,
  },
  1500: {
    level: 1500,
    codename: 'IRON CAPTAIN',
    tierTag: 'TIER II · VANGUARD',
    description: 'Armored Latverian commander with disciplined positional defense.',
    limitStrength: true,
    uciElo: 1500,
    moveTimeMs: 650,
  },
  1800: {
    level: 1800,
    codename: 'LATVERIAN GENERAL',
    tierTag: 'TIER III · SOVEREIGN',
    description: 'Victor Von Doom himself. Sharp combinations and relentless pressure.',
    limitStrength: true,
    uciElo: 1800,
    moveTimeMs: 1000,
  },
  2000: {
    level: 2000,
    codename: 'SUPREME DOOM',
    tierTag: 'TIER IV · GOD EMPEROR',
    description: 'Cosmic omnipotence. Mercy is not in this timeline.',
    limitStrength: true,
    uciElo: 2000,
    moveTimeMs: 1400,
  },
}

export type GameResult = 'win' | 'loss' | 'draw' | null

export type DrawReason =
  | 'stalemate'
  | 'threefold'
  | 'insufficient'
  | 'fifty-move'
  | 'draw'

export interface MoveRecord {
  ply: number
  san: string
  from: Square
  to: Square
  color: Color
  captured?: PieceSymbol
  promotion?: PieceSymbol
}

export interface CaptureContext {
  capturingPiece: PieceSymbol
  capturedPiece: PieceSymbol
  capturingColor: Color
  capturedColor: Color
  capturingSquare: Square
  capturedSquare: Square
  attacker: 'player' | 'ai'
  fen: string
  isCheck: boolean
  isCheckmate: boolean
}

export type PromotionPiece = 'q' | 'r' | 'b' | 'n'
