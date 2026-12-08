import {
  profile,
  about,
  whatsNew,
  experiences,
  writing,
  sideQuests,
  growthPlaybooks,
  contactChannels,
} from '@/data/portfolio'
import { Shell } from '@/components/site/Shell'
import { ProjectCard } from '@/components/site/ProjectCard'
import { Tabs, type TabDef } from '@/components/site/Tabs'
import { resolveNav } from '@/components/site/nav'
import { AboutMore } from '@/components/site/AboutMore'
import { ExperienceList } from '@/components/site/ExperienceList'
import { RichText } from '@/components/site/RichText'
import { Socials } from '@/components/site/Socials'
import { WhatsNewList } from '@/components/site/WhatsNewList'
import { Portrait, normalizeStyle } from '@/components/site/Portrait'
import type { CSSProperties } from 'react'

/* All copy comes from data/content.json (edited at /admin in dev; saving it
   hot-reloads this page). */
function buildTabs(): TabDef[] {
  const writingYears = [...writing.professional].sort((a, b) => b.year - a.year)
  const writingCount =
    writing.professional.reduce((n, group) => n + group.blogs.length, 0) + writing.personal.length
  // Side quests are authored oldest-first; the site shows newest first.
  const quests = [...sideQuests].reverse()

  return [
    {
      key: 'experience',
      label: 'Experience',
      panel: <ExperienceList jobs={experiences} />,
    },
    {
      key: 'whats-new',
      label: "What's New",
      panel: <WhatsNewList items={whatsNew} />,
    },
    {
      key: 'writing',
      label: 'Writing',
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
            {writing.personal.length > 0 && (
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
            )}
          </div>
        </>
      ),
    },
    {
      key: 'side-quests',
      label: 'Side Quests',
      panel: (
        <>
          <div className="cards">
            {quests.map((quest) => (
              <ProjectCard key={quest.id} project={quest} />
            ))}
          </div>
        </>
      ),
    },
    {
      key: 'growth-playbooks',
      label: 'Growth Playbooks',
      panel: (
        <>
          <div className="cards">
            {growthPlaybooks.map((playbook) => (
              <ProjectCard key={playbook.id} project={playbook} />
            ))}
          </div>
        </>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      panel: (
        <div className="entries">
          {contactChannels.map((channel) => (
            <div className="entry-group" key={channel.label}>
              <div className="entry-label">{channel.label}</div>
              <div className="entry-rows">
                <a
                  className="entry"
                  href={channel.url}
                  target={channel.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                >
                  <span className="entry-title">{channel.value}</span>
                  <span className="entry-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ]
}

/* Glue the last two words so a line never ends on one stranded word
   (text-wrap: balance is ignored beside a float). */
const noWidow = (text: string) => text.replace(/ (\S+)$/, '\u00a0$1')

export default function HomePage({ searchParams }: { searchParams: { tab?: string } }) {
  const { tab, nav, aboutOpen } = resolveNav(searchParams.tab)
  const photo = normalizeStyle(profile.photoStyle)

  return (
    <Shell active={nav} scenery>
      {/* The name is already in the top bar, so the page opens with a face and
          a hello, set in the same type as everything else. The photo (framed
          from the admin) sits beside the text, which keeps to its own column;
          the rest of the story opens in place underneath, so nothing is said twice. */}
      <section className="hero intro" id="about">
        <div className="prose intro-text">
          {/* the contact icons sit in the quiet strip under the photo */}
          <div className="intro-side" data-side={photo.side} style={{ '--side-gap': `${photo.gap}rem` } as CSSProperties}>
            <Portrait src={profile.photo} alt={profile.name} style={profile.photoStyle} />
            <Socials className="intro-socials" />
          </div>
          <div className="intro-copy">
            <h1 className="hello">
              <span className="hello-hi">{profile.greeting}</span> {noWidow(profile.lead)}
            </h1>
            {profile.intro.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>

        <AboutMore initiallyOpen={aboutOpen}>
          <div className="prose">
            {about.paragraphs.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        </AboutMore>
      </section>

      <Tabs tabs={buildTabs()} activeKey={tab} />
    </Shell>
  )
}
