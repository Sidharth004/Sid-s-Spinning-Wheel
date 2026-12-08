import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const alt = "Growth Playbooks — sidlovescrypto.xyz"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgImage({ title: "Growth Playbooks", lit: 5 })
}
