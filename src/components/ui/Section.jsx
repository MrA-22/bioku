import Reveal from "./Reveal"

export default function Section({ id, index, eyebrow, title, description, children }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <Reveal className="mb-12 flex items-end justify-between gap-8 md:mb-16">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
            <span className="h-px w-8 bg-accent" />
            {eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl md:text-6xl font-medium leading-[1.05] tracking-tight [&_em]:italic [&_em]:text-accent">
            {title}
          </h2>
          {description && <p className="mt-4 text-lg text-muted">{description}</p>}
        </div>

        {index && (
          <span
            aria-hidden="true"
            className="hidden select-none font-display text-9xl font-medium leading-none text-outline md:block"
          >
            {index}
          </span>
        )}
      </Reveal>

      <Reveal delay={0.1}>{children}</Reveal>
    </section>
  )
}
