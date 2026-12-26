import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ArrowDownToLine, ArrowUpFromLine, Check, Download, FileJson, Film, FolderOpen, LoaderCircle, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { FieldCanvasHandle } from './FieldCanvas'
import type { FieldConfig, SavedField } from '../lib/types'

const ease = [0.22, 1, 0.36, 1] as const

function Backdrop({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" initial="hidden" animate="visible" exit="hidden">
      <motion.button aria-label="Close dialog" onClick={onClose} className="absolute inset-0 cursor-default bg-[#070806]/75 backdrop-blur-md" variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }} transition={{ duration: 0.25 }} />
      <motion.div role="dialog" aria-modal="true" aria-label={label} className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-white/10 bg-[#171916] text-[#f1f0e9] shadow-2xl" variants={{ hidden: { opacity: 0, y: 28, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1 } }} transition={{ duration: 0.45, ease }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function SaveDialog({ open, onClose, defaultName, onSave }: { open: boolean; onClose: () => void; defaultName: string; onSave: (name: string) => void }) {
  const [name, setName] = useState(defaultName)
  useEffect(() => { if (open) setName(defaultName) }, [open, defaultName])
  return (
    <AnimatePresence>
      {open && (
        <Backdrop onClose={onClose} label="Save study">
          <form onSubmit={(event) => { event.preventDefault(); onSave(name); onClose() }} className="p-6 sm:p-8">
            <div className="mb-8 flex items-start justify-between">
              <div><div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d7ff3f]">Local library</div><h3 className="text-2xl font-medium tracking-[-0.04em]">Keep this accident.</h3></div>
              <button type="button" onClick={onClose} className="rounded-full p-2 text-white/45 hover:bg-white/10 hover:text-white" aria-label="Close"><X size={18} /></button>
            </div>
            <p className="mb-5 text-[13px] leading-relaxed text-white/50">Save the exact canvas thumbnail and full recipe in this browser. You can reopen it, keep tuning, or export it later.</p>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40" htmlFor="study-name">Study name</label>
            <input id="study-name" autoFocus value={name} maxLength={32} onChange={(event) => setName(event.target.value)} placeholder="Untitled field" className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-4 text-lg text-white outline-none focus:border-[#d7ff3f]/60" />
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 rounded-full border border-white/10 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60 hover:bg-white/5">Cancel</button>
              <button type="submit" className="flex-[1.4] rounded-full bg-[#d7ff3f] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#10120e] transition-transform hover:scale-[1.02]">Save study</button>
            </div>
          </form>
        </Backdrop>
      )}
    </AnimatePresence>
  )
}

