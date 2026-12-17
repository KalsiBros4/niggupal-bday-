import gsap from 'gsap'
import type { SelectedElimination } from './types'

export interface TimelineTargets {
  overlayEl: HTMLElement
  stageEl: HTMLElement
  pieceEl: HTMLElement
  fxEl: HTMLElement
  calloutEl: HTMLElement
  boardEl: HTMLElement | null
  squareSize: number
  reducedMotion: boolean
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v))
  }
  return el
}

function spawnParticles(
  fxEl: HTMLElement,
  count: number,
  color: string,
  secondaryColor: string,
  radius: number,
  shape: 'circle' | 'shard' | 'spark' = 'circle',
): HTMLElement[] {
  const nodes: HTMLElement[] = []
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span')
    p.className = `fx-particle fx-particle-${shape}`
    const size = Math.max(4, Math.round(radius * (0.08 + (i % 4) * 0.035)))
    p.style.width = `${size}px`
    p.style.height = shape === 'spark' ? `${size * 2.2}px` : `${size}px`
    p.style.background = i % 2 === 0 ? color : secondaryColor
    p.style.boxShadow = `0 0 8px ${color}`
    if (shape === 'shard') {
      p.style.clipPath = 'polygon(50% 0%, 100% 60%, 25% 100%, 0% 35%)'
    }
    fxEl.appendChild(p)
    nodes.push(p)
  }
  return nodes
}

function buildSvgStage(fxEl: HTMLElement, size: number): SVGSVGElement {
  const svg = createSvgElement('svg', {
    viewBox: '-100 -100 200 200',
    width: size * 2.6,
    height: size * 2.6,
    class: 'fx-svg-stage',
  })
  fxEl.appendChild(svg)
  return svg
}

/**
 * Builds and plays a GSAP timeline for any of the 16 elimination types.
 * Returns a cleanup handle that safely kills tweens and removes temporary nodes.
 */
