import type { FieldConfig, FieldStats } from './types'

interface Particle {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  mass: number
  phase: number
  color: number
  band: number
}

interface PointerState {
  x: number
  y: number
  active: boolean
  down: boolean
}

const TAU = Math.PI * 2

export function mulberry32(seed: number) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const fract = (n: number) => n - Math.floor(n)
const hash = (x: number, y: number, z: number) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123)
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const xf = smooth(x - xi)
  const yf = smooth(y - yi)
  const zf = smooth(z - zi)
  const n000 = hash(xi, yi, zi)
  const n100 = hash(xi + 1, yi, zi)
  const n010 = hash(xi, yi + 1, zi)
  const n110 = hash(xi + 1, yi + 1, zi)
  const n001 = hash(xi, yi, zi + 1)
  const n101 = hash(xi + 1, yi, zi + 1)
  const n011 = hash(xi, yi + 1, zi + 1)
  const n111 = hash(xi + 1, yi + 1, zi + 1)
  const x00 = lerp(n000, n100, xf)
  const x10 = lerp(n010, n110, xf)
  const x01 = lerp(n001, n101, xf)
  const x11 = lerp(n011, n111, xf)
  return lerp(lerp(x00, x10, yf), lerp(x01, x11, yf), zf) * 2 - 1
}

function fbm(x: number, y: number, z: number) {
  return noise3(x, y, z) * 0.62 + noise3(x * 2.03 + 9.2, y * 2.03 - 4.7, z * 1.7) * 0.27 + noise3(x * 4.01, y * 4.01, z * 2.1) * 0.11
}

function colorWithAlpha(hex: string, alpha: number) {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const number = Number.parseInt(full, 16)
  return `rgba(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`
}

export class FieldEngine {
  readonly canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private config: FieldConfig
  private particles: Particle[] = []
  private random: () => number
  private width = 1
  private height = 1
  private dpr = 1
  private time = 0
  private elapsed = 0
  private raf = 0
  private lastFrame = 0
  private statStart = 0
  private statFrames = 0
  private playing = true
  private destroyed = false
  private pointer: PointerState = { x: 0, y: 0, active: false, down: false }
  private onStats?: (stats: FieldStats) => void

  constructor(canvas: HTMLCanvasElement, config: FieldConfig, onStats?: (stats: FieldStats) => void, autoStart = true) {
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Canvas 2D is not supported by this browser.')
    this.canvas = canvas
    this.ctx = context
    this.config = { ...config, palette: [...config.palette] }
    this.random = mulberry32(config.seed)
    this.onStats = onStats
    if (autoStart) this.raf = requestAnimationFrame(this.loop)
  }

