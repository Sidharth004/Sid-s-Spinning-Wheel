import { notFound } from 'next/navigation'
import { adminEnabled } from '@/lib/admin'
import { AdminApp } from '@/components/admin/AdminApp'
import './admin.css'

/* Local content editor. Exists only under `npm run dev`; a production build
   404s here, and its API refuses anything but localhost (see lib/admin.ts). */

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin · Sidharth Kumthekar',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  if (!adminEnabled) notFound()
  return <AdminApp />
}
