import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { motion, useScroll, useTransform } from "framer-motion"
import CVModal from "./CVModal"
import Counter from "../ui/Counter"
import Magnetic from "../ui/Magnetic"
import SplitHeadline from "../ui/SplitHeadline"
import Tilt from "../ui/Tilt"
import { primaryBtn, ghostBtn } from "../ui/buttons"
import { CubeIcon } from "../ui/icons"
import useLanguage from "../../hooks/useLanguage"
import profileImg from "../../assets/foto-profil.jpg"
import { profile, skillGroups, statsConfig } from "../../data/profile"
import { projectsData } from "../../data/projects"

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.9 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
}

const autoStats = {
  years: new Date().getFullYear() - profile.startYear,
  projects: projectsData.length,
  tech: skillGroups.flatMap((g) => g.skills).length,
}

export default function Hero() {
  const ref = useRef(null)
  const [showCV, setShowCV] = useState(false)
  const { lang, t } = useLanguage()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })
  const blobY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"])
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])

  const stats = statsConfig.map((stat) => ({
    label: lang === "en" ? stat.labelEn : stat.label,
    value: stat.value ?? autoStats[stat.key],
  }))

  return (
    <header ref={ref} className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          style={{ y: blobY }}
          className="absolute -left-32 -top-24 h-[30rem] w-[30rem]"
        >
          <div className="h-full w-full rounded-full bg-glow/25 blur-[120px] animate-aurora" />
        </motion.div>
        <motion.div
          style={{ y: blobY }}
          className="absolute -right-24 top-1/3 h-[26rem] w-[26rem]"
        >
          <div className="h-full w-full rounded-full bg-accent/15 blur-[120px] animate-aurora [animation-delay:-9s]" />
        </motion.div>
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-20 pt-24 md:pt-32 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
              <span className="h-px w-8 bg-accent" />
              {profile.role}
            </p>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {profile.availability[lang]}
            </span>
          </motion.div>

          <SplitHeadline
            key={lang}
            words={t.hero.headline}
            label={t.hero.headlineLabel}
            className="mt-6 font-display text-6xl font-medium leading-[0.98] tracking-tight text-balance sm:text-7xl lg:text-8xl"
          />

          <motion.div variants={container} initial="hidden" animate="show">
            <motion.p variants={item} className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
              {t.hero.bioPrefix}
              {profile.learning.join(t.hero.bioAnd)}.
            </motion.p>

            <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link to="/projects" className={primaryBtn}>
                  {t.hero.viewProjects} <span aria-hidden="true">→</span>
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/contact" className={ghostBtn}>
                  {t.hero.contactMe}
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/3d" className={`${ghostBtn} inline-flex items-center gap-2`}>
                  <CubeIcon />
                  {t.hero.try3d}
                </Link>
              </Magnetic>
              <button
                type="button"
                onClick={() => setShowCV(true)}
                className="px-3 py-3 text-sm text-muted underline underline-offset-4 decoration-line transition-colors hover:text-accent hover:decoration-accent"
              >
                {t.hero.viewCv}
              </button>
            </motion.div>
          </motion.div>
        </div>

        <motion.div style={{ y: photoY }} className="mx-auto w-64 sm:w-72 lg:w-80">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt>
              <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-b-3xl rounded-t-[999px] border border-accent/40" />

              <div className="relative aspect-[3/4] overflow-hidden rounded-b-3xl rounded-t-[999px] border border-line bg-panel">
                <img
                  src={profileImg}
                  alt={t.hero.photoAlt}
                  className="h-full w-full object-cover"
                />
              </div>

              <span className="absolute -left-6 top-16 animate-float rounded-full border border-line bg-paper/80 px-4 py-2 text-xs font-medium backdrop-blur">
                {t.hero.badge1}
              </span>
              <span className="absolute -right-4 bottom-20 animate-float rounded-full border border-line bg-paper/80 px-4 py-2 text-xs font-medium backdrop-blur [animation-delay:-3s]">
                {t.hero.badge2}
              </span>
            </Tilt>
          </motion.div>
        </motion.div>
      </div>

      <dl className="mx-auto grid max-w-6xl grid-cols-3 gap-6 px-6 pb-20">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse border-t border-line pt-5">
            <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
            <dd className="font-display text-5xl font-medium md:text-7xl">
              <Counter to={stat.value} />
            </dd>
          </div>
        ))}
      </dl>

      <CVModal
        open={showCV}
        onClose={() => setShowCV(false)}
        url={profile.cvUrl}
      />
    </header>
  )
}
