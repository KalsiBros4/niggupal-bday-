import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { AnimationManager } from './animations/AnimationManager'
import type { SelectedElimination } from './animations/types'
import { AudioController } from './audio/AudioController'
import { DoomDialogueEngine } from './chess/doomDialogue'
import {
  assignRandomColor,
  countCapturedPieces,
  executeMove,
  extractMoveRecords,
  findCheckedKingSquare,
  getDrawReason,
  getLegalTargets,
  needsPromotion,
  oppositeColor,
  undoPlayerTurn,
} from './chess/gameController'
import { ChessBoard } from './components/ChessBoard'
import { DoomPortrait } from './components/DoomPortrait'
import { EndingCinematic } from './components/EndingCinematic'
import { IntelSidebar } from './components/IntelSidebar'
import { OpeningCinematic } from './components/OpeningCinematic'
import { PromotionModal } from './components/PromotionModal'
import { DoomEngine, type EngineStatus } from './engine/stockfishWorker'
import {
  DIFFICULTY_CONFIGS,
  type DifficultyLevel,
  type DrawReason,
  type GameResult,
  type PlayerColor,
  type PromotionPiece,
} from './types/chess'

function App() {
  const gameRef = useRef(new Chess())
  const engineRef = useRef<DoomEngine | null>(null)
  const animManagerRef = useRef(new AnimationManager())
  const audioRef = useRef(new AudioController())
  const dialogueRef = useRef(new DoomDialogueEngine())
  const turnToken = useRef(0)

  const [fen, setFen] = useState(gameRef.current.fen())
  const [playerColor, setPlayerColor] = useState<PlayerColor>(() => assignRandomColor())
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(1800)
  const [selected, setSelected] = useState<Square | null>(null)
  const [legalTargets, setLegalTargets] = useState<Square[]>([])
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null)
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null)
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('loading')
  const [thinking, setThinking] = useState(false)
  const [activeElimination, setActiveElimination] = useState<SelectedElimination | null>(null)
  const [checkmateBanner, setCheckmateBanner] = useState<{ winner: 'player' | 'ai' } | null>(null)
  const [gameResult, setGameResult] = useState<GameResult>(null)
  const [drawReason, setDrawReason] = useState<DrawReason | null>(null)
  const [showIntro, setShowIntro] = useState(true)
  const [muted, setMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [message, setMessage] = useState('Your move, mortal. Show Doom what passes for courage.')

  const pendingAfterAnimRef = useRef<(() => void) | null>(null)
  const checkmateTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const engine = new DoomEngine(setEngineStatus, 1800)
    engineRef.current = engine
    const audio = audioRef.current
    return () => {
      if (checkmateTimerRef.current !== null) {
        window.clearTimeout(checkmateTimerRef.current)
      }
      engine.destroy()
      engineRef.current = null
      audio.destroy()
    }
  }, [])

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const game = gameRef.current
  const aiColor = oppositeColor(playerColor)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const checkedKing = useMemo(() => findCheckedKingSquare(game), [fen])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const moveLog = useMemo(() => extractMoveRecords(game), [fen])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const playerCaptured = useMemo(() => countCapturedPieces(game, playerColor), [fen, playerColor])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const doomCaptured = useMemo(() => countCapturedPieces(game, aiColor), [fen, aiColor])

  const concludeIfGameOver = useCallback(
    (activePlayerColor: PlayerColor): boolean => {
      const current = gameRef.current
      if (current.isCheckmate()) {
        const winner: 'player' | 'ai' = current.turn() !== activePlayerColor ? 'player' : 'ai'
        setThinking(false)
        setCheckmateBanner({ winner })
        setMessage(
          dialogueRef.current.react({ type: winner === 'player' ? 'win' : 'loss' }),
        )
        if (winner === 'player') {
          audioRef.current.playVictory()
        } else {
          audioRef.current.playDefeat()
        }
        checkmateTimerRef.current = window.setTimeout(() => {
          setCheckmateBanner(null)
          setGameResult(winner === 'player' ? 'win' : 'loss')
        }, 1250)
        return true
      }

      if (current.isDraw()) {
        const reason = getDrawReason(current)
        setDrawReason(reason)
        setGameResult('draw')
        setThinking(false)
        setMessage(dialogueRef.current.react({ type: 'draw' }))
        return true
      }

      if (current.isCheck()) {
        audioRef.current.playCheck()
        setMessage(
          dialogueRef.current.react({
            type: current.turn() === activePlayerColor ? 'doom-check' : 'player-check',
          }),
        )
      }
      return false
    },
    [],
  )

  const askDoom = useCallback(
    async (
      positionFen: string,
      token: number,
      activePlayerColor: PlayerColor,
      activeDifficulty: DifficultyLevel,
    ) => {
      setThinking(true)
      setMessage('Doom is calculating every possible future...')
      try {
        const uci = await engineRef.current?.bestMove(positionFen, activeDifficulty)
        if (!uci || token !== turnToken.current) return

        const from = uci.slice(0, 2) as Square
        const to = uci.slice(2, 4) as Square
        const promotion = (uci[4] as PromotionPiece | undefined) ?? undefined
        const result = executeMove(gameRef.current, from, to, activePlayerColor, promotion)

        if (!result) {
          setThinking(false)
          return
        }

        setFen(gameRef.current.fen())
        setLastMove({ from, to })
        setSelected(null)
        setLegalTargets([])
        setThinking(false)

        const afterMove = () => {
          if (token !== turnToken.current) return
          const over = concludeIfGameOver(activePlayerColor)
          if (!over && !gameRef.current.isCheck()) {
            if (result.captureContext) {
              setMessage(
                dialogueRef.current.react({
                  type: 'doom-capture',
                  piece: result.captureContext.capturedPiece,
                }),
              )
            } else if (result.move.isKingsideCastle() || result.move.isQueensideCastle()) {
              setMessage(dialogueRef.current.react({ type: 'castle', who: 'doom' }))
            } else if (result.move.promotion) {
              setMessage(dialogueRef.current.react({ type: 'promotion', who: 'doom' }))
            } else {
              setMessage(dialogueRef.current.react({ type: 'quiet-doom-move' }))
            }
          }
        }

        if (result.captureContext) {
          setMessage(
            dialogueRef.current.react({
              type: 'doom-capture',
              piece: result.captureContext.capturedPiece,
            }),
          )
          const elimination = animManagerRef.current.selectForCapture(result.captureContext)
          audioRef.current.playCapture(elimination.spec.soundFamily, elimination.soundVariation)
          pendingAfterAnimRef.current = afterMove
          setActiveElimination(elimination)
        } else {
          audioRef.current.playMove()
          afterMove()
        }
      } catch (error) {
        if (token !== turnToken.current) return
        setThinking(false)
        setMessage(error instanceof Error ? error.message : 'The Doombots have malfunctioned.')
      }
    },
    [concludeIfGameOver],
  )

  const commitPlayerMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      const token = turnToken.current
      const result = executeMove(gameRef.current, from, to, playerColor, promotion)
      if (!result) return

      setFen(gameRef.current.fen())
      setLastMove({ from, to })
      setSelected(null)
      setLegalTargets([])
      setPendingPromotion(null)

      const afterMove = () => {
        if (token !== turnToken.current) return
        if (!concludeIfGameOver(playerColor)) {
          void askDoom(gameRef.current.fen(), token, playerColor, difficulty)
        }
      }

      if (result.captureContext) {
        setMessage(
          result.move.isEnPassant()
            ? dialogueRef.current.react({ type: 'en-passant', who: 'player' })
            : dialogueRef.current.react({
                type: 'player-capture',
                piece: result.captureContext.capturedPiece,
              }),
        )
        const elimination = animManagerRef.current.selectForCapture(result.captureContext)
        audioRef.current.playCapture(elimination.spec.soundFamily, elimination.soundVariation)
        pendingAfterAnimRef.current = afterMove
        setActiveElimination(elimination)
      } else {
        if (result.move.isKingsideCastle() || result.move.isQueensideCastle()) {
          setMessage(dialogueRef.current.react({ type: 'castle', who: 'player' }))
        } else if (result.move.promotion) {
          setMessage(dialogueRef.current.react({ type: 'promotion', who: 'player' }))
        }
        audioRef.current.playMove()
        afterMove()
      }
    },
    [askDoom, concludeIfGameOver, difficulty, playerColor],
  )

  const handleEliminationComplete = useCallback((completedId: number) => {
    setActiveElimination((current) => {
      if (!current || current.id !== completedId) return current
      return null
    })
    const next = pendingAfterAnimRef.current
    pendingAfterAnimRef.current = null
    if (next) next()
  }, [])

  const onSquareClick = (square: Square) => {
    audioRef.current.unlock()
    if (
      thinking ||
      activeElimination ||
      checkmateBanner ||
      pendingPromotion ||
      gameResult ||
      showIntro ||
      engineStatus !== 'ready' ||
      game.turn() !== playerColor
    ) {
      return
    }

    const piece = game.get(square)
    if (selected && legalTargets.includes(square)) {
      if (needsPromotion(game, selected, square)) {
        setPendingPromotion({ from: selected, to: square })
        return
      }
      commitPlayerMove(selected, square)
      return
    }

    if (piece?.color === playerColor) {
      setSelected(square)
      setLegalTargets(getLegalTargets(game, square))
    } else {
      setSelected(null)
      setLegalTargets([])
    }
  }

  const startNewGame = useCallback(
    (nextDifficulty: DifficultyLevel = difficulty) => {
      audioRef.current.unlock()
      audioRef.current.playCinematicTransition()

      if (checkmateTimerRef.current !== null) {
        window.clearTimeout(checkmateTimerRef.current)
        checkmateTimerRef.current = null
      }

      turnToken.current++
      const token = turnToken.current
      pendingAfterAnimRef.current = null
      engineRef.current?.newGame()
      gameRef.current.reset()
      animManagerRef.current.resetHistory()

      const nextColor = assignRandomColor()
      setPlayerColor(nextColor)
      setDifficulty(nextDifficulty)
      setFen(gameRef.current.fen())
      setSelected(null)
      setLegalTargets([])
      setPendingPromotion(null)
      setLastMove(null)
      setThinking(false)
      setActiveElimination(null)
      setCheckmateBanner(null)
      setGameResult(null)
      setDrawReason(null)
      setShowIntro(false)

      setMessage(
        dialogueRef.current.react({
          type: 'start',
          playerColor: nextColor,
          difficulty: nextDifficulty,
        }),
      )
      if (nextColor === 'b') {
        void askDoom(gameRef.current.fen(), token, nextColor, nextDifficulty)
      }
    },
    [askDoom, difficulty],
  )

  const handleDifficultyChange = async (nextLevel: DifficultyLevel) => {
    setDifficulty(nextLevel)
    await engineRef.current?.setDifficulty(nextLevel)
  }

  const handleUndo = () => {
    audioRef.current.unlock()
    if (thinking || activeElimination || checkmateBanner || gameResult || showIntro) return
    const undone = undoPlayerTurn(gameRef.current, playerColor)
    if (!undone) return

    setFen(gameRef.current.fen())
    setSelected(null)
    setLegalTargets([])
    setLastMove(null)
    setMessage(dialogueRef.current.react({ type: 'undo' }))
  }

  const toggleMute = () => {
    audioRef.current.unlock()
    const next = !muted
    audioRef.current.setMuted(next)
    setMuted(next)
  }

  const toggleFullscreen = async () => {
    audioRef.current.unlock()
    if (!isFullscreen) {
      setIsFullscreen(true)
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen()
        }
      } catch {
        // CSS focus-fullscreen mode remains active even if native fullscreen is blocked
      }
    } else {
      setIsFullscreen(false)
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen()
        }
      } catch {
        // ignore
      }
    }
  }

  const canUndo =
    !thinking &&
    !activeElimination &&
    !checkmateBanner &&
    !gameResult &&
    !showIntro &&
    (game.turn() === playerColor ? moveLog.length >= 2 : moveLog.length >= 1)

  const statusLabel =
    gameResult === 'win'
      ? 'MISSION COMPLETE'
      : gameResult === 'loss'
        ? 'DOOM WINS'
        : gameResult === 'draw'
          ? 'TRUCE DECLARED'
          : activeElimination
            ? 'ELIMINATION!'
            : thinking
              ? 'DOOM IS THINKING'
              : 'YOUR TURN'

  const diffCfg = DIFFICULTY_CONFIGS[difficulty]

  return (
    <main className={`app-shell ${isFullscreen ? 'is-board-fullscreen' : ''}`}>
      <div className="halftone" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">D</span>
          <span>
            DOOMSDAY <i>///</i> THE FINAL GAMBIT
          </span>
        </div>
        <div className="topbar-actions">
          <div className="top-tag">
            A MULTIVERSAL CRISIS <span>•</span> CLASSIFIED
          </div>
          <button
            type="button"
            className="mute-button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? '🔇 MUTED' : '🔊 AUDIO ON'}
          </button>
        </div>
      </header>

      <section className="hero-strip">
        <div className="hero-copy">
          <div className="eyebrow">EARTH-616 // LATVERIA // THREAT LEVEL: OMEGA</div>
          <h1>
            CHECKMATE
            <br />
            <em>THE TYRANT.</em>
          </h1>
          <p>One board. One chance. One Spider-Man to save.</p>
        </div>
        <DoomPortrait difficulty={difficulty} variant="hero" />
      </section>

      <section className="game-layout">
        <div className="board-column">
          <div className="bot-chat-bubble" aria-live="polite">
            <span className="bot-chat-tag">DOOM:</span>
            <span>{message}</span>
          </div>
          <div className="opponent-bar">
            <DoomPortrait difficulty={difficulty} variant="avatar" />
            <div className="player-meta">
              <strong>DOCTOR DOOM</strong>
              <span>
                {aiColor === 'w' ? 'WHITE' : 'BLACK'} · {diffCfg.codename}
              </span>
            </div>
            <div className="turn-pill">{statusLabel}</div>
          </div>

          <ChessBoard
            game={game}
            playerColor={playerColor}
            selected={selected}
            legalTargets={legalTargets}
            lastMove={lastMove}
            checkedKing={checkedKing}
            activeElimination={activeElimination}
            checkmateBanner={checkmateBanner}
            onSquareClick={onSquareClick}
            onEliminationComplete={handleEliminationComplete}
          />

          <div className="player-bar">
            <div className="avatar player-avatar">NP</div>
            <div className="player-meta">
              <strong>niggupal</strong>
              <span>
                {playerColor === 'w' ? 'WHITE' : 'BLACK'} · RESCUE OPERATIVE
              </span>
            </div>
            <div className="material-count">
              {`TAKEN ${Object.values(playerCaptured).reduce((sum, count) => sum + count, 0)}`}
            </div>
          </div>

          <div className="board-controls">
            <div className="control-buttons">
              <button type="button" className="control-button" onClick={() => startNewGame()}>
                ↻ NEW GAME
              </button>
              <button
                type="button"
                className="control-button"
                onClick={handleUndo}
                disabled={!canUndo}
              >
                ↶ UNDO
              </button>
            </div>
            <button
              type="button"
              className="control-button fullscreen-btn"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Exit fullscreen board' : 'Fullscreen board'}
            >
              {isFullscreen ? '✕ EXIT FULLSCREEN' : '⛶ FULLSCREEN BOARD'}
            </button>
          </div>
        </div>

        <IntelSidebar
          message={message}
          gameResult={gameResult}
          engineStatus={engineStatus}
          difficulty={difficulty}
          thinking={thinking}
          playerColor={playerColor}
          playerCaptured={playerCaptured}
          doomCaptured={doomCaptured}
          moveLog={moveLog}
        />
      </section>

      <footer className="footer">
        <span>DOOMSDAY: THE FINAL GAMBIT</span>
        <span>AN UNAUTHORIZED MULTIVERSAL INCIDENT</span>
        <span>© YOUR FRIENDSHIP, 2026</span>
      </footer>

      {pendingPromotion && (
        <PromotionModal
          color={playerColor}
          onSelect={(piece) =>
            commitPlayerMove(pendingPromotion.from, pendingPromotion.to, piece)
          }
          onCancel={() => {
            setPendingPromotion(null)
            setSelected(null)
            setLegalTargets([])
          }}
        />
      )}

      {gameResult && (
        <EndingCinematic
          result={gameResult}
          drawReason={drawReason}
          moveCount={moveLog.length}
          onPlayAgain={() => startNewGame()}
        />
      )}

      {showIntro && (
        <OpeningCinematic
          engineStatus={engineStatus}
          difficulty={difficulty}
          onSelectDifficulty={(lvl) => void handleDifficultyChange(lvl)}
          onStartBattle={() => startNewGame(difficulty)}
        />
      )}
    </main>
  )
}

export default App
