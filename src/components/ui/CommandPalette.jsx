import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import useTheme from "../../hooks/useTheme"
import useLanguage from "../../hooks/useLanguage"
import { profile } from "../../data/profile"
import { projectsData } from "../../data/projects"

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const { toggleLang, t } = useLanguage()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const listRef = useRef(null)

  const items = useMemo(
    () => [
      { id: "home", group: t.palette.pages, label: t.nav.home, hint: "/", run: () => navigate("/") },
      { id: "projects", group: t.palette.pages, label: t.nav.projects, hint: "/projects", run: () => navigate("/projects") },
      { id: "contact", group: t.palette.pages, label: t.nav.contact, hint: "/contact", run: () => navigate("/contact") },
      { id: "3d", group: t.palette.pages, label: t.nav.mode3d, hint: "/3d", run: () => navigate("/3d") },
      ...projectsData.map((p) => ({
        id: `p-${p.id}`,
        group: t.palette.projects,
        label: p.name,
        hint: p.section,
        run: () => navigate(`/projects/${p.id}`),
      })),
      {
        id: "theme",
        group: t.palette.actions,
        label: theme === "dark" ? t.palette.toLight : t.palette.toDark,
        hint: "theme",
        run: toggle,
      },
      {
        id: "lang",
        group: t.palette.actions,
        label: t.palette.switchLang,
        hint: "ID / EN",
        run: toggleLang,
      },
      {
        id: "email",
        group: t.palette.actions,
        label: t.palette.copyEmail,
        hint: profile.email,
        run: () => navigator.clipboard?.writeText(profile.email).catch(() => undefined),
      },
      {
        id: "cv",
        group: t.palette.actions,
        label: t.palette.openCv,
        hint: "pdf",
        run: () => window.open(profile.cvUrl, "_blank", "noopener"),
      },
      ...profile.socials.map((s) => ({
        id: `s-${s.name}`,
        group: t.palette.social,
        label: s.name,
        hint: t.palette.newTab,
        run: () => window.open(s.url, "_blank", "noopener"),
      })),
    ],
    [navigate, theme, toggle, toggleLang, t]
  )

  const q = query.trim().toLowerCase()
  const results = q
    ? items.filter((item) => `${item.label} ${item.group} ${item.hint}`.toLowerCase().includes(q))
    : items

  const close = () => {
    setQuery("")
    setActive(0)
    onClose()
  }

  const choose = (item) => {
    close()
    item.run()
  }

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector('[data-active="true"]')
    node?.scrollIntoView({ block: "nearest" })
  }, [active, open])

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (results[active]) choose(results[active])
    } else if (e.key === "Escape") {
      e.preventDefault()
      close()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.palette.label}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                className="text-muted"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>

              <input
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActive(0)
                }}
                onKeyDown={handleKeyDown}
                placeholder={t.palette.placeholder}
                className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-muted"
              />

              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">
                Esc
              </kbd>
            </div>

            <ul
              id="palette-list"
              role="listbox"
              ref={listRef}
              className="max-h-80 overflow-y-auto p-2"
            >
              {results.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-muted">
                  {t.palette.empty}
                </li>
              )}

              {results.map((item, i) => (
                <li key={item.id} role="presentation">
                  {(i === 0 || results[i - 1].group !== item.group) && (
                    <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                      {item.group}
                    </p>
                  )}

                  <button
                    id={`palette-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    data-active={i === active}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      i === active ? "bg-ink/10" : ""
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="truncate font-mono text-xs text-muted">{item.hint}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[10px] text-muted">
              <span>{t.palette.navSelect}</span>
              <span>{t.palette.navOpen}</span>
              <span>{t.palette.navClose}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
