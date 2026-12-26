import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { FieldCanvas } from './FieldCanvas'
import type { FieldConfig } from '../lib/types'

const steps = [
  {
    number: '01', title: 'A population, not a pattern.',
    label: 'Seed + variation',
    body: 'The seed initializes every particle with its own mass, size, phase, lifespan, color index, and attractor group. The same seed always builds the same population; a new one changes the individual actors, not just the image.',
    detail: 'Seeded PRNG / 5—22 second lifespans / 0.55—1.80 mass range',
  },
  {
    number: '02', title: 'Forces do the drawing.',
    label: 'Integration + disturbance',
    body: 'Every frame evaluates a force model at each particle position. Acceleration changes velocity, velocity changes position, and damping keeps the system legible. Your pointer is another temporary force in that same equation.',
    detail: 'Delta-time integration / velocity caps / press to multiply force',
  },
  {
    number: '03', title: 'Time becomes visible.',
    label: 'Persistence + export',
    body: 'The canvas is faded rather than cleared, so each stroke leaves a decaying history. Persistence controls that memory. Export samples the real accumulated frame, while a recipe stores the rules needed to begin again.',
    detail: 'Alpha-decay trails / local PNG + WebM / portable JSON recipes',
  },
]

export function Anatomy({ config }: { config: FieldConfig }) {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (value) => setActive(Math.min(2, Math.floor(value * 3))))

  const leftX = useTransform(scrollYProgress, [0.05, 0.82], [reducedMotion ? 0 : -240, 0])
  const leftY = useTransform(scrollYProgress, [0.05, 0.82], [reducedMotion ? 0 : -100, 0])
  const rightX = useTransform(scrollYProgress, [0.05, 0.82], [reducedMotion ? 0 : 240, 0])
  const rightY = useTransform(scrollYProgress, [0.05, 0.82], [reducedMotion ? 0 : 100, 0])
  const leftRotate = useTransform(scrollYProgress, [0, 1], [reducedMotion ? 0 : -38, 0])
  const rightRotate = useTransform(scrollYProgress, [0, 1], [reducedMotion ? 0 : 45, 90])
  const canvasScale = useTransform(scrollYProgress, [0.05, 0.8], [reducedMotion ? 1 : 0.62, 1])
  const canvasClip = useTransform(scrollYProgress, [0.05, 0.8], reducedMotion ? ['inset(0% 0% 0% 0% round 4%)', 'inset(0% 0% 0% 0% round 4%)'] : ['inset(8% 8% 8% 8% round 50%)', 'inset(0% 0% 0% 0% round 4%)'])
  const sceneRotate = useTransform(scrollYProgress, [0.7, 1], [0, reducedMotion ? 0 : -3])
  const previewConfig = useMemo(() => ({ ...config, count: Math.min(config.count, 700), showTitle: false }), [config])

  return (
    <section ref={ref} id="process" className="relative h-[230vh] bg-[#d7ff3f] text-[#11130f]">
      <div className="sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-[1400px] gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
          <div className="relative z-10">
            <div className="mb-5 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.2em] text-black/45 lg:justify-start lg:gap-5"><span>Under the surface / 03</span><span className="lg:hidden">{steps[active].number} / 03</span></div>
            <h2 className="text-[clamp(42px,6.2vw,92px)] font-medium uppercase leading-[0.83] tracking-[-0.075em]">Anatomy<br />of a <span className="font-serif normal-case italic">field.</span></h2>
            <div className="mt-7 min-h-[210px] max-w-[470px] border-t border-black/20 pt-5 sm:min-h-[190px]">
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 18, filter: 'blur(5px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }} transition={{ duration: 0.35 }}>
                  <div className="mb-3 flex items-center gap-3"><span className="font-mono text-[10px]">{steps[active].number}</span><span className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/45">{steps[active].label}</span></div>
                  <h3 className="font-serif text-[25px] italic leading-tight tracking-[-0.025em] sm:text-[29px]">{steps[active].title}</h3>
                  <p className="mt-3 text-[12px] leading-[1.65] text-black/60">{steps[active].body}</p>
                  <p className="mt-4 hidden font-mono text-[8px] uppercase leading-relaxed tracking-wider text-black/40 sm:block">{steps[active].detail}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-3 hidden items-center gap-3 text-[8px] font-bold uppercase tracking-[0.16em] text-black/35 lg:flex"><ArrowDown size={12} /> Scroll to assemble the system <div className="ml-2 h-px w-20 bg-black/15"><motion.div className="h-full origin-left bg-black" style={{ scaleX: scrollYProgress }} /></div></div>
          </div>

          <div className="relative flex h-[39vh] min-h-[280px] items-center justify-center lg:h-[72vh] lg:min-h-[520px]">
            <div className="absolute left-0 top-0 font-mono text-[8px] uppercase tracking-wider text-black/35">Fig. 01 / Force becomes form</div>
            <div className="absolute bottom-0 right-0 text-right font-mono text-[8px] uppercase leading-relaxed tracking-wider text-black/35">Live {config.mode} model<br />{previewConfig.count} preview particles</div>
            <motion.div style={{ rotate: sceneRotate }} className="relative aspect-[4/5] h-[82%] max-w-full sm:aspect-[5/6] lg:h-[78%]">
              <motion.div style={{ x: leftX, y: leftY, rotate: leftRotate }} className="absolute -inset-5 rounded-[38%] border border-black/30 bg-black/[0.035] sm:-inset-8" />
              <motion.div style={{ x: rightX, y: rightY, rotate: rightRotate }} className="absolute -inset-2 rounded-[42%] border border-dashed border-black/35 sm:-inset-4"><span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5c35]" /></motion.div>
              <motion.div style={{ scale: canvasScale, clipPath: canvasClip }} className="absolute inset-0 overflow-hidden bg-[#11130f] shadow-[0_25px_70px_rgba(31,45,0,0.2)]">
                <FieldCanvas config={previewConfig} playing={!reducedMotion} className="h-full w-full" />
              </motion.div>
              <motion.div style={{ opacity: useTransform(scrollYProgress, [0.65, 0.9], [0, 1]) }} className="pointer-events-none absolute -bottom-7 left-0 right-0 flex justify-between font-mono text-[7px] uppercase tracking-[0.14em] text-black/45"><span>Population</span><span>Force</span><span>Memory</span></motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
