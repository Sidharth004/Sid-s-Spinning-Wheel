import Link from 'next/link'
import { sideQuests, sections } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { tabHref } from '@/components/site/nav'
import { ProjectCard } from '@/components/site/ProjectCard'

export const metadata = seoMeta.sideQuests

// Authored oldest-first in portfolio.ts; shown newest-first here.
const quests = [...sideQuests].reverse()

export default function SideQuestsPage() {
  return (
    <Shell active="side-quests" wide>
      <Link href={tabHref('side-quests')} className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>{sections.sideQuests.title}</h1>
        <p className="dek">{sections.sideQuests.dek}</p>
      </div>

      <div className="cards">
        {quests.map((quest) => (
          <ProjectCard key={quest.id} project={quest} />
        ))}
      </div>
    </Shell>
  )
}
