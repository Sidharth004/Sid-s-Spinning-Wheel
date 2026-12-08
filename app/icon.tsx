import { faviconImage } from '@/lib/faviconImage'

/* The browser-tab icon: the profile photo, framed in the admin under
   Search & sharing → Favicon. /favicon.ico is rewritten here too. */
export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default function Icon() {
  return faviconImage(64, { shaped: true })
}
