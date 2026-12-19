/**
 * PHYS 103 Kin-OS — Living 3D Particle Portrait Renderer
 * Renders Albert Einstein's real-time 3D particle silhouette at 60fps with:
 * - Organic sinusoidal chest/head breathing & ambient micro-drift shimmer
 * - Smooth 3D cursor head-tracking (rotateY / rotateX up to ±12°)
 * - Radial cursor repulsion + luminous lavender/acid-lime energy ripples with damped harmonic spring-back
 * - Signature Kin color grading (#f5f3ff core, #a78bfa midtones, #d9ff3f lower-shoulder rim, radial head halo)
 * - Hero ('hero') and compact spatial stage ('mini') framing modes
 * - HiDPI DPR-aware ResizeObserver, prefers-reduced-motion support, and leak-free destroy()
 */

import { samplePortraitParticles } from './particleSampler.js';

const SPRITE_SIZE = 16;
const SPRITE_COUNT = 16;

// Signature Kin-OS photonic palette (16 pre-rendered crisp luminous sprites)
// 0..7: Rich violet depth -> signature lavender (#a78bfa) -> bright lavender -> crisp white-lavender (#f5f3ff) -> pure white
// 8..11: Outer lower-shoulder electric acid-lime rim shimmer ramp (#d9ff3f)
// 12..15: Interactive cursor & traveling energy ripple ramp (iridescent white-lavender -> electric acid-lime crest)
const SPRITE_SPECS = [
  { r: 112, g: 88, b: 196, coreStop: 0.42, haloAlpha: 0.28 },  // 0: sculpted violet shadow (keeps eyes/folds deep yet legible)
  { r: 140, g: 112, b: 230, coreStop: 0.44, haloAlpha: 0.32 }, // 1: rich violet mid-shadow
  { r: 167, g: 139, b: 250, coreStop: 0.46, haloAlpha: 0.35 }, // 2: signature Kin soft violet (#a78bfa)
  { r: 192, g: 174, b: 254, coreStop: 0.48, haloAlpha: 0.38 }, // 3: luminous lavender
  { r: 214, g: 204, b: 255, coreStop: 0.50, haloAlpha: 0.42 }, // 4: bright mist lavender
  { r: 234, g: 229, b: 255, coreStop: 0.52, haloAlpha: 0.46 }, // 5: radiant pale lavender (#eae5ff)
  { r: 245, g: 243, b: 255, coreStop: 0.55, haloAlpha: 0.50 }, // 6: crisp white-lavender core (#f5f3ff)
  { r: 255, g: 255, b: 255, coreStop: 0.58, haloAlpha: 0.56 }, // 7: pure photonic highlight (#ffffff)
  { r: 210, g: 222, b: 206, coreStop: 0.46, haloAlpha: 0.36 }, // 8: soft lavender-to-lime rim blend
  { r: 218, g: 246, b: 148, coreStop: 0.48, haloAlpha: 0.40 }, // 9: warm chartreuse shoulder glow
  { r: 217, g: 255, b: 63, coreStop: 0.52, haloAlpha: 0.48 },  // 10: electric acid-lime rim (#d9ff3f)
  { r: 240, g: 255, b: 164, coreStop: 0.55, haloAlpha: 0.52 }, // 11: incandescent acid-lime specular
  { r: 196, g: 172, b: 255, coreStop: 0.50, haloAlpha: 0.46 }, // 12: energized lavender ripple wake
  { r: 245, g: 242, b: 255, coreStop: 0.54, haloAlpha: 0.52 }, // 13: energized white-lavender photonic glow
  { r: 226, g: 255, b: 142, coreStop: 0.54, haloAlpha: 0.54 }, // 14: energized lavender-lime wavefront
  { r: 217, g: 255, b: 63, coreStop: 0.56, haloAlpha: 0.58 }   // 15: peak acid-lime wavefront spark
];

let cachedSpriteSheet = null;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

/**
 * Lazily generates a compact 256×16 GPU-cached offscreen sprite sheet
 * so drawing 6,000+ crisp photonic particles stays locked at 60fps with zero GC.
 */
function getSpriteSheet() {
  if (cachedSpriteSheet) return cachedSpriteSheet;
  if (typeof document === 'undefined') return null;

  const sheet = document.createElement('canvas');
  sheet.width = SPRITE_SIZE * SPRITE_COUNT;
  sheet.height = SPRITE_SIZE;
  const sctx = sheet.getContext('2d');
  if (!sctx) return null;

  const half = SPRITE_SIZE * 0.5;
  const radius = half - 0.5;

  for (let i = 0; i < SPRITE_COUNT; i++) {
    const { r, g, b, coreStop, haloAlpha } = SPRITE_SPECS[i];
    const cx = i * SPRITE_SIZE + half;
    const cy = half;

    const grad = sctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
    grad.addColorStop(coreStop, `rgba(${r},${g},${b},0.94)`);
    grad.addColorStop(0.68, `rgba(${r},${g},${b},${haloAlpha})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

    sctx.fillStyle = grad;
    sctx.fillRect(i * SPRITE_SIZE, 0, SPRITE_SIZE, SPRITE_SIZE);
  }

  cachedSpriteSheet = sheet;
  return sheet;
}

/**
 * Normalizes sampler lime/tint metadata into a [0..1] acid-lime weight.
 * Supports particleSampler's explicit `p.lime`, blended `#rrggbb` hex strings, and keyword strings.
 */
function extractSamplerLimeTint(p) {
  if (typeof p.lime === 'number' && Number.isFinite(p.lime)) {
    return clamp(p.lime, 0, 1);
  }
  if (typeof p.r === 'number' && typeof p.g === 'number' && typeof p.b === 'number') {
    const greenExcess = p.g - p.b;
    if (greenExcess > 18 && p.r > 155) {
      return clamp((greenExcess - 18) / 160, 0, 1);
    }
  }
  if (typeof p.tint === 'string') {
    const t = p.tint.trim().toLowerCase();
    if (
      t.includes('lime') ||
      t.includes('d9ff') ||
      t.includes('e5ff') ||
      t.includes('chartreuse') ||
      t.includes('yellow') ||
      t.includes('green')
    ) {
      return 0.85;
    }
    if (t.length === 7 && t[0] === '#') {
      const r = parseInt(t.slice(1, 3), 16);
      const g = parseInt(t.slice(3, 5), 16);
      const b = parseInt(t.slice(5, 7), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b) && g - b > 18 && r > 155) {
        return clamp((g - b - 18) / 160, 0, 1);
      }
    }
  } else if (typeof p.tint === 'number' && Number.isFinite(p.tint)) {
    return clamp(p.tint, 0, 1);
  }
  return 0;
}

/**
 * Emergency procedural bust silhouette if samplePortraitParticles fails unexpectedly.
 */
function buildEmergencyFallbackParticles(count = 1800) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const u = ((i * 0.61803398875) % 1);
    const v = (i + 0.5) / count;
    const isShoulder = v > 0.62;
    let nx;
    let ny;
    let lum;
    let edge = 0.25;
    let rim = 0;

    if (!isShoulder) {
      const ang = u * Math.PI * 2;
      const rad = Math.sqrt(v / 0.62);
      nx = Math.cos(ang) * rad * 0.27;
      ny = Math.sin(ang) * rad * 0.32 - 0.12;
      const crownBoost = ny < -0.18 ? 0.22 : 0;
      lum = clamp(0.45 + (1 - rad) * 0.42 + crownBoost, 0.15, 0.98);
      edge = rad > 0.82 ? 0.7 : 0.22;
      rim = rad > 0.86 ? 0.6 : 0;
    } else {
      const t = (v - 0.62) / 0.38;
      nx = (u - 0.5) * (0.48 + t * 0.46);
      ny = 0.16 + t * 0.33;
      const sideEdge = Math.abs(nx) / (0.24 + t * 0.23);
      if (sideEdge > 1) continue;
      lum = clamp(0.28 + (1 - sideEdge * 0.5) * 0.42, 0.16, 0.85);
      rim = sideEdge > 0.72 ? clamp((sideEdge - 0.72) / 0.28, 0, 1) : 0;
      edge = rim > 0.4 ? 0.65 : 0.2;
    }

    const r2 = nx * nx * 2.4 + (ny + 0.08) * (ny + 0.08) * 1.9;
    const nz = clamp(0.32 * Math.max(0, 1 - r2) + (lum - 0.5) * 0.16 - 0.08, -0.25, 0.35);
    out.push({
      nx,
      ny,
      nz,
      lum,
      edge,
      rim,
      size: 0.85 + lum * 0.9,
      phase: (i * 2.3999632) % (Math.PI * 2),
      tint: rim > 0.45 && ny > 0.18 ? 'lime' : 'lavender'
    });
  }
  return out;
}

