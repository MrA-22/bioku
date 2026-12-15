import { Link } from "react-router-dom"
import { profile } from "../../data/profile"

const navLinks = [
  { to: "/", label: "Beranda" },
  { to: "/projects", label: "Project" },
  { to: "/contact", label: "Kontak" },
]

const headingClass =
  "mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted"

const linkClass = "text-ink/80 transition-colors hover:text-accent"

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-display text-5xl font-medium tracking-tight">
            {profile.name}
          </p>
          <p className="mt-4 max-w-xs text-muted">
            {profile.role}. Membuat game dan aplikasi web dari Indonesia.
          </p>
        </div>

        <div>
          <h2 className={headingClass}>Navigasi</h2>
          <ul className="space-y-3">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={headingClass}>Sosial</h2>
          <ul className="space-y-3">
            {profile.socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {social.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="overflow-x-clip" aria-hidden="true">
        <p className="select-none whitespace-nowrap text-center font-display text-[15vw] font-medium leading-none text-outline">
          {profile.name}
        </p>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-6 pb-28 pt-6 text-sm text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {profile.name}. Dibuat dengan React dan Tailwind CSS.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="w-fit transition-colors hover:text-accent"
          >
            Kembali ke atas ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
