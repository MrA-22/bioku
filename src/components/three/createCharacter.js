import * as THREE from "three"
import {
  createDotTexture,
  createLightBeamTexture,
  createPedestalDialTexture,
  createSpeechBubbleSprite,
  loadFonts,
  roundedRect,
} from "./canvasTextures"

const OUTLINE_COLOR = 0x0a0908

const SCREEN_W = 560
const SCREEN_H = 340

const CODE_LINES = [
  [["const ", "kw"], ["dev ", "id"], ["= {", "pu"]],
  [["  name", "id"], [": ", "pu"], ['"Arif"', "st"], [",", "pu"]],
  [["  role", "id"], [": ", "pu"], ['"Game & Web"', "st"], [",", "pu"]],
  [["  stack", "id"], [": ", "pu"], ['["Unity", "Go",', "st"]],
  [["          ", "pu"], ['"Next.js", "React"]', "st"], [",", "pu"]],
  [["  status", "id"], [": ", "pu"], ['"open_to_work"', "ok"], [",", "pu"]],
  [["}", "pu"]],
]

const makeGradientMap = () => {
  const data = new Uint8Array([125, 195, 255])
  const texture = new THREE.DataTexture(data, 3, 1, THREE.RedFormat)
  texture.minFilter = THREE.NearestFilter
  texture.magFilter = THREE.NearestFilter
  texture.needsUpdate = true
  return texture
}

