'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS, clean, type Field } from './schema'
import { PortraitEditor } from './PortraitEditor'
import { PolaroidEditor } from './PolaroidEditor'
import { AdminContent, FaviconEditor, SeoCheck, SeoPagesEditor } from './SeoEditors'

type Content = Record<string, unknown>

/** The content as it would be written: optional blanks dropped, etc. */
function cleanAll(content: Content): Content {
  const next: Content = { ...content }
  for (const section of SECTIONS) next[section.key] = clean(section.field, content[section.key])
  return next
}
type Item = Record<string, unknown>
type Status =
  | { kind: 'loading' }
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'saved'; at: Date }
  | { kind: 'publishing' }
  | { kind: 'published'; at: Date; commit: string; deploymentsUrl: string }
  | { kind: 'error'; message: string; retry?: string[] }

/* ============================================================
   The board: sidebar of sections, one editor at a time, one Save
   for everything. Edits stay in memory until Save writes
   data/content.json; the dev server then hot-reloads the site, and the
   save is published: committed and pushed, so Vercel deploys it live
   (lib/publish.ts).
   ============================================================ */

export function AdminApp() {
  const [content, setContent] = useState<Content | null>(null)
  const [saved, setSaved] = useState<string>('') // JSON of the last saved state
  const [version, setVersion] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [active, setActive] = useState(SECTIONS[0].key)

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' })
    const res = await fetch('/api/admin/content', { cache: 'no-store' })
    if (!res.ok) {
      setStatus({ kind: 'error', message: 'Could not load content. Is this the dev server on localhost?' })
      return
    }
    const data = await res.json()
    setContent(data.content)
    setSaved(JSON.stringify(cleanAll(data.content)))
    setVersion(data.version)
    setStatus({ kind: 'idle' })
  }, [])

  useEffect(() => {
    load()
    const fromHash = window.location.hash.slice(1)
    if (SECTIONS.some((s) => s.key === fromHash)) setActive(fromHash)
  }, [load])

  // Compare what *would* be written, so typing into an optional field and
  // clearing it again doesn't count as a change.
  const cleaned = useMemo(() => (content ? cleanAll(content) : null), [content])
  const dirty = cleaned !== null && JSON.stringify(cleaned) !== saved

  // content on this computer that isn't live yet (e.g. edited outside the admin)
  const [pending, setPending] = useState(false)
  const checkPending = useCallback(async () => {
    const res = await fetch('/api/admin/publish', { cache: 'no-store' }).catch(() => null)
    const data = res?.ok ? await res.json().catch(() => null) : null
    setPending(Boolean(data?.pending))
  }, [])
  useEffect(() => {
    checkPending()
  }, [checkPending])

  const publish = useCallback(async (sections: string[]) => {
    setStatus({ kind: 'publishing' })
    try {
      const pub = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sections }),
      })
      const result = await pub.json().catch(() => ({}))
      if (pub.ok && result.ok) {
        setPending(false)
        setStatus({ kind: 'published', at: new Date(), commit: result.commit, deploymentsUrl: result.deploymentsUrl })
      } else {
        setStatus({ kind: 'error', message: result.error ?? `Saved, but publishing failed (${pub.status}).`, retry: sections })
      }
    } catch {
      setStatus({ kind: 'error', message: 'Saved, but could not reach the dev server to publish.', retry: sections })
    }
  }, [])

  const save = useCallback(async () => {
    if (!cleaned || !dirty) return
    setStatus({ kind: 'saving' })
    let next = cleaned
    let base = version

    const put = () =>
      fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: next, version: base }),
      })

    let res: Response
    try {
      res = await put()
      // The file changed since this page loaded (an edit in another tab, or
      // a change made directly to content.json). Rather than make you reload
      // and lose your edits: take the latest file, put back the sections
      // you changed here, and save that.
      if (res.status === 409) {
        const latest = await fetch('/api/admin/content', { cache: 'no-store' })
        if (latest.ok) {
          const fresh = await latest.json()
          const before = JSON.parse(saved) as Content
          const merged: Content = { ...fresh.content }
          for (const s of SECTIONS)
            if (JSON.stringify(cleaned[s.key]) !== JSON.stringify(before[s.key])) merged[s.key] = cleaned[s.key]
          next = cleanAll(merged)
          base = fresh.version
          res = await put()
          if (res.ok) setContent(next) // show what came in from the newer file
        }
      }
    } catch {
      setStatus({ kind: 'error', message: 'Could not reach the dev server. Is `next dev` running on this port?' })
      return
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setStatus({ kind: 'error', message: data.error ?? `Save failed (${res.status}).` })
      return
    }
    // keep the in-memory copy (and which rows are open); just mark it saved
    const before = JSON.parse(saved || '{}') as Content
    const changed = SECTIONS.filter((s) => JSON.stringify(next[s.key]) !== JSON.stringify(before[s.key])).map((s) => s.label)
    setSaved(JSON.stringify(next))
    setVersion(data.version)

    // then publish it: commit + push, and Vercel deploys
    await publish(changed)
  }, [cleaned, dirty, version, saved, publish])

  // ⌘S / Ctrl+S saves; leaving with unsaved edits asks first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [save, dirty])

  const section = SECTIONS.find((s) => s.key === active) ?? SECTIONS[0]

  const pick = (key: string) => {
    setActive(key)
    history.replaceState(null, '', `#${key}`)
    window.scrollTo({ top: 0 })
  }

  const discard = () => {
    if (confirm('Throw away every unsaved change?')) setContent(JSON.parse(saved))
  }

  return (
    <div className="adm">
      <header className="adm-bar">
        <div className="adm-brand">
          <a href="/">Sidharth Kumthekar</a>
          <span className="adm-badge">admin · localhost</span>
        </div>
        <div className="adm-actions">
          {pending && !dirty && (status.kind === 'idle' || status.kind === 'saved') ? <PendingText /> : <StatusText status={status} dirty={dirty} />}
          {dirty && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={discard}>
              Discard
            </button>
          )}
          {pending && !dirty && status.kind !== 'publishing' && !(status.kind === 'error' && status.retry) && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={() => publish([])} title="Content on this computer that isn't on the live site yet">
              Publish
            </button>
          )}
          {status.kind === 'error' && status.retry && !dirty && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={() => publish(status.retry ?? [])}>
              Retry publish
            </button>
          )}
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            onClick={save}
            disabled={!dirty || status.kind === 'saving' || status.kind === 'publishing'}
          >
            {status.kind === 'saving' ? 'Saving…' : 'Save'}
            <kbd>⌘S</kbd>
          </button>
        </div>
      </header>

      <div className="adm-layout">
        <nav className="adm-nav" aria-label="Sections">
          {SECTIONS.map((s) => {
            const value = content?.[s.key]
            return (
              <button
                key={s.key}
                type="button"
                className="adm-navitem"
                data-active={s.key === section.key}
                onClick={() => pick(s.key)}
              >
                <span>{s.label}</span>
                {Array.isArray(value) && <span className="adm-count">{value.length}</span>}
              </button>
            )
          })}
        </nav>

        <main className="adm-main">
          <div className="adm-head">
            <h1>{section.label}</h1>
            <a href={section.view} target="_blank" rel="noreferrer" className="adm-view">
              view on site ↗
            </a>
          </div>
          {section.intro && <p className="adm-intro">{section.intro}</p>}

          {content ? (
            <AdminContent.Provider value={{ content, dirty }}>
              <FieldEditor
                key={section.key}
                field={section.field}
                value={content[section.key]}
                onChange={(v) => setContent({ ...content, [section.key]: v })}
                root
              />
            </AdminContent.Provider>
          ) : status.kind === 'error' ? null : (
            <p className="adm-intro">Loading…</p>
          )}
        </main>
      </div>
    </div>
  )
}

