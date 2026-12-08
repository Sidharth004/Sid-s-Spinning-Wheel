"use client"

import { useEffect, useId, useState } from "react"
import { SideQuestsModal } from "./side-quests-modal"
import { sideQuests } from "@/data/portfolio"

/* The "latest" marker: an astronaut on EVA, drifting half in frame at the left
   edge of the scene, with a speech bubble that says what is new.

   Every limb runs its own slow loop on a different period, so nothing ever
   syncs up and he reads as still maneuvering rather than looping. All of it is
   transform-only on a handful of SVG groups -- no images, no canvas, no
   dependency -- so it costs the GPU almost nothing next to three.js. */

// The Side Quests planet's own aura, from the palette in Dot.tsx.
const AURA = "#9d65c9"
// The site's body-copy grey, from app/page.tsx. The bubble uses one text
// style and one colour -- no eyebrow, no caps, no second accent.
const TEXT = "#D3D3D3"

export function LatestDispatch() {
  const quest = sideQuests.find((entry) => entry.latest)
  const [isOpen, setIsOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShown(true), 900)
    return () => clearTimeout(timer)
  }, [])

  if (!quest?.detail || dismissed) return null
  const { detail } = quest

  return (
    <>
      <style>{KEYFRAMES}</style>

      {/* pointer-events-none so his footprint never steals a drag from the
          canvas underneath; the controls opt back in.

          Sits a little above centre on mobile so it clears the coil, and the
          whole unit is 266px wide there rather than 318px -- it was covering
          82% of a 390px screen. */}
      <div
        className={`pointer-events-none fixed left-0 top-[42%] z-20 flex -translate-y-1/2 items-center transition-opacity duration-1000 md:top-1/2 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Decorative twin of the bubble's action: same click, but kept out of
            the tab order so it is not announced twice. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => setIsOpen(true)}
          className={`pointer-events-auto relative block shrink-0 transition-transform duration-500 ease-out ${
            hovered ? "translate-x-1 scale-[1.04]" : ""
          } -ml-[66px] w-[130px] md:-ml-[88px] md:w-[196px]`}
        >
          <Astronaut lit={hovered} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            className="pointer-events-auto block text-left focus-visible:outline-none"
            aria-label={`${detail.hook} Open the side quest.`}
          >
            <SpeechBubble
              message={detail.hook}
              highlight={detail.hookHighlight}
              active={hovered}
            />
          </button>

          {/* A persistent overlay needs a way out. Always there on mobile,
              where it is covering the most; fades in on hover on desktop. */}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className={`pointer-events-auto absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#121210] text-[11px] leading-none text-white/50 transition-all duration-300 hover:border-white/30 hover:text-white md:-right-2 md:-top-2 ${
              hovered ? "md:opacity-100" : "md:opacity-0"
            }`}
          >
            &times;
          </button>
        </div>
      </div>

      <SideQuestsModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Side Quests"
        sideQuests={sideQuests}
        initialSlug={quest.slug}
        autoExpand
      />
    </>
  )
}

/* --------------------------------------------------------------------- */

function SpeechBubble({
  message,
  highlight,
  active,
}: {
  message: string
  highlight?: string
  active: boolean
}) {
  const blocks = message
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <span
      className="relative -ml-2 block w-[13rem] md:w-[19rem]"
      style={{
        animation: "astro-bubble 7.4s ease-in-out infinite",
        // A drifting target is hard to click. Hold still while being aimed at.
        animationPlayState: active ? "paused" : "running",
      }}
    >
      {/* The tail, pointing back at him. */}
      <span
        aria-hidden
        className="absolute left-[-6px] top-1/2 block h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l backdrop-blur-md transition-colors duration-300"
        style={{
          borderColor: active ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.12)",
          backgroundColor: "rgba(18,18,16,0.88)",
        }}
      />

      {/* The site's own body style: Inter, regular weight, sentence case.
          Hover lifts the card, deepens its shadow, brings the copy up to full
          white and runs one light sweep across the glass. */}
      <span
        className="relative block overflow-hidden rounded-2xl border px-3.5 py-2.5 text-[12px] leading-relaxed backdrop-blur-md transition-all duration-300 ease-out md:px-4 md:py-3 md:text-sm"
        style={{
          borderColor: active ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.12)",
          backgroundColor: "rgba(18,18,16,0.9)",
          boxShadow: active
            ? `0 22px 60px -18px ${AURA}, 0 0 0 1px ${AURA}33`
            : `0 14px 44px -18px ${AURA}aa`,
          color: active ? "#ffffff" : TEXT,
          transform: active ? "translateY(-3px) scale(1.02)" : "none",
        }}
      >
        {/* One pass of light across the glass, on hover only. */}
        {active && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-full block w-1/2 -skew-x-12 motion-reduce:hidden"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.09), transparent)",
              animation: "astro-sweep 0.9s ease-out forwards",
            }}
          />
        )}

        <span className="relative block">
          {blocks.map((line, index) => (
            <span
              key={index}
              className={
                index === 0
                  ? "block"
                  : // Everything past the opening clause is desktop-only: on a
                    // phone this is a two-line card, not a paragraph.
                    "mt-2.5 hidden md:block"
              }
            >
              {emphasise(line, highlight)}
            </span>
          ))}

          {/* The reason to click. Always there on mobile, where there is no
              hover to reveal it; on desktop it unfolds as you arrive. */}
          <span
            className={`block overflow-hidden transition-all duration-300 ease-out ${
              active ? "md:mt-2 md:max-h-10 md:opacity-100" : "md:mt-0 md:max-h-0 md:opacity-0"
            } mt-2 max-h-10 opacity-100`}
          >
            <span className="block text-white underline decoration-white/30 underline-offset-4">
              Read the full story
            </span>
          </span>
        </span>
      </span>
    </span>
  )
}

/* Lifts one phrase from body grey to white. Same font, same size, same
   weight -- the only thing that changes is luminance, which is how the rest of
   the site already separates a heading from its copy. */
function emphasise(message: string, highlight?: string) {
  if (!highlight) return message
  const at = message.indexOf(highlight)
  if (at === -1) return message

  return (
    <>
      {message.slice(0, at)}
      <span className="text-white">{highlight}</span>
      {message.slice(at + highlight.length)}
    </>
  )
}

/* --------------------------------------------------------------------- */

/* Spacewalker, three-quarter view, facing the bubble. Limbs are thick
   round-capped strokes -- the cheapest way to get a readable figure -- and
   each one is its own <g> so it can drift on its own clock. */
function Astronaut({ lit = false }: { lit?: boolean }) {
  const uid = useId().replace(/:/g, "")

  const suit = "#eceef3"
  const suitShade = "#c3c7d2"

  return (
    <span aria-hidden className="block">
      <svg viewBox="0 0 150 180" className="h-auto w-full overflow-visible">
        <defs>
          <linearGradient id={`suit-${uid}`} x1="20%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor={suit} />
            <stop offset="100%" stopColor={suitShade} />
          </linearGradient>
          <linearGradient id={`visor-${uid}`} x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#2b3147" />
            <stop offset="45%" stopColor="#141827" />
            <stop offset="100%" stopColor="#07080d" />
          </linearGradient>
        </defs>

        {/* Soft aura so he is lit by something, and reads against the scene. */}
        <circle
          cx="76"
          cy="90"
          r="62"
          fill={AURA}
          opacity={lit ? 0.22 : 0.1}
          style={{ transition: "opacity 400ms ease-out" }}
        />

        {/* Tether, drifting off the left edge of the viewport. */}
        <g style={anim("astro-tether 12s", "46px 92px")}>
          <path
            d="M48 92 C 22 100, 4 122, -46 128"
            fill="none"
            stroke="#8d92a3"
            strokeOpacity="0.75"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* Everything that is him drifts together, slowest of all. */}
        <g style={anim("astro-drift 11s", "76px 95px")}>
          {/* Far arm, raised -- behind the torso. */}
          <g style={anim("astro-arm-far 6.5s", "88px 76px")}>
            <path
              d="M88 76 Q110 68 116 46"
              fill="none"
              stroke={suitShade}
              strokeWidth="14"
              strokeLinecap="round"
            />
            <circle cx="117" cy="44" r="8.5" fill={suitShade} />
          </g>

          {/* Life-support pack. */}
          <rect x="40" y="64" width="30" height="48" rx="11" fill="#aeb3c0" />
          <rect x="45" y="72" width="7" height="22" rx="3.5" fill="#8d92a3" />

          {/* Legs. */}
          <g style={anim("astro-leg-a 8.5s", "62px 110px")}>
            <path
              d="M62 110 Q50 132 59 152"
              fill="none"
              stroke={`url(#suit-${uid})`}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <rect x="48" y="146" width="22" height="13" rx="5" fill="#6f7585" transform="rotate(-12 59 152)" />
          </g>
          <g style={anim("astro-leg-b 9.6s", "84px 110px")}>
            <path
              d="M84 110 Q98 130 91 154"
              fill="none"
              stroke={`url(#suit-${uid})`}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <rect x="80" y="148" width="22" height="13" rx="5" fill="#6f7585" transform="rotate(10 91 154)" />
          </g>

          {/* Torso. */}
          <rect x="52" y="62" width="42" height="52" rx="17" fill={`url(#suit-${uid})`} />
          {/* Chest control panel. */}
          <rect x="64" y="78" width="22" height="15" rx="4" fill="#23262f" />
          <circle cx="69.5" cy="85.5" r="2" fill={AURA} />
          <circle cx="76" cy="85.5" r="2" fill="#dcd6e6" opacity="0.7" />
          <circle cx="82" cy="85.5" r="2" fill="#6f7585" />

          {/* Near arm, loose -- in front of the torso. */}
          <g style={anim("astro-arm-near 7.8s", "60px 80px")}>
            <path
              d="M60 80 Q44 94 47 114"
              fill="none"
              stroke={`url(#suit-${uid})`}
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Mission stripe. */}
            <path
              d="M55 86 Q49 93 48.5 99"
              fill="none"
              stroke={AURA}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="47" cy="116" r="8.5" fill={suit} />
          </g>

          {/* Helmet. */}
          <g style={anim("astro-head 10.4s", "76px 46px")}>
            <circle cx="76" cy="46" r="25" fill={`url(#suit-${uid})`} />
            <circle cx="78" cy="46" r="18" fill={`url(#visor-${uid})`} />
            {/* The purple world, reflected in the visor. */}
            <circle cx="85" cy="41" r="4.5" fill={AURA} opacity="0.55" />
            {/* Specular highlight. */}
            <ellipse cx="70" cy="39" rx="6.5" ry="4.5" fill="#ffffff" opacity="0.3" transform="rotate(-28 70 39)" />
            {/* Visor trim. */}
            <circle cx="78" cy="46" r="18" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.2" />
          </g>
        </g>
      </svg>
    </span>
  )
}

