import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { WhatsNewItem } from '@/data/portfolio'
import { withJump } from './nav'
import { autoPolaroid, normalizePolaroid, polaroidSide } from './polaroid'

/* "2026-12-07" -> "Dec 7, 2026". Parsed by hand so the server's timezone
   can never shift the day. */
function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]
  return `${month} ${d}, ${y}`
}

/* A row's photo is pinned in a page margin as a polaroid: sized to the
   margin, alternating sides and loosely scattered unless placed by hand in
   the admin (What's New → a row → Polaroid placement). See polaroid.ts. */

/* Three things per row: date, title, arrow. A row with a link is a link,
   end to end; a row without one is plain text and has no arrow. */
export function WhatsNewList({ items }: { items: WhatsNewItem[] }) {
  if (items.length === 0) return <p className="news-empty">Nothing logged yet.</p>

  let photos = 0

  return (
    <ol className="news">
      {items.map((item) => {
        const n = item.image ? photos++ : 0
        const place = normalizePolaroid(item.polaroid, autoPolaroid(item.id, n))
        const polaroid = item.image ? (
          <span
            className="news-polaroid"
            aria-hidden="true"
            data-side={polaroidSide(place.side, n)}
            style={
              {
                '--size': place.size,
                '--across': place.across,
                '--shift': `${place.shift}rem`,
                '--tilt': `${place.tilt}deg`,
                '--delay': `${0.08 + n * 0.08}s`,
              } as CSSProperties
            }
          >
            <img src={item.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </span>
        ) : null

        const inner = (
          <>
            <time className="news-date" dateTime={item.date}>
              {formatDate(item.date)}
            </time>
            <span className="news-title">{item.title}</span>
            <span className="news-arrow" aria-hidden="true">
              {item.url ? '↗' : ''}
            </span>
            {polaroid}
          </>
        )

        return (
          <li key={item.id} className={item.image ? 'has-polaroid' : undefined}>
            {!item.url ? (
              <div className="news-row">{inner}</div>
            ) : item.url.startsWith('/') ? (
              <Link className="news-row news-row--link" href={withJump(item.url)}>
                {inner}
              </Link>
            ) : (
              <a className="news-row news-row--link" href={item.url} target="_blank" rel="noopener noreferrer">
                {inner}
              </a>
            )}
          </li>
        )
      })}
    </ol>
  )
}
