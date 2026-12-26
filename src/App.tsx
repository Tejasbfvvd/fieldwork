import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, ArrowUpRight, CheckCircle2, FolderOpen, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Anatomy } from './components/Anatomy'
import { FieldGuide } from './components/FieldGuide'
import { Hero } from './components/Hero'
import { PresetArchive } from './components/PresetArchive'
import { Studio } from './components/Studio'
import { useFieldStore } from './lib/useFieldStore'

function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" className={className} fill="none" aria-hidden="true">
      <path d="M15 2V28M2 15H28M5.8 5.8L24.2 24.2M24.2 5.8L5.8 24.2" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="15" cy="15" r="4.2" fill="currentColor" />
    </svg>
  )
}

function Navigation({ savedCount }: { savedCount: number }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const openLibrary = () => {
    window.dispatchEvent(new Event('fieldwork:library'))
    setMenuOpen(false)
  }
  const links = [{ label: 'Studio', href: '#studio' }, { label: 'Presets', href: '#presets' }, { label: 'Process', href: '#process' }, { label: 'Field notes', href: '#notes' }]
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 text-white transition-all duration-500 ${scrolled ? 'border-b border-white/[0.08] bg-[#0b0d0a]/85 backdrop-blur-xl' : 'bg-transparent'}`}>
        <div className="flex h-[72px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top" className="group flex items-center gap-2.5" aria-label="Fieldwork home"><Mark className="h-[22px] w-[22px] text-[#d7ff3f] transition-transform duration-700 group-hover:rotate-45" /><span className="text-[14px] font-bold tracking-[-0.035em]">FIELDWORK<sup className="ml-0.5 align-super text-[6px] font-normal">®</sup></span></a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {links.map((link, index) => <a key={link.href} href={link.href} className="group flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/50 transition-colors hover:text-white"><span className="font-mono text-[7px] text-white/25">0{index + 1}</span>{link.label}<span className="h-px w-0 bg-[#d7ff3f] transition-all duration-300 group-hover:w-3" /></a>)}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openLibrary} className="hidden h-9 items-center gap-2 rounded-full border border-white/15 px-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/65 transition-colors hover:border-white/35 hover:text-white sm:flex"><FolderOpen size={12} /> Library {savedCount > 0 && <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[8px]">{savedCount}</span>}</button>
            <a href="#studio" className="hidden h-9 items-center gap-2 rounded-full bg-[#f0efe7] px-4 text-[9px] font-bold uppercase tracking-[0.12em] text-black transition-colors hover:bg-[#d7ff3f] sm:flex">Create a field <ArrowUpRight size={12} /></a>
            <button type="button" onClick={() => setMenuOpen((value) => !value)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 lg:hidden" aria-label="Toggle menu" aria-expanded={menuOpen}>{menuOpen ? <X size={17} /> : <Menu size={17} />}</button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <motion.div className="fixed inset-0 z-40 flex flex-col bg-[#11130f] px-6 pb-8 pt-28 text-white lg:hidden" initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <nav className="flex flex-1 flex-col justify-center">
              {links.map((link, index) => <motion.a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + index * 0.06 }} className="flex items-center justify-between border-b border-white/10 py-5 text-[39px] font-medium tracking-[-0.055em]"><span>{link.label}</span><span className="font-mono text-[10px] tracking-normal text-white/25">0{index + 1}</span></motion.a>)}
            </nav>
            <div className="grid grid-cols-2 gap-3"><button type="button" onClick={openLibrary} className="flex items-center justify-center gap-2 rounded-full border border-white/15 py-4 text-[10px] font-semibold uppercase tracking-wider"><FolderOpen size={13} /> Library ({savedCount})</button><a href="#studio" onClick={() => setMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-full bg-[#d7ff3f] py-4 text-[10px] font-bold uppercase tracking-wider text-black">Create <ArrowUpRight size={13} /></a></div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Footer() {
  return (
    <footer className="overflow-hidden bg-[#0b0d0a] px-5 pb-6 pt-20 text-white sm:px-8 sm:pt-28 lg:px-12">
      <div className="mx-auto max-w-[1500px]">
        <div className="grid gap-12 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2"><div className="mb-5 flex items-center gap-2.5"><Mark className="h-6 w-6 text-[#d7ff3f]" /><span className="text-lg font-bold tracking-tight">FIELDWORK®</span></div><p className="max-w-[350px] text-[12px] leading-[1.75] text-white/40">A small, local-first instrument for computational images. Made for designers, artists, and anyone willing to follow a system somewhere unexpected.</p></div>
          <div><div className="mb-4 text-[8px] font-bold uppercase tracking-[0.18em] text-white/25">Navigate</div><div className="flex flex-col items-start gap-3">{['Studio', 'Presets', 'Process', 'Field notes'].map((label) => <a key={label} href={`#${label === 'Field notes' ? 'notes' : label.toLowerCase()}`} className="text-[11px] text-white/55 transition-colors hover:text-[#d7ff3f]">{label}</a>)}</div></div>
          <div><div className="mb-4 text-[8px] font-bold uppercase tracking-[0.18em] text-white/25">Good to know</div><div className="space-y-3 text-[11px] leading-relaxed text-white/45"><p>No account required</p><p>No images uploaded</p><p>PNG + WebM + JSON output</p><button type="button" onClick={() => window.dispatchEvent(new Event('fieldwork:library'))} className="flex items-center gap-1.5 text-white/65 hover:text-[#d7ff3f]">Open local library <ArrowUpRight size={11} /></button></div></div>
        </div>
        <a href="#top" className="group relative mt-12 block overflow-hidden pb-3 text-center text-[clamp(67px,16.2vw,250px)] font-bold leading-[0.72] tracking-[-0.09em] text-[#f0efe7]"><span className="block transition-transform duration-700 ease-out group-hover:-translate-y-3">FIELDWORK</span><span className="absolute inset-x-0 top-full text-[#d7ff3f] transition-transform duration-700 ease-out group-hover:-translate-y-[105%]">FIELDWORK</span></a>
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-5 text-[8px] font-semibold uppercase tracking-[0.15em] text-white/25 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} Fieldwork / An experiment in controlled chance</span><div className="flex items-center gap-5"><span>Canvas 2D / React / Local state</span><a href="#top" className="flex items-center gap-1.5 text-white/50 hover:text-white">Back to top <ArrowUp size={11} /></a></div></div>
      </div>
    </footer>
  )
}

export default function App() {
  const store = useFieldStore()
  return (
    <div className="min-h-screen bg-[#0b0d0a]">
      <Navigation savedCount={store.library.length} />
      <main>
        <Hero config={store.config} />
        <Studio {...store} />
        <PresetArchive applyPreset={store.applyPreset} activePresetId={store.activePresetId} />
        <Anatomy config={store.config} />
        <FieldGuide applyPreset={store.applyPreset} />
      </main>
      <Footer />
      <AnimatePresence>
        {store.toast && (
          <motion.div key={store.toast.id} role="status" initial={{ opacity: 0, y: 25, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="fixed bottom-5 left-4 right-4 z-[120] ml-auto flex max-w-[420px] items-start gap-3 rounded-xl border border-white/10 bg-[#1b1e18]/95 p-4 text-white shadow-2xl backdrop-blur-xl sm:left-auto sm:right-6">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d7ff3f]/10 text-[#d7ff3f]"><CheckCircle2 size={15} /></span><div><div className="text-[12px] font-medium">{store.toast.message}</div>{store.toast.detail && <div className="mt-1 text-[10px] leading-relaxed text-white/45">{store.toast.detail}</div>}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
