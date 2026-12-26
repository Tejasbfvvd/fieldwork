import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { FieldEngine, isLightColor } from '../lib/engine'
import type { FieldConfig, FieldStats } from '../lib/types'

export interface FieldCanvasHandle {
  getEngine: () => FieldEngine | null
  reset: () => void
  thumbnail: () => string
  exportImage: (scale?: number) => string
}

interface FieldCanvasProps {
  config: FieldConfig
  playing?: boolean
  animated?: boolean
  interactive?: boolean
  overlay?: boolean
  className?: string
  onStats?: (stats: FieldStats) => void
  onEngage?: () => void
}

const noiseSvg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.86' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E")`

export const FieldCanvas = forwardRef<FieldCanvasHandle, FieldCanvasProps>(function FieldCanvas(
  { config, playing = true, animated = true, interactive = true, overlay = false, className = '', onStats, onEngage },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<FieldEngine | null>(null)
  const statsRef = useRef(onStats)
  const initialPlaying = useRef(playing)
  const [inView, setInView] = useState(true)
  statsRef.current = onStats

  useImperativeHandle(ref, () => ({
    getEngine: () => engineRef.current,
    reset: () => engineRef.current?.reset(true),
    thumbnail: () => engineRef.current?.toDataURL(0.45, true, 'image/jpeg', 0.78) ?? '',
    exportImage: (scale = 2) => engineRef.current?.toDataURL(scale, true) ?? '',
  }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new FieldEngine(canvas, config, (stats) => statsRef.current?.(stats), animated)
    engineRef.current = engine
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      engine.resize(rect.width, rect.height)
      if (!animated || !initialPlaying.current) engine.renderFrames(animated ? 85 : 125)
    }
    resize()
    const observer = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '180px' })
    observer.observe(canvas)
    visibilityObserver.observe(canvas)
    engine.setPlaying(playing)
    return () => {
      observer.disconnect()
      visibilityObserver.disconnect()
      engine.destroy()
      engineRef.current = null
    }
    // The engine is intentionally created once; subsequent values stream through effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animated])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    const cleared = engine.setConfig(config)
    if (!animated) engine.renderFrames(90)
    else if (!playing && cleared) engine.renderFrames(85)
  }, [config, animated, playing])

  useEffect(() => {
    engineRef.current?.setPlaying(playing && inView)
  }, [playing, inView])

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>, down?: boolean) => {
    if (!interactive) return
    const rect = event.currentTarget.getBoundingClientRect()
    engineRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top, true, down)
  }

  const light = isLightColor(config.background)

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: config.background }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-pan-y"
        aria-label={`${config.title || 'Untitled'} — interactive ${config.mode} particle artwork`}
        onPointerMove={(event) => updatePointer(event)}
        onPointerEnter={(event) => updatePointer(event)}
        onPointerLeave={() => engineRef.current?.clearPointer()}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          updatePointer(event, true)
          onEngage?.()
        }}
        onPointerUp={(event) => updatePointer(event, false)}
      />
      {config.grain > 0 && (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{ backgroundImage: noiseSvg, opacity: config.grain / 145 }}
        />
      )}
      {overlay && config.showTitle && (
        <div className={`pointer-events-none absolute inset-0 flex flex-col justify-between p-[4.2%] ${light ? 'text-[#11120f]' : 'text-[#f4f1e8]'}`}>
          <div className="flex justify-between gap-4 text-[clamp(7px,0.68vw,10px)] font-semibold uppercase tracking-[0.19em]">
            <span>Fieldwork / Generative study</span>
            <span>Seed {config.seed.toString().padStart(6, '0')}</span>
          </div>
          <div className="flex items-end justify-between gap-5">
            <div className="max-w-[78%] truncate text-[clamp(25px,4.6vw,68px)] font-medium uppercase leading-[0.86] tracking-[-0.065em]">
              {config.title.trim() || 'Untitled field'}
            </div>
            <div className="hidden whitespace-nowrap pb-1 text-[clamp(7px,0.62vw,9px)] font-semibold uppercase tracking-[0.16em] sm:block">
              {config.mode} / {config.count} particles
            </div>
          </div>
        </div>
      )}
    </div>
  )
})
