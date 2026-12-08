/* The index is addressed by URL, not by client state, so the header nav,
   the tab row, in-text links and deep links all go through the same helper:
   every section of the site is `/?tab=<key>`.

   `about` keeps that URL shape but is not a tab: the intro at the top *is*
   the about, so `/?tab=about` opens the rest of it in place (see AboutMore).
   The default tab lives at the bare `/` so there is one canonical home URL. */

export const DEFAULT_TAB = 'experience'

export const TAB_KEYS = [
  'experience',
  'whats-new',
  'writing',
  'side-quests',
  'growth-playbooks',
  'contact',
] as const

export type TabKey = (typeof TAB_KEYS)[number]

/** Everything the header links to: the about plus every tab. */
export const NAV_KEYS = ['about', ...TAB_KEYS] as const
export type NavKey = (typeof NAV_KEYS)[number]

/* Header labels, in order. Short on purpose: the row has to fit a phone. */
export const NAV_LABELS: Record<NavKey, string> = {
  about: 'about',
  experience: 'work',
  'whats-new': 'new',
  writing: 'writing',
  'side-quests': 'quests',
  'growth-playbooks': 'playbooks',
  contact: 'contact',
}

/* Old keys that still arrive from shared links. */
const ALIASES: Record<string, NavKey> = {
  'growth-jams': 'growth-playbooks',
  jams: 'growth-playbooks',
  new: 'whats-new',
  work: 'experience',
}

/* `jump` adds a fragment so a link from the header or from inside the text
   lands on the thing it names (the tab row, or the opened about) rather
   than at the top of the page. The tab row's own links don't jump. */
export function tabHref(key: NavKey, { jump = false }: { jump?: boolean } = {}) {
  const base = key === DEFAULT_TAB ? '/' : `/?tab=${key}`
  if (!jump) return base
  return `${base}#${key === 'about' ? 'about' : 'tabs'}`
}

/** Internal section links written in content.json ("/?tab=writing") jump too. */
export function withJump(url: string) {
  if (!url.startsWith('/?tab=') || url.includes('#')) return url
  return url === '/?tab=about' ? `${url}#about` : `${url}#tabs`
}

/** What the URL asks for: which tab is open, and whether the about is. */
export function resolveNav(requested?: string | string[]): { tab: TabKey; nav: NavKey; aboutOpen: boolean } {
  const raw = Array.isArray(requested) ? requested[0] : requested
  const key: NavKey | undefined = !raw
    ? undefined
    : (NAV_KEYS as readonly string[]).includes(raw)
      ? (raw as NavKey)
      : ALIASES[raw]
  if (key === 'about') return { tab: DEFAULT_TAB, nav: 'about', aboutOpen: true }
  const tab = (key ?? DEFAULT_TAB) as TabKey
  return { tab, nav: tab, aboutOpen: false }
}
