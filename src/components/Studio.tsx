import { motion } from 'framer-motion'
import { Activity, ArrowDownToLine, ChevronRight, Dices, FolderOpen, MousePointer2, Pause, Play, RotateCcw, Save, Share2, Shuffle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controls, type ControlTab } from './Controls'
import { FieldCanvas, type FieldCanvasHandle } from './FieldCanvas'
import { ExportDialog, LibraryDrawer, SaveDialog } from './StudioDialogs'
import { PRESETS } from '../lib/presets'
import type { FieldConfig, FieldStats, SavedField } from '../lib/types'

interface StudioProps {
  config: FieldConfig
  activePresetId: string
  library: SavedField[]
  updateConfig: <K extends keyof FieldConfig>(key: K, value: FieldConfig[K]) => void
  applyPreset: (id: string) => void
  loadField: (field: SavedField) => void
  saveField: (name: string, thumbnail: string) => SavedField
  removeField: (id: string) => void
  shareField: () => Promise<boolean>
  exportRecipe: () => void
  importRecipe: (file: File) => void
  notify: (message: string, detail?: string) => void
}

export function Studio(props: StudioProps) {
  const { config, activePresetId, updateConfig, applyPreset } = props
  const canvasRef = useRef<FieldCanvasHandle>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [tab, setTab] = useState<ControlTab>('field')
  const [stats, setStats] = useState<FieldStats>({ fps: 0, particles: config.count, elapsed: 0 })
  const [saveOpen, setSaveOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [engaged, setEngaged] = useState(false)

  const reseed = () => updateConfig('seed', Math.floor(1 + Math.random() * 999999))
  const reset = () => {
    canvasRef.current?.reset()
    setStats((current) => ({ ...current, elapsed: 0 }))
  }
  const randomize = () => {
    updateConfig('seed', Math.floor(1 + Math.random() * 999999))
    updateConfig('scale', Number((0.8 + Math.random() * 4.2).toFixed(2)))
    updateConfig('turbulence', Number((0.15 + Math.random() * 1.55).toFixed(2)))
    updateConfig('speed', Number((0.3 + Math.random() * 1.25).toFixed(2)))
    updateConfig('trail', Math.floor(82 + Math.random() * 16))
    updateConfig('symmetry', ([1, 1, 1, 2, 4] as const)[Math.floor(Math.random() * 5)])
    props.notify('A new field is forming', 'Physics and seed randomized; your palette and title were kept.')
  }

  useEffect(() => {
    const openLibrary = () => setLibraryOpen(true)
    window.addEventListener('fieldwork:library', openLibrary)
    return () => window.removeEventListener('fieldwork:library', openLibrary)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || event.metaKey || event.ctrlKey || event.altKey) return
      const studioRect = document.getElementById('studio')?.getBoundingClientRect()
      if (!studioRect || studioRect.bottom < 0 || studioRect.top > window.innerHeight) return
      if (event.code === 'Space') { event.preventDefault(); setPlaying((value) => !value) }
      if (event.key.toLowerCase() === 'r') { event.preventDefault(); event.shiftKey ? reseed() : reset() }
      if (event.key.toLowerCase() === 's') { event.preventDefault(); setSaveOpen(true) }
      if (event.key.toLowerCase() === 'e') { event.preventDefault(); setExportOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section id="studio" className="relative scroll-mt-16 bg-[#eeece4] px-3 py-20 text-[#141610] sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        <motion.div initial={{ opacity: 0, y: 45 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mb-10 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-black/45"><span className="h-2 w-2 rounded-full bg-[#ff5c35]" /> The instrument / 01</div>
            <h2 className="max-w-[960px] text-[clamp(44px,7.1vw,106px)] font-medium uppercase leading-[0.84] tracking-[-0.072em]">An instrument,<br /><span className="font-serif font-normal normal-case italic tracking-[-0.055em]">not a filter.</span></h2>
          </div>
          <div className="max-w-[420px] lg:justify-self-end">
            <p className="text-[14px] leading-[1.7] text-black/55">Every image is the current state of a living system. Change a force, disturb it with your pointer, then keep the exact frame—or the recipe that made it.</p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-black/40"><span>Space / Play</span><span>R / Restart</span><span>S / Save</span><span>E / Export</span></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 70, scale: 0.985 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden rounded-[20px] bg-[#121410] text-white shadow-[0_30px_90px_rgba(22,25,16,0.16)] ring-1 ring-black/10 sm:rounded-[26px]">
          <div className="flex min-h-[62px] flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`h-2 w-2 shrink-0 rounded-full ${playing ? 'animate-pulse bg-[#d7ff3f]' : 'bg-white/25'}`} />
              <div className="min-w-0"><div className="truncate text-[11px] font-semibold uppercase tracking-[0.13em]">{config.title || 'Untitled field'}</div><div className="mt-0.5 text-[8px] uppercase tracking-[0.15em] text-white/30">{activePresetId === 'custom' ? 'Custom study' : `Preset ${PRESETS.find((p) => p.id === activePresetId)?.index}`} / Live canvas</div></div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => setPlaying((value) => !value)} className="studio-button" title="Play or pause (Space)">{playing ? <Pause size={13} /> : <Play size={13} />}<span className="hidden sm:inline">{playing ? 'Pause' : 'Play'}</span></button>
              <button type="button" onClick={reset} className="studio-button" title="Restart field (R)"><RotateCcw size={13} /><span className="hidden md:inline">Restart</span></button>
              <button type="button" onClick={randomize} className="studio-button" title="Randomize physics"><Dices size={14} /><span className="hidden md:inline">Remix</span></button>
              <span className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
              <button type="button" onClick={() => setLibraryOpen(true)} className="studio-button relative"><FolderOpen size={13} /><span className="hidden lg:inline">Library</span>{props.library.length > 0 && <span className="ml-0.5 rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[8px]">{props.library.length}</span>}</button>
              <button type="button" onClick={() => setSaveOpen(true)} className="studio-button"><Save size={13} /><span className="hidden sm:inline">Save</span></button>
              <button type="button" onClick={() => void props.shareField()} className="studio-button"><Share2 size={13} /><span className="hidden lg:inline">Share</span></button>
              <button type="button" onClick={() => setExportOpen(true)} className="flex min-h-9 items-center gap-2 rounded-full bg-[#d7ff3f] px-3.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#11130f] transition-all hover:bg-white sm:px-4"><ArrowDownToLine size={13} /> Export</button>
            </div>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_355px]">
            <div className="min-w-0 border-b border-white/[0.08] lg:border-b-0 lg:border-r">
              <div className="p-3 sm:p-4">
                <div className="group relative">
                  <FieldCanvas ref={canvasRef} config={config} playing={playing} onStats={setStats} overlay onEngage={() => setEngaged(true)} className="aspect-[16/11] min-h-[330px] w-full rounded-[12px] sm:aspect-[16/10] sm:min-h-[420px]" />
                  {!engaged && <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/70 opacity-100 backdrop-blur-md transition-opacity duration-500 group-hover:opacity-0"><MousePointer2 size={12} /> Move to disturb</div>}
                  <div className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/10 bg-black/25 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-wider text-white/45 backdrop-blur-sm">{config.pointerMode} / {config.pointerRadius}px</div>
                </div>
              </div>
              <div className="grid grid-cols-3 border-y border-white/[0.08] sm:grid-cols-4">
                <div className="telemetry"><span>Frame rate</span><strong>{playing ? stats.fps || '—' : '0'} <small>fps</small></strong></div>
                <div className="telemetry"><span>Population</span><strong>{stats.particles || config.count}</strong></div>
                <div className="telemetry hidden sm:block"><span>Field time</span><strong>{stats.elapsed.toFixed(1)} <small>s</small></strong></div>
                <div className="telemetry"><span>System</span><strong className="uppercase">{config.mode}</strong></div>
              </div>
              <div className="overflow-x-auto p-3 scrollbar-none">
                <div className="flex min-w-max gap-2">
                  {PRESETS.map((preset) => {
                    const active = activePresetId === preset.id
                    return (
                      <button type="button" key={preset.id} onClick={() => applyPreset(preset.id)} className={`group relative w-[126px] overflow-hidden rounded-lg border p-2.5 text-left transition-all duration-300 ${active ? 'border-[#d7ff3f]/55 bg-[#d7ff3f]/[0.07]' : 'border-white/[0.08] hover:border-white/20 hover:bg-white/[0.035]'}`}>
                        <div className="mb-2.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">{preset.config.palette.slice(0, 4).map((color, index) => <span key={index} className="flex-1" style={{ background: color }} />)}</div>
                        <div className="flex items-center justify-between gap-1"><span className={`text-[9px] font-semibold uppercase tracking-[0.08em] ${active ? 'text-[#d7ff3f]' : 'text-white/65'}`}>{preset.name}</span>{active && <span className="h-1 w-1 rounded-full bg-[#d7ff3f]" />}</div>
                        <div className="mt-1 font-mono text-[8px] text-white/25">{preset.index} / {preset.family}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <aside className="flex min-w-0 flex-col bg-[#171916]">
              <div className="grid grid-cols-3 gap-1 border-b border-white/[0.08] p-3">
                {(['field', 'motion', 'style'] as ControlTab[]).map((item, index) => <button type="button" key={item} onClick={() => setTab(item)} className={`relative rounded-lg py-3 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${tab === item ? 'bg-white/[0.07] text-white' : 'text-white/35 hover:text-white/70'}`}><span className="mr-1.5 font-mono text-[8px] opacity-40">0{index + 1}</span>{item}</button>)}
              </div>
              <div className="custom-scrollbar lg:max-h-[735px] lg:min-h-[535px] lg:overflow-y-auto">
                <Controls config={config} tab={tab} onChange={updateConfig} onReset={reset} onReseed={reseed} />
              </div>
              <div className="mt-auto border-t border-white/[0.08] p-4">
                <button type="button" onClick={reseed} className="flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-3.5 text-left transition-colors hover:border-[#d7ff3f]/35 hover:bg-[#d7ff3f]/[0.04]"><span className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white/65"><Shuffle size={13} className="text-[#d7ff3f]" /> Generate new seed</span><ChevronRight size={13} className="text-white/30" /></button>
              </div>
            </aside>
          </div>
        </motion.div>
        <div className="mt-4 flex flex-col justify-between gap-2 px-1 text-[9px] uppercase tracking-[0.13em] text-black/35 sm:flex-row"><span className="flex items-center gap-1.5"><Activity size={11} /> Computed locally / No uploads / WebGL not required</span><span>Deterministic seed / Variable mass + lifespan / Delta-time integration</span></div>
      </div>

      <SaveDialog open={saveOpen} onClose={() => setSaveOpen(false)} defaultName={config.title} onSave={(name) => props.saveField(name, canvasRef.current?.thumbnail() ?? '')} />
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} config={config} canvasRef={canvasRef} onExportRecipe={props.exportRecipe} onImportRecipe={props.importRecipe} notify={props.notify} setPlaying={setPlaying} />
      <LibraryDrawer open={libraryOpen} onClose={() => setLibraryOpen(false)} library={props.library} onLoad={props.loadField} onDelete={props.removeField} />
    </section>
  )
}
