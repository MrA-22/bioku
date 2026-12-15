const MIN_ITEMS = 8

const fill = (items) => {
  const times = Math.max(1, Math.ceil(MIN_ITEMS / Math.max(items.length, 1)))
  return Array.from({ length: times }, () => items).flat()
}

function Row({ items, hidden, outline }) {
  return (
    <ul
      className="flex shrink-0 items-center gap-10 pr-10"
      aria-hidden={hidden ? "true" : undefined}
    >
      {items.map((item, i) => (
        <li
          key={`${item}-${i}`}
          className="flex items-center gap-10 whitespace-nowrap font-display text-4xl font-medium md:text-5xl"
        >
          <span className={outline ? "text-outline" : "text-ink/80"}>{item}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
        </li>
      ))}
    </ul>
  )
}

export default function Marquee({ items, reverse = false, outline = false, duration = 45 }) {
  const filled = fill(items)

  return (
    <div className="group relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <Row items={filled} outline={outline} />
        <Row items={filled} outline={outline} hidden />
      </div>
    </div>
  )
}
