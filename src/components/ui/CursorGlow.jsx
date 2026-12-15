import { useEffect } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

export default function CursorGlow() {
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const springX = useSpring(x, { stiffness: 90, damping: 22 })
  const springY = useSpring(y, { stiffness: 90, damping: 22 })

  useEffect(() => {
    const handleMove = (e) => {
      x.set(e.clientX - 200)
      y.set(e.clientY - 200)
    }
    window.addEventListener("pointermove", handleMove, { passive: true })
    return () => window.removeEventListener("pointermove", handleMove)
  }, [x, y])

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed left-0 top-0 -z-10 hidden h-[25rem] w-[25rem] rounded-full bg-accent/10 blur-3xl md:block"
    />
  )
}
