import { useEffect, useRef } from "react"
import * as THREE from "three"
import { skillGroups } from "../../data/profile"
import { projectsData } from "../../data/projects"
import { createDotTexture, createLabelSprite, createProjectCard } from "./canvasTextures"
import { createCharacter } from "./createCharacter"

const CAMERA_PRESETS = {
  core: { position: new THREE.Vector3(0, 0.3, 7), look: new THREE.Vector3(0, 0, 0) },
  skills: { position: new THREE.Vector3(0, 2.6, 12.8), look: new THREE.Vector3(0, 0, 0) },
  projects: { position: new THREE.Vector3(0, 0.7, 10.5), look: new THREE.Vector3(0, 0, 2) },
  contact: { position: new THREE.Vector3(0, 0, 6.8), look: new THREE.Vector3(0, 0, 0) },
}

const NEEDS = {
  core: { h: 4.2, w: 6.0 },
  skills: { h: 9.6, w: 14.2 },
  projects: { h: 4.2, w: 7.4 },
  contact: { h: 4.0, w: 5.8 },
}

const MOBILE_ZOOM = { core: 1, skills: 1, projects: 1.1, contact: 1 }

const CORE_SCALE = { core: 1.1, skills: 1.2, projects: 0.42, contact: 1 }
const RINGS_SCALE = { core: 0, skills: 1, projects: 0, contact: 0 }
const PROJECTS_SCALE = { core: 0, skills: 0, projects: 1, contact: 0 }

const RING_CONFIG = [
  { radius: 3.7, tiltX: 1.15, tiltZ: 0.15, speed: 0.16 },
  { radius: 4.9, tiltX: 0.65, tiltZ: 0.55, speed: -0.12 },
  { radius: 6.1, tiltX: 1.38, tiltZ: -0.4, speed: 0.09 },
]

const CAROUSEL_RADIUS = 4.2

const levelLabel = (value) => {
  if (value >= 80) return "sehari-hari"
  if (value >= 70) return "nyaman"
  return "sambil belajar"
}

const readVar = (name, fallback) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const parts = raw.split(/\s+/).map(Number)
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : fallback
}

const toColor = ([r, g, b]) =>
  new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace)

const approachScale = (object, target, ease) => {
  const next = object.scale.x + (target - object.scale.x) * ease
  object.scale.setScalar(Math.max(next, 0.0001))
  object.visible = next > 0.02
}

