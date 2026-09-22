import Link from 'next/link'
import { experiences, type Achievement } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'

export const metadata = seoMeta.experience

/* Achievements store their links as {text, url} pairs pointing at a phrase
   inside the sentence — splice them back into the sentence as real anchors. */
function renderAchievement(achievement: Achievement, key: string) {
  const links = achievement.links ?? []
  if (links.length === 0) return <li key={key}>{achievement.text}</li>

  const parts: React.ReactNode[] = []
  let rest = achievement.text
  let i = 0

  for (const link of links) {
    const at = rest.indexOf(link.text)
    if (at === -1) continue
    if (at > 0) parts.push(rest.slice(0, at))
    parts.push(
      <a key={`${key}-${i++}`} className="inline-link" href={link.url} target="_blank" rel="noopener noreferrer">
        {link.text}
      </a>
    )
    rest = rest.slice(at + link.text.length)
  }
  if (rest) parts.push(rest)

  return <li key={key}>{parts}</li>
}

export default function ExperiencePage() {
  return (
    <Shell active="experience">
      <Link href="/" className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>Experience</h1>
        <p className="dek">
          Six years of moving between writing, product, and growth — mostly in crypto, mostly remote.
        </p>
      </div>

      {experiences.map((job) => (
        <article className="job" key={`${job.company}-${job.duration}`}>
          <div className="job-head">
            <div>
              <h2 className="job-co">
                {job.companyUrl ? (
                  <a href={job.companyUrl} target="_blank" rel="noopener noreferrer">
                    {job.company}
                  </a>
                ) : (
                  job.company
                )}
              </h2>
              <p className="job-role">
                {job.role} · {job.location}
              </p>
            </div>
            <span className="job-when">{job.duration}</span>
          </div>

          <ul className="bullets">
            {job.achievements.map((achievement, i) =>
              renderAchievement(achievement, `${job.company}-${i}`)
            )}
          </ul>

          {job.tech && <p className="job-tech">{job.tech}</p>}
        </article>
      ))}
    </Shell>
  )
}
