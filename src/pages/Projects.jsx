import { useState } from "react"
import { Link } from "react-router-dom"
import ProjectCard from "../components/ui/ProjectCard"
import { projectsData } from "../data/projects"
import useDocumentTitle from "../hooks/useDocumentTitle"
import useLanguage from "../hooks/useLanguage"

export default function Projects() {
  const { lang, t } = useLanguage()
  useDocumentTitle(t.nav.projects)
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("all")

  const tabs = [
    { key: "all", label: t.projects.tabs.all },
    { key: "web", label: t.projects.tabs.web },
    { key: "game", label: t.projects.tabs.game },
  ]

  const q = query.trim().toLowerCase()
  const filtered = projectsData.filter((p) => {
    const desc = lang === "en" ? p.descEn || p.desc : p.desc
    const matchTab = tab === "all" || p.section === tab
    const matchQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      desc.toLowerCase().includes(q) ||
      p.tech.some((tech) => tech.toLowerCase().includes(q))
    return matchTab && matchQuery
  })

  const countFor = (key) =>
    key === "all"
      ? projectsData.length
      : projectsData.filter((p) => p.section === key).length

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-20 md:pt-28">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
        <span className="h-px w-8 bg-accent" />
        {t.projects.eyebrow}
      </p>

      <h1 className="mt-5 font-display text-6xl font-medium leading-[1] tracking-tight md:text-8xl [&_em]:italic [&_em]:text-accent">
        {t.projects.titleStart}
        <em>{t.projects.titleEm}</em>
      </h1>

      <p className="mt-6 max-w-xl text-lg text-muted">{t.projects.desc}</p>

      <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`rounded-full border px-5 py-2 text-sm transition-colors ${
                tab === item.key
                  ? "border-accent bg-accent font-semibold text-paper"
                  : "border-line text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {item.label} ({countFor(item.key)})
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="project-search" className="sr-only">
            {t.projects.searchLabel}
          </label>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.projects.searchPlaceholder}
            className="w-full rounded-full border border-line bg-panel/60 px-5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent md:w-72"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-20 text-center text-muted">
          {t.projects.emptyBefore}
          <Link to="/contact" className="text-accent underline underline-offset-4">
            {t.projects.emptyLink}
          </Link>
          {t.projects.emptyAfter}
        </p>
      )}
    </div>
  )
}
