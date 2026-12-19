import * as THREE from "three"

const CARD_W = 800
const CARD_H = 500
const LABEL_W = 384
const LABEL_H = 88

export const roundedRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const toRgba = (color, alpha) => `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`

export const loadFonts = () => {
  if (!document.fonts || !document.fonts.load) return Promise.resolve()
  return Promise.all([
    document.fonts.load('600 28px "Plus Jakarta Sans"'),
    document.fonts.load('500 54px "Cormorant Garamond"'),
    document.fonts.load('500 20px "JetBrains Mono"'),
  ]).catch(() => undefined)
}

export function createLabelSprite(text, dotColor = "#d6b378") {
  const canvas = document.createElement("canvas")
  canvas.width = LABEL_W
  canvas.height = LABEL_H
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  const paint = () => {
    ctx.clearRect(0, 0, LABEL_W, LABEL_H)
    roundedRect(ctx, 4, 4, LABEL_W - 8, LABEL_H - 8, (LABEL_H - 8) / 2)
    ctx.fillStyle = "rgba(10, 10, 14, 0.86)"
    ctx.fill()
    ctx.lineWidth = 2.5
    ctx.strokeStyle = dotColor
    ctx.globalAlpha = 0.55
    ctx.stroke()
    ctx.globalAlpha = 1

    // Small category color dot on left
    const dotX = 34
    const dotY = LABEL_H / 2
    ctx.beginPath()
    ctx.arc(dotX, dotY, 7, 0, Math.PI * 2)
    ctx.fillStyle = dotColor
    ctx.fill()

    let size = 32
    const setFont = () => {
      ctx.font = `600 ${size}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`
    }
    setFont()
    while (ctx.measureText(text).width > LABEL_W - 84 && size > 16) {
      size -= 2
      setFont()
    }

    ctx.fillStyle = "#f5f1e8"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(text, dotX + 20, LABEL_H / 2 + 1)
    texture.needsUpdate = true
  }

  paint()
  loadFonts().then(paint)

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(1.38, 0.315, 1)
  sprite.renderOrder = 12
  return sprite
}

function paintCard(ctx, project, image, accent) {
  ctx.clearRect(0, 0, CARD_W, CARD_H)
  ctx.save()
  roundedRect(ctx, 0, 0, CARD_W, CARD_H, 36)
  ctx.clip()

  const base = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  base.addColorStop(0, "#191922")
  base.addColorStop(1, "#0b0b10")
  ctx.fillStyle = base
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const glow = ctx.createRadialGradient(CARD_W / 2, 0, 10, CARD_W / 2, 0, CARD_H)
  glow.addColorStop(0, toRgba(accent, 0.32))
  glow.addColorStop(1, toRgba(accent, 0))

  if (image && image.naturalWidth > 0) {
    const iw = image.naturalWidth
    const ih = image.naturalHeight

    if (ih > iw) {
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, CARD_W, CARD_H)

      const targetH = CARD_H * 0.84
      const scale = targetH / ih
      const dw = iw * scale
      const x = (CARD_W - dw) / 2
      const y = CARD_H * 0.16

      ctx.save()
      roundedRect(ctx, x, y, dw, targetH + 60, 28)
      ctx.clip()
      ctx.drawImage(image, x, y, dw, targetH)
      ctx.restore()
    } else {
      const scale = Math.max(CARD_W / iw, CARD_H / ih)
      const dw = iw * scale
      const dh = ih * scale
      ctx.drawImage(image, (CARD_W - dw) / 2, (CARD_H - dh) / 2, dw, dh)
    }
  } else {
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, CARD_W, CARD_H)
    ctx.fillStyle = toRgba(accent, 0.55)
    ctx.font = '500 260px "Cormorant Garamond", Georgia, serif'
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(project.name.charAt(0), CARD_W / 2, CARD_H / 2 - 20)
  }

  const fade = ctx.createLinearGradient(0, CARD_H * 0.48, 0, CARD_H)
  fade.addColorStop(0, "rgba(0, 0, 0, 0)")
  fade.addColorStop(1, "rgba(0, 0, 0, 0.9)")
  ctx.fillStyle = fade
  ctx.fillRect(0, CARD_H * 0.48, CARD_W, CARD_H * 0.52)

  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = toRgba(accent, 1)
  ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace'
  const meta = project.year ? `${project.section.toUpperCase()} · ${project.year}` : project.section.toUpperCase()
  ctx.fillText(meta, 40, CARD_H - 112)
  ctx.fillStyle = "#f6f1e6"
  ctx.font = '500 58px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(project.name, 40, CARD_H - 48)
  ctx.restore()

  roundedRect(ctx, 1.5, 1.5, CARD_W - 3, CARD_H - 3, 35)
  ctx.lineWidth = 3
  ctx.strokeStyle = toRgba(accent, 0.32)
  ctx.stroke()
}