const makeShadowTexture = () => {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
  gradient.addColorStop(0, "rgba(0, 0, 0, 0.58)")
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

const paintScreen = (ctx, accentHex) => {
  const colors = {
    kw: "#f472b6",
    id: "#e6c98c",
    st: "#fbbf24",
    ok: "#34d399",
    pu: "#9aa3b2",
  }

  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H)
  roundedRect(ctx, 4, 4, SCREEN_W - 8, SCREEN_H - 8, 22)
  ctx.fillStyle = "rgba(8, 11, 20, 0.94)"
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = accentHex
  ctx.stroke()

  ;["#ef4444", "#f59e0b", "#22c55e"].forEach((color, i) => {
    ctx.beginPath()
    ctx.arc(34 + i * 24, 34, 6.5, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  })

  ctx.font = '500 17px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillStyle = "#8a93a3"
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillText("arif.config.js", 118, 40)

  ctx.strokeStyle = "rgba(255,255,255,0.08)"
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(22, 58)
  ctx.lineTo(SCREEN_W - 22, 58)
  ctx.stroke()

  ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace'
  CODE_LINES.forEach((line, row) => {
    let x = 28
    const y = 96 + row * 36
    line.forEach(([text, kind]) => {
      ctx.fillStyle = colors[kind]
      ctx.fillText(text, x, y)
      x += ctx.measureText(text).width
    })
  })
}

export function createCharacter(accent) {
  const gradientMap = makeGradientMap()
  const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap })
  const outlineMaterial = new THREE.MeshBasicMaterial({ color: OUTLINE_COLOR, side: THREE.BackSide })

  // Classic crisp Arif colors (high contrast & zero glare against deep space!)
  const skin = toon("#d9a074")
  const skinShade = toon("#c28a60")
  const hairMat = toon("#15110e")
  const blazer = toon("#1c1d24")
  const shirt = toon("#e6e1d6")
  const trousers = toon("#2b2d36")
  const shoe = toon("#e5e0d5")
  const tieMat = new THREE.MeshStandardMaterial({
    color: accent.clone(),
    metalness: 0.65,
    roughness: 0.25,
    emissive: accent.clone(),
    emissiveIntensity: 0.12,
  })
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#0c0a09" })
  const whiteMat = new THREE.MeshBasicMaterial({ color: "#f5f2eb" })
  const mouthMat = new THREE.MeshBasicMaterial({ color: "#7d3f33" })
  const blushMat = new THREE.MeshBasicMaterial({
    color: "#e28a79",
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  })

  const part = (geometry, material, options = {}) => {
    const { position, rotation, scale, outline = 0.05 } = options
    const mesh = new THREE.Mesh(geometry, material)
    if (position) mesh.position.set(...position)
    if (rotation) mesh.rotation.set(...rotation)
    if (scale) mesh.scale.set(...scale)
    if (outline) {
      const shell = new THREE.Mesh(geometry, outlineMaterial)
      shell.scale.setScalar(1 + outline)
      mesh.add(shell)
    }
    return mesh
  }

  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 3.35, 1.25),
    new THREE.MeshBasicMaterial({ visible: false })
  )
  hitbox.position.set(0, 1.65, 0)
  hitbox.userData = { kind: "character" }
  root.add(hitbox)

  const legGeometry = new THREE.CapsuleGeometry(0.15, 0.5, 6, 14)
  const shoeGeometry = new THREE.SphereGeometry(0.2, 18, 14)
  ;[-1, 1].forEach((side) => {
    const leg = new THREE.Group()
    leg.position.set(side * 0.2, 0.8, 0)
    leg.add(part(legGeometry, trousers, { position: [0, -0.4, 0] }))
    leg.add(part(shoeGeometry, shoe, { position: [0, -0.69, 0.08], scale: [1.05, 0.62, 1.55] }))
    body.add(leg)
  })

  const torso = part(new THREE.CapsuleGeometry(0.4, 0.3, 8, 18), blazer, {
    position: [0, 1.35, 0],
    scale: [1, 1, 0.82],
    outline: 0.035,
  })
  body.add(torso)

  body.add(
    part(new THREE.ConeGeometry(0.21, 0.66, 3), shirt, {
      position: [0, 1.55, 0.33],
      rotation: [0, 0, Math.PI],
      scale: [1, 1, 0.2],
      outline: 0.04,
    })
  )

  const tie = new THREE.Group()
  tie.position.set(0, 1.78, 0.37)
  tie.add(part(new THREE.SphereGeometry(0.075, 14, 12), tieMat, { scale: [1, 0.8, 0.8], outline: 0.08 }))
  tie.add(
    part(new THREE.ConeGeometry(0.09, 0.5, 4), tieMat, {
      position: [0, -0.3, 0.02],
      rotation: [0, Math.PI / 4, Math.PI],
      scale: [1, 1, 0.35],
      outline: 0.06,
    })
  )
  body.add(tie)

  const lapelPinMat = new THREE.MeshStandardMaterial({
    color: accent.clone(),
    metalness: 0.9,
    roughness: 0.18,
    emissive: accent.clone(),
    emissiveIntensity: 0.18,
  })
  body.add(
    part(new THREE.OctahedronGeometry(0.045, 0), lapelPinMat, {
      position: [0.22, 1.58, 0.31],
      outline: 0,
    })
  )

  const armGeometry = new THREE.CapsuleGeometry(0.115, 0.46, 6, 14)
  const handGeometry = new THREE.SphereGeometry(0.14, 16, 12)
  const makeArm = (side) => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.52, 1.8, 0)
    pivot.rotation.z = side * 0.14
    pivot.add(part(armGeometry, blazer, { position: [0, -0.3, 0] }))
    pivot.add(part(handGeometry, skin, { position: [0, -0.7, 0] }))
    body.add(pivot)
    return pivot
  }
  const armLeft = makeArm(-1)
  const armRight = makeArm(1)

  const head = new THREE.Group()
  head.position.set(0, 2.55, 0)
  body.add(head)

  head.add(
    part(new THREE.SphereGeometry(0.66, 40, 30), skin, {
      scale: [1, 0.96, 0.94],
      outline: 0.035,
    })
  )

  const earGeometry = new THREE.SphereGeometry(0.12, 14, 12)
  ;[-1, 1].forEach((side) => {
    head.add(
      part(earGeometry, skinShade, {
        position: [side * 0.64, -0.1, 0],
        scale: [0.55, 1.1, 0.8],
        outline: 0.08,
      })
    )
  })

  const blushGeo = new THREE.SphereGeometry(0.085, 12, 10)
  ;[-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(blushGeo, blushMat)
    cheek.position.set(side * 0.36, -0.14, 0.52)
    cheek.scale.set(1.25, 0.65, 0.4)
    head.add(cheek)
  })

  const eyes = new THREE.Group()
  eyes.position.set(0, 0.02, 0)
  const eyeGeometry = new THREE.SphereGeometry(0.085, 16, 14)
  const glintGeometry = new THREE.SphereGeometry(0.03, 8, 8)
  ;[-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeometry, eyeMat)
    eye.position.set(side * 0.25, 0, 0.575)
    eye.scale.set(0.85, 1.3, 0.55)
    eyes.add(eye)

    const glint = new THREE.Mesh(glintGeometry, whiteMat)
    glint.position.set(side * 0.25 + 0.03, 0.055, 0.628)
    eyes.add(glint)
  })
  head.add(eyes)

  const browGeometry = new THREE.BoxGeometry(0.2, 0.04, 0.05)
  ;[-1, 1].forEach((side) => {
    head.add(
      part(browGeometry, hairMat, {
        position: [side * 0.25, 0.2, 0.575],
        rotation: [0, 0, -side * 0.12],
        outline: 0,
      })
    )
  })

  head.add(part(new THREE.SphereGeometry(0.055, 12, 10), skinShade, { position: [0, -0.1, 0.615], outline: 0 }))

  const mustacheGeometry = new THREE.CapsuleGeometry(0.016, 0.14, 4, 8)
  ;[-1, 1].forEach((side) => {
    head.add(
      part(mustacheGeometry, hairMat, {
        position: [side * 0.085, -0.26, 0.575],
        rotation: [0, 0, Math.PI / 2 - side * 0.2],
        outline: 0,
      })
    )
  })

  head.add(
    part(new THREE.TorusGeometry(0.088, 0.015, 8, 24, Math.PI), mouthMat, {
      position: [0, -0.34, 0.53],
      rotation: [0, 0, Math.PI],
      outline: 0,
    })
  )

  head.add(
    part(new THREE.SphereGeometry(0.71, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat, {
      position: [0, 0.02, -0.03],
      rotation: [-0.3, 0, 0],
      outline: 0.03,
    })
  )

  const surfaceZ = (x, y) => {
    const sx = x / 0.66
    const sy = y / 0.633
    return 0.62 * Math.sqrt(Math.max(1 - sx * sx - sy * sy, 0))
  }

  const up = new THREE.Vector3(0, 1, 0)
  const fringeX = [-0.46, -0.31, -0.16, 0, 0.16, 0.31, 0.46]
  const fringeLength = [0.3, 0.38, 0.34, 0.42, 0.34, 0.38, 0.3]
  fringeX.forEach((x, i) => {
    const baseY = 0.5 - Math.abs(x) * 0.3
    const base = new THREE.Vector3(x, baseY, surfaceZ(x, baseY) + 0.05)
    const apexY = baseY - fringeLength[i]
    const apex = new THREE.Vector3(x * 0.96 + (i % 2 ? 0.03 : -0.03), apexY, surfaceZ(x, apexY) + 0.07)
    const direction = apex.clone().sub(base)
    const length = direction.length()
    const piece = part(new THREE.ConeGeometry(0.13, length, 5), hairMat, { outline: 0.05 })
    piece.position.copy(base).add(apex).multiplyScalar(0.5)
    piece.quaternion.setFromUnitVectors(up, direction.normalize().negate())
    piece.rotateY(i * 0.7)
    head.add(piece)
  })

  ;[-1, 1].forEach((side) => {
    head.add(
      part(new THREE.SphereGeometry(0.17, 14, 12), hairMat, {
        position: [side * 0.6, 0.14, 0.05],
        scale: [0.6, 1.1, 0.9],
        outline: 0.05,
      })
    )
  })

  // Accessory 1: Sleek round gold glasses
  const glassesGroup = new THREE.Group()
  glassesGroup.visible = false
  const frameMat = new THREE.MeshStandardMaterial({
    color: accent.clone(),
    metalness: 0.9,
    roughness: 0.2,
  })
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0.18,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1,
  })
  ;[-1, 1].forEach((side) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.018, 10, 32), frameMat)
    ring.position.set(side * 0.25, 0.03, 0.65)
    glassesGroup.add(ring)
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.155, 24), lensMat)
    lens.position.set(side * 0.25, 0.03, 0.648)
    glassesGroup.add(lens)
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.62), frameMat)
    temple.position.set(side * 0.44, 0.05, 0.35)
    temple.rotation.y = side * 0.24
    glassesGroup.add(temple)
  })
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.022), frameMat)
  bridge.position.set(0, 0.05, 0.655)
  glassesGroup.add(bridge)
  head.add(glassesGroup)

  // Accessory 2: Sleek obsidian VR visor
  const visorGroup = new THREE.Group()
  visorGroup.visible = false
  const visorBodyMat = new THREE.MeshPhysicalMaterial({
    color: "#151720",
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.85,
  })
  const visorShell = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.32), visorBodyMat)
  visorShell.position.set(0, 0.04, 0.56)
  visorGroup.add(visorShell)
  const visorGlowMat = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0.9,
  })
  const visorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.048, 0.04), visorGlowMat)
  visorStrip.position.set(0, 0.04, 0.715)
  visorGroup.add(visorStrip)
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.04, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#1a1c26", roughness: 0.6, metalness: 0.2 })
  )
  strap.rotation.x = Math.PI / 2
  strap.position.set(0, 0.04, -0.02)
  visorGroup.add(strap)
  head.add(visorGroup)

  // Floating 3D Speech Bubble above head
  let accentHex = `#${accent.getHexString()}`
  const speech = createSpeechBubbleSprite(accentHex)
  speech.sprite.position.set(0, 3.85, 0.2)
  root.add(speech.sprite)

  // Clean orbital dark-titanium pedestal with rotating engraved dial
  const pedestalBase = part(
    new THREE.CylinderGeometry(1.42, 1.62, 0.16, 64),
    new THREE.MeshStandardMaterial({ color: "#14161f", metalness: 0.55, roughness: 0.48 }),
    { position: [0, -0.08, 0], outline: 0.015 }
  )
  root.add(pedestalBase)

  const pedestalLower = part(
    new THREE.CylinderGeometry(1.66, 1.74, 0.08, 64),
    new THREE.MeshStandardMaterial({ color: "#0d0f16", metalness: 0.4, roughness: 0.68 }),
    { position: [0, -0.2, 0], outline: 0 }
  )
  root.add(pedestalLower)

  const dialHandle = createPedestalDialTexture(accentHex)
  const dialPlane = new THREE.Mesh(
    new THREE.CircleGeometry(1.38, 64),
    new THREE.MeshBasicMaterial({ map: dialHandle.texture, transparent: true, depthWrite: false })
  )
  dialPlane.rotation.x = -Math.PI / 2
  dialPlane.position.y = 0.008
  root.add(dialPlane)

  const rimMaterial = new THREE.MeshStandardMaterial({
    color: accent.clone(),
    metalness: 0.85,
    roughness: 0.22,
    emissive: accent.clone(),
    emissiveIntensity: 0.18,
  })
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.024, 12, 96), rimMaterial)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.005
  root.add(rim)

  const eqCount = 12
  const eqBars = []
  const eqGeo = new THREE.BoxGeometry(0.05, 0.2, 0.05)
  const eqMat = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0.5,
  })
  const eqGroup = new THREE.Group()
  for (let i = 0; i < eqCount; i += 1) {
    const a = (i / eqCount) * Math.PI * 2
    const bar = new THREE.Mesh(eqGeo, eqMat)
    bar.position.set(Math.cos(a) * 1.56, 0.01, Math.sin(a) * 1.56)
    bar.rotation.y = -a
    eqGroup.add(bar)
    eqBars.push(bar)
  }
  root.add(eqGroup)

  // Very subtle soft pedestal light cone (zero glare!)
  const beamTexture = createLightBeamTexture()
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTexture,
    color: accent.clone(),
    transparent: true,
    opacity: 0.035,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const beamCone = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.38, 3.6, 36, 1, true), beamMat)
  beamCone.position.y = 1.8
  root.add(beamCone)

  const haloArcs = new THREE.Group()
  haloArcs.position.y = 0.02
  const arcMat = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  })
  for (let i = 0; i < 3; i += 1) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.014, 8, 36, Math.PI * 0.42), arcMat)
    arc.rotation.x = Math.PI / 2
    arc.rotation.z = (i / 3) * Math.PI * 2
    haloArcs.add(arc)
  }
  root.add(haloArcs)

  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  })
  const pulse = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.014, 8, 96), pulseMaterial)
  pulse.rotation.x = Math.PI / 2
  pulse.position.y = 0.015
  root.add(pulse)

  const shockMaterial = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 10, 72), shockMaterial)
  shockRing.rotation.x = Math.PI / 2
  shockRing.position.y = 0.06
  root.add(shockRing)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.96, 40),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.018
  root.add(shadow)

  // Floating hologram code card
  const screenCanvas = document.createElement("canvas")
  screenCanvas.width = SCREEN_W
  screenCanvas.height = SCREEN_H
  const screenCtx = screenCanvas.getContext("2d")
  const screenTexture = new THREE.CanvasTexture(screenCanvas)
  screenTexture.colorSpace = THREE.SRGBColorSpace
  screenTexture.anisotropy = 4
  const repaintScreen = () => {
    paintScreen(screenCtx, accentHex)
    screenTexture.needsUpdate = true
  }
  repaintScreen()
  loadFonts().then(repaintScreen)

  const screen = new THREE.Group()
  screen.position.set(-2.22, 2.35, 0.45)
  screen.rotation.y = 0.46
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  screen.add(new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.16), screenMat))
  root.add(screen)

  // Interactive floating dev props (click -> Projects / Skills)
  const propsGroup = new THREE.Group()
  root.add(propsGroup)
  const propBodyMat = new THREE.MeshStandardMaterial({
    color: "#1b1d28",
    metalness: 0.65,
    roughness: 0.28,
  })
  const propAccentMat = new THREE.MeshStandardMaterial({
    color: accent.clone(),
    metalness: 0.72,
    roughness: 0.24,
    emissive: accent.clone(),
    emissiveIntensity: 0.28,
  })

  const gamepad = new THREE.Group()
  gamepad.position.set(2.05, 1.85, 0.42)
  gamepad.rotation.set(0.25, -0.55, 0.2)
  gamepad.add(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.14), propBodyMat))
  ;[-1, 1].forEach((s) => {
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 12), propBodyMat)
    grip.position.set(s * 0.38, -0.14, -0.02)
    grip.rotation.z = s * -0.45
    gamepad.add(grip)
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 16), propAccentMat)
    stick.rotation.x = Math.PI / 2
    stick.position.set(s * 0.18, 0.02, 0.09)
    gamepad.add(stick)
  })
  const dpad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.04), whiteMat)
  dpad.position.set(-0.24, 0.09, 0.08)
  gamepad.add(dpad)
  const padHit = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  )
  padHit.userData = { kind: "prop", targetMode: "projects", name: "pad" }
  gamepad.add(padHit)
  propsGroup.add(gamepad)

  const miniVr = new THREE.Group()
  miniVr.position.set(1.9, 3.05, -0.2)
  miniVr.rotation.set(0.1, -0.7, -0.12)
  miniVr.add(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.28), propBodyMat))
  const miniStrip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.04), propAccentMat)
  miniStrip.position.z = 0.145
  miniVr.add(miniStrip)
  const miniStrap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 28), propAccentMat)
  miniStrap.rotation.x = Math.PI / 2
  miniStrap.position.z = -0.12
  miniVr.add(miniStrap)
  const vrHit = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  )
  vrHit.userData = { kind: "prop", targetMode: "skills", name: "vr" }
  miniVr.add(vrHit)
  propsGroup.add(miniVr)

  // Sparse clean orbital starlight glints
  const sparkleCount = 12
  const sparkleData = Array.from({ length: sparkleCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 1.35 + Math.random() * 1.35,
    y: 0.25 + Math.random() * 3.4,
    speed: 0.12 + Math.random() * 0.22,
  }))
  const sparklePositions = new Float32Array(sparkleCount * 3)
  const sparkleGeometry = new THREE.BufferGeometry()
  sparkleGeometry.setAttribute("position", new THREE.BufferAttribute(sparklePositions, 3))
  const sparkleMaterial = new THREE.PointsMaterial({
    color: accent.clone(),
    map: createDotTexture(),
    alphaTest: 0.02,
    size: 0.072,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  })
  root.add(new THREE.Points(sparkleGeometry, sparkleMaterial))

  const state = {
    y: 0,
    vy: 0,
    squash: 0,
    spinBoost: 0,
    shock: 0,
    eqBoost: 0,
    overdrive: 0,
    nextBlink: 2,
    blinkUntil: 0,
    screenScale: 1,
    pokeCount: 0,
    speechTimer: 0,
    speechScale: 0,
  }

  const clamp = (value) => Math.max(-1, Math.min(1, value))

  return {
    group: root,
    hitbox,
    propHits: [padHit, vrHit],

    setAccent(color) {
      tieMat.color.copy(color)
      tieMat.emissive.copy(color)
      lapelPinMat.color.copy(color)
      lapelPinMat.emissive.copy(color)
      frameMat.color.copy(color)
      visorGlowMat.color.copy(color)
      rimMaterial.color.copy(color)
      rimMaterial.emissive.copy(color)
      eqMat.color.copy(color)
      beamMat.color.copy(color)
      arcMat.color.copy(color)
      pulseMaterial.color.copy(color)
      shockMaterial.color.copy(color)
      propAccentMat.color.copy(color)
      propAccentMat.emissive.copy(color)
      sparkleMaterial.color.copy(color)
      accentHex = `#${color.getHexString()}`
      dialHandle.updateAccent(accentHex)
      repaintScreen()
    },

    setAccessory(kind) {
      glassesGroup.visible = kind === "glasses"
      visorGroup.visible = kind === "visor"
    },

    say(text) {
      speech.show(text, accentHex)
      state.speechTimer = 2.8
    },

    poke() {
      state.pokeCount += 1
      if (state.y < 0.04) state.vy = 6.9
      state.shock = 1
      state.eqBoost = 1
      if (state.pokeCount % 2 === 0) {
        state.spinBoost = Math.PI * 2
      }
    },

    triggerOverdrive() {
      state.overdrive = 1
      state.eqBoost = 1.4
      state.shock = 1
      if (state.y < 0.08) state.vy = 7.8
      state.spinBoost = Math.PI * 2
    },

    update(dt, t, { mode, pointer, hovered, hoveredProp }) {
      const ease = 1 - Math.exp(-dt * 6)
      const px = clamp(pointer.x)
      const py = clamp(pointer.y)

      if (state.spinBoost > 0.001) {
        const step = state.spinBoost * Math.min(dt * 5.2, 1)
        state.spinBoost -= step
      } else {
        state.spinBoost = 0
      }

      body.rotation.y += (px * 0.25 - body.rotation.y) * ease
      body.rotation.y += state.spinBoost * dt * 0.9
      head.rotation.y += (px * 0.42 - head.rotation.y) * ease
      head.rotation.x += (-py * 0.28 - head.rotation.x) * ease

      state.vy -= 18 * dt
      state.y += state.vy * dt
      if (state.y < 0) {
        if (state.vy < -2) state.squash = 0.14
        state.y = 0
        state.vy = 0
      }
      state.squash += (0 - state.squash) * Math.min(ease * 0.8, 1)
      const stretch = 1 + Math.min(state.y, 1) * 0.07 - state.squash
      body.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
      body.position.y = state.y + (state.y === 0 ? Math.sin(t * 1.6) * 0.03 : 0)

      torso.scale.y = 1 + Math.sin(t * 2) * 0.012

      let rightTarget = 0.14
      let leftTarget = -0.14
      if (mode === "core" || mode === "contact") {
        rightTarget = 2.55 + Math.sin(t * (hovered || state.y > 0.05 ? 12 : 7)) * 0.34
        if (state.y > 0.05) leftTarget = -2.35 - Math.sin(t * 10) * 0.25
      } else if (mode === "skills") {
        rightTarget = 1.05 + Math.sin(t * 1.8) * 0.08
        leftTarget = -1.05 - Math.sin(t * 1.8) * 0.08
      } else if (mode === "projects") {
        rightTarget = 0.35
        leftTarget = -0.35
      }
      leftTarget += Math.sin(t * 2) * 0.03
      const armEase = Math.min(ease * 2.2, 1)
      armRight.rotation.z += (rightTarget - armRight.rotation.z) * armEase
      armLeft.rotation.z += (leftTarget - armLeft.rotation.z) * armEase

      if (t > state.nextBlink) {
        state.blinkUntil = t + 0.12
        state.nextBlink = t + 2 + Math.random() * 3
      }
      const closed = t < state.blinkUntil || state.y > 0.45
      eyes.scale.y += ((closed ? 0.12 : 1) - eyes.scale.y) * Math.min(ease * 4, 1)

      tie.rotation.x = Math.sin(t * 2) * 0.05

      const showShowcase = mode === "core" || mode === "contact"
      const targetScreenScale = showShowcase ? 1 : 0.001
      state.screenScale += (targetScreenScale - state.screenScale) * Math.min(ease * 1.4, 1)
      screen.visible = state.screenScale > 0.02
      screen.scale.setScalar(state.screenScale)
      screen.position.y = 2.35 + Math.sin(t * 1.3) * 0.08
      screen.rotation.y = 0.46 + Math.sin(t * 0.7) * 0.07 + px * 0.08
      screen.rotation.x = -py * 0.06
      screenMat.opacity = Math.min(state.screenScale * 1.2, 1)

      propsGroup.visible = state.screenScale > 0.02
      propsGroup.scale.setScalar(state.screenScale)
      gamepad.position.y = 1.85 + Math.sin(t * 1.65 + 1.2) * 0.12
      gamepad.rotation.y = -0.55 + Math.sin(t * 0.85) * 0.16
      const padS = hoveredProp === "pad" ? 1.2 : 1
      gamepad.scale.setScalar(gamepad.scale.x + (padS - gamepad.scale.x) * 0.18)

      miniVr.position.y = 3.05 + Math.sin(t * 1.45 + 2.4) * 0.1
      miniVr.rotation.y = -0.7 + Math.cos(t * 0.75) * 0.18
      const vrS = hoveredProp === "vr" ? 1.2 : 1
      miniVr.scale.setScalar(miniVr.scale.x + (vrS - miniVr.scale.x) * 0.18)

      state.overdrive = Math.max(0, state.overdrive - dt * 0.45)
      dialPlane.rotation.z += dt * (0.1 + state.overdrive * 1.4)
      haloArcs.rotation.y -= dt * (0.2 + state.overdrive * 1.8)
      rimMaterial.emissiveIntensity = 0.18 + state.overdrive * 0.9
      tieMat.emissiveIntensity = 0.12 + state.overdrive * 0.65
      lapelPinMat.emissiveIntensity = 0.18 + state.overdrive * 0.85
      beamMat.opacity = (showShowcase ? 0.035 : 0.015) + state.shock * 0.06 + state.overdrive * 0.08

      state.eqBoost = Math.max(0, state.eqBoost - dt * 1.35)
      for (let i = 0; i < eqCount; i += 1) {
        const wave = 0.32 + 0.42 * Math.abs(Math.sin(t * (2.6 + state.overdrive * 5.5) + i * 0.55)) + state.eqBoost * 0.95
        eqBars[i].scale.y = wave
        eqBars[i].position.y = 0.04 + wave * 0.08
      }

      const wave = (t * 0.42) % 1
      pulse.scale.setScalar(1 + wave * 0.35)
      pulseMaterial.opacity = 0.34 * (1 - wave)

      if (state.shock > 0) {
        state.shock = Math.max(0, state.shock - dt * 1.8)
        const progress = 1 - state.shock
        shockRing.scale.setScalar(1 + progress * 2.4)
        shockRing.position.y = 0.06 + progress * 0.5
        shockMaterial.opacity = state.shock * 0.75
        shockRing.visible = true
      } else {
        shockRing.visible = false
      }

      if (state.speechTimer > 0) {
        state.speechTimer = Math.max(0, state.speechTimer - dt)
      }
      const targetBubble = state.speechTimer > 0 ? 1 : 0
      state.speechScale += (targetBubble - state.speechScale) * Math.min(dt * 9, 1)
      speech.sprite.visible = state.speechScale > 0.02
      speech.sprite.material.opacity = state.speechScale
      speech.sprite.scale.set(2.5 * (0.7 + 0.3 * state.speechScale), 0.72 * (0.7 + 0.3 * state.speechScale), 1)
      speech.sprite.position.y = 3.85 + Math.sin(t * 3) * 0.04

      for (let i = 0; i < sparkleCount; i += 1) {
        const p = sparkleData[i]
        p.y += p.speed * dt
        p.angle += dt * 0.22
        if (p.y > 3.9) p.y = 0.15
        sparklePositions[i * 3] = Math.cos(p.angle) * p.radius
        sparklePositions[i * 3 + 1] = p.y
        sparklePositions[i * 3 + 2] = Math.sin(p.angle) * p.radius
      }
      sparkleGeometry.attributes.position.needsUpdate = true
    },

    dispose() {
      gradientMap.dispose()
      dialHandle.texture.dispose()
      beamTexture.dispose()
      screenTexture.dispose()
      speech.dispose()
    },
  }
}
