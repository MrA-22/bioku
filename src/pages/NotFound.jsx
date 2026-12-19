import { Link } from "react-router-dom"
import { primaryBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"
import useLanguage from "../hooks/useLanguage"

export default function NotFound() {
  const { t } = useLanguage()
  useDocumentTitle("404")

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-start justify-center px-6 pt-24">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
        {t.notFound.eyebrow}
      </p>
      <h1 className="mt-5 font-display text-6xl font-medium leading-[1.02] tracking-tight md:text-8xl">
        {t.notFound.titleStart}
        <em className="italic text-accent">{t.notFound.titleEm}</em>
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted">{t.notFound.desc}</p>
      <Link to="/" className={`${primaryBtn} mt-10`}>
        {t.notFound.back}
      </Link>
    </div>
  )
}