export function createProjectCard(project, accent) {
  const canvas = document.createElement("canvas")
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  let image = null
  let disposed = false

  const repaint = () => {
    if (disposed) return
    paintCard(ctx, project, image, accent)
    texture.needsUpdate = true
  }

  repaint()

  const src = project.cover || project.images?.[0]?.url
  if (src) {
    const img = new Image()
    img.onload = () => {
      image = img
      repaint()
    }
    img.src = src
  }

  loadFonts().then(repaint)

  return {
    texture,
    dispose: () => {
      disposed = true
    },
  }
}

export function createDotTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext("2d")
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)")
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.85)")
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createGlowTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)")
  gradient.addColorStop(0.25, "rgba(255, 255, 255, 0.45)")
  gradient.addColorStop(0.6, "rgba(255, 255, 255, 0.1)")
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createPedestalDialTexture(accentHex = "#d6b378") {
  const size = 512
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  const cx = size / 2
  const cy = size / 2

  const repaint = (hex) => {
    ctx.clearRect(0, 0, size, size)

    // Subtle radial surface gradient
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.49)
    bg.addColorStop(0, "rgba(32, 33, 44, 0.98)")
    bg.addColorStop(0.75, "rgba(20, 21, 28, 0.98)")
    bg.addColorStop(1, "rgba(12, 13, 18, 0.98)")
    ctx.beginPath()
    ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2)
    ctx.fillStyle = bg
    ctx.fill()

    // Concentric engraved rings
    ;[0.45, 0.38, 0.28].forEach((r, idx) => {
      ctx.beginPath()
      ctx.arc(cx, cy, size * r, 0, Math.PI * 2)
      ctx.strokeStyle = hex
      ctx.globalAlpha = idx === 0 ? 0.5 : 0.22
      ctx.lineWidth = idx === 0 ? 2.5 : 1.5
      ctx.stroke()
    })

    // Radial compass ticks
    for (let i = 0; i < 48; i += 1) {
      const angle = (i / 48) * Math.PI * 2
      const isMajor = i % 6 === 0
      const rIn = size * (isMajor ? 0.39 : 0.415)
      const rOut = size * 0.445
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn)
      ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut)
      ctx.strokeStyle = hex
      ctx.globalAlpha = isMajor ? 0.72 : 0.26
      ctx.lineWidth = isMajor ? 3 : 1.5
      ctx.stroke()
    }

    // Subtle 4-way crosshair arcs
    ctx.globalAlpha = 0.2
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i += 1) {
      const start = (i * Math.PI) / 2 + 0.2
      ctx.beginPath()
      ctx.arc(cx, cy, size * 0.325, start, start + 0.65)
      ctx.strokeStyle = hex
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  repaint(accentHex)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return {
    texture,
    updateAccent: (hex) => {
      repaint(hex)
      texture.needsUpdate = true
    },
  }
}

