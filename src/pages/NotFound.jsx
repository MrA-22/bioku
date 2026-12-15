import { Link } from "react-router-dom"
import { primaryBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"

export default function NotFound() {
  useDocumentTitle("404")

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-start justify-center px-6 pt-24">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
        Error 404
      </p>
      <h1 className="mt-5 font-display text-6xl font-medium leading-[1.02] tracking-tight md:text-8xl">
        Halaman <em className="italic text-accent">tidak ditemukan.</em>
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted">
        Alamatnya mungkin salah ketik, atau halamannya sudah dipindah.
      </p>
      <Link to="/" className={`${primaryBtn} mt-10`}>
        Kembali ke beranda
      </Link>
    </div>
  )
}
