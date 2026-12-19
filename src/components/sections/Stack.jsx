import Section from "../ui/Section"
import Spotlight from "../ui/Spotlight"
import useLanguage from "../../hooks/useLanguage"
import { skillGroups } from "../../data/profile"

function Dots({ filled, label }) {
  return (
    <span role="img" aria-label={label} title={label} className="flex gap-1.5">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-1.5 rounded-full ${n <= filled ? "bg-accent" : "bg-line"}`}
        />
      ))}
    </span>
  )
}

export default function Stack() {
  const { lang, t } = useLanguage()

  const levels = [
    { min: 80, filled: 3, label: t.stack.levels.daily },
    { min: 70, filled: 2, label: t.stack.levels.comfortable },
    { min: 0, filled: 1, label: t.stack.levels.learning },
  ]
  const levelOf = (value) => levels.find((l) => value >= l.min)

  return (
    <Section
      id="stack"
      index="02"
      eyebrow={t.stack.eyebrow}
      title={
        <>
          {t.stack.titleStart}
          <em>{t.stack.titleEm}</em>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-3">
        {skillGroups.map((group, i) => (
          <Spotlight key={group.title} className="h-full rounded-3xl">
            <div className="h-full rounded-3xl border border-line bg-panel/60 p-7 backdrop-blur">
              <p className="font-mono text-xs text-accent">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-display text-3xl font-medium tracking-tight">
                {lang === "en" ? group.titleEn || group.title : group.title}
              </h3>

              <ul className="mt-6">
                {group.skills.map((skill) => {
                  const level = levelOf(skill.level)
                  return (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between border-t border-line py-3"
                    >
                      <span>{lang === "en" ? skill.nameEn || skill.name : skill.name}</span>
                      <Dots filled={level.filled} label={level.label} />
                    </li>
                  )
                })}
              </ul>
            </div>
          </Spotlight>
        ))}
      </div>

      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs text-muted">
        {levels.map((l) => (
          <li key={l.label} className="flex items-center gap-3">
            <Dots filled={l.filled} label={l.label} />
            {l.label}
          </li>
        ))}
      </ul>
    </Section>
  )
}
