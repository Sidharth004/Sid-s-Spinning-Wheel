// ============================================================
// SEARCH & SHARING METADATA
// The values live in data/content.json → seo and are edited at
// /admin → Search & sharing. This file turns them into Next.js
// metadata for every page, plus the JSON-LD in the layout.
// ============================================================

import type { Metadata } from 'next'
import rawContent from './content.json'

import { SEO_PAGES, pageUrl, trimSiteUrl, type SeoPageKey } from '@/components/site/seoPages'

export type { SeoPageKey }

/** Where each page lives. Fixed by the app's routes, so not editable. */
export const PAGE_PATHS = Object.fromEntries(SEO_PAGES.map((p) => [p.key, p.path])) as Record<SeoPageKey, string>

type PageSeo = { title?: string; description?: string; canonical?: string; shareTitle?: string; shareDescription?: string }
type SeoContent = {
  siteUrl?: string
  siteName?: string
  author?: string
  twitterHandle?: string
  jobTitle?: string
  worksFor?: string
  shareImage?: string | null
  pages?: Partial<Record<SeoPageKey, PageSeo>>
}

const seo: SeoContent = (rawContent as { seo?: SeoContent }).seo ?? {}

export const siteUrl = trimSiteUrl(seo.siteUrl || 'https://sidlovescrypto.xyz')
export const siteName = seo.siteName || "Sid's Cryptoverse"
export const defaultAuthor = seo.author || 'Sidharth Kumthekar'

/** The address a page is known by: its canonical override, else site URL + path. */
export function canonicalFor(key: SeoPageKey) {
  const override = seo.pages?.[key]?.canonical?.trim()
  if (override) return override
  return pageUrl(siteUrl, PAGE_PATHS[key])
}

function pageMeta(key: SeoPageKey): Metadata {
  const page = seo.pages?.[key] ?? {}
  const title = page.title || defaultAuthor
  const description = page.description || ''
  const url = canonicalFor(key)
  const shareTitle = page.shareTitle || title
  const shareDescription = page.shareDescription || description
  const images = seo.shareImage ? [{ url: seo.shareImage }] : undefined
  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    authors: [{ name: defaultAuthor, url: siteUrl }],
    alternates: { canonical: url },
    openGraph: { title: shareTitle, description: shareDescription, url, siteName, type: 'website', images },
    // every page has a generated 1200x630 card (app/**/opengraph-image.tsx),
    // which Next adds to og:image itself, so the large card always has a picture
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description: shareDescription,
      creator: seo.twitterHandle || undefined,
      images: images?.map((i) => i.url),
    },
  }
}

export const seoMeta = {
  home: pageMeta('home'),
  about: pageMeta('about'),
  experience: pageMeta('experience'),
  writing: pageMeta('writing'),
  sideQuests: pageMeta('sideQuests'),
  growthPlaybooks: pageMeta('growthPlaybooks'),
  contact: pageMeta('contact'),
} satisfies Record<SeoPageKey, Metadata>

// ---------- JSON-LD Structured Data (for layout.tsx <head>) ----------

const contact = (rawContent as { contact?: { url: string }[] }).contact ?? []

export const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: defaultAuthor,
  url: siteUrl,
  ...(seo.jobTitle ? { jobTitle: seo.jobTitle } : {}),
  ...(seo.worksFor ? { worksFor: { '@type': 'Organization', name: seo.worksFor } } : {}),
  // every contact link except email, so search engines tie the profiles together
  sameAs: contact.map((c) => c.url).filter((u) => /^https?:\/\//.test(u)),
}
