import Link from 'next/link'
import { growthPlaybooks, sections } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { tabHref } from '@/components/site/nav'
import { ProjectCard } from '@/components/site/ProjectCard'

export const metadata = seoMeta.growthPlaybooks

export default function GrowthPlaybooksPage() {
  return (
    <Shell active="growth-playbooks" wide>
      <Link href={tabHref('growth-playbooks')} className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>{sections.growthPlaybooks.title}</h1>
        <p className="dek">{sections.growthPlaybooks.dek}</p>
      </div>

      <div className="cards">
        {growthPlaybooks.map((playbook) => (
          <ProjectCard key={playbook.id} project={playbook} />
        ))}
      </div>
    </Shell>
  )
}
