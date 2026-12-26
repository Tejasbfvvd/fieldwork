import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react'
import { useState } from 'react'

const notes = [
  {
    title: 'Why does the seed matter?',
    label: 'Reproducibility',
    body: 'Fieldwork uses a seeded pseudo-random generator to construct the initial population. A seed does not encode a finished picture; it determines the starting positions, masses, sizes, phases, colors, and lifespans. Restore the same seed and settings to begin with the same actors. Because time and pointer input accumulate, the exact final frame still depends on how long the field ran and how you disturbed it.',
  },
  {
    title: 'Are trails just a blur effect?',
    label: 'Temporal memory',
    body: 'No. Each simulation frame begins by painting a translucent layer of the background over the existing canvas. New segments are then drawn at their current positions. High persistence makes that background layer more transparent, so old motion decays slowly. This is temporal accumulation, not a post-processing blur: crossings, reversals, and pointer gestures remain part of the image history.',
  },
  {
    title: 'What changes between force models?',
    label: 'Simulation',
    body: 'Flow samples layered three-dimensional value noise and converts it to a direction. Orbit balances inward gravity with tangential velocity around a drifting center. Wave combines moving sine fronts with noise. Rain gives each particle downward acceleration based on mass. Swarm assigns particles to three independently moving attractors. All five share damping, lifespan, pointer forces, and velocity limits.',
  },
  {
    title: 'PNG, WebM, or recipe—which should I keep?',
    label: 'Output',
    body: 'Choose PNG for the exact accumulated frame, including optional title and grain. Choose WebM when the movement itself is the work; it records five real seconds from your canvas, so device performance matters. Choose a JSON recipe when you want an editable, human-readable description of every parameter. Recipes are small and portable, but they do not contain the current trails or pointer history.',
  },
  {
    title: 'Where is my work stored?',
    label: 'Privacy',
    body: 'The simulation, exports, thumbnails, and sharing all run in your browser. Saved studies and your latest draft use localStorage on this device; nothing is sent to a server. A share link stores the recipe directly in its URL fragment. Clearing browser data removes the local library, so export important recipes or images for long-term keeping.',
  },
]

