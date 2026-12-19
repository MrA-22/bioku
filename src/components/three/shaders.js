import * as THREE from "three"

/**
 * Clean deep-space cosmic sky dome with a subtle Milky Way nebula band.
 * Preserves plenty of dark negative space so planets, rings, and hero pop.
 */
export function createNebulaDomeMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    transparent: false,
    uniforms: {
      uTime: { value: 0 },
      uBase: { value: new THREE.Color(0x03040a) },
      uColorA: { value: new THREE.Color(0xd6b378) },
      uColorB: { value: new THREE.Color(0x28457a) },
      uPulse: { value: 0 },
      uLightMode: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBase;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uPulse;
      uniform float uLightMode;
      varying vec3 vDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
            f.y
          ),
          mix(
            mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
            f.y
          ),
          f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec3(0.6, -0.35, 0.25);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float t = uTime * 0.018;

        // Angled Milky Way galactic band across deep space
        float bandAxis = d.y * 0.88 - d.x * 0.42 + 0.14;
        float band = exp(-pow(bandAxis * 3.8, 2.0));
        float n1 = fbm(d * 2.8 + vec3(t, -t * 0.4, t * 0.2));
        float n2 = fbm(d * 5.4 - vec3(t * 0.3, t * 0.2, 0.0));
        float cloud = smoothstep(0.36, 0.86, n1 * 0.72 + n2 * 0.35);

        float strength = mix(1.0, 0.18, uLightMode);
        vec3 col = uBase;
        col += uColorB * cloud * band * (0.42 + uPulse * 0.2) * strength;
        col += uColorA * pow(cloud, 2.8) * band * (0.28 + uPulse * 0.32) * strength;

        // Subtle crisp dark-indigo zenith depth
        float zenith = smoothstep(-0.4, 0.9, d.y);
        col += uColorB * zenith * 0.04 * strength;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

/**
 * Procedural banded gas giant / exoplanet shader with storm swirls,
 * day/night terminator lighting, and atmospheric Fresnel rim glow.
 */
export function createGasGiantMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBandA: { value: new THREE.Color(0x283655) },
      uBandB: { value: new THREE.Color(0xd6b378) },
      uRimColor: { value: new THREE.Color(0x7cc4ff) },
      uLightDir: { value: new THREE.Vector3(0.75, 0.45, 0.5).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocal;
      void main() {
        vLocal = normalize(position);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBandA;
      uniform vec3 uBandB;
      uniform vec3 uRimColor;
      uniform vec3 uLightDir;
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocal;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float y = vLocal.y;
        float swirl = noise(vec2(vLocal.x * 3.5 + uTime * 0.03, y * 7.5)) * 0.14
                    + noise(vec2(vLocal.z * 5.0 - uTime * 0.02, y * 14.0)) * 0.06;
        float bands = sin((y + swirl) * 20.0) * 0.5 + 0.5;
        float fine = sin((y + swirl * 0.5) * 44.0) * 0.5 + 0.5;
        vec3 albedo = mix(uBandA, uBandB, bands * 0.72 + fine * 0.28);

        // Day/night terminator lighting
        float ndl = dot(normalize(vNormalWorld), normalize(uLightDir));
        float diffuse = smoothstep(-0.22, 0.85, ndl);
        vec3 lit = albedo * (0.06 + diffuse * 1.12);

        // Atmospheric Fresnel limb scattering
        float fresnel = pow(1.0 - max(dot(normalize(vNormalView), normalize(vViewPos)), 0.0), 3.2);
        vec3 atmo = uRimColor * fresnel * (0.28 + 0.92 * smoothstep(-0.35, 0.75, ndl));

        gl_FragColor = vec4(lit + atmo, 1.0);
      }
    `,
  })
}

/**
 * Translucent planetary ring disc with concentric dust bands and Cassini division.
 */
export function createPlanetRingMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColorA: { value: new THREE.Color(0xd6b378) },
      uColorB: { value: new THREE.Color(0x6b82b8) },
      uOpacity: { value: 0.78 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying vec2 vPos;

      void main() {
        float r = length(vPos);
        // Normalized radial coordinate matching RingGeometry(inner=5.6, outer=10.4)
        float t = clamp((r - 5.6) / (10.4 - 5.6), 0.0, 1.0);

        float outerFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.88, t);
        float cassini = 1.0 - smoothstep(0.02, 0.045, abs(t - 0.61)) * 0.88;
        float ringlets = 0.62 + 0.38 * sin(t * 95.0) * cos(t * 31.0);
        vec3 col = mix(uColorB, uColorA, 0.5 + 0.5 * sin(t * 14.0));
        float alpha = outerFade * cassini * ringlets * uOpacity;
        gl_FragColor = vec4(col * 1.08, alpha);
      }
    `,
  })
}

