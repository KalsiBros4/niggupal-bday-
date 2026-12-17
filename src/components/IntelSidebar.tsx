import type { PieceSymbol } from 'chess.js'
import { PIECE_GLYPHS, type CapturedCounts, oppositeColor } from '../chess/gameController'
import type { EngineStatus } from '../engine/stockfishWorker'
import {
  DIFFICULTY_CONFIGS,
  type DifficultyLevel,
  type GameResult,
  type MoveRecord,
  type PlayerColor,
} from '../types/chess'

interface IntelSidebarProps {
  message: string
  gameResult: GameResult
  engineStatus: EngineStatus
  difficulty: DifficultyLevel
  thinking: boolean
  playerColor: PlayerColor
  playerCaptured: CapturedCounts
  doomCaptured: CapturedCounts
  moveLog: MoveRecord[]
}

const PIECE_ORDER: Exclude<PieceSymbol, 'k'>[] = ['q', 'r', 'b', 'n', 'p']

export function IntelSidebar({
  message,
  gameResult,
  engineStatus,
  difficulty,
  thinking,
  playerColor,
  playerCaptured,
  doomCaptured,
  moveLog,
}: IntelSidebarProps) {
  const aiColor = oppositeColor(playerColor)
  const diffCfg = DIFFICULTY_CONFIGS[difficulty]

  return (
    <aside className="intel-column">
      <div className="panel doom-panel">
        <div className="panel-heading">
          <span>01 / DIRECT TRANSMISSION</span>
          <span className="live-dot">● LIVE</span>
        </div>
        <div className="speech-label">DOCTOR DOOM SAYS:</div>
        <p key={message} className="doom-quote">
          {message}
        </p>
        <div className="quote-tail">— DOOM</div>
      </div>

      <div className="panel mission-panel">
        <div className="panel-heading">02 / RESCUE STATUS</div>
        <div className="miles-card">
          <div className="miles-art">
            <div className="spider-emblem">✦</div>
            <div className="miles-name">
              MILES
              <br />
              MORALES
            </div>
            <div className="web-lines" />
          </div>
          <div className="miles-info">
            <strong>SUBJECT: SPIDER-MAN</strong>
            <span>LOCATION: DOOMSTADT CITADEL</span>
            <span>STATUS: {gameResult === 'win' ? 'FREED' : 'IMPRISONED'}</span>
            <div className={`rescue-status ${gameResult === 'win' ? 'freed' : ''}`}>
              {gameResult === 'win' ? '♥ RESCUED' : '◈ AWAITING EXTRACTION'}
            </div>
          </div>
        </div>
      </div>

      <div className="panel engine-panel">
        <div className="panel-heading">03 / DOOM INTELLIGENCE</div>
        <div className="engine-state">
          <span className={`status-led ${engineStatus}`} />
          {engineStatus === 'ready'
            ? 'ENGINE ONLINE'
            : engineStatus === 'error'
              ? 'ENGINE FAILURE'
              : 'INITIALIZING ENGINE'}
        </div>
        <div className="engine-meter">
          <span
            style={{
              width:
                engineStatus === 'ready' ? '100%' : engineStatus === 'error' ? '0%' : '42%',
            }}
          />
        </div>
        <div className="engine-note">
          STOCKFISH 19 · {diffCfg.codename}
        </div>
        {thinking && (
          <div className="thinking-line">
            <span /> CALCULATING VARIATIONS
          </div>
        )}
      </div>

      <div className="panel captured-panel">
        <div className="panel-heading">04 / BATTLE DAMAGE</div>
        <div className="captured-sublabel">CAPTURED BY YOU</div>
        <div className="captured-row">
          {PIECE_ORDER.map((p) => (
            <div className="captured-item" key={`p-${p}`}>
              <span>{PIECE_GLYPHS[aiColor][p]}</span>
              <b>×{playerCaptured[p]}</b>
            </div>
          ))}
        </div>
        <div className="captured-sublabel">CAPTURED BY DOOM</div>
        <div className="captured-row">
          {PIECE_ORDER.map((p) => (
            <div className="captured-item" key={`ai-${p}`}>
              <span>{PIECE_GLYPHS[playerColor][p]}</span>
              <b>×{doomCaptured[p]}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="move-panel">
        <div className="panel-heading">
          FIELD LOG <span>{moveLog.length} PLY</span>
        </div>
        <div className="move-list">
          {moveLog.length === 0 ? (
            <span className="empty-log">No moves recorded. The battle awaits.</span>
          ) : (
            moveLog.map((move, i) => (
              <span
                key={`${move.ply}-${move.san}`}
                className={move.color === 'w' ? 'white-san' : 'black-san'}
              >
                {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                {move.san}
              </span>
            ))
          )}
        </div>
      </div>
    </aside>
  )
}
