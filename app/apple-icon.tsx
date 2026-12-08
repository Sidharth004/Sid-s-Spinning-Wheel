import { faviconImage } from '@/lib/faviconImage'

/* Home-screen icon for iOS. Full square: iOS rounds the corners itself. */
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return faviconImage(180, { shaped: false })
}
