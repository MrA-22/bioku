import { useEffect, useRef } from "react"
import { animate, useInView } from "framer-motion"

export default function Counter({ to, suffix = "" }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return undefined
    const node = ref.current
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reduceMotion) {
      node.textContent = `${to}${suffix}`
      return undefined
    }

    const controls = animate(0, to, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (value) => {
        node.textContent = `${Math.round(value)}${suffix}`
      },
    })

    return () => controls.stop()
  }, [inView, to, suffix])

  return <span ref={ref}>0{suffix}</span>
}
