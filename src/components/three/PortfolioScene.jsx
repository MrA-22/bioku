import { useEffect, useRef } from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { skillGroups } from "../../data/profile"
import { projectsData } from "../../data/projects"
import {
  createDotTexture,
  createGlowTexture,
  createLabelSprite,
  createProjectCard,
} from "./canvasTextures"
import { createArena } from "./createArena"
import { createCharacter } from "./createCharacter"
import { createNebulaDomeMaterial } from "./shaders"
import { createSynthAudio } from "./synthAudio"

const isSoftwareGl = (() => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2")
    if (!gl) return true
    const ext = gl.getExtension("WEBGL_debug_renderer_info")
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
    const gpu = String(gl.getParameter(param))
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
  } catch {
    return true
  }
})()

const CAMERA_PRESETS = {
  core: { position: new THREE.Vector3(0, 0.4, 8.6), look: new THREE.Vector3(0, 0.12, 0) },
  skills: { position: new THREE.Vector3(0, 4.2, 16.9), look: new THREE.Vector3(0, -0.35, 0) },
  projects: { position: new THREE.Vector3(0, 0.7, 11.4), look: new THREE.Vector3(0, -0.1, 1.8) },
  contact: { position: new THREE.Vector3(0, 0.35, 8.2), look: new THREE.Vector3(0, 0.1, 0) },
}

const NEEDS = {
  core: { h: 5.2, w: 7.4 },
  skills: { h: 11.6, w: 16.0 },
  projects: { h: 4.5, w: 7.8 },
  contact: { h: 4.9, w: 7.0 },
}

const MOBILE_ZOOM = { core: 1, skills: 1, projects: 1.08, contact: 1 }

const CORE_SCALE = { core: 1.05, skills: 0.94, projects: 0.34, contact: 1.0 }
const RINGS_SCALE = { core: 0, skills: 1, projects: 0, contact: 0 }
const PROJECTS_SCALE = { core: 0, skills: 0, projects: 1, contact: 0 }

const GROUP_COLORS = ["#d6b378", "#5dd6c4", "#a78bfa"]

const MOODS = {
  space: {
    hemiSky: new THREE.Color(0xc8ddff),
    hemiGround: new THREE.Color(0x181c28),
    key: new THREE.Color(0xfff4e2),
    accent: new THREE.Color(0xd6b378),
    secondary: new THREE.Color(0x64b5f6),
    rim: new THREE.Color(0x8bb4ff),
    fogDark: new THREE.Color(0x03040a),
    nebulaB: new THREE.Color(0x28457a),
    gridHex: "#d6b378",
    planet: {
      bandA: new THREE.Color(0x263554),
      bandB: new THREE.Color(0xd4b27c),
      rim: new THREE.Color(0x7cc4ff),
      ringA: new THREE.Color(0xd6b378),
      ringB: new THREE.Color(0x6b82b8),
      moon: new THREE.Color(0xadb5c4),
    },
  },
  solar: {
    hemiSky: new THREE.Color(0xffe0b2),
    hemiGround: new THREE.Color(0x1a1426),
    key: new THREE.Color(0xfff0d4),
    accent: new THREE.Color(0xf59e0b),
    secondary: new THREE.Color(0x60a5fa),
    rim: new THREE.Color(0xfcd34d),
    fogDark: new THREE.Color(0x050611),
    nebulaB: new THREE.Color(0x3b2f63),
    gridHex: "#f59e0b",
    planet: {
      bandA: new THREE.Color(0x4a2e1f),
      bandB: new THREE.Color(0xf59e0b),
      rim: new THREE.Color(0xfde68a),
      ringA: new THREE.Color(0xfbbf24),
      ringB: new THREE.Color(0x60a5fa),
      moon: new THREE.Color(0xc4b5a5),
    },
  },
  galaxy: {
    hemiSky: new THREE.Color(0xc4b5fd),
    hemiGround: new THREE.Color(0x140d29),
    key: new THREE.Color(0xede9fe),
    accent: new THREE.Color(0xa78bfa),
    secondary: new THREE.Color(0x38bdf8),
    rim: new THREE.Color(0xf472b6),
    fogDark: new THREE.Color(0x050312),
    nebulaB: new THREE.Color(0x6d28d9),
    gridHex: "#a78bfa",
    planet: {
      bandA: new THREE.Color(0x2e1f5e),
      bandB: new THREE.Color(0x38bdf8),
      rim: new THREE.Color(0xf472b6),
      ringA: new THREE.Color(0xa78bfa),
      ringB: new THREE.Color(0x38bdf8),
      moon: new THREE.Color(0xa5b4fc),
    },
  },
}

const LIGHT_BASE_COLOR = new THREE.Color(0xf7f4ee)

const RING_CONFIG = [
  { radius: 3.9, tiltX: 1.18, tiltZ: 0.14, speed: 0.18 },
  { radius: 5.25, tiltX: 0.72, tiltZ: 0.42, speed: -0.12 },
  { radius: 6.5, tiltX: 1.32, tiltZ: -0.32, speed: 0.09 },
]

const CAROUSEL_RADIUS = 4.35
const BURST_COUNT = 28
const SHOOT_COUNT = 2
const WARP_COUNT = 42

// Reusable module-scope math helpers (zero GC inside animation loop)
const _vecA = new THREE.Vector3()
const _vecB = new THREE.Vector3()
const _originVec = new THREE.Vector3(0, 0.15, 0)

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

const isLightTheme = () => document.documentElement.getAttribute("data-theme") === "light"

const approachScale = (object, target, ease) => {
  const next = object.scale.x + (target - object.scale.x) * ease
  object.scale.setScalar(Math.max(next, 0.0001))
  object.visible = next > 0.02
}

