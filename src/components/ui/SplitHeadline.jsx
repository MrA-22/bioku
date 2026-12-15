import { motion } from "framer-motion"

export default function SplitHeadline({ words, label, className = "" }) {
  return (
    <h1 aria-label={label} className={className}>
      {words.map((item, i) => (
        <span key={`${item.w}-${i}`}>
          <span className="inline-block overflow-hidden px-[0.04em] pb-[0.14em] pt-[0.1em] -mb-[0.14em] -mt-[0.1em] align-bottom">
            <motion.span
              aria-hidden="true"
              initial={{ y: "115%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.9,
                delay: 0.15 + i * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${item.em ? "italic text-accent" : ""}`}
            >
              {item.w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  )
}
