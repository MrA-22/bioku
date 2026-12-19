import Section from "../ui/Section"
import Spotlight from "../ui/Spotlight"
import useLanguage from "../../hooks/useLanguage"
import { education, timeline } from "../../data/profile"

export default function Journey() {
  const { lang, t } = useLanguage()

  return (
    <Section
      id="perjalanan"
      index="04"
      eyebrow={t.journey.eyebrow}
      title={
        <>
          {t.journey.titleStart}
          <em>{t.journey.titleEm}</em>
        </>
      }
    >
      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <h3 className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-muted">
            {t.journey.timeline}
          </h3>

          <ol className="ml-2 border-l border-line">
            {timeline.map((entry) => (
              <li key={entry.label} className="relative pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[6px] top-2 h-3 w-3 rounded-full border-2 border-accent bg-paper" />
                <p className="font-display text-4xl font-medium text-accent">
                  {entry.label}
                </p>
                <p className="mt-1 max-w-sm text-muted">
                  {lang === "en" ? entry.textEn : entry.text}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-muted">
            {t.journey.education}
          </h3>

          <ul className="space-y-5">
            {education.map((entry) => (
              <li key={entry.label}>
                <Spotlight className="rounded-3xl">
                  <div className="rounded-3xl border border-line bg-panel/60 p-7 backdrop-blur">
                    <p className="font-mono text-xs text-accent">
                      {lang === "en" ? entry.labelEn || entry.label : entry.label}
                    </p>
                    <p className="mt-3 font-display text-3xl font-medium leading-tight">
                      {lang === "en" ? entry.titleEn || entry.title : entry.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {lang === "en" ? entry.subtitleEn || entry.subtitle : entry.subtitle}
                    </p>
                    <p className="mt-4 text-ink/80">
                      {lang === "en" ? entry.textEn || entry.text : entry.text}
                    </p>
                  </div>
                </Spotlight>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
