/* Where a What's New photo sits as a polaroid in the page margins.
   Shared by the site (WhatsNewList) and the admin (PolaroidEditor), so the
   admin's "auto" values are exactly what the site draws.

   size    the polaroid's width as a share of the empty margin (it grows and
           shrinks with the screen; see .news-polaroid in site.css)
   side    which margin: 'auto' alternates right, left, right… down the list
   across  0 = hugging the text column, 1 = out at the screen edge
   shift   nudge up (−) or down (+) from the row, in rem
   tilt    degrees; negative leans left */

export const POLAROID_SIDES = ['auto', 'right', 'left'] as const
export type PolaroidSide = (typeof POLAROID_SIDES)[number]

export interface PolaroidStyle {
  size: number
  side: PolaroidSide
  across: number
  shift: number
  tilt: number
}

export const POLAROID_LIMITS = {
  size: { min: 0.4, max: 1, step: 0.01 },
  across: { min: 0, max: 1, step: 0.01 },
  shift: { min: -10, max: 10, step: 0.25 },
  tilt: { min: -12, max: 12, step: 0.5 },
} as const

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback
  return Math.min(max, Math.max(min, n))
}

/* A small stable hash, so a row's auto placement never changes between the
   server render, the browser and the admin. */
function hash(text: string, salt: number) {
  let h = 2166136261 ^ salt
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return ((h >>> 0) % 1000) / 1000
}

/** The placement a photo gets when nothing was set: a loose scatter. */
export function autoPolaroid(id: string, photoIndex: number): PolaroidStyle {
  // leans alternate within each side as well as across them
  const lean = (photoIndex + Math.floor(photoIndex / 2)) % 2 === 0 ? -1 : 1
  // photos on the same side take turns near the text and out by the edge,
  // so two on one side never stack straight down
  const turn = Math.floor(photoIndex / 2) % 2
  return {
    size: 0.66,
    side: 'auto',
    across: Math.round(((turn === 0 ? 0.05 : 0.7) + hash(id, 1) * 0.25) * 100) / 100,
    shift: Math.round((hash(id, 2) * 4 - 2) * 4) / 4,
    tilt: lean * (Math.round((2.5 + hash(id, 3) * 4.5) * 2) / 2),
  }
}

/** Anything stored (or nothing) → a complete, in-range style. */
export function normalizePolaroid(value: unknown, auto: PolaroidStyle): PolaroidStyle {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const L = POLAROID_LIMITS
  return {
    size: clamp(v.size, L.size.min, L.size.max, auto.size),
    side: POLAROID_SIDES.includes(v.side as PolaroidSide) ? (v.side as PolaroidSide) : auto.side,
    across: clamp(v.across, L.across.min, L.across.max, auto.across),
    shift: clamp(v.shift, L.shift.min, L.shift.max, auto.shift),
    tilt: clamp(v.tilt, L.tilt.min, L.tilt.max, auto.tilt),
  }
}

/** 'auto' resolved: photos alternate sides down the list, starting right. */
export function polaroidSide(side: PolaroidSide, photoIndex: number): 'left' | 'right' {
  if (side !== 'auto') return side
  return photoIndex % 2 === 0 ? 'right' : 'left'
}

/** Newest first, the order the site lists them in. */
export function sortNews<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date))
}

/** The index among rows that have a photo, in site order (for auto values). */
export function photoIndexOf(items: { id: string; date: string; image?: unknown }[], id: string) {
  return sortNews(items.filter((i) => typeof i.image === 'string' && i.image)).findIndex((i) => i.id === id)
}
