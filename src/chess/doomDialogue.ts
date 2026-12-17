import type { PieceSymbol } from 'chess.js'
import type { DifficultyLevel, PlayerColor } from '../types/chess'

export type DialogueEvent =
  | { type: 'start'; playerColor: PlayerColor; difficulty: DifficultyLevel }
  | { type: 'player-capture'; piece: PieceSymbol }
  | { type: 'doom-capture'; piece: PieceSymbol }
  | { type: 'player-check' }
  | { type: 'doom-check' }
  | { type: 'castle'; who: 'player' | 'doom' }
  | { type: 'en-passant'; who: 'player' | 'doom' }
  | { type: 'promotion'; who: 'player' | 'doom' }
  | { type: 'undo' }
  | { type: 'quiet-doom-move' }
  | { type: 'win' }
  | { type: 'loss' }
  | { type: 'draw' }

const PLAYER_CAPTURE_LINES: Record<Exclude<PieceSymbol, 'k'>, string[]> = {
  p: [
    'You took a pawn, niggupal? Even Ant-Man’s ants put up a bigger fight.',
    'A Latverian foot-soldier falls. Relax, I have ten thousand Doombots in storage.',
    'Congrats, you knocked over a pawn. Call the Avengers, I’m sure they’re impressed.',
  ],
  n: [
    'My knight! Even Valkyrie’s Pegasus would’ve dodged that.',
    'You caught my knight—clearly you’ve been taking lessons from Daredevil.',
    'Down goes the steed. Don’t worry, Doom’s cavalry never stays down for long.',
  ],
  b: [
    'My bishop?! Even Doctor Strange couldn’t foresee such disrespect.',
    'You sniped my bishop like Hawkeye—except you actually didn’t miss.',
    'A diagonal ambush? Very sneaky, niggupal. Loki would approve.',
  ],
  r: [
    'You smashed my rook! Did Hulk borrow your mouse?',
    'My fortress tower falls?! Stark Tower lasted longer than that!',
    'A rook down... Reed Richards would be smug about that trade. I hate Reed Richards.',
  ],
  q: [
    'IMPOSSIBLE! You took Doom’s queen?! Who gave you the Reality Stone?!',
    'My queen?! Wanda Maximoff herself couldn’t have hexed that harder.',
    'Enjoy that queen capture, niggupal. Doom is officially taking this personally.',
  ],
}

const DOOM_CAPTURE_LINES: Record<Exclude<PieceSymbol, 'k'>, string[]> = {
  p: [
    'Your pawn just vanished faster than Spider-Man’s Stark internship.',
    'One less pawn, niggupal. Tell Nick Fury your frontline is leaking.',
    'Swept off the board! Even Star-Lord’s dance-off had better defense.',
  ],
  n: [
    'Your knight is gone. Guess it didn’t have Vibranium armor.',
    'Say goodbye to your knight—Thor’s hammer hits softer than that.',
    'Captured! Your horsey just got sent to the Quantum Realm.',
  ],
  b: [
    'Your bishop is history. Not even Wong could portal that one to safety.',
    'Sniped! Doom’s aim puts Bullseye to shame.',
    'That bishop walked right into a Latverian laser grid.',
  ],
  r: [
    'Your rook just got snapped harder than half the universe!',
    'Tower down! Tell Tony Stark his architecture needs work.',
    'Crushed your rook. Hulk Smash? Please—DOOM Smash.',
  ],
  q: [
    'YOUR QUEEN IS MINE! Even Captain Marvel couldn’t save that blunder.',
    'Check the scoreboard, niggupal—your queen just got banished to the Dark Dimension.',
    'A catastrophic loss for you! Miles is shaking his head from the cage.',
  ],
}

const QUIET_MOVE_LINES = [
  'Your move, niggupal. Tick-tock—Miles is getting bored in that prism.',
  'Doom sees 14,000,605 futures. You lose in almost all of them.',
  'Interesting choice... if your strategy came from Deadpool.',
  'Latverian steel meets mortal hesitation. Make your move.',
  'Even Groot plays faster than this, niggupal.',
  'You’re playing like Peter Parker before his morning coffee.',
]

export class DoomDialogueEngine {
  private lastLine = ''

  private pick(pool: string[]): string {
    const filtered = pool.filter((line) => line !== this.lastLine)
    const source = filtered.length > 0 ? filtered : pool
    const chosen = source[Math.floor(Math.random() * source.length)]
    this.lastLine = chosen
    return chosen
  }

  react(event: DialogueEvent): string {
    switch (event.type) {
      case 'start': {
        const side = event.playerColor === 'w' ? 'White' : 'Black'
        if (event.difficulty === 1200) {
          return `DOOMBOT SENTRY ONLINE. You have ${side}, niggupal. Try not to trip over your own pawns.`
        }
        if (event.difficulty === 1500) {
          return `IRON CAPTAIN REPORTING. You command ${side}, niggupal. My armor is thicker than Captain America’s shield.`
        }
        if (event.difficulty === 2000) {
          return `GOD EMPEROR DOOM SPEAKS. You have ${side}, niggupal. Even the Infinity Gauntlet couldn’t save you here.`
        }
        return `You command ${side}, niggupal. Defeat Doom—or Miles Morales stays in Latverian custody.`
      }

      case 'player-capture':
        if (event.piece === 'k') return 'Impossible.'
        return this.pick(PLAYER_CAPTURE_LINES[event.piece])

      case 'doom-capture':
        if (event.piece === 'k') return 'Doom claims the board.'
        return this.pick(DOOM_CAPTURE_LINES[event.piece])

      case 'player-check':
        return this.pick([
          'You dare check Doom, niggupal? Bold for someone without an Infinity Stone.',
          'Check?! Mere static—Iron Man’s repulsors tickle harder.',
          'A temporary inconvenience. Doom does not kneel.',
        ])

      case 'doom-check':
        return this.pick([
          'CHECK! Your king is sweating harder than Bruce Banner in traffic.',
          'CHECK, niggupal! Nowhere to swing now, Spider-friend.',
          'Doom’s shadow falls over your king. Move it—if you can.',
        ])

      case 'castle':
        return event.who === 'player'
          ? 'Castling? Hiding behind a rook like Loki behind an illusion.'
          : 'Doom fortifies the citadel. Try breaking through Latverian stone.'

      case 'en-passant':
        return event.who === 'player'
          ? 'EN PASSANT?! Did Doctor Strange teach you that rule-bending trick?!'
          : 'En passant! Even your Spider-Sense missed that capture.'

      case 'promotion':
        return event.who === 'player'
          ? 'A pawn promoted? Cute. Still no match for Latverian sorcery.'
          : 'Behold! Doom’s pawn ascends like Phoenix from the ashes.'

      case 'undo':
        return this.pick([
          'Rewinding time, niggupal?! Who gave you the Time Stone?!',
          'A takeback?! Kang the Conqueror would file a complaint for that.',
          'Fine, rewrite the timeline. Doom will crush this branch too.',
        ])

      case 'quiet-doom-move':
        return this.pick(QUIET_MOVE_LINES)

      case 'win':
        return 'Impossible... DOOM HAS BEEN OUTPLAYED. Take your Spider-Man and leave Latveria!'

      case 'loss':
        return 'CHECKMATE! DOOM PREVAILS, niggupal. Miles remains in my stasis prism.'

      case 'draw':
        return 'A stalemate truce? Even Thanos respects a balanced board... for now.'
    }
  }
}
