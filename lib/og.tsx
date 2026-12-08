import { ImageResponse } from "next/og"
import fs from "node:fs"
import path from "node:path"

/* ============================================================
   LINK PREVIEW (OPEN GRAPH) CARDS

   One generator, one card per page, rendered at build time by
   next/og -- no image files to maintain and no stock art.

   The artwork is not decoration: it is the actual scene. The spiral is
   the same Archimedean curve SpinningCoil.tsx draws (3 revolutions,
   radius = t * scale), the six planets sit on the same orbit ring Dot.tsx
   puts them on, and each one carries its real aura colour. Every card
   lights the exact object you would click on the site, so the set reads
   as one system while each page is instantly distinguishable.
   ============================================================ */

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/png"

const BG = "#121210"
const INK = "#ffffff"

/* The planet aura colours, lifted from components/Dot.tsx. */
export const PLANETS = [
  { key: "writing", color: "#ff6b6b" },
  { key: "experience", color: "#4ecdc4" },
  { key: "sideQuests", color: "#9d65c9" },
  { key: "github", color: "#5ca0f2" },
  { key: "contact", color: "#95e082" },
  { key: "growthJams", color: "#ffa726" },
] as const

export type PlanetIndex = 0 | 1 | 2 | 3 | 4 | 5

let fontCache: { name: string; data: Buffer; weight: 400 | 600; style: "normal" }[] | null = null

function loadFonts() {
  if (fontCache) return fontCache
  const dir = path.join(process.cwd(), "assets", "fonts")
  fontCache = [
    { name: "Inter", data: fs.readFileSync(path.join(dir, "Inter-400.woff")), weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: fs.readFileSync(path.join(dir, "Inter-600.woff")), weight: 600 as const, style: "normal" as const },
  ]
  return fontCache
}

/* ---------- geometry ---------- */

const CX = 905 // the scene's centre, pushed right so the coil bleeds off the edge
const CY = 315
const COIL_R = 336 // outer radius of the spiral
const REVOLUTIONS = 3
const COIL_POINTS = 300
/* Dot.tsx orbits the planets at radius 5 while the coil reaches 10.5,
   so the ring sits just under halfway out. */
const RING_R = COIL_R * (5 / 10.5)

function coilDots() {
  const dots: { x: number; y: number; size: number; opacity: number }[] = []
  for (let i = 0; i <= COIL_POINTS; i++) {
    /* An Archimedean spiral's arc length grows with t^2, so stepping t
       evenly leaves the outer turns as scattered dots instead of a curve.
       Stepping sqrt() instead spaces the points evenly ALONG the curve, so
       it reads as one continuous line all the way out. */
    const t = REVOLUTIONS * Math.sqrt(i / COIL_POINTS)
    const angle = t * Math.PI * 2
    const radius = (t / REVOLUTIONS) * COIL_R
    const along = i / COIL_POINTS
    dots.push({
      x: CX + Math.cos(angle) * radius,
      y: CY + Math.sin(angle) * radius,
      size: 2.2,
      // Brighter as it winds outward, so the eye follows the curve out.
      opacity: 0.13 + along * 0.35,
    })
  }
  return dots
}

/* A fixed scatter -- seeded, so every build produces the same sky, and
   nothing lands in the type column on the left. */
function starField() {
  const stars: { x: number; y: number; size: number; opacity: number }[] = []
  let seed = 20261124
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  for (let i = 0; i < 46; i++) {
    const x = rand() * 1200
    const y = rand() * 630
    if (x > 60 && x < 660 && y > 150 && y < 500) continue // keep the copy clean
    stars.push({
      x,
      y,
      size: rand() > 0.82 ? 2.5 : 1.5,
      opacity: 0.12 + rand() * 0.3,
    })
  }
  return stars
}

/* ---------- the card ---------- */

export interface OgCardProps {
  /* The only text on the card. */
  title: string
  /* Which planet to light. "all" for the home card, "center" for About
     (the central object, which is what you actually click for it). */
  lit: PlanetIndex | "all" | "center"
}

