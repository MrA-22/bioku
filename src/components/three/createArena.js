import * as THREE from "three"
import { createDotTexture, createGlowTexture } from "./canvasTextures"
import {
  createConduitMaterial,
  createEarthMaterial,
  createEnergyFloorMaterial,
  createEnergyShieldMaterial,
  createGasGiantMaterial,
  createMoonMaterial,
  createPlanetRingMaterial,
  createSpiralGalaxyMaterial,
} from "./shaders"

const ASTEROID_COUNT = 12
const GALAXY_STARS = 520

// Reusable math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D()

/**
 * Multi-world outer-space backdrop supporting 3 instant selectable themes:
 * - "space"  : Luar Angkasa (ringed gas giant, cratered moon, distant sun, far asteroids)
 * - "solar"  : Tata Surya (miniature 8-planet Solar System orbiting behind Arif)
 * - "galaxy" : Galaksi (tilted procedural spiral galaxy disc + glowing star arms)
 * Zero crossing wires or foreground clutter over the hero character.
 */
export function createArena(accent, secondary) {
  const root = new THREE.Group()
  const glowTex = createGlowTexture()
  const dotTex = createDotTexture()

  // Shared minimal astronomical floor & ground conduits
  const floorMat = createEnergyFloorMaterial()
  floorMat.uniforms.uColor.value.copy(accent)
  floorMat.uniforms.uSecondary.value.copy(secondary)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1.96
  root.add(floor)

  const conduitMat = createConduitMaterial()
  conduitMat.uniforms.uColor.value.copy(accent)
  const conduitGroup = new THREE.Group()
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 6.8, -1.96, Math.sin(a) * 6.8),
      new THREE.Vector3(Math.cos(a) * 4.2, -1.94, Math.sin(a) * 4.2),
      new THREE.Vector3(Math.cos(a) * 1.55, -1.86, Math.sin(a) * 1.55),
    ])
    conduitGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.022, 6, false), conduitMat))
  }
  root.add(conduitGroup)

  // Soft Fresnel Energy Shield Dome (flares briefly on Overdrive / poke)
  const shieldMat = createEnergyShieldMaterial()
  shieldMat.uniforms.uColor.value.copy(accent)
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(2.72, 48, 32), shieldMat)
  shieldDome.position.set(0, 0.25, 0)
  shieldDome.visible = false
  root.add(shieldDome)

  // =========================================================================
  // WORLD 1: LUAR ANGKASA ("space")
  // =========================================================================
  const spaceGroup = new THREE.Group()
  root.add(spaceGroup)

  const planetGroup = new THREE.Group()
  planetGroup.position.set(-14.5, 5.2, -30)
  const gasGiantMat = createGasGiantMaterial()
  const planetSphere = new THREE.Mesh(new THREE.SphereGeometry(4.2, 48, 36), gasGiantMat)
  planetGroup.add(planetSphere)

  const ringMat = createPlanetRingMaterial()
  const planetRing = new THREE.Mesh(new THREE.RingGeometry(5.6, 10.4, 96), ringMat)
  planetRing.rotation.set(Math.PI * 0.41, 0.24, -0.28)
  planetGroup.add(planetRing)
  spaceGroup.add(planetGroup)

  const moonMat = createMoonMaterial()
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.85, 36, 28), moonMat)
  moon.position.set(13.2, 6.2, -25)
  spaceGroup.add(moon)

  const sunGroup = new THREE.Group()
  sunGroup.position.set(22, 11.5, -38)
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xfff7e6, toneMapped: false })
  )
  sunGroup.add(sunCore)
  const coronaMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: accent.clone(),
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const corona = new THREE.Sprite(coronaMat)
  corona.scale.setScalar(9.0)
  sunGroup.add(corona)
  spaceGroup.add(sunGroup)

  const rockGeo = new THREE.DodecahedronGeometry(0.28, 0)
  const posAttr = rockGeo.attributes.position
  for (let i = 0; i < posAttr.count; i += 1) {
    const jitter = 0.8 + ((i * 37) % 11) * 0.036
    posAttr.setXYZ(i, posAttr.getX(i) * jitter, posAttr.getY(i) * jitter * 0.88, posAttr.getZ(i) * jitter)
  }
  rockGeo.computeVertexNormals()
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x5c606e,
    roughness: 0.9,
    metalness: 0.12,
  })
  const asteroids = new THREE.InstancedMesh(rockGeo, rockMat, ASTEROID_COUNT)
  asteroids.frustumCulled = false
  const rockData = Array.from({ length: ASTEROID_COUNT }, (_, i) => ({
    angle: (i / ASTEROID_COUNT) * Math.PI * 2 + Math.random() * 0.3,
    radius: 13.5 + Math.random() * 6.5,
    baseY: -2.2 + Math.random() * 6.8,
    speed: (0.035 + Math.random() * 0.045) * (i % 2 === 0 ? 1 : -1),
    rotSpeed: 0.25 + Math.random() * 0.5,
    scale: 0.65 + Math.random() * 1.15,
    phase: Math.random() * Math.PI * 2,
  }))
  spaceGroup.add(asteroids)

  // =========================================================================
  // WORLD 2: TATA SURYA ("solar") — 8 Orbiting Planets Behind Arif
  // =========================================================================
  const solarGroup = new THREE.Group()
  solarGroup.position.set(0, 4.4, -27)
  solarGroup.rotation.set(0.54, -0.06, -0.1)
  solarGroup.visible = false
  root.add(solarGroup)

  // Central Glowing Sun
  const solarSun = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 36, 28),
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  )
  solarGroup.add(solarSun)
  const solarCorona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  )
  solarCorona.scale.setScalar(13.5)
  solarGroup.add(solarCorona)

  // Warm solar point light illuminating the orbiting planets cleanly
  const solarLight = new THREE.PointLight(0xffe0a3, 45, 52, 1.2)
  solarGroup.add(solarLight)

  const earthMat = createEarthMaterial()
  const saturnRingMat = createPlanetRingMaterial()
  saturnRingMat.uniforms.uColorA.value.set(0xe7c687)
  saturnRingMat.uniforms.uColorB.value.set(0x8e7250)
  saturnRingMat.uniforms.uOpacity.value = 0.85

  const jupiterMat = createGasGiantMaterial()
  jupiterMat.uniforms.uBandA.value.set(0x9a6b43)
  jupiterMat.uniforms.uBandB.value.set(0xe8d0aa)
  jupiterMat.uniforms.uRimColor.value.set(0xf5c894)

  const orbitRingMat = new THREE.MeshBasicMaterial({
    color: 0xd6b378,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  })

  const planetDefs = [
    { name: "mercury", r: 4.1, size: 0.34, speed: 0.72, color: 0x9ca3af, angle: 0.4 },
    { name: "venus", r: 5.5, size: 0.5, speed: 0.52, color: 0xe3bb76, angle: 2.1 },
    { name: "earth", r: 7.2, size: 0.62, speed: 0.4, mat: earthMat, moon: true, angle: 3.7 },
    { name: "mars", r: 8.8, size: 0.46, speed: 0.32, color: 0xc95b3c, angle: 5.2 },
    { name: "jupiter", r: 11.4, size: 1.38, speed: 0.2, mat: jupiterMat, angle: 1.1 },
    { name: "saturn", r: 14.5, size: 1.1, speed: 0.14, color: 0xd9b878, ring: true, angle: 4.4 },
    { name: "uranus", r: 17.1, size: 0.78, speed: 0.1, color: 0x7dd3fc, thinRing: true, angle: 2.7 },
    { name: "neptune", r: 19.4, size: 0.74, speed: 0.08, color: 0x3b66d4, angle: 5.7 },
  ]

  const solarPlanets = planetDefs.map((def) => {
    const track = new THREE.Mesh(new THREE.TorusGeometry(def.r, 0.032, 6, 128), orbitRingMat)
    track.rotation.x = Math.PI / 2
    solarGroup.add(track)

    const pHolder = new THREE.Group()
    const mat =
      def.mat ||
      new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.68,
        metalness: 0.08,
      })
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(def.size, 28, 22), mat)
    pHolder.add(mesh)

    let subMoon = null
    if (def.moon) {
      subMoon = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 })
      )
      subMoon.position.set(1.02, 0.15, 0)
      pHolder.add(subMoon)
    }

    if (def.ring) {
      const sRing = new THREE.Mesh(new THREE.RingGeometry(1.45, 2.55, 64), saturnRingMat)
      sRing.rotation.x = Math.PI * 0.42
      sRing.rotation.z = 0.2
      // Scale ring coordinates gently relative to shader UV expectations
      const sRingMatLocal = new THREE.MeshBasicMaterial({
        color: 0xe2c388,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      sRing.material = sRingMatLocal
      pHolder.add(sRing)
    }

    if (def.thinRing) {
      const uRing = new THREE.Mesh(
        new THREE.RingGeometry(1.02, 1.32, 48),
        new THREE.MeshBasicMaterial({
          color: 0xbae6fd,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
      uRing.rotation.x = Math.PI * 0.25
      pHolder.add(uRing)
    }

    solarGroup.add(pHolder)
    return { holder: pHolder, mesh, subMoon, r: def.r, speed: def.speed, angle: def.angle }
  })

  // =========================================================================
  // WORLD 3: GALAKSI ("galaxy") — Tilted Spiral Galaxy Vortex
  // =========================================================================
  const galaxyGroup = new THREE.Group()
  galaxyGroup.position.set(0, 4.0, -28)
  galaxyGroup.rotation.set(-0.56, 0.18, -0.22)
  galaxyGroup.visible = false
  root.add(galaxyGroup)

  const galaxyDiscMat = createSpiralGalaxyMaterial()
  const galaxyDisc = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), galaxyDiscMat)
  galaxyGroup.add(galaxyDisc)

  // Sparse crisp logarithmic spiral arm stars (never cluttered, stays far behind Arif!)
  const galPos = new Float32Array(GALAXY_STARS * 3)
  const galCol = new Float32Array(GALAXY_STARS * 3)
  const cCore = new THREE.Color(0xfff1cc)
  const cArm1 = new THREE.Color(0x38bdf8)
  const cArm2 = new THREE.Color(0xc084fc)
  const tmpCol = new THREE.Color()
  for (let i = 0; i < GALAXY_STARS; i += 1) {
    const r = Math.pow(Math.random(), 1.25) * 16.5
    const arm = (i % 2) * Math.PI
    const spin = r * 0.45
    const spread = (Math.random() - 0.5) * (0.45 + r * 0.08)
    const a = arm + spin + spread
    galPos[i * 3] = Math.cos(a) * r
    galPos[i * 3 + 1] = Math.sin(a) * r
    galPos[i * 3 + 2] = (Math.random() - 0.5) * (1.2 - r * 0.05)

    const tNorm = r / 16.5
    if (tNorm < 0.25) {
      tmpCol.copy(cCore).lerp(cArm1, tNorm * 2.5)
    } else {
      tmpCol.copy(cArm1).lerp(cArm2, Math.min((tNorm - 0.2) * 1.3, 1))
    }
    galCol[i * 3] = tmpCol.r
    galCol[i * 3 + 1] = tmpCol.g
    galCol[i * 3 + 2] = tmpCol.b
  }
  const galGeo = new THREE.BufferGeometry()
  galGeo.setAttribute("position", new THREE.BufferAttribute(galPos, 3))
  galGeo.setAttribute("color", new THREE.BufferAttribute(galCol, 3))
  const galStarsMat = new THREE.PointsMaterial({
    size: 0.34,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const galStars = new THREE.Points(galGeo, galStarsMat)
  galaxyGroup.add(galStars)

  // Soft distant companion dwarf galaxy
  const dwarfMat = createSpiralGalaxyMaterial()
  dwarfMat.uniforms.uArmA.value.set(0xf472b6)
  dwarfMat.uniforms.uArmB.value.set(0x60a5fa)
  dwarfMat.uniforms.uOpacity.value = 0.55
  const dwarf = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), dwarfMat)
  dwarf.position.set(17, 7.5, -10)
  dwarf.rotation.set(0.35, -0.4, 0.5)
  galaxyGroup.add(dwarf)

  const state = {
    theme: "space",
    shock: 0,
    shieldFlash: 0,
  }

  return {
    group: root,

    triggerShock() {
      state.shock = 1
      state.shieldFlash = 1
    },

    setTheme(themeKey) {
      state.theme = themeKey
      spaceGroup.visible = themeKey === "space"
      solarGroup.visible = themeKey === "solar"
      galaxyGroup.visible = themeKey === "galaxy"
    },

    setColors(accentCol, secondaryCol, planetPalette) {
      floorMat.uniforms.uColor.value.copy(accentCol)
      floorMat.uniforms.uSecondary.value.copy(secondaryCol)
      conduitMat.uniforms.uColor.value.copy(accentCol)
      shieldMat.uniforms.uColor.value.copy(accentCol)
      coronaMat.color.copy(accentCol)
      if (planetPalette) {
        gasGiantMat.uniforms.uBandA.value.copy(planetPalette.bandA)
        gasGiantMat.uniforms.uBandB.value.copy(planetPalette.bandB)
        gasGiantMat.uniforms.uRimColor.value.copy(planetPalette.rim)
        ringMat.uniforms.uColorA.value.copy(planetPalette.ringA)
        ringMat.uniforms.uColorB.value.copy(planetPalette.ringB)
        moonMat.uniforms.uBaseColor.value.copy(planetPalette.moon)
      }
    },

    update(dt, t, { mode, pulse, motion, isLight }) {
      // Shared floor & conduits
      floorMat.uniforms.uTime.value = t
      floorMat.uniforms.uPulse.value = pulse
      floorMat.uniforms.uOpacity.value = (mode === "projects" ? 0.32 : 0.72) * (isLight ? 0.28 : 1)
      conduitMat.uniforms.uTime.value = t
      conduitMat.uniforms.uPulse.value = pulse
      conduitMat.uniforms.uOpacity.value = (mode === "projects" ? 0.14 : 0.58) * (isLight ? 0.3 : 1)

      // Shockwave & Fresnel shield dome
      state.shock = Math.max(0, state.shock - dt * 0.85)
      floorMat.uniforms.uShock.value = state.shock

      state.shieldFlash = Math.max(0, state.shieldFlash - dt * 0.78)
      const shieldAlpha = Math.max(state.shieldFlash * 0.58, pulse * 0.38)
      shieldDome.visible = shieldAlpha > 0.02 && mode !== "projects"
      shieldMat.uniforms.uTime.value = t
      shieldMat.uniforms.uIntensity.value = shieldAlpha * (isLight ? 0.35 : 1)
      shieldDome.scale.setScalar(1 + pulse * 0.08 + (1 - state.shieldFlash) * 0.04)
      shieldDome.rotation.y += dt * (0.22 + pulse * 1.1)

      // Animate active cosmic world
      if (spaceGroup.visible) {
        gasGiantMat.uniforms.uTime.value = t
        planetSphere.rotation.y += dt * 0.04 * motion
        planetRing.rotation.z += dt * 0.012 * motion
        planetGroup.position.y = 5.2 + Math.sin(t * 0.28) * 0.22
        moon.rotation.y += dt * 0.055 * motion
        moon.position.y = 6.2 + Math.cos(t * 0.35) * 0.2
        coronaMat.opacity = (isLight ? 0.16 : 0.4) + pulse * 0.18

        for (let i = 0; i < ASTEROID_COUNT; i += 1) {
          const d = rockData[i]
          d.angle += d.speed * dt * motion * (1 + pulse * 2.2)
          _dummy.position.set(
            Math.cos(d.angle) * d.radius,
            d.baseY + Math.sin(t * 0.6 + d.phase) * 0.2,
            Math.sin(d.angle) * d.radius
          )
          _dummy.rotation.set(t * d.rotSpeed + d.phase, t * d.rotSpeed * 0.6, d.phase)
          _dummy.scale.setScalar(d.scale)
          _dummy.updateMatrix()
          asteroids.setMatrixAt(i, _dummy.matrix)
        }
        asteroids.instanceMatrix.needsUpdate = true
      }

      if (solarGroup.visible) {
        earthMat.uniforms.uTime.value = t
        jupiterMat.uniforms.uTime.value = t
        solarCorona.opacity = (isLight ? 0.25 : 0.64) + pulse * 0.2
        solarPlanets.forEach((p) => {
          p.angle += p.speed * dt * motion * (1 + pulse * 2.4)
          p.holder.position.set(Math.cos(p.angle) * p.r, 0, Math.sin(p.angle) * p.r)
          p.mesh.rotation.y += dt * 0.35 * motion
          if (p.subMoon) {
            const ma = t * 1.6
            p.subMoon.position.set(Math.cos(ma) * 1.02, 0.12, Math.sin(ma) * 1.02)
          }
        })
      }

      if (galaxyGroup.visible) {
        galaxyDiscMat.uniforms.uTime.value = t
        galaxyDiscMat.uniforms.uOpacity.value = isLight ? 0.38 : 0.9
        dwarfMat.uniforms.uTime.value = t
        galStars.rotation.z += dt * 0.045 * motion * (1 + pulse * 3.0)
        galaxyDisc.rotation.z += dt * 0.03 * motion * (1 + pulse * 3.0)
        dwarf.rotation.z -= dt * 0.025 * motion
      }
    },

    dispose() {
      floorMat.dispose()
      conduitMat.dispose()
      shieldMat.dispose()
      gasGiantMat.dispose()
      ringMat.dispose()
      moonMat.dispose()
      coronaMat.dispose()
      earthMat.dispose()
      jupiterMat.dispose()
      saturnRingMat.dispose()
      orbitRingMat.dispose()
      galaxyDiscMat.dispose()
      dwarfMat.dispose()
      galGeo.dispose()
      galStarsMat.dispose()
      glowTex.dispose()
      dotTex.dispose()
      asteroids.dispose()
      rockGeo.dispose()
      rockMat.dispose()
    },
  }
}
