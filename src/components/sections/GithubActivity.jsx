import { useEffect, useState } from "react"
import Section from "../ui/Section"
import Spotlight from "../ui/Spotlight"
import { ghostBtn } from "../ui/buttons"
import { profile } from "../../data/profile"

const CACHE_KEY = "github-activity-v1"
const CACHE_TTL = 10 * 60 * 1000

const readCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Date.now() - parsed.time < CACHE_TTL ? parsed.data : null
  } catch {
    return null
  }
}

const writeCache = (data) => {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data }))
  } catch {
    return
  }
}

const units = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
]

const timeAgo = (iso) => {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000
  const formatter = new Intl.RelativeTimeFormat("id", { numeric: "auto" })
  for (const [unit, seconds] of units) {
    if (Math.abs(diff) >= seconds) return formatter.format(Math.round(diff / seconds), unit)
  }
  return "baru saja"
}

const profileUrl = `https://github.com/${profile.githubUser}`

export default function GithubActivity() {
  const [state, setState] = useState(() => {
    const cached = readCache()
    return cached ? { status: "ready", data: cached } : { status: "loading" }
  })

  useEffect(() => {
    if (state.status !== "loading") return undefined

    const controller = new AbortController()
    const base = `https://api.github.com/users/${profile.githubUser}`

    const load = async () => {
      try {
        const [userRes, repoRes] = await Promise.all([
          fetch(base, { signal: controller.signal }),
          fetch(`${base}/repos?sort=updated&per_page=20`, { signal: controller.signal }),
        ])
        if (!userRes.ok || !repoRes.ok) throw new Error("github request failed")

        const [user, repos] = await Promise.all([userRes.json(), repoRes.json()])
        const data = {
          repos: user.public_repos,
          followers: user.followers,
          since: new Date(user.created_at).getFullYear(),
          latest: repos
            .filter((r) => !r.fork)
            .slice(0, 6)
            .map((r) => ({
              id: r.id,
              name: r.name,
              url: r.html_url,
              description: r.description,
              language: r.language,
              stars: r.stargazers_count,
              updatedAt: r.pushed_at || r.updated_at,
            })),
        }

        writeCache(data)
        setState({ status: "ready", data })
      } catch (error) {
        if (error.name !== "AbortError") setState({ status: "error" })
      }
    }

    load()
    return () => controller.abort()
  }, [state.status])

  const stats =
    state.status === "ready"
      ? [
          { label: "repo publik", value: state.data.repos },
          { label: "pengikut", value: state.data.followers },
          { label: "di GitHub sejak", value: state.data.since },
        ]
      : []

  return (
    <Section
      id="github"
      index="03"
      eyebrow="Open source"
      title={
        <>
          Aktivitas <em>di GitHub</em>
        </>
      }
      description="Repo terbaru yang saya kerjakan, diambil langsung dari GitHub."
    >
      {state.status === "loading" && (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <li
              key={n}
              className="h-40 animate-pulse rounded-2xl border border-line bg-panel/60"
            />
          ))}
        </ul>
      )}

      {state.status === "error" && (
        <div className="rounded-2xl border border-line bg-panel/60 p-8 text-center">
          <p className="text-muted">
            Data GitHub belum bisa dimuat sekarang. Kamu tetap bisa melihat semua repo langsung di profil saya.
          </p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${ghostBtn} mt-6`}
          >
            Buka profil GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}

      {state.status === "ready" && (
        <>
          <dl className="mb-10 grid grid-cols-3 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse border-t border-line pt-4">
                <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                <dd className="font-display text-4xl font-medium md:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          {state.data.latest.length > 0 ? (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {state.data.latest.map((repo) => (
                <li key={repo.id}>
                  <Spotlight className="h-full rounded-2xl">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full flex-col rounded-2xl border border-line bg-panel/60 p-6 backdrop-blur transition-colors hover:border-accent/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="break-all font-mono text-sm text-accent">
                          {repo.name}
                        </span>
                        <span aria-hidden="true" className="text-muted">
                          ↗
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 flex-1 text-sm text-muted">
                        {repo.description || "Belum ada deskripsi."}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
                        {repo.language && (
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-accent" />
                            {repo.language}
                          </span>
                        )}
                        <span>★ {repo.stars}</span>
                        <span>{timeAgo(repo.updatedAt)}</span>
                      </div>
                    </a>
                  </Spotlight>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Belum ada repo publik untuk ditampilkan.</p>
          )}

          <div className="mt-10 flex justify-center">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={ghostBtn}
            >
              Lihat profil GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </>
      )}
    </Section>
  )
}
