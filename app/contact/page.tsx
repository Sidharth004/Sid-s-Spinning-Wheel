import Link from 'next/link'
import { contact } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'

export const metadata = seoMeta.contact

const GITHUB_URL = 'https://github.com/Sidharth004'

const channels = [
  ...Object.entries(contact).map(([key, info]) => ({ key, value: info.value, url: info.url })),
  { key: 'GitHub', value: 'Sidharth004', url: GITHUB_URL },
]

export default function ContactPage() {
  return (
    <Shell active="contact">
      <Link href="/" className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>Contact</h1>
        <p className="dek">
          Easiest on X or Telegram. Email works too — I read everything, I reply to most.
        </p>
      </div>

      <div className="entries">
        {channels.map((channel) => (
          <div className="entry-group" key={channel.key}>
            <div className="entry-label">{channel.key}</div>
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
