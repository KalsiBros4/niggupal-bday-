import { describe, expect, it } from 'vitest'
import { AnimationManager, ELIMINATION_CATALOG } from '../AnimationManager'
import type { CaptureContext } from '../../types/chess'

function makeSeededRng(seed = 123456789): () => number {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function makeContext(overrides: Partial<CaptureContext> = {}): CaptureContext {
  return {
    capturingPiece: 'p',
    capturedPiece: 'p',
    capturingColor: 'w',
    capturedColor: 'b',
    capturingSquare: 'e4',
    capturedSquare: 'd5',
    attacker: 'player',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2',
    isCheck: false,
    isCheckmate: false,
    ...overrides,
  }
}

describe('AnimationManager', () => {
  it('defines at least 16 distinct elimination types with 2-3 variants each', () => {
    const ids = new Set(ELIMINATION_CATALOG.map((e) => e.id))
    expect(ids.size).toBeGreaterThanOrEqual(16)
    for (const spec of ELIMINATION_CATALOG) {
      expect(spec.variants.length).toBeGreaterThanOrEqual(2)
      expect(spec.variants.length).toBeLessThanOrEqual(3)
    }
  })

  it('prevents immediate repetition and avoids repeating the previous 2 animations', () => {
    const manager = new AnimationManager({ rng: makeSeededRng(42) })
    const history: string[] = []

    for (let i = 0; i < 200; i++) {
      const sel = manager.selectForCapture(makeContext())
      if (history.length >= 1) {
        expect(sel.spec.id).not.toBe(history[history.length - 1])
      }
      if (history.length >= 2) {
        expect(sel.spec.id).not.toBe(history[history.length - 2])
      }
      history.push(sel.spec.id)
    }
  })

  it('approximates the 65% / 25% / 10% weighted tier distribution', () => {
    const manager = new AnimationManager({
      rng: makeSeededRng(999),
      queenBoostChance: 0,
    })
    const counts = { standard: 0, elaborate: 0, rare: 0 }
    const total = 2000

    for (let i = 0; i < total; i++) {
      const sel = manager.selectForCapture(makeContext())
      counts[sel.spec.tier]++
    }

    const stdPct = counts.standard / total
    const elabPct = counts.elaborate / total
    const rarePct = counts.rare / total

    expect(stdPct).toBeGreaterThan(0.58)
    expect(stdPct).toBeLessThan(0.72)
    expect(elabPct).toBeGreaterThan(0.19)
    expect(elabPct).toBeLessThan(0.31)
    expect(rarePct).toBeGreaterThan(0.06)
    expect(rarePct).toBeLessThan(0.14)
  })

  it('is independent of chess piece type: all piece types receive diverse animations', () => {
    const pieces = ['p', 'n', 'b', 'r', 'q'] as const
    const manager = new AnimationManager({ rng: makeSeededRng(777) })

    for (const piece of pieces) {
      const seen = new Set<string>()
      for (let i = 0; i < 40; i++) {
        const sel = manager.selectForCapture(
          makeContext({ capturedPiece: piece, capturingPiece: piece }),
        )
        seen.add(sel.spec.id)
      }
      // Every piece type must trigger many different elimination types
      expect(seen.size).toBeGreaterThanOrEqual(8)
    }
  })

  it('supports deterministic output with injectable RNG and queen enhancement', () => {
    const m1 = new AnimationManager({ rng: makeSeededRng(123) })
    const m2 = new AnimationManager({ rng: makeSeededRng(123) })

    const s1 = m1.selectForCapture(makeContext({ capturedPiece: 'q', isCheck: true }))
    const s2 = m2.selectForCapture(makeContext({ capturedPiece: 'q', isCheck: true }))

    expect(s1.spec.id).toBe(s2.spec.id)
    expect(s1.variantIndex).toBe(s2.variantIndex)
    expect(s1.intensity).toBe(s2.intensity)
    expect(s1.angleDeg).toBe(s2.angleDeg)
  })
})
