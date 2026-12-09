import { adminRequestAllowed, notFound } from '@/lib/admin'
import { publishContent, publishPending } from '@/lib/publish'

export const dynamic = 'force-dynamic'

/* GET → { pending } : is there content here that isn't live yet? */
export async function GET(req: Request) {
  if (!adminRequestAllowed(req)) return notFound()
  return Response.json({ pending: await publishPending() })
}

/* POST { sections: string[] } → PublishResult (see lib/publish.ts).
   Called by the admin right after a successful save. Same guard as the save
   itself: dev server, on this machine, from this site. */
export async function POST(req: Request) {
  if (!adminRequestAllowed(req)) return notFound()
  const body = (await req.json().catch(() => ({}))) as { sections?: unknown }
  const sections = Array.isArray(body.sections) ? body.sections.filter((s): s is string => typeof s === 'string').slice(0, 20) : []
  const result = await publishContent(sections)
  return Response.json(result, { status: result.ok ? 200 : 500 })
}
