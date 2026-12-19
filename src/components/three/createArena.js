import * as THREE from "three"
import { createGlowTexture } from "./canvasTextures"
import {
  createConduitMaterial,
  createEnergyFloorMaterial,
  createEnergyShieldMaterial,
  createGasGiantMaterial,
  createMoonMaterial,
  createPlanetRingMaterial,
} from "./shaders"

const ASTEROID_COUNT = 12

// Reusable math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D()

/**
 * Clean outer-space backdrop surrounding the hero character (zero crossing rings or clutter):
 * - Majestic ringed gas giant exoplanet (procedural bands + Cassini rings)
 * - Cratered crescent moon in deep space
 * - Subtle distant star sun with soft solar corona glow
 * - Clean minimal astronomical floor circles + slim conduits on the ground plane
 * - 12 sculpted low-poly asteroids orbiting far in the distance
 * - Soft Fresnel energy shield dome that flashes only on Overdrive / poke
 */
export function createArena(accent, secondary) {
  const root = new THREE.Group()

  // 1. Minimal astronomical orbital floor beneath the pedestal
  const floorMat = createEnergyFloorMaterial()
  floorMat.uniforms.uColor.value.copy(accent)
  floorMat.uniforms.uSecondary.value.copy(secondary)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1.96
  root.add(floor)

  // 2. Hero Ringed Gas Giant Exoplanet (upper-left cosmic horizon)
  const planetGroup = new THREE.Group()
  planetGroup.position.set(-14.5, 5.2, -30)
  const gasGiantMat = createGasGiantMaterial()
  const planetSphere = new THREE.Mesh(new THREE.SphereGeometry(4.2, 48, 36), gasGiantMat)
  planetGroup.add(planetSphere)

  const ringMat = createPlanetRingMaterial()
  const planetRing = new THREE.Mesh(new THREE.RingGeometry(5.6, 10.4, 96), ringMat)
  planetRing.rotation.set(Math.PI * 0.41, 0.24, -0.28)
  planetGroup.add(planetRing)
  root.add(planetGroup)

  // 3. Distant Cratered Crescent Moon (upper-right sky)
  const moonMat = createMoonMaterial()
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.85, 36, 28), moonMat)
  moon.position.set(13.2, 6.2, -25)
  root.add(moon)

  // 4. Subtle Distant Sun Star & Soft Solar Corona Glow
  const sunTex = createGlowTexture()
  const sunGroup = new THREE.Group()
  sunGroup.position.set(22, 11.5, -38)
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xfff7e6, toneMapped: false })
  )
  sunGroup.add(sunCore)
  const coronaMat = new THREE.SpriteMaterial({
    map: sunTex,
    color: accent.clone(),
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const corona = new THREE.Sprite(coronaMat)
  corona.scale.setScalar(9.0)
  sunGroup.add(corona)
  root.add(sunGroup)

  // 5. Slim ground-level energy conduits linking outer floor ring to pedestal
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

  // 6. Sparse distant Asteroid Belt (far outside hero space, never blocking face)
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
  root.add(asteroids)

  // 7. Soft Fresnel Energy Shield Dome (flares briefly on Overdrive / poke)
  const shieldMat = createEnergyShieldMaterial()
  shieldMat.uniforms.uColor.value.copy(accent)
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(2.72, 48, 32), shieldMat)
  shieldDome.position.set(0, 0.25, 0)
  shieldDome.visible = false
  root.add(shieldDome)

  const state = {
    shock: 0,
    shieldFlash: 0,
  }

  return {
    group: root,

    triggerShock() {
      state.shock = 1
      state.shieldFlash = 1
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
      // Animate deep-space planets
      gasGiantMat.uniforms.uTime.value = t
      planetSphere.rotation.y += dt * 0.04 * motion
      planetRing.rotation.z += dt * 0.012 * motion
      planetGroup.position.y = 5.2 + Math.sin(t * 0.28) * 0.22
      moon.rotation.y += dt * 0.055 * motion
      moon.position.y = 6.2 + Math.cos(t * 0.35) * 0.2

      // Floor & conduit shader uniforms
      floorMat.uniforms.uTime.value = t
      floorMat.uniforms.uPulse.value = pulse
      floorMat.uniforms.uOpacity.value = (mode === "projects" ? 0.32 : 0.72) * (isLight ? 0.28 : 1)
      conduitMat.uniforms.uTime.value = t
      conduitMat.uniforms.uPulse.value = pulse
      conduitMat.uniforms.uOpacity.value = (mode === "projects" ? 0.14 : 0.58) * (isLight ? 0.3 : 1)
      coronaMat.opacity = (isLight ? 0.16 : 0.4) + pulse * 0.18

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

      // Distant asteroid belt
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
    },

    dispose() {
      floorMat.dispose()
      gasGiantMat.dispose()
      ringMat.dispose()
      moonMat.dispose()
      coronaMat.dispose()
      sunTex.dispose()
      conduitMat.dispose()
      shieldMat.dispose()
      asteroids.dispose()
      rockGeo.dispose()
      rockMat.dispose()
    },
  }
}