/**
 * Procedural cratered rocky moon shader with crisp solar terminator.
 */
export function createMoonMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(0x9ca3af) },
      uLightDir: { value: new THREE.Vector3(0.75, 0.45, 0.5).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vLocal;
      void main() {
        vLocal = normalize(position);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uLightDir;
      varying vec3 vNormalWorld;
      varying vec3 vLocal;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
            f.y
          ),
          mix(
            mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
            f.y
          ),
          f.z
        );
      }

      void main() {
        float n1 = noise(vLocal * 5.0);
        float n2 = noise(vLocal * 13.0);
        float craters = smoothstep(0.28, 0.78, n1 * 0.65 + n2 * 0.35);
        vec3 albedo = uBaseColor * (0.58 + craters * 0.56);

        float ndl = dot(normalize(vNormalWorld), normalize(uLightDir));
        float lit = smoothstep(-0.15, 0.85, ndl);
        gl_FragColor = vec4(albedo * (0.06 + lit * 1.1), 1.0);
      }
    `,
  })
}

/**
 * Clean minimal orbital platform floor grid (subtle, crisp, zero visual noise).
 */
export function createEnergyFloorMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xd6b378) },
      uSecondary: { value: new THREE.Color(0x5dd6c4) },
      uShock: { value: 0 },
      uOpacity: { value: 0.75 },
      uPulse: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uSecondary;
      uniform float uShock;
      uniform float uOpacity;
      uniform float uPulse;
      varying vec3 vLocal;

      void main() {
        vec2 p = vLocal.xy;
        float dist = length(p);
        float maxR = 11.0;
        if (dist > maxR) discard;

        // Clean astronomical concentric orbital circles
        float rings = abs(fract(dist * 0.36 - 0.5) - 0.5) / max(fwidth(dist * 0.36), 0.002);
        float ringLine = (1.0 - min(rings, 1.0)) * 0.38;

        // Crisp 4-axis celestial meridian crosshairs
        float ang = abs(sin(atan(p.y, p.x) * 4.0));
        float crossLine = (1.0 - smoothstep(0.0, 0.018, ang)) * 0.2 * smoothstep(1.8, 3.2, dist);

        // Overdrive radial shockwave ring
        float shockR = (1.0 - uShock) * maxR;
        float shockWave = uShock > 0.001
          ? exp(-pow((dist - shockR) * 1.15, 2.0)) * uShock * 1.65
          : 0.0;

        float innerHalo = exp(-pow((dist - 1.72) * 2.4, 2.0)) * (0.5 + uPulse * 0.7);
        float fade = smoothstep(maxR, 3.2, dist) * smoothstep(0.9, 1.55, dist);

        vec3 col = mix(uColor, uSecondary, smoothstep(2.5, 9.5, dist) * 0.5);
        float alpha = (ringLine + crossLine + innerHalo + shockWave) * fade * uOpacity;
        col *= (1.0 + shockWave * 1.3 + uPulse * 0.35);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  })
}

/**
 * Translucent Fresnel energy barrier sphere flaring on Overdrive or poke.
 */
export function createEnergyShieldMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xd6b378) },
      uIntensity: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;

      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);
        float scan = smoothstep(0.55, 0.98, sin(vLocalPos.y * 10.0 - uTime * 4.5) * 0.5 + 0.5);
        float alpha = (fresnel * 0.85 + scan * fresnel * 0.4) * uIntensity;
        gl_FragColor = vec4(uColor * 1.25, clamp(alpha, 0.0, 0.85));
      }
    `,
  })
}

