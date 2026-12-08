import Link from 'next/link'
import { NAV_KEYS, NAV_LABELS, tabHref, type NavKey } from './nav'
import { MeadowScenery, SkyScenery } from './Scenery'

/* Shared chrome for every page of the minimal site.
   The 3D scene at /universe does not use this. */

export type { NavKey }

/* Every nav item switches the index's tab (`/?tab=<key>`), on every page.
   Each dedicated page is still linked from the foot of its own panel. */
const navItems = NAV_KEYS.map((key) => ({ key, href: tabHref(key, { jump: true }), label: NAV_LABELS[key] }))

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

export function Shell({
  children,
  active,
  wide = false,
  scenery = false,
}: {
  children: React.ReactNode
  active?: NavKey
  wide?: boolean
  scenery?: boolean
}) {
  return (
    <div className={`page${scenery ? ' page--scenery' : ''}`}>
      <SiteHeader active={active} wide={wide} />
      <main className="page-body">
        {scenery && <SkyScenery />}
        <div className={`sitewrap${wide ? ' sitewrap--wide' : ''}`}>{children}</div>
      </main>
      {scenery && <MeadowScenery />}
    </div>
  )
}
