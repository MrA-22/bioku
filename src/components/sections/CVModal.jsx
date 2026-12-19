import { useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ghostBtn } from "../ui/buttons"
import useLanguage from "../../hooks/useLanguage"

export default function CVModal({ open, onClose, url }) {
  const { t } = useLanguage()

  useEffect(() => {
    if (!open) return undefined

    const handleKey = (e) => {
      if (e.key === "Escape") onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.cv.title}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 30, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-line bg-paper"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
              <span className="font-display text-xl">{t.cv.title}</span>

              <div className="flex items-center gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ghostBtn} !px-4 !py-2`}
                >
                  {t.cv.openTab}
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className={`${ghostBtn} !px-4 !py-2`}
                >
                  {t.cv.close}
                </button>
              </div>
            </div>

            <iframe src={url} className="w-full flex-1" title="CV Preview" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