export function FieldGuide({ applyPreset }: { applyPreset: (id: string) => void }) {
  const [open, setOpen] = useState(0)
  const openPreset = (id: string) => {
    applyPreset(id)
    document.getElementById('studio')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section id="notes" className="bg-[#eeece4] px-5 py-24 text-[#141610] sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <motion.div initial={{ opacity: 0, x: -35 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <div className="mb-5 text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">Field notes / 04</div>
            <h2 className="text-[clamp(46px,6vw,86px)] font-medium uppercase leading-[0.85] tracking-[-0.07em]">Read the<br /><span className="font-serif normal-case italic">small print.</span></h2>
            <p className="mt-7 max-w-[400px] text-[13px] leading-[1.75] text-black/50">A useful instrument should explain itself. No mystery meat, no pretend AI, no remote rendering queue—just a legible system and a few ways to push it further.</p>
            <div className="mt-8 border-l-2 border-[#ff5c35] pl-5 font-serif text-[21px] italic leading-[1.4] text-black/65">“The happy accident becomes useful when you can find your way back to it.”</div>
          </motion.div>

          <div className="border-t border-black/15">
            {notes.map((note, index) => {
              const expanded = open === index
              return (
                <motion.div key={note.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06, duration: 0.6 }} className="border-b border-black/15">
                  <button type="button" onClick={() => setOpen(expanded ? -1 : index)} className="flex w-full items-center gap-4 py-5 text-left sm:py-6" aria-expanded={expanded}>
                    <span className="w-7 shrink-0 font-mono text-[9px] text-black/35">0{index + 1}</span>
                    <span className="flex-1"><span className="block text-[17px] font-medium tracking-[-0.03em] sm:text-[20px]">{note.title}</span><span className="mt-1 block text-[8px] font-semibold uppercase tracking-[0.16em] text-black/35">{note.label}</span></span>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${expanded ? 'border-black bg-black text-white' : 'border-black/20'}`}>{expanded ? <Minus size={13} /> : <Plus size={13} />}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.25 } }} className="overflow-hidden"><p className="max-w-[680px] pb-7 pl-11 pr-4 text-[12px] leading-[1.8] text-black/55 sm:text-[13px]">{note.body}</p></motion.div>}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="mt-24 sm:mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-black/15 pb-5 sm:flex-row sm:items-end"><div><div className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-black/40">Practical starting points</div><h3 className="text-3xl font-medium tracking-[-0.05em] sm:text-4xl">Three ways to push a field.</h3></div><span className="font-mono text-[9px] uppercase tracking-wider text-black/35">Open base / Adjust / Export</span></div>
          <div className="grid gap-px overflow-hidden rounded-xl bg-black/10 md:grid-cols-3">
            {[
              { number: 'A', title: 'A printed textile', preset: 'vapor-index', family: 'Base / Vapor Index', body: 'Open Vapor Index, choose Quad symmetry, reduce population to 800, and raise line weight to 1.2. Let the multiply crossings accumulate for a minute before exporting a 4× PNG.', color: '#7458d9' },
              { number: 'B', title: 'A title sequence', preset: 'event-horizon', family: 'Base / Event Horizon', body: 'Start with Event Horizon and set speed to 0.7. Record five seconds while slowly circling the pointer near the core. Export a recipe too so you can recreate the opening state.', color: '#f1f0e8' },
              { number: 'C', title: 'A generative identity', preset: 'topography', family: 'Base / Topography', body: 'Use Topography as a fixed visual language. Keep its palette and wave model, but generate a new seed for each artifact. Shared rules, genuinely different compositions.', color: '#d7ff3f' },
            ].map((recipe, index) => (
              <motion.article key={recipe.title} initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ delay: index * 0.1, duration: 0.7 }} className="group flex flex-col bg-[#eeece4] p-6 sm:p-8">
                <div className="mb-12 flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 font-serif text-lg italic">{recipe.number}</span><span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: recipe.color }} /></div>
                <div className="mb-2 text-[8px] font-bold uppercase tracking-[0.16em] text-black/35">{recipe.family}</div><h4 className="font-serif text-[28px] italic tracking-[-0.03em]">{recipe.title}</h4><p className="mt-4 flex-1 text-[12px] leading-[1.75] text-black/50">{recipe.body}</p>
                <button type="button" onClick={() => openPreset(recipe.preset)} className="mt-7 flex items-center justify-between border-t border-black/15 pt-4 text-[9px] font-bold uppercase tracking-[0.13em] transition-colors group-hover:text-black/60">Open base in studio <ArrowUpRight size={14} /></button>
              </motion.article>
            ))}
          </div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="relative mt-24 overflow-hidden rounded-[20px] bg-[#ff5c35] px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
          <div className="absolute -right-12 -top-32 h-[380px] w-[380px] rounded-full border border-black/15" /><div className="absolute -right-2 -top-20 h-[260px] w-[260px] rounded-full border border-black/15" />
          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"><div><div className="mb-4 text-[9px] font-bold uppercase tracking-[0.18em] text-black/50">Your next frame does not exist yet</div><h3 className="max-w-[800px] text-[clamp(42px,6.4vw,90px)] font-medium uppercase leading-[0.85] tracking-[-0.07em]">Go make<br /><span className="font-serif normal-case italic">a strange thing.</span></h3></div><a href="#studio" className="group flex shrink-0 items-center gap-4 rounded-full bg-[#11130f] py-2 pl-6 pr-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white">Back to the field <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d7ff3f] text-black transition-transform group-hover:-translate-x-1"><ArrowRight size={16} /></span></a></div>
        </motion.div>
      </div>
    </section>
  )
}