/**
 * Compiles particle array from samplePortraitParticles into cache-friendly
 * pre-depth-sorted Structure-of-Arrays TypedArrays for blazing 60fps physics & rendering.
 */
function compileParticleCloud(rawParticles, mode) {
  const source = Array.isArray(rawParticles) && rawParticles.length > 0
    ? rawParticles
    : buildEmergencyFallbackParticles(mode === 'mini' ? 1200 : 2400);

  const count = source.length;

  // Detect input coordinate & luminance ranges defensively
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxLum = 0;

  for (let i = 0; i < count; i++) {
    const p = source[i];
    const x = Number.isFinite(p.nx) ? p.nx : 0;
    const y = Number.isFinite(p.ny) ? p.ny : 0;
    const z = Number.isFinite(p.nz) ? p.nz : 0;
    const l = Number.isFinite(p.lum) ? p.lum : 0.5;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
    if (l > maxLum) maxLum = l;
  }

  const offsetX = minX >= -0.02 && maxX > 0.62 ? -0.5 : 0;
  const offsetY = minY >= -0.02 && maxY > 0.62 ? -0.5 : 0;
  const lumScale = maxLum > 1.5 ? 1 / 255 : 1;
  const zSpan = maxZ - minZ;
  const zMid = (maxZ + minZ) * 0.5;

  // Pre-compute depth key and sort indices back-to-front once (zero per-frame sort cost!)
  const indices = new Uint32Array(count);
  const sortDepth = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = source[i];
    const nx = (Number.isFinite(p.nx) ? p.nx : 0) + offsetX;
    const ny = (Number.isFinite(p.ny) ? p.ny : 0) + offsetY;
    const lum = clamp((Number.isFinite(p.lum) ? p.lum : 0.5) * lumScale, 0, 1);
    const edge = clamp(Number.isFinite(p.edge) ? p.edge : 0, 0, 1);
    const rawZ = Number.isFinite(p.nz) ? p.nz : 0;
    const normZ = zSpan > 1e-4 ? ((rawZ - zMid) / zSpan) * 0.44 : 0;

    // Preserve sampler's sculpted 3D relief (nose, brow, head dome, torso arch) with gentle safety curve
    const faceR2 = (nx * nx) / 0.14 + ((ny + 0.09) * (ny + 0.09)) / 0.22;
    const bustCurve = Math.max(0, 1 - faceR2) * 0.12 - 0.04;
    const sculptedZ = clamp(normZ * 0.84 + bustCurve + (lum - 0.45) * 0.06, -0.28, 0.36);

    indices[i] = i;
    sortDepth[i] = sculptedZ + edge * 0.03 + lum * 0.02;
  }

  // Sort indices by sculptedZ ascending (back-to-front painter's order)
  const order = Array.from(indices);
  order.sort((a, b) => sortDepth[a] - sortDepth[b]);

  const baseX = new Float32Array(count);
  const baseY = new Float32Array(count);
  const baseZ = new Float32Array(count);
  const lumArr = new Float32Array(count);
  const edgeArr = new Float32Array(count);
  const sizeArr = new Float32Array(count);
  const phaseArr = new Float32Array(count);
  const limeWeight = new Float32Array(count);
  const breathMask = new Float32Array(count);
  const wispWeight = new Float32Array(count);
  const baseBin = new Uint8Array(count);

  // Dynamic damped-harmonic spring buffers
  const dispX = new Float32Array(count);
  const dispY = new Float32Array(count);
  const dispZ = new Float32Array(count);
  const velX = new Float32Array(count);
  const velY = new Float32Array(count);
  const velZ = new Float32Array(count);
  const energy = new Float32Array(count);

  for (let dst = 0; dst < count; dst++) {
    const srcIdx = order[dst];
    const p = source[srcIdx];

    const nx = clamp((Number.isFinite(p.nx) ? p.nx : 0) + offsetX, -0.55, 0.55);
    const ny = clamp((Number.isFinite(p.ny) ? p.ny : 0) + offsetY, -0.55, 0.55);
    const lum = clamp((Number.isFinite(p.lum) ? p.lum : 0.5) * lumScale, 0, 1);
    const edge = clamp(Number.isFinite(p.edge) ? p.edge : 0, 0, 1);
    const rimVal = typeof p.rim === 'number' ? clamp(p.rim, 0, 1) : (p.rim ? 1 : 0);
    const rawZ = Number.isFinite(p.nz) ? p.nz : 0;
    const normZ = zSpan > 1e-4 ? ((rawZ - zMid) / zSpan) * 0.44 : 0;

    const faceR2 = (nx * nx) / 0.14 + ((ny + 0.09) * (ny + 0.09)) / 0.22;
    const bustCurve = Math.max(0, 1 - faceR2) * 0.12 - 0.04;
    const nz = clamp(normZ * 0.84 + bustCurve + (lum - 0.45) * 0.06, -0.28, 0.36);

    // Sculpted photonic luminance lift: keeps Einstein's wild white hair, forehead, nose & mustache
    // glowing crisp lavender-white (#f5f3ff) while preserving deep contrast in eyes & shadows
    const sculptedLum = clamp(Math.pow(lum, 0.72) * 0.96 + edge * 0.20, 0, 1);

    // Outer lower-shoulder electric acid-lime rim shimmer (#d9ff3f) matching f_01.jpg, f_03.jpg & f_09.jpg:
    // Keep inner neck/collar/chest pure luminous lavender-violet; concentrate warm acid-lime along outer shoulder rims!
    const lowerZone = smoothstep(0.20, 0.43, ny);
    const outerShoulderRim = smoothstep(0.18, 0.42, Math.abs(nx));
    const outerRimGate = clamp(outerShoulderRim * 0.88 + rimVal * 0.55, 0, 1);
    const rightShoulderBias = nx > 0.06 ? 1.18 : 0.82;
    const samplerLime = extractSamplerLimeTint(p);
    const lime = clamp(
      lowerZone * outerRimGate * rightShoulderBias * Math.max(0.55, samplerLime * 1.15, rimVal),
      0,
      1
    );

    // Breathing mask: chest/shoulders expand more (1.0) while head gently floats (0.36)
    const chestWeight = smoothstep(0.06, 0.38, ny);
    const bMask = 0.36 + chestWeight * 0.64;

    // Outer hair wisps & edge particles drift slightly more; central facial anatomy stays ultra-crisp
    const radialDist = Math.hypot(nx * 1.12, (ny + 0.05) * 1.02);
    const wisp = clamp(smoothstep(0.26, 0.48, radialDist) * (1 - edge * 0.42), 0.08, 1);

    const rawSize = Number.isFinite(p.size) && p.size > 0 ? p.size : (0.85 + sculptedLum * 0.95);
    const normSize = clamp(rawSize, 0.55, 2.35);
    const phase = Number.isFinite(p.phase) ? p.phase : ((srcIdx * 2.3999632) % (Math.PI * 2));

    // Precompute base sprite palette bin (0..7 lavender/white, 8..11 outer-shoulder acid-lime rim)
    let bin;
    if (lime > 0.44) {
      const limeLevel = clamp((lime - 0.44) / 0.56, 0, 1);
      const brightBoost = sculptedLum * 0.40 + limeLevel * 0.68;
      bin = clamp(8 + Math.round(brightBoost * 3), 8, 11);
    } else {
      bin = clamp(Math.round(sculptedLum * 7), 0, 7);
    }

    baseX[dst] = nx;
    baseY[dst] = ny;
    baseZ[dst] = nz;
    lumArr[dst] = sculptedLum;
    edgeArr[dst] = edge;
    sizeArr[dst] = normSize;
    phaseArr[dst] = phase;
    limeWeight[dst] = lime;
    breathMask[dst] = bMask;
    wispWeight[dst] = wisp;
    baseBin[dst] = bin;
  }

  // Curated ambient ionized stardust motes drifting delicately off hair crown & lower shoulders
  const moteCount = mode === 'mini' ? 24 : 58;
  const motes = [];
  for (let i = 0; i < moteCount; i++) {
    const isShoulderMote = i % 3 === 0;
    const seed = (i * 1.61803398875) % 1;
    let mx;
    let my;
    let bin;
    if (isShoulderMote) {
      const side = i % 2 === 0 ? 1 : -1;
      mx = side * (0.24 + seed * 0.25);
      my = 0.22 + ((i * 0.37) % 1) * 0.26;
      bin = i % 6 === 0 ? 10 : 9; // electric acid-lime shoulder mote
    } else {
      const angle = -Math.PI * 0.92 + seed * Math.PI * 0.84; // upper hair halo arc
      const radius = 0.30 + ((i * 0.43) % 1) * 0.18;
      mx = Math.cos(angle) * radius * 0.92;
      my = Math.sin(angle) * radius * 0.95 - 0.12;
      bin = i % 4 === 0 ? 6 : 4; // luminous white-lavender hair stardust
    }
    motes.push({
      bx: mx,
      by: my,
      bz: (((i * 0.73) % 1) - 0.5) * 0.22,
      speed: 0.45 + ((i * 0.29) % 1) * 0.75,
      amp: 0.012 + ((i * 0.53) % 1) * 0.022,
      phase: (i * 2.3999632) % (Math.PI * 2),
      size: 1.5 + ((i * 0.61) % 1) * 1.9,
      bin
    });
  }

  return {
    count,
    baseX,
    baseY,
    baseZ,
    lum: lumArr,
    edge: edgeArr,
    size: sizeArr,
    phase: phaseArr,
    limeWeight,
    breathMask,
    wispWeight,
    baseBin,
    dispX,
    dispY,
    dispZ,
    velX,
    velY,
    velZ,
    energy,
    motes
  };
}