export function runEliminationTimeline(
  elimination: SelectedElimination,
  targets: TimelineTargets,
  onComplete: () => void,
): () => void {
  const { spec, variantIndex, intensity, angleDeg } = elimination
  const { stageEl, pieceEl, fxEl, calloutEl, boardEl, squareSize, reducedMotion } = targets
  const createdNodes: Element[] = []
  let finished = false

  const safeComplete = () => {
    if (finished) return
    finished = true
    onComplete()
  }

  const cleanup = () => {
    tl.kill()
    gsap.killTweensOf([stageEl, pieceEl, fxEl, calloutEl, boardEl].filter(Boolean))
    if (boardEl) gsap.set(boardEl, { clearProps: 'transform' })
    createdNodes.forEach((n) => n.remove())
    fxEl.innerHTML = ''
  }

  if (reducedMotion) {
    const tl = gsap.timeline({ onComplete: safeComplete })
    tl.fromTo(calloutEl, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.14 })
      .to(pieceEl, { opacity: 0, scale: 0.65, duration: 0.25 }, 0.05)
      .to(calloutEl, { opacity: 0, duration: 0.15 }, 0.26)
    return () => {
      tl.kill()
    }
  }

  const tl = gsap.timeline({ onComplete: safeComplete })
  const durScale = Math.max(0.85, Math.min(1.5, spec.durationMs / 1150))
  const particleCount = Math.round((12 + variantIndex * 3) * intensity)
  const spread = squareSize * (0.95 + variantIndex * 0.15) * intensity

  // Callout pop (shared comic-book punch, customized per elimination)
  tl.fromTo(
    calloutEl,
    { opacity: 0, scale: 0.4, rotation: (variantIndex % 2 === 0 ? -10 : 8), y: 10 },
    { opacity: 1, scale: 1, rotation: (variantIndex % 2 === 0 ? -4 : 4), y: -squareSize * 0.55, duration: 0.22, ease: 'back.out(2.2)' },
    0.12,
  ).to(calloutEl, { opacity: 0, y: `-=${14}`, scale: 1.1, duration: 0.22 }, 0.78 * durScale)

  // Screen shake helper for heavy impacts
  if (spec.screenShake && boardEl) {
    const shakeAmp = 5 * intensity
    tl.to(
      boardEl,
      {
        x: shakeAmp,
        y: -shakeAmp * 0.6,
        duration: 0.05,
        repeat: 5,
        yoyo: true,
        ease: 'sine.inOut',
        clearProps: 'transform',
      },
      0.16,
    )
  }

  const svg = buildSvgStage(fxEl, squareSize)
  createdNodes.push(svg)

  switch (spec.id) {
    case 'hulk-smash':
    case 'meteor-impact': {
      // Shockwave rings + downward slam + debris shards
      const ring = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 14,
        fill: 'none',
        stroke: spec.primaryColor,
        'stroke-width': 8,
      })
      const crack = createSvgElement('path', {
        d: 'M-55,-15 L-10,-4 L-38,42 M12,-58 L4,-8 L56,18 M-18,52 L8,14 L48,-35',
        fill: 'none',
        stroke: spec.secondaryColor,
        'stroke-width': 3.5,
        'stroke-linecap': 'round',
      })
      svg.append(ring, crack)
      const shards = spawnParticles(fxEl, particleCount, spec.primaryColor, spec.secondaryColor, squareSize, 'shard')
      createdNodes.push(...shards)

      tl.fromTo(pieceEl, { scale: 1.15, y: -squareSize * 0.35 }, { scale: 0.2, y: 8, opacity: 0, duration: 0.35, ease: 'power4.in' }, 0.08)
        .fromTo(ring, { attr: { r: 8 }, opacity: 1 }, { attr: { r: 88 }, opacity: 0, duration: 0.55, ease: 'power2.out' }, 0.16)
        .fromTo(crack, { opacity: 0, scale: 0.4, transformOrigin: 'center' }, { opacity: 1, scale: 1.15, duration: 0.25 }, 0.16)
        .to(crack, { opacity: 0, duration: 0.35 }, 0.52)
        .fromTo(
          shards,
          { x: 0, y: 0, opacity: 1, scale: 1 },
          {
            x: (i) => Math.cos(((i / shards.length) * Math.PI * 2) + (angleDeg * Math.PI) / 180) * spread,
            y: (i) => Math.sin(((i / shards.length) * Math.PI * 2) + (angleDeg * Math.PI) / 180) * spread,
            rotation: () => gsap.utils.random(-260, 260),
            opacity: 0,
            scale: 0.2,
            duration: 0.65,
            ease: 'power3.out',
          },
          0.18,
        )
      break
    }

    case 'repulsor-blast':
    case 'plasma-incineration': {
      // Directional energy beam + bright flash + vaporization
      const beam = createSvgElement('rect', {
        x: -120,
        y: -14,
        width: 240,
        height: 28,
        rx: 14,
        fill: spec.primaryColor,
        transform: `rotate(${angleDeg})`,
      })
      const core = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 22,
        fill: spec.secondaryColor,
      })
      svg.append(beam, core)
      const sparks = spawnParticles(fxEl, particleCount, spec.primaryColor, spec.secondaryColor, squareSize, 'spark')
      createdNodes.push(...sparks)

      tl.fromTo(beam, { opacity: 0, scaleX: 0, transformOrigin: 'center' }, { opacity: 0.95, scaleX: 1, duration: 0.16, ease: 'power4.out' }, 0.05)
        .fromTo(core, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1.8, duration: 0.2 }, 0.12)
        .to(pieceEl, { scale: 1.25, filter: 'brightness(3)', opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.16)
        .to([beam, core], { opacity: 0, scale: 0.4, duration: 0.35 }, 0.38)
        .fromTo(
          sparks,
          { x: 0, y: 0, opacity: 1 },
          {
            x: (i) => Math.cos((i / sparks.length) * Math.PI * 2) * spread,
            y: (i) => Math.sin((i / sparks.length) * Math.PI * 2) * spread,
            opacity: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          0.2,
        )
      break
    }

    case 'thor-thunder':
    case 'venom-explosion': {
      // Jagged lightning arcs + electric burst
      const bolt1 = createSvgElement('polyline', {
        points: '-15,-95 10,-35 -18,-10 16,32 -8,88',
        fill: 'none',
        stroke: spec.primaryColor,
        'stroke-width': 7,
        'stroke-linejoin': 'round',
      })
      const bolt2 = createSvgElement('polyline', {
        points: '65,-65 18,-18 38,8 -22,55',
        fill: 'none',
        stroke: spec.secondaryColor,
        'stroke-width': 4,
        'stroke-linejoin': 'round',
      })
      svg.append(bolt1, bolt2)
      const sparks = spawnParticles(fxEl, particleCount, spec.primaryColor, spec.secondaryColor, squareSize, 'spark')
      createdNodes.push(...sparks)

      tl.fromTo([bolt1, bolt2], { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1.05, duration: 0.12, repeat: 2, yoyo: true }, 0.05)
        .to(pieceEl, { x: 4, duration: 0.04, repeat: 6, yoyo: true }, 0.08)
        .to(pieceEl, { scale: 0.1, opacity: 0, duration: 0.25, ease: 'power3.in' }, 0.32)
        .to([bolt1, bolt2], { opacity: 0, duration: 0.22 }, 0.48)
        .fromTo(
          sparks,
          { x: 0, y: 0, opacity: 1 },
          {
            x: (i) => Math.cos((i / sparks.length) * Math.PI * 2) * spread,
            y: (i) => Math.sin((i / sparks.length) * Math.PI * 2) * spread,
            rotation: () => gsap.utils.random(0, 360),
            opacity: 0,
            duration: 0.52,
          },
          0.22,
        )
      break
    }

    case 'strange-portal':
    case 'dimensional-rift': {
      // Rotating portal / rift opening underneath, piece drops/tears in, portal snaps shut
      const outer = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 56,
        fill: 'none',
        stroke: spec.primaryColor,
        'stroke-width': 6,
        'stroke-dasharray': '14 8',
      })
      const inner = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 36,
        fill: '#080b0a',
        stroke: spec.secondaryColor,
        'stroke-width': 3,
      })
      svg.append(outer, inner)
      const sparks = spawnParticles(fxEl, particleCount, spec.primaryColor, spec.secondaryColor, squareSize, 'circle')
      createdNodes.push(...sparks)

      tl.fromTo([outer, inner], { scale: 0, opacity: 0, transformOrigin: 'center' }, { scale: 1.1, opacity: 1, duration: 0.28, ease: 'back.out(1.7)' }, 0.04)
        .to(outer, { rotation: 220, transformOrigin: 'center', duration: 0.95, ease: 'none' }, 0.04)
        .to(pieceEl, { scale: 0.05, rotation: 360, y: 12, opacity: 0, duration: 0.5, ease: 'power3.in' }, 0.24)
        .to([outer, inner], { scale: 0, opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.78)
        .fromTo(
          sparks,
          { x: 0, y: 0, opacity: 0.9 },
          {
            x: (i) => Math.cos((i / sparks.length) * Math.PI * 2) * spread * 0.85,
            y: (i) => Math.sin((i / sparks.length) * Math.PI * 2) * spread * 0.85,
            opacity: 0,
            duration: 0.7,
          },
          0.25,
        )
      break
    }

    case 'scarlet-chaos':
    case 'molecular-erasure':
    case 'time-collapse': {
      // Reality warp / disintegration / rapid aging into dust
      const hex = createSvgElement('polygon', {
        points: '0,-62 54,-31 54,31 0,62 -54,31 -54,-31',
        fill: 'none',
        stroke: spec.primaryColor,
        'stroke-width': 5,
      })
      svg.append(hex)
      const motes = spawnParticles(fxEl, particleCount + 6, spec.primaryColor, spec.secondaryColor, squareSize, 'circle')
      createdNodes.push(...motes)

      tl.fromTo(hex, { scale: 0.2, opacity: 0, rotation: 0, transformOrigin: 'center' }, { scale: 1.15, opacity: 1, rotation: 90, duration: 0.35 }, 0.05)
        .to(pieceEl, { skewX: 22, scale: 0.85, filter: 'contrast(1.8) saturate(0.2)', duration: 0.25 }, 0.12)
        .to(pieceEl, { opacity: 0, scale: 0.15, y: -18, duration: 0.45, ease: 'power2.in' }, 0.35)
        .to(hex, { scale: 1.6, opacity: 0, duration: 0.35 }, 0.65)
        .fromTo(
          motes,
          { x: () => gsap.utils.random(-14, 14), y: () => gsap.utils.random(-14, 14), opacity: 0.95 },
          {
            x: () => gsap.utils.random(-spread, spread),
            y: () => gsap.utils.random(-spread, spread) - 18,
            opacity: 0,
            scale: 0.1,
            duration: 0.85,
            ease: 'power1.out',
          },
          0.22,
        )
      break
    }

    case 'absolute-zero': {
      // Ice crystal lock + shatter into icy shards
      const crystal = createSvgElement('polygon', {
        points: '0,-68 38,-24 24,52 -24,52 -38,-24',
        fill: `${spec.primaryColor}44`,
        stroke: spec.secondaryColor,
        'stroke-width': 4,
      })
      svg.append(crystal)
      const shards = spawnParticles(fxEl, particleCount + 4, spec.primaryColor, spec.secondaryColor, squareSize, 'shard')
      createdNodes.push(...shards)

      tl.fromTo(crystal, { scale: 0.2, opacity: 0, transformOrigin: 'center' }, { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.05)
        .to(pieceEl, { filter: 'hue-rotate(170deg) brightness(1.6)', duration: 0.25 }, 0.1)
        .to([crystal, pieceEl], { scale: 1.2, opacity: 0, duration: 0.18 }, 0.45)
        .fromTo(
          shards,
          { x: 0, y: 0, opacity: 1, scale: 1 },
          {
            x: (i) => Math.cos((i / shards.length) * Math.PI * 2) * spread,
            y: (i) => Math.sin((i / shards.length) * Math.PI * 2) * spread,
            rotation: () => gsap.utils.random(-360, 360),
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
          },
          0.45,
        )
      break
    }

    case 'black-hole':
    case 'gravity-crush':
    case 'shadow-devourer': {
      // Gravitational vortex pulls piece & particles inward, then snaps
      const vortex = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 48,
        fill: '#07050c',
        stroke: spec.primaryColor,
        'stroke-width': 6,
      })
      const halo = createSvgElement('circle', {
        cx: 0,
        cy: 0,
        r: 68,
        fill: 'none',
        stroke: spec.secondaryColor,
        'stroke-width': 2.5,
        'stroke-dasharray': '10 6',
      })
      svg.append(halo, vortex)
      const motes = spawnParticles(fxEl, particleCount + 4, spec.primaryColor, spec.secondaryColor, squareSize, 'circle')
      createdNodes.push(...motes)

      tl.fromTo([vortex, halo], { scale: 0, opacity: 0, transformOrigin: 'center' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.04)
        .to(halo, { rotation: -360, transformOrigin: 'center', duration: 0.9, ease: 'none' }, 0.04)
        .to(pieceEl, { scale: 0, rotation: 540, opacity: 0, duration: 0.55, ease: 'power4.in' }, 0.22)
        .fromTo(
          motes,
          {
            x: (i) => Math.cos((i / motes.length) * Math.PI * 2) * spread,
            y: (i) => Math.sin((i / motes.length) * Math.PI * 2) * spread,
            opacity: 0.95,
          },
          { x: 0, y: 0, opacity: 0, scale: 0.1, duration: 0.65, ease: 'power3.in' },
          0.16,
        )
        .to([vortex, halo], { scale: 0, opacity: 0, duration: 0.22 }, 0.85)
      break
    }

    case 'divine-execution': {
      // Twin diagonal energy slashes + radiant pillar
      const slash1 = createSvgElement('line', {
        x1: -75,
        y1: -75,
        x2: 75,
        y2: 75,
        stroke: spec.primaryColor,
        'stroke-width': 9,
        'stroke-linecap': 'round',
      })
      const slash2 = createSvgElement('line', {
        x1: 75,
        y1: -75,
        x2: -75,
        y2: 75,
        stroke: spec.secondaryColor,
        'stroke-width': 6,
        'stroke-linecap': 'round',
      })
      svg.append(slash1, slash2)
      const sparks = spawnParticles(fxEl, particleCount, spec.primaryColor, spec.secondaryColor, squareSize, 'spark')
      createdNodes.push(...sparks)

      tl.fromTo(slash1, { opacity: 0, scale: 0.2, transformOrigin: 'center' }, { opacity: 1, scale: 1.15, duration: 0.14, ease: 'power4.out' }, 0.06)
        .fromTo(slash2, { opacity: 0, scale: 0.2, transformOrigin: 'center' }, { opacity: 1, scale: 1.15, duration: 0.14, ease: 'power4.out' }, 0.18)
        .to(pieceEl, { scale: 1.15, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.25)
        .to([slash1, slash2], { opacity: 0, duration: 0.28 }, 0.52)
        .fromTo(
          sparks,
          { x: 0, y: 0, opacity: 1 },
          {
            x: (i) => Math.cos((i / sparks.length) * Math.PI * 2) * spread,
            y: (i) => Math.sin((i / sparks.length) * Math.PI * 2) * spread,
            opacity: 0,
            duration: 0.55,
          },
          0.25,
        )
      break
    }
  }

  return cleanup
}
