import { Link } from "react-router-dom"
import Reveal from "../ui/Reveal"
import Magnetic from "../ui/Magnetic"
import { primaryBtn, ghostBtn } from "../ui/buttons"
import { profile } from "../../data/profile"

export default function ContactCta() {
  return (
    <section className="px-6 pb-24">
      <Reveal>
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-line bg-panel px-8 py-16 text-center md:px-16 md:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-glow/30 blur-[100px]" />
            <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-accent/20 blur-[100px]" />
          </div>

          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
            Kontak
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl font-display text-5xl font-medium leading-[1.02] tracking-tight text-balance md:text-7xl [&_em]:italic [&_em]:text-accent">
            Punya ide? <em>Ayo bikin bareng.</em>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-lg text-muted">
            Untuk kerja sama, proyek, atau sekadar ngobrol soal game dan web, kirim saja pesan.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <a href={`mailto:${profile.email}`} className={primaryBtn}>
                {profile.email}
              </a>
            </Magnetic>
            <Magnetic>
              <Link to="/contact" className={ghostBtn}>
                Pakai form
              </Link>
            </Magnetic>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
