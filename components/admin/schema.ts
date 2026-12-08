/* What the admin board can edit, and how. Each section of the board maps to
   one key of data/content.json; the editor is generated from these field
   descriptions, so a new field here shows up in the board with no UI work. */

import { autoPolaroid, normalizePolaroid } from '@/components/site/polaroid'
import { normalizeStyle } from '@/components/site/Portrait'
import { normalizeFavicon } from '@/components/site/favicon'

type Base = { key: string; label: string; hint?: string }

export type Field =
  | (Base & { kind: 'text' | 'url' | 'date' | 'number'; placeholder?: string; optional?: boolean })
  | (Base & { kind: 'textarea'; rows?: number; placeholder?: string })
  | (Base & { kind: 'image'; optional?: boolean })
  /** crop / shape / size of the image stored at `photoKey` in the same group */
  | (Base & { kind: 'portrait'; photoKey: string })
  | (Base & { kind: 'paragraphs'; itemLabel: string })
  /** favicon framing, cut from profile.photo */
  | (Base & { kind: 'favicon' })
  | (Base & { kind: 'polaroid' })
  /** title / description / canonical for every page (seo.pages) */
  | (Base & { kind: 'seopages'; scope?: 'all' | 'home' | 'others' })
  /** reads the live pages' <head>; stores nothing */
  | (Base & { kind: 'seocheck' })
  | (Base & { kind: 'group'; fields: Field[] })
  | (Base & {
      kind: 'list'
      fields: Field[]
      itemLabel: string
      summary: (item: Record<string, unknown>) => string
      meta?: (item: Record<string, unknown>) => string
      create: (items: Record<string, unknown>[]) => Record<string, unknown>
      addAt?: 'start' | 'end'
    })

export type Section = {
  key: string
  label: string
  /** where this section shows on the site, for the "view" link */
  view: string
  intro?: string
  field: Field
}

const RICH = 'Links: [text](https://…) or [text](/?tab=writing)'

const today = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Next numeric id as a string, matching the existing "1", "2", … ids. */
const nextId = (items: Record<string, unknown>[]) =>
  String(items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1)

const s = (v: unknown) => (typeof v === 'string' ? v : '')

const cardFields: Field[] = [
  { kind: 'text', key: 'title', label: 'Title' },
  { kind: 'textarea', key: 'description', label: 'Description', rows: 3 },
  { kind: 'image', key: 'image', label: 'Image' },
  { kind: 'text', key: 'ctaText', label: 'Button text', placeholder: 'Read the playbook' },
  { kind: 'url', key: 'ctaLink', label: 'Button link' },
]

const blogFields: Field[] = [
  { kind: 'text', key: 'title', label: 'Title' },
  { kind: 'url', key: 'url', label: 'Link' },
  { kind: 'text', key: 'label', label: 'Kind', placeholder: 'Explainer, Case Study & Research…' },
]

