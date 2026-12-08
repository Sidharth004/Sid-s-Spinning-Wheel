'use client'

import { useEffect, useRef } from 'react'

/* Painted scenery around the reading column: a kite in the sky top-right,
   a meadow bottom-left. Purely decorative (aria-hidden, no pointer events).

   Desktop: both pieces are pinned in the page margins, so the column scrolls
   between them. Below the breakpoint there are no margins, so the sky opens
   the page above the hero and the meadow closes it above the footer.
   See .scenery-* in site.css. */

export function SkyScenery() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (reduce.matches) {
        video.pause()
      } else {
        video.play().catch(() => {})
      }
    }
    sync()
    reduce.addEventListener('change', sync)
    return () => reduce.removeEventListener('change', sync)
  }, [])

  return (
    <div className="scenery scenery-sky" aria-hidden="true">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="auto"
        poster="/scenery/kite-poster.webp"
        tabIndex={-1}
      >
        <source src="/scenery/kite.webm" type="video/webm" />
        <source src="/scenery/kite.mp4" type="video/mp4" />
      </video>
    </div>
  )
}

/* The meadow vignette: two layers cut to align 1:1. The grass, the boy and
   the dog never move; only the tree shadows on top shimmer (an animated
   turbulence warp, the SVG filter below) and sway (a slow CSS transform).
   The shadow paint is opaque, so it is multiplied onto the grass. */
export function MeadowScenery() {
  return (
    <div className="scenery scenery-meadow bottom-left-vignette" aria-hidden="true">
      <svg className="vignette-defs" width="0" height="0" focusable="false">
        <filter id="vignette-wind" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={2} seed={7} result="wind">
            {/* returns to its first value, so the loop has no seam */}
            <animate
              attributeName="baseFrequency"
              dur="14s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
              values="0.012 0.02;0.017 0.026;0.012 0.02"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="wind" scale={5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <img className="vignette-base" src="/scenery/grass-base.webp" alt="" decoding="async" draggable={false} />
      <img className="vignette-shadows" src="/scenery/tree-shadows.webp" alt="" decoding="async" draggable={false} />
    </div>
  )
}
