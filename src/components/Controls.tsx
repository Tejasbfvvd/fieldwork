import { Plus, RotateCcw, Shuffle, X } from 'lucide-react'
import type { FieldConfig, FieldMode } from '../lib/types'
import { MODE_LABELS } from '../lib/presets'

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, format }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  format?: (value: number) => string
}) {
  const progress = ((value - min) / (max - min)) * 100
  return (
    <label className="group block py-3">
      <span className="mb-2.5 flex items-center justify-between gap-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white/55">
        <span>{label}</span>
        <span className="font-mono text-[11px] tracking-normal text-white/90">{format ? format(value) : value}{unit}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="field-range block w-full"
        style={{ '--range-progress': `${progress}%` } as React.CSSProperties}
      />
    </label>
  )
}

export function Segmented<T extends string | number>({ value, options, onChange, columns }: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  columns?: number
}) {
  return (
    <div className="grid gap-1 rounded-lg bg-white/[0.045] p-1" style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`min-h-8 rounded-md px-2 text-[10px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 ${value === option.value ? 'bg-[#eff2e8] text-[#11130f] shadow-sm' : 'text-white/45 hover:bg-white/[0.06] hover:text-white/85'}`}
          aria-pressed={value === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, detail, checked, onChange }: { label: string; detail?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 py-3 text-left" aria-pressed={checked}>
      <span>
        <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">{label}</span>
        {detail && <span className="mt-1 block text-[10px] leading-relaxed text-white/35">{detail}</span>}
      </span>
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-[#d7ff3f]' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#11130f] transition-transform duration-300 ${checked ? 'translate-x-[18px]' : 'translate-x-0.5 bg-white/70'}`} />
      </span>
    </button>
  )
}

export type ControlTab = 'field' | 'motion' | 'style'

export function Controls({ config, tab, onChange, onReset, onReseed }: {
  config: FieldConfig
  tab: ControlTab
  onChange: <K extends keyof FieldConfig>(key: K, value: FieldConfig[K]) => void
  onReset: () => void
  onReseed: () => void
}) {
  const updatePalette = (index: number, color: string) => {
    const palette = [...config.palette]
    palette[index] = color
    onChange('palette', palette)
  }

  return (
    <div className="px-5 pb-6 pt-2">
      {tab === 'field' && (
        <div className="animate-control-in">
          <div className="mb-5">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Force model</div>
            <select
              value={config.mode}
              onChange={(event) => onChange('mode', event.target.value as FieldMode)}
              className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.055] px-3 py-3 text-[12px] text-white outline-none transition-colors focus:border-[#d7ff3f]/60"
            >
              {Object.entries(MODE_LABELS).map(([value, label]) => <option key={value} value={value} className="bg-[#171916]">{label}</option>)}
            </select>
            <p className="mt-2 text-[10px] leading-relaxed text-white/35">Switching models keeps your palette and composition settings, but generates a fresh population.</p>
          </div>
          <Slider label="Population" value={config.count} min={120} max={2200} step={10} onChange={(value) => onChange('count', value)} />
          <Slider label="Field scale" value={config.scale} min={0.4} max={6} step={0.05} onChange={(value) => onChange('scale', value)} format={(value) => value.toFixed(2)} />
          <Slider label="Turbulence" value={config.turbulence} min={0} max={2} step={0.01} onChange={(value) => onChange('turbulence', value)} format={(value) => value.toFixed(2)} />
          <div className="my-4 h-px bg-white/[0.08]" />
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Mirror symmetry</span>
            <span className="font-mono text-[10px] text-white/50">{config.symmetry}×</span>
          </div>
          <Segmented value={config.symmetry} onChange={(value) => onChange('symmetry', value)} options={[{ value: 1 as const, label: 'Off' }, { value: 2 as const, label: 'Dual' }, { value: 4 as const, label: 'Quad' }]} />
          <Toggle label="Edge wrapping" detail="Recycle across opposite boundaries" checked={config.wrap} onChange={(value) => onChange('wrap', value)} />
          <div className="mt-4 rounded-xl border border-white/[0.08] bg-black/10 p-3.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/40">Deterministic seed</span>
              <button type="button" onClick={onReseed} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#d7ff3f] transition-opacity hover:opacity-65"><Shuffle size={12} /> New seed</button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={999999}
                value={config.seed}
                onChange={(event) => onChange('seed', Math.max(1, Math.min(999999, Number(event.target.value) || 1)))}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-white/30"
              />
              <button type="button" onClick={onReset} className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:bg-white/10 hover:text-white" title="Clear trails and restart"><RotateCcw size={14} /></button>
            </div>
          </div>
        </div>
      )}

      {tab === 'motion' && (
        <div className="animate-control-in">
          <Slider label="Simulation speed" value={config.speed} min={0.05} max={2.5} step={0.05} unit="×" onChange={(value) => onChange('speed', value)} format={(value) => value.toFixed(2)} />
          <Slider label="Trail persistence" value={config.trail} min={35} max={99} onChange={(value) => onChange('trail', value)} unit="%" />
          <div className="mb-2 mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Pointer behavior</div>
          <Segmented value={config.pointerMode} onChange={(value) => onChange('pointerMode', value)} options={[{ value: 'attract' as const, label: 'Attract' }, { value: 'repel' as const, label: 'Repel' }]} />
          <Slider label="Pointer force" value={config.pointerForce} min={0} max={400} step={5} onChange={(value) => onChange('pointerForce', value)} />
          <Slider label="Influence radius" value={config.pointerRadius} min={40} max={420} step={5} unit=" px" onChange={(value) => onChange('pointerRadius', value)} />
          <div className="mt-4 rounded-xl border border-[#d7ff3f]/15 bg-[#d7ff3f]/[0.045] p-4">
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d7ff3f]">Direct manipulation</div>
            <p className="text-[11px] leading-[1.65] text-white/45">Hover to bend the field. Press and drag to multiply pointer force by 2.2. Release and the population settles back into its force model.</p>
          </div>
          <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-[10px] leading-relaxed text-white/35">
            <div className="flex justify-between"><span>Velocity cap</span><span className="font-mono text-white/55">{Math.round(90 + config.speed * 160)} px/s</span></div>
            <div className="flex justify-between"><span>Frame delta cap</span><span className="font-mono text-white/55">34 ms</span></div>
            <div className="flex justify-between"><span>Particle lifespan</span><span className="font-mono text-white/55">5—22 s</span></div>
          </div>
        </div>
      )}

      {tab === 'style' && (
        <div className="animate-control-in">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Stroke geometry</div>
          <Segmented value={config.geometry} onChange={(value) => onChange('geometry', value)} options={[{ value: 'lines' as const, label: 'Lines' }, { value: 'dots' as const, label: 'Dots' }, { value: 'ribbons' as const, label: 'Ribbons' }]} />
          <Slider label="Line weight" value={config.lineWidth} min={0.2} max={3.5} step={0.05} unit=" px" onChange={(value) => onChange('lineWidth', value)} format={(value) => value.toFixed(2)} />
          <Slider label="Particle scale" value={config.particleSize} min={0.3} max={2.5} step={0.05} unit="×" onChange={(value) => onChange('particleSize', value)} format={(value) => value.toFixed(2)} />
          <Slider label="Film grain" value={config.grain} min={0} max={70} onChange={(value) => onChange('grain', value)} unit="%" />
          <div className="my-4 h-px bg-white/[0.08]" />
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Palette / {config.palette.length}</span>
            {config.palette.length < 5 && <button type="button" onClick={() => onChange('palette', [...config.palette, '#ffffff'])} className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#d7ff3f] hover:opacity-65"><Plus size={12} /> Add</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            {config.palette.map((color, index) => (
              <div key={`${index}-${color}`} className="group relative h-10 w-10 overflow-hidden rounded-lg border border-white/15" style={{ background: color }}>
                <input aria-label={`Palette color ${index + 1}`} type="color" value={color} onChange={(event) => updatePalette(index, event.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                {config.palette.length > 1 && <button type="button" aria-label="Remove color" onClick={() => onChange('palette', config.palette.filter((_, i) => i !== index))} className="absolute -right-1 -top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-[#171916] text-white shadow-md group-hover:flex"><X size={10} /></button>}
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-lg border border-white/[0.08] px-3 py-2.5">
            <label htmlFor="field-background" className="text-[10px] font-medium uppercase tracking-[0.13em] text-white/45">Canvas ground</label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase text-white/50">{config.background}</span>
              <input id="field-background" type="color" value={config.background} onChange={(event) => onChange('background', event.target.value)} className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent" />
            </div>
          </div>
          <div className="mb-2 mt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Color accumulation</div>
          <Segmented value={config.blend} onChange={(value) => onChange('blend', value)} options={[{ value: 'source-over' as const, label: 'Normal' }, { value: 'lighter' as const, label: 'Lighten' }, { value: 'multiply' as const, label: 'Multiply' }]} />
          <div className="my-4 h-px bg-white/[0.08]" />
          <Toggle label="Artwork titling" detail="Include title and field metadata" checked={config.showTitle} onChange={(value) => onChange('showTitle', value)} />
          <input
            value={config.title}
            maxLength={32}
            disabled={!config.showTitle}
            onChange={(event) => onChange('title', event.target.value)}
            placeholder="UNTITLED FIELD"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-3 text-[12px] font-medium uppercase tracking-[0.06em] text-white outline-none transition-colors placeholder:text-white/20 focus:border-[#d7ff3f]/60 disabled:opacity-35"
          />
        </div>
      )}
    </div>
  )
}
