import type { CaptureContext } from '../types/chess'
import type {
  AnimationManagerOptions,
  AnimationTier,
  EliminationId,
  EliminationSpec,
  SelectedElimination,
  TierWeights,
} from './types'

export const DEFAULT_TIER_WEIGHTS: TierWeights = {
  standard: 0.65,
  elaborate: 0.25,
  rare: 0.10,
}

export const ELIMINATION_CATALOG: readonly EliminationSpec[] = [
  // --- STANDARD TIER (65%) ---
  {
    id: 'hulk-smash',
    name: 'Hulk Ground Smash',
    tier: 'standard',
    callout: 'SMASH!',
    subtext: 'GAMMA SHOCKWAVE',
    primaryColor: '#69d944',
    secondaryColor: '#e8f59a',
    variants: ['Fist Crater', 'Seismic Shockwave', 'Gamma Slam'],
    durationMs: 1150,
    soundFamily: 'heavy-impact',
    screenShake: true,
  },
  {
    id: 'repulsor-blast',
    name: 'Iron Man Repulsor Blast',
    tier: 'standard',
    callout: 'BLAST!',
    subtext: 'REPULSOR DISCHARGE',
    primaryColor: '#5ce1ff',
    secondaryColor: '#ffcf56',
    variants: ['Dual Beam', 'Unibeam Surge', 'Arc Ricochet'],
    durationMs: 1050,
    soundFamily: 'energy-beam',
    screenShake: false,
  },
  {
    id: 'thor-thunder',
    name: 'Thor Thunder Strike',
    tier: 'standard',
    callout: 'KRAAK!',
    subtext: 'ASGARDIAN LIGHTNING',
    primaryColor: '#74d7ff',
    secondaryColor: '#f6fbff',
    variants: ['Mjolnir Bolt', 'Bifrost Storm', 'Sky Cleave'],
    durationMs: 1100,
    soundFamily: 'electric-burst',
    screenShake: true,
  },
  {
    id: 'venom-explosion',
    name: 'Miles Morales Venom Explosion',
    tier: 'standard',
    callout: 'ZAP!',
    subtext: 'BIO-ELECTRIC VENOM STRIKE',
    primaryColor: '#3ec8ff',
    secondaryColor: '#ff4858',
    variants: ['Bio-Electric Surge', 'Web-Zap Overload', 'Venom Nova'],
    durationMs: 1100,
    soundFamily: 'electric-burst',
    screenShake: false,
  },
  {
    id: 'plasma-incineration',
    name: 'Plasma Incineration',
    tier: 'standard',
    callout: 'VAPORIZED!',
    subtext: 'THERMAL PLASMA CONE',
    primaryColor: '#ff7b29',
    secondaryColor: '#ffe066',
    variants: ['Solar Flare', 'Thermal Meltdown', 'Core Ignition'],
    durationMs: 1100,
    soundFamily: 'energy-beam',
    screenShake: false,
  },
  {
    id: 'gravity-crush',
    name: 'Gravity Crush',
    tier: 'standard',
    callout: 'CRUSHED!',
    subtext: 'GRAVITON COMPRESSION',
    primaryColor: '#9b6bff',
    secondaryColor: '#d9c7ff',
    variants: ['Singularity Press', 'Implosion Ring', 'Mass Collapse'],
    durationMs: 1150,
    soundFamily: 'heavy-impact',
    screenShake: true,
  },
  {
    id: 'molecular-erasure',
    name: 'Molecular Erasure',
    tier: 'standard',
    callout: 'ERASED!',
    subtext: 'ATOMIC DISINTEGRATION',
    primaryColor: '#6ef3d6',
    secondaryColor: '#ffffff',
    variants: ['Atomic Scatter', 'Pixel Dissolve', 'Lattice Unbind'],
    durationMs: 1100,
    soundFamily: 'void-warp',
    screenShake: false,
  },
  {
    id: 'meteor-impact',
    name: 'Meteor Impact',
    tier: 'standard',
    callout: 'BOOM!',
    subtext: 'ORBITAL METEOR STRIKE',
    primaryColor: '#ff5c33',
    secondaryColor: '#ffd166',
    variants: ['Magma Strike', 'Orbital Drop', 'Crater Detonation'],
    durationMs: 1200,
    soundFamily: 'heavy-impact',
    screenShake: true,
  },

  // --- ELABORATE TIER (25%) ---
  {
    id: 'strange-portal',
    name: 'Doctor Strange Portal Banishment',
    tier: 'elaborate',
    callout: 'BANISHED!',
    subtext: 'ELDRITCH SLING RING',
    primaryColor: '#ff9d2e',
    secondaryColor: '#ffe29a',
    variants: ['Eldritch Ring', 'Mirror Drop', 'Mandala Seal'],
    durationMs: 1350,
    soundFamily: 'mystic-portal',
    screenShake: false,
  },
  {
    id: 'scarlet-chaos',
    name: 'Scarlet Witch Chaos Disintegration',
    tier: 'elaborate',
    callout: 'UNMADE!',
    subtext: 'CHAOS MAGIC HEX',
    primaryColor: '#ff2e63',
    secondaryColor: '#ff94b2',
    variants: ['Hex Warp', 'Crimson Hex', 'Reality Tear'],
    durationMs: 1350,
    soundFamily: 'mystic-portal',
    screenShake: true,
  },
  {
    id: 'absolute-zero',
    name: 'Absolute Zero',
    tier: 'elaborate',
    callout: 'SHATTER!',
    subtext: 'CRYO-STASIS FRACTURE',
    primaryColor: '#8ae8ff',
    secondaryColor: '#e6fbff',
    variants: ['Cryo Shatter', 'Frost Nova', 'Glacial Snap'],
    durationMs: 1300,
    soundFamily: 'shatter-ice',
    screenShake: false,
  },
  {
    id: 'shadow-devourer',
    name: 'Shadow Devourer',
    tier: 'elaborate',
    callout: 'CONSUMED!',
    subtext: 'ABYSSAL VOID TENDRILS',
    primaryColor: '#7c4dff',
    secondaryColor: '#1e1035',
    variants: ['Void Tendrils', 'Abyssal Bite', 'Eclipse Maw'],
    durationMs: 1350,
    soundFamily: 'void-warp',
    screenShake: false,
  },
  {
    id: 'divine-execution',
    name: 'Divine Execution',
    tier: 'elaborate',
    callout: 'CLEAVED!',
    subtext: 'ASTRAL ENERGY BLADE',
    primaryColor: '#ffe066',
    secondaryColor: '#ffffff',
    variants: ['Cross Slash', 'Judgment Pillar', 'Radiant Sever'],
    durationMs: 1250,
    soundFamily: 'blade-slash',
    screenShake: true,
  },

  // --- RARE SPECIAL TIER (10%) ---
  {
    id: 'black-hole',
    name: 'Black Hole',
    tier: 'rare',
    callout: 'OBLITERATED!',
    subtext: 'EVENT HORIZON ABSORPTION',
    primaryColor: '#b366ff',
    secondaryColor: '#ff85d0',
    variants: ['Event Horizon', 'Accretion Vortex', 'Void Singularity'],
    durationMs: 1550,
    soundFamily: 'void-warp',
    screenShake: true,
  },
  {
    id: 'dimensional-rift',
    name: 'Dimensional Rift',
    tier: 'rare',
    callout: 'FRACTURED!',
    subtext: 'MULTIVERSAL TEAR',
    primaryColor: '#00f5d4',
    secondaryColor: '#ff4ecd',
    variants: ['Multiverse Fracture', 'Quantum Split', 'Mirror Rupture'],
    durationMs: 1500,
    soundFamily: 'mystic-portal',
    screenShake: true,
  },
  {
    id: 'time-collapse',
    name: 'Time Collapse',
    tier: 'rare',
    callout: 'DECAYED!',
    subtext: 'TEMPORAL ENTROPY SURGE',
    primaryColor: '#9bc44a',
    secondaryColor: '#d8b75d',
    variants: ['Chrono Decay', 'Temporal Rewind', 'Epoch Dust'],
    durationMs: 1500,
    soundFamily: 'time-glitch',
    screenShake: false,
  },
] as const