export const SECTIONS: Section[] = [
  {
    key: 'whatsNew',
    label: "What's New",
    view: '/?tab=whats-new',
    intro: 'Each row is a date, a title and (if it has a link) an arrow. The site sorts them newest first.',
    field: {
      kind: 'list',
      key: 'whatsNew',
      label: "What's New",
      itemLabel: 'row',
      addAt: 'start',
      summary: (i) => s(i.title),
      meta: (i) => s(i.date),
      create: () => ({ id: `wn-${Date.now().toString(36)}`, date: today(), title: '', url: '' }),
      fields: [
        { kind: 'date', key: 'date', label: 'Date' },
        { kind: 'text', key: 'title', label: 'Title' },
        {
          kind: 'url',
          key: 'url',
          label: 'Link',
          optional: true,
          hint: 'Optional. A full URL, or a page on this site like /?tab=writing. Leave empty for a row with no arrow.',
        },
        {
          kind: 'image',
          key: 'image',
          label: 'Polaroid photo',
          optional: true,
          hint: 'Optional. Pinned as a tilted polaroid in the white page margins beside the list (screens 1100px and wider). Cropped to a square around the upper middle, so faces work best.',
        },
        {
          kind: 'polaroid',
          key: 'polaroid',
          label: 'Polaroid placement',
          hint: 'Size is a share of the empty margin, so the photo grows and shrinks with the screen. Left alone, photos alternate sides and scatter on their own.',
        },
      ],
    },
  },
  {
    key: 'profile',
    label: 'Intro',
    view: '/',
    intro: 'The photo, the opening line and the paragraphs at the top of the home page. Crop, shape and size the photo under Photo framing; the text wraps around whatever shape you pick.',
    field: {
      kind: 'group',
      key: 'profile',
      label: 'Intro',
      fields: [
        { kind: 'text', key: 'name', label: 'Name', hint: 'Used for the photo’s alt text and search results; not shown on the page.' },
        { kind: 'image', key: 'photo', label: 'Photo' },
        { kind: 'portrait', key: 'photoStyle', label: 'Photo framing', photoKey: 'photo' },
        { kind: 'text', key: 'greeting', label: 'Greeting', placeholder: "Hello, I'm Sidharth." },
        { kind: 'text', key: 'lead', label: 'Rest of the opening line' },
        { kind: 'paragraphs', key: 'intro', label: 'Paragraphs', itemLabel: 'paragraph', hint: RICH },
      ],
    },
  },
  {
    key: 'about',
    label: 'About',
    view: '/?tab=about#about',
    intro: 'The paragraphs open under the intro when someone clicks “More about me” (or “about” in the top bar). Keep them to what the intro doesn’t already say.',
    field: {
      kind: 'group',
      key: 'about',
      label: 'About',
      fields: [
        { kind: 'text', key: 'title', label: 'Page title' },
        { kind: 'text', key: 'meta', label: 'Under the title' },
        { kind: 'text', key: 'lead', label: 'Lead line' },
        { kind: 'paragraphs', key: 'paragraphs', label: 'Paragraphs', itemLabel: 'paragraph', hint: RICH },
        {
          kind: 'group',
          key: 'socials',
          label: 'Socials',
          hint: 'Only used by the old 3D universe. The icons under your photo come from the Contact section.',
          fields: [
            { kind: 'url', key: 'twitter', label: 'X' },
            { kind: 'url', key: 'telegram', label: 'Telegram' },
            { kind: 'url', key: 'linkedin', label: 'LinkedIn' },
          ],
        },
      ],
    },
  },
  {
    key: 'experiences',
    label: 'Experience',
    view: '/?tab=experience',
    intro: 'Shown in this order. Achievements appear on the /experience page.',
    field: {
      kind: 'list',
      key: 'experiences',
      label: 'Experience',
      itemLabel: 'role',
      addAt: 'start',
      summary: (i) => [s(i.company), s(i.role)].filter(Boolean).join(' — '),
      meta: (i) => s(i.duration),
      create: () => ({ company: '', companyUrl: '', role: '', duration: '', location: '', achievements: [], tech: '' }),
      fields: [
        { kind: 'text', key: 'company', label: 'Company' },
        { kind: 'url', key: 'companyUrl', label: 'Company link', optional: true },
        { kind: 'text', key: 'role', label: 'Role' },
        {
          kind: 'text',
          key: 'duration',
          label: 'Duration',
          placeholder: 'Feb. 2024 – Present',
          hint: 'The years shown on the home page are read from this.',
        },
        { kind: 'text', key: 'location', label: 'Location', placeholder: 'Dubai (Remote)' },
        {
          kind: 'list',
          key: 'earlierRoles',
          label: 'Earlier roles here (promotions)',
          hint: 'Leave empty unless you were promoted. Newest first. The role above is your current one; its start date is read from the end of the newest earlier role.',
          itemLabel: 'earlier role',
          summary: (i) => s(i.role),
          meta: (i) => s(i.duration),
          create: () => ({ role: '', duration: '' }),
          fields: [
            { kind: 'text', key: 'role', label: 'Role' },
            { kind: 'text', key: 'duration', label: 'Duration', placeholder: 'Feb. 2024 – Aug. 2025' },
          ],
        },
        {
          kind: 'list',
          key: 'achievements',
          label: 'Achievements',
          itemLabel: 'achievement',
          summary: (i) => s(i.text),
          create: () => ({ text: '', links: [] }),
          fields: [
            { kind: 'textarea', key: 'text', label: 'Text', rows: 3 },
            {
              kind: 'list',
              key: 'links',
              label: 'Linked phrases',
              hint: 'Each phrase must appear word-for-word in the text above; it becomes a link.',
              itemLabel: 'link',
              summary: (i) => s(i.text),
              create: () => ({ text: '', url: '' }),
              fields: [
                { kind: 'text', key: 'text', label: 'Phrase' },
                { kind: 'url', key: 'url', label: 'Link' },
              ],
            },
          ],
        },
        { kind: 'text', key: 'tech', label: 'Tools / stack', optional: true },
      ],
    },
  },
  {
    key: 'writing',
    label: 'Writing',
    view: '/?tab=writing',
    intro: 'Articles are grouped by year; the site lists the newest year first.',
    field: {
      kind: 'group',
      key: 'writing',
      label: 'Writing',
      fields: [
        {
          kind: 'list',
          key: 'professional',
          label: 'By year',
          itemLabel: 'year',
          addAt: 'start',
          summary: (i) => String(i.year ?? ''),
          meta: (i) => `${Array.isArray(i.blogs) ? i.blogs.length : 0} articles`,
          create: () => ({ year: new Date().getFullYear(), blogs: [] }),
          fields: [
            { kind: 'number', key: 'year', label: 'Year' },
            {
              kind: 'list',
              key: 'blogs',
              label: 'Articles',
              itemLabel: 'article',
              addAt: 'start',
              summary: (i) => s(i.title),
              meta: (i) => s(i.label),
              create: () => ({ title: '', url: '', label: '' }),
              fields: blogFields,
            },
          ],
        },
        {
          kind: 'list',
          key: 'personal',
          label: 'Personal',
          itemLabel: 'article',
          summary: (i) => s(i.title),
          meta: (i) => s(i.label),
          create: () => ({ title: '', url: '', label: '' }),
          fields: blogFields,
        },
      ],
    },
  },
  {
    key: 'sideQuests',
    label: 'Side Quests',
    view: '/?tab=side-quests',
    intro: 'The site shows these in reverse: the last one here is the first card on the site.',
    field: {
      kind: 'list',
      key: 'sideQuests',
      label: 'Side Quests',
      itemLabel: 'quest',
      addAt: 'end',
      summary: (i) => s(i.title),
      create: (items) => ({ id: nextId(items), title: '', description: '', image: null, ctaText: '', ctaLink: '' }),
      fields: cardFields,
    },
  },
  {
    key: 'growthPlaybooks',
    label: 'Growth Playbooks',
    view: '/?tab=growth-playbooks',
    intro: 'Shown in this order.',
    field: {
      kind: 'list',
      key: 'growthPlaybooks',
      label: 'Growth Playbooks',
      itemLabel: 'playbook',
      addAt: 'start',
      summary: (i) => s(i.title),
      create: (items) => ({ id: nextId(items), title: '', description: '', image: null, ctaText: '', ctaLink: '' }),
      fields: cardFields,
    },
  },
  {
    key: 'contact',
    label: 'Contact',
    view: '/?tab=contact',
    field: {
      kind: 'list',
      key: 'contact',
      label: 'Contact',
      itemLabel: 'channel',
      summary: (i) => s(i.label),
      meta: (i) => s(i.value),
      create: () => ({ label: '', value: '', url: '' }),
      fields: [
        { kind: 'text', key: 'label', label: 'Label', placeholder: 'Email' },
        { kind: 'text', key: 'value', label: 'Shown as', placeholder: '@sidisgame' },
        { kind: 'url', key: 'url', label: 'Link', placeholder: 'https://… or mailto:…' },
      ],
    },
  },
  {
    key: 'seo',
    label: 'Search & sharing',
    view: '/',
    intro:
      'How the site shows up in Google, in browser tabs and when a link is shared. Save, then run the check at the bottom: it reads what every page really sends.',
    field: {
      kind: 'group',
      key: 'seo',
      label: 'Search & sharing',
      fields: [
        { kind: 'seocheck', key: 'check', label: 'Check' },
        {
          kind: 'seopages',
          key: 'pages',
          scope: 'home',
          label: 'Home page: sidlovescrypto.xyz',
          hint: 'What Google shows for your main address, and the card people see when they share it. Every /?tab=… link uses this too.',
        },
        {
          kind: 'text',
          key: 'siteUrl',
          label: 'Site URL',
          placeholder: 'https://sidlovescrypto.xyz',
          hint: 'The live address, with https:// and no path. Every canonical link, share link and the sitemap are built from it.',
        },
        { kind: 'text', key: 'siteName', label: 'Site name', hint: 'Shown above your title in Google and on shared link cards.' },
        { kind: 'text', key: 'author', label: 'Author', hint: 'Your name, as search engines should know it.' },
        { kind: 'text', key: 'twitterHandle', label: 'X handle', placeholder: '@sidisgame', optional: true },
        { kind: 'text', key: 'jobTitle', label: 'Job title', optional: true, hint: 'For Google’s profile of you (structured data).' },
        { kind: 'text', key: 'worksFor', label: 'Works at', optional: true },
        {
          kind: 'image',
          key: 'shareImage',
          label: 'Share image',
          hint: 'Optional. Every page already gets its own generated 1200×630 preview card (lib/og.tsx), and that card wins on og:image. An image here is only added as the X card image.',
        },
        { kind: 'favicon', key: 'favicon', label: 'Favicon' },
        { kind: 'seopages', key: 'pages', scope: 'others', label: 'Other pages' },
      ],
    },
  },
  {
    key: 'sections',
    label: 'Page titles',
    view: '/writing',
    intro: 'The heading and one-line intro on each section’s own page (/experience, /writing, …).',
    field: {
      kind: 'group',
      key: 'sections',
      label: 'Page titles',
      fields: (
        [
          ['whatsNew', "What's New"],
          ['experience', 'Experience'],
          ['writing', 'Writing'],
          ['sideQuests', 'Side Quests'],
          ['growthPlaybooks', 'Growth Playbooks'],
          ['contact', 'Contact'],
        ] as const
      ).map(([key, label]) => ({
        kind: 'group' as const,
        key,
        label,
        fields: [
          { kind: 'text' as const, key: 'title', label: 'Title' },
          { kind: 'textarea' as const, key: 'dek', label: 'Intro line', rows: 2 },
        ],
      })),
    },
  },
]

