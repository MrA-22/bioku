import * as THREE from "three"

const CARD_W = 800
const CARD_H = 500
const LABEL_W = 384
const LABEL_H = 96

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

export function createLabelSprite(text) {
  const canvas = document.createElement("canvas")
  canvas.width = LABEL_W
  canvas.height = LABEL_H
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  const paint = () => {
    ctx.clearRect(0, 0, LABEL_W, LABEL_H)
    roundedRect(ctx, 3, 3, LABEL_W - 6, LABEL_H - 6, (LABEL_H - 6) / 2)
    ctx.fillStyle = "rgba(8, 8, 10, 0.68)"
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)"
    ctx.stroke()

    let size = 40
    const setFont = () => {
      ctx.font = `600 ${size}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`
    }
    setFont()
    while (ctx.measureText(text).width > LABEL_W - 56 && size > 18) {
      size -= 2
      setFont()
    }

    ctx.fillStyle = "#f6f1e6"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(text, LABEL_W / 2, LABEL_H / 2 + 2)
    texture.needsUpdate = true
  }

  paint()
  loadFonts().then(paint)

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(1.2, 0.3, 1)
  sprite.renderOrder = 10
  return sprite
}

function paintCard(ctx, project, image, accent) {
  ctx.clearRect(0, 0, CARD_W, CARD_H)
  ctx.save()
  roundedRect(ctx, 0, 0, CARD_W, CARD_H, 36)
  ctx.clip()

  const base = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  base.addColorStop(0, "#17171d")
  base.addColorStop(1, "#0b0b0f")
  ctx.fillStyle = base
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const glow = ctx.createRadialGradient(CARD_W / 2, 0, 10, CARD_W / 2, 0, CARD_H)
  glow.addColorStop(0, toRgba(accent, 0.28))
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

  const fade = ctx.createLinearGradient(0, CARD_H * 0.5, 0, CARD_H)
  fade.addColorStop(0, "rgba(0, 0, 0, 0)")
  fade.addColorStop(1, "rgba(0, 0, 0, 0.88)")
  ctx.fillStyle = fade
  ctx.fillRect(0, CARD_H * 0.5, CARD_W, CARD_H * 0.5)

  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = toRgba(accent, 1)
  ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillText(project.section.toUpperCase(), 40, CARD_H - 112)
  ctx.fillStyle = "#f6f1e6"
  ctx.font = '500 58px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(project.name, 40, CARD_H - 48)
  ctx.restore()

  roundedRect(ctx, 1.5, 1.5, CARD_W - 3, CARD_H - 3, 35)
  ctx.lineWidth = 3
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)"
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
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.9)")
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
