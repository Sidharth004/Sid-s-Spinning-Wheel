import Link from 'next/link'
import { contact } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'

export const metadata = seoMeta.contact

const GITHUB_URL = 'https://github.com/Sidharth004'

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

      <div className="links">
        {Object.entries(contact).map(([key, info]) => (
          <a
            className="link-row"
            key={key}
            href={info.url}
            target={info.url.startsWith('mailto:') ? undefined : '_blank'}
            rel="noopener noreferrer"
          >
            <span className="link-key">{key}</span>
            <span className="link-val">{info.value}</span>
          </a>
        ))}
        <a className="link-row" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <span className="link-key">GitHub</span>
          <span className="link-val">Sidharth004</span>
        </a>
      </div>
    </Shell>
  )
}
