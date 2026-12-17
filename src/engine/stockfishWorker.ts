import { DIFFICULTY_CONFIGS, type DifficultyLevel } from '../types/chess'

export type EngineStatus = 'loading' | 'ready' | 'error'

/**
 * UCI Web Worker wrapper for single-threaded Stockfish 19 WASM.
 * Runs off the main UI thread and applies calibrated UCI strength controls.
 */
export class DoomEngine {
  private worker: Worker
  private listeners = new Set<(line: string) => void>()
  private ready = false
  private currentDifficulty: DifficultyLevel = 1800
  private destroyed = false

  constructor(onStatus: (status: EngineStatus) => void, initialDifficulty: DifficultyLevel = 1800) {
    this.currentDifficulty = initialDifficulty
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)

    this.worker.onmessage = (event: MessageEvent<string>) => {
      if (this.destroyed) return
      const line = String(event.data).trim()
      this.listeners.forEach((listener) => listener(line))

      if (line === 'uciok') {
        this.applyDifficultyOptions(this.currentDifficulty)
        this.send('isready')
      } else if (line === 'readyok') {
        this.ready = true
        onStatus('ready')
      }
    }

    this.worker.onerror = () => {
      if (!this.destroyed) onStatus('error')
    }

    this.send('uci')
  }

  private send(command: string) {
    if (!this.destroyed) {
      this.worker.postMessage(command)
    }
  }

  private applyDifficultyOptions(difficulty: DifficultyLevel) {
    const cfg = DIFFICULTY_CONFIGS[difficulty]
    if (cfg.limitStrength && cfg.uciElo !== undefined) {
      this.send('setoption name Skill Level value 20')
      this.send('setoption name UCI_LimitStrength value true')
      this.send(`setoption name UCI_Elo value ${cfg.uciElo}`)
    } else {
      this.send('setoption name UCI_LimitStrength value false')
      this.send(`setoption name Skill Level value ${cfg.skillLevel ?? 3}`)
    }
  }

  /** Update Stockfish strength settings and synchronize via isready. */
  async setDifficulty(difficulty: DifficultyLevel): Promise<void> {
    this.currentDifficulty = difficulty
    if (!this.ready || this.destroyed) return

    this.applyDifficultyOptions(difficulty)
    return new Promise((resolve) => {
      const listener = (line: string) => {
        if (line === 'readyok') {
          this.listeners.delete(listener)
          resolve()
        }
      }
      this.listeners.add(listener)
      this.send('isready')
    })
  }

  /** Reset engine hash/state for a new game. */
  newGame() {
    this.send('stop')
    this.send('ucinewgame')
  }

  /** Calculate the best move for `fen` at the configured difficulty. */
  async bestMove(fen: string, difficulty: DifficultyLevel = this.currentDifficulty): Promise<string> {
    if (this.destroyed) throw new Error('Engine has been terminated.')
    if (!this.ready) throw new Error('Doom is still initializing.')

    if (difficulty !== this.currentDifficulty) {
      await this.setDifficulty(difficulty)
    }

    const cfg = DIFFICULTY_CONFIGS[difficulty]
    const goCommand = cfg.maxDepth
      ? `go depth ${cfg.maxDepth} movetime ${cfg.moveTimeMs}`
      : `go movetime ${cfg.moveTimeMs}`

    return new Promise((resolve, reject) => {
      let settled = false
      const timeout = window.setTimeout(() => {
        if (!settled) {
          settled = true
          this.listeners.delete(listener)
          this.send('stop')
          reject(new Error('Doom took too long to calculate.'))
        }
      }, cfg.moveTimeMs + 12000)

      const listener = (line: string) => {
        if (line.startsWith('bestmove ')) {
          if (settled) return
          settled = true
          window.clearTimeout(timeout)
          this.listeners.delete(listener)
          const move = line.split(/\s+/)[1]
          if (!move || move === '(none)') {
            reject(new Error('Engine returned no legal move.'))
          } else {
            resolve(move)
          }
        }
      }

      this.listeners.add(listener)
      this.send(`position fen ${fen}`)
      this.send(goCommand)
    })
  }

  stop() {
    this.send('stop')
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true
    this.send('quit')
    this.worker.terminate()
    this.listeners.clear()
  }
}
