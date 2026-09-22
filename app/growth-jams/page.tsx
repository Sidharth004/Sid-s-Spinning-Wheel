import Link from 'next/link'
import { growthJams } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { ProjectCard } from '@/components/site/ProjectCard'

export const metadata = seoMeta.growthJams

export default function GrowthJamsPage() {
  return (
    <Shell active="growth-jams" wide>
      <Link href="/" className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="pagehead">
        <h1>Growth Jams</h1>
        <p className="dek">
          Unsolicited growth and marketing teardowns for projects I like. Written for fun, shared openly.
        </p>
      </div>

      <div className="cards">
        {growthJams.map((jam) => (
          <ProjectCard key={jam.id} project={jam} />
        ))}
      </div>
    </Shell>
  )
}
