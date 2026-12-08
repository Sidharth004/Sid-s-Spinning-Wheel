// ============================================================
// SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO CONTENT
//it flows to every part of the site.
// ============================================================

import rawContent from './content.json'

// ---------- Shared Types ----------

export interface SideQuest {
  id: string
  title: string
  description: string
  image: string | null
  ctaText: string
  ctaLink: string
}

export interface GrowthJam {
  id: string
  title: string
  description: string
  image: string | null
  ctaText: string
  ctaLink: string
}

export interface Achievement {
  text: string
  links?: { text: string; url: string }[]
}

export interface Experience {
  company: string
  companyUrl?: string
  role: string
  duration: string
  location: string
  /** roles held here before the current one, newest first (a promotion ladder) */
  earlierRoles?: { role: string; duration: string }[]
  achievements: Achievement[]
  tech?: string
}

export interface ContactInfo {
  value: string
  url: string
}

export interface Contact {
  [key: string]: ContactInfo
}

export interface WritingContent {
  professional: Array<{
    year: number
    blogs: Array<{
      title: string
      url: string
      label: string
    }>
  }>
  personal: Array<{
    title: string
    url: string
    label: string
  }>
}

export interface AboutContent {
  mainContent: string
  socialLinks: {
    twitter: string
    telegram: string
    linkedin: string
  }
}

export interface Milestone {
  id: string
  x: number
  y: number
  image: string
  caption: string
  xLabel: string
}

// ---------- Section Keys ----------

export type DotInfoKey = 'writing' | 'experience' | 'sideQuests' | 'github' | 'contact' | 'growthJams'
export const dotKeys: DotInfoKey[] = ['writing', 'experience', 'sideQuests', 'github', 'contact', 'growthJams']

// ---------- Content Data ----------

export const aboutMe = {
  title: "About Me",
  type: "about" as const,
  content: {
    mainContent: "",
    socialLinks: (rawContent as { about: { socials: AboutContent['socialLinks'] } }).about.socials,
  } satisfies AboutContent,
}

export const milestones: Milestone[] = [
  { id: "1", x: 10, y: 15, image: "/schoolbiz.jpg", caption: "School time Bizznesss", xLabel: "2014" },
  { id: "2", x: 25, y: 35, image: "/act.jpg", caption: "Sid + Humor + Acting = Housefull Show", xLabel: "2017" },
  { id: "3", x: 40, y: 55, image: "/standup.mp4", caption: "First Highschool standup", xLabel: "2019" },
  { id: "4", x: 60, y: 75, image: "/demo.jpeg", caption: "Genesis demo - Solana HH'23", xLabel: "2023" },
  { id: "5", x: 75, y: 85, image: "/football.jpeg", caption: "Always in the game", xLabel: "2023" },
  { id: "6", x: 90, y: 95, image: "/award.jpeg", caption: "Won best Int'l achievements award", xLabel: "2024" },
  { id: "7", x: 95, y: 80, image: "/tshirtpilot.jpeg", caption: "Launched clothing brand for nerds", xLabel: "2024" },
]

// All editable content lives in data/content.json — edit it at /admin
// (localhost only) or by hand. This file types it and re-exports it in the
// shapes the rest of the site (and the 3D universe) already uses.

export interface WhatsNewItem {
  id: string
  date: string // YYYY-MM-DD
  title: string
  url?: string
  image?: string // shown as a tilted polaroid in the page margin beside the list
  polaroid?: Partial<import('@/components/site/polaroid').PolaroidStyle> // placement; see polaroid.ts
}

export interface ContactChannel {
  label: string
  value: string
  url: string
}

export interface SectionCopy {
  title: string
  dek: string
}

export interface SiteContent {
  profile: {
    name: string
    photo: string
    /** crop, shape, size, frame: see components/site/Portrait.tsx */
    photoStyle?: unknown
    greeting: string
    lead: string
    intro: string[]
  }
  about: {
    title: string
    meta: string
    lead: string
    paragraphs: string[]
    socials: AboutContent['socialLinks']
  }
  sections: Record<
    'whatsNew' | 'experience' | 'writing' | 'sideQuests' | 'growthPlaybooks' | 'contact',
    SectionCopy
  >
  whatsNew: WhatsNewItem[]
  experiences: Experience[]
  writing: WritingContent
  sideQuests: SideQuest[]
  growthPlaybooks: GrowthPlaybook[]
  contact: ContactChannel[]
}

export type GrowthPlaybook = GrowthJam

export const content = rawContent as SiteContent

export const { profile, about, sections, experiences, writing, sideQuests, growthPlaybooks } = content

/** Newest first. */
export const whatsNew = [...content.whatsNew].sort((a, b) => b.date.localeCompare(a.date))

export const contactChannels = content.contact

/** Legacy keyed shape, used by the 3D universe's contact modal. */
export const contact: Contact = Object.fromEntries(
  content.contact.map((c) => [c.label, { value: c.value, url: c.url }])
)

/** Old name, kept for the 3D universe. */
export const growthJams = growthPlaybooks

// ---------- Assembled dot info (used by SpinningCoilScene) ----------

export const dotInfo = {
  github: { title: "GitHub Activity", type: "github" as const, content: null },
  aboutMe: aboutMe,
  sideQuests: { title: "Side Quests", type: "sideQuests" as const, content: sideQuests },
  growthJams: { title: "Growth Playbooks", type: "growthJams" as const, content: growthJams },
  writing: { title: "Technical Writing", type: "writing" as const, content: writing },
  experience: { title: "Experience", type: "experience" as const, content: experiences },
  contact: { title: "Contact", type: "contact" as const, content: contact },
}
