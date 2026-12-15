import { useState } from "react"
import { Link } from "react-router-dom"
import ProjectCard from "../components/ui/ProjectCard"
import { projectsData } from "../data/projects"
import useDocumentTitle from "../hooks/useDocumentTitle"

const tabs = [
  { key: "all", label: "Semua" },
  { key: "web", label: "Web" },
  { key: "game", label: "Game" },
]

export default function Projects() {
  useDocumentTitle("Project")
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("all")

  const q = query.trim().toLowerCase()
  const filtered = projectsData.filter((p) => {
    const matchTab = tab === "all" || p.section === tab
    const matchQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.tech.some((t) => t.toLowerCase().includes(q))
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
        Portofolio
      </p>

      <h1 className="mt-5 font-display text-6xl font-medium leading-[1] tracking-tight md:text-8xl [&_em]:italic [&_em]:text-accent">
        Semua <em>project</em>
      </h1>

      <p className="mt-6 max-w-xl text-lg text-muted">
        Kumpulan karya game dan web yang pernah saya buat.
      </p>

      <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full border px-5 py-2 text-sm transition-colors ${
                tab === t.key
                  ? "border-accent bg-accent text-paper font-semibold"
                  : "border-line text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {t.label} ({countFor(t.key)})
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="project-search" className="sr-only">
            Cari project
          </label>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau teknologi"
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
          Tidak ada project yang cocok.{" "}
          <Link to="/contact" className="text-accent underline underline-offset-4">
            Hubungi saya
          </Link>{" "}
          kalau mau diskusi.
        </p>
      )}
    </div>
  )
}
