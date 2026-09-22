import Link from 'next/link'
import { experiences, writing, sideQuests, growthJams, contact } from '@/data/portfolio'
import { Shell } from '@/components/site/Shell'
import { ProjectCard } from '@/components/site/ProjectCard'
import { yearRange } from '@/components/site/format'

const GITHUB_URL = 'https://github.com/Sidharth004'

// Three most recent years of writing on the index; the rest live on /writing.
const writingYears = [...writing.professional].sort((a, b) => b.year - a.year).slice(0, 3)
const writingCount =
  writing.professional.reduce((n, group) => n + group.blogs.length, 0) + writing.personal.length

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
              </a>
              , in Dubai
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
        <div className="entries">
          {latestRoles.map((job) => (
            <div className="entry-group" key={`${job.company}-${job.duration}`}>
              <div className="entry-label">{yearRange(job.duration)}</div>
              <div className="entry-rows">
                <a
                  className="entry"
                  href={job.companyUrl ?? '/experience'}
                  target={job.companyUrl ? '_blank' : undefined}
                  rel="noopener noreferrer"
                >
                  <span className="entry-title">
                    {job.company}
                    <span className="entry-sub">{job.role}</span>
                  </span>
                  <span className="entry-meta">{job.location}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Writing ---- */}
      <section className="sec">
        <div className="sec-head">
          <h2>Writing</h2>
          <Link className="seeall" href="/writing">
            all {writingCount} <span className="arrow">→</span>
          </Link>
        </div>
        <div className="entries">
          {writingYears.map((group) => (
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
        </div>
        <div className="entries">
          {Object.entries(contact).map(([key, info]) => (
            <div className="entry-group" key={key}>
              <div className="entry-label">{key}</div>
              <div className="entry-rows">
                <a
                  className="entry"
                  href={info.url}
                  target={info.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                >
                  <span className="entry-title">{info.value}</span>
                </a>
              </div>
            </div>
          ))}
          <div className="entry-group">
            <div className="entry-label">GitHub</div>
            <div className="entry-rows">
              <a className="entry" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <span className="entry-title">Sidharth004</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
