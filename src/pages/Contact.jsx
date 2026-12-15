import { useState } from "react"
import emailjs from "@emailjs/browser"
import { primaryBtn } from "../components/ui/buttons"
import useDocumentTitle from "../hooks/useDocumentTitle"
import { profile } from "../data/profile"

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_mr4"
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_diwbyo2"
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "XY0qy8JKTPjFN75-e"

const initialForm = { name: "", email: "", message: "" }

const fieldClass =
  "w-full rounded-xl border border-line bg-paper/60 px-4 py-3 outline-none transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-60"

const labelClass = "mb-2 block text-sm font-medium"

const statusMessages = {
  success: { text: "Pesan terkirim. Terima kasih, nanti saya balas.", className: "text-accent" },
  error: { text: "Pesan gagal terkirim. Coba lagi, atau hubungi lewat email atau WhatsApp.", className: "text-red-500" },
}

export default function Contact() {
  useDocumentTitle("Kontak")
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState("idle")

  const sending = status === "sending"

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (status === "success" || status === "error") setStatus("idle")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    setStatus("sending")

    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        },
        PUBLIC_KEY
      )
      setForm(initialForm)
      setStatus("success")
    } catch (error) {
      console.error(error)
      setStatus("error")
    }
  }

  const feedback = statusMessages[status]

  return (
    <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 px-6 pb-24 pt-20 md:pt-28 lg:grid-cols-2">
      <div>
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
          <span className="h-px w-8 bg-accent" />
          Kontak
        </p>

        <h1 className="mt-5 font-display text-6xl font-medium leading-[1] tracking-tight text-balance md:text-7xl [&_em]:italic [&_em]:text-accent">
          Mau kerja sama atau <em>sekadar ngobrol?</em>
        </h1>

        <p className="mt-6 max-w-md text-lg text-muted">
          Isi form di samping, atau kirim email langsung. Saya biasanya membalas dalam beberapa hari.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="mt-8 inline-block break-all font-display text-3xl font-medium tracking-tight underline decoration-line underline-offset-8 transition-colors hover:text-accent hover:decoration-accent md:text-4xl"
        >
          {profile.email}
        </a>

        <ul className="mt-10 flex flex-wrap gap-3">
          {profile.socials.map((social) => (
            <li key={social.name}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
              >
                {social.name} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-line bg-panel/60 p-6 backdrop-blur md:p-10"
      >
        <div>
          <label htmlFor="name" className={labelClass}>
            Nama
          </label>
          <input
            id="name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nama kamu"
            autoComplete="name"
            required
            disabled={sending}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            autoComplete="email"
            required
            disabled={sending}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Pesan
          </label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Ceritakan singkat soal ide atau kebutuhanmu"
            rows="5"
            required
            disabled={sending}
            className={`${fieldClass} resize-none`}
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className={`${primaryBtn} w-full disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {sending ? "Mengirim..." : "Kirim pesan"}
        </button>

        <p
          role="status"
          aria-live="polite"
          className={`min-h-[1.25rem] text-sm ${feedback?.className ?? ""}`}
        >
          {feedback?.text}
        </p>
      </form>
    </div>
  )
}
