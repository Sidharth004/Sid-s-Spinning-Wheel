import type { Achievement } from '@/data/portfolio'

/* Achievements store their links as {text, url} pairs pointing at a phrase
   inside the sentence — splice them back into the sentence as real anchors. */
function AchievementLine({ achievement }: { achievement: Achievement }) {
  const links = achievement.links ?? []
  if (links.length === 0) return <>{achievement.text}</>

  const parts: React.ReactNode[] = []
  let rest = achievement.text
  let i = 0

  for (const link of links) {
    const at = rest.indexOf(link.text)
    if (at === -1) continue
    if (at > 0) parts.push(rest.slice(0, at))
    parts.push(
      <a key={i++} className="inline-link" href={link.url} target="_blank" rel="noopener noreferrer">
        {link.text}
      </a>
    )
    rest = rest.slice(at + link.text.length)
  }
  if (rest) parts.push(rest)

  return <>{parts}</>
}

export function Achievements({ items }: { items: Achievement[] }) {
  if (items.length === 0) return null
  return (
    <ul className="bullets">
      {items.map((achievement, i) => (
        <li key={i}>
          <AchievementLine achievement={achievement} />
        </li>
      ))}
    </ul>
  )
}
