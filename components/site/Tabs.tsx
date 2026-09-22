'use client'

import { useEffect, useRef, useState } from 'react'

export type TabDef = {
  key: string
  label: string
  count?: number
  panel: React.ReactNode
}

/* One section, many panels. Every panel stays in the DOM and is hidden with
   the `hidden` attribute rather than unmounted, so crawlers still read all of
   it. The active tab is mirrored into the URL hash for deep links. */
export function Tabs({ tabs, defaultKey }: { tabs: TabDef[]; defaultKey: string }) {
  const [active, setActive] = useState(defaultKey)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Honour a #hash on load, but only after hydration so SSR and the first
  // client render agree on the default tab.
  useEffect(() => {
    const fromHash = window.location.hash.replace('#', '')
    if (fromHash && tabs.some((tab) => tab.key === fromHash)) setActive(fromHash)
  }, [tabs])

  const select = (key: string) => {
    setActive(key)
    window.history.replaceState(null, '', `#${key}`)
  }

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1
    let next: number | null = null

    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last

    if (next === null) return
    event.preventDefault()
    select(tabs[next].key)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="tabs">
      <div className="tablist" role="tablist" aria-label="Portfolio sections">
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            className="tab"
            role="tab"
            type="button"
            id={`tab-${tab.key}`}
            aria-controls={`panel-${tab.key}`}
            aria-selected={active === tab.key}
            tabIndex={active === tab.key ? 0 : -1}
            onClick={() => select(tab.key)}
            onKeyDown={(event) => onKeyDown(event, i)}
          >
            {tab.label}
            {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.key}
          className="tabpanel"
          role="tabpanel"
          id={`panel-${tab.key}`}
          aria-labelledby={`tab-${tab.key}`}
          hidden={active !== tab.key}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  )
}