/**
 * Animated energy conduit shader for slim orbital energy arcs.
 */
export function createConduitMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xd6b378) },
      uPulse: { value: 0 },
      uOpacity: { value: 0.6 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uPulse;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float p1 = smoothstep(0.16, 0.0, abs(fract(vUv.x - uTime * (0.4 + uPulse * 1.0)) - 0.5));
        vec3 col = uColor * (0.28 + p1 * 1.05 + uPulse * 0.6);
        gl_FragColor = vec4(col, clamp((0.18 + p1 * 0.72) * uOpacity, 0.0, 1.0));
      }
    `,
  })
}

/**
 * Procedural Earth shader with oceans, continents, clouds, and blue atmospheric limb.
 */
export function createEarthMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightDir: { value: new THREE.Vector3(-0.65, 0.4, 0.65).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocal;
      void main() {
        vLocal = normalize(position);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uLightDir;
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocal;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
            f.y
          ),
          mix(
            mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
            f.y
          ),
          f.z
        );
      }

      void main() {
        float cont = noise(vLocal * 3.1) * 0.7 + noise(vLocal * 6.8) * 0.3;
        float land = smoothstep(0.49, 0.56, cont);
        vec3 ocean = vec3(0.08, 0.3, 0.68);
        vec3 grass = vec3(0.18, 0.54, 0.32);
        vec3 ice = vec3(0.88, 0.92, 0.98);
        float polar = smoothstep(0.76, 0.9, abs(vLocal.y));
        vec3 base = mix(ocean, grass, land);
        base = mix(base, ice, polar);

        float clouds = smoothstep(0.57, 0.78, noise(vLocal * 4.2 + vec3(uTime * 0.04, 0.0, 0.0)));
        base = mix(base, vec3(0.95, 0.97, 1.0), clouds * 0.55);

        float ndl = dot(normalize(vNormalWorld), normalize(uLightDir));
        float lit = smoothstep(-0.2, 0.85, ndl);
        float fresnel = pow(1.0 - max(dot(normalize(vNormalView), normalize(vViewPos)), 0.0), 3.0);
        vec3 atmo = vec3(0.35, 0.7, 1.0) * fresnel * (0.35 + lit * 0.7);
        gl_FragColor = vec4(base * (0.1 + lit * 1.08) + atmo, 1.0);
      }
    `,
  })
}

/**
 * Glowing procedural spiral galaxy disc shader with golden core and cyan-violet arms.
 */
export function createSpiralGalaxyMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uCore: { value: new THREE.Color(0xfff1cc) },
      uArmA: { value: new THREE.Color(0x38bdf8) },
      uArmB: { value: new THREE.Color(0xc084fc) },
      uOpacity: { value: 0.9 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCore;
      uniform vec3 uArmA;
      uniform vec3 uArmB;
      uniform float uOpacity;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float angle = atan(p.y, p.x);
        float twist = 4.2 * r - uTime * 0.08;
        float n = noise(p * 6.0 + uTime * 0.03) * 0.45 + noise(p * 12.0 - uTime * 0.02) * 0.25;

        // 2-arm logarithmic spiral wave
        float spiral = cos(2.0 * (angle + twist) + n * 1.4) * 0.5 + 0.5;
        float arms = pow(spiral, 2.1) * smoothstep(0.04, 0.22, r) * smoothstep(1.0, 0.2, r);

        // Soft glowing galactic bulge core
        float core = exp(-r * r * 14.0);
        float haze = exp(-r * 2.8) * 0.38;

        vec3 armCol = mix(uArmA, uArmB, clamp(r * 1.15 + n * 0.4, 0.0, 1.0));
        vec3 col = uCore * core * 1.3 + armCol * (arms * 0.95 + haze);

        // Fine sparkling rim dust falloff
        float alpha = (core * 0.95 + arms * 0.72 + haze * 0.45) * smoothstep(1.0, 0.65, r) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  })
}
