import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FieldCanvas } from './FieldCanvas'
import { MODE_LABELS, PRESETS } from '../lib/presets'
import type { FieldConfig, FieldPreset } from '../lib/types'

function LazyPresetCanvas({ config }: { config: FieldConfig }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const host = hostRef.current
    if (!host || ready) return
    if (!('IntersectionObserver' in window)) { setReady(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect() }
    }, { rootMargin: '350px' })
    observer.observe(host)
    return () => observer.disconnect()
  }, [ready])
  return (
    <div ref={hostRef} className="h-full w-full" style={{ background: config.background }}>
      {ready ? <FieldCanvas config={config} animated={false} playing={false} interactive={false} className="h-full w-full" /> : <div className="flex h-full items-center justify-center gap-1 opacity-35">{config.palette.map((color, index) => <span key={index} className="h-px w-10 rotate-[-18deg]" style={{ background: color }} />)}</div>}
    </div>
  )
}

function PresetCard({ preset, active, onLoad, index }: { preset: FieldPreset; active: boolean; onLoad: () => void; index: number }) {
  const previewConfig = useMemo(() => ({ ...preset.config, count: Math.min(360, preset.config.count), showTitle: false, grain: Math.min(15, preset.config.grain) }), [preset])
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 45, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.045, 0.2), ease: [0.22, 1, 0.36, 1] }}
      className={`group overflow-hidden rounded-[16px] border bg-[#191b17] ${active ? 'border-[#d7ff3f]/45' : 'border-white/[0.09]'}`}
    >
      <button type="button" onClick={onLoad} className="relative block w-full overflow-hidden text-left" aria-label={`Load ${preset.name} in the studio`}>
        <div className="aspect-[16/10] overflow-hidden transition-transform duration-[900ms] ease-out group-hover:scale-[1.025]">
          <LazyPresetCanvas config={previewConfig} />
        </div>
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1.5 font-mono text-[8px] text-white/65 backdrop-blur-md">{preset.index}</span>
          {active && <span className="flex items-center gap-1 rounded-full bg-[#d7ff3f] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wider text-black"><Check size={9} /> In studio</span>}
        </div>
        <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-[#f0efe7] text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={16} /></span>
      </button>
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div><div className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#d7ff3f]">{preset.family} system</div><h3 className="text-[27px] font-medium leading-none tracking-[-0.05em] text-[#f0efe7] sm:text-[31px]">{preset.name}</h3></div>
          <span className="pt-1 font-serif text-[17px] italic text-white/35">{preset.tagline.split(' ').slice(0, 2).join(' ')}</span>
        </div>
        <p className="font-serif text-[19px] italic leading-[1.3] text-white/65">{preset.tagline}</p>
        <p className="mt-3 text-[12px] leading-[1.7] text-white/40">{preset.description}</p>
        <div className="my-5 h-px bg-white/[0.08]" />
        <p className="text-[11px] leading-[1.65] text-white/50"><span className="mr-2 font-semibold uppercase tracking-[0.1em] text-white/75">Try this</span>{preset.note}</p>
        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[8px] uppercase text-white/25"><span>{preset.config.count} particles</span><span>{preset.config.speed.toFixed(2)}× speed</span><span>seed {preset.config.seed}</span></div>
          <button type="button" onClick={onLoad} className="flex shrink-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-[#d7ff3f]">Tune <ArrowUpRight size={12} /></button>
        </div>
      </div>
    </motion.article>
  )
}

export function PresetArchive({ applyPreset, activePresetId }: { applyPreset: (id: string) => void; activePresetId: string }) {
  const [filter, setFilter] = useState('All')
  const reducedMotion = useReducedMotion()
  const filters = ['All', 'Flow', 'Orbit', 'Wave', 'Swarm', 'Rain']
  const visible = filter === 'All' ? PRESETS : PRESETS.filter((preset) => preset.family === filter)
  const load = (id: string) => {
    applyPreset(id)
    document.getElementById('studio')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section id="presets" className="scroll-mt-12 bg-[#11130f] px-5 py-24 text-white sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-[1400px]">
        <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} className="grid gap-8 lg:grid-cols-[1fr_0.55fr] lg:items-end">
          <div><div className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">The field archive / 02</div><h2 className="max-w-[900px] text-[clamp(47px,7.8vw,112px)] font-medium uppercase leading-[0.84] tracking-[-0.075em]">Eight beginnings.<br /><span className="font-serif normal-case italic text-[#d7ff3f]">No endings.</span></h2></div>
          <p className="max-w-[430px] text-[13px] leading-[1.75] text-white/45 lg:justify-self-end">These are not looks to apply. Each starting point has a different population, force model, and relationship to time. Open one, then make it unrecognizable.</p>
        </motion.div>

        <div className="my-10 flex flex-col gap-4 border-y border-white/[0.09] py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <SlidersHorizontal size={13} className="mr-2 shrink-0 text-white/30" />
            {filters.map((item) => <button type="button" key={item} onClick={() => setFilter(item)} className={`shrink-0 rounded-full px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.13em] transition-all ${filter === item ? 'bg-[#f0efe7] text-black' : 'text-white/40 hover:bg-white/[0.06] hover:text-white'}`}>{item}<sup className="ml-1.5 font-mono text-[7px] opacity-50">{item === 'All' ? PRESETS.length : PRESETS.filter((preset) => preset.family === item).length}</sup></button>)}
          </div>
          <div className="shrink-0 font-mono text-[9px] uppercase tracking-wider text-white/25">Showing {visible.length.toString().padStart(2, '0')} / {PRESETS.length.toString().padStart(2, '0')} / {filter === 'All' ? 'All force models' : MODE_LABELS[filter.toLowerCase() as keyof typeof MODE_LABELS]}</div>
        </div>

        <motion.div layout className="grid gap-5 md:grid-cols-2 lg:gap-7">
          <AnimatePresence mode="popLayout">
            {visible.map((preset, index) => <PresetCard key={preset.id} preset={preset} active={activePresetId === preset.id} onLoad={() => load(preset.id)} index={index} />)}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