export default function PortfolioScene({
  mode,
  activeIndex,
  paused = false,
  groupFilter = "all",
  mood = "space",
  accessory = "none",
  cameraMode = "hero",
  soundEnabled = false,
  greetingText = "",
  resetSignal = 0,
  waveSignal = 0,
  overdriveSignal = 0,
  onSkillHover,
  onProjectClick,
  onProjectStep,
  onPropClick,
  onCharacterClick,
  onSkillSelect,
  onError,
}) {
  const containerRef = useRef(null)
  const stateRef = useRef({
    mode,
    activeIndex,
    paused,
    groupFilter,
    mood,
    accessory,
    cameraMode,
    soundEnabled,
    greetingText,
  })
  const signalsRef = useRef({ resetSignal, waveSignal, overdriveSignal })
  const callbacksRef = useRef({
    onSkillHover,
    onProjectClick,
    onProjectStep,
    onPropClick,
    onCharacterClick,
    onSkillSelect,
    onError,
  })

  useEffect(() => {
    stateRef.current = {
      mode,
      activeIndex,
      paused,
      groupFilter,
      mood,
      accessory,
      cameraMode,
      soundEnabled,
      greetingText,
    }
  }, [mode, activeIndex, paused, groupFilter, mood, accessory, cameraMode, soundEnabled, greetingText])

  useEffect(() => {
    callbacksRef.current = {
      onSkillHover,
      onProjectClick,
      onProjectStep,
      onPropClick,
      onCharacterClick,
      onSkillSelect,
      onError,
    }
  }, [onSkillHover, onProjectClick, onProjectStep, onPropClick, onCharacterClick, onSkillSelect, onError])

  useEffect(() => {
    signalsRef.current.resetSignal = resetSignal
  }, [resetSignal])

  useEffect(() => {
    signalsRef.current.waveSignal = waveSignal
  }, [waveSignal])

  useEffect(() => {
    signalsRef.current.overdriveSignal = overdriveSignal
  }, [overdriveSignal])

  useEffect(() => {
    const container = containerRef.current

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: "high-performance",
      })
    } catch {
      callbacksRef.current.onError()
      return undefined
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.94
    renderer.domElement.style.touchAction = "none"
    container.appendChild(renderer.domElement)

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const motion = reduceMotion ? 0.25 : 1

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x03040a, 0.0075)
    scene.background = new THREE.Color(0x03040a)

    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envTarget.texture
    pmremGenerator.dispose()

    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220)
    const basePosition = new THREE.Vector3(0, 2.8, 16)
    const lookTarget = new THREE.Vector3(0, 0, 0)
    camera.position.copy(basePosition)

    // Selective-feel HDR Bloom composer on real GPUs only (software WebGL renders directly)
    let composer = null
    let bloomPass = null
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight)),
        0.16,
        0.32,
        1.08
      )
      composer.addPass(bloomPass)
      composer.addPass(new OutputPass())
    }

    const accentRgb = readVar("--accent", [214, 179, 120])
    const accentInt = { r: accentRgb[0], g: accentRgb[1], b: accentRgb[2] }
    const accent = toColor(accentRgb)
    const secondary = new THREE.Color(0x5dd6c4)

    // Deep procedural GLSL nebula cosmic horizon dome
    const nebulaMat = createNebulaDomeMaterial()
    const nebulaDome = new THREE.Mesh(new THREE.SphereGeometry(95, 36, 24), nebulaMat)
    scene.add(nebulaDome)

    // Balanced, glare-free 3-point space lighting rig
    const hemiLight = new THREE.HemisphereLight(0xc8ddff, 0x181c28, 0.72)
    scene.add(hemiLight)
    const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.38)
    keyLight.position.set(4, 7, 6)
    scene.add(keyLight)
    const accentLight = new THREE.PointLight(accent, 14, 42)
    accentLight.position.set(-4.5, -1.2, 3.5)
    scene.add(accentLight)
    const coreReactorLight = new THREE.PointLight(accent, 3.5, 16)
    coreReactorLight.position.set(0, -1.35, 1.2)
    scene.add(coreReactorLight)
    const rimLight = new THREE.DirectionalLight(0x8bb4ff, 0.85)
    rimLight.position.set(-5, 3.5, -6.5)
    scene.add(rimLight)

    const dotTexture = createDotTexture()
    const glowTexture = createGlowTexture()
    const synth = createSynthAudio()

    // Monumental Futuristic Arena (Dyson rings, monolith pylons, conduits, shards, GLSL floor)
    const arena = createArena(accent, secondary)
    scene.add(arena.group)

    // Hero Character
    const character = createCharacter(accent)
    character.group.position.y = -1.72
    const coreGroup = new THREE.Group()
    coreGroup.scale.setScalar(0.01)
    coreGroup.add(character.group)
    scene.add(coreGroup)

    // Clean deep-space starfield (crisp & uncluttered)
    const starCount = 480
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i += 1) {
      const radius = 28 + Math.random() * 52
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
      map: dotTexture,
      alphaTest: 0.02,
      size: 0.19,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    })
    const stars = new THREE.Points(starGeometry, starMaterial)
    scene.add(stars)

    // Shooting stars streaking through background sky
    const shooters = Array.from({ length: SHOOT_COUNT }, (_, idx) => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3))
      const mat = new THREE.LineBasicMaterial({
        color: accent.clone(),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const line = new THREE.Line(geo, mat)
      scene.add(line)
      return {
        line,
        geo,
        mat,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        life: 0,
        cooldown: 1.4 + idx * 3.1,
      }
    })

    // Hyperspace Warp Streaks (surge dramatically toward camera on Overdrive)
    const warpGeo = new THREE.BufferGeometry()
    const warpArr = new Float32Array(WARP_COUNT * 6)
    const warpSeeds = Array.from({ length: WARP_COUNT }, () => {
      const a = Math.random() * Math.PI * 2
      const r = 4.2 + Math.random() * 14
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.72,
        z: -42 + Math.random() * 58,
        speed: 22 + Math.random() * 28,
      }
    })
    warpGeo.setAttribute("position", new THREE.BufferAttribute(warpArr, 3))
    const warpMat = new THREE.LineBasicMaterial({
      color: accent.clone(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const warpLines = new THREE.LineSegments(warpGeo, warpMat)
    warpLines.visible = false
    scene.add(warpLines)

    // Very sparse distant cosmic wisps (keeps viewport ultra-clean)
    const dustCount = 32
    const dustPositions = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i += 1) {
      const r = 6.5 + Math.random() * 10.5
      const a = Math.random() * Math.PI * 2
      dustPositions[i * 3] = Math.cos(a) * r
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.0
      dustPositions[i * 3 + 2] = Math.sin(a) * r
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3))
    const dustMat = new THREE.PointsMaterial({
      color: accent.clone(),
      map: glowTexture,
      size: 0.22,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const dustCloud = new THREE.Points(dustGeo, dustMat)
    scene.add(dustCloud)

    // Click burst particle pool (zero allocations at runtime)
    const burstPos = new Float32Array(BURST_COUNT * 3)
    const burstVel = Array.from({ length: BURST_COUNT }, () => new THREE.Vector3())
    const burstGeo = new THREE.BufferGeometry()
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3))
    const burstMat = new THREE.PointsMaterial({
      color: accent.clone(),
      map: glowTexture,
      size: 0.3,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
    const burstPoints = new THREE.Points(burstGeo, burstMat)
    burstPoints.visible = false
    scene.add(burstPoints)
    let burstLife = 0

    const triggerBurst = (origin, hexColor, power = 1) => {
      if (hexColor) burstMat.color.set(hexColor)
      else burstMat.color.copy(accentLight.color)
      burstLife = 1
      burstPoints.visible = true
      for (let i = 0; i < BURST_COUNT; i += 1) {
        burstPos[i * 3] = origin.x
        burstPos[i * 3 + 1] = origin.y
        burstPos[i * 3 + 2] = origin.z
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = (2.2 + Math.random() * 4.8) * power
        burstVel[i].set(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed * 0.9,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      }
      burstGeo.attributes.position.needsUpdate = true
    }

    // Energy tether beam + traveling pulse orb linking character core to active skill node
    const tetherGeo = new THREE.BufferGeometry()
    tetherGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3))
    const tetherMat = new THREE.LineBasicMaterial({
      color: accent.clone(),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const tetherLine = new THREE.Line(tetherGeo, tetherMat)
    tetherLine.visible = false
    scene.add(tetherLine)

    const tetherOrb = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: accent.clone(),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    tetherOrb.scale.setScalar(0.58)
    tetherOrb.visible = false
    scene.add(tetherOrb)

    // Interactive skills orbital observatory
    const skillsGroup = new THREE.Group()
    skillsGroup.scale.setScalar(RINGS_SCALE.core)
    scene.add(skillsGroup)

    const coreGeos = [
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.SphereGeometry(0.2, 24, 24),
      new THREE.DodecahedronGeometry(0.22, 0),
    ]
    const nodeRingGeo = new THREE.TorusGeometry(0.32, 0.015, 8, 32)
    const hitGeometry = new THREE.SphereGeometry(0.62, 10, 10)
    const hitMaterial = new THREE.MeshBasicMaterial({ visible: false })
    const labelsGroup = new THREE.Group()
    scene.add(labelsGroup)

    const ringMaterials = []
    const rings = []
    const ringPulses = []
    const skillNodes = []
    const skillHits = []
    let selectedSkillHit = null

    skillGroups.forEach((group, groupIndex) => {
      const config = RING_CONFIG[groupIndex % RING_CONFIG.length]
      const catHex = GROUP_COLORS[groupIndex % GROUP_COLORS.length]
      const catColor = new THREE.Color(catHex)

      const tilt = new THREE.Group()
      tilt.rotation.set(config.tiltX, 0, config.tiltZ)
      const spin = new THREE.Group()
      tilt.add(spin)

      const ringMaterial = new THREE.MeshBasicMaterial({
        color: catColor,
        transparent: true,
        opacity: 0.45,
      })
      ringMaterials.push({ mat: ringMaterial, group: group.title, baseOpacity: 0.45 })
      spin.add(new THREE.Mesh(new THREE.TorusGeometry(config.radius, 0.02, 8, 160), ringMaterial))

      const innerRailMat = new THREE.MeshBasicMaterial({
        color: catColor,
        transparent: true,
        opacity: 0.16,
      })
      ringMaterials.push({ mat: innerRailMat, group: group.title, baseOpacity: 0.16 })
      spin.add(new THREE.Mesh(new THREE.TorusGeometry(config.radius - 0.18, 0.008, 6, 128), innerRailMat))

      const pulseOrb = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: catColor,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      pulseOrb.scale.setScalar(0.75)
      spin.add(pulseOrb)
      ringPulses.push({
        orb: pulseOrb,
        radius: config.radius,
        angle: groupIndex * 2.1,
        speed: config.speed * 4.2,
        group: group.title,
      })

      const nodeMaterial = new THREE.MeshPhysicalMaterial({
        color: catColor,
        emissive: catColor,
        emissiveIntensity: 0.55,
        metalness: 0.72,
        roughness: 0.16,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        toneMapped: false,
      })
      const haloMatBase = new THREE.SpriteMaterial({
        map: glowTexture,
        color: catColor,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })

      const constPoints = []
      group.skills.forEach((skill, skillIndex) => {
        const angle = (skillIndex / group.skills.length) * Math.PI * 2
        const x = Math.cos(angle) * config.radius
        const y = Math.sin(angle) * config.radius
        constPoints.push(new THREE.Vector3(x, y, 0))

        const nodeHolder = new THREE.Group()
        nodeHolder.position.set(x, y, 0)

        const mesh = new THREE.Mesh(coreGeos[groupIndex % coreGeos.length], nodeMaterial.clone())
        nodeHolder.add(mesh)

        const orbitRing = new THREE.Mesh(
          nodeRingGeo,
          new THREE.MeshBasicMaterial({
            color: catColor,
            transparent: true,
            opacity: 0.55,
          })
        )
        orbitRing.rotation.set(Math.PI / 3, angle, 0)
        nodeHolder.add(orbitRing)

        const aura = new THREE.Sprite(haloMatBase.clone())
        aura.scale.setScalar(1.0)
        nodeHolder.add(aura)

        const hit = new THREE.Mesh(hitGeometry, hitMaterial)
        hit.userData = {
          kind: "skill",
          name: skill.name,
          group: group.title,
          color: catHex,
          level: levelLabel(skill.level),
          node: nodeHolder,
        }
        nodeHolder.add(hit)
        skillHits.push(hit)

        const label = createLabelSprite(skill.name, catHex)
        label.userData = { anchor: nodeHolder, group: group.title }
        labelsGroup.add(label)

        spin.add(nodeHolder)
        skillNodes.push({
          holder: nodeHolder,
          mesh,
          orbitRing,
          aura,
          hit,
          label,
          group: group.title,
          color: catHex,
        })
      })

      if (constPoints.length > 1) {
        constPoints.push(constPoints[0].clone())
        const constGeo = new THREE.BufferGeometry().setFromPoints(constPoints)
        const constMat = new THREE.LineBasicMaterial({
          color: catColor,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        ringMaterials.push({ mat: constMat, group: group.title, baseOpacity: 0.22 })
        spin.add(new THREE.Line(constGeo, constMat))
      }

      skillsGroup.add(tilt)
      rings.push({ spin, speed: config.speed, group: group.title })
    })

    // Upgraded Project Carousel with metallic holographic housings & base rail ring
    const projectsGroup = new THREE.Group()
    projectsGroup.scale.setScalar(0.0001)
    projectsGroup.visible = false
    scene.add(projectsGroup)

    const carouselRailMat = new THREE.MeshBasicMaterial({
      color: accent.clone(),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const carouselRail = new THREE.Mesh(
      new THREE.TorusGeometry(CAROUSEL_RADIUS, 0.024, 8, 128),
      carouselRailMat
    )
    carouselRail.rotation.x = Math.PI / 2
    carouselRail.position.y = -1.24
    projectsGroup.add(carouselRail)

    const planeGeometry = new THREE.PlaneGeometry(3.3, 2.06)
    const housingGeo = new THREE.BoxGeometry(3.48, 2.24, 0.06)
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x11131b,
      metalness: 0.88,
      roughness: 0.26,
    })
    const trimBarGeo = new THREE.BoxGeometry(1.4, 0.045, 0.09)
    const trimBarMat = new THREE.MeshStandardMaterial({
      color: accent.clone(),
      emissive: accent.clone(),
      emissiveIntensity: 1.35,
      toneMapped: false,
    })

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

      // Sleek metallic frame housing + glowing top/bottom accent rails
      const backing = new THREE.Mesh(housingGeo, housingMat)
      backing.position.z = -0.042
      mesh.add(backing)
      const topRail = new THREE.Mesh(trimBarGeo, trimBarMat)
      topRail.position.set(0, 1.13, -0.01)
      mesh.add(topRail)
      const botRail = new THREE.Mesh(trimBarGeo, trimBarMat)
      botRail.position.set(0, -1.13, -0.01)
      mesh.add(botRail)

      projectsGroup.add(mesh)
      return mesh
    })

    let lastMoodKey = ""
    let lastAccessory = ""
    let lastModeSeen = stateRef.current.mode
    let overdrivePulse = 0
    let cameraShake = 0
    let lightMode = isLightTheme()

    const applyTheme = () => {
      lightMode = isLightTheme()
      starMaterial.color.copy(toColor(readVar("--ink", [241, 238, 230])))
      starMaterial.opacity = lightMode ? 0.3 : 0.82
      if (bloomPass) {
        bloomPass.strength = lightMode ? 0.08 : 0.16
        bloomPass.threshold = lightMode ? 1.15 : 1.08
      }
    }
    applyTheme()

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
      if (composer) composer.setSize(width, height)
      if (bloomPass) bloomPass.resolution.set(width, height)
      camera.aspect = width / height
      const shiftX = width / height > 1.25 && width > 960 ? width * 0.08 : 0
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
      const { mode: currentMode, groupFilter: filter } = stateRef.current
      let list = []
      if (currentMode === "core" || currentMode === "contact") {
        list = [character.hitbox, ...character.propHits]
      }
      if (currentMode === "skills") {
        list = filter === "all" ? skillHits : skillHits.filter((h) => h.userData.group === filter)
      }
      if (currentMode === "projects") list = cards.filter((card) => card.userData.closeness > 0.3)
      if (list.length === 0) return null
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(list, false)[0]
      return hit ? hit.object : null
    }

    // Active pointer tracking for orbit drag + two-finger pinch-to-zoom
    const activePointers = new Map()
    let pinchStartDist = 0
    let pinchStartZoom = 0

    const drag = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: 0,
      yawTarget: 0,
      yawCurrent: 0,
      pitchTarget: 0,
      pitchCurrent: 0,
      zoomOffset: 0,
      zoomCurrent: 0,
      carouselOffset: 0,
    }

    let lastResetSignal = signalsRef.current.resetSignal
    let lastWaveSignal = signalsRef.current.waveSignal
    let lastOverdriveSignal = signalsRef.current.overdriveSignal

    const handlePointerDown = (event) => {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      canvas.setPointerCapture?.(event.pointerId)

      if (activePointers.size === 2) {
        const pts = [...activePointers.values()]
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
        pinchStartZoom = drag.zoomOffset
        drag.active = false
        return
      }

      drag.active = true
      drag.pointerId = event.pointerId
      drag.startX = event.clientX
      drag.startY = event.clientY
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      drag.moved = 0
    }

    const handlePointerMove = (event) => {
      if (activePointers.has(event.pointerId)) {
        activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      }

      if (activePointers.size === 2) {
        const pts = [...activePointers.values()]
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
        if (pinchStartDist > 0) {
          const delta = (pinchStartDist - dist) * 0.02
          drag.zoomOffset = THREE.MathUtils.clamp(pinchStartZoom + delta, -2.8, 4.8)
        }
        return
      }

      if (drag.active && event.pointerId === drag.pointerId) {
        const dx = event.clientX - drag.lastX
        const dy = event.clientY - drag.lastY
        drag.moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
        drag.lastX = event.clientX
        drag.lastY = event.clientY

        const { mode: currentMode } = stateRef.current
        if (currentMode === "core" || currentMode === "contact") {
          drag.yawTarget += dx * 0.011
          drag.pitchTarget = THREE.MathUtils.clamp(drag.pitchTarget + dy * 0.005, -0.45, 0.55)
        } else if (currentMode === "skills") {
          drag.yawTarget += dx * 0.009
          drag.pitchTarget = THREE.MathUtils.clamp(drag.pitchTarget + dy * 0.005, -0.5, 0.65)
        } else if (currentMode === "projects") {
          drag.carouselOffset = THREE.MathUtils.clamp(drag.carouselOffset + dx * 0.0048, -0.95, 0.95)
        }
        if (event.pointerType === "touch") return
      }
      if (event.pointerType === "touch") return
      updatePointer(event)
    }

    const endDrag = (event) => {
      activePointers.delete(event.pointerId)
      if (activePointers.size < 2) pinchStartDist = 0

      if (!drag.active || (event.pointerId !== undefined && event.pointerId !== drag.pointerId)) {
        return
      }
      const totalDx = event.clientX - drag.startX
      const { mode: currentMode } = stateRef.current
      if (currentMode === "projects" && Math.abs(totalDx) > 40) {
        callbacksRef.current.onProjectStep?.(totalDx < 0 ? 1 : -1)
      }
      drag.carouselOffset = 0
      drag.active = false
      drag.pointerId = null
      canvas.releasePointerCapture?.(event.pointerId)
    }

    const handleWheel = (event) => {
      event.preventDefault()
      drag.zoomOffset = THREE.MathUtils.clamp(drag.zoomOffset + event.deltaY * 0.0045, -2.8, 4.8)
    }

    const handleDoubleClick = () => {
      drag.yawTarget = 0
      drag.pitchTarget = 0
      drag.zoomOffset = 0
    }

    const handlePointerLeave = () => pointer.set(2, 2)

    const handleClick = (event) => {
      if (drag.moved > 10) return
      updatePointer(event)
      const target = pick()
      if (event.pointerType && event.pointerType !== "mouse") {
        pointer.set(2, 2)
      }
      if (!target) {
        if (stateRef.current.mode === "skills") {
          selectedSkillHit = null
          callbacksRef.current.onSkillSelect(null)
        }
        return
      }
      if (target.userData.kind === "project") {
        synth.playMode()
        callbacksRef.current.onProjectClick(target.userData.index, target.userData.id)
      }
      if (target.userData.kind === "prop") {
        target.getWorldPosition(_vecB)
        triggerBurst(_vecB, null, 1.15)
        synth.playMode()
        callbacksRef.current.onPropClick?.(target.userData.targetMode)
      }
      if (target.userData.kind === "character") {
        character.poke()
        arena.triggerShock()
        triggerBurst(_vecA.set(0, 0.85, 0), null, 1.1)
        synth.playPoke()
        callbacksRef.current.onCharacterClick()
      }
      if (target.userData.kind === "skill") {
        selectedSkillHit = target
        target.getWorldPosition(_vecB)
        triggerBurst(_vecB, target.userData.color, 1.0)
        synth.playSkill()
        callbacksRef.current.onSkillSelect({
          name: target.userData.name,
          group: target.userData.group,
          level: target.userData.level,
          color: target.userData.color,
        })
      }
    }

    const canvas = renderer.domElement
    canvas.addEventListener("pointerdown", handlePointerDown)
    canvas.addEventListener("pointermove", handlePointerMove)
    canvas.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointercancel", endDrag)
    canvas.addEventListener("pointerleave", handlePointerLeave)
    canvas.addEventListener("wheel", handleWheel, { passive: false })
    canvas.addEventListener("dblclick", handleDoubleClick)
    canvas.addEventListener("click", handleClick)

    const clock = new THREE.Clock()
    let frameId = 0
    let disposed = false
    let lastGreetingShown = ""
    let lastSoundState = false

    const renderFrame = () => {
      if (composer) composer.render()
      else renderer.render(scene, camera)
    }

    const afterDraw = (cb) => {
      const gl = renderer.getContext()
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80)
        return
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync)
          return
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5)
        } else {
          if (sync) gl.deleteSync(sync)
          frameId = window.setTimeout(cb, 80)
        }
      }
      frameId = window.setTimeout(poll, 5)
    }

    const scheduleNext = () => {
      if (disposed) return
      if (isSoftwareGl) afterDraw(tick)
      else frameId = requestAnimationFrame(tick)
    }

    const tick = () => {
      if (disposed) return
      if (document.hidden) {
        scheduleNext()
        return
      }

      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const {
        mode: currentMode,
        activeIndex: currentIndex,
        paused: isPaused,
        groupFilter: filter,
        mood: moodKey,
        accessory: accKey,
        cameraMode: camMode,
        soundEnabled: sfxOn,
        greetingText: greet,
      } = stateRef.current
      const ease = 1 - Math.exp(-dt * 3.4)

      if (sfxOn !== lastSoundState) {
        lastSoundState = sfxOn
        synth.setEnabled(sfxOn)
      }

      if (currentMode !== lastModeSeen) {
        lastModeSeen = currentMode
        synth.playMode()
      }

      // Smoothly transition lighting mood presets + nebula sky + fog
      const activeMood = MOODS[moodKey] || MOODS.space
      const moodEase = Math.min(dt * 4, 1)
      hemiLight.color.lerp(activeMood.hemiSky, moodEase)
      hemiLight.groundColor.lerp(activeMood.hemiGround, moodEase)
      keyLight.color.lerp(activeMood.key, moodEase)
      accentLight.color.lerp(activeMood.accent, moodEase)
      coreReactorLight.color.lerp(activeMood.accent, moodEase)
      rimLight.color.lerp(activeMood.rim, moodEase)
      dustMat.color.lerp(activeMood.accent, moodEase)
      warpMat.color.lerp(activeMood.accent, moodEase)
      carouselRailMat.color.lerp(activeMood.accent, moodEase)
      trimBarMat.color.lerp(activeMood.accent, moodEase)
      trimBarMat.emissive.lerp(activeMood.accent, moodEase)
      shooters.forEach((s) => s.mat.color.lerp(activeMood.accent, moodEase))

      const targetBase = lightMode ? LIGHT_BASE_COLOR : activeMood.fogDark
      scene.background.lerp(targetBase, moodEase)
      scene.fog.color.lerp(targetBase, moodEase)
      nebulaMat.uniforms.uBase.value.lerp(targetBase, moodEase)
      nebulaMat.uniforms.uColorA.value.lerp(activeMood.accent, moodEase)
      nebulaMat.uniforms.uColorB.value.lerp(activeMood.nebulaB, moodEase)
      nebulaMat.uniforms.uLightMode.value += ((lightMode ? 1 : 0) - nebulaMat.uniforms.uLightMode.value) * moodEase
      nebulaMat.uniforms.uTime.value = t

      if (moodKey !== lastMoodKey) {
        lastMoodKey = moodKey
        const resolvedTheme = MOODS[moodKey] ? moodKey : "space"
        arena.setTheme(resolvedTheme)
        character.setAccent(activeMood.accent)
        arena.setColors(activeMood.accent, activeMood.secondary, activeMood.planet)
      }

      if (accKey !== lastAccessory) {
        lastAccessory = accKey
        character.setAccessory(accKey)
      }

      // Speech bubble on poke/wave
      if (greet && greet !== lastGreetingShown) {
        lastGreetingShown = greet
        character.say(greet)
      }

      // UI action signals
      if (signalsRef.current.resetSignal !== lastResetSignal) {
        lastResetSignal = signalsRef.current.resetSignal
        drag.yawTarget = 0
        drag.pitchTarget = 0
        drag.zoomOffset = 0
      }
      if (signalsRef.current.waveSignal !== lastWaveSignal) {
        lastWaveSignal = signalsRef.current.waveSignal
        character.poke()
        arena.triggerShock()
        triggerBurst(_vecA.set(0, 0.85, 0), null, 1.15)
        synth.playPoke()
        if (greet) character.say(greet)
      }
      if (signalsRef.current.overdriveSignal !== lastOverdriveSignal) {
        lastOverdriveSignal = signalsRef.current.overdriveSignal
        overdrivePulse = 1.0
        cameraShake = 0.24
        arena.triggerShock()
        character.triggerOverdrive()
        triggerBurst(_vecA.set(0, 0.4, 0), activeMood.accent.getStyle(), 1.85)
        synth.playOverdrive()
      }

      // Decay overdrive & micro shake
      overdrivePulse = Math.max(0, overdrivePulse - dt * 0.38)
      cameraShake = Math.max(0, cameraShake - dt * 1.1)
      nebulaMat.uniforms.uPulse.value = overdrivePulse
      coreReactorLight.intensity = 3.5 + overdrivePulse * 18
      accentLight.intensity = 14 + overdrivePulse * 16
      if (bloomPass) {
        bloomPass.strength = (lightMode ? 0.08 : 0.16) + overdrivePulse * (lightMode ? 0.08 : 0.24)
      }

      // Smooth drag values
      drag.yawCurrent += (drag.yawTarget - drag.yawCurrent) * Math.min(ease * 2.2, 1)
      drag.pitchCurrent += (drag.pitchTarget - drag.pitchCurrent) * Math.min(ease * 2.2, 1)
      drag.zoomCurrent += (drag.zoomOffset - drag.zoomCurrent) * Math.min(ease * 2.2, 1)

      // Camera presets & cinematic angles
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

      // Dynamic FOV punch during overdrive
      const targetFov = 46 + overdrivePulse * 9
      camera.fov += (targetFov - camera.fov) * Math.min(dt * 6, 1)
      camera.updateProjectionMatrix()

      desired.copy(preset.position)
      desired.z = desired.z * fit + drag.zoomCurrent
      desired.y += drag.pitchCurrent * 4.5
      desiredLook.copy(preset.look)

      if (camMode === "low") {
        desired.y = -0.95 + drag.pitchCurrent * 2.5
        desiredLook.y = 0.72
        desired.z *= 0.92
      } else if (camMode === "top") {
        desired.y = 7.4 * fit + drag.pitchCurrent * 2.5
        desired.z = desired.z * 0.86
        desiredLook.y = -0.35
      } else if (camMode === "cinema" && !drag.active) {
        const orbitR = desired.z * 0.96
        const orbitA = Math.sin(t * 0.24) * 0.72
        desired.x = Math.sin(orbitA) * orbitR
        desired.z = Math.cos(orbitA) * orbitR
        desired.y += Math.sin(t * 0.42) * 1.15
      }

      if (isPortrait && (currentMode === "core" || currentMode === "contact") && camMode === "hero") {
        desired.x -= 0.45
        desiredLook.x -= 0.45
      }

      basePosition.lerp(desired, ease)
      lookTarget.lerp(desiredLook, ease)

      parallax.x += (pointer.x * 0.65 - parallax.x) * ease
      parallax.y += (pointer.y * 0.35 - parallax.y) * ease
      if (Math.abs(pointer.x) > 1.5) {
        parallax.x *= 0.94
        parallax.y *= 0.94
      }
      const shakeX = cameraShake > 0 ? Math.sin(t * 58) * cameraShake : 0
      const shakeY = cameraShake > 0 ? Math.cos(t * 64) * cameraShake : 0
      camera.position.set(
        basePosition.x + parallax.x + shakeX,
        basePosition.y + parallax.y + shakeY,
        basePosition.z
      )
      camera.lookAt(lookTarget)

      // Update monumental arena & hero character
      arena.update(dt, t, {
        mode: currentMode,
        pulse: overdrivePulse,
        motion,
        isLight: lightMode,
      })

      const coreTarget = CORE_SCALE[currentMode]
      coreGroup.scale.setScalar(coreGroup.scale.x + (coreTarget - coreGroup.scale.x) * ease)
      coreGroup.rotation.y = currentMode === "core" || currentMode === "contact" ? drag.yawCurrent : 0
      character.update(dt, t, {
        mode: currentMode,
        pointer,
        hovered: hovered !== null && hovered.userData.kind === "character",
        hoveredProp: hovered && hovered.userData.kind === "prop" ? hovered.userData.name : null,
      })

      stars.rotation.y += dt * (0.008 + overdrivePulse * 0.08) * motion
      dustCloud.rotation.y -= dt * (0.03 + overdrivePulse * 0.14) * motion

      // Shooting stars
      shooters.forEach((s) => {
        if (s.life > 0) {
          s.life -= dt
          s.pos.addScaledVector(s.vel, dt)
          const arr = s.geo.attributes.position.array
          arr[0] = s.pos.x
          arr[1] = s.pos.y
          arr[2] = s.pos.z
          arr[3] = s.pos.x - s.vel.x * 0.18
          arr[4] = s.pos.y - s.vel.y * 0.18
          arr[5] = s.pos.z - s.vel.z * 0.18
          s.geo.attributes.position.needsUpdate = true
          s.mat.opacity = Math.max(0, s.life * 0.85)
        } else {
          s.cooldown -= dt * (1 + overdrivePulse * 5)
          if (s.cooldown <= 0 && !reduceMotion) {
            s.pos.set(16 + Math.random() * 14, 7 + Math.random() * 12, -24 - Math.random() * 16)
            s.vel.set(-20 - Math.random() * 12, -7 - Math.random() * 6, 0)
            s.life = 1.15
            s.cooldown = 3.5 + Math.random() * 5.5
          }
        }
      })

      // Hyperspace warp streaks during Overdrive
      if (overdrivePulse > 0.02 && !reduceMotion) {
        warpLines.visible = true
        warpMat.opacity = overdrivePulse * 0.82
        const tailLen = 1.8 + overdrivePulse * 7.5
        for (let i = 0; i < WARP_COUNT; i += 1) {
          const w = warpSeeds[i]
          w.z += w.speed * dt * (1 + overdrivePulse * 2.4)
          if (w.z > 16) w.z = -46
          const base = i * 6
          warpArr[base] = w.x
          warpArr[base + 1] = w.y
          warpArr[base + 2] = w.z
          warpArr[base + 3] = w.x
          warpArr[base + 4] = w.y
          warpArr[base + 5] = w.z - tailLen
        }
        warpGeo.attributes.position.needsUpdate = true
      } else {
        warpLines.visible = false
      }

      // Click burst particles
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - dt * 1.15)
        const arr = burstGeo.attributes.position.array
        for (let i = 0; i < BURST_COUNT; i += 1) {
          arr[i * 3] += burstVel[i].x * dt
          arr[i * 3 + 1] += burstVel[i].y * dt
          arr[i * 3 + 2] += burstVel[i].z * dt
          burstVel[i].multiplyScalar(0.945)
        }
        burstGeo.attributes.position.needsUpdate = true
        burstMat.opacity = burstLife * 0.95
        if (burstLife <= 0) burstPoints.visible = false
      }

      // Orbit rings & filter emphasis
      approachScale(skillsGroup, RINGS_SCALE[currentMode], ease)
      skillsGroup.rotation.y = currentMode === "skills" ? drag.yawCurrent : 0
      skillsGroup.rotation.x = currentMode === "skills" ? drag.pitchCurrent * 0.35 : 0

      const hoverSlow = hovered && hovered.userData.kind === "skill" ? 0.25 : 1
      const orbitFactor = isPaused ? 0 : motion * hoverSlow * (1 + overdrivePulse * 2.8)
      rings.forEach((ring) => {
        const activeRing = filter === "all" || filter === ring.group
        ring.spin.rotation.z += ring.speed * dt * orbitFactor * (activeRing ? 1 : 0.35)
      })
      ringPulses.forEach((p) => {
        p.angle += p.speed * dt * (isPaused ? 0.2 : motion * (1 + overdrivePulse * 2.5))
        p.orb.position.set(Math.cos(p.angle) * p.radius, Math.sin(p.angle) * p.radius, 0)
        const match = filter === "all" || filter === p.group
        p.orb.material.opacity = match ? 0.95 : 0.12
      })
      ringMaterials.forEach((entry) => {
        const match = filter === "all" || filter === entry.group
        const targetOp = match ? entry.baseOpacity : 0.06
        entry.mat.opacity += (targetOp - entry.mat.opacity) * Math.min(ease * 2, 1)
      })

      // Update skill nodes, anti-overlap label fade, and energy tether + traveling pulse
      const focusHit =
        currentMode === "skills"
          ? hovered && hovered.userData.kind === "skill"
            ? hovered
            : selectedSkillHit
          : null

      skillNodes.forEach((node) => {
        const isMatch = filter === "all" || filter === node.group
        const isFocus = focusHit === node.hit
        node.mesh.rotation.x += dt * (isFocus ? 2.4 : 0.75) * motion
        node.mesh.rotation.y += dt * (isFocus ? 2.8 : 0.95) * motion
        node.orbitRing.rotation.z += dt * (isFocus ? 3.5 : 1.0) * motion

        const targetScale = isFocus ? 1.52 : isMatch ? 1 : 0.65
        node.holder.scale.setScalar(
          node.holder.scale.x + (targetScale - node.holder.scale.x) * Math.min(ease * 2.5, 1)
        )
        node.mesh.material.emissiveIntensity = (isFocus ? 1.25 : isMatch ? 0.52 : 0.06) + overdrivePulse * 0.65
        node.aura.material.opacity = isFocus ? 0.95 : isMatch ? 0.55 : 0.08
        node.aura.scale.setScalar(isFocus ? 1.6 : isMatch ? 1.0 : 0.55)

        node.label.visible = currentMode === "skills"
        if (node.label.visible) {
          node.holder.getWorldPosition(anchorPosition)
          node.label.position.set(anchorPosition.x, anchorPosition.y + 0.52, anchorPosition.z)

          const nearHead =
            !isFocus &&
            anchorPosition.z > 0.2 &&
            Math.abs(anchorPosition.x) < 1.35 &&
            anchorPosition.y > -0.7 &&
            anchorPosition.y < 1.85

          const depthFactor = THREE.MathUtils.clamp((anchorPosition.z + 7) / 14, 0.45, 1)
          const targetOpacity = isFocus ? 1 : !isMatch ? 0.14 : nearHead ? 0.18 : 0.94 * depthFactor
          node.label.material.opacity += (targetOpacity - node.label.material.opacity) * 0.18
          const ls = isFocus ? 1.18 : 0.85 + 0.2 * depthFactor
          node.label.scale.set(1.38 * ls, 0.315 * ls, 1)
        }
      })

      if (focusHit) {
        focusHit.getWorldPosition(anchorPosition)
        const pos = tetherGeo.attributes.position.array
        pos[0] = _originVec.x
        pos[1] = _originVec.y
        pos[2] = _originVec.z
        pos[3] = anchorPosition.x
        pos[4] = anchorPosition.y
        pos[5] = anchorPosition.z
        tetherGeo.attributes.position.needsUpdate = true
        tetherMat.color.set(focusHit.userData.color)
        tetherLine.visible = true

        const f = (t * 1.45) % 1
        tetherOrb.position.lerpVectors(_originVec, anchorPosition, f)
        tetherOrb.material.color.set(focusHit.userData.color)
        tetherOrb.visible = true
      } else {
        tetherLine.visible = false
        tetherOrb.visible = false
      }

      // Project carousel
      approachScale(projectsGroup, PROJECTS_SCALE[currentMode], ease)
      if (projectsGroup.visible) {
        const targetAngle = -(currentIndex / cards.length) * Math.PI * 2 + drag.carouselOffset
        let diff = targetAngle - projectsGroup.rotation.y
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        projectsGroup.rotation.y += diff * Math.min(ease * (drag.active ? 4 : 1.4), 1)
        projectsGroup.updateMatrixWorld(true)

        cards.forEach((mesh) => {
          mesh.lookAt(camera.position)
          const worldAngle = mesh.userData.angle + projectsGroup.rotation.y
          const closeness = (Math.cos(worldAngle) + 1) / 2
          mesh.userData.closeness = closeness
          const targetScale = (0.72 + 0.32 * closeness) * (mesh === hovered ? 1.07 : 1)
          mesh.scale.setScalar(mesh.scale.x + (targetScale - mesh.scale.x) * Math.min(ease * 2, 1))
          mesh.material.opacity = 0.28 + 0.72 * closeness
        })
      }

      const hit = pick()
      if (hit !== hovered) {
        hovered = hit
        canvas.style.cursor = hit ? "pointer" : drag.active ? "grabbing" : "grab"
        const info =
          hit && hit.userData.kind === "skill"
            ? {
                name: hit.userData.name,
                group: hit.userData.group,
                level: hit.userData.level,
                color: hit.userData.color,
              }
            : null
        callbacksRef.current.onSkillHover(info)
      }

      renderFrame()
      scheduleNext()
    }

    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      window.clearTimeout(frameId)
      canvas.removeEventListener("pointerdown", handlePointerDown)
      canvas.removeEventListener("pointermove", handlePointerMove)
      canvas.removeEventListener("pointerup", endDrag)
      canvas.removeEventListener("pointercancel", endDrag)
      canvas.removeEventListener("pointerleave", handlePointerLeave)
      canvas.removeEventListener("wheel", handleWheel)
      canvas.removeEventListener("dblclick", handleDoubleClick)
      canvas.removeEventListener("click", handleClick)
      resizeObserver.disconnect()
      themeObserver.disconnect()
      cardHandles.forEach((handle) => handle.dispose())
      arena.dispose()
      character.dispose()
      nebulaMat.dispose()
      synth.dispose()
      envTarget.dispose()
      dotTexture.dispose()
      glowTexture.dispose()
      if (composer) composer.dispose()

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

  return <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
}
