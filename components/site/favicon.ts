/* The favicon is cut from the profile photo: a square window, `zoom` times
   tighter than the photo's short side, centred on the focal point (x, y in %
   of the photo). Shared by the icon routes (app/icon.tsx, app/apple-icon.tsx)
   and the admin preview, so what you frame is what the browser tab shows. */

export const FAVICON_SHAPES = ['circle', 'rounded', 'square'] as const
export type FaviconShape = (typeof FAVICON_SHAPES)[number]
export type FaviconStyle = { zoom: number; x: number; y: number; shape: FaviconShape }

export const FAVICON_ZOOM_MAX = 6
export const DEFAULT_FAVICON: FaviconStyle = { zoom: 1.85, x: 43.5, y: 46, shape: 'circle' }

const num = (v: unknown, lo: number, hi: number, fallback: number) => {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback
}

export function normalizeFavicon(raw: unknown): FaviconStyle {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    zoom: num(r.zoom, 1, FAVICON_ZOOM_MAX, DEFAULT_FAVICON.zoom),
    x: num(r.x, 0, 100, DEFAULT_FAVICON.x),
    y: num(r.y, 0, 100, DEFAULT_FAVICON.y),
    shape: FAVICON_SHAPES.includes(r.shape as FaviconShape) ? (r.shape as FaviconShape) : DEFAULT_FAVICON.shape,
  }
}

/** The square window, in photo pixels. It never leaves the photo. */
export function faviconWindow(width: number, height: number, style: FaviconStyle) {
  const side = Math.min(width, height) / style.zoom
  const clamp = (centre: number, size: number) => Math.min(size - side, Math.max(0, centre - side / 2))
  return {
    side,
    left: clamp((style.x / 100) * width, width),
    top: clamp((style.y / 100) * height, height),
  }
}

/** border-radius for a favicon `size` px wide */
export const faviconRadius = (shape: FaviconShape, size: number) =>
  shape === 'circle' ? size / 2 : shape === 'rounded' ? Math.round(size * 0.22) : 0
