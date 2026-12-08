/* The pages that carry their own title, description and address in search
   results. Their paths are fixed by the app's routes. */
export const SEO_PAGES = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'experience', label: 'Experience', path: '/experience' },
  { key: 'writing', label: 'Writing', path: '/writing' },
  { key: 'sideQuests', label: 'Side Quests', path: '/side-quests' },
  { key: 'growthPlaybooks', label: 'Growth Playbooks', path: '/growth-playbooks' },
  { key: 'contact', label: 'Contact', path: '/contact' },
] as const

export type SeoPageKey = (typeof SEO_PAGES)[number]['key']

/** Search engines cut titles and descriptions past roughly these lengths. */
export const TITLE_MAX = 60
export const DESCRIPTION_MIN = 70
export const DESCRIPTION_MAX = 160

export const trimSiteUrl = (url: string) => url.trim().replace(/\/+$/, '')
export const pageUrl = (siteUrl: string, path: string) => (path === '/' ? trimSiteUrl(siteUrl) : `${trimSiteUrl(siteUrl)}${path}`)