export function createSpeechBubbleSprite(accentHex = "#d6b378") {
  const W = 512
  const H = 148
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  const paint = (text, colorHex) => {
    ctx.clearRect(0, 0, W, H)
    if (!text) {
      texture.needsUpdate = true
      return
    }
    const padX = 28
    const boxH = 98
    ctx.font = '600 32px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'
    const textW = Math.min(ctx.measureText(text).width, W - padX * 2 - 40)
    const boxW = Math.max(200, textW + 76)
    const bx = (W - boxW) / 2
    const by = 14

    // Bubble shadow + body
    ctx.fillStyle = "rgba(12, 12, 18, 0.92)"
    roundedRect(ctx, bx, by, boxW, boxH, 34)
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = colorHex
    ctx.stroke()

    // Pointer tail
    ctx.beginPath()
    ctx.moveTo(W / 2 - 14, by + boxH - 2)
    ctx.lineTo(W / 2, by + boxH + 20)
    ctx.lineTo(W / 2 + 14, by + boxH - 2)
    ctx.closePath()
    ctx.fillStyle = "rgba(12, 12, 18, 0.92)"
    ctx.fill()
    ctx.strokeStyle = colorHex
    ctx.stroke()

    // Clean seam cover
    ctx.fillStyle = "rgba(12, 12, 18, 0.92)"
    ctx.fillRect(W / 2 - 16, by + boxH - 5, 32, 6)

    // Text
    ctx.fillStyle = "#f7f3ea"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(text, W / 2, by + boxH / 2 + 1, boxW - 36)
    texture.needsUpdate = true
  }

  paint("", accentHex)
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(2.5, 0.72, 1)
  sprite.renderOrder = 20
  return {
    sprite,
    show: (text, hex) => paint(text, hex || accentHex),
    dispose: () => {
      texture.dispose()
      material.dispose()
    },
  }
}

export function createFloorGridTexture(accentHex = "#d6b378") {
  const size = 1024
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  const cx = size / 2
  const cy = size / 2

  const repaint = (hex) => {
    ctx.clearRect(0, 0, size, size)

    // Concentric radar circles
    const radii = [110, 200, 290, 380, 470]
    radii.forEach((r, idx) => {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle = hex
      ctx.globalAlpha = idx === 0 ? 0.34 : 0.14 + (radii.length - idx) * 0.02
      ctx.lineWidth = idx === 0 ? 2.5 : 1.5
      ctx.stroke()
    })

    // Subtle polar grid gridlines clipped to circle
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, 488, 0, Math.PI * 2)
    ctx.clip()

    const step = 64
    ctx.strokeStyle = hex
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.09
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, size)
      ctx.stroke()
    }
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(size, y)
      ctx.stroke()
    }

    // Radial spokes
    ctx.globalAlpha = 0.12
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110)
      ctx.lineTo(cx + Math.cos(a) * 485, cy + Math.sin(a) * 485)
      ctx.stroke()
    }
    ctx.restore()

    // Soft radial fade mask at outer rim
    const mask = ctx.createRadialGradient(cx, cy, 240, cx, cy, 505)
    mask.addColorStop(0, "rgba(0,0,0,0)")
    mask.addColorStop(1, "rgba(0,0,0,1)")
    ctx.globalCompositeOperation = "destination-out"
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, size, size)
    ctx.globalCompositeOperation = "source-over"
    ctx.globalAlpha = 1
  }

  repaint(accentHex)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return {
    texture,
    updateAccent: (hex) => {
      repaint(hex)
      texture.needsUpdate = true
    },
  }
}

export function createLightBeamTexture() {
  const w = 64
  const h = 256
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  const grad = ctx.createLinearGradient(0, h, 0, 0)
  grad.addColorStop(0, "rgba(255,255,255,0.45)")
  grad.addColorStop(0.28, "rgba(255,255,255,0.16)")
  grad.addColorStop(0.75, "rgba(255,255,255,0.03)")
  grad.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
