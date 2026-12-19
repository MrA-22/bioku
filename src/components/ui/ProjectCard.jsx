import { useState } from "react"
import { Link } from "react-router-dom"
import Spotlight from "./Spotlight"
import useLanguage from "../../hooks/useLanguage"

const glow = {
  backgroundImage:
    "radial-gradient(circle at 50% 0%, rgb(var(--accent) / 0.22), transparent 65%)",
}

export default function ProjectCard({ project, featured = false }) {
  const { lang } = useLanguage()
  const [thumbFailed, setThumbFailed] = useState(false)
  const [portrait, setPortrait] = useState(false)
  const thumb = project.cover || project.images?.[0]?.url
  const desc = lang === "en" ? project.descEn || project.desc : project.desc

  const handleLoad = (e) => {
    setPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)
  }

  return (
    <Spotlight className="h-full rounded-3xl">
      <Link
        to={`/projects/${project.id}`}
        className="group relative block h-full overflow-hidden rounded-3xl border border-line bg-panel/60 backdrop-blur transition-colors duration-500 hover:border-accent/60"
      >
        <div
          className={`relative overflow-hidden bg-panel ${
            featured ? "aspect-[16/8]" : "aspect-[16/10]"
          } ${portrait ? "flex items-end justify-center px-10 pt-8" : ""}`}
          style={portrait ? glow : undefined}
        >
          {thumb && !thumbFailed ? (
            <img
              src={thumb}
              alt={project.name}
              loading="lazy"
              onLoad={handleLoad}
              onError={() => setThumbFailed(true)}
              className={
                portrait
                  ? "h-full w-auto rounded-t-2xl border border-b-0 border-line object-cover object-top shadow-2xl transition-transform duration-700 group-hover:-translate-y-2"
                  : "h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              }
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={glow}
            >
              <span className="font-display text-8xl text-accent/70">
                {project.name.charAt(0)}
              </span>
            </div>
          )}

          {!portrait && (
            <div className="absolute inset-0 bg-gradient-to-t from-paper/70 to-transparent" />
          )}

          <div className="absolute left-4 top-4 flex gap-2">
            <span className="rounded-full border border-line bg-paper/70 px-3 py-1 font-mono text-xs backdrop-blur">
              {project.section}
            </span>
            {project.year && (
              <span className="rounded-full border border-line bg-paper/70 px-3 py-1 font-mono text-xs text-muted backdrop-blur">
                {project.year}
              </span>
            )}
            {project.demoUrl && (
              <span className="rounded-full border border-accent/50 bg-paper/70 px-3 py-1 font-mono text-xs text-accent backdrop-blur">
                live
              </span>
            )}
          </div>

          <span className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-line bg-paper/70 backdrop-blur transition duration-500 group-hover:-rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
            →
          </span>
        </div>

        <div className="p-6 md:p-7">
          <h3
            className={`font-display font-medium tracking-tight ${
              featured ? "text-4xl md:text-5xl" : "text-3xl"
            }`}
          >
            {project.name}
          </h3>

          <p className="mt-3 max-w-xl text-muted">{desc}</p>

          {project.tech.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted"
                >
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </Spotlight>
  )
}
