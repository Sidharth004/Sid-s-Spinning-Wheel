'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_FAVICON,
  FAVICON_SHAPES,
  FAVICON_ZOOM_MAX,
  faviconRadius,
  faviconWindow,
  normalizeFavicon,
  type FaviconStyle,
} from '@/components/site/favicon'
import {
  DESCRIPTION_MAX,
  SEO_PAGES,
  TITLE_MAX,
  pageUrl,
  trimSiteUrl,
} from '@/components/site/seoPages'
import { Slider } from './PortraitEditor'

type Item = Record<string, unknown>

/** The whole (unsaved) content, for editors that read another section. */
export const AdminContent = createContext<{ content: Item | null; dirty: boolean }>({ content: null, dirty: false })

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const asSrc = (p: string) => (p && !p.startsWith('/') && !p.startsWith('http') ? `/${p}` : p)

/* ============================================================
   Favicon: a square cut from the profile photo
   ============================================================ */

function useNaturalSize(src: string) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    if (!src) return setSize(null)
    const img = new Image()
    img.onload = () => setSize({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = src
  }, [src])
  return size
}

/** The photo cut to `style`, drawn `size` px square: the same maths as app/icon.tsx. */
function FaviconPreview({
  src,
  natural,
  style,
  size,
  shaped = true,
}: {
  src: string
  natural: { w: number; h: number }
  style: FaviconStyle
  size: number
  shaped?: boolean
}) {
  const win = faviconWindow(natural.w, natural.h, style)
  const k = size / win.side
  return (
    <span
      className="fv-icon"
      style={{ width: size, height: size, borderRadius: shaped ? faviconRadius(style.shape, size) : 0 }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ width: natural.w * k, height: natural.h * k, left: -win.left * k, top: -win.top * k }}
      />
    </span>
  )
}

