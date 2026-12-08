import type { CSSProperties } from 'react'

/* The intro photo and how it is framed. Everything here is set from the
   admin board (Intro → Photo framing) and stored as profile.photoStyle:
   the crop (zoom + focal point), the shape, its size, the frame, and which
   side of the text it sits on. The same component draws the admin preview,
   so what you set there is exactly what the site shows. */

export const SHAPES = ['circle', 'squircle', 'rounded', 'arch', 'pebble', 'leaf'] as const
export const FRAMES = ['ring', 'soft', 'outline', 'plain'] as const
export type Shape = (typeof SHAPES)[number]
export type Frame = (typeof FRAMES)[number]

export type PhotoStyle = {
  shape: Shape
  /** width in rem on desktop; phones use 60% of it */
  size: number
  /** 1 = the whole photo fits the shape, up to 3 */
  zoom: number
  /** focal point, 0–100 % of the photo */
  x: number
  y: number
  frame: Frame
  side: 'left' | 'right'
  /** space between the photo and the text, rem */
  gap: number
  /** thickness of the ring / outline mat, px (ignored by shadow and plain) */
  pad: number
}

export const SIZE_MIN = 6
export const SIZE_MAX = 20
export const GAP_MIN = 0.75
export const GAP_MAX = 4
export const PAD_MAX = 20
export const ZOOM_MAX = 3

export const DEFAULT_STYLE: PhotoStyle = {
  shape: 'circle',
  size: 9,
  zoom: 1,
  x: 50,
  y: 50,
  frame: 'ring',
  side: 'left',
  gap: 1.75,
  pad: 5,
}

export const SHAPE_LABELS: Record<Shape, string> = {
  circle: 'Circle',
  squircle: 'Squircle',
  rounded: 'Rounded',
  arch: 'Arch',
  pebble: 'Pebble',
  leaf: 'Leaf',
}

export const FRAME_LABELS: Record<Frame, string> = {
  ring: 'Ring',
  soft: 'Shadow',
  outline: 'Outline',
  plain: 'Plain',
}

/** Ready-made looks. A template sets shape, size, frame and side; the crop is kept. */
export const TEMPLATES: { name: string; style: Omit<PhotoStyle, 'zoom' | 'x' | 'y' | 'gap' | 'pad'> }[] = [
  { name: 'Classic', style: { shape: 'circle', size: 9, frame: 'ring', side: 'left' } },
  { name: 'Editorial arch', style: { shape: 'arch', size: 9.5, frame: 'plain', side: 'left' } },
  { name: 'App icon', style: { shape: 'squircle', size: 8.5, frame: 'soft', side: 'left' } },
  { name: 'Pebble', style: { shape: 'pebble', size: 10, frame: 'plain', side: 'left' } },
  { name: 'Statement', style: { shape: 'circle', size: 12, frame: 'outline', side: 'right' } },
  { name: 'Quiet', style: { shape: 'rounded', size: 7, frame: 'plain', side: 'left' } },
  { name: 'Leaf', style: { shape: 'leaf', size: 9, frame: 'soft', side: 'right' } },
]

const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback

/** Anything stored (or nothing) → a complete, in-range style. */
export function normalizeStyle(raw: unknown): PhotoStyle {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_STYLE
  return {
    shape: (SHAPES as readonly unknown[]).includes(r.shape) ? (r.shape as Shape) : d.shape,
    size: clamp(r.size, SIZE_MIN, SIZE_MAX, d.size),
    zoom: clamp(r.zoom, 1, ZOOM_MAX, d.zoom),
    x: clamp(r.x, 0, 100, d.x),
    y: clamp(r.y, 0, 100, d.y),
    frame: (FRAMES as readonly unknown[]).includes(r.frame) ? (r.frame as Frame) : d.frame,
    side: r.side === 'right' ? 'right' : 'left',
    gap: clamp(r.gap, GAP_MIN, GAP_MAX, d.gap),
    pad: clamp(r.pad, 0, PAD_MAX, d.pad),
  }
}

export function Portrait({
  src,
  alt,
  style: raw,
  className = '',
  sizeOverride,
  draggable,
}: {
  src: string
  alt: string
  style?: unknown
  className?: string
  /** admin previews draw at a fixed size, whatever the chosen one */
  sizeOverride?: string
  draggable?: boolean
}) {
  const s = normalizeStyle(raw)
  const vars = {
    '--pf-size': sizeOverride ?? `${s.size}rem`,
    '--pf-zoom': s.zoom,
    '--pf-x': `${s.x}%`,
    '--pf-y': `${s.y}%`,
    '--pf-gap-set': `${s.gap}rem`,
    '--pf-pad-set': `${s.pad}px`,
  } as CSSProperties
  return (
    <span
      className={`avatar ${className}`.trim()}
      data-shape={s.shape}
      data-frame={s.frame}
      data-side={s.side}
      style={vars}
    >
      <span className="avatar-clip">
        <img src={src} alt={alt} draggable={draggable ?? false} />
      </span>
    </span>
  )
}