export function ExportDialog({ open, onClose, config, canvasRef, onExportRecipe, onImportRecipe, notify, setPlaying }: {
  open: boolean
  onClose: () => void
  config: FieldConfig
  canvasRef: RefObject<FieldCanvasHandle | null>
  onExportRecipe: () => void
  onImportRecipe: (file: File) => void
  notify: (message: string, detail?: string) => void
  setPlaying: (playing: boolean) => void
}) {
  const [scale, setScale] = useState(2)
  const [recording, setRecording] = useState(false)
  const [recordProgress, setRecordProgress] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const videoSupported = typeof MediaRecorder !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype

  useEffect(() => () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }, [])

  const exportPng = () => {
    try {
      const data = canvasRef.current?.exportImage(scale)
      if (!data) throw new Error('Canvas is not ready')
      const anchor = document.createElement('a')
      anchor.href = data
      anchor.download = `${(config.title || 'untitled-field').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${scale}x.png`
      anchor.click()
      notify('PNG exported', `${scale}× render with your title, seed, grain, and field metadata.`)
    } catch {
      notify('Export could not be created', 'Try a smaller render scale or another browser.')
    }
  }

  const recordVideo = () => {
    const canvas = canvasRef.current?.getEngine()?.canvas
    if (!canvas || !videoSupported || recording) {
      notify('Video recording is unavailable here', 'This browser does not expose canvas recording. PNG and JSON export still work.')
      return
    }
    try {
      const stream = canvas.captureStream(60)
      const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type)) ?? ''
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 8_000_000 } : undefined)
      const chunks: Blob[] = []
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }
      recorder.onerror = () => { setRecording(false); notify('Recording stopped unexpectedly', 'Try PNG export instead.') }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        if (chunks.length) {
          const blob = new Blob(chunks, { type: mimeType || 'video/webm' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = `${(config.title || 'untitled-field').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-5s.webm`
          anchor.click()
          setTimeout(() => URL.revokeObjectURL(url), 1500)
          notify('Motion study exported', 'Five seconds recorded directly from the live canvas as WebM.')
        }
        setRecording(false)
        setRecordProgress(0)
        recorderRef.current = null
      }
      recorderRef.current = recorder
      setPlaying(true)
      setRecording(true)
      setRecordProgress(0)
      recorder.start(200)
      const started = performance.now()
      const progressTimer = window.setInterval(() => setRecordProgress(Math.min(99, ((performance.now() - started) / 5000) * 100)), 80)
      window.setTimeout(() => {
        window.clearInterval(progressTimer)
        setRecordProgress(100)
        if (recorder.state === 'recording') recorder.stop()
      }, 5000)
    } catch {
      setRecording(false)
      notify('Recording could not start', 'Your browser blocked the canvas stream. Try PNG export instead.')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <Backdrop onClose={() => { if (!recording) onClose() }} label="Export artwork">
          <div className="p-6 sm:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div><div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d7ff3f]">Output</div><h3 className="text-2xl font-medium tracking-[-0.04em]">Take the field with you.</h3></div>
              <button type="button" disabled={recording} onClick={onClose} className="rounded-full p-2 text-white/45 hover:bg-white/10 hover:text-white disabled:opacity-20" aria-label="Close"><X size={18} /></button>
            </div>

            <div className="rounded-xl border border-white/[0.09] bg-black/10 p-4">
              <div className="mb-4 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06]"><ArrowDownToLine size={16} /></div><div><div className="text-[12px] font-medium">Still image / PNG</div><div className="mt-0.5 text-[10px] text-white/35">Rendered from the current live frame</div></div></div>
              <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-white/[0.04] p-1">
                {[1, 2, 4].map((value) => <button type="button" key={value} onClick={() => setScale(value)} className={`rounded-md py-2 text-[11px] font-semibold transition-colors ${scale === value ? 'bg-white text-black' : 'text-white/45 hover:text-white'}`}>{value}× <span className="font-normal opacity-50">{value === 1 ? 'Web' : value === 2 ? 'Print' : 'Large'}</span></button>)}
              </div>
              <button type="button" onClick={exportPng} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#d7ff3f] py-3 text-[11px] font-bold uppercase tracking-[0.13em] text-[#11130f] transition-transform hover:scale-[1.015]"><Download size={14} /> Export {scale}× PNG</button>
            </div>

            <div className="mt-3 rounded-xl border border-white/[0.09] p-4">
              <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06]"><Film size={16} /></div><div className="flex-1"><div className="text-[12px] font-medium">Motion study / WebM</div><div className="mt-0.5 text-[10px] text-white/35">Five raw-field seconds, up to 60 fps; no HTML titling</div></div>{!videoSupported && <span className="text-[9px] uppercase tracking-wider text-white/30">Unsupported</span>}</div>
              {recording && <div className="mt-4"><div className="mb-2 flex justify-between text-[10px] font-mono text-white/45"><span className="flex items-center gap-1.5"><LoaderCircle size={11} className="animate-spin" /> RECORDING LIVE</span><span>{Math.round(recordProgress)}%</span></div><div className="h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#ff5c35] transition-[width] duration-100" style={{ width: `${recordProgress}%` }} /></div></div>}
              <button type="button" onClick={recordVideo} disabled={recording || !videoSupported} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-3 text-[11px] font-semibold uppercase tracking-[0.13em] text-white/75 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30">{recording ? <LoaderCircle size={14} className="animate-spin" /> : <span className="h-2 w-2 rounded-full bg-[#ff5c35]" />}{recording ? 'Recording…' : 'Record 5 seconds'}</button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" onClick={onExportRecipe} className="rounded-xl border border-white/[0.09] p-4 text-left transition-colors hover:bg-white/[0.04]"><FileJson size={17} className="mb-3 text-white/60" /><span className="block text-[11px] font-medium">Export recipe</span><span className="mt-1 block text-[9px] leading-relaxed text-white/35">Editable JSON settings</span></button>
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded-xl border border-white/[0.09] p-4 text-left transition-colors hover:bg-white/[0.04]"><ArrowUpFromLine size={17} className="mb-3 text-white/60" /><span className="block text-[11px] font-medium">Import recipe</span><span className="mt-1 block text-[9px] leading-relaxed text-white/35">Open a .field.json file</span></button>
              <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) { onImportRecipe(file); onClose() } event.target.value = '' }} />
            </div>
            <p className="mt-5 flex items-start gap-2 text-[10px] leading-relaxed text-white/30"><AlertCircle size={13} className="mt-0.5 shrink-0" />Video is a real-time canvas capture; its smoothness depends on your device. Still exports are deterministic files rendered locally. Nothing is uploaded.</p>
          </div>
        </Backdrop>
      )}
    </AnimatePresence>
  )
}

