import Link from 'next/link'
import { withJump } from './nav'

/* Editable copy in data/content.json is plain text with one bit of markup:
   [link text](url). Internal URLs ("/…") become client-side links, anything
   else opens in a new tab. Nothing else is interpreted. */

const LINK = /\[([^\]]+)\] ?\(([^)\s]+)\)/g // a stray space before "(" is forgiven

export function RichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  let i = 0

  for (const match of text.matchAll(LINK)) {
    const [whole, label, url] = match
    const at = match.index ?? 0
    if (at > last) parts.push(text.slice(last, at))
    parts.push(
      url.startsWith('/') ? (
        <Link key={i++} href={withJump(url)}>
          {label}
        </Link>
      ) : (
        <a key={i++} href={url} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )
    )
    last = at + whole.length
  }
  if (last < text.length) parts.push(text.slice(last))

  return <>{parts}</>
}
