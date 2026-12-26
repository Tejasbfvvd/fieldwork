import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, MousePointer2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { FieldCanvas } from './FieldCanvas'
import type { FieldConfig } from '../lib/types'
import { isLightColor } from '../lib/engine'

const ease = [0.16, 1, 0.3, 1] as const

export function Hero({ config }: { config: FieldConfig }) {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const [engaged, setEngaged] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const mediaScale = useTransform(scrollYProgress, [0, 0.82], [1, reducedMotion ? 1 : 0.84])
  const mediaClip = useTransform(scrollYProgress, [0, 0.82], ['inset(0% 0% 0% 0% round 0px)', reducedMotion ? 'inset(0% 0% 0% 0% round 0px)' : 'inset(4% 5% 7% 5% round 30px)'])
  const contentY = useTransform(scrollYProgress, [0, 0.75], [0, reducedMotion ? 0 : -170])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const glowX = useTransform(scrollYProgress, [0, 1], ['0%', '35%'])

  return (
    <section ref={sectionRef} id="top" className="relative h-[142vh] bg-[#090b0a] text-[#f3f1e9]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div style={{ scale: mediaScale, clipPath: mediaClip }} className="absolute inset-0 origin-center will-change-transform">
          <FieldCanvas config={{ ...config, showTitle: false }} playing={!reducedMotion} onEngage={() => setEngaged(true)} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_15%,rgba(4,6,4,0.12)_55%,rgba(4,6,4,0.68)_110%)]" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/45" />
          {isLightColor(config.background) && <div className="pointer-events-none absolute inset-0 bg-black/45" />}
        </motion.div>

        <motion.div style={{ x: glowX }} className="pointer-events-none absolute -right-24 top-[16%] h-[28vw] w-[28vw] rounded-full bg-[#d7ff3f]/[0.035] blur-3xl" />

        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-5 pb-6 pt-24 sm:px-8 sm:pb-8 sm:pt-28 lg:px-12">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 1 }} className="flex items-start justify-between gap-5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/50">
            <div><span className="text-[#d7ff3f]">●</span> Live computational image studio</div>
            <div className="hidden text-right leading-[1.8] sm:block">Seed {config.seed.toString().padStart(6, '0')}<br />{config.mode} / pointer reactive</div>
          </motion.div>

          <div className="absolute left-5 right-5 top-[47%] -translate-y-1/2 sm:left-8 sm:right-8 lg:left-12 lg:right-12">
            <h1 className="text-[#f3f1e9]">
              <span className="block overflow-hidden pb-[0.08em] text-[clamp(42px,7.5vw,120px)] font-medium uppercase leading-[0.78] tracking-[-0.075em]">
                <motion.span className="block" initial={{ y: '115%', rotate: 2 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.15, delay: 0.1, ease }}>Make the</motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.06em] text-[clamp(60px,12.3vw,198px)] font-medium uppercase leading-[0.77] tracking-[-0.085em]">
                <motion.span className="block" initial={{ y: '115%', rotate: -1.5 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.25, delay: 0.22, ease }}>Invisible</motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.12em] text-right font-serif text-[clamp(66px,12.8vw,205px)] font-normal italic leading-[0.72] tracking-[-0.07em] text-[#d7ff3f]">
                <motion.span className="block" initial={{ y: '115%', rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.25, delay: 0.34, ease }}>visible.</motion.span>
              </span>
            </h1>
          </div>

          <div className="mt-auto flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.8, ease }} className="max-w-[360px]">
              <p className="text-[13px] leading-[1.65] text-white/60 sm:text-[14px]">An instrument for making images that could only exist in motion. Tune the forces. Disturb the field. Keep the accident.</p>
              <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3">
                <a href="#studio" className="group flex items-center gap-3 rounded-full bg-[#f1f0e8] py-2 pl-5 pr-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#10120e] transition-colors hover:bg-[#d7ff3f]">Enter the studio <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#11130f] text-white transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight size={14} /></span></a>
                <a href="#presets" className="rounded-full border border-white/20 px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white/75 backdrop-blur-md transition-colors hover:border-white/50 hover:text-white">Explore 08 fields</a>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.25, duration: 0.8 }} className="flex items-end justify-between gap-8 sm:block">
              <div className={`mb-5 flex items-center gap-2 text-[9px] uppercase tracking-[0.15em] text-white/45 transition-opacity duration-500 ${engaged ? 'opacity-0' : 'opacity-100'}`}><MousePointer2 size={12} className="text-[#d7ff3f]" /> Move through the image</div>
              <a href="#studio" className="pointer-events-auto flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white"><span>Scroll to tune</span><motion.span animate={reducedMotion ? undefined : { y: [0, 5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}><ArrowDown size={14} /></motion.span></a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