function StatusText({ status, dirty }: { status: Status; dirty: boolean }) {
  if (status.kind === 'error') return <span className="adm-status adm-status--error">{status.message}</span>
  if (dirty) return <span className="adm-status adm-status--dirty">Unsaved changes</span>
  if (status.kind === 'saved')
    return (
      <span className="adm-status">
        Saved {status.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} — the site has updated
      </span>
    )
  if (status.kind === 'publishing') return <span className="adm-status">Saved · publishing…</span>
  if (status.kind === 'published')
    return (
      <span className="adm-status">
        Published {status.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · live in about a minute ·{' '}
        <a href={status.deploymentsUrl} target="_blank" rel="noreferrer">
          Vercel ↗
        </a>
      </span>
    )
  return <span className="adm-status">All saved</span>
}

function PendingText() {
  return <span className="adm-status adm-status--dirty">Not live yet</span>
}

/* ---------- Field editors ---------- */

function FieldEditor({
  field,
  value,
  onChange,
  root = false,
  parent,
}: {
  field: Field
  value: unknown
  onChange: (v: unknown) => void
  root?: boolean
  /** the group this field sits in, for fields that read a sibling */
  parent?: Item
}) {
  switch (field.kind) {
    case 'group': {
      const obj = (value ?? {}) as Item
      const body = field.fields.map((f, i) => (
        <FieldEditor
          key={`${i}:${f.key}`}
          field={f}
          value={obj[f.key]}
          parent={obj}
          onChange={(v) => onChange({ ...obj, [f.key]: v })}
        />
      ))
      if (root) return <div className="adm-fields">{body}</div>
      return (
        <fieldset className="adm-group">
          <legend>{field.label}</legend>
          {field.hint && <p className="adm-hint">{field.hint}</p>}
          <div className="adm-fields">{body}</div>
        </fieldset>
      )
    }
    case 'list':
      return <ListEditor field={field} value={value} onChange={onChange} root={root} />
    case 'paragraphs':
      return <ParagraphsEditor field={field} value={value} onChange={onChange} />
    case 'portrait':
      return (
        <PortraitEditor
          label={field.label}
          value={value}
          onChange={onChange}
          photo={String(parent?.[field.photoKey] ?? '')}
          parent={parent ?? {}}
        />
      )
    case 'favicon':
      return <FaviconEditor label={field.label} value={value} onChange={onChange} />
    case 'seopages':
      return (
        <SeoPagesEditor
          label={field.label}
          hint={field.hint}
          scope={field.scope}
          value={value}
          onChange={onChange}
          parent={parent}
        />
      )
    case 'polaroid':
      return <PolaroidEditor label={field.label} hint={field.hint} value={value} onChange={onChange} parent={parent ?? {}} />
    case 'seocheck':
      return <SeoCheck label={field.label} parent={parent} />
    case 'image':
      return <ImageField field={field} value={value} onChange={onChange} />
    case 'textarea':
      return (
        <label className="adm-field">
          <span className="adm-label">{field.label}</span>
          <AutoTextarea
            value={typeof value === 'string' ? value : ''}
            rows={field.rows ?? 3}
            placeholder={field.placeholder}
            onChange={onChange}
          />
          {field.hint && <span className="adm-hint">{field.hint}</span>}
        </label>
      )
    default:
      return (
        <label className="adm-field">
          <span className="adm-label">
            {field.label}
            {field.optional && <em> optional</em>}
          </span>
          <input
            className="adm-input"
            type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'}
            inputMode={field.kind === 'url' ? 'url' : undefined}
            spellCheck={field.kind === 'text'}
            value={value === null || value === undefined ? '' : String(value)}
            placeholder={field.placeholder}
            onChange={(e) =>
              onChange(field.kind === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)
            }
          />
          {field.hint && <span className="adm-hint">{field.hint}</span>}
        </label>
      )
  }
}

function AutoTextarea({
  value,
  rows,
  placeholder,
  onChange,
}: {
  value: string
  rows: number
  placeholder?: string
  onChange: (v: string) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [value])
  return (
    <textarea
      ref={ref}
      className="adm-input adm-textarea"
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function ItemControls({
  index,
  count,
  onMove,
  onRemove,
  noun,
}: {
  index: number
  count: number
  onMove: (to: number) => void
  onRemove: () => void
  noun: string
}) {
  return (
    <div className="adm-itemctl">
      <button type="button" title="Move up" disabled={index === 0} onClick={() => onMove(index - 1)}>
        ↑
      </button>
      <button type="button" title="Move down" disabled={index === count - 1} onClick={() => onMove(index + 1)}>
        ↓
      </button>
      <button
        type="button"
        title={`Remove ${noun}`}
        className="adm-remove"
        onClick={() => {
          if (confirm(`Remove this ${noun}?`)) onRemove()
        }}
      >
        Remove
      </button>
    </div>
  )
}

function ListEditor({
  field,
  value,
  onChange,
  root,
}: {
  field: Extract<Field, { kind: 'list' }>
  value: unknown
  onChange: (v: unknown) => void
  root: boolean
}) {
  const items = (Array.isArray(value) ? value : []) as Item[]
  // open state is keyed by object identity so it survives reordering
  const [open, setOpen] = useState<WeakSet<Item>>(() => new WeakSet())
  const [, force] = useState(0)
  const [query, setQuery] = useState('')

  const toggle = (item: Item) => {
    if (open.has(item)) open.delete(item)
    else open.add(item)
    setOpen(open)
    force((n) => n + 1)
  }

  const replace = (i: number, next: Item) => {
    const wasOpen = open.has(items[i])
    const copy = [...items]
    copy[i] = next
    if (wasOpen) open.add(next)
    onChange(copy)
  }

  const add = () => {
    const item = field.create(items)
    open.add(item)
    onChange(field.addAt === 'start' ? [item, ...items] : [...items, item])
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !q || JSON.stringify(item).toLowerCase().includes(q))
  }, [items, query])

  const addButton = (
    <button type="button" className="adm-add" onClick={add}>
      + Add {field.itemLabel}
    </button>
  )

  return (
    <div className={root ? 'adm-list adm-list--root' : 'adm-list'}>
      {!root && (
        <div className="adm-listhead">
          <span className="adm-label">
            {field.label} <span className="adm-count">{items.length}</span>
          </span>
          {field.hint && <span className="adm-hint">{field.hint}</span>}
        </div>
      )}

      {root && (
        <div className="adm-toolbar">
          {items.length > 6 && (
            <input
              className="adm-input adm-search"
              placeholder={`Filter ${items.length} ${field.itemLabel}s…`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}
          {addButton}
        </div>
      )}
      {!root && field.addAt === 'start' && addButton}

      {visible.map(({ item, index }) => {
        const isOpen = open.has(item)
        const title = field.summary(item) || `Untitled ${field.itemLabel}`
        const meta = field.meta?.(item)
        return (
          <div className="adm-item" key={index} data-open={isOpen}>
            <div className="adm-itemhead">
              <button type="button" className="adm-itemtoggle" onClick={() => toggle(item)} aria-expanded={isOpen}>
                <span className="adm-caret" aria-hidden="true">
                  ›
                </span>
                <span className="adm-itemtitle">{title}</span>
                {meta && <span className="adm-itemmeta">{meta}</span>}
              </button>
              <ItemControls
                index={index}
                count={items.length}
                noun={field.itemLabel}
                onMove={(to) => onChange(move(items, index, to))}
                onRemove={() => onChange(items.filter((_, i) => i !== index))}
              />
            </div>
            {isOpen && (
              <div className="adm-itembody">
                {field.fields.map((f) => (
                  <FieldEditor
                    key={f.key}
                    field={f}
                    value={item[f.key]}
                    parent={item}
                    onChange={(v) => replace(index, { ...item, [f.key]: v })}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}

      {items.length === 0 && <p className="adm-empty">No {field.itemLabel}s yet.</p>}
      {(!root ? field.addAt !== 'start' : items.length > 4) && addButton}
    </div>
  )
}

function ParagraphsEditor({
  field,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: 'paragraphs' }>
  value: unknown
  onChange: (v: unknown) => void
}) {
  const items = (Array.isArray(value) ? value : []) as string[]
  return (
    <div className="adm-list">
      <div className="adm-listhead">
        <span className="adm-label">{field.label}</span>
        {field.hint && <span className="adm-hint">{field.hint}</span>}
      </div>
      {items.map((text, i) => (
        <div className="adm-para" key={i}>
          <AutoTextarea
            value={text}
            rows={3}
            onChange={(v) => onChange(items.map((p, j) => (j === i ? v : p)))}
          />
          <ItemControls
            index={i}
            count={items.length}
            noun={field.itemLabel}
            onMove={(to) => onChange(move(items, i, to))}
            onRemove={() => onChange(items.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <button type="button" className="adm-add" onClick={() => onChange([...items, ''])}>
        + Add {field.itemLabel}
      </button>
    </div>
  )
}

function ImageField({
  field,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: 'image' }>
  value: unknown
  onChange: (v: unknown) => void
}) {
  const path = typeof value === 'string' ? value : ''
  const src = path && !path.startsWith('/') && !path.startsWith('http') ? `/${path}` : path
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const upload = async (file: File) => {
    setBusy(true)
    setError('')
    const body = new FormData()
    body.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) setError(data.error ?? 'Upload failed.')
    else onChange(data.path)
  }

  return (
    <div className="adm-field">
      <span className="adm-label">{field.label}</span>
      <div className="adm-image">
        <div className="adm-thumb">{src ? <img src={src} alt="" /> : <span>none</span>}</div>
        <div className="adm-imagectl">
          <input
            className="adm-input"
            value={path}
            placeholder="/my-image.png — or upload one"
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="adm-imagebtns">
            <button type="button" className="adm-btn" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? 'Uploading…' : 'Upload image'}
            </button>
            {path && (
              <button type="button" className="adm-btn adm-btn--quiet" onClick={() => onChange(null)}>
                Clear
              </button>
            )}
          </div>
          {error && <span className="adm-hint adm-hint--error">{error}</span>}
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) upload(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>
    </div>
  )
}
