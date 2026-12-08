import { promises as fs } from 'node:fs'
import path from 'node:path'
import { adminRequestAllowed, notFound, UPLOAD_DIR } from '@/lib/admin'

export const dynamic = 'force-dynamic'

const TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}
const MAX_BYTES = 8 * 1024 * 1024

/* POST multipart `file` → { path: "/uploads/<name>" }, saved under public/. */
export async function POST(req: Request) {
  if (!adminRequestAllowed(req)) return notFound()

  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) return Response.json({ error: 'No file.' }, { status: 400 })

  const ext = TYPES[file.type]
  if (!ext) return Response.json({ error: 'Use a PNG, JPG, WebP, GIF or AVIF image.' }, { status: 415 })
  if (file.size > MAX_BYTES) return Response.json({ error: 'Images must be under 8 MB.' }, { status: 413 })

  const base =
    path
      .parse(file.name)
      .name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'image'
  const name = `${base}-${Date.now().toString(36)}.${ext}`

  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()))

  return Response.json({ path: `/uploads/${name}` })
}