/* Before saving: optional fields left empty are removed rather than stored
   as "", so the site's `if (job.companyUrl)` style checks keep working. */
export function clean(field: Field, value: unknown): unknown {
  if (field.kind === 'group') {
    const obj = { ...(value as Record<string, unknown>) }
    for (const f of field.fields) {
      const v = clean(f, obj[f.key])
      if (v === undefined) delete obj[f.key]
      else obj[f.key] = v
    }
    return obj
  }
  if (field.kind === 'list') {
    const items = (Array.isArray(value) ? value : []) as Record<string, unknown>[]
    const out = items.map((item) => clean({ kind: 'group', key: '', label: '', fields: field.fields }, item))
    // an empty optional sub-list (achievement links, earlier roles) is dropped
    return out.length === 0 && (field.key === 'links' || field.key === 'earlierRoles') ? undefined : out
  }
  if (field.kind === 'portrait') {
    const st = normalizeStyle(value)
    return { ...st, size: Math.round(st.size * 100) / 100, zoom: Math.round(st.zoom * 100) / 100, x: Math.round(st.x * 10) / 10, y: Math.round(st.y * 10) / 10, gap: Math.round(st.gap * 100) / 100, pad: Math.round(st.pad) }
  }
  if (field.kind === 'seocheck') return undefined
  if (field.kind === 'polaroid') {
    if (!value || typeof value !== 'object') return undefined
    const p = normalizePolaroid(value, autoPolaroid('', 0))
    return { size: Math.round(p.size * 100) / 100, side: p.side, across: Math.round(p.across * 100) / 100, shift: p.shift, tilt: p.tilt }
  }
  if (field.kind === 'favicon') {
    const f = normalizeFavicon(value)
    return { ...f, zoom: Math.round(f.zoom * 100) / 100, x: Math.round(f.x * 10) / 10, y: Math.round(f.y * 10) / 10 }
  }
  if (field.kind === 'seopages') {
    const pages = (value && typeof value === 'object' ? value : {}) as Record<string, Record<string, unknown>>
    const out: Record<string, Record<string, string>> = {}
    for (const [key, page] of Object.entries(pages)) {
      const row: Record<string, string> = {}
      for (const [k, v] of Object.entries(page ?? {})) if (typeof v === 'string' && v.trim()) row[k] = v.trim()
      out[key] = row
    }
    return out
  }
  if (field.kind === 'image') {
    if (typeof value === 'string' && value.trim()) return value.trim()
    return field.optional ? undefined : null
  }
  if (field.kind === 'number') return typeof value === 'number' ? value : Number(value) || 0
  if (field.kind === 'paragraphs') return (Array.isArray(value) ? value : []).filter((p) => String(p).trim())
  if (typeof value === 'string') {
    const v = value.trim()
    if (!v && 'optional' in field && field.optional) return undefined
    return v
  }
  return value
}
