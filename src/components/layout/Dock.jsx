import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import CommandPalette from "../ui/CommandPalette"
import useTheme from "../../hooks/useTheme"
import useLanguage from "../../hooks/useLanguage"
import { CubeIcon, GridIcon, MailIcon, SearchIcon, SunIcon, MoonIcon } from "../ui/icons"

const compact = typeof window !== "undefined" && window.innerWidth < 430
const BASE = compact ? 36 : 44
const MAX = compact ? 40 : 66

const modKey =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)
    ? "⌘"
    : "Ctrl"

function useMagnify(mouseX) {
  const ref = useRef(null)
  const distance = useTransform(mouseX, (value) => {
    const rect = ref.current?.getBoundingClientRect()
    return rect ? value - rect.left - rect.width / 2 : Infinity
  })
  const target = useTransform(distance, [-140, 0, 140], [BASE, MAX, BASE])
  const size = useSpring(target, { mass: 0.1, stiffness: 170, damping: 14 })
  const iconScale = useTransform(size, [BASE, MAX], [1, 1.4])
  return { ref, size, iconScale }
}

function Slot({ mouseX, label, hint, children }) {
  const { ref, size, iconScale } = useMagnify(mouseX)

  return (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      className="group relative"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-paper px-2.5 py-1 text-xs opacity-0 shadow-lg transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
      >
        {label}
        {hint && <span className="ml-2 font-mono text-[10px] text-muted">{hint}</span>}
      </span>

      {children(iconScale)}
    </motion.div>
  )
}

const itemClass = (active) =>
  `absolute inset-0 grid place-items-center rounded-2xl transition-colors ${
    active
      ? "bg-accent text-paper"
      : "bg-ink/5 text-muted hover:bg-ink/10 hover:text-ink"
  }`

function DockLink({ mouseX, to, label, children }) {
  const { pathname } = useLocation()
  const active = to === "/" ? pathname === "/" : pathname.startsWith(to)

  return (
    <Slot mouseX={mouseX} label={label}>
      {(iconScale) => (
        <Link
          to={to}
          aria-label={label}
          aria-current={active ? "page" : undefined}
          className={itemClass(active)}
        >
          <motion.span style={{ scale: iconScale }} className="grid place-items-center">
            {children}
          </motion.span>
        </Link>
      )}
    </Slot>
  )
}

function DockButton({ mouseX, label, hint, onClick, children }) {
  return (
    <Slot mouseX={mouseX} label={label} hint={hint}>
      {(iconScale) => (
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className={itemClass(false)}
        >
          <motion.span style={{ scale: iconScale }} className="grid place-items-center">
            {children}
          </motion.span>
        </button>
      )}
    </Slot>
  )
}

export default function Dock() {
  const mouseX = useMotionValue(Infinity)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const { lang, toggleLang, t } = useLanguage()
  const isDark = theme === "dark"

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [])

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 sm:px-4"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <motion.nav
          aria-label={t.nav.mainAria}
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1, type: "spring", stiffness: 150, damping: 18 }}
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="pointer-events-auto flex h-[56px] items-end gap-1.5 rounded-[1.6rem] border border-line bg-paper/75 px-2.5 pb-2 shadow-2xl shadow-black/20 backdrop-blur-xl sm:h-[60px] sm:gap-2 sm:px-3"
        >
          <DockLink mouseX={mouseX} to="/" label={t.nav.home}>
            <span className="font-display text-lg font-semibold leading-none sm:text-xl">AR</span>
          </DockLink>

          <DockLink mouseX={mouseX} to="/projects" label={t.nav.projects}>
            <GridIcon />
          </DockLink>

          <DockLink mouseX={mouseX} to="/contact" label={t.nav.contact}>
            <MailIcon />
          </DockLink>

          <DockLink mouseX={mouseX} to="/3d" label={t.nav.mode3d}>
            <CubeIcon />
          </DockLink>

          <span aria-hidden="true" className="mx-0.5 h-7 w-px self-center bg-line sm:mx-1 sm:h-8" />

          <DockButton
            mouseX={mouseX}
            label={t.nav.search}
            hint={`${modKey} K`}
            onClick={() => setPaletteOpen(true)}
          >
            <SearchIcon />
          </DockButton>

          <DockButton
            mouseX={mouseX}
            label={t.nav.toggleLang}
            onClick={toggleLang}
          >
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide">
              {lang}
            </span>
          </DockButton>

          <DockButton
            mouseX={mouseX}
            label={isDark ? t.nav.lightTheme : t.nav.darkTheme}
            onClick={toggle}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </DockButton>
        </motion.nav>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
