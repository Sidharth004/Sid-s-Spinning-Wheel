import type { MetadataRoute } from 'next'
import { PAGE_PATHS, canonicalFor, type SeoPageKey } from '@/data/seo'

/* Built from the same addresses as each page's canonical link, so the two
   can't drift apart. Edit them at /admin → Search & sharing. */
export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGE_PATHS) as SeoPageKey[]).map((key) => ({
    url: canonicalFor(key),
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: key === 'home' ? 1 : 0.8,
  }))
}
