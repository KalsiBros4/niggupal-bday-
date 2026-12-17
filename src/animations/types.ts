import type { CaptureContext } from '../types/chess'

export type EliminationId =
  | 'hulk-smash'
  | 'repulsor-blast'
  | 'thor-thunder'
  | 'strange-portal'
  | 'scarlet-chaos'
  | 'venom-explosion'
  | 'absolute-zero'
  | 'black-hole'
  | 'molecular-erasure'
  | 'meteor-impact'
  | 'shadow-devourer'
  | 'divine-execution'
  | 'dimensional-rift'
  | 'plasma-incineration'
  | 'gravity-crush'
  | 'time-collapse'

export type AnimationTier = 'standard' | 'elaborate' | 'rare'

export type SoundFamily =
  | 'heavy-impact'
  | 'energy-beam'
  | 'electric-burst'
  | 'mystic-portal'
  | 'shatter-ice'
  | 'void-warp'
  | 'blade-slash'
  | 'time-glitch'

export interface TierWeights {
  standard: number
  elaborate: number
  rare: number
}

export interface EliminationSpec {
  id: EliminationId
  name: string
  tier: AnimationTier
  callout: string
  subtext: string
  primaryColor: string
  secondaryColor: string
  variants: readonly [string, string, ...string[]]
  durationMs: number
  soundFamily: SoundFamily
  screenShake: boolean
}

export interface SelectedElimination {
  id: number
  spec: EliminationSpec
  variantIndex: number
  variantLabel: string
  /** Particle & visual intensity multiplier (0.85 - 1.45) */
  intensity: number
  /** Randomized directional angle in degrees (0 - 360) */
  angleDeg: number
  /** Randomized sound variation index (0 - 2) */
  soundVariation: number
  /** Whether a queen capture boosted the visual intensity */
  isQueenEnhanced: boolean
  context: CaptureContext
}

export interface AnimationManagerOptions {
  rng?: () => number
  tierWeights?: TierWeights
  /** Probability (0-1) that capturing a queen boosts the tier to elaborate/rare */
  queenBoostChance?: number
}
