import { promises as fs } from 'node:fs'
import path from 'node:path'

/* The admin board edits data/content.json on disk. It only exists on the
   dev server (`npm run dev`), and even there only answers requests that
   arrive at localhost from a page on the same origin, so another device on
   the network, or another website open in your browser, can't use it.
   A production build serves 404s for all of it. */

export const CONTENT_PATH = path.join(process.cwd(), 'data', 'content.json')
export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

export const adminEnabled = process.env.NODE_ENV === 'development'

function hostname(hostHeader: string | null) {
  if (!hostHeader) return null
  try {
    return new URL(`http://${hostHeader}`).hostname
  } catch {
    return null
  }
}

/** True when a Host header names this machine (not another device on the network). */
export function isLocalHost(hostHeader: string | null) {
  const name = hostname(hostHeader)
  return Boolean(name && LOCAL_HOSTS.has(name))
}

/** True only for a dev-server request made from this machine, by this site. */
export function adminRequestAllowed(req: Request) {
  if (!adminEnabled) return false

  const host = req.headers.get('host')
  const name = hostname(host)
  if (!name || !LOCAL_HOSTS.has(name)) return false

  // Browsers send Origin on writes; it must be this very server.
  const origin = req.headers.get('origin')
  if (origin && origin !== `http://${host}`) return false

  return true
}

export function notFound() {
  return new Response('Not found', { status: 404 })
}

export async function readContent() {
  const [raw, stat] = await Promise.all([fs.readFile(CONTENT_PATH, 'utf8'), fs.stat(CONTENT_PATH)])
  return { content: JSON.parse(raw) as Record<string, unknown>, version: String(stat.mtimeMs) }
}

/* Shape check before anything is written: the site imports this file at
   build time, so a malformed save would break every page. */
const ARRAY_KEYS = ['whatsNew', 'experiences', 'sideQuests', 'growthPlaybooks', 'contact'] as const
const OBJECT_KEYS = ['profile', 'about', 'sections', 'writing'] as const

export function validateContent(value: unknown): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Content must be an object.'
  const c = value as Record<string, unknown>
  for (const key of ARRAY_KEYS) if (!Array.isArray(c[key])) return `"${key}" must be a list.`
  for (const key of OBJECT_KEYS)
    if (!c[key] || typeof c[key] !== 'object' || Array.isArray(c[key])) return `"${key}" is missing.`

  const writing = c.writing as Record<string, unknown>
  if (!Array.isArray(writing.professional) || !Array.isArray(writing.personal))
    return 'Writing needs both a professional and a personal list.'

  for (const item of c.whatsNew as Record<string, unknown>[]) {
    if (typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date))
      return `What's New: "${item.title || 'untitled'}" needs a date (YYYY-MM-DD).`
    if (typeof item.title !== 'string' || !item.title.trim()) return "What's New: every row needs a title."
  }
  for (const group of writing.professional as Record<string, unknown>[])
    if (!Number.isInteger(group.year)) return 'Writing: every year group needs a year.'

  const seo = c.seo as Record<string, unknown> | undefined
  if (seo) {
    if (typeof seo.siteUrl !== 'string' || !/^https?:\/\/[^/\s]+\.[^/\s]+\/?$/.test(seo.siteUrl.trim()))
      return 'Search & sharing: the site URL must be a full address like https://sidlovescrypto.xyz (no path).'
    const pages = (seo.pages ?? {}) as Record<string, Record<string, unknown>>
    for (const [key, page] of Object.entries(pages))
      if (page.canonical && !/^https?:\/\//.test(String(page.canonical)))
        return `Search & sharing: the canonical URL for "${key}" must start with https://.`
  }

  return null
}

/** Write via a temp file + rename, so a crash mid-write can't leave half a file. */
export async function writeContent(content: unknown) {
  const tmp = `${CONTENT_PATH}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(content, null, 2) + '\n', 'utf8')
  await fs.rename(tmp, CONTENT_PATH)
  const stat = await fs.stat(CONTENT_PATH)
  return String(stat.mtimeMs)
}
