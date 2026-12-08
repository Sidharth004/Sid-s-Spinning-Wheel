import Link from 'next/link'
import { contactChannels, sections } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { tabHref } from '@/components/site/nav'

export const metadata = seoMeta.contact

export default function ContactPage() {
  return (
    <Shell active="contact">
      <Link href={tabHref('contact')} className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>{sections.contact.title}</h1>
        <p className="dek">{sections.contact.dek}</p>
      </div>

      <div className="entries">
        {contactChannels.map((channel) => (
          <div className="entry-group" key={channel.label}>
            <div className="entry-label">{channel.label}</div>
            <div className="entry-rows">
              <a
                className="entry"
                href={channel.url}
                target={channel.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                <span className="entry-title">{channel.value}</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  )
}
