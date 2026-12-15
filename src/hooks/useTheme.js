import { useCallback, useSyncExternalStore } from "react"

const subscribe = (callback) => {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  })
  return () => observer.disconnect()
}

const getSnapshot = () => document.documentElement.getAttribute("data-theme") || "dark"

const getServerSnapshot = () => "dark"

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback(() => {
    const next = getSnapshot() === "dark" ? "light" : "dark"
    document.documentElement.setAttribute("data-theme", next)
    try {
      localStorage.setItem("theme", next)
    } catch {
      return
    }
  }, [])

  return { theme, toggle }
}
