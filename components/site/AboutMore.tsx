'use client'

import { useEffect, useRef, useState } from 'react'

/* "More about me", opened in place under the intro instead of on another
   page or tab. The longer story is server-rendered into `children` and
   stays in the DOM while closed (crawlable); only its height animates.
   Open state lives in the URL as /?tab=about, so the header's "about" link
   and old shared links arrive with it open. */
export function AboutMore({ initiallyOpen, children }: { initiallyOpen: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(initiallyOpen)
  const first = useRef(true)

  // The header link can change ?tab=about while we're mounted.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setOpen(initiallyOpen)
  }, [initiallyOpen])

  const toggle = () => {
    const next = !open
    setOpen(next)
    const url = new URL(window.location.href)
    if (next) url.searchParams.set('tab', 'about')
    else if (url.searchParams.get('tab') === 'about') url.searchParams.delete('tab')
    url.hash = ''
    history.replaceState(history.state, '', url)
  }

  return (
    <div className="more" data-open={open}>
      <button type="button" className="more-toggle" aria-expanded={open} aria-controls="about-more" onClick={toggle}>
        {open ? 'Less about me' : 'More about me'}
        <span className="xp-icon" aria-hidden="true" />
      </button>
      <div className="more-detail" id="about-more">
        <div className="more-inner" {...((open ? {} : { inert: '' }) as Record<string, string>)}>
          <div className="more-body">{children}</div>
        </div>
      </div>
    </div>
  )
}
