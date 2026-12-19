import { useEffect, useRef, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion"
import { projectsData } from "../data/projects"
import LiveWebPreview from "../components/demos/LivePreview"
import PhoneMockup from "../components/demos/PhoneFrame"
import KasirProClone from "../components/demos/KasirDemo"
import Reveal from "../components/ui/Reveal"
import { primaryBtn, ghostBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"
import useLanguage from "../hooks/useLanguage"

function Label({ children }) {
  return (
    <h2 className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
      <span className="h-px w-8 bg-accent" />
      {children}
    </h2>
  )
}

function ParallaxFrame({ src, alt }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])

  return (
    <div
      ref={ref}
      className="relative mt-12 aspect-[16/8] overflow-hidden rounded-3xl border border-line bg-panel"
    >
      <motion.img
        src={src}
        alt={alt}
        style={{ y }}
        className="absolute left-0 top-[-10%] h-[120%] w-full object-cover"
      />
    </div>
  )
}

function CoverBanner({ src, alt }) {
  const [orientation, setOrientation] = useState("pending")

  useEffect(() => {
    let active = true
    const probe = new Image()
    probe.onload = () => {
      if (active) {
        setOrientation(probe.naturalWidth >= probe.naturalHeight ? "landscape" : "portrait")
      }
    }
    probe.onerror = () => {
      if (active) setOrientation("failed")
    }
    probe.src = src
    return () => {
      active = false
    }
  }, [src])

  if (orientation !== "landscape") return null

  return <ParallaxFrame src={src} alt={alt} />
}