export function ogCard({ title, lit }: OgCardProps) {
  const neutral = lit === "all" || lit === "center"
  const accent = neutral ? "#e8e4f0" : PLANETS[lit].color
  /* Near-white reads far brighter than any of the planet hues at the same
     alpha, so the neutral cards get a weaker wash to match their weight. */
  const wash = neutral ? ["1c", "08"] : ["2b", "0d"]

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        position: "relative",
        backgroundColor: BG,
        fontFamily: "Inter",
      }}
    >
      {/* The lit object's glow, washing the right half. */}
      <div
        style={{
          position: "absolute",
          left: CX - 420,
          top: CY - 420,
          width: 840,
          height: 840,
          backgroundImage: `radial-gradient(circle at center, ${accent}${wash[0]} 0%, ${accent}${wash[1]} 38%, ${BG}00 68%)`,
        }}
      />

      {/* Sky */}
      {starField().map((star, i) => (
        <div
          key={`s${i}`}
          style={{
            position: "absolute",
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: star.size,
            backgroundColor: INK,
            opacity: star.opacity,
          }}
        />
      ))}

      {/* The coil */}
      {coilDots().map((dot, i) => (
        <div
          key={`c${i}`}
          style={{
            position: "absolute",
            left: dot.x - dot.size / 2,
            top: dot.y - dot.size / 2,
            width: dot.size,
            height: dot.size,
            borderRadius: dot.size,
            backgroundColor: INK,
            opacity: dot.opacity,
          }}
        />
      ))}

      {/* The orbit the planets ride on */}
      <div
        style={{
          position: "absolute",
          left: CX - RING_R,
          top: CY - RING_R,
          width: RING_R * 2,
          height: RING_R * 2,
          borderRadius: RING_R * 2,
          border: `1px solid ${accent}2e`,
        }}
      />

      {/* The central object -- About is the one card that lights it */}
      <div
        style={{
          position: "absolute",
          left: CX - (lit === "center" ? 17 : 9),
          top: CY - (lit === "center" ? 17 : 9),
          width: lit === "center" ? 34 : 18,
          height: lit === "center" ? 34 : 18,
          borderRadius: 40,
          backgroundColor: lit === "center" ? INK : "#3a3a36",
          boxShadow: lit === "center" ? `0 0 56px 10px ${accent}42` : "none",
        }}
      />

      {/* The planets */}
      {PLANETS.map((planet, i) => {
        const angle = (i * Math.PI * 2) / PLANETS.length - Math.PI / 2
        const isLit = lit === "all" || lit === i
        const d = isLit ? (lit === "all" ? 20 : 30) : 13
        return (
          <div
            key={planet.key}
            style={{
              position: "absolute",
              left: CX + Math.cos(angle) * RING_R - d / 2,
              top: CY + Math.sin(angle) * RING_R - d / 2,
              width: d,
              height: d,
              borderRadius: d,
              backgroundColor: isLit ? planet.color : `${planet.color}38`,
              boxShadow: isLit ? `0 0 44px 10px ${planet.color}5c` : "none",
            }}
          />
        )
      })}

      {/* The page name, in white. The only thing the eye should land on. */}
      <div
        style={{
          marginLeft: 88,
          /* Nudges the title fractionally above centre so it and the
             domain below read as a balanced pair rather than one block
             sitting low. */
          marginBottom: 44,
          width: 640,
          fontSize: 88,
          fontWeight: 600,
          lineHeight: 1.04,
          letterSpacing: -3,
          color: INK,
        }}
      >
        {title}
      </div>

      {/* The domain, set on the same left margin as the title so the two
          share one line of alignment, and dropped to the bottom edge so it
          signs the card instead of competing with it as a subtitle. */}
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 548,
          fontSize: 18,
          letterSpacing: 1.2,
          color: INK,
        }}
      >
        sidlovescrypto.xyz
      </div>

    </div>
  )
}

export function renderOgImage(props: OgCardProps) {
  return new ImageResponse(ogCard(props), {
    ...OG_SIZE,
    fonts: loadFonts(),
  })
}
