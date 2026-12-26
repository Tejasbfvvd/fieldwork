export type FieldMode = 'flow' | 'orbit' | 'wave' | 'rain' | 'swarm'
export type Geometry = 'lines' | 'dots' | 'ribbons'
export type PointerMode = 'attract' | 'repel'
export type BlendMode = 'source-over' | 'lighter' | 'multiply'

export interface FieldConfig {
  seed: number
  mode: FieldMode
  count: number
  speed: number
  scale: number
  turbulence: number
  trail: number
  lineWidth: number
  particleSize: number
  geometry: Geometry
  pointerForce: number
  pointerRadius: number
  pointerMode: PointerMode
  palette: string[]
  background: string
  blend: BlendMode
  symmetry: 1 | 2 | 4
  wrap: boolean
  showTitle: boolean
  title: string
  grain: number
}

export interface FieldPreset {
  id: string
  index: string
  name: string
  family: string
  tagline: string
  description: string
  note: string
  config: FieldConfig
}

export interface SavedField {
  id: string
  name: string
  createdAt: number
  config: FieldConfig
  thumbnail: string
}

export interface FieldStats {
  fps: number
  particles: number
  elapsed: number
}