function Lightbox({ images, index, onClose, onChange, lang, t }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") onChange((index + 1) % images.length)
      if (e.key === "ArrowLeft") onChange((index - 1 + images.length) % images.length)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKey)
    }
  }, [index, images.length, onClose, onChange])

  const image = images[index]
  const caption = lang === "en" ? image.descEn || image.desc : image.desc
  const buttonClass =
    "grid h-11 min-w-11 place-items-center rounded-full border border-white/30 bg-black/40 px-4 text-sm text-white backdrop-blur transition-colors hover:bg-white hover:text-black"

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t.detail.galleryLabel}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-black/90 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className={`absolute right-4 top-4 ${buttonClass}`}
      >
        {t.detail.close}
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label={t.detail.prev}
            onClick={(e) => {
              e.stopPropagation()
              onChange((index - 1 + images.length) % images.length)
            }}
            className={`absolute left-3 top-1/2 -translate-y-1/2 md:left-6 ${buttonClass}`}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={t.detail.next}
            onClick={(e) => {
              e.stopPropagation()
              onChange((index + 1) % images.length)
            }}
            className={`absolute right-3 top-1/2 -translate-y-1/2 md:right-6 ${buttonClass}`}
          >
            →
          </button>
        </>
      )}

      <img
        src={image.url}
        alt={caption || "Screenshot"}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[78vh] max-w-full rounded-2xl object-contain"
      />

      <p className="text-center text-sm text-white/70">
        {caption} {images.length > 1 && `(${index + 1}/${images.length})`}
      </p>
    </motion.div>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const { lang, t } = useLanguage()
  const projectIndex = projectsData.findIndex((item) => item.id === id)
  const project = projectsData[projectIndex]

  useDocumentTitle(project?.name)

  const [failed, setFailed] = useState({})
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const markFailed = (url) => setFailed((prev) => ({ ...prev, [url]: true }))

  if (!project) {
    return (
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-start justify-center px-6 pt-24">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
          {t.detail.notFoundEyebrow}
        </p>
        <h1 className="mt-5 font-display text-6xl font-medium leading-[1.02] tracking-tight md:text-7xl">
          {t.detail.notFoundStart}
          <em className="italic text-accent">{t.detail.notFoundEm}</em>
        </h1>
        <Link to="/projects" className={`${primaryBtn} mt-10`}>
          {t.detail.backToList}
        </Link>
      </div>
    )
  }

  const desc = lang === "en" ? project.descEn || project.desc : project.desc
  const role = lang === "en" ? project.roleEn || project.role : project.role
  const caseStudy = project.caseStudy
  const cover = project.cover || project.images?.[0]?.url
  const images = (project.images || []).filter((img) => !failed[img.url])
  const videos = (project.videos || []).filter((vid) => !failed[vid.url])
  const total = projectsData.length
  const prevProject = projectsData[(projectIndex - 1 + total) % total]
  const nextProject = projectsData[(projectIndex + 1) % total]

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-20 md:pt-28">
      <Link
        to="/projects"
        className="text-sm text-muted transition-colors hover:text-accent"
      >
        {t.detail.allProjects}
      </Link>

      <header className="mt-8 border-b border-line pb-12">
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
          <span className="h-px w-8 bg-accent" />
          {project.section}
          {project.badge && <span className="text-muted">/ {project.badge}</span>}
        </p>

        <h1 className="mt-5 font-display text-6xl font-medium leading-[1] tracking-tight md:text-8xl">
          {project.name}
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{desc}</p>

        {(role || project.year) && (
          <dl className="mt-8 grid max-w-xl grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3">
            {role && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {t.detail.role}
                </dt>
                <dd className="mt-1 text-sm font-medium">{role}</dd>
              </div>
            )}
            {project.year && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {t.detail.year}
                </dt>
                <dd className="mt-1 font-mono text-sm">{project.year}</dd>
              </div>
            )}
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                {t.detail.category}
              </dt>
              <dd className="mt-1 font-mono text-sm uppercase">{project.section}</dd>
            </div>
          </dl>
        )}

        {project.tech.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-2">
            {project.tech.map((item) => (
              <li
                key={item}
                className="rounded-full border border-line px-4 py-1.5 font-mono text-xs text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        )}

        {(project.botNumber || project.apkUrl || project.repoUrl) && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {project.botNumber && (
              <a
                href={`https://wa.me/${project.botNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryBtn}
              >
                {t.detail.tryBot} <span aria-hidden="true">↗</span>
              </a>
            )}

            {project.apkUrl && (
              <a href={project.apkUrl} download className={primaryBtn}>
                {t.detail.downloadApk} <span aria-hidden="true">↓</span>
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={ghostBtn}
              >
                {t.detail.sourceCode} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </header>

      {cover && !project.demoUrl && (
        <CoverBanner key={cover} src={cover} alt={project.name} />
      )}

      <div className="mt-14 space-y-20">
        {caseStudy && (
          <Reveal>
            <Label>{t.detail.caseStudy}</Label>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-line bg-panel/60 p-7 backdrop-blur">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {t.detail.challenge}
                </p>
                <p className="mt-3 leading-relaxed text-ink/85">
                  {caseStudy.challenge[lang]}
                </p>
              </div>
              <div className="rounded-3xl border border-line bg-panel/60 p-7 backdrop-blur">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {t.detail.solution}
                </p>
                <p className="mt-3 leading-relaxed text-ink/85">
                  {caseStudy.solution[lang]}
                </p>
              </div>
            </div>

            {caseStudy.highlights?.[lang]?.length > 0 && (
              <div className="mt-6 rounded-3xl border border-line bg-panel/60 p-7 backdrop-blur">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {t.detail.highlights}
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {caseStudy.highlights[lang].map((point, idx) => (
                    <li
                      key={point}
                      className="flex gap-3 border-t border-line pt-3 text-sm leading-relaxed text-muted sm:border-t-0 sm:pt-0"
                    >
                      <span className="font-mono text-xs text-accent">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        )}

        {project.demoUrl && (
          <Reveal>
            <Label>{t.detail.liveDemo}</Label>
            <div className="overflow-hidden rounded-3xl border border-line">
              <LiveWebPreview url={project.demoUrl} title={project.name} />
            </div>
          </Reveal>
        )}

        {project.uiClone === "kasir-pro" && (
          <Reveal>
            <Label>{t.detail.interactiveAndroid}</Label>

            <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-line bg-panel/60 p-6 backdrop-blur md:grid-cols-2 md:p-10">
              <div>
                <h3 className="font-display text-4xl font-medium leading-tight tracking-tight">
                  {project.name} {t.detail.phoneHeading}
                </h3>
                <p className="mt-4 leading-relaxed text-muted">{t.detail.phoneDesc}</p>
              </div>

              <PhoneMockup label={`${project.name} • Android View`}>
                <KasirProClone />
              </PhoneMockup>
            </div>
          </Reveal>
        )}

        {images.length > 0 && (
          <Reveal>
            <Label>{t.detail.screenshots}</Label>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {images.map((img, i) => {
                const caption = lang === "en" ? img.descEn || img.desc : img.desc
                return (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setLightboxIndex(i)}
                    className="group block overflow-hidden rounded-3xl border border-line bg-panel/60 text-left transition-colors hover:border-accent/60"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={img.url}
                        alt={caption || `${project.name} screenshot ${i + 1}`}
                        loading="lazy"
                        onError={() => markFailed(img.url)}
                        className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    {caption && (
                      <p className="border-t border-line p-4 text-sm text-muted">
                        {caption}
                      </p>
                    )}
                  </button>
                )
              })}
            </div>
          </Reveal>
        )}

        {videos.length > 0 && (
          <Reveal>
            <Label>{t.detail.videos}</Label>

            <div className="grid max-w-4xl grid-cols-1 gap-6">
              {videos.map((vid) => (
                <div
                  key={vid.url}
                  className="overflow-hidden rounded-3xl border border-line bg-panel/60"
                >
                  <video
                    src={vid.url}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    onError={() => markFailed(vid.url)}
                    className="aspect-video w-full object-cover"
                  />

                  {vid.desc && (
                    <p className="border-t border-line p-4 text-sm text-muted">
                      {vid.desc}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      <nav aria-label="Project lain" className="mt-24 grid gap-4 sm:grid-cols-2">
        <Link
          to={`/projects/${prevProject.id}`}
          className="group rounded-3xl border border-line bg-panel/60 p-7 transition-colors hover:border-accent/60"
        >
          <span className="text-sm text-muted">{t.detail.prevProject}</span>
          <p className="mt-2 font-display text-3xl font-medium transition-colors group-hover:text-accent">
            {prevProject.name}
          </p>
        </Link>

        <Link
          to={`/projects/${nextProject.id}`}
          className="group rounded-3xl border border-line bg-panel/60 p-7 transition-colors hover:border-accent/60 sm:text-right"
        >
          <span className="text-sm text-muted">{t.detail.nextProject}</span>
          <p className="mt-2 font-display text-3xl font-medium transition-colors group-hover:text-accent">
            {nextProject.name}
          </p>
        </Link>
      </nav>

      <div className="mt-10 flex justify-center">
        <Link to="/contact" className={ghostBtn}>
          {t.detail.collaborate}
        </Link>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && images[lightboxIndex] && (
          <Lightbox
            images={images}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onChange={setLightboxIndex}
            lang={lang}
            t={t}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
