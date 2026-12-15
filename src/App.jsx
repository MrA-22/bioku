import { lazy, Suspense } from "react"
import { Routes, Route, useLocation } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import Dock from "./components/layout/Dock"
import Footer from "./components/layout/Footer"
import ScrollProgress from "./components/ui/ScrollProgress"
import CursorGlow from "./components/ui/CursorGlow"
import Home from "./pages/Home"

const Projects = lazy(() => import("./pages/Projects"))
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"))
const Contact = lazy(() => import("./pages/Contact"))
const Experience3D = lazy(() => import("./pages/Experience3D"))
const NotFound = lazy(() => import("./pages/NotFound"))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const immersive = location.pathname === "/3d"

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <ScrollProgress />
      {!immersive && <CursorGlow />}

      <main className="flex-1">
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Suspense fallback={<PageLoader />}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:id" element={<ProjectDetail />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/3d" element={<Experience3D />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {!immersive && <Footer />}
      <Dock />
    </div>
  )
}
