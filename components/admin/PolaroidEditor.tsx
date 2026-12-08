'use client'

import { useContext } from 'react'
import { AdminContent } from './SeoEditors'
import { Slider } from './PortraitEditor'
import {
  POLAROID_LIMITS as L,
  POLAROID_SIDES,
  autoPolaroid,
  normalizePolaroid,
  photoIndexOf,
  polaroidSide,
  sortNews,
  type PolaroidStyle,
} from '@/components/site/polaroid'

type Item = Record<string, unknown>
type Row = { id: string; date: string; image?: unknown; polaroid?: unknown; title?: unknown }

/* The preview is the page at 1440px wide, scaled down: the text column in the
   middle, its rows, and every photo in the margins where the site puts it.
   This row's photo is the one in full colour. Same maths as .news-polaroid. */
const VIEW = 1440
const MEASURE = 704 // --measure: 44rem
const ROW_H = 64
const REM = 16

function placeBox(style: PolaroidStyle, index: number) {
  const room = VIEW / 2 - MEASURE / 2 - REM
  const pw = Math.min(22 * REM, Math.max(8 * REM, room * style.size))
  const reach = REM + Math.max(0, room - pw - REM) * style.across
  const side = polaroidSide(style.side, index)
  const colLeft = (VIEW - MEASURE) / 2
  const left = side === 'right' ? colLeft + MEASURE + reach : colLeft - reach - pw
  const height = pw * (1 + 0.045 + 0.17)
  return { left, width: pw, height, side }
}

export function PolaroidEditor({
  label,
  hint,
  value,
  onChange,
  parent,
}: {
  label: string
  hint?: string
  value: unknown
  onChange: (v: unknown) => void
  parent: Item
}) {
  const { content } = useContext(AdminContent)
  const rows = (Array.isArray(content?.whatsNew) ? content!.whatsNew : []) as Row[]
  const id = String(parent.id ?? '')
  const image = typeof parent.image === 'string' ? parent.image : ''

  if (!image) {
    return (
      <div className="adm-field">
        <span className="adm-label">{label}</span>
        <span className="adm-hint">Add a polaroid photo above, then place it here.</span>
      </div>
    )
  }

  const index = Math.max(0, photoIndexOf(rows, id))
  const auto = autoPolaroid(id, index)
  const style = normalizePolaroid(value, auto)
  const custom = value != null && typeof value === 'object'
  const set = (patch: Partial<PolaroidStyle>) => onChange({ ...style, ...patch })

  // every photo in the list, in site order, for the preview
  const ordered = sortNews(rows)
  let n = 0
  const shots = ordered.map((row, rowIndex) => {
    if (typeof row.image !== 'string' || !row.image) return null
    const i = n++
    const s = row.id === id ? style : normalizePolaroid(row.polaroid, autoPolaroid(row.id, i))
    const box = placeBox(s, i)
    const centre = 40 + rowIndex * ROW_H + ROW_H / 2 + s.shift * REM
    return { id: row.id, src: row.image, s, box, top: centre - box.height / 2 }
  })
  const listH = 40 + ordered.length * ROW_H
  const minTop = Math.min(0, ...shots.map((x) => (x ? x.top - 12 : 0)))
  const maxBottom = Math.max(listH + 20, ...shots.map((x) => (x ? x.top + x.box.height + 12 : 0)))
  const viewH = maxBottom - minTop

  return (
    <div className="adm-field pol-editor">
      <span className="adm-label">{label}</span>
      {hint && <span className="adm-hint">{hint}</span>}

      <div className="pol-stage" style={{ aspectRatio: `${VIEW} / ${viewH}` }}>
        <div
          className="pol-col"
          style={{ left: pct((VIEW - MEASURE) / 2), width: pct(MEASURE), top: vpct(40 - minTop, viewH), height: vpct(ordered.length * ROW_H, viewH) }}
        >
          {ordered.map((row) => (
            <span key={row.id} className="pol-row" data-this={row.id === id} />
          ))}
        </div>
        {shots.map(
          (shot) =>
            shot && (
              <span
                key={shot.id}
                className="pol-shot"
                data-this={shot.id === id}
                style={{
                  left: pct(shot.box.left),
                  width: pct(shot.box.width),
                  // % padding is measured against the stage, so scale it by the photo's share
                  padding: `${pct(shot.box.width * 0.045)} ${pct(shot.box.width * 0.045)} ${pct(shot.box.width * 0.17)}`,
                  top: vpct(shot.top - minTop, viewH),
                  transform: `rotate(${shot.s.tilt}deg)`,
                }}
              >
                <img src={shot.src} alt="" />
              </span>
            ),
        )}
      </div>
      <span className="adm-hint">Preview of the page at 1440px wide. This row’s photo is outlined; other rows’ photos are grey.</span>

      <div className="pol-controls">
        <Slider
          name="Size"
          value={style.size}
          min={L.size.min}
          max={L.size.max}
          step={L.size.step}
          display={`${Math.round(style.size * 100)}% of margin`}
          onChange={(size) => set({ size })}
        />
        <div className="pe-row">
          <span className="pe-name">Side</span>
          <div className="pe-seg pe-seg--text">
            {POLAROID_SIDES.map((side) => (
              <button key={side} type="button" data-active={style.side === side} onClick={() => set({ side })}>
                {side === 'auto' ? 'Auto (alternate)' : side === 'right' ? 'Right' : 'Left'}
              </button>
            ))}
          </div>
          <span />
        </div>
        <Slider
          name="Across"
          value={style.across}
          min={L.across.min}
          max={L.across.max}
          step={L.across.step}
          display={style.across < 0.15 ? 'by the text' : style.across > 0.85 ? 'by the edge' : `${Math.round(style.across * 100)}%`}
          onChange={(across) => set({ across })}
        />
        <Slider
          name="Up / down"
          value={style.shift}
          min={L.shift.min}
          max={L.shift.max}
          step={L.shift.step}
          display={style.shift === 0 ? 'on its row' : `${Math.abs(style.shift)}rem ${style.shift < 0 ? 'up' : 'down'}`}
          onChange={(shift) => set({ shift })}
        />
        <Slider
          name="Tilt"
          value={style.tilt}
          min={L.tilt.min}
          max={L.tilt.max}
          step={L.tilt.step}
          display={`${style.tilt > 0 ? '+' : ''}${style.tilt}°`}
          onChange={(tilt) => set({ tilt })}
        />
        <div className="pe-resets">
          <button type="button" className="adm-btn adm-btn--quiet" disabled={!custom} onClick={() => onChange(undefined)}>
            {custom ? 'Back to auto placement' : 'Auto placement'}
          </button>
        </div>
      </div>
    </div>
  )
}

const pct = (px: number) => `${(px / VIEW) * 100}%`
const vpct = (px: number, h: number) => `${(px / h) * 100}%`
