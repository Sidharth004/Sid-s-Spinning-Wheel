import Link from 'next/link'
import { experiences, writing, sideQuests, growthJams, contact } from '@/data/portfolio'
import { Shell } from '@/components/site/Shell'
import { ProjectCard } from '@/components/site/ProjectCard'

const GITHUB_URL = 'https://github.com/Sidharth004'

// Newest professional pieces across all years, flattened for the index preview.
const latestWriting = [...writing.professional]
  .sort((a, b) => b.year - a.year)
  .flatMap((group) => group.blogs.map((blog) => ({ ...blog, year: group.year })))
  .slice(0, 5)

// Side quests are authored oldest-first; the site shows newest first.
const latestQuests = [...sideQuests].reverse().slice(0, 4)
const latestJams = growthJams.slice(0, 4)
const latestRoles = experiences.slice(0, 4)

export default function HomePage() {
  return (
    <Shell>
      <section className="hero">
        <div className="hero-top">
          <img className="hero-photo" src="/profile_pic.jpeg" alt="Sidharth Kumthekar" />
          <div>
            <h1 className="hero-name">Sidharth Kumthekar</h1>
            <p className="hero-meta">
              Growth Marketing Lead at{' '}
              <a href="https://x.com/PushChain" target="_blank" rel="noopener noreferrer">
                Push Chain
              </a>{' '}
              · Dubai, remote
            </p>
          </div>
        </div>

        <div className="prose">
          <p className="lead">Into growth engineering and marketing. Love crypto.</p>
          <p>
            I&apos;ve worked on campaigns and product initiatives reaching 10M+ impressions, supported
            products serving 250K+ Web3 users, and built funnels that converted ~$100k in deposits in a
            few days — during the bear market. A few of my{' '}
            <Link href="/writing">written works</Link> have generated 50,000+ monthly views.
          </p>
          <p>
            My background is in computer science, but most of my work has been figuring out how complex
            crypto products get positioned, distributed, and turned into things people actually use.{' '}
            <Link href="/about">More about me →</Link>
          </p>
        </div>
      </section>

      {/* ---- Now ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Now</h2>
        </div>
        <div className="prose">
          <p>
            Running growth at Push Chain — points programs, mainnet campaigns, ecosystem partnerships,
            and the research that explains the chain to everyone else.
          </p>
          <p>
            On the side: building{' '}
            <a href="https://easybd.vercel.app/" target="_blank" rel="noopener noreferrer">
              easyBD
            </a>
            , a lead-management bot for crypto BD teams, and clipping podcasts for{' '}
            <a href="https://raiku.com" target="_blank" rel="noopener noreferrer">
              Raiku
            </a>
            . Weekends are reserved for football.
          </p>
        </div>
      </section>

      {/* ---- Experience ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Experience</h2>
          <Link className="seeall" href="/experience">
            all {experiences.length} <span className="arrow">→</span>
          </Link>
        </div>
        <div className="rows">
          {latestRoles.map((job) => (
            <div className="row" key={job.company}>
              <div>
                {job.companyUrl ? (
                  <a className="row-co" href={job.companyUrl} target="_blank" rel="noopener noreferrer">
                    {job.company}
                  </a>
                ) : (
                  <span className="row-co">{job.company}</span>
                )}
                <span className="row-role">
                  {job.role} · {job.location}
                </span>
              </div>
              <span className="row-date">{job.duration}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Writing ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Writing</h2>
          <Link className="seeall" href="/writing">
            all pieces <span className="arrow">→</span>
          </Link>
        </div>
        <div className="wlist">
          {latestWriting.map((blog) => (
            <a
              className="witem"
              key={blog.url}
              href={blog.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="wyear">{blog.year}</span>
              <span className="wtitle">{blog.title}</span>
              <span className="wlabel">{blog.label}</span>
            </a>
          ))}
        </div>
      </section>

      {/* ---- Side Quests ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Side Quests</h2>
          <Link className="seeall" href="/side-quests">
            all {sideQuests.length} <span className="arrow">→</span>
          </Link>
        </div>
        <div className="cards">
          {latestQuests.map((quest) => (
            <ProjectCard key={quest.id} project={quest} />
          ))}
        </div>
      </section>

      {/* ---- Growth Jams ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Growth Jams</h2>
          <Link className="seeall" href="/growth-jams">
            all {growthJams.length} <span className="arrow">→</span>
          </Link>
        </div>
        <div className="cards">
          {latestJams.map((jam) => (
            <ProjectCard key={jam.id} project={jam} />
          ))}
        </div>
      </section>

      {/* ---- Elsewhere ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Elsewhere</h2>
          <Link className="seeall" href="/contact">
            contact <span className="arrow">→</span>
          </Link>
        </div>
        <div className="links">
          {Object.entries(contact).map(([key, info]) => (
            <a
              className="link-row"
              key={key}
              href={info.url}
              target={info.url.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
            >
              <span className="link-key">{key}</span>
              <span className="link-val">{info.value}</span>
            </a>
          ))}
          <a className="link-row" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <span className="link-key">GitHub</span>
            <span className="link-val">Sidharth004</span>
          </a>
        </div>
      </section>
    </Shell>
  )
}
