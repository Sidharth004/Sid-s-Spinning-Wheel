import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const alt = "Writing — sidlovescrypto.xyz"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgImage({ title: "Writing", lit: 0 })
}
