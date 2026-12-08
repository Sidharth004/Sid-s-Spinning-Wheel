import Link from 'next/link'
import { experiences, sections } from '@/data/portfolio'
import { Achievements } from '@/components/site/Achievements'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { tabHref } from '@/components/site/nav'
import { yearRange } from '@/components/site/format'

export const metadata = seoMeta.experience

export default function ExperiencePage() {
  return (
    <Shell active="experience">
      <Link href={tabHref('experience')} className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>{sections.experience.title}</h1>
        <p className="dek">{sections.experience.dek}</p>
      </div>

      {experiences.map((job) => (
        <article className="job" key={`${job.company}-${job.duration}`}>
          <div className="job-when">{yearRange(job.duration)}</div>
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
              {job.role} · {job.location} · {job.duration}
            </p>

            <Achievements items={job.achievements} />

            {job.tech && <p className="job-tech">{job.tech}</p>}
          </div>
        </article>
      ))}
    </Shell>
  )
}
