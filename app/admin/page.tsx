import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { adminEnabled, isLocalHost } from '@/lib/admin'
import { AdminApp } from '@/components/admin/AdminApp'
import './admin.css'

/* Local content editor. Exists only under `npm run dev` and only at
   localhost; a production build 404s here, and its API refuses anything but
   localhost (see lib/admin.ts). Saving also publishes (lib/publish.ts). */

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin · Sidharth Kumthekar',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  // dev server only, and only from this machine: `next dev` also listens on
  // the network, so another device on the same Wi-Fi gets a 404 here too
  if (!adminEnabled || !isLocalHost(headers().get('host'))) notFound()
  return <AdminApp />
}
