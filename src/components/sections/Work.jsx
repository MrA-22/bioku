import { Link } from "react-router-dom"
import Section from "../ui/Section"
import ProjectCard from "../ui/ProjectCard"
import { ghostBtn } from "../ui/buttons"
import { projectsData } from "../../data/projects"

const selected = [...projectsData]
  .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  .slice(0, 3)

export default function Work() {
  return (
    <Section
      id="project"
      index="01"
      eyebrow="Portofolio"
      title={
        <>
          Karya <em>terpilih</em>
        </>
      }
      description="Beberapa project yang paling mewakili apa yang saya kerjakan akhir-akhir ini."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {selected.map((project, i) => (
          <div key={project.id} className={i === 0 ? "md:col-span-2" : ""}>
            <ProjectCard project={project} featured={i === 0} />
          </div>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <Link to="/projects" className={ghostBtn}>
          Lihat semua project ({projectsData.length}) <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  )
}
