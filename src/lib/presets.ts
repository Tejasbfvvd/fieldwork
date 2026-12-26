import type { FieldConfig, FieldPreset } from './types'

export const BASE_CONFIG: FieldConfig = {
  seed: 4187,
  mode: 'flow',
  count: 1050,
  speed: 0.85,
  scale: 2.2,
  turbulence: 1.15,
  trail: 94,
  lineWidth: 0.75,
  particleSize: 1,
  geometry: 'lines',
  pointerForce: 145,
  pointerRadius: 190,
  pointerMode: 'attract',
  palette: ['#d7ff3f', '#f4f1e8', '#ff5c35'],
  background: '#090b0a',
  blend: 'lighter',
  symmetry: 1,
  wrap: true,
  showTitle: true,
  title: 'GHOST SIGNAL',
  grain: 18,
}

const preset = (
  id: string,
  index: string,
  name: string,
  family: string,
  tagline: string,
  description: string,
  note: string,
  config: Partial<FieldConfig>,
): FieldPreset => ({
  id,
  index,
  name,
  family,
  tagline,
  description,
  note,
  config: { ...BASE_CONFIG, ...config, title: config.title ?? name.toUpperCase() },
})

export const PRESETS: FieldPreset[] = [
  preset(
    'ghost-signal', '001', 'Ghost Signal', 'Flow', 'A transmission with no source.',
    'Curl-like currents pull luminous filaments through a nearly black field. Long persistence turns every brief disturbance into a visible memory.',
    'Start here to understand the field. Move slowly for tight bundles; drag quickly to tear the current open.',
    { seed: 4187, mode: 'flow', count: 1150, speed: 0.8, scale: 2.25, turbulence: 1.2, trail: 95, lineWidth: 0.7, palette: ['#d7ff3f', '#f4f1e8', '#ff5c35'], background: '#090b0a', blend: 'lighter', pointerMode: 'attract' },
  ),
  preset(
    'solar-threads', '002', 'Solar Threads', 'Orbit', 'Gravity, spun into gold.',
    'Weighted particles circulate a drifting center while tangential force competes with inward pull. Close paths become dense, hot bands of light.',
    'Lower the speed and increase trail persistence for orbital rings. Repel mode opens a hollow around your pointer.',
    { seed: 9203, mode: 'orbit', count: 1350, speed: 1.05, scale: 1.5, turbulence: 0.45, trail: 96, lineWidth: 0.6, palette: ['#ffb000', '#ff5a36', '#fff0c2'], background: '#100a07', blend: 'lighter', pointerMode: 'repel', pointerForce: 210, wrap: false },
  ),
  preset(
    'blue-hour', '003', 'Blue Hour', 'Wave', 'The minute before the light goes.',
    'Layered sine currents and slow noise phase across the canvas. Cool filaments travel at separate rates, producing interference rather than repetition.',
    'This system rewards restraint. Reduce turbulence below 0.4 for measured horizontal drawings, or push it up for weather.',
    { seed: 1331, mode: 'wave', count: 900, speed: 0.48, scale: 2.9, turbulence: 0.38, trail: 92, lineWidth: 0.9, palette: ['#76a9ff', '#b8d8ff', '#e8eddf', '#3557d5'], background: '#07101e', blend: 'lighter', pointerForce: 90, pointerMode: 'repel' },
  ),
  preset(
    'soft-collision', '004', 'Soft Collision', 'Swarm', 'Attraction without agreement.',
    'Three moving attractors divide the population into competing schools. Spring forces gather each school while noise keeps its edges restless.',
    'Pointer force is a fourth attractor. Use a wide radius to reorganize the whole composition, then release to let it recover.',
    { seed: 7721, mode: 'swarm', count: 780, speed: 0.72, scale: 3.1, turbulence: 0.75, trail: 89, lineWidth: 1.05, geometry: 'ribbons', particleSize: 1.35, palette: ['#ff503c', '#ff9eb5', '#f6e8d4'], background: '#1c1015', blend: 'source-over', pointerRadius: 260, pointerForce: 230 },
  ),
  preset(
    'magnetic-rain', '005', 'Magnetic Rain', 'Rain', 'Weather with a polarity.',
    'Falling masses accelerate at different rates and shear sideways around local fields. Pointer forces bend the downpour into temporary architecture.',
    'Switch wrapping off for particles that expire at the edges. Dots turn the system into a study of impacts and intervals.',
    { seed: 5519, mode: 'rain', count: 1200, speed: 1.15, scale: 1.8, turbulence: 0.8, trail: 86, lineWidth: 0.8, particleSize: 0.8, palette: ['#c8ff45', '#73f6a7', '#eeffcf'], background: '#07110d', blend: 'lighter', pointerMode: 'repel', pointerForce: 270, pointerRadius: 220 },
  ),
  preset(
    'vapor-index', '006', 'Vapor Index', 'Flow', 'A map of almost nothing.',
    'High-frequency currents disperse a restrained lavender palette into soft, cartographic traces. Multiply blending makes crossings accumulate like ink.',
    'Built for light backgrounds and short strokes. Try four-way symmetry to turn its small eddies into a printed textile.',
    { seed: 2401, mode: 'flow', count: 1450, speed: 0.38, scale: 4.4, turbulence: 1.5, trail: 84, lineWidth: 0.55, palette: ['#7458d9', '#e064a7', '#4b8e9e'], background: '#eee9e2', blend: 'multiply', pointerMode: 'attract', pointerForce: 80, symmetry: 1, grain: 30 },
  ),
  preset(
    'event-horizon', '007', 'Event Horizon', 'Orbit', 'A center you cannot keep.',
    'A monochrome orbital study with minimal turbulence. Particles shed energy at the core and are recycled at the perimeter, making density legible.',
    'Use dots and zero-ish trails for a star field, or maximum persistence for a single continuous vortex.',
    { seed: 8808, mode: 'orbit', count: 1650, speed: 1.45, scale: 1.1, turbulence: 0.12, trail: 97, lineWidth: 0.48, palette: ['#ffffff', '#8e969c', '#d7ff3f'], background: '#030405', blend: 'lighter', pointerForce: 320, pointerRadius: 170, pointerMode: 'attract', wrap: false, symmetry: 1 },
  ),
  preset(
    'topography', '008', 'Topography', 'Wave', 'Terrain remembered as sound.',
    'Mirrored wave fronts climb and collapse across an acidic field. Two-way symmetry makes every local accident feel intentional and archival.',
    'Increase line width and reduce count for bold poster graphics. Four-way symmetry produces a radial, ceremonial structure.',
    { seed: 6027, mode: 'wave', count: 680, speed: 0.66, scale: 1.7, turbulence: 0.9, trail: 93, lineWidth: 1.2, palette: ['#d6ff52', '#f0f3d7', '#5c7440'], background: '#11170d', blend: 'source-over', pointerForce: 115, symmetry: 2, wrap: true },
  ),
]

export const getPreset = (id: string) => PRESETS.find((item) => item.id === id) ?? PRESETS[0]

export const MODE_LABELS = {
  flow: 'Curl flow',
  orbit: 'Orbital gravity',
  wave: 'Wave interference',
  rain: 'Weighted rain',
  swarm: 'Multi-attractor swarm',
} as const
