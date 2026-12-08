'use client'

import { useEffect, useRef, useState } from 'react'
import {
  FRAMES,
  FRAME_LABELS,
  Portrait,
  SHAPES,
  SHAPE_LABELS,
  SIZE_MAX,
  SIZE_MIN,
  GAP_MIN,
  GAP_MAX,
  PAD_MAX,
  TEMPLATES,
  ZOOM_MAX,
  normalizeStyle,
  type PhotoStyle,
} from '@/components/site/Portrait'

/* Photo framing for the intro. A big stage to crop on (drag to move, scroll
   or pinch-zoom to zoom, arrow keys for fine moves), templates, and every
   knob, with a live preview of the photo beside the real intro text. */

const round = (n: number, step = 0.01) => Math.round(n / step) * step
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const plain = (text: string) => text.replace(/\[([^\]]+)\]\s*\([^)]*\)/g, '$1')

export function PortraitEditor({
  label,
  value,
  onChange,
  photo,
  parent,
}: {
  label: string
  value: unknown
  onChange: (v: PhotoStyle) => void
  photo: string
  parent: Record<string, unknown>
}) {
  const style = normalizeStyle(value)
  const set = (patch: Partial<PhotoStyle>) => onChange({ ...style, ...patch })
  const src = photo && !photo.startsWith('/') && !photo.startsWith('http') ? `/${photo}` : photo

  // ---- cropping on the stage ----
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  // latest style for the wheel listener (registered once, non-passive)
  const latest = useRef(style)
  latest.current = style
  const change = useRef(onChange)
  change.current = onChange

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const s = latest.current
      // trackpad pinch arrives as ctrl+wheel with small deltas
      const k = e.ctrlKey ? 0.01 : 0.0025
      change.current({ ...s, zoom: round(clamp(s.zoom - e.deltaY * k, 1, ZOOM_MAX)) })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { px: e.clientX, py: e.clientY, x: style.x, y: style.y }
    setDragging(true)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const el = stage.current
    if (!d || !el) return
    const w = el.getBoundingClientRect().width
    // dragging the photo right reveals more of its left side
    const per = 100 / w / style.zoom
    set({
      x: round(clamp(d.x - (e.clientX - d.px) * per * 1.6, 0, 100), 0.1),
      y: round(clamp(d.y - (e.clientY - d.py) * per * 1.6, 0, 100), 0.1),
    })
  }
  // ---- resizing the window by its corner handle ----
  const resize = useRef<{ px: number; py: number; size: number } | null>(null)
  const onHandleDown = (e: React.PointerEvent) => {
    e.stopPropagation() // don't start a pan
    e.currentTarget.setPointerCapture(e.pointerId)
    resize.current = { px: e.clientX, py: e.clientY, size: style.size }
  }
  const onHandleMove = (e: React.PointerEvent) => {
    const r = resize.current
    if (!r) return
    e.stopPropagation()
    // the window grows from its centre, so the corner travels half the growth
    const grow = (e.clientX - r.px + (e.clientY - r.py)) / 16
    set({ size: round(clamp(r.size + grow, SIZE_MIN, SIZE_MAX), 0.25) })
  }
  const onHandleUp = (e: React.PointerEvent) => {
    e.stopPropagation()
    resize.current = null
  }

  const endDrag = () => {
    drag.current = null
    setDragging(false)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 1
    const moves: Record<string, Partial<PhotoStyle>> = {
      ArrowLeft: { x: clamp(style.x + step, 0, 100) },
      ArrowRight: { x: clamp(style.x - step, 0, 100) },
      ArrowUp: { y: clamp(style.y + step, 0, 100) },
      ArrowDown: { y: clamp(style.y - step, 0, 100) },
      '+': { zoom: round(clamp(style.zoom + 0.05, 1, ZOOM_MAX)) },
      '=': { zoom: round(clamp(style.zoom + 0.05, 1, ZOOM_MAX)) },
      '-': { zoom: round(clamp(style.zoom - 0.05, 1, ZOOM_MAX)) },
    }
    if (moves[e.key]) {
      e.preventDefault()
      set(moves[e.key])
    }
  }

  const greeting = String(parent.greeting ?? '')
  const lead = String(parent.lead ?? '')
  const intro = Array.isArray(parent.intro) ? (parent.intro as string[]) : []

  if (!src)
    return (
      <div className="adm-field">
        <span className="adm-label">{label}</span>
        <p className="adm-hint">Upload a photo above first.</p>
      </div>
    )

  return (
    <div className="adm-field pe">
      <span className="adm-label">{label}</span>

      <div className="pe-top">
        <div className="pe-stagewrap">
          <div
            ref={stage}
            className="pe-stage"
            data-dragging={dragging}
            tabIndex={0}
            role="application"
            aria-label="Crop: drag to move the photo, scroll to zoom, arrow keys to nudge"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
          >
            {/* true size: what you see here is the window on the site */}
            <span className="pe-win">
              <Portrait src={src} alt="" style={{ ...style, side: 'left' }} className="pe-big" />
              <span
                className="pe-handle"
                role="slider"
                aria-label="Window size"
                aria-valuemin={SIZE_MIN}
                aria-valuemax={SIZE_MAX}
                aria-valuenow={style.size}
                title="Drag to resize the window"
                onPointerDown={onHandleDown}
                onPointerMove={onHandleMove}
                onPointerUp={onHandleUp}
                onPointerCancel={onHandleUp}
              />
              <span className="pe-sizetag">
                {style.size}rem · {Math.round(style.size * 16)}px
              </span>
            </span>
          </div>
          <p className="adm-hint">Drag the photo to move it · scroll or pinch to zoom · drag the corner dot to resize the window · shown at real size</p>
        </div>

        <div className="pe-controls">
          <div className="pe-row pe-row--stack">
            <span className="pe-name">Templates</span>
            <div className="pe-templates">
              {TEMPLATES.map((t) => {
                const active = (Object.keys(t.style) as (keyof typeof t.style)[]).every(
                  (k) => t.style[k] === style[k]
                )
                return (
                  <button
                    key={t.name}
                    type="button"
                    className="pe-template"
                    data-active={active}
                    onClick={() => set(t.style)}
                    title={`${SHAPE_LABELS[t.style.shape]} · ${t.style.size}rem · ${FRAME_LABELS[t.style.frame]} · ${t.style.side}`}
                  >
                    <span className="pe-swatch">
                      <Portrait src={src} alt="" style={{ ...style, ...t.style, side: 'left' }} sizeOverride="2.6rem" />
                    </span>
                    <span>{t.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pe-row pe-row--stack">
            <span className="pe-name">Shape</span>
            <div className="pe-seg">
              {SHAPES.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  data-active={style.shape === shape}
                  onClick={() => set({ shape })}
                  title={SHAPE_LABELS[shape]}
                >
                  <span className="pe-shape avatar" data-shape={shape} data-frame="plain" />
                  <span>{SHAPE_LABELS[shape]}</span>
                </button>
              ))}
            </div>
          </div>

          <Slider
            name="Window size"
            value={style.size}
            min={SIZE_MIN}
            max={SIZE_MAX}
            step={0.25}
            display={`${style.size}rem · ${Math.round(style.size * 16)}px`}
            onChange={(size) => set({ size })}
          />
          <Slider
            name="Space to text"
            value={style.gap}
            min={GAP_MIN}
            max={GAP_MAX}
            step={0.05}
            display={`${style.gap.toFixed(2)}rem · ${Math.round(style.gap * 16)}px`}
            onChange={(gap) => set({ gap })}
          />
          <Slider
            name="Border"
            value={style.pad}
            min={0}
            max={PAD_MAX}
            step={1}
            disabled={style.frame === 'soft' || style.frame === 'plain'}
            display={style.frame === 'soft' || style.frame === 'plain' ? 'Ring or Outline only' : `${style.pad}px`}
            onChange={(pad) => set({ pad })}
          />
          <Slider
            name="Zoom"
            value={style.zoom}
            min={1}
            max={ZOOM_MAX}
            step={0.01}
            display={`${Math.round(style.zoom * 100)}%`}
            onChange={(zoom) => set({ zoom })}
          />
          <Slider
            name="Left ↔ right"
            value={100 - style.x}
            min={0}
            max={100}
            step={0.5}
            display={`${Math.round(100 - style.x)}`}
            onChange={(v) => set({ x: 100 - v })}
          />
          <Slider
            name="Up ↕ down"
            value={100 - style.y}
            min={0}
            max={100}
            step={0.5}
            display={`${Math.round(100 - style.y)}`}
            onChange={(v) => set({ y: 100 - v })}
          />

          <div className="pe-row pe-row--stack">
            <span className="pe-name">Frame style</span>
            <div className="pe-seg pe-seg--text">
              {FRAMES.map((frame) => (
                <button key={frame} type="button" data-active={style.frame === frame} onClick={() => set({ frame })}>
                  {FRAME_LABELS[frame]}
                </button>
              ))}
            </div>
          </div>

          <div className="pe-row pe-row--stack">
            <span className="pe-name">Side</span>
            <div className="pe-seg pe-seg--text">
              {(['left', 'right'] as const).map((side) => (
                <button key={side} type="button" data-active={style.side === side} onClick={() => set({ side })}>
                  {side === 'left' ? 'Photo left' : 'Photo right'}
                </button>
              ))}
            </div>
          </div>

          <div className="pe-resets">
            <button type="button" className="adm-btn adm-btn--quiet" onClick={() => set({ zoom: 1, x: 50, y: 50 })}>
              Reset crop
            </button>
            <button type="button" className="adm-btn adm-btn--quiet" onClick={() => onChange(normalizeStyle({}))}>
              Reset everything
            </button>
          </div>
        </div>
      </div>

      <div className="pe-previews">
        <div className="pe-preview">
          <span className="pe-name">On the site</span>
          <div className="pe-page pe-page--desk">
            <div className="prose intro-text pe-intro">
              <Portrait src={src} alt="" style={style} />
              <div className="intro-copy">
                <p className="hello">
                  <span className="hello-hi">{greeting}</span> {lead}
                </p>
                {intro.slice(0, 2).map((p, i) => (
                  <p key={i}>{plain(p)}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="pe-preview">
          <span className="pe-name">On a phone</span>
          <div className="pe-page pe-page--phone" data-side={style.side}>
            <div className="pe-phonehead" style={{ ['--pf-gap-set' as string]: `${style.gap}rem` }}>
              <Portrait
                src={src}
                alt=""
                style={style}
                sizeOverride={`clamp(4.5rem, ${(style.size * 0.6).toFixed(2)}rem, 9rem)`}
              />
              <p className="hello">
                <span className="hello-hi">{greeting}</span> {lead}
              </p>
            </div>
            {intro[0] && <p className="pe-phonep">{plain(intro[0])}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Slider({
  name,
  value,
  min,
  max,
  step,
  display,
  onChange,
  disabled,
}: {
  disabled?: boolean
  name: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (v: number) => void
}) {
  return (
    <label className="pe-row pe-slider" data-disabled={disabled}>
      <span className="pe-name">{name}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="pe-value">{display}</span>
    </label>
  )
}
