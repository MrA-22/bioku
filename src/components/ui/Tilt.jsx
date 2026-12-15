import { useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

export default function Tilt({ children, className = "", max = 7 }) {
  const ref = useRef(null)
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const rotateX = useSpring(tiltX, { stiffness: 160, damping: 18 })
  const rotateY = useSpring(tiltY, { stiffness: 160, damping: 18 })

  const handleMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    tiltY.set(px * max * 2)
    tiltX.set(-py * max * 2)
  }

  const reset = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={reset}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative"
      >
        {children}
      </motion.div>
    </div>
  )
}
