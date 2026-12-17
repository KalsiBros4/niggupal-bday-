import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import {
  assignRandomColor,
  executeMove,
  getDrawReason,
  needsPromotion,
  undoPlayerTurn,
} from '../gameController'

describe('gameController', () => {
  it('assigns White or Black randomly', () => {
    expect(assignRandomColor(() => 0.2)).toBe('w')
    expect(assignRandomColor(() => 0.8)).toBe('b')
  })

  it('enforces legal castling and rejects illegal moves', () => {
    const game = new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    const castle = executeMove(game, 'e1', 'g1', 'w')
    expect(castle).not.toBeNull()
    expect(castle?.move.san).toBe('O-O')

    const illegal = executeMove(game, 'e8', 'e6', 'b')
    expect(illegal).toBeNull()
  })

  it('handles en passant captures with correct capturedSquare', () => {
    const game = new Chess('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3')
    const res = executeMove(game, 'e5', 'd6', 'w')
    expect(res).not.toBeNull()
    expect(res?.captureContext?.capturedPiece).toBe('p')
    expect(res?.captureContext?.capturedSquare).toBe('d5')
  })

  it('detects and executes pawn promotion', () => {
    const game = new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1')
    expect(needsPromotion(game, 'a7', 'a8')).toBe(true)
    const res = executeMove(game, 'a7', 'a8', 'w', 'n')
    expect(res?.move.promotion).toBe('n')
  })

  it('detects stalemate and checkmate accurately', () => {
    const stalemateGame = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')
    expect(stalemateGame.isDraw()).toBe(true)
    expect(getDrawReason(stalemateGame)).toBe('stalemate')

    const mateGame = new Chess('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3')
    expect(mateGame.isCheckmate()).toBe(true)
  })

  it('undoes a full player+AI turn cleanly', () => {
    const game = new Chess()
    executeMove(game, 'e2', 'e4', 'w')
    executeMove(game, 'e7', 'e5', 'w')
    expect(game.history().length).toBe(2)

    const undone = undoPlayerTurn(game, 'w')
    expect(undone).toBe(true)
    expect(game.history().length).toBe(0)
    expect(game.turn()).toBe('w')
  })
})
