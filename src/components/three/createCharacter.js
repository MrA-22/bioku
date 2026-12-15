import * as THREE from "three"
import { createDotTexture, loadFonts, roundedRect } from "./canvasTextures"

const OUTLINE_COLOR = 0x0a0908

const SCREEN_W = 512
const SCREEN_H = 320

const CODE_LINES = [
  [["const ", "kw"], ["developer ", "id"], ["= {", "pu"]],
  [["  name", "id"], [": ", "pu"], ['"Arif"', "st"], [",", "pu"]],
  [["  role", "id"], [": ", "pu"], ['"Game & Web"', "st"], [",", "pu"]],
  [["  stack", "id"], [": ", "pu"], ['["Unity", "React"]', "st"], [",", "pu"]],
  [["  kopi", "id"], [": ", "pu"], ["true", "kw"], [",", "pu"]],
  [["}", "pu"]],
]

const makeGradientMap = () => {
  const data = new Uint8Array([125, 190, 255])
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
  gradient.addColorStop(0, "rgba(0, 0, 0, 0.55)")
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

const paintScreen = (ctx, accentHex) => {
  const colors = { kw: "#f472b6", id: "#e6c98c", st: "#fbbf24", pu: "#9aa3b2" }

  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H)
  roundedRect(ctx, 4, 4, SCREEN_W - 8, SCREEN_H - 8, 22)
  ctx.fillStyle = "rgba(9, 11, 17, 0.94)"
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = accentHex
  ctx.stroke()

  ;["#ef4444", "#f59e0b", "#22c55e"].forEach((color, i) => {
    ctx.beginPath()
    ctx.arc(34 + i * 24, 36, 7, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  })

  ctx.font = '500 18px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillStyle = "#8a93a3"
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillText("arif.js", 120, 42)

  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace'
  CODE_LINES.forEach((line, row) => {
    let x = 28
    const y = 104 + row * 38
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

  const skin = toon("#d9a074")
  const skinShade = toon("#c28a60")
  const hairMat = toon("#15110e")
  const blazer = toon("#1c1d24")
  const shirt = toon("#f3f0e8")
  const trousers = toon("#2b2d36")
  const shoe = toon("#efebe1")
  const tieMat = toon(accent.clone())
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#0c0a09" })
  const whiteMat = new THREE.MeshBasicMaterial({ color: "#ffffff" })
  const mouthMat = new THREE.MeshBasicMaterial({ color: "#7d3f33" })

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
    new THREE.BoxGeometry(1.7, 3.3, 1.2),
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

  const platform = part(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 56), toon("#22242c"), {
    position: [0, -0.07, 0],
    outline: 0.02,
  })
  root.add(platform)

  const rimMaterial = new THREE.MeshBasicMaterial({ color: accent.clone() })
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.03, 10, 96), rimMaterial)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.005
  root.add(rim)

  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: accent.clone(),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })
  const pulse = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.014, 8, 96), pulseMaterial)
  pulse.rotation.x = Math.PI / 2
  pulse.position.y = 0.01
  root.add(pulse)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 40),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.012
  root.add(shadow)

  const screenCanvas = document.createElement("canvas")
  screenCanvas.width = SCREEN_W
  screenCanvas.height = SCREEN_H
  const screenCtx = screenCanvas.getContext("2d")
  const screenTexture = new THREE.CanvasTexture(screenCanvas)
  screenTexture.colorSpace = THREE.SRGBColorSpace
  let accentHex = `#${accent.getHexString()}`
  const repaintScreen = () => {
    paintScreen(screenCtx, accentHex)
    screenTexture.needsUpdate = true
  }
  repaintScreen()
  loadFonts().then(repaintScreen)

  const screen = new THREE.Group()
  screen.position.set(-2.05, 2.3, 0.5)
  screen.rotation.y = 0.5
  screen.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.06),
      new THREE.MeshBasicMaterial({
        map: screenTexture,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      })
    )
  )
  root.add(screen)

  const sparkleCount = 70
  const sparkleData = Array.from({ length: sparkleCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 0.9 + Math.random() * 1.1,
    y: Math.random() * 3.5,
    speed: 0.25 + Math.random() * 0.5,
  }))
  const sparklePositions = new Float32Array(sparkleCount * 3)
  const sparkleGeometry = new THREE.BufferGeometry()
  sparkleGeometry.setAttribute("position", new THREE.BufferAttribute(sparklePositions, 3))
  const sparkleMaterial = new THREE.PointsMaterial({
    color: accent.clone(),
    map: createDotTexture(),
    alphaTest: 0.02,
    size: 0.11,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  })
  root.add(new THREE.Points(sparkleGeometry, sparkleMaterial))

  const state = { y: 0, vy: 0, squash: 0, nextBlink: 2, blinkUntil: 0 }

  const clamp = (value) => Math.max(-1, Math.min(1, value))

  return {
    group: root,
    hitbox,

    setAccent(color) {
      tieMat.color.copy(color)
      rimMaterial.color.copy(color)
      pulseMaterial.color.copy(color)
      sparkleMaterial.color.copy(color)
      accentHex = `#${color.getHexString()}`
      repaintScreen()
    },

    poke() {
      if (state.y < 0.02) state.vy = 6.4
    },

    update(dt, t, { mode, pointer, hovered }) {
      const ease = 1 - Math.exp(-dt * 6)
      const px = clamp(pointer.x)
      const py = clamp(pointer.y)

      body.rotation.y += (px * 0.25 - body.rotation.y) * ease
      head.rotation.y += (px * 0.4 - head.rotation.y) * ease
      head.rotation.x += (-py * 0.3 - head.rotation.x) * ease

      state.vy -= 18 * dt
      state.y += state.vy * dt
      if (state.y < 0) {
        if (state.vy < -2) state.squash = 0.12
        state.y = 0
        state.vy = 0
      }
      state.squash += (0 - state.squash) * Math.min(ease * 0.8, 1)
      const stretch = 1 + Math.min(state.y, 1) * 0.06 - state.squash
      body.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
      body.position.y = state.y + (state.y === 0 ? Math.sin(t * 1.6) * 0.03 : 0)

      torso.scale.y = 1 + Math.sin(t * 2) * 0.012

      let rightTarget = 0.14
      let leftTarget = -0.14
      if (mode === "core" || mode === "contact") {
        rightTarget = 2.55 + Math.sin(t * (hovered ? 11 : 7)) * 0.3
      } else if (mode === "skills") {
        rightTarget = 1.15
        leftTarget = -1.15
      } else if (mode === "projects") {
        rightTarget = 0.35
        leftTarget = -0.35
      }
      leftTarget += Math.sin(t * 2) * 0.03
      const armEase = Math.min(ease * 2, 1)
      armRight.rotation.z += (rightTarget - armRight.rotation.z) * armEase
      armLeft.rotation.z += (leftTarget - armLeft.rotation.z) * armEase

      if (t > state.nextBlink) {
        state.blinkUntil = t + 0.12
        state.nextBlink = t + 2 + Math.random() * 3
      }
      const closed = t < state.blinkUntil
      eyes.scale.y += ((closed ? 0.08 : 1) - eyes.scale.y) * Math.min(ease * 4, 1)

      tie.rotation.x = Math.sin(t * 2) * 0.05

      screen.position.y = 2.3 + Math.sin(t * 1.3) * 0.08
      screen.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.08

      const wave = (t * 0.5) % 1
      pulse.scale.setScalar(1 + wave * 0.35)
      pulseMaterial.opacity = 0.5 * (1 - wave)

      for (let i = 0; i < sparkleCount; i += 1) {
        const p = sparkleData[i]
        p.y += p.speed * dt
        p.angle += dt * 0.3
        if (p.y > 3.6) p.y = 0
        sparklePositions[i * 3] = Math.cos(p.angle) * p.radius
        sparklePositions[i * 3 + 1] = p.y
        sparklePositions[i * 3 + 2] = Math.sin(p.angle) * p.radius
      }
      sparkleGeometry.attributes.position.needsUpdate = true
    },

    dispose() {
      gradientMap.dispose()
    },
  }
}
