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

      <section className="sec" style={{ marginTop: 0 }}>
        <div className="sec-head">
          <h2>Work</h2>
        </div>
        {years.map((group) => (
          <div key={group.year}>
            <p className="year-head">{group.year}</p>
            <div className="wlist">
              {group.blogs.map((blog) => (
                <a
                  className="witem"
                  key={blog.url}
                  href={blog.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="wtitle">{blog.title}</span>
                  <span className="wlabel">{blog.label}</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="sec">
        <div className="sec-head">
          <h2>Personal</h2>
        </div>
        <div className="wlist">
          {writing.personal.map((blog) => (
            <a className="witem" key={blog.url} href={blog.url} target="_blank" rel="noopener noreferrer">
              <span className="wtitle">{blog.title}</span>
              <span className="wlabel">{blog.label}</span>
            </a>
          ))}
        </div>
      </section>
    </Shell>
  )
}