export function FaviconEditor({ label, value, onChange }: { label: string; value: unknown; onChange: (v: unknown) => void }) {
  const { content } = useContext(AdminContent)
  const profile = (content?.profile ?? {}) as Item
  const seo = (content?.seo ?? {}) as Item
  const pages = (seo.pages ?? {}) as Record<string, Item>
  const src = asSrc(str(profile.photo))
  const natural = useNaturalSize(src)
  const style = normalizeFavicon(value)
  const set = (patch: Partial<FaviconStyle>) => onChange(normalizeFavicon({ ...style, ...patch }))

  const stageRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null)

  // the stage fits the whole photo into 18rem on its long side
  const STAGE = 288
  const fit = natural ? STAGE / Math.max(natural.w, natural.h) : 1
  const win = natural ? faviconWindow(natural.w, natural.h, style) : null

  // Drag the window to move it; wheel or pinch to zoom.
  const onPointerDown = (e: React.PointerEvent) => {
    if (!natural) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, sx: style.x, sy: style.y }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !natural) return
    const dx = (e.clientX - drag.current.x) / (natural.w * fit)
    const dy = (e.clientY - drag.current.y) / (natural.h * fit)
    set({ x: drag.current.sx + dx * 100, y: drag.current.sy + dy * 100 })
  }
  const onPointerUp = () => {
    drag.current = null
  }
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      onChangeRef.current(normalizeFavicon({ ...styleRef.current, zoom: styleRef.current.zoom * Math.exp(-e.deltaY * 0.004) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [natural]) // the stage only exists once the photo's size is known
  const styleRef = useRef(style)
  styleRef.current = style
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const tabTitle = str(pages.home?.title) || 'Sidharth Kumthekar'

  return (
    <div className="adm-field fv">
      <span className="adm-label">{label}</span>
      <span className="adm-hint">
        Cut from your profile photo (Intro → Photo), so a new photo updates it too. Drag the square over your face,
        scroll to zoom.
      </span>

      {!src ? (
        <p className="adm-empty">Add a photo under Intro first.</p>
      ) : !natural || !win ? (
        <p className="adm-empty">Loading the photo…</p>
      ) : (
        <div className="fv-grid">
          <div
            ref={stageRef}
            className="fv-stage"
            style={{ width: natural.w * fit, height: natural.h * fit }}
          >
            <img src={src} alt="" draggable={false} />
            <div
              className="fv-window"
              data-shape={style.shape}
              role="slider"
              aria-label="Favicon position"
              aria-valuetext={`${Math.round(style.x)}% across, ${Math.round(style.y)}% down`}
              tabIndex={0}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 5 : 1
                const moves: Record<string, Partial<FaviconStyle>> = {
                  ArrowLeft: { x: style.x - step },
                  ArrowRight: { x: style.x + step },
                  ArrowUp: { y: style.y - step },
                  ArrowDown: { y: style.y + step },
                  '+': { zoom: style.zoom * 1.1 },
                  '=': { zoom: style.zoom * 1.1 },
                  '-': { zoom: style.zoom / 1.1 },
                }
                if (moves[e.key]) {
                  e.preventDefault()
                  set(moves[e.key])
                }
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              style={{
                left: win.left * fit,
                top: win.top * fit,
                width: win.side * fit,
                height: win.side * fit,
              }}
            />
          </div>

          <div className="fv-side">
            <div className="fv-tabs" aria-label="In a browser tab">
              <div className="fv-tab">
                <FaviconPreview src={src} natural={natural} style={style} size={16} />
                <span>{tabTitle}</span>
              </div>
              <div className="fv-tab fv-tab--dark">
                <FaviconPreview src={src} natural={natural} style={style} size={16} />
                <span>{tabTitle}</span>
              </div>
            </div>

            <div className="fv-sizes">
              {[16, 32, 64].map((n) => (
                <figure key={n}>
                  <FaviconPreview src={src} natural={natural} style={style} size={n} />
                  <figcaption>{n}px</figcaption>
                </figure>
              ))}
              <figure>
                <span className="fv-ios">
                  <FaviconPreview src={src} natural={natural} style={style} size={60} shaped={false} />
                </span>
                <figcaption>iPhone</figcaption>
              </figure>
            </div>

            <div className="pe-controls">
              <Slider
                name="Zoom"
                value={style.zoom}
                min={1}
                max={FAVICON_ZOOM_MAX}
                step={0.01}
                display={`${style.zoom.toFixed(2)}×`}
                onChange={(zoom) => set({ zoom })}
              />
              <div className="pe-row pe-row--stack">
                <span className="pe-name">Shape</span>
                <div className="pe-seg pe-seg--text">
                  {FAVICON_SHAPES.map((shape) => (
                    <button key={shape} type="button" data-active={style.shape === shape} onClick={() => set({ shape })}>
                      {shape === 'circle' ? 'Circle' : shape === 'rounded' ? 'Rounded' : 'Square'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pe-resets">
                <button type="button" className="adm-btn adm-btn--quiet" onClick={() => onChange({ ...DEFAULT_FAVICON })}>
                  Reset to face
                </button>
                <a className="adm-btn adm-btn--quiet" href="/icon" target="_blank" rel="noreferrer">
                  Open the saved icon ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ============================================================
   Per-page title, description and address, with previews
   ============================================================ */

function Counter({ n, min, max }: { n: number; min?: number; max: number }) {
  const state = n === 0 ? 'bad' : n > max ? 'warn' : min && n < min ? 'warn' : 'ok'
  const note =
    n === 0 ? 'missing' : n > max ? 'may be cut off' : min && n < min ? 'a little short' : 'good length'
  return (
    <span className="seo-count" data-state={state}>
      {n}/{max} · {note}
    </span>
  )
}

const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text)

export function SeoPagesEditor({
  label,
  hint,
  value,
  onChange,
  parent,
  scope = 'all',
}: {
  label: string
  hint?: string
  value: unknown
  onChange: (v: unknown) => void
  parent?: Item
  /** 'home' shows only the root page, always open; 'others' every page but it */
  scope?: 'all' | 'home' | 'others'
}) {
  const { content } = useContext(AdminContent)
  const pages = (value ?? {}) as Record<string, Item>
  const siteUrl = trimSiteUrl(str(parent?.siteUrl)) || 'https://example.com'
  const siteName = str(parent?.siteName)
  const shareImage = asSrc(str(parent?.shareImage))
  const profile = (content?.profile ?? {}) as Item
  const photo = asSrc(str(profile.photo))
  const natural = useNaturalSize(photo)
  const fav = normalizeFavicon(parent?.favicon)
  const [open, setOpen] = useState<string>(scope === 'others' ? '' : 'home')
  const shown = SEO_PAGES.filter((p) => (scope === 'home' ? p.key === 'home' : scope === 'others' ? p.key !== 'home' : true))

  const setPage = (key: string, patch: Item) => onChange({ ...pages, [key]: { ...(pages[key] ?? {}), ...patch } })

  return (
    <div className="adm-list">
      <div className="adm-listhead">
        <span className="adm-label">{label}</span>
        <span className="adm-hint">
          {hint ??
            'The address of each page is fixed by the site; its full URL is your site URL plus the path.'}
        </span>
      </div>

      {shown.map((page) => {
        const p = pages[page.key] ?? {}
        const title = str(p.title)
        const description = str(p.description)
        const url = str(p.canonical).trim() || pageUrl(siteUrl, page.path)
        const shareTitle = str(p.shareTitle) || title
        const shareDescription = str(p.shareDescription) || description
        const isOpen = scope === 'home' || open === page.key
        const host = url.replace(/^https?:\/\//, '').replace(/\/$/, '')
        const crumbs = host.split('/')
        return (
          <div className="adm-item" key={page.key} data-open={isOpen}>
            <div className="adm-itemhead" hidden={scope === 'home'}>
              <button
                type="button"
                className="adm-itemtoggle"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? '' : page.key)}
              >
                <span className="adm-caret" aria-hidden="true">
                  ›
                </span>
                <span className="adm-itemtitle">{page.label}</span>
                <span className="adm-itemmeta">{page.path}</span>
              </button>
            </div>
            {isOpen && (
              <div className="adm-itembody seo-page">
                <label className="adm-field">
                  <span className="adm-label">
                    Title <Counter n={title.length} max={TITLE_MAX} />
                  </span>
                  <input className="adm-input" value={title} onChange={(e) => setPage(page.key, { title: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span className="adm-label">
                    Description <Counter n={description.length} max={DESCRIPTION_MAX} />
                  </span>
                  <textarea
                    className="adm-input adm-textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => setPage(page.key, { description: e.target.value })}
                  />
                </label>
                <label className="adm-field">
                  <span className="adm-label">
                    Canonical URL <em> optional</em>
                  </span>
                  <input
                    className="adm-input"
                    inputMode="url"
                    spellCheck={false}
                    value={str(p.canonical)}
                    placeholder={pageUrl(siteUrl, page.path)}
                    onChange={(e) => setPage(page.key, { canonical: e.target.value })}
                  />
                  <span className="adm-hint">
                    Leave empty to use {pageUrl(siteUrl, page.path)}. Only set it if this page should point search
                    engines somewhere else.
                  </span>
                </label>
                <div className="seo-two">
                  <label className="adm-field">
                    <span className="adm-label">
                      Title when shared <em> optional</em>
                    </span>
                    <input
                      className="adm-input"
                      value={str(p.shareTitle)}
                      placeholder={title || 'Same as the title'}
                      onChange={(e) => setPage(page.key, { shareTitle: e.target.value })}
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">
                      Description when shared <em> optional</em>
                    </span>
                    <input
                      className="adm-input"
                      value={str(p.shareDescription)}
                      placeholder={description ? 'Same as the description' : ''}
                      onChange={(e) => setPage(page.key, { shareDescription: e.target.value })}
                    />
                  </label>
                </div>

                <div className="seo-previews">
                  <div className="seo-preview">
                    <span className="pe-name">In Google</span>
                    <div className="serp">
                      <div className="serp-site">
                        <span className="serp-fav">
                          {natural && <FaviconPreview src={photo} natural={natural} style={{ ...fav, shape: 'circle' }} size={18} />}
                        </span>
                        <span>
                          <span className="serp-name">{siteName || crumbs[0]}</span>
                          <span className="serp-url">
                            {`https://${crumbs[0]}`}
                            {crumbs.slice(1).map((c) => ` › ${c}`)}
                          </span>
                        </span>
                      </div>
                      <div className="serp-title">{cut(title || 'Untitled page', TITLE_MAX + 3)}</div>
                      <div className="serp-desc">{cut(description || 'No description: Google will pick some text from the page.', DESCRIPTION_MAX)}</div>
                    </div>
                  </div>
                  <div className="seo-preview">
                    <span className="pe-name">When the link is shared (X, LinkedIn, Telegram)</span>
                    <div className="card-prev" data-image={Boolean(shareImage)}>
                      {shareImage ? (
                        <img src={shareImage} alt="" />
                      ) : (
                        <span className="card-prev-noimg">No share image: add one above for a big picture card</span>
                      )}
                      <div className="card-prev-body">
                        <span className="card-prev-host">{crumbs[0]}</span>
                        <span className="card-prev-title">{cut(shareTitle || 'Untitled page', 70)}</span>
                        <span className="card-prev-desc">{cut(shareDescription, 120)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ============================================================
   The check: fetch every page from this server and read its <head>
   ============================================================ */

type Verdict = 'ok' | 'warn' | 'bad'
type Check = { label: string; verdict: Verdict; detail: string }
type PageReport = { key: string; label: string; path: string; status: number; checks: Check[] }

function readHead(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const meta = (attr: 'name' | 'property', key: string) =>
    doc.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? ''
  return {
    title: doc.querySelector('title')?.textContent ?? '',
    description: meta('name', 'description'),
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    ogTitle: meta('property', 'og:title'),
    ogDescription: meta('property', 'og:description'),
    ogUrl: meta('property', 'og:url'),
    ogImage: meta('property', 'og:image'),
    twitterCard: meta('name', 'twitter:card'),
    icon: doc.querySelector('link[rel="icon"]')?.getAttribute('href') ?? '',
    h1: doc.querySelectorAll('h1').length,
    robots: meta('name', 'robots'),
  }
}

const c = (label: string, verdict: Verdict, detail: string): Check => ({ label, verdict, detail })

async function runCheck(seo: Item): Promise<{ pages: PageReport[]; site: Check[] }> {
  const siteUrl = trimSiteUrl(str(seo.siteUrl))
  const pagesSeo = (seo.pages ?? {}) as Record<string, Item>
  const expected = (key: string, path: string) => str(pagesSeo[key]?.canonical).trim() || pageUrl(siteUrl, path)

  const pages = await Promise.all(
    SEO_PAGES.map(async (page): Promise<PageReport> => {
      const res = await fetch(page.path, { cache: 'no-store' }).catch(() => null)
      if (!res) return { ...page, status: 0, checks: [c('Page', 'bad', 'Could not reach the dev server.')] }
      const head = readHead(await res.text())
      const want = expected(page.key, page.path)
      const checks: Check[] = [
        c('Loads', res.ok ? 'ok' : 'bad', `HTTP ${res.status}`),
        c(
          'Title',
          !head.title ? 'bad' : head.title.length > TITLE_MAX ? 'warn' : 'ok',
          head.title ? `${head.title} (${head.title.length})` : 'missing'
        ),
        c(
          'Description',
          !head.description
            ? 'bad'
            : head.description.length > DESCRIPTION_MAX
              ? 'warn'
              : 'ok',
          head.description ? `${head.description} (${head.description.length})` : 'missing'
        ),
        c(
          'Canonical URL',
          !head.canonical ? 'bad' : head.canonical !== want ? 'warn' : 'ok',
          head.canonical ? (head.canonical === want ? head.canonical : `${head.canonical} — expected ${want}`) : 'missing'
        ),
        c(
          'Share URL (og:url)',
          !head.ogUrl ? 'bad' : head.ogUrl !== head.canonical ? 'warn' : 'ok',
          head.ogUrl || 'missing'
        ),
        c('Share title', head.ogTitle ? 'ok' : 'bad', head.ogTitle || 'missing'),
        c('Share description', head.ogDescription ? 'ok' : 'warn', head.ogDescription || 'missing'),
        c(
          'Share image',
          head.ogImage ? 'ok' : 'warn',
          head.ogImage || 'none: shared links show a small text card with no picture'
        ),
        c('X card', head.twitterCard ? 'ok' : 'warn', head.twitterCard || 'missing'),
        c('Favicon link', head.icon ? 'ok' : 'bad', head.icon || 'missing'),
        c('Main heading (h1)', head.h1 === 1 ? 'ok' : 'warn', head.h1 === 1 ? 'one' : `${head.h1} found; one is best`),
      ]
      if (/noindex/i.test(head.robots)) checks.push(c('Indexing', 'bad', `robots meta says "${head.robots}"`))
      return { ...page, status: res.status, checks }
    })
  )

  const site: Check[] = []
  const robots = await fetch('/robots.txt', { cache: 'no-store' }).catch(() => null)
  const robotsText = robots?.ok ? await robots.text() : ''
  const sitemapLine = robotsText.match(/^sitemap:\s*(\S+)/im)?.[1] ?? ''
  site.push(
    c(
      'robots.txt',
      !robots?.ok ? 'bad' : sitemapLine === `${siteUrl}/sitemap.xml` ? 'ok' : 'warn',
      !robots?.ok ? 'missing' : sitemapLine ? `points to ${sitemapLine}` : 'no Sitemap line'
    )
  )
  const sitemap = await fetch('/sitemap.xml', { cache: 'no-store' }).catch(() => null)
  const locs = sitemap?.ok ? [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : []
  const missing = SEO_PAGES.map((p) => expected(p.key, p.path)).filter((u) => !locs.includes(u))
  site.push(
    c(
      'sitemap.xml',
      !sitemap?.ok ? 'bad' : missing.length ? 'warn' : 'ok',
      !sitemap?.ok ? 'missing' : missing.length ? `missing ${missing.join(', ')}` : `${locs.length} pages listed`
    )
  )
  for (const [path, label] of [
    ['/icon', 'Favicon'],
    ['/favicon.ico', '/favicon.ico'],
    ['/apple-icon', 'iPhone icon'],
  ] as const) {
    const res = await fetch(path, { cache: 'no-store' }).catch(() => null)
    const type = res?.headers.get('content-type') ?? ''
    site.push(c(label, res?.ok && type.startsWith('image/') ? 'ok' : 'bad', res ? `HTTP ${res.status} ${type}` : 'unreachable'))
  }
  if (!/^https:\/\//.test(siteUrl)) site.push(c('Site URL', 'warn', 'should start with https://'))
  return { pages, site }
}

const MARK: Record<Verdict, string> = { ok: '✓', warn: '!', bad: '✕' }

export function SeoCheck({ label, parent }: { label: string; parent?: Item }) {
  const { dirty } = useContext(AdminContent)
  const [report, setReport] = useState<Awaited<ReturnType<typeof runCheck>> | null>(null)
  const [busy, setBusy] = useState(false)
  const [at, setAt] = useState<Date | null>(null)
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set())

  const run = useCallback(async () => {
    setBusy(true)
    try {
      const next = await runCheck(parent ?? {})
      setReport(next)
      // pages with something to fix start open
      setOpenKeys(new Set(next.pages.filter((p) => p.checks.some((x) => x.verdict === 'bad')).map((p) => p.key)))
      setAt(new Date())
    } finally {
      setBusy(false)
    }
  }, [parent])

  const tally = (checks: Check[]) => ({
    bad: checks.filter((x) => x.verdict === 'bad').length,
    warn: checks.filter((x) => x.verdict === 'warn').length,
  })

  return (
    <div className="adm-field seo-check">
      <div className="seo-check-head">
        <span className="adm-label">{label}</span>
        <button type="button" className="adm-btn" onClick={run} disabled={busy}>
          {busy ? 'Checking…' : report ? 'Check again' : 'Check the live pages'}
        </button>
      </div>
      <span className="adm-hint">
        Loads every page from this server and reads what it really sends: title, description, canonical and share tags,
        favicon, robots.txt and sitemap.
        {dirty && ' You have unsaved changes; save first, or the check reads the old values.'}
      </span>

      {report && (
        <div className="seo-report">
          <div className="seo-row seo-row--site">
            <span className="seo-row-name">Whole site</span>
            <ul className="seo-checks">
              {report.site.map((x) => (
                <li key={x.label} data-verdict={x.verdict}>
                  <span className="seo-mark">{MARK[x.verdict]}</span>
                  <span className="seo-check-label">{x.label}</span>
                  <span className="seo-detail">{x.detail}</span>
                </li>
              ))}
            </ul>
          </div>
          {report.pages.map((page) => {
            const t = tally(page.checks)
            const isOpen = openKeys.has(page.key)
            return (
              <div className="seo-row" key={page.key}>
                <button type="button" className="seo-row-toggle" aria-expanded={isOpen}
                  onClick={() =>
                    setOpenKeys((prev) => {
                      const next = new Set(prev)
                      if (next.has(page.key)) next.delete(page.key)
                      else next.add(page.key)
                      return next
                    })
                  }
                >
                  <span className="seo-row-name">{page.label}</span>
                  <span className="seo-row-path">{page.path}</span>
                  <span className="seo-row-sum" data-verdict={t.bad ? 'bad' : t.warn ? 'warn' : 'ok'}>
                    {t.bad ? `${t.bad} to fix` : t.warn ? `${t.warn} to look at` : 'all good'}
                  </span>
                </button>
                {isOpen && (
                  <ul className="seo-checks">
                    {page.checks.map((x) => (
                      <li key={x.label} data-verdict={x.verdict}>
                        <span className="seo-mark">{MARK[x.verdict]}</span>
                        <span className="seo-check-label">{x.label}</span>
                        <span className="seo-detail">{x.detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
          {at && (
            <span className="adm-hint">
              Checked at {at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}. Click a
              page to see every check.
            </span>
          )}
        </div>
      )}
    </div>
  )
}