export function LibraryDrawer({ open, onClose, library, onLoad, onDelete }: { open: boolean; onClose: () => void; library: SavedField[]; onLoad: (field: SavedField) => void; onDelete: (id: string) => void }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]">
          <motion.button aria-label="Close library" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="absolute bottom-0 right-0 top-0 flex w-full max-w-[460px] flex-col bg-[#eeece4] text-[#131510] shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.5, ease }}>
            <div className="flex items-start justify-between border-b border-black/10 p-6 sm:p-8">
              <div><div className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/40">Your local archive</div><h3 className="text-3xl font-medium tracking-[-0.055em]">Saved fields <sup className="ml-1 font-mono text-xs tracking-normal">{library.length.toString().padStart(2, '0')}</sup></h3></div>
              <button type="button" onClick={onClose} className="rounded-full border border-black/10 p-2.5 hover:bg-black hover:text-white" aria-label="Close library"><X size={17} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {library.length === 0 ? (
                <div className="flex h-full min-h-[350px] flex-col items-center justify-center text-center"><FolderOpen size={30} strokeWidth={1.2} className="mb-5 text-black/30" /><h4 className="text-lg font-medium tracking-tight">No kept accidents yet.</h4><p className="mt-2 max-w-[270px] text-[12px] leading-relaxed text-black/45">Tune a field, then choose Save in the studio. Your canvas thumbnail and complete recipe will appear here.</p><button type="button" onClick={onClose} className="mt-6 rounded-full bg-black px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-white">Return to the field</button></div>
              ) : (
                <div className="space-y-3">
                  {library.map((field, index) => (
                    <motion.article layout key={field.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }} className="group overflow-hidden rounded-xl border border-black/10 bg-white/45">
                      <button type="button" onClick={() => { onLoad(field); onClose() }} className="block w-full text-left">
                        <div className="aspect-[16/8] overflow-hidden bg-black"><img src={field.thumbnail} alt={`Saved artwork ${field.name}`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" /></div>
                        <div className="p-4"><div className="flex items-start justify-between gap-3"><div><h4 className="text-[15px] font-medium tracking-[-0.025em]">{field.name}</h4><p className="mt-1 text-[9px] uppercase tracking-[0.13em] text-black/40">{field.config.mode} / seed {field.config.seed} / {field.config.count} particles</p></div><span className="mt-1 text-[9px] text-black/35">{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(field.createdAt)}</span></div></div>
                      </button>
                      <div className="flex items-center justify-between border-t border-black/[0.07] px-4 py-2.5"><button type="button" onClick={() => { onLoad(field); onClose() }} className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.13em] hover:opacity-50"><Check size={12} /> Load in studio</button><button type="button" onClick={() => onDelete(field.id)} className="rounded-md p-1.5 text-black/35 hover:bg-red-500/10 hover:text-red-700" aria-label={`Delete ${field.name}`}><Trash2 size={13} /></button></div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-black/10 px-6 py-4 text-[9px] uppercase tracking-[0.12em] text-black/35">Stored on this device / maximum 12 studies</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
