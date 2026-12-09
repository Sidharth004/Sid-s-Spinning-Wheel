import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

/* Publishing from the admin: after a save, commit the content and push it,
   and Vercel deploys it.

   Only the content is ever committed (data/content.json and the images the
   admin uploads to public/uploads/). Anything else changed in the folder
   (code being worked on) stays uncommitted and is not published.

   Vercel builds production from `seo-dedicated-pages`; `minimal-redesign` is
   the branch the redesign lives on. Both get the same commit. The push is a
   plain fast-forward: if either branch has moved on GitHub in a way this one
   doesn't contain, the push is refused (never forced) and the admin says so. */

const run = promisify(execFile)
const ROOT = process.cwd()

export const SOURCE_BRANCH = 'minimal-redesign'
export const PUBLISH_BRANCHES = ['seo-dedicated-pages', 'minimal-redesign']
export const DEPLOYMENTS_URL = 'https://vercel.com/sidharth004s-projects/sidharth/deployments'
const CONTENT_PATHS = ['data/content.json', 'public/uploads']

export type PublishResult =
  | { ok: true; commit: string; committed: boolean; deploymentsUrl: string }
  | { ok: false; error: string }

const git = (...args: string[]) => run('git', args, { cwd: ROOT, timeout: 60_000, maxBuffer: 4 * 1024 * 1024 })

/** Is there anything on this computer that isn't live yet? Content changed
    but not committed, or commits not yet on the production branch (as far
    as this clone last saw it). */
export async function publishPending(): Promise<boolean> {
  try {
    const dirty = (await git('status', '--porcelain', '--', ...CONTENT_PATHS)).stdout.trim() !== ''
    if (dirty) return true
    const ahead = (await git('rev-list', '--count', `origin/${PUBLISH_BRANCHES[0]}..HEAD`)).stdout.trim()
    return Number(ahead) > 0
  } catch {
    return false
  }
}

// one publish at a time: two quick saves must not interleave their git calls
let queue: Promise<unknown> = Promise.resolve()

export function publishContent(sections: string[]): Promise<PublishResult> {
  const next = queue.then(() => publish(sections))
  queue = next.catch(() => {})
  return next
}

async function publish(sections: string[]): Promise<PublishResult> {
  try {
    const branch = (await git('rev-parse', '--abbrev-ref', 'HEAD')).stdout.trim()
    if (branch !== SOURCE_BRANCH)
      return { ok: false, error: `Saved, but not published: the folder is on branch "${branch}", not "${SOURCE_BRANCH}".` }

    await git('add', '--', ...CONTENT_PATHS)
    let committed = false
    try {
      await git('diff', '--cached', '--quiet', '--', ...CONTENT_PATHS)
    } catch {
      // there are staged content changes: commit only those paths
      const what = sections.length ? sections.join(', ') : 'content'
      await git('commit', '--quiet', '-m', `Content: update ${what} (admin)`, '--only', '--', ...CONTENT_PATHS)
      committed = true
    }

    const commit = (await git('rev-parse', '--short', 'HEAD')).stdout.trim()
    // even with nothing new to commit, push: an earlier push may have failed
    await git('push', '--atomic', '--quiet', 'origin', ...PUBLISH_BRANCHES.map((b) => `HEAD:refs/heads/${b}`))
    return { ok: true, commit, committed, deploymentsUrl: DEPLOYMENTS_URL }
  } catch (err) {
    const detail = (err as { stderr?: string; message?: string }).stderr || (err as Error).message || String(err)
    const rejected = /rejected|non-fast-forward|fetch first/i.test(detail)
    return {
      ok: false,
      error: rejected
        ? 'Saved, but not published: GitHub has changes this folder doesn’t have. Ask Claude to pull them in, then save again.'
        : `Saved, but not published: ${detail.trim().split('\n').slice(-2).join(' ')}`,
    }
  }
}
