import Link from 'next/link'
// import { milestones } from '@/data/portfolio'
// import { TimelineModal } from '@/components/timeline-modal'
import { seoMeta } from '@/data/seo'
import { Shell } from '@/components/site/Shell'

export const metadata = seoMeta.about

export default function AboutPage() {
  return (
    <Shell active="about">
      <Link href="/" className="backlink">
        <span className="arrow">←</span> index
      </Link>

      <div className="hero">
        <div className="hero-top">
          <img className="hero-photo" src="/profile_pic.jpeg" alt="Sidharth Kumthekar" />
          <div>
            <h1 className="hero-name">Hey, I&apos;m Sidharth</h1>
            <p className="hero-meta">Growth engineering · marketing · crypto</p>
          </div>
        </div>
      </div>

      <div className="prose">
        <p className="lead">Into Growth Engineering and Marketing. Love Crypto.</p>

        <p>
          I&apos;ve worked on campaigns and product initiatives reaching 10M+ impressions, supported
          products serving 250K+ Web3 users, crafted funnels converting ~100k$ in deposits in a few days
          (this was during the bear market).
        </p>

        <p>
          Developed AI pipelines during early GPT3.0 days and helped communicate infrastructure
          responsible for 100M+ notifications. A few of my written works have generated 50,000+ monthly
          views.
        </p>

        <p>
          Journey so far: technical content writing → content analyst &amp; seo → product management →
          growth marketer → growth lead.
        </p>

        <p>
          My background is in computer science, but much of my work has been around figuring out how
          complex crypto products can be positioned, distributed, and turned into products people
          actually want to use.
        </p>

        <p>
          Weekends are reserved for football! (few of my friends prefer to call it soccer, but thats fine
          :))
        </p>
      </div>

      {/* Retardness Timeline - temporarily hidden
      <div className="flex justify-center mt-10">
        <TimelineModal
          title="My Retardness Timeline"
          xAxisLabel="Timeline"
          yAxisLabel="Retardness"
          yAxisValues={['Beginning', 'Growing', 'Established', 'Advanced']}
          milestones={milestones}
          buttonText="My Retardness Timeline"
          buttonVariant="custom"
        />
      </div>
      */}

      <section className="sec">
        <div className="sec-head">
          <h2>Find me</h2>
          <Link className="seeall" href="/contact">
            all channels <span className="arrow">→</span>
          </Link>
        </div>
        <div className="socials">
          <a href="https://x.com/sidisgame" target="_blank" rel="noopener noreferrer" aria-label="X">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a href="https://t.me/sidisgame" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/sidharth-kumthekar04r-70772b1a7/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
            </svg>
          </a>
        </div>
      </section>
    </Shell>
  )
}
