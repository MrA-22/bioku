import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import PortfolioScene from "../components/three/PortfolioScene"
import { primaryBtn, ghostBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"
import useLanguage from "../hooks/useLanguage"
import { profile, skillGroups } from "../data/profile"
import { projectsData } from "../data/projects"

const modeKeys = ["core", "skills", "projects", "contact"]
const moodPresets = [
  { key: "space", dot: "#d6b378" },
  { key: "solar", dot: "#f59e0b" },
  { key: "galaxy", dot: "#a78bfa" },
]
const cameraKeys = ["hero", "cinema", "low", "top"]
const accessoryKeys = ["none", "glasses", "visor"]
const total = projectsData.length
const groupColors = {
  Game: "#d6b378",
  "Web frontend": "#5dd6c4",
  Backend: "#a78bfa",
}

const panelClass =
  "pointer-events-auto w-full max-w-md rounded-3xl border border-line bg-paper/95 p-4 shadow-2xl shadow-black/25 sm:p-5 md:p-6"

const chipClass = (active) =>
  `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
    active
      ? "border-accent bg-accent font-semibold text-paper"
      : "border-line bg-panel/70 text-muted hover:border-accent/60 hover:text-ink"
  }`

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
  const { lang, t } = useLanguage()
  useDocumentTitle(t.exp3d.title)
  const navigate = useNavigate()
  const [mode, setMode] = useState("core")
  const [activeIndex, setActiveIndex] = useState(0)
  const [skill, setSkill] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [paused, setPaused] = useState(false)
  const [groupFilter, setGroupFilter] = useState("all")
  const [mood, setMood] = useState("space")
  const [accessory, setAccessory] = useState("none")
  const [cameraMode, setCameraMode] = useState("hero")
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [hudOpen, setHudOpen] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)
  const [waveSignal, setWaveSignal] = useState(0)
  const [overdriveSignal, setOverdriveSignal] = useState(0)
  const [failed, setFailed] = useState(false)
  const [pokes, setPokes] = useState(0)

  const modes = modeKeys.map((key) => ({ key, label: t.exp3d.modes[key] }))
  const project = projectsData[activeIndex]
  const projectDesc = lang === "en" ? project.descEn || project.desc : project.desc
  const activeSkill = skill || pinned

  const handleCharacterClick = useCallback(() => setPokes((count) => count + 1), [])

  const handlePropClick = useCallback((targetMode) => {
    if (modeKeys.includes(targetMode)) setMode(targetMode)
  }, [])

  const triggerWave = useCallback(() => {
    setWaveSignal((n) => n + 1)
    setPokes((count) => count + 1)
  }, [])

  const triggerOverdrive = useCallback(() => {
    setOverdriveSignal((n) => n + 1)
  }, [])

  const triggerReset = useCallback(() => {
    setCameraMode("hero")
    setResetSignal((n) => n + 1)
  }, [])

  const cycleMood = useCallback(() => {
    setMood((current) => {
      const idx = moodPresets.findIndex((item) => item.key === current)
      return moodPresets[(idx + 1) % moodPresets.length].key
    })
  }, [])

  const greeting =
    pokes === 0
      ? t.exp3d.defaultGreeting
      : t.exp3d.greetings[(pokes - 1) % t.exp3d.greetings.length]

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
      if (Number.isInteger(modeIndex) && modeIndex >= 0 && modeIndex < modeKeys.length) {
        setMode(modeKeys[modeIndex])
        return
      }
      if (e.code === "Space" && mode === "skills") {
        e.preventDefault()
        setPaused((p) => !p)
        return
      }
      if (mode === "projects") {
        if (e.key === "ArrowRight") stepProject(1)
        if (e.key === "ArrowLeft") stepProject(-1)
      }
      if (e.key === "h" || e.key === "H") {
        setHudOpen((open) => !open)
        return
      }
      if (e.key === "e" || e.key === "E") {
        triggerOverdrive()
        return
      }
      if (e.key === "t" || e.key === "T") {
        cycleMood()
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [mode, stepProject, triggerOverdrive, cycleMood])

  if (failed) {
    return (
      <div className="fixed inset-0 z-40 flex flex-col items-start justify-center bg-paper px-6 md:px-16">
        <Eyebrow>{t.exp3d.title}</Eyebrow>
        <h1 className="mt-5 font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-7xl">
          {t.exp3d.noWebglStart}
          <em className="italic text-accent">{t.exp3d.noWebglEm}</em>
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted">{t.exp3d.noWebglDesc}</p>
        <Link to="/" className={`${primaryBtn} mt-10`}>
          {t.exp3d.noWebglBtn}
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
            "radial-gradient(ellipse at 50% 44%, rgb(var(--glow) / 0.24), transparent 60%)",
        }}
      />

      <div className="relative order-2 min-h-0 flex-1 md:absolute md:inset-0">
        <PortfolioScene
          mode={mode}
          activeIndex={activeIndex}
          paused={paused}
          groupFilter={groupFilter}
          mood={mood}
          accessory={accessory}
          cameraMode={cameraMode}
          soundEnabled={soundEnabled}
          greetingText={pokes > 0 ? greeting : ""}
          resetSignal={resetSignal}
          waveSignal={waveSignal}
          overdriveSignal={overdriveSignal}
          onSkillHover={setSkill}
          onProjectClick={handleProjectClick}
          onProjectStep={stepProject}
          onPropClick={handlePropClick}
          onCharacterClick={handleCharacterClick}
          onSkillSelect={setPinned}
          onError={() => setFailed(true)}
        />
      </div>

      {/* Top HUD */}
      <div className="pointer-events-none relative z-10 order-1 flex shrink-0 flex-col items-center gap-2 px-3 pb-1 pt-3 sm:gap-2.5 sm:p-4 md:absolute md:inset-x-0 md:top-0 md:flex-row md:items-center md:justify-between">
        <Link
          to="/"
          className="pointer-events-auto rounded-full border border-line bg-paper/90 px-3.5 py-1.5 text-xs transition-colors hover:border-accent hover:text-accent sm:px-4 sm:py-2 sm:text-sm"
        >
          {t.exp3d.back}
        </Link>

        <nav
          aria-label={t.exp3d.title}
          className="pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-paper/90 p-1"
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

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={triggerOverdrive}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-accent bg-accent/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-accent transition-colors hover:bg-accent hover:text-paper sm:px-3.5 sm:py-2"
          >
            <span aria-hidden="true">⚡</span>
            <span>{t.exp3d.overdrive}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((on) => !on)}
            aria-pressed={soundEnabled}
            title={soundEnabled ? t.exp3d.soundOn : t.exp3d.soundOff}
            aria-label={soundEnabled ? t.exp3d.soundOn : t.exp3d.soundOff}
            className={`inline-flex items-center justify-center rounded-full border px-2.5 py-1.5 font-mono text-[11px] transition-colors sm:px-3 sm:py-2 ${
              soundEnabled
                ? "border-accent bg-accent font-semibold text-paper"
                : "border-line bg-paper/90 text-muted hover:border-accent hover:text-accent"
            }`}
          >
            <span aria-hidden="true">{soundEnabled ? "🔊" : "🔇"}</span>
          </button>

          <button
            type="button"
            onClick={triggerReset}
            title={t.exp3d.resetView}
            aria-label={t.exp3d.resetView}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-paper/90 px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent sm:px-3.5 sm:py-2"
          >
            <span aria-hidden="true">↺</span>
            <span className="hidden xl:inline">{t.exp3d.resetView}</span>
          </button>

          <button
            type="button"
            onClick={() => setHudOpen((open) => !open)}
            aria-expanded={hudOpen}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper/90 px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent sm:px-3.5 sm:py-2"
          >
            {hudOpen ? t.exp3d.hideHud : t.exp3d.showHud}
          </button>
        </div>
      </div>

      {/* Dedicated 3D Theme Switcher Bar */}
      <div className="pointer-events-none relative z-10 order-1 flex shrink-0 justify-center px-3 pb-1.5 md:absolute md:inset-x-0 md:top-[4.35rem] md:px-4 md:pb-0">
        <div
          role="group"
          aria-label={t.exp3d.themeLabel}
          className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-paper/90 p-1 shadow-lg shadow-black/20"
        >
          <span className="hidden pl-2.5 pr-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline">
            {t.exp3d.themeLabel}
          </span>
          {moodPresets.map((item) => {
            const active = mood === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setMood(item.key)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] transition-colors sm:px-3.5 sm:py-1.5 ${
                  active
                    ? "bg-accent font-semibold text-paper"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full border border-black/15"
                  style={{ backgroundColor: item.dot }}
                />
                <span>{t.exp3d.moods[item.key]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="pointer-events-none relative z-10 order-3 shrink-0 px-3 pb-[5.25rem] sm:px-4 sm:pb-24 md:absolute md:bottom-24 md:left-8 md:right-8 md:px-0 md:pb-0">
        <AnimatePresence mode="wait">
          {hudOpen && (
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.28 }}
          >
            {mode === "core" && (
              <div className={panelClass}>
                <Eyebrow>{t.exp3d.title}</Eyebrow>
                <h1 className="mt-2.5 font-display text-3xl font-medium leading-[1] tracking-tight sm:mt-3 sm:text-4xl md:text-5xl">
                  {profile.name}
                </h1>
                <p className="mt-2 hidden text-sm text-muted md:block">
                  {profile.role}. {t.exp3d.coreHint}
                </p>
                <p className="mt-2 font-mono text-xs text-accent" aria-live="polite">
                  {greeting}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode("skills")}
                    className={`${primaryBtn} !px-5 !py-2.5 text-sm`}
                  >
                    {t.exp3d.startExplore} <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={triggerWave}
                    className={`${ghostBtn} !px-4 !py-2.5 text-sm`}
                  >
                    {t.exp3d.waveBtn}
                  </button>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                  {accessoryKeys.map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={accessory === key}
                      onClick={() => setAccessory(key)}
                      className={chipClass(accessory === key)}
                    >
                      {t.exp3d.accessories[key]}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                    {t.exp3d.camLabel}
                  </span>
                  {cameraKeys.map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={cameraMode === key}
                      onClick={() => setCameraMode(key)}
                      className={chipClass(cameraMode === key)}
                    >
                      {t.exp3d.cams[key]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === "skills" && (
              <div className={panelClass}>
                <div className="flex items-center justify-between gap-3">
                  <Eyebrow>{t.exp3d.modes.skills}</Eyebrow>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className={chipClass(paused)}
                  >
                    {paused ? `▶ ${t.exp3d.resumeOrbit}` : `❚❚ ${t.exp3d.pauseOrbit}`}
                  </button>
                </div>

                <h2 className="mt-3 font-display text-2xl font-medium leading-[1.08] tracking-tight sm:text-3xl md:text-4xl">
                  {t.exp3d.skillsStart}
                  <em className="italic text-accent">{t.exp3d.skillsEm}</em>
                </h2>

                <div className="mt-3 flex min-h-[2.4rem] items-center gap-2.5 text-sm text-muted" aria-live="polite">
                  {activeSkill ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: activeSkill.color || groupColors[activeSkill.group] || "#d6b378" }}
                      />
                      <span className="font-medium text-ink">{activeSkill.name}</span>
                      <span>
                        · {activeSkill.group} · {activeSkill.level}
                      </span>
                    </>
                  ) : (
                    <span>{t.exp3d.skillsHint}</span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGroupFilter("all")}
                    className={chipClass(groupFilter === "all")}
                  >
                    {t.exp3d.allGroups}
                  </button>
                  {skillGroups.map((group) => (
                    <button
                      key={group.title}
                      type="button"
                      onClick={() => setGroupFilter(group.title)}
                      className={chipClass(groupFilter === group.title)}
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: groupColors[group.title] || "#d6b378" }}
                      />
                      {group.title}
                    </button>
                  ))}
                </div>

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
                  {t.exp3d.modes.projects} {activeIndex + 1}/{total}
                </Eyebrow>
                <h2 className="mt-3 font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl">
                  {project.name}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted md:line-clamp-none">
                  {projectDesc}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    aria-label={t.exp3d.prevProject}
                    onClick={() => stepProject(-1)}
                    className={`${ghostBtn} !px-4 !py-2.5`}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label={t.exp3d.nextProject}
                    onClick={() => stepProject(1)}
                    className={`${ghostBtn} !px-4 !py-2.5`}
                  >
                    →
                  </button>
                  <Link
                    to={`/projects/${project.id}`}
                    className={`${primaryBtn} !px-5 !py-2.5 text-sm`}
                  >
                    {t.exp3d.openProject} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            )}

            {mode === "contact" && (
              <div className={panelClass}>
                <Eyebrow>{t.exp3d.modes.contact}</Eyebrow>
                <h2 className="mt-3 font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl">
                  {t.exp3d.contactStart}
                  <em className="italic text-accent">{t.exp3d.contactEm}</em>
                </h2>
                <p className="mt-2 font-mono text-xs text-accent" aria-live="polite">
                  {greeting}
                </p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-2 inline-block break-all text-base underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent sm:text-lg"
                >
                  {profile.email}
                </a>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link to="/contact" className={`${primaryBtn} !px-5 !py-2.5 text-sm`}>
                    {t.exp3d.useForm}
                  </Link>
                  {profile.socials.slice(0, 2).map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${ghostBtn} !px-4 !py-2.5 text-sm`}
                    >
                      {social.name} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                  {accessoryKeys.map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={accessory === key}
                      onClick={() => setAccessory(key)}
                      className={chipClass(accessory === key)}
                    >
                      {t.exp3d.accessories[key]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="pointer-events-none absolute bottom-24 right-8 z-10 hidden max-w-[16rem] text-right font-mono text-[11px] leading-relaxed text-muted lg:block">
        {t.exp3d.kbdHint}
      </p>
    </div>
  )
}