/**
 * Centralized, piece-agnostic randomized elimination selector.
 * Uses weighted tiers, prevents immediate repetition, avoids the last 2
 * animations when possible, and supports an injectable RNG for tests.
 */
export class AnimationManager {
  private rng: () => number
  private tierWeights: TierWeights
  private queenBoostChance: number
  private recentHistory: EliminationId[] = []
  private nextId = 0

  constructor(options: AnimationManagerOptions = {}) {
    this.rng = options.rng ?? Math.random
    this.tierWeights = options.tierWeights ?? DEFAULT_TIER_WEIGHTS
    this.queenBoostChance = options.queenBoostChance ?? 0.5
  }

  setTierWeights(weights: TierWeights) {
    this.tierWeights = weights
  }

  resetHistory() {
    this.recentHistory = []
  }

  getRecentHistory(): readonly EliminationId[] {
    return [...this.recentHistory]
  }

  private pickTier(context: CaptureContext): { tier: AnimationTier; isQueenEnhanced: boolean } {
    const isQueen = context.capturedPiece === 'q'
    let isQueenEnhanced = false

    // Queen captures have a chance to upgrade into elaborate/rare tiers,
    // while still keeping full random variety and never locking to one animation.
    if (isQueen && this.rng() < this.queenBoostChance) {
      isQueenEnhanced = true
      const roll = this.rng()
      return {
        tier: roll < 0.65 ? 'elaborate' : 'rare',
        isQueenEnhanced,
      }
    }

    const total =
      this.tierWeights.standard + this.tierWeights.elaborate + this.tierWeights.rare
    const roll = this.rng() * total

    if (roll < this.tierWeights.standard) {
      return { tier: 'standard', isQueenEnhanced }
    }
    if (roll < this.tierWeights.standard + this.tierWeights.elaborate) {
      return { tier: 'elaborate', isQueenEnhanced }
    }
    return { tier: 'rare', isQueenEnhanced }
  }

