import { useState } from "react"
import { Link } from "react-router-dom"
import Reveal from "../ui/Reveal"
import Magnetic from "../ui/Magnetic"
import { primaryBtn, ghostBtn } from "../ui/buttons"
import { CheckIcon, CopyIcon } from "../ui/icons"
import useLanguage from "../../hooks/useLanguage"
import { profile } from "../../data/profile"

export default function ContactCta() {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="px-6 pb-24">
      <Reveal>
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-line bg-panel px-8 py-16 text-center md:px-16 md:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-glow/30 blur-[100px]" />
            <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-accent/20 blur-[100px]" />
          </div>

          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
            {t.cta.eyebrow}
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl font-display text-5xl font-medium leading-[1.02] tracking-tight text-balance md:text-7xl [&_em]:italic [&_em]:text-accent">
            {t.cta.titleStart}
            <em>{t.cta.titleEm}</em>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-lg text-muted">{t.cta.desc}</p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <a href={`mailto:${profile.email}`} className={primaryBtn}>
                {profile.email}
              </a>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={handleCopy}
                className={`${ghostBtn} inline-flex items-center gap-2`}
                aria-live="polite"
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? t.cta.copied : t.cta.copyEmail}
              </button>
            </Magnetic>
            <Magnetic>
              <Link to="/contact" className={ghostBtn}>
                {t.cta.useForm}
              </Link>
            </Magnetic>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