function anim(animation: string, origin: string) {
  return {
    animation: `${animation} ease-in-out infinite`,
    transformOrigin: origin,
    transformBox: "view-box" as const,
  }
}

const KEYFRAMES = `
@keyframes astro-drift {
  0%, 100% { transform: translate(0, 0) rotate(-3deg); }
  50%      { transform: translate(5px, -12px) rotate(3deg); }
}
@keyframes astro-head {
  0%, 100% { transform: rotate(3deg); }
  50%      { transform: rotate(-4deg); }
}
@keyframes astro-arm-far {
  0%, 100% { transform: rotate(-7deg); }
  50%      { transform: rotate(8deg); }
}
@keyframes astro-arm-near {
  0%, 100% { transform: rotate(6deg); }
  50%      { transform: rotate(-7deg); }
}
@keyframes astro-leg-a {
  0%, 100% { transform: rotate(4deg); }
  50%      { transform: rotate(-5deg); }
}
@keyframes astro-leg-b {
  0%, 100% { transform: rotate(-5deg); }
  50%      { transform: rotate(4deg); }
}
@keyframes astro-tether {
  0%, 100% { transform: rotate(-2deg); }
  50%      { transform: rotate(2deg); }
}
@keyframes astro-sweep {
  from { transform: translateX(0) skewX(-12deg); }
  to   { transform: translateX(400%) skewX(-12deg); }
}
@keyframes astro-bubble {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
}
@media (prefers-reduced-motion: reduce) {
  [style*="astro-"] { animation: none !important; }
}
`
