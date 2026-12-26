import { useCallback, useEffect, useRef, useState } from 'react'
import { BASE_CONFIG, PRESETS, getPreset } from './presets'
import type { FieldConfig, SavedField } from './types'

const DRAFT_KEY = 'fieldwork.draft.v1'
const LIBRARY_KEY = 'fieldwork.library.v1'

function normaliseConfig(value: unknown): FieldConfig | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<FieldConfig>
  if (!['flow', 'orbit', 'wave', 'rain', 'swarm'].includes(candidate.mode ?? '')) return null
  return {
    ...BASE_CONFIG,
    ...candidate,
    palette: Array.isArray(candidate.palette) && candidate.palette.length ? candidate.palette.slice(0, 5) : [...BASE_CONFIG.palette],
    count: Math.max(120, Math.min(2200, Number(candidate.count) || BASE_CONFIG.count)),
    seed: Math.max(1, Math.min(999999, Number(candidate.seed) || BASE_CONFIG.seed)),
    title: String(candidate.title ?? BASE_CONFIG.title).slice(0, 32),
  }
}

function encodeConfig(config: FieldConfig) {
  const bytes = new TextEncoder().encode(JSON.stringify(config))
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function decodeConfig(encoded: string) {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(base64)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return normaliseConfig(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}

function getInitialConfig() {
  if (typeof window === 'undefined') return PRESETS[0].config
  const match = window.location.hash.match(/(?:^#|&)field=([^&]+)/)
  if (match) {
    const shared = decodeConfig(match[1])
    if (shared) return shared
  }
  try {
    const draft = localStorage.getItem(DRAFT_KEY)
    if (draft) return normaliseConfig(JSON.parse(draft)) ?? PRESETS[0].config
  } catch {
    // A blocked storage API should never prevent the instrument from starting.
  }
  return PRESETS[0].config
}

function getInitialLibrary(): SavedField[] {
  try {
    const value = JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => item && item.config && item.id).slice(0, 12) : []
  } catch {
    return []
  }
}

export function useFieldStore() {
  const [config, setConfig] = useState<FieldConfig>(getInitialConfig)
  const [activePresetId, setActivePresetId] = useState(() => {
    const initial = getInitialConfig()
    return PRESETS.find((preset) => JSON.stringify(preset.config) === JSON.stringify(initial))?.id ?? 'custom'
  })
  const [library, setLibrary] = useState<SavedField[]>(getInitialLibrary)
  const [toast, setToast] = useState<{ id: number; message: string; detail?: string } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const notify = useCallback((message: string, detail?: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, detail })
    toastTimer.current = setTimeout(() => setToast(null), 3600)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(config)) } catch { /* private storage may be unavailable */ }
    }, 220)
    return () => clearTimeout(timer)
  }, [config])

  useEffect(() => {
    try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(library)) } catch {
      notify('Library storage is full', 'Export a PNG or remove an older study before saving again.')
    }
  }, [library, notify])

  const updateConfig = useCallback(<K extends keyof FieldConfig>(key: K, value: FieldConfig[K]) => {
    setConfig((current) => ({ ...current, [key]: value }))
    setActivePresetId('custom')
  }, [])

  const applyPreset = useCallback((id: string) => {
    const next = getPreset(id)
    setConfig({ ...next.config, palette: [...next.config.palette] })
    setActivePresetId(next.id)
  }, [])

  const loadField = useCallback((field: SavedField) => {
    setConfig({ ...field.config, palette: [...field.config.palette] })
    setActivePresetId('custom')
  }, [])

  const saveField = useCallback((name: string, thumbnail: string) => {
    const field: SavedField = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      name: name.trim() || config.title.trim() || 'Untitled field',
      createdAt: Date.now(),
      config: { ...config, palette: [...config.palette] },
      thumbnail,
    }
    setLibrary((current) => [field, ...current].slice(0, 12))
    notify('Study saved to your library', 'Stored locally in this browser. Load it any time.')
    return field
  }, [config, notify])

  const removeField = useCallback((id: string) => {
    setLibrary((current) => current.filter((field) => field.id !== id))
    notify('Study removed')
  }, [notify])

  const shareField = useCallback(async () => {
    const encoded = encodeConfig(config)
    const url = new URL(window.location.href)
    url.hash = `field=${encoded}`
    window.history.replaceState(null, '', url)
    try {
      await navigator.clipboard.writeText(url.toString())
      notify('Share link copied', 'The exact seed, forces, palette, and title travel in the URL.')
      return true
    } catch {
      notify('Share link is ready', 'Clipboard access was blocked. Copy the URL from your browser bar.')
      return false
    }
  }, [config, notify])

  const exportRecipe = useCallback(() => {
    const recipe = {
      format: 'fieldwork-recipe',
      version: 1,
      exportedAt: new Date().toISOString(),
      config,
    }
    const blob = new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${(config.title || 'untitled-field').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.field.json`
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Recipe exported', 'A readable JSON file with every simulation parameter.')
  }, [config, notify])

  const importRecipe = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        const next = normaliseConfig(data.config ?? data)
        if (!next) throw new Error('Invalid recipe')
        setConfig(next)
        setActivePresetId('custom')
        notify('Recipe imported', `${file.name} is now running in the studio.`)
      } catch {
        notify('Could not import recipe', 'Choose a valid Fieldwork .field.json file.')
      }
    }
    reader.onerror = () => notify('Could not read that file')
    reader.readAsText(file)
  }, [notify])

  return {
    config, activePresetId, library, toast, notify,
    updateConfig, applyPreset, loadField, saveField, removeField,
    shareField, exportRecipe, importRecipe,
  }
}
