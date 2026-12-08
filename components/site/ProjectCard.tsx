type Project = {
  id: string
  title: string
  description: string
  image: string | null
  ctaText: string
  ctaLink: string
}

/* Card used by both Side Quests and Growth Playbooks — image on top,
   title, description, then the CTA as a plain text link. */
export function ProjectCard({ project }: { project: Project }) {
  const src = project.image
    ? project.image.startsWith('/')
      ? project.image
      : `/${project.image}`
    : null

  return (
    <article className="card">
      <a href={project.ctaLink} target="_blank" rel="noopener noreferrer" aria-label={project.title}>
        <div className={`card-frame${src ? '' : ' card-frame--empty'}`}>
          {src ? <img src={src} alt={project.title} loading="lazy" /> : <span>no image</span>}
        </div>
      </a>
      <h3 className="card-title">{project.title}</h3>
      <p className="card-desc">{project.description}</p>
      <a className="card-cta" href={project.ctaLink} target="_blank" rel="noopener noreferrer">
        {project.ctaText} <span className="arrow">↗</span>
      </a>
    </article>
  )
}
