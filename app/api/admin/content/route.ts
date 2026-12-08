import {
  adminRequestAllowed,
  notFound,
  readContent,
  validateContent,
  writeContent,
} from '@/lib/admin'

export const dynamic = 'force-dynamic'

/* GET  → { content, version }
   PUT  { content, version } → { version }
   `version` is the file's mtime when you loaded it; if the file changed on
   disk since (another tab, a hand edit, a git checkout), the save is refused
   rather than silently overwriting it. */

export async function GET(req: Request) {
  if (!adminRequestAllowed(req)) return notFound()
  return Response.json(await readContent())
}

export async function PUT(req: Request) {
  if (!adminRequestAllowed(req)) return notFound()

  let body: { content?: unknown; version?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Body is not JSON.' }, { status: 400 })
  }

  const problem = validateContent(body.content)
  if (problem) return Response.json({ error: problem }, { status: 422 })

  const current = await readContent()
  if (body.version !== current.version) {
    return Response.json(
      { error: 'content.json changed on disk since you opened the admin. Reload to get the latest, then redo your edit.' },
      { status: 409 }
    )
  }

  const version = await writeContent(body.content)
  return Response.json({ version })
}
