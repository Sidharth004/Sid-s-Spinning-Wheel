import Link from 'next/link'
import { experiences, writing, sideQuests, growthJams, contact } from '@/data/portfolio'
import { Shell } from '@/components/site/Shell'
import { ProjectCard } from '@/components/site/ProjectCard'
import { Tabs, type TabDef } from '@/components/site/Tabs'
import { yearRange } from '@/components/site/format'

const GITHUB_URL = 'https://github.com/Sidharth004'

const writingYears = [...writing.professional].sort((a, b) => b.year - a.year)
const writingCount =
  writing.professional.reduce((n, group) => n + group.blogs.length, 0) + writing.personal.length

// Side quests are authored oldest-first; the site shows newest first.
const quests = [...sideQuests].reverse()

const channels = [
  ...Object.entries(contact).map(([key, info]) => ({ key, value: info.value, url: info.url })),
  { key: 'GitHub', value: 'Sidharth004', url: GITHUB_URL },
]

function PanelFoot({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="panel-foot">
      <Link href={href}>
        {children} <span className="arrow">→</span>
      </Link>
    </div>
  )
}

const tabs: TabDef[] = [
  {
    key: 'experience',
    label: 'Experience',
    count: experiences.length,
    panel: (
      <>
        <div className="entries">
          {experiences.map((job) => (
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
        <PanelFoot href="/experience">What I actually did in each role</PanelFoot>
      </>
    ),
  },
  {
    key: 'writing',
    label: 'Writing',
    count: writingCount,
    panel: (
      <>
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
          <div className="entry-group">
            <div className="entry-label">Personal</div>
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
        <PanelFoot href="/writing">Writing on its own page</PanelFoot>
      </>
    ),
  },
  {
    key: 'side-quests',
    label: 'Side Quests',
    count: sideQuests.length,
    panel: (
      <>
        <div className="cards">
          {quests.map((quest) => (
            <ProjectCard key={quest.id} project={quest} />
          ))}
        </div>
        <PanelFoot href="/side-quests">Side quests on their own page</PanelFoot>
      </>
    ),
  },
  {
    key: 'growth-jams',
    label: 'Growth Jams',
    count: growthJams.length,
    panel: (
      <>
        <div className="cards">
          {growthJams.map((jam) => (
            <ProjectCard key={jam.id} project={jam} />
          ))}
        </div>
        <PanelFoot href="/growth-jams">Growth jams on their own page</PanelFoot>
      </>
    ),
  },
  {
    key: 'contact',
    label: 'Contact',
    panel: (
      <div className="entries">
        {channels.map((channel) => (
          <div className="entry-group" key={channel.key}>
            <div className="entry-label">{channel.key}</div>
            <div className="entry-rows">
              <a
                className="entry"
                href={channel.url}
                target={channel.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                <span className="entry-title">{channel.value}</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    ),
  },
]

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
            Right now I run growth at Push Chain — points programs, mainnet campaigns, ecosystem
            partnerships, and the research that explains the chain to everyone else. On the side:{' '}
            <a href="https://easybd.vercel.app/" target="_blank" rel="noopener noreferrer">
              easyBD
            </a>
            , a lead-management bot for crypto BD teams. Weekends are for football.{' '}
            <Link href="/about">More about me →</Link>
          </p>
        </div>
      </section>

      <Tabs tabs={tabs} defaultKey="experience" />
    </Shell>
  )
}