  selectForCapture(context: CaptureContext): SelectedElimination {
    const { tier, isQueenEnhanced } = this.pickTier(context)
    const tierPool = ELIMINATION_CATALOG.filter((item) => item.tier === tier)

    // Prefer animations not in the last 2 picks
    const lastTwo = this.recentHistory.slice(-2)
    let candidates = tierPool.filter((item) => !lastTwo.includes(item.id))

    // Fallback 1: avoid at least the immediate previous animation in the same tier
    if (candidates.length === 0) {
      const lastOne = this.recentHistory[this.recentHistory.length - 1]
      candidates = tierPool.filter((item) => item.id !== lastOne)
    }

    // Fallback 2: use full catalog excluding last 2 if tier pool was exhausted
    if (candidates.length === 0) {
      candidates = ELIMINATION_CATALOG.filter((item) => !lastTwo.includes(item.id))
    }

    // Final safety fallback
    if (candidates.length === 0) {
      candidates = [...ELIMINATION_CATALOG]
    }

    const spec = candidates[Math.floor(this.rng() * candidates.length)]

    // Track last 2 history entries
    this.recentHistory.push(spec.id)
    if (this.recentHistory.length > 2) {
      this.recentHistory.shift()
    }

    const variantIndex = Math.floor(this.rng() * spec.variants.length)
    const variantLabel = spec.variants[variantIndex]

    // Context may modestly influence intensity (e.g. check/checkmate), never removing variety
    const baseIntensity = 0.9 + this.rng() * 0.45
    const checkBonus = context.isCheckmate ? 0.2 : context.isCheck ? 0.1 : 0
    const intensity = Number((baseIntensity + checkBonus).toFixed(2))

    const angleDeg = Math.floor(this.rng() * 360)
    const soundVariation = Math.floor(this.rng() * 3)

    return {
      id: ++this.nextId,
      spec,
      variantIndex,
      variantLabel,
      intensity,
      angleDeg,
      soundVariation,
      isQueenEnhanced,
      context,
    }
  }
}
