import { useEffect } from "react"

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | Arif Rasyid`
      : "Arif Rasyid | Game & Web Developer"
  }, [title])
}
