import Hero from "../components/sections/Hero"
import Work from "../components/sections/Work"
import Stack from "../components/sections/Stack"
import GithubActivity from "../components/sections/GithubActivity"
import Journey from "../components/sections/Journey"
import ContactCta from "../components/sections/ContactCta"
import Marquee from "../components/ui/Marquee"
import useDocumentTitle from "../hooks/useDocumentTitle"
import { profile } from "../data/profile"

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <Hero />

      <div className="mx-auto max-w-6xl px-6">
        <div className="overflow-hidden border-y border-line py-2">
          <Marquee items={profile.tickerTop} duration={40} />
          <Marquee items={profile.tickerBottom} reverse outline duration={50} />
        </div>
      </div>

      <Work />
      <Stack />
      <GithubActivity />
      <Journey />
      <ContactCta />
    </>
  )
}
