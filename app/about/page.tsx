import Link from 'next/link'
import { about, profile } from '@/data/portfolio'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'
import { tabHref } from '@/components/site/nav'
import { RichText } from '@/components/site/RichText'
import { Socials } from '@/components/site/Socials'

export const metadata = seoMeta.about

/* The retardness timeline (TimelineModal + milestones) used to sit below the
   prose here; it is still hidden. See git history before 2026-12 to restore. */

export default function AboutPage() {
  return (
    <Shell active="about">
      <Link href={tabHref('about')} className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="hero">
        <div className="hero-top">
          <img className="hero-photo" src={profile.photo} alt={profile.name} />
          <div>
            <h1 className="hero-name">{about.title}</h1>
            <p className="hero-meta">{about.meta}</p>
          </div>
        </div>
      </div>

      <div className="prose">
        <p className="lead">{about.lead}</p>
        {/* the home page splits this into intro + "more about me"; here it's one read */}
        {[...profile.intro, ...about.paragraphs].map((p, i) => (
          <p key={i}>
            <RichText text={p} />
          </p>
        ))}
      </div>

      <section className="sec">
        <div className="sec-head">
          <h2>Find me</h2>
          <Link className="seeall" href={tabHref('contact')}>
            all channels <span className="arrow">↗</span>
          </Link>
        </div>
        <Socials />
      </section>
    </Shell>
  )
}