/**
 * Mounts the real-time living 3D particle portrait of Albert Einstein onto `canvasEl`.
 *
 * @param {HTMLCanvasElement} canvasEl
 * @param {Object} [options]
 * @param {string} [options.imgSrc='assets/einstein-hero.png']
 * @param {'hero'|'mini'} [options.mode='hero']
 * @param {number} [options.maxParticles]
 * @param {number} [options.sampleSize]
 * @param {number} [options.maxDpr]
 * @param {boolean} [options.reducedMotion]
 * @param {boolean} [options.interactive=true]
 * @param {boolean} [options.paused=false]
 * @param {(nx: number, ny: number) => void} [options.onPointerNormalized]
 * @returns {{ destroy: () => void, setPaused: (paused: boolean) => void, setScrollProgress: (p: number) => void }}
 */
export function mountParticlePortrait(canvasEl, options = {}) {
  const noopApi = {
    destroy() {},
    setPaused() {},
    setScrollProgress() {}
  };

  if (!canvasEl || typeof canvasEl.getContext !== 'function') {
    return noopApi;
  }

  const ctx = canvasEl.getContext('2d', { alpha: true, desynchronized: true }) || canvasEl.getContext('2d');
  if (!ctx) return noopApi;

  const mode = options.mode === 'mini' ? 'mini' : 'hero';
  const imgSrc = options.imgSrc || 'assets/einstein-hero.png';
  const interactive = options.interactive !== false;
  const maxDprCap = Number.isFinite(options.maxDpr) && options.maxDpr > 0 ? options.maxDpr : 2;
  const defaultParticles = mode === 'mini' ? 2400 : 6200;
  const maxParticles = Number.isFinite(options.maxParticles) && options.maxParticles > 0
    ? Math.round(options.maxParticles)
    : defaultParticles;

  const spriteSheet = getSpriteSheet();

  // Motion preference tracking
  const reducedMotionMql = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let prefersReducedMotion = typeof options.reducedMotion === 'boolean'
    ? options.reducedMotion
    : Boolean(reducedMotionMql && reducedMotionMql.matches);

  // Lifecycle & viewport state
  let destroyed = false;
  let paused = Boolean(options.paused);
  let rafId = 0;
  let lastFrameNow = 0;
  let elapsedSec = 0;
  let introProgress = prefersReducedMotion ? 1 : 0;

  // Canvas geometry state (in CSS pixels)
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let portraitAspect = 1;
  let cloud = null;

  // Scroll progress [0..1] (smoothly damped)
  let targetScrollProgress = 0;
  let smoothScrollProgress = 0;

  // 3D cursor head-tracking & local hover repulsion state
  const MAX_YAW_RAD = (mode === 'hero' ? 12 : 10.5) * (Math.PI / 180);
  const MAX_PITCH_RAD = (mode === 'hero' ? 10.5 : 9) * (Math.PI / 180);

  let targetNormX = 0;
  let targetNormY = 0;
  let rotY = 0;
  let rotX = 0;
  let lastPointerMoveAt = -99999;

  // Canvas-local pointer state for radial repulsion & energy ripples
  let ptrLocalX = -9999;
  let ptrLocalY = -9999;
  let smoothPtrX = -9999;
  let smoothPtrY = -9999;
  let prevPtrX = -9999;
  let prevPtrY = -9999;
  let ptrVx = 0;
  let ptrVy = 0;
  let ptrInside = false;
  let ptrPresence = 0;
  let lastRippleSpawnAt = 0;

  // Active expanding lavender/lime quantum energy ripples
  const ripples = [];
  const MAX_RIPPLES = 6;

  // Damped harmonic spring constants (silky, crisp return with subtle organic rebound)
  const SPRING_STIFFNESS = mode === 'mini' ? 88 : 76;
  const SPRING_DAMPING = mode === 'mini' ? 13.6 : 12.2;
  const PERSPECTIVE_FOCAL = 2.65;

  function computePortraitFrame() {
    const w = cssW;
    const h = cssH;
    const aspect = portraitAspect;

    let size;
    let cy;

    if (mode === 'hero') {
      // Dramatic full-bleed bust emerging boldly from bottom center, crown intersecting giant headline (f_01 & f_09)
      const isNarrow = w < 680;
      size = isNarrow
        ? Math.min(w * 1.06, h * 0.84)
        : Math.min(w * 0.78, h * 0.95);
      // Anchor shoulders seamlessly at bottom edge while wild hair crown rises into the kinetic headline
      cy = h - size * 0.425 + smoothScrollProgress * (h * 0.07);
    } else {
      // Compact luminous bust framing for Act II's centered obsidian OS frame (f_02 & f_03)
      const ratio = w / Math.max(1, h);
      if (ratio > 1.28) {
        // Wide full-card canvas covering .kin-os-frame beneath the centered headline
        size = Math.min(w * 0.64, h * 0.86);
        cy = h - size * 0.425 + (smoothScrollProgress - 0.5) * 8;
      } else {
        // Square / compact bust container
        size = Math.min(w * 0.96, h * 0.94);
        cy = h - size * 0.42 + (smoothScrollProgress - 0.5) * 6;
      }
    }

    const scaleX = size * Math.min(1.12, Math.max(0.88, aspect));
    const scaleY = size;
    const cx = w * 0.5;
    return { cx, cy, size, scaleX, scaleY };
  }

  function resizeCanvas() {
    if (destroyed) return;
    const rect = canvasEl.getBoundingClientRect();
    const fallbackW = canvasEl.clientWidth || (canvasEl.parentElement && canvasEl.parentElement.clientWidth) || (mode === 'mini' ? 360 : 800);
    const fallbackH = canvasEl.clientHeight || (canvasEl.parentElement && canvasEl.parentElement.clientHeight) || (mode === 'mini' ? 320 : 600);

    const nextW = Math.max(1, Math.round(rect.width || fallbackW));
    const nextH = Math.max(1, Math.round(rect.height || fallbackH));
    const nextDpr = Math.min(window.devicePixelRatio || 1, maxDprCap);

    if (nextW === cssW && nextH === cssH && nextDpr === dpr) return;

    cssW = nextW;
    cssH = nextH;
    dpr = nextDpr;

    canvasEl.width = Math.max(1, Math.round(cssW * dpr));
    canvasEl.height = Math.max(1, Math.round(cssH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (cloud && (prefersReducedMotion || paused)) {
      renderFrame(0, true);
    }
  }

  function spawnRipple(x, y, intensity = 1) {
    if (prefersReducedMotion || !interactive) return;
    const maxR = (mode === 'mini' ? 115 : 195) * (0.85 + Math.min(0.45, intensity * 0.35));
    const ripple = {
      x,
      y,
      radius: 6,
      maxRadius: maxR,
      speed: mode === 'mini' ? 210 : 295,
      life: clamp(intensity, 0.55, 1.15)
    };
    if (ripples.length >= MAX_RIPPLES) {
      ripples.shift();
    }
    ripples.push(ripple);
  }

  function handlePointerMove(ev) {
    if (destroyed || paused || !interactive || prefersReducedMotion) return;
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const now = performance.now();
    lastPointerMoveAt = now;

    // 1) Global normalized head-tracking vector [-1, 1] relative to portrait center
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * (mode === 'hero' ? 0.52 : 0.56);
    const spanX = Math.max(rect.width * 0.55, window.innerWidth * 0.42, 220);
    const spanY = Math.max(rect.height * 0.55, window.innerHeight * 0.42, 220);

    targetNormX = clamp((ev.clientX - centerX) / spanX, -1, 1);
    targetNormY = clamp((ev.clientY - centerY) / spanY, -1, 1);

    if (typeof options.onPointerNormalized === 'function') {
      options.onPointerNormalized(targetNormX, targetNormY);
    }

    // 2) Canvas-local coordinates for interactive repulsion & energy ripples
    const lx = ev.clientX - rect.left;
    const ly = ev.clientY - rect.top;
    const pad = mode === 'mini' ? 42 : 76;
    const isNear = lx >= -pad && lx <= rect.width + pad && ly >= -pad && ly <= rect.height + pad;

    if (isNear) {
      if (!ptrInside) {
        smoothPtrX = lx;
        smoothPtrY = ly;
        prevPtrX = lx;
        prevPtrY = ly;
      }
      ptrLocalX = lx;
      ptrLocalY = ly;
      ptrInside = true;

      const dx = lx - prevPtrX;
      const dy = ly - prevPtrY;
      const speed = Math.hypot(dx, dy);
      if (speed > 26 && now - lastRippleSpawnAt > 155) {
        spawnRipple(lx, ly, clamp(speed / 58, 0.55, 1.05));
        lastRippleSpawnAt = now;
      }
    } else {
      ptrInside = false;
    }
  }

  function handlePointerDown(ev) {
    if (destroyed || paused || !interactive || prefersReducedMotion) return;
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const lx = ev.clientX - rect.left;
    const ly = ev.clientY - rect.top;
    if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
      ptrLocalX = lx;
      ptrLocalY = ly;
      smoothPtrX = lx;
      smoothPtrY = ly;
      ptrInside = true;
      lastPointerMoveAt = performance.now();
      spawnRipple(lx, ly, 1.12);
      lastRippleSpawnAt = lastPointerMoveAt;
    }
  }

  function handlePointerLeave() {
    ptrInside = false;
    targetNormX = 0;
    targetNormY = 0;
  }

  function handleReducedMotionChange(ev) {
    prefersReducedMotion = Boolean(ev.matches);
    if (prefersReducedMotion) {
      cancelLoop();
      introProgress = 1;
      rotX = 0;
      rotY = 0;
      ripples.length = 0;
      if (cloud) {
        cloud.dispX.fill(0);
        cloud.dispY.fill(0);
        cloud.dispZ.fill(0);
        cloud.velX.fill(0);
        cloud.velY.fill(0);
        cloud.velZ.fill(0);
        cloud.energy.fill(0);
        renderFrame(0, true);
      }
    } else if (!paused && !destroyed && cloud) {
      lastFrameNow = performance.now();
      scheduleLoop();
    }
  }

  /**
   * Draws soft lavender head aura halo, subtle sculptural core depth veil (for clean separation
   * over Act I giant typography), and warm electric acid-lime lower-shoulder rim glow.
   */
  function drawPortraitAura(cx, cy, size, breath, headTiltX, headTiltY) {
    const headX = cx + headTiltX * size * 0.14;
    const headY = cy - size * 0.13 + headTiltY * size * 0.08 - breath * size * 0.008;
    const pulse = 1 + breath * 0.055;

    // 1) Soft luminous lavender-violet radial aura halo behind Einstein's head (f_01.jpg & f_09.jpg)
    const haloRadius = size * (mode === 'hero' ? 0.56 : 0.52) * pulse;
    const headHalo = ctx.createRadialGradient(headX, headY, size * 0.03, headX, headY, haloRadius);
    headHalo.addColorStop(0, mode === 'hero' ? 'rgba(218, 206, 255, 0.34)' : 'rgba(210, 196, 255, 0.30)');
    headHalo.addColorStop(0.28, mode === 'hero' ? 'rgba(167, 139, 250, 0.22)' : 'rgba(167, 139, 250, 0.19)');
    headHalo.addColorStop(0.62, 'rgba(116, 86, 214, 0.08)');
    headHalo.addColorStop(1, 'rgba(7, 7, 11, 0)');
    ctx.fillStyle = headHalo;
    ctx.beginPath();
    ctx.arc(headX, headY, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    // 2) Subtle feathered internal depth veil inside the head mass so Act I giant letters
    //    are cleanly occluded behind Einstein's luminous silhouette while keeping inner volume rich
    const veilAlpha = mode === 'hero' ? 0.68 : 0.32;
    ctx.save();
    ctx.translate(headX, headY + size * 0.04);
    ctx.scale(0.84, 1.06);
    const veilR = size * 0.32;
    const veilGrad = ctx.createRadialGradient(0, 0, veilR * 0.14, 0, 0, veilR);
    veilGrad.addColorStop(0, `rgba(24, 18, 48, ${veilAlpha})`);
    veilGrad.addColorStop(0.62, `rgba(14, 11, 28, ${veilAlpha * 0.60})`);
    veilGrad.addColorStop(1, 'rgba(10, 9, 20, 0)');
    ctx.fillStyle = veilGrad;
    ctx.beginPath();
    ctx.arc(0, 0, veilR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2b) Soft inner lavender core radiance on Einstein's face & shoulders (matches f_01/f_03/f_09 glowing mass)
    const innerR = size * 0.31;
    const innerGlow = ctx.createRadialGradient(headX, headY - size * 0.02, 0, headX, headY + size * 0.02, innerR);
    innerGlow.addColorStop(0, mode === 'hero' ? 'rgba(224, 214, 255, 0.18)' : 'rgba(218, 208, 255, 0.17)');
    innerGlow.addColorStop(0.55, 'rgba(167, 139, 250, 0.09)');
    innerGlow.addColorStop(1, 'rgba(167, 139, 250, 0)');
    ctx.fillStyle = innerGlow;
    ctx.beginPath();
    ctx.arc(headX, headY, innerR, 0, Math.PI * 2);
    ctx.fill();

    // 3) Subtle electric acid-lime lower-shoulder rim caustic glow (#d9ff3f)
    const shY = cy + size * 0.38 - breath * size * 0.012;
    const shSpread = size * 0.36;
    const limePulseR = 0.88 + Math.sin(elapsedSec * 1.15) * 0.12;
    const limePulseL = 0.85 + Math.cos(elapsedSec * 0.95 + 0.9) * 0.12;

    // Right shoulder warm acid-lime bloom (signature highlight from f_09.jpg & f_01.jpg)
    const rX = cx + shSpread + headTiltX * size * 0.06;
    const rRad = size * 0.28;
    const rightLime = ctx.createRadialGradient(rX, shY, 0, rX, shY, rRad);
    rightLime.addColorStop(0, `rgba(217, 255, 63, ${(mode === 'hero' ? 0.22 : 0.18) * limePulseR})`);
    rightLime.addColorStop(0.45, `rgba(196, 244, 88, ${(mode === 'hero' ? 0.09 : 0.07) * limePulseR})`);
    rightLime.addColorStop(1, 'rgba(217, 255, 63, 0)');
    ctx.fillStyle = rightLime;
    ctx.beginPath();
    ctx.arc(rX, shY, rRad, 0, Math.PI * 2);
    ctx.fill();

    // Left shoulder complementary soft acid-lime rim shimmer
    const lX = cx - shSpread + headTiltX * size * 0.06;
    const lRad = size * 0.25;
    const leftLime = ctx.createRadialGradient(lX, shY + size * 0.02, 0, lX, shY + size * 0.02, lRad);
    leftLime.addColorStop(0, `rgba(217, 255, 63, ${(mode === 'hero' ? 0.15 : 0.12) * limePulseL})`);
    leftLime.addColorStop(0.48, `rgba(182, 232, 118, ${(mode === 'hero' ? 0.06 : 0.045) * limePulseL})`);
    leftLime.addColorStop(1, 'rgba(217, 255, 63, 0)');
    ctx.fillStyle = leftLime;
    ctx.beginPath();
    ctx.arc(lX, shY + size * 0.02, lRad, 0, Math.PI * 2);
    ctx.fill();

    // 4) Interactive photonic cursor field & traveling ripple rings
    if (ptrPresence > 0.015 && smoothPtrX > -500) {
      const glowR = mode === 'mini' ? 74 : 112;
      const pGrad = ctx.createRadialGradient(smoothPtrX, smoothPtrY, 0, smoothPtrX, smoothPtrY, glowR);
      pGrad.addColorStop(0, `rgba(217, 255, 63, ${0.065 * ptrPresence})`);
      pGrad.addColorStop(0.42, `rgba(167, 139, 250, ${0.09 * ptrPresence})`);
      pGrad.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(smoothPtrX, smoothPtrY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ripples.length > 0) {
      ctx.save();
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        const ringAlpha = rp.life * 0.18;
        if (ringAlpha <= 0.005) continue;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(217, 255, 63, ${ringAlpha})`
          : `rgba(167, 139, 250, ${ringAlpha * 1.15})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /**
   * Core physics + 3D projection + batched sprite-sheet render step.
   */
  function renderFrame(dt, isStaticSnap = false) {
    if (!cloud || cssW <= 0 || cssH <= 0) return;

    const now = performance.now();
    const isReduced = prefersReducedMotion || isStaticSnap;

    if (!isReduced) {
      elapsedSec += dt;
      introProgress = Math.min(1, introProgress + dt / 0.85);
    } else {
      introProgress = 1;
    }

    const introEase = easeOutCubic(introProgress);

    // Smooth scroll progress damping
    const scrollEase = isReduced ? 1 : 1 - Math.exp(-dt * 7.5);
    smoothScrollProgress += (targetScrollProgress - smoothScrollProgress) * scrollEase;

    // Organic alive breathing wave (~4.4s physiological inhale/exhale cycle)
    const t = elapsedSec;
    const breath = isReduced
      ? 0
      : Math.sin(t * 1.42) * 0.72 + Math.sin(t * 2.84 - 0.75) * 0.20;

    // Subtle autonomous idle gaze sway so Einstein feels alive before pointer interaction
    const idleYaw = isReduced ? 0 : Math.sin(t * 0.42) * 0.032 + Math.sin(t * 0.19 + 1.15) * 0.016;
    const idlePitch = isReduced ? 0 : Math.cos(t * 0.34 + 0.45) * 0.02 + breath * 0.008;

    // Blend between active cursor head-tracking (±12°) and calm autonomous idle awareness
    const pointerRecency = interactive && !isReduced && (now - lastPointerMoveAt < 6500) ? 1 : 0;
    const scrollPitchBias = mode === 'hero' ? -smoothScrollProgress * 0.095 : 0;
    const desiredRotY = isReduced ? 0 : (targetNormX * MAX_YAW_RAD * pointerRecency + idleYaw * (1 - pointerRecency * 0.55));
    const desiredRotX = isReduced ? 0 : (targetNormY * MAX_PITCH_RAD * pointerRecency + idlePitch * (1 - pointerRecency * 0.55) + scrollPitchBias);

    const rotEase = isReduced ? 1 : 1 - Math.exp(-dt * 5.6);
    rotY += (desiredRotY - rotY) * rotEase;
    rotX += (desiredRotX - rotX) * rotEase;

    // Smooth local cursor kinematics
    const ptrFadeEase = isReduced ? 1 : 1 - Math.exp(-dt * 8.5);
    ptrPresence += ((ptrInside && !isReduced ? 1 : 0) - ptrPresence) * ptrFadeEase;

    if (ptrInside && !isReduced) {
      const pEase = 1 - Math.exp(-dt * 24);
      const nextX = smoothPtrX + (ptrLocalX - smoothPtrX) * pEase;
      const nextY = smoothPtrY + (ptrLocalY - smoothPtrY) * pEase;
      const invDt = dt > 1e-4 ? 1 / dt : 60;
      ptrVx = ptrVx * 0.72 + clamp((nextX - smoothPtrX) * invDt, -1600, 1600) * 0.28;
      ptrVy = ptrVy * 0.72 + clamp((nextY - smoothPtrY) * invDt, -1600, 1600) * 0.28;
      prevPtrX = smoothPtrX;
      prevPtrY = smoothPtrY;
      smoothPtrX = nextX;
      smoothPtrY = nextY;
    } else {
      ptrVx *= 0.85;
      ptrVy *= 0.85;
    }

    // Advance traveling luminous ripples
    if (!isReduced && ripples.length > 0) {
      const lifeDecay = Math.exp(-dt * 2.55);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += rp.speed * dt;
        rp.life *= lifeDecay;
        if (rp.radius >= rp.maxRadius || rp.life < 0.025) {
          ripples.splice(i, 1);
        }
      }
    }

    // Clear canvas cleanly (transparent background so Act I kinetic typography shines behind!)
    ctx.clearRect(0, 0, cssW, cssH);

    const { cx, cy, size, scaleX, scaleY } = computePortraitFrame();
    const invScaleX = 1 / Math.max(1, scaleX);
    const invScaleY = 1 / Math.max(1, scaleY);

    // Draw radial head aura, sculptural depth veil, acid-lime shoulder glow & ripple rings
    drawPortraitAura(cx, cy, size, breath, Math.sin(rotY), Math.sin(rotX));

    // Precompute 3D rotation trig & per-frame constants
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const interactRadius = mode === 'mini' ? Math.max(54, size * 0.23) : Math.max(88, size * 0.21);
    const interactRadiusSq = interactRadius * interactRadius;
    const invInteractRadius = 1 / interactRadius;
    const rippleBand = mode === 'mini' ? 24 : 34;
    const invRippleBand = 1 / rippleBand;
    const rippleCount = ripples.length;

    const ptrSpeed = Math.hypot(ptrVx, ptrVy);
    const speedBoost = clamp(ptrSpeed / 780, 0, 1.35);
    const energyDecay = isReduced ? 0 : Math.exp(-dt * 3.15);

    // Subtle hero scroll dispersion near the bottom of Act I
    const scrollDisperse = mode === 'hero' ? smoothstep(0.45, 1.0, smoothScrollProgress) : 0;
    const introExpand = (1 - introEase) * 0.085;
    const globalVisibility = introEase * (1 - scrollDisperse * 0.26);

    // Calibrate luminous sculptural micro-grain sprite diameter relative to portrait size
    const baseDotScale = clamp(size / 540, 0.56, 1.38) * (mode === 'mini' ? 2.10 : 2.18);

    const {
      count,
      baseX,
      baseY,
      baseZ,
      lum,
      edge,
      size: sizeArr,
      phase,
      limeWeight,
      breathMask,
      wispWeight,
      baseBin,
      dispX,
      dispY,
      dispZ,
      velX,
      velY,
      velZ,
      energy
    } = cloud;

    const hasPointerForce = interactive && !isReduced && ptrPresence > 0.02 && smoothPtrX > -500;
    const hasRipples = !isReduced && rippleCount > 0;
    const useSprites = Boolean(spriteSheet);

    for (let i = 0; i < count; i++) {
      const bx = baseX[i];
      const by = baseY[i];
      const bz = baseZ[i];
      const ph = phase[i];
      const bm = breathMask[i];
      const ww = wispWeight[i];

      // 1) Organic breathing + subtle ambient micro-drift shimmer
      let x = bx;
      let y = by;
      let z = bz;

      if (!isReduced) {
        // Chest expansion outward + gentle upward breath lift
        const chestBreath = breath * bm;
        x += bx * chestBreath * 0.015;
        y -= chestBreath * 0.011;
        z += chestBreath * 0.014;

        // Ambient micro-drift shimmer (ultra-fine on facial features, softer wisps on outer hair/shoulders)
        const driftAmp = (0.0014 + ww * 0.0042) * (1 + scrollDisperse * 3.4);
        x += Math.sin(t * 1.65 + ph) * driftAmp;
        y += Math.cos(t * 1.38 + ph * 1.27) * driftAmp;
        z += Math.sin(t * 1.15 + ph * 0.83) * (driftAmp * 0.7);
      }

      // Velvety entrance coalescence & subtle scroll lift
      if (introExpand > 0.0002 || scrollDisperse > 0.001) {
        const radialLift = introExpand + scrollDisperse * (0.045 + ww * 0.08);
        x += bx * radialLift;
        y += by * radialLift - scrollDisperse * ww * 0.04;
      }

      let dx = dispX[i];
      let dy = dispY[i];
      let dz = dispZ[i];
      let vx = velX[i];
      let vy = velY[i];
      let vz = velZ[i];
      let e = energy[i];

      // 2) 3D rotation (head tracking) & perspective projection
      const px0 = x + dx;
      const py0 = y + dy;
      const pz0 = z + dz;

      const x1 = px0 * cosY + pz0 * sinY;
      const z1 = -px0 * sinY + pz0 * cosY;
      const y2 = py0 * cosX + z1 * sinX;
      const z2 = -py0 * sinX + z1 * cosX;

      const persp = PERSPECTIVE_FOCAL / (PERSPECTIVE_FOCAL - z2);
      const sx = cx + x1 * scaleX * persp;
      const sy = cy + y2 * scaleY * persp;

      // 3) Interactive cursor radial repulsion + fluid wake + traveling energy ripples
      if (hasPointerForce) {
        const mdx = sx - smoothPtrX;
        const mdy = sy - smoothPtrY;
        if (mdx > -interactRadius && mdx < interactRadius && mdy > -interactRadius && mdy < interactRadius) {
          const d2 = mdx * mdx + mdy * mdy;
          if (d2 < interactRadiusSq && d2 > 0.001) {
            const dist = Math.sqrt(d2);
            const falloff = 1 - dist * invInteractRadius;
            const f2 = falloff * falloff;
            const invDist = 1 / dist;
            const repulseMag = f2 * (0.95 + speedBoost * 1.25) * ptrPresence * dt * 16.5;

            // Radial outward push + subtle velocity wake swirl
            vx += (mdx * invDist * repulseMag * 38 + ptrVx * f2 * 0.0038 * dt * 60) * invScaleX;
            vy += (mdy * invDist * repulseMag * 38 + ptrVy * f2 * 0.0038 * dt * 60) * invScaleY;
            vz += f2 * (0.28 + speedBoost * 0.34) * dt * 6.5;

            e = Math.min(1, e + f2 * (0.34 + speedBoost * 0.45));
          }
        }
      }

      if (hasRipples) {
        for (let rIdx = 0; rIdx < rippleCount; rIdx++) {
          const rp = ripples[rIdx];
          const rdx = sx - rp.x;
          const rdy = sy - rp.y;
          const maxCheck = rp.radius + rippleBand;
          if (rdx < -maxCheck || rdx > maxCheck || rdy < -maxCheck || rdy > maxCheck) continue;
          const rDist = Math.hypot(rdx, rdy);
          const deltaR = Math.abs(rDist - rp.radius);
          if (deltaR < rippleBand && rDist > 0.001) {
            const wave = (1 - deltaR * invRippleBand) * rp.life;
            const invRDist = 1 / rDist;
            const push = wave * dt * 18;
            vx += rdx * invRDist * push * 18 * invScaleX;
            vy += rdy * invRDist * push * 18 * invScaleY;
            vz += wave * dt * 4.2;
            e = Math.min(1, e + wave * 0.72);
          }
        }
      }

      // 4) Damped harmonic spring-back integration
      if (!isReduced) {
        if (dx !== 0 || dy !== 0 || dz !== 0 || vx !== 0 || vy !== 0 || vz !== 0) {
          vx += (-SPRING_STIFFNESS * dx - SPRING_DAMPING * vx) * dt;
          vy += (-SPRING_STIFFNESS * dy - SPRING_DAMPING * vy) * dt;
          vz += (-SPRING_STIFFNESS * dz - SPRING_DAMPING * vz) * dt;

          dx = clamp(dx + vx * dt, -0.34, 0.34);
          dy = clamp(dy + vy * dt, -0.34, 0.34);
          dz = clamp(dz + vz * dt, -0.26, 0.28);

          if (
            Math.abs(dx) < 0.00012 && Math.abs(dy) < 0.00012 && Math.abs(dz) < 0.00012 &&
            Math.abs(vx) < 0.0008 && Math.abs(vy) < 0.0008 && Math.abs(vz) < 0.0008
          ) {
            dx = 0;
            dy = 0;
            dz = 0;
            vx = 0;
            vy = 0;
            vz = 0;
          }
          dispX[i] = dx;
          dispY[i] = dy;
          dispZ[i] = dz;
          velX[i] = vx;
          velY[i] = vy;
          velZ[i] = vz;
        }

        if (e > 0.004) {
          e *= energyDecay;
          energy[i] = e > 0.004 ? e : 0;
        } else if (e !== 0) {
          e = 0;
          energy[i] = 0;
        }
      }

      // Skip off-screen particles cleanly
      if (sx < -12 || sx > cssW + 12 || sy < -12 || sy > cssH + 12) continue;

      // 5) Dynamic Kin photonic grading (depth lighting + shoulder lime shimmer + ripple energy)
      const pLum = lum[i];
      const pEdge = edge[i];
      const pLime = limeWeight[i];
      const shimmer = isReduced ? 0 : Math.sin(t * 2.3 + ph * 1.4) * 0.075;

      let bin = baseBin[i];

      if (e > 0.12) {
        // Sleek photonic cursor ripple grading: luminous lavender-white wake with delicate acid-lime wavefront sparks
        const sparkGate = ((ph * 7.3) % 1);
        if (e > 0.72 && (sparkGate > 0.52 || pLime > 0.25)) {
          bin = 15; // crisp electric acid-lime wavefront spark
        } else if (e > 0.44) {
          bin = sparkGate > 0.68 ? 14 : 13; // luminous white-lavender core with subtle lime glint
        } else {
          bin = 12; // electric violet-lavender ripple halo
        }
      } else if (pLime > 0.42) {
        // Traveling electric acid-lime rim shimmer strictly along outer lower shoulders
        const limeShimmer = isReduced ? 0.55 : (0.5 + 0.5 * Math.sin(t * 1.85 + bx * 7.5 + ph * 0.5));
        const idx = 8 + Math.round(clamp((pLime - 0.32) * 0.95 + limeShimmer * 0.36 + pLum * 0.22, 0, 1) * 3);
        bin = clamp(idx, 8, 11);
      } else {
        // Sculpted Kin lavender-white 3D relief shading (keeps Einstein's hair, brow, nose & mustache radiant)
        const depthLight = clamp((z2 + 0.24) * 0.58, -0.14, 0.28);
        const litIdx = Math.round(clamp(pLum * 1.06 + depthLight * 0.42 + shimmer * 0.48, 0, 1) * 7);
        bin = clamp(litIdx, 0, 7);
      }

      // Compute crisp particle diameter & luminous opacity
      const d = baseDotScale * sizeArr[i] * persp * (1 + e * 0.38);
      const baseAlpha = clamp(0.42 + pLum * 0.58 + pEdge * 0.24 + pLime * 0.14 + shimmer + e * 0.28, 0.26, 1) * globalVisibility;
      if (baseAlpha < 0.03) continue;

      ctx.globalAlpha = baseAlpha;
      if (useSprites) {
        const halfD = d * 0.5;
        ctx.drawImage(spriteSheet, bin * SPRITE_SIZE, 0, SPRITE_SIZE, SPRITE_SIZE, sx - halfD, sy - halfD, d, d);
      } else {
        const sp = SPRITE_SPECS[bin];
        ctx.fillStyle = `rgb(${sp.r},${sp.g},${sp.b})`;
        ctx.fillRect(sx - d * 0.3, sy - d * 0.3, d * 0.6, d * 0.6);
      }
    }

    // 6) Ambient ionized aura motes drifting off Einstein's hair & shoulders
    if (cloud.motes && cloud.motes.length > 0 && globalVisibility > 0.05) {
      const motes = cloud.motes;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const driftX = isReduced ? 0 : Math.sin(t * m.speed + m.phase) * m.amp;
        const driftY = isReduced ? 0 : Math.cos(t * m.speed * 0.82 + m.phase * 1.3) * m.amp - ((t * 0.006 * m.speed) % 0.05);
        const mx0 = m.bx + driftX;
        const my0 = m.by + driftY;
        const mz0 = m.bz;

        const mx1 = mx0 * cosY + mz0 * sinY;
        const mz1 = -mx0 * sinY + mz0 * cosY;
        const my2 = my0 * cosX + mz1 * sinX;
        const mz2 = -my0 * sinX + mz1 * cosX;

        const mp = PERSPECTIVE_FOCAL / (PERSPECTIVE_FOCAL - mz2);
        const msx = cx + mx1 * scaleX * mp;
        const msy = cy + my2 * scaleY * mp;
        if (msx < -10 || msx > cssW + 10 || msy < -10 || msy > cssH + 10) continue;

        const twinkle = isReduced ? 0.42 : 0.20 + 0.34 * (0.5 + 0.5 * Math.sin(t * (1.4 + m.speed) + m.phase));
        const md = m.size * clamp(size / 540, 0.65, 1.35) * mp;

        ctx.globalAlpha = twinkle * globalVisibility;
        if (useSprites) {
          ctx.drawImage(spriteSheet, m.bin * SPRITE_SIZE, 0, SPRITE_SIZE, SPRITE_SIZE, msx - md * 0.5, msy - md * 0.5, md, md);
        }
      }
    }

    ctx.globalAlpha = 1;
  }

  function tick(now) {
    rafId = 0;
    if (destroyed || paused || prefersReducedMotion) return;

    const dt = lastFrameNow > 0 ? clamp((now - lastFrameNow) / 1000, 0.001, 0.033) : 0.016;
    lastFrameNow = now;

    renderFrame(dt, false);
    scheduleLoop();
  }

  function scheduleLoop() {
    if (destroyed || paused || prefersReducedMotion || rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function cancelLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Bind observers & passive listeners
  resizeCanvas();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvasEl);
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  if (interactive) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });
  }

  if (reducedMotionMql) {
    if (typeof reducedMotionMql.addEventListener === 'function') {
      reducedMotionMql.addEventListener('change', handleReducedMotionChange);
    } else if (typeof reducedMotionMql.addListener === 'function') {
      reducedMotionMql.addListener(handleReducedMotionChange);
    }
  }

  // Load Albert Einstein portrait particles asynchronously
  const samplerOpts = { maxParticles };
  if (Number.isFinite(options.sampleSize) && options.sampleSize > 0) {
    samplerOpts.sampleSize = options.sampleSize;
  }

  Promise.resolve()
    .then(() => samplePortraitParticles(imgSrc, samplerOpts))
    .then((sampled) => {
      if (destroyed) return;
      if (sampled && Number.isFinite(sampled.width) && Number.isFinite(sampled.height) && sampled.height > 0) {
        portraitAspect = sampled.width / sampled.height;
      }
      cloud = compileParticleCloud(sampled && sampled.particles, mode);
      resizeCanvas();

      if (prefersReducedMotion) {
        renderFrame(0, true);
      } else if (!paused) {
        lastFrameNow = performance.now();
        scheduleLoop();
      } else {
        // Render one clean initial frame so paused off-screen canvas is pre-painted
        renderFrame(0, true);
      }
    })
    .catch((err) => {
      if (destroyed) return;
      console.warn('[KinParticleCanvas] Portrait sampling fallback activated:', err);
      cloud = compileParticleCloud(null, mode);
      resizeCanvas();
      if (prefersReducedMotion || paused) {
        renderFrame(0, true);
      } else {
        lastFrameNow = performance.now();
        scheduleLoop();
      }
    });

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelLoop();

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      } else {
        window.removeEventListener('resize', resizeCanvas);
      }

      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerdown', handlePointerDown);
        document.removeEventListener('mouseleave', handlePointerLeave);
        window.removeEventListener('blur', handlePointerLeave);
      }

      if (reducedMotionMql) {
        if (typeof reducedMotionMql.removeEventListener === 'function') {
          reducedMotionMql.removeEventListener('change', handleReducedMotionChange);
        } else if (typeof reducedMotionMql.removeListener === 'function') {
          reducedMotionMql.removeListener(handleReducedMotionChange);
        }
      }

      ripples.length = 0;
      cloud = null;
      try {
        ctx.clearRect(0, 0, cssW || canvasEl.width, cssH || canvasEl.height);
      } catch (_) {
        // Ignore detached canvas clear errors
      }
    },

    setPaused(nextPaused) {
      if (destroyed) return;
      const shouldPause = Boolean(nextPaused);
      if (shouldPause === paused) return;
      paused = shouldPause;

      if (paused) {
        cancelLoop();
      } else if (cloud) {
        if (prefersReducedMotion) {
          renderFrame(0, true);
        } else {
          lastFrameNow = performance.now();
          scheduleLoop();
        }
      }
    },

    setScrollProgress(p) {
      if (destroyed) return;
      const val = Number.isFinite(p) ? clamp(p, -0.25, 1.25) : 0;
      targetScrollProgress = val;
      if (prefersReducedMotion && cloud) {
        smoothScrollProgress = val;
        renderFrame(0, true);
      }
    }
  };
}
