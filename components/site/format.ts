/* "Feb. 2024 – Present" -> "2024 – now";  "May. 2023 – Nov. 2023" -> "2023" */
export function yearRange(duration: string): string {
  const years = duration.match(/\d{4}/g) ?? []
  const start = years[0] ?? duration
  const end = /present/i.test(duration) ? 'now' : years[years.length - 1] ?? ''
  return end && end !== start ? `${start} – ${end}` : start
}
