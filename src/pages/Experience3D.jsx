import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import PortfolioScene from "../components/three/PortfolioScene"
import { primaryBtn, ghostBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"
import { profile, skillGroups } from "../data/profile"
import { projectsData } from "../data/projects"

const modes = [
  { key: "core", label: "Inti" },
  { key: "skills", label: "Keahlian" },
  { key: "projects", label: "Project" },
  { key: "contact", label: "Kontak" },
]

const greetings = [
  "Halo! Saya Arif.",
  "Senang kamu mampir.",
  "Coba lihat tab Project, ya.",
  "Saya suka bikin game dan web.",
  "Ada ide? Ayo ngobrol.",
]

const total = projectsData.length

const panelClass =
  "pointer-events-auto max-w-md rounded-3xl border border-line bg-paper/90 p-4 backdrop-blur-xl sm:p-5 md:bg-paper/70 md:p-8"

const eyebrowClass =
  "flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent"

function Eyebrow({ children }) {
  return (
    <p className={eyebrowClass}>
      <span className="h-px w-8 bg-accent" />
      {children}
    </p>
  )
}

export default function Experience3D() {
  useDocumentTitle("Mode 3D")
  const navigate = useNavigate()
  const [mode, setMode] = useState("core")
  const [activeIndex, setActiveIndex] = useState(0)
  const [skill, setSkill] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [failed, setFailed] = useState(false)
  const [pokes, setPokes] = useState(0)

  const project = projectsData[activeIndex]

  const handleCharacterClick = useCallback(() => setPokes((count) => count + 1), [])

  const greeting =
    pokes === 0 ? "Klik karakternya untuk menyapa." : greetings[(pokes - 1) % greetings.length]

  const stepProject = useCallback((delta) => {
    setActiveIndex((index) => (index + delta + total) % total)
  }, [])

  const handleProjectClick = useCallback(
    (index, id) => {
      if (index === activeIndex) {
        navigate(`/projects/${id}`)
      } else {
        setActiveIndex(index)
      }
    },
    [activeIndex, navigate]
  )

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = e.target instanceof HTMLElement ? e.target.tagName : ""
      if (tag === "INPUT" || tag === "TEXTAREA") return

      const modeIndex = Number(e.key) - 1
      if (Number.isInteger(modeIndex) && modeIndex >= 0 && modeIndex < modes.length) {
        setMode(modes[modeIndex].key)
        return
      }
      if (mode === "projects") {
        if (e.key === "ArrowRight") stepProject(1)
        if (e.key === "ArrowLeft") stepProject(-1)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [mode, stepProject])

  if (failed) {
    return (
      <div className="fixed inset-0 z-40 flex flex-col items-start justify-center bg-paper px-6 md:px-16">
        <Eyebrow>Mode 3D</Eyebrow>
        <h1 className="mt-5 font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-7xl">
          Browser ini belum <em className="italic text-accent">mendukung WebGL.</em>
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted">
          Versi 3D butuh WebGL. Kamu tetap bisa melihat semua isi portofolio di versi biasa.
        </p>
        <Link to="/" className={`${primaryBtn} mt-10`}>
          Kembali ke versi biasa
        </Link>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-paper md:block">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 45%, rgb(var(--glow) / 0.22), transparent 62%)",
        }}
      />

      <div className="relative order-2 min-h-0 flex-1 md:absolute md:inset-0">
        <PortfolioScene
          mode={mode}
          activeIndex={activeIndex}
          onSkillHover={setSkill}
          onProjectClick={handleProjectClick}
          onCharacterClick={handleCharacterClick}
          onSkillSelect={setPinned}
          onError={() => setFailed(true)}
        />
      </div>

      <div className="pointer-events-none relative z-10 order-1 flex shrink-0 flex-col items-center gap-2 px-3 pt-3 pb-1 sm:gap-3 sm:p-4 md:absolute md:inset-x-0 md:top-0 md:flex-row md:justify-between">
        <Link
          to="/"
          className="pointer-events-auto rounded-full border border-line bg-paper/70 px-3.5 py-1.5 text-xs backdrop-blur-xl transition-colors hover:border-accent hover:text-accent sm:px-4 sm:py-2 sm:text-sm"
        >
          ← Versi biasa
        </Link>

        <nav
          aria-label="Mode 3D"
          className="pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-paper/70 p-1 backdrop-blur-xl"
        >
          {modes.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={mode === item.key}
              onClick={() => setMode(item.key)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors sm:px-4 sm:py-2 sm:text-sm ${
                mode === item.key
                  ? "bg-accent font-semibold text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <span aria-hidden="true" className="hidden w-32 md:block" />
      </div>

      <div className="pointer-events-none relative z-10 order-3 shrink-0 px-3 pb-[5.5rem] sm:px-4 sm:pb-24 md:absolute md:inset-x-10 md:bottom-24 md:px-0 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
          >
            {mode === "core" && (
              <div className={panelClass}>
                <Eyebrow>Mode 3D</Eyebrow>
                <h1 className="mt-2.5 font-display text-3xl font-medium leading-[1] tracking-tight sm:mt-4 sm:text-4xl md:text-6xl">
                  {profile.name}
                </h1>
                <p className="mt-3 hidden text-muted md:block">
                  {profile.role}. Gerakkan kursor untuk melihat sekeliling, lalu pilih tab di atas untuk menjelajah.
                </p>
                <p className="mt-2 font-mono text-xs text-accent sm:mt-3" aria-live="polite">
                  {greeting}
                </p>
                <button
                  type="button"
                  onClick={() => setMode("skills")}
                  className={`${primaryBtn} mt-4 sm:mt-6`}
                >
                  Mulai jelajah <span aria-hidden="true">→</span>
                </button>
              </div>
            )}

            {mode === "skills" && (
              <div className={panelClass}>
                <Eyebrow>Keahlian</Eyebrow>
                <h2 className="mt-4 font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">
                  Alat yang <em className="italic text-accent">saya pakai</em>
                </h2>
                <p className="mt-3 min-h-[3rem] text-muted" aria-live="polite">
                  {skill || pinned
                    ? `${(skill || pinned).name} · ${(skill || pinned).group} · ${(skill || pinned).level}`
                    : "Sentuh atau arahkan kursor ke bola yang mengorbit untuk melihat detailnya."}
                </p>
                <ul className="sr-only">
                  {skillGroups.flatMap((group) =>
                    group.skills.map((item) => (
                      <li key={`${group.title}-${item.name}`}>
                        {item.name}, {group.title}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}

            {mode === "projects" && (
              <div className={panelClass}>
                <Eyebrow>
                  Project {activeIndex + 1}/{total}
                </Eyebrow>
                <h2 className="mt-4 font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">
                  {project.name}
                </h2>
                <p className="mt-3 line-clamp-2 text-muted md:line-clamp-none">{project.desc}</p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    aria-label="Project sebelumnya"
                    onClick={() => stepProject(-1)}
                    className={`${ghostBtn} !px-4`}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Project berikutnya"
                    onClick={() => stepProject(1)}
                    className={`${ghostBtn} !px-4`}
                  >
                    →
                  </button>
                  <Link to={`/projects/${project.id}`} className={primaryBtn}>
                    Buka project <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            )}

            {mode === "contact" && (
              <div className={panelClass}>
                <Eyebrow>Kontak</Eyebrow>
                <h2 className="mt-4 font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">
                  Ayo <em className="italic text-accent">ngobrol.</em>
                </h2>
                <p className="mt-3 font-mono text-xs text-accent" aria-live="polite">
                  {greeting}
                </p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-3 inline-block break-all text-lg underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  {profile.email}
                </a>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/contact" className={primaryBtn}>
                    Pakai form
                  </Link>
                  {profile.socials.slice(0, 2).map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={ghostBtn}
                    >
                      {social.name} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="pointer-events-none absolute bottom-24 right-6 z-10 hidden max-w-[14rem] text-right font-mono text-[11px] leading-relaxed text-muted lg:block">
        Tombol 1-4 untuk pindah mode. Panah kiri dan kanan untuk memutar project.
      </p>
    </div>
  )
}