export default function PortfolioScene({
  mode,
  activeIndex,
  onSkillHover,
  onProjectClick,
  onCharacterClick,
  onSkillSelect,
  onError,
}) {
  const containerRef = useRef(null)
  const stateRef = useRef({ mode, activeIndex })
  const callbacksRef = useRef({ onSkillHover, onProjectClick, onCharacterClick, onSkillSelect, onError })

  useEffect(() => {
    stateRef.current = { mode, activeIndex }
  }, [mode, activeIndex])

  useEffect(() => {
    callbacksRef.current = { onSkillHover, onProjectClick, onCharacterClick, onSkillSelect, onError }
  }, [onSkillHover, onProjectClick, onCharacterClick, onSkillSelect, onError])

  useEffect(() => {
    const container = containerRef.current

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      callbacksRef.current.onError()
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const motion = reduceMotion ? 0.25 : 1

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200)
    const basePosition = new THREE.Vector3(0, 2.6, 16)
    const lookTarget = new THREE.Vector3(0, 0, 0)
    camera.position.copy(basePosition)

    const accentRgb = readVar("--accent", [214, 179, 120])
    const accentInt = { r: accentRgb[0], g: accentRgb[1], b: accentRgb[2] }
    const accent = toColor(accentRgb)

    scene.add(new THREE.AmbientLight(0xffffff, 0.75))
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(3, 4, 5)
    scene.add(keyLight)
    const accentLight = new THREE.PointLight(accent, 40, 40)
    accentLight.position.set(-4, -2, 3)
    scene.add(accentLight)

    const character = createCharacter(accent)
    character.group.position.y = -1.7
    const coreGroup = new THREE.Group()
    coreGroup.scale.setScalar(0.01)
    coreGroup.add(character.group)
    scene.add(coreGroup)

    const starCount = 1400
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i += 1) {
      const radius = 18 + Math.random() * 40
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.cos(phi)
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    }
    const starGeometry = new THREE.BufferGeometry()
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3))
    const starMaterial = new THREE.PointsMaterial({
      color: toColor(readVar("--ink", [241, 238, 230])),
      map: createDotTexture(),
      alphaTest: 0.02,
      size: 0.12,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
    const stars = new THREE.Points(starGeometry, starMaterial)
    scene.add(stars)

    const skillsGroup = new THREE.Group()
    skillsGroup.scale.setScalar(RINGS_SCALE.core)
    scene.add(skillsGroup)

    const sphereGeometry = new THREE.SphereGeometry(0.17, 24, 24)
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.35,
      metalness: 0.3,
      roughness: 0.35,
    })
    const hitGeometry = new THREE.SphereGeometry(0.5, 8, 8)
    const hitMaterial = new THREE.MeshBasicMaterial({ visible: false })
    const labelsGroup = new THREE.Group()
    scene.add(labelsGroup)
    const ringMaterials = []
    const rings = []
    const skillMeshes = []
    const skillHits = []
    const labels = []

    skillGroups.forEach((group, groupIndex) => {
      const config = RING_CONFIG[groupIndex % RING_CONFIG.length]
      const tilt = new THREE.Group()
      tilt.rotation.set(config.tiltX, 0, config.tiltZ)
      const spin = new THREE.Group()
      tilt.add(spin)

      const ringMaterial = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.35,
      })
      ringMaterials.push(ringMaterial)
      spin.add(new THREE.Mesh(new THREE.TorusGeometry(config.radius, 0.012, 8, 160), ringMaterial))

      group.skills.forEach((skill, skillIndex) => {
        const angle = (skillIndex / group.skills.length) * Math.PI * 2
        const mesh = new THREE.Mesh(sphereGeometry, sphereMaterial)
        mesh.position.set(Math.cos(angle) * config.radius, Math.sin(angle) * config.radius, 0)
        mesh.userData = {
          kind: "skill",
          name: skill.name,
          group: group.title,
          level: levelLabel(skill.level),
        }

        const hit = new THREE.Mesh(hitGeometry, hitMaterial)
        hit.userData = {
          kind: "skill",
          name: skill.name,
          group: group.title,
          level: levelLabel(skill.level),
        }
        mesh.add(hit)
        mesh.userData.hit = hit
        skillHits.push(hit)

        const label = createLabelSprite(skill.name)
        label.userData.anchor = mesh
        labelsGroup.add(label)

        spin.add(mesh)
        skillMeshes.push(mesh)
        labels.push(label)
      })

      skillsGroup.add(tilt)
      rings.push({ spin, speed: config.speed })
    })

    const projectsGroup = new THREE.Group()
    projectsGroup.scale.setScalar(0.0001)
    projectsGroup.visible = false
    scene.add(projectsGroup)

    const planeGeometry = new THREE.PlaneGeometry(3.2, 2)
    const cardHandles = []
    const cards = projectsData.map((project, index) => {
      const angle = (index / projectsData.length) * Math.PI * 2
      const handle = createProjectCard(project, accentInt)
      cardHandles.push(handle)

      const material = new THREE.MeshBasicMaterial({
        map: handle.texture,
        transparent: true,
        alphaTest: 0.1,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(planeGeometry, material)
      mesh.position.set(Math.sin(angle) * CAROUSEL_RADIUS, 0, Math.cos(angle) * CAROUSEL_RADIUS)
      mesh.userData = { kind: "project", index, id: project.id, angle, closeness: 0 }
      projectsGroup.add(mesh)
      return mesh
    })

    const applyTheme = () => {
      const nextAccent = toColor(readVar("--accent", [214, 179, 120]))
      character.setAccent(nextAccent)
      sphereMaterial.color.copy(nextAccent)
      sphereMaterial.emissive.copy(nextAccent)
      ringMaterials.forEach((material) => material.color.copy(nextAccent))
      accentLight.color.copy(nextAccent)
      starMaterial.color.copy(toColor(readVar("--ink", [241, 238, 230])))
    }

    const themeObserver = new MutationObserver(applyTheme)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    })

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      const shiftX = width / height > 1.15 && width > 900 ? width * 0.1 : 0
      if (shiftX > 0) {
        camera.setViewOffset(width, height, -shiftX, 0, width, height)
      } else {
        camera.clearViewOffset()
      }
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(2, 2)
    const parallax = new THREE.Vector2(0, 0)
    const desired = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()
    const anchorPosition = new THREE.Vector3()
    let hovered = null

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    }

    const pick = () => {
      const { mode: currentMode } = stateRef.current
      let list = []
      if (currentMode === "core" || currentMode === "contact") list = [character.hitbox]
      if (currentMode === "skills") list = skillHits
      if (currentMode === "projects") list = cards.filter((card) => card.userData.closeness > 0.3)
      if (list.length === 0) return null
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(list, false)[0]
      return hit ? hit.object : null
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === "touch") return
      updatePointer(event)
    }
    const handlePointerLeave = () => pointer.set(2, 2)
    const handleClick = (event) => {
      updatePointer(event)
      const target = pick()
      if (event.pointerType && event.pointerType !== "mouse") {
        pointer.set(2, 2)
      }
      if (!target) return
      if (target.userData.kind === "project") {
        callbacksRef.current.onProjectClick(target.userData.index, target.userData.id)
      }
      if (target.userData.kind === "character") {
        character.poke()
        callbacksRef.current.onCharacterClick()
      }
      if (target.userData.kind === "skill") {
        callbacksRef.current.onSkillSelect({
          name: target.userData.name,
          group: target.userData.group,
          level: target.userData.level,
        })
      }
    }

    const canvas = renderer.domElement
    canvas.addEventListener("pointermove", handlePointerMove)
    canvas.addEventListener("pointerleave", handlePointerLeave)
    canvas.addEventListener("click", handleClick)

    const clock = new THREE.Clock()
    let frame = 0

    const tick = () => {
      frame = requestAnimationFrame(tick)
      if (document.hidden) return

      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const { mode: currentMode, activeIndex: currentIndex } = stateRef.current
      const ease = 1 - Math.exp(-dt * 3.2)

      const preset = CAMERA_PRESETS[currentMode]
      const need = NEEDS[currentMode]
      const isPortrait = camera.aspect < 1
      const visibleHeight = 2 * preset.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const fit = Math.max(1, need.h / visibleHeight, need.w / (visibleHeight * camera.aspect))
      const fittedHeight = visibleHeight * fit
      const fittedWidth = fittedHeight * camera.aspect
      const zoomTarget =
        container.clientWidth < 600
          ? Math.max(1, Math.min(MOBILE_ZOOM[currentMode], fittedHeight / need.h, fittedWidth / need.w))
          : 1
      camera.zoom += (zoomTarget - camera.zoom) * ease
      camera.updateProjectionMatrix()
      desired.copy(preset.position)
      desired.z *= fit
      desiredLook.copy(preset.look)
      if (isPortrait && (currentMode === "core" || currentMode === "contact")) {
        desired.x -= 0.55
        desiredLook.x -= 0.55
      }
      basePosition.lerp(desired, ease)
      lookTarget.lerp(desiredLook, ease)
      parallax.x += (pointer.x * 0.8 - parallax.x) * ease
      parallax.y += (pointer.y * 0.5 - parallax.y) * ease
      if (Math.abs(pointer.x) > 1.5) {
        parallax.x *= 0.96
        parallax.y *= 0.96
      }
      camera.position.set(basePosition.x + parallax.x, basePosition.y + parallax.y, basePosition.z)
      camera.lookAt(lookTarget)

      const coreTarget = CORE_SCALE[currentMode]
      coreGroup.scale.setScalar(coreGroup.scale.x + (coreTarget - coreGroup.scale.x) * ease)
      character.update(dt, t, {
        mode: currentMode,
        pointer,
        hovered: hovered !== null && hovered.userData.kind === "character",
      })

      stars.rotation.y += dt * 0.01 * motion

      approachScale(skillsGroup, RINGS_SCALE[currentMode], ease)
      rings.forEach((ring) => {
        ring.spin.rotation.z += ring.speed * dt * motion
      })
      labels.forEach((label) => {
        label.visible = currentMode === "skills"
        if (label.visible) {
          label.userData.anchor.getWorldPosition(anchorPosition)
          label.position.set(anchorPosition.x, anchorPosition.y + 0.5, anchorPosition.z)
        }
      })

      approachScale(projectsGroup, PROJECTS_SCALE[currentMode], ease)
      if (projectsGroup.visible) {
        const targetAngle = -(currentIndex / cards.length) * Math.PI * 2
        let diff = targetAngle - projectsGroup.rotation.y
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        projectsGroup.rotation.y += diff * Math.min(ease * 1.4, 1)
        projectsGroup.updateMatrixWorld(true)

        cards.forEach((mesh) => {
          mesh.lookAt(camera.position)
          const worldAngle = mesh.userData.angle + projectsGroup.rotation.y
          const closeness = (Math.cos(worldAngle) + 1) / 2
          mesh.userData.closeness = closeness
          const targetScale = (0.7 + 0.3 * closeness) * (mesh === hovered ? 1.06 : 1)
          mesh.scale.setScalar(mesh.scale.x + (targetScale - mesh.scale.x) * Math.min(ease * 2, 1))
          mesh.material.opacity = 0.3 + 0.7 * closeness
        })
      }

      const hit = pick()
      if (hit !== hovered) {
        hovered = hit
        canvas.style.cursor = hit ? "pointer" : "default"
        const info =
          hit && hit.userData.kind === "skill"
            ? { name: hit.userData.name, group: hit.userData.group, level: hit.userData.level }
            : null
        callbacksRef.current.onSkillHover(info)
      }

      skillMeshes.forEach((mesh) => {
        const target = mesh.userData.hit === hovered ? 1.6 : 1
        mesh.scale.setScalar(mesh.scale.x + (target - mesh.scale.x) * Math.min(ease * 2, 1))
      })

      renderer.render(scene, camera)
    }

    tick()

    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener("pointermove", handlePointerMove)
      canvas.removeEventListener("pointerleave", handlePointerLeave)
      canvas.removeEventListener("click", handleClick)
      resizeObserver.disconnect()
      themeObserver.disconnect()
      cardHandles.forEach((handle) => handle.dispose())
      character.dispose()

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        const materials = Array.isArray(object.material)
          ? object.material
          : object.material
            ? [object.material]
            : []
        materials.forEach((material) => {
          if (material.map) material.map.dispose()
          material.dispose()
        })
      })

      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return <div ref={containerRef} className="absolute inset-0" />
}
