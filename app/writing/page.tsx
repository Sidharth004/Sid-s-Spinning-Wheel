import Link from 'next/link'
import { writing } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'

export const metadata = seoMeta.writing

const years = [...writing.professional].sort((a, b) => b.year - a.year)

export default function WritingPage() {
  return (
    <Shell active="writing">
      <Link href="/" className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>Writing</h1>
        <p className="dek">
          Research, explainers, and hot takes on crypto infrastructure, AI agents, and the occasional
          marketing lesson.
        </p>
      </div>

      <div className="entries">
        {years.map((group) => (
          <div className="entry-group" key={group.year}>
            <div className="entry-label">{group.year}</div>
            <div className="entry-rows">
              {group.blogs.map((blog) => (
                <a
                  className="entry"
                  key={blog.url}
                  href={blog.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="entry-title">{blog.title}</span>
                  <span className="entry-meta">{blog.label}</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <section className="sec">
        <div className="sec-head">
          <h2>Personal</h2>
        </div>
        <div className="entries">
          <div className="entry-group">
            <div className="entry-label" />
            <div className="entry-rows">
              {writing.personal.map((blog) => (
                <a
                  className="entry"
                  key={blog.url}
                  href={blog.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="entry-title">{blog.title}</span>
                  <span className="entry-meta">{blog.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
