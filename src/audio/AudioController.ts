import type { SoundFamily } from '../animations/types'

/**
 * Pure Web Audio API sound synthesizer.
 * Requires no external audio files, respects mute state, and never autoplays
 * before explicit user interaction.
 */
export class AudioController {
  private ctx: AudioContext | null = null
  private muted = false
  private unlocked = false
  private ambienceGain: GainNode | null = null
  private ambienceOsc: OscillatorNode | null = null

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  /** Must be called from a user gesture (click/keydown) to unlock Web Audio. */
  unlock() {
    this.unlocked = true
    const ctx = this.ensureContext()
    if (ctx && !this.muted && !this.ambienceOsc) {
      this.startAmbience(ctx)
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(muted ? 0 : 0.025, this.ctx.currentTime, 0.12)
    }
  }

  isMuted(): boolean {
    return this.muted
  }

  private startAmbience(ctx: AudioContext) {
    if (this.ambienceOsc) return
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'sawtooth'
    osc.frequency.value = 55 // Low A1 Latverian citadel hum
    filter.type = 'lowpass'
    filter.frequency.value = 140
    gain.gain.value = this.muted ? 0 : 0.025

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start()

    this.ambienceOsc = osc
    this.ambienceGain = gain
  }

  playMove() {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.07)

    gain.gain.setValueAtTime(0.16, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.085)
  }

  playCheck() {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    ;[440, 554.37].forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, now + idx * 0.04)
      gain.gain.setValueAtTime(0.08, now + idx * 0.04)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.04)
      osc.stop(now + 0.36)
    })
  }

  playCapture(family: SoundFamily, variation = 0) {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const pitchFactor = 1 + (variation - 1) * 0.12

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    switch (family) {
      case 'heavy-impact': {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(140 * pitchFactor, now)
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.32)
        gain.gain.setValueAtTime(0.32, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
        break
      }
      case 'energy-beam': {
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(860 * pitchFactor, now)
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.28)
        gain.gain.setValueAtTime(0.14, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
        break
      }
      case 'electric-burst': {
        osc.type = 'square'
        osc.frequency.setValueAtTime(620 * pitchFactor, now)
        osc.frequency.setValueAtTime(980 * pitchFactor, now + 0.06)
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.25)
        gain.gain.setValueAtTime(0.11, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26)
        break
      }
      case 'mystic-portal': {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(260 * pitchFactor, now)
        osc.frequency.exponentialRampToValueAtTime(520 * pitchFactor, now + 0.25)
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.45)
        gain.gain.setValueAtTime(0.16, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46)
        break
      }
      case 'shatter-ice': {
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(1450 * pitchFactor, now)
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.22)
        gain.gain.setValueAtTime(0.16, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
        break
      }
      case 'blade-slash': {
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(1100 * pitchFactor, now)
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.18)
        gain.gain.setValueAtTime(0.14, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
        break
      }
      case 'void-warp':
      case 'time-glitch': {
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(340 * pitchFactor, now)
        osc.frequency.linearRampToValueAtTime(120 * pitchFactor, now + 0.42)
        gain.gain.setValueAtTime(0.2, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)
        break
      }
    }

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.5)
  }

  playCinematicTransition() {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(110, now)
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.35)
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.42)
  }

  playVictory() {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const notes = [261.63, 329.63, 392.0, 523.25]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + i * 0.11)
      gain.gain.setValueAtTime(0.15, now + i * 0.11)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.11)
      osc.stop(now + i * 0.11 + 0.52)
    })
  }

  playDefeat() {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const notes = [220, 196, 164.81, 130.81]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, now + i * 0.14)
      gain.gain.setValueAtTime(0.09, now + i * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.14)
      osc.stop(now + i * 0.14 + 0.58)
    })
  }

  destroy() {
    if (this.ambienceOsc) {
      try {
        this.ambienceOsc.stop()
      } catch {
        // ignore if already stopped
      }
      this.ambienceOsc.disconnect()
      this.ambienceOsc = null
    }
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
    }
  }
}
