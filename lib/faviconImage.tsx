import { promises as fs } from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import content from '@/data/content.json'
import { faviconRadius, faviconWindow, normalizeFavicon } from '@/components/site/favicon'

/* Pixel size of a JPEG, PNG or WebP, read from its header. */
function imageSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16)
    if (kind === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) }
    if (kind === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
    if (kind === 'VP8L') {
      const b = buf.readUInt32LE(21)
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2
    while (i < buf.length) {
      if (buf[i] !== 0xff) return null
      const marker = buf[i + 1]
      const len = buf.readUInt16BE(i + 2)
      // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC)
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
      i += 2 + len
    }
  }
  return null
}

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }

/** The profile photo cut to the admin's favicon framing, as a `size` px PNG. */
export async function faviconImage(size: number, opts: { shaped: boolean }) {
  const seo = (content as { seo?: { favicon?: unknown } }).seo
  const style = normalizeFavicon(seo?.favicon)
  const photo = String((content as { profile: { photo?: string } }).profile.photo ?? '')
  const file = path.join(process.cwd(), 'public', photo.replace(/^\/+/, ''))
  const buf = await fs.readFile(file)
  const dims = imageSize(buf)
  const mime = MIME[path.extname(file).toLowerCase()]
  if (!dims || !mime) throw new Error(`favicon: cannot read ${photo}`)

  const win = faviconWindow(dims.width, dims.height, style)
  const scale = size / win.side
  // iOS rounds the apple icon itself and fills transparency with black,
  // so that one stays a full square
  const radius = opts.shaped ? faviconRadius(style.shape, size) : 0

  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: 'flex', position: 'relative', overflow: 'hidden', borderRadius: radius }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:${mime};base64,${buf.toString('base64')}`}
          width={dims.width * scale}
          height={dims.height * scale}
          style={{ position: 'absolute', left: -win.left * scale, top: -win.top * scale }}
          alt=""
        />
      </div>
    ),
    { width: size, height: size }
  )
}