  resize(width: number, height: number, dpr = window.devicePixelRatio || 1) {
    const nextWidth = Math.max(1, Math.round(width))
    const nextHeight = Math.max(1, Math.round(height))
    const nextDpr = Math.min(2, Math.max(1, dpr))
    if (nextWidth === this.width && nextHeight === this.height && nextDpr === this.dpr && this.particles.length) return
    this.width = nextWidth
    this.height = nextHeight
    this.dpr = nextDpr
    this.canvas.width = Math.round(nextWidth * nextDpr)
    this.canvas.height = Math.round(nextHeight * nextDpr)
    this.ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0)
    this.reset(false)
  }

  setConfig(config: FieldConfig) {
    const previous = this.config
    const structural = previous.seed !== config.seed || previous.mode !== config.mode || previous.count !== config.count
    const clear = structural || previous.background !== config.background || previous.symmetry !== config.symmetry
    this.config = { ...config, palette: [...config.palette] }
    if (structural) this.reset(true)
    else if (clear) this.clear()
    return clear
  }

  setPlaying(playing: boolean) {
    this.playing = playing
    this.lastFrame = performance.now()
  }

  setPointer(x: number, y: number, active = true, down = this.pointer.down) {
    this.pointer = { x, y, active, down }
  }

  clearPointer() {
    this.pointer.active = false
    this.pointer.down = false
  }

  reset(resetTime = true) {
    this.random = mulberry32(this.config.seed)
    this.particles = Array.from({ length: Math.round(this.config.count) }, (_, index) => this.makeParticle(index, true))
    if (resetTime) {
      this.time = 0
      this.elapsed = 0
    }
    this.clear()
  }

  clear() {
    this.ctx.save()
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.ctx.globalCompositeOperation = 'source-over'
    this.ctx.globalAlpha = 1
    this.ctx.fillStyle = this.config.background
    this.ctx.fillRect(0, 0, this.width, this.height)
    this.ctx.restore()
  }

  private makeParticle(index: number, initial = false): Particle {
    const r = this.random
    let x = r() * this.width
    let y = r() * this.height
    if (this.config.mode === 'rain' && !initial) y = -r() * this.height * 0.15
    if (this.config.mode === 'orbit' && !initial) {
      const angle = r() * TAU
      const radius = Math.min(this.width, this.height) * (0.35 + r() * 0.25)
      x = this.width / 2 + Math.cos(angle) * radius
      y = this.height / 2 + Math.sin(angle) * radius
    }
    const maxLife = 5 + r() * 17
    return {
      x, y, px: x, py: y,
      vx: (r() - 0.5) * 8,
      vy: (r() - 0.5) * 8,
      life: initial ? r() * maxLife : maxLife,
      maxLife,
      size: 0.45 + r() * 1.25,
      mass: 0.55 + r() * 1.25,
      phase: r() * TAU,
      color: index % this.config.palette.length,
      band: index % 3,
    }
  }

  private respawn(particle: Particle, index: number) {
    Object.assign(particle, this.makeParticle(index, false))
  }

  private loop = (now: number) => {
    if (this.destroyed) return
    const dt = Math.min(0.034, Math.max(0.001, (now - (this.lastFrame || now - 16.67)) / 1000))
    this.lastFrame = now
    if (this.playing) {
      this.step(dt)
      this.statFrames += 1
      if (!this.statStart) this.statStart = now
      if (now - this.statStart > 650) {
        this.onStats?.({
          fps: Math.round((this.statFrames * 1000) / (now - this.statStart)),
          particles: this.particles.length,
          elapsed: this.elapsed,
        })
        this.statFrames = 0
        this.statStart = now
      }
    } else {
      this.statFrames = 0
      this.statStart = now
    }
    this.raf = requestAnimationFrame(this.loop)
  }

  renderFrames(frames: number) {
    for (let i = 0; i < frames; i += 1) this.step(1 / 60)
  }

  private step(dt: number) {
    const c = this.config
    const stepTime = dt * c.speed
    this.time += stepTime
    this.elapsed += dt
    const ctx = this.ctx
    const persistence = c.trail / 100
    const fadeAlpha = 0.004 + Math.pow(1 - persistence, 1.75) * 0.5

    ctx.save()
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.fillStyle = colorWithAlpha(c.background, fadeAlpha)
    ctx.fillRect(0, 0, this.width, this.height)
    ctx.globalCompositeOperation = c.blend
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const scale = c.scale / 650
    const centerX = this.width * 0.5 + Math.sin(this.time * 0.17) * this.width * 0.055
    const centerY = this.height * 0.5 + Math.cos(this.time * 0.13) * this.height * 0.06
    const attractors = [0, 1, 2].map((band) => ({
      x: this.width * (0.5 + Math.sin(this.time * (0.19 + band * 0.025) + band * 2.1) * (0.2 + band * 0.035)),
      y: this.height * (0.5 + Math.cos(this.time * (0.16 + band * 0.03) + band * 1.7) * (0.19 + band * 0.03)),
    }))

    for (let index = 0; index < this.particles.length; index += 1) {
      const p = this.particles[index]
      p.px = p.x
      p.py = p.y
      const n = fbm(p.x * scale, p.y * scale, this.time * 0.13 + p.band * 0.09)
      let ax = 0
      let ay = 0

      if (c.mode === 'flow') {
        const angle = n * Math.PI * (1.4 + c.turbulence * 1.8) + Math.sin(this.time * 0.09 + p.phase) * 0.22
        const force = 72 + p.mass * 28
        ax = Math.cos(angle) * force
        ay = Math.sin(angle) * force
      } else if (c.mode === 'orbit') {
        const dx = centerX - p.x
        const dy = centerY - p.y
        const distance = Math.max(18, Math.hypot(dx, dy))
        const inward = 24 + 12500 / (distance + 90)
        const tangent = (92 + 2800 / (distance + 40)) / p.mass
        ax = (dx / distance) * inward - (dy / distance) * tangent + n * 55 * c.turbulence
        ay = (dy / distance) * inward + (dx / distance) * tangent + n * 55 * c.turbulence
      } else if (c.mode === 'wave') {
        ax = 38 + p.mass * 22 + n * 32 * c.turbulence
        ay = Math.sin(p.x * scale * 2.2 + this.time * 1.25 + p.phase * 0.12) * (65 + 105 * c.turbulence)
        ay += Math.cos(p.y * scale * 1.4 - this.time * 0.65 + p.band) * 32 + n * 48
      } else if (c.mode === 'rain') {
        ax = n * 105 * c.turbulence + Math.sin(this.time + p.phase) * 13
        ay = 65 + p.mass * 105
      } else {
        const target = attractors[p.band]
        const dx = target.x - p.x
        const dy = target.y - p.y
        ax = dx * (0.65 + p.mass * 0.12) + n * 105 * c.turbulence
        ay = dy * (0.65 + p.mass * 0.12) + fbm(p.y * scale, p.x * scale, this.time * 0.1) * 105 * c.turbulence
      }

      if (this.pointer.active && c.pointerForce > 0) {
        const dx = this.pointer.x - p.x
        const dy = this.pointer.y - p.y
        const distance = Math.max(8, Math.hypot(dx, dy))
        if (distance < c.pointerRadius) {
          const falloff = Math.pow(1 - distance / c.pointerRadius, 2)
          const direction = c.pointerMode === 'attract' ? 1 : -1
          const force = c.pointerForce * falloff * direction * (this.pointer.down ? 2.2 : 1) * 5
          ax += (dx / distance) * force
          ay += (dy / distance) * force
        }
      }

      p.vx += ax * stepTime
      p.vy += ay * stepTime
      const damping = Math.pow(c.mode === 'swarm' ? 0.965 : 0.988, dt * 60)
      p.vx *= damping
      p.vy *= damping
      const maxVelocity = 90 + c.speed * 160
      const velocity = Math.hypot(p.vx, p.vy)
      if (velocity > maxVelocity) {
        p.vx = (p.vx / velocity) * maxVelocity
        p.vy = (p.vy / velocity) * maxVelocity
      }
      p.x += p.vx * stepTime
      p.y += p.vy * stepTime
      p.life -= dt * (0.55 + 0.25 / p.mass)

      let jumped = false
      const margin = 30
      if (c.wrap && c.mode !== 'orbit' && c.mode !== 'swarm') {
        if (p.x < -margin) { p.x = this.width + margin; jumped = true }
        if (p.x > this.width + margin) { p.x = -margin; jumped = true }
        if (p.y < -margin) { p.y = this.height + margin; jumped = true }
        if (p.y > this.height + margin) { p.y = -margin; jumped = true }
        if (jumped) { p.px = p.x; p.py = p.y }
      }

      const outside = p.x < -this.width * 0.25 || p.x > this.width * 1.25 || p.y < -this.height * 0.25 || p.y > this.height * 1.25
      const orbitCollapsed = c.mode === 'orbit' && Math.hypot(p.x - centerX, p.y - centerY) < 9
      if (p.life <= 0 || (!c.wrap && outside) || (c.mode === 'rain' && p.y > this.height + margin) || orbitCollapsed) {
        this.respawn(p, index)
        continue
      }
      if (!jumped) this.drawParticle(p)
    }
    ctx.restore()
  }

  private drawParticle(p: Particle) {
    const c = this.config
    const ctx = this.ctx
    const lifeFade = Math.min(1, (p.maxLife - p.life) * 2, p.life * 1.5)
    ctx.strokeStyle = c.palette[p.color % c.palette.length]
    ctx.fillStyle = ctx.strokeStyle
    ctx.globalAlpha = Math.max(0.025, lifeFade * (c.blend === 'lighter' ? 0.32 : 0.25))
    const width = Math.max(0.2, c.lineWidth * p.size * c.particleSize)

    const draw = (x0: number, y0: number, x1: number, y1: number) => {
      if (c.geometry === 'dots') {
        ctx.beginPath()
        ctx.arc(x1, y1, Math.max(0.25, width * 0.85), 0, TAU)
        ctx.fill()
        return
      }
      ctx.lineWidth = c.geometry === 'ribbons' ? width * 1.8 : width
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      if (c.geometry === 'ribbons') {
        const dx = x1 - x0
        const dy = y1 - y0
        const bend = Math.sin(p.phase + this.time) * Math.min(5, Math.hypot(dx, dy))
        ctx.quadraticCurveTo((x0 + x1) / 2 - dy * bend * 0.08, (y0 + y1) / 2 + dx * bend * 0.08, x1, y1)
      } else {
        ctx.lineTo(x1, y1)
      }
      ctx.stroke()
    }

    draw(p.px, p.py, p.x, p.y)
    if (c.symmetry >= 2) draw(this.width - p.px, p.py, this.width - p.x, p.y)
    if (c.symmetry === 4) {
      draw(p.px, this.height - p.py, p.x, this.height - p.y)
      draw(this.width - p.px, this.height - p.py, this.width - p.x, this.height - p.y)
    }
  }

  private composeExport(scale: number, includeTitle: boolean) {
    const output = document.createElement('canvas')
    output.width = Math.round(this.width * scale)
    output.height = Math.round(this.height * scale)
    const ctx = output.getContext('2d')
    if (!ctx) throw new Error('Unable to create export canvas.')
    ctx.fillStyle = this.config.background
    ctx.fillRect(0, 0, output.width, output.height)
    ctx.drawImage(this.canvas, 0, 0, output.width, output.height)

    if (this.config.grain > 0) {
      const random = mulberry32(this.config.seed + 99)
      const dots = Math.round((output.width * output.height / 2400) * (this.config.grain / 100))
      ctx.fillStyle = this.config.background === '#eee9e2' ? '#111111' : '#ffffff'
      for (let i = 0; i < dots; i += 1) {
        ctx.globalAlpha = random() * 0.11
        const size = random() * Math.max(1, scale * 0.75)
        ctx.fillRect(random() * output.width, random() * output.height, size, size)
      }
      ctx.globalAlpha = 1
    }

    if (includeTitle && this.config.showTitle) {
      const pad = Math.max(22, output.width * 0.035)
      const titleSize = Math.max(24, output.width * 0.052)
      const light = isLightColor(this.config.background)
      const foreground = light ? '#11120f' : '#f4f1e8'
      ctx.fillStyle = foreground
      ctx.textBaseline = 'alphabetic'
      ctx.font = `600 ${Math.max(9, output.width * 0.009)}px Arial, sans-serif`
      ctx.letterSpacing = `${Math.max(1, output.width * 0.0015)}px`
      ctx.fillText('FIELDWORK / GENERATIVE STUDY', pad, pad)
      ctx.textAlign = 'right'
      ctx.fillText(`SEED ${this.config.seed.toString().padStart(6, '0')}`, output.width - pad, pad)
      ctx.textAlign = 'left'
      ctx.font = `500 ${titleSize}px Arial, sans-serif`
      ctx.letterSpacing = `${-titleSize * 0.045}px`
      const title = (this.config.title.trim() || 'UNTITLED FIELD').toUpperCase().slice(0, 32)
      ctx.fillText(title, pad, output.height - pad * 0.85, output.width - pad * 2)
      ctx.font = `500 ${Math.max(9, output.width * 0.009)}px Arial, sans-serif`
      ctx.letterSpacing = `${Math.max(1, output.width * 0.001)}px`
      ctx.textAlign = 'right'
      ctx.fillText(`${this.config.mode.toUpperCase()} / ${this.particles.length} PARTICLES`, output.width - pad, output.height - pad)
    }
    return output
  }

  toDataURL(scale = 2, includeTitle = true, type = 'image/png', quality = 0.92) {
    return this.composeExport(scale, includeTitle).toDataURL(type, quality)
  }

  getStats(): FieldStats {
    return { fps: 0, particles: this.particles.length, elapsed: this.elapsed }
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.raf)
  }
}

export function isLightColor(hex: string) {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const number = Number.parseInt(full, 16)
  const r = (number >> 16) & 255
  const g = (number >> 8) & 255
  const b = number & 255
  return (r * 299 + g * 587 + b * 114) / 1000 > 150
}
