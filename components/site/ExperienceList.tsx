'use client'

import { useEffect, useState } from 'react'
import type { Experience } from '@/data/portfolio'
import { Achievements } from './Achievements'
import { yearRange } from './format'

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/* The current role runs from the end of the newest earlier role to the end
   of the whole stint: "Feb. 2024 – Aug. 2025" + "… – Present" → "Aug. 2025 – Present". */
const currentSince = (job: Experience) => {
  const end = (d: string) => d.split(/\s*[–—-]\s*/).pop()?.trim() ?? ''
  const from = end(job.earlierRoles?.[0]?.duration ?? '')
  return from ? `${from} – ${end(job.duration)}` : job.duration
}

/* Each role is a row that opens in place to show what was actually done
   there, so nobody has to leave the page and find their way back.
   The opened detail spans the full width under the row.
   Every detail stays in the DOM while closed (crawlable); only its height
   animates. An open role is mirrored in the URL hash (#role-push-chain), so
   a link can land on it already open. */
export function ExperienceList({ jobs }: { jobs: Experience[] }) {
  const ids = jobs.map((job) => `role-${slug(job.company)}`)
  const [open, setOpen] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (ids.includes(hash)) {
      setOpen(new Set([hash]))
      requestAnimationFrame(() =>
        document.getElementById(hash)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once on arrival
  }, [])

  const toggle = (id: string) => {
    const next = new Set(open)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setOpen(next)
    const url = new URL(window.location.href)
    url.hash = next.has(id) ? id : ''
    history.replaceState(history.state, '', url)
  }

  const allOpen = open.size === jobs.length

  return (
    <>
      <div className="entries xp">
        {jobs.map((job, i) => {
          const id = ids[i]
          const isOpen = open.has(id)
          return (
            <div className="entry-group xp-item" id={id} key={id} data-open={isOpen}>
              <div className="entry-label">{yearRange(job.duration)}</div>
              <div className="entry-rows">
                <button
                  type="button"
                  className="entry xp-toggle"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-detail`}
                  onClick={() => toggle(id)}
                >
                  <span className="entry-title">
                    {job.company}
                    <span className="entry-sub">
                      {/* a promotion reads as a short ladder, oldest first,
                          the same way the intro writes a career path */}
                      {[...(job.earlierRoles ?? [])].reverse().map((step) => (
                        <span className="xp-was" key={step.role}>
                          {step.role}
                          <span className="xp-up" aria-label="then">→</span>
                        </span>
                      ))}
                      <span className="xp-now">{job.role}</span>
                    </span>
                  </span>
                  <span className="entry-meta">{job.location}</span>
                  <span className="xp-icon" aria-hidden="true" />
                </button>

              </div>

              {/* the detail spans the whole row, date column included,
                  so the text uses the full width instead of a narrow strip */}
              <div className="xp-detail" id={`${id}-detail`} role="region" aria-label={job.company}>
                <div
                  className="xp-detail-inner"
                  // React 18 only passes inert through as a string attribute
                  {...((isOpen ? {} : { inert: '' }) as Record<string, string>)}
                >
                  <div className="xp-body">
                    {job.earlierRoles?.length ? (
                      <ol className="xp-ladder" aria-label="Roles here">
                        <li>
                          <span className="xp-ladder-role">{job.role}</span>
                          <span className="xp-ladder-when">{currentSince(job)}</span>
                        </li>
                        {job.earlierRoles.map((step) => (
                          <li key={step.role}>
                            <span className="xp-ladder-role">{step.role}</span>
                            <span className="xp-ladder-when">{step.duration}</span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    <p className="xp-meta">
                      {!job.earlierRoles?.length && <span>{job.duration}</span>}
                      {job.companyUrl && !job.earlierRoles?.length && (
                        <span aria-hidden="true">·</span>
                      )}
                      {job.companyUrl && (
                        <a className="xp-visit" href={job.companyUrl} target="_blank" rel="noopener noreferrer">
                          {job.company.replace(/\s*\(.*\)/, '')} <span className="xp-arrow" aria-hidden="true">↗</span>
                        </a>
                      )}
                    </p>
                    <Achievements items={job.achievements} />
                    {job.tech && <p className="job-tech">{job.tech}</p>}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="panel-foot">
        <button
          type="button"
          className="xp-all"
          onClick={() => {
            setOpen(allOpen ? new Set() : new Set(ids))
            const url = new URL(window.location.href)
            url.hash = ''
            history.replaceState(history.state, '', url)
          }}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
    </>
  )
}
