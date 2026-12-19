import { createContext, useContext, useEffect, useState } from "react"
import { copy } from "../data/i18n"

const LanguageContext = createContext(null)
const STORAGE_KEY = "lang"

const readInitialLang = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "id" || stored === "en") return stored
  } catch {
    return "id"
  }
  return "id"
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(readInitialLang)

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang)
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      return
    }
  }, [lang])

  const toggleLang = () => setLang((prev) => (prev === "id" ? "en" : "id"))
  const t = copy[lang]

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export default function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return { lang: "id", setLang: () => undefined, toggleLang: () => undefined, t: copy.id }
  }
  return ctx
}
