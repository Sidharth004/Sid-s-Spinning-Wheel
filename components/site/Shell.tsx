import Link from 'next/link'

/* Shared chrome for every page of the minimal site.
   The 3D scene at /universe does not use this. */

export type NavKey = 'about' | 'experience' | 'writing' | 'side-quests' | 'growth-jams' | 'contact'

const navItems: { key: NavKey; href: string; label: string }[] = [
  { key: 'about', href: '/about', label: 'about' },
  { key: 'experience', href: '/experience', label: 'work' },
  { key: 'writing', href: '/writing', label: 'writing' },
  { key: 'side-quests', href: '/side-quests', label: 'quests' },
  { key: 'growth-jams', href: '/growth-jams', label: 'jams' },
  { key: 'contact', href: '/contact', label: 'contact' },
]

export function SiteHeader({ active, wide = false }: { active?: NavKey; wide?: boolean }) {
  return (
    <header className="topbar">
      <div className={`sitewrap${wide ? ' sitewrap--wide' : ''} topbar-inner`}>
        <Link href="/" className="brand">
          Sidharth Kumthekar
        </Link>
        <nav className="navlinks">
          {navItems.map((item) => (
            <Link key={item.key} href={item.href} data-active={active === item.key}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({ wide = false }: { wide?: boolean }) {
  const updated = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <footer className="footer">
      <div className={`sitewrap${wide ? ' sitewrap--wide' : ''} footer-inner`}>
        <span>Last updated {updated}</span>
        <span>
          <Link href="/universe">the old 3D version ↗</Link>
        </span>
      </div>
    </footer>
  )
}

export function Shell({
  children,
  active,
  wide = false,
}: {
  children: React.ReactNode
  active?: NavKey
  wide?: boolean
}) {
  return (
    <div className="page">
      <SiteHeader active={active} wide={wide} />
      <main className="page-body">
        <div className={`sitewrap${wide ? ' sitewrap--wide' : ''}`}>{children}</div>
      </main>
      <SiteFooter wide={wide} />
    </div>
  )
}
