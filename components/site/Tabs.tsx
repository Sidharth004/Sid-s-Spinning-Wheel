'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { tabHref, type TabKey } from './nav'

export type TabDef = {
  key: TabKey
  label: string
  panel: React.ReactNode
}

/* One section, many panels. The tabs are real links and the active one is read
   off the URL by the page, so switching tabs is an internal route change the
   header nav can drive too. Every panel stays in the DOM and is hidden with the
   `hidden` attribute rather than unmounted, so crawlers still read all of it. */
export function Tabs({ tabs, activeKey }: { tabs: TabDef[]; activeKey: string }) {
  const router = useRouter()
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const listRef = useRef<HTMLDivElement>(null)
  const [fade, setFade] = useState<'none' | 'start' | 'end' | 'both'>('none')

  /* The row scrolls sideways on narrow screens: fade whichever side is
     clipped, and keep the active tab in view when the URL changes it. */
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const update = () => {
      const start = list.scrollLeft > 2
      const end = list.scrollLeft + list.clientWidth < list.scrollWidth - 2
      setFade(start && end ? 'both' : start ? 'start' : end ? 'end' : 'none')
    }
    update()
    list.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      list.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const list = listRef.current
    const tab = tabRefs.current[tabs.findIndex((t) => t.key === activeKey)]
    if (!list || !tab) return
    const left = tab.offsetLeft // .tablist is the offsetParent
    const right = left + tab.offsetWidth
    if (left < list.scrollLeft) list.scrollTo({ left: left - 24, behavior: 'smooth' })
    else if (right > list.scrollLeft + list.clientWidth)
      list.scrollTo({ left: right - list.clientWidth + 24, behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tabs is rebuilt every render
  }, [activeKey])

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1
    let next: number | null = null

    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last

    if (next === null) return
    event.preventDefault()
    router.push(tabHref(tabs[next].key), { scroll: false })
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="tabs" id="tabs">
      <div
        ref={listRef}
        className="tablist"
        role="tablist"
        aria-label="Portfolio sections"
        data-fade={fade}
      >
        {tabs.map((tab, i) => (
          <Link
            key={tab.key}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            href={tabHref(tab.key)}
            scroll={false}
            className="tab"
            role="tab"
            id={`tab-${tab.key}`}
            aria-controls={`panel-${tab.key}`}
            aria-selected={activeKey === tab.key}
            tabIndex={activeKey === tab.key ? 0 : -1}
            onKeyDown={(event) => onKeyDown(event, i)}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.key}
          className="tabpanel"
          role="tabpanel"
          id={`panel-${tab.key}`}
          aria-labelledby={`tab-${tab.key}`}
          hidden={activeKey !== tab.key}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  )
}
