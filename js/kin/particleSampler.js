/**
 * PHYS 103 — Kin-OS Portrait Particle & Macro-Voxel Sampler
 * Zero-dependency ES module that samples Albert Einstein's portrait
 * (`assets/einstein-hero.png`) into:
 *   1. A volumetric 3D particle cloud (`particles`) with anatomy-aware bust
 *      silhouette masking (zero square borders, smooth studio-backdrop
 *      suppression), Sobel contour detection, pseudo-3D sculptural depth (`nz`),
 *      and Kin-OS lavender-white (`#e9e5ff` / `#a78bfa`) + warm acid-lime
 *      shoulder-rim (`#d9ff3f`) color grading.
 *   2. A dense macro-voxel relief grid (`gridCells`) with area-averaged
 *      luminance, peak Sobel edge intensity, rim glow, and architectural
 *      dither glyphs for Act III's macro pixel-block backdrop.
 *   3. Multi-tier in-memory caching (image decode, raster fields, and final
 *      sampled payloads) plus a sculpted synthetic Einstein bust fallback so
 *      the canvas is never blank even under `file://` taint or load errors.
 */

const DEFAULT_IMG_SRC = 'assets/einstein-hero.png';
const IMAGE_LOAD_TIMEOUT_MS = 6000;
const MAX_RESULT_CACHE = 20;
const MAX_FIELD_CACHE = 6;

// Architectural block/dither glyph ramp from empty obsidian to solid relief
const GLYPH_RAMP = [' ', '·', '▪', '▫', '░', '▒', '▓', '█'];

// Normalized 4×4 Bayer ordered-dither matrix in [-0.5, 0.5] for crisp macro relief
const BAYER_4X4 = [
  -0.46875,  0.03125, -0.34375,  0.15625,
   0.28125, -0.21875,  0.40625, -0.09375,
  -0.28125,  0.21875, -0.40625,  0.09375,
   0.46875, -0.03125,  0.34375, -0.15625,
];

// Kin-OS signature palette endpoints (RGB tuples)
const COL_VIOLET_DEEP = [132, 108, 236]; // Deep contour violet
const COL_LAVENDER    = [167, 139, 250]; // #a78bfa soft violet midtone
const COL_LAV_WHITE   = [233, 229, 255]; // #e9e5ff luminous lavender-white
const COL_CORE_WHITE  = [245, 243, 255]; // #f5f3ff crisp highlight core
const COL_ACID_LIME   = [217, 255,  63]; // #d9ff3f warm acid-lime shoulder rim

// Multi-tier in-memory caches
const resultCache = new Map();
const inflightResults = new Map();
const fieldCache = new Map();
const imageCache = new Map();

function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0, edge1, x) {
  const denom = edge1 - edge0;
  if (denom === 0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / denom, 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function rgbToHex(r, g, b) {
  const ri = clamp(Math.round(r), 0, 255);
  const gi = clamp(Math.round(g), 0, 255);
  const bi = clamp(Math.round(b), 0, 255);
  return (
    '#' +
    ((1 << 24) | (ri << 16) | (gi << 8) | bi).toString(16).slice(1)
  );
}

/**
 * Deterministic fast hash in [0, 1) from integer coordinates (zero flicker across mounts).
 */
function hash2D(x, y, salt = 0) {
  let n = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(salt + 1, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

/**
 * Separable O(N) box blur on a Float32Array square grid (size × size).
 */
function boxBlur(src, size, radius) {
  const tmp = new Float32Array(size * size);
  const dst = new Float32Array(size * size);
  const inv = 1 / (2 * radius + 1);

  for (let y = 0; y < size; y++) {
    const rowOff = y * size;
    let acc = 0;
    for (let dx = -radius; dx <= radius; dx++) {
      acc += src[rowOff + (dx < 0 ? 0 : dx >= size ? size - 1 : dx)];
    }
    for (let x = 0; x < size; x++) {
      tmp[rowOff + x] = acc * inv;
      const addX = x + radius + 1;
      const subX = x - radius;
      acc += src[rowOff + (addX >= size ? size - 1 : addX)] - src[rowOff + (subX < 0 ? 0 : subX)];
    }
  }

  for (let x = 0; x < size; x++) {
    let acc = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      acc += tmp[(dy < 0 ? 0 : dy >= size ? size - 1 : dy) * size + x];
    }
    for (let y = 0; y < size; y++) {
      dst[y * size + x] = acc * inv;
      const addY = y + radius + 1;
      const subY = y - radius;
      acc += tmp[(addY >= size ? size - 1 : addY) * size + x] - tmp[(subY < 0 ? 0 : subY) * size + x];
    }
  }

  return dst;
}

/**
 * Compute Kin-OS color tint from sculpted luminance, edge intensity, rim glow, and vertical coordinate.
 * Head stays luminous lavender-white (#f5f3ff / #e9e5ff) & violet (#a78bfa);
 * lower shoulders and outer shoulder crest shift smoothly into warm electric acid-lime (#d9ff3f).
 */
function computeKinTint(lum, edge, rim, v) {
  // Base head palette across luminance ramp
  let r, g, b;
  const tone = clamp(lum * 0.88 + edge * 0.16);
  if (tone < 0.42) {
    const t = tone / 0.42;
    r = lerp(COL_VIOLET_DEEP[0], COL_LAVENDER[0], t);
    g = lerp(COL_VIOLET_DEEP[1], COL_LAVENDER[1], t);
    b = lerp(COL_VIOLET_DEEP[2], COL_LAVENDER[2], t);
  } else if (tone < 0.78) {
    const t = (tone - 0.42) / 0.36;
    r = lerp(COL_LAVENDER[0], COL_LAV_WHITE[0], t);
    g = lerp(COL_LAVENDER[1], COL_LAV_WHITE[1], t);
    b = lerp(COL_LAVENDER[2], COL_LAV_WHITE[2], t);
  } else {
    const t = (tone - 0.78) / 0.22;
    r = lerp(COL_LAV_WHITE[0], COL_CORE_WHITE[0], t);
    g = lerp(COL_LAV_WHITE[1], COL_CORE_WHITE[1], t);
    b = lerp(COL_LAV_WHITE[2], COL_CORE_WHITE[2], t);
  }

  // Acid-lime rim wash concentrated on lower shoulders & shoulder edges (matches f_01 & f_09)
  const shoulderZone = smoothstep(0.58, 0.83, v);
  const lowerFloorBoost = smoothstep(0.76, 0.93, v) * 0.32;
  const lime = clamp(
    shoulderZone * (0.16 + 0.84 * smoothstep(0.14, 0.68, rim)) + shoulderZone * lowerFloorBoost,
    0,
    1
  );

  if (lime > 0.005) {
    r = lerp(r, COL_ACID_LIME[0], lime);
    g = lerp(g, COL_ACID_LIME[1], lime);
    b = lerp(b, COL_ACID_LIME[2], lime);
  }

  const ri = clamp(Math.round(r), 0, 255);
  const gi = clamp(Math.round(g), 0, 255);
  const bi = clamp(Math.round(b), 0, 255);

  return {
    tint: rgbToHex(ri, gi, bi),
    r: ri,
    g: gi,
    b: bi,
    lime: Number(lime.toFixed(3)),
  };
}

/**
 * Determine whether an image URL is cross-origin relative to the current document.
 */
function isCrossOriginUrl(src) {
  if (typeof window === 'undefined' || !window.location) return false;
  try {
    const parsed = new URL(src, window.location.href);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return parsed.origin !== window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Load an HTMLImageElement with deduplicated in-flight promise caching and timeout guard.
 */
function loadImageCached(imgSrc) {
  if (imageCache.has(imgSrc)) {
    return imageCache.get(imgSrc);
  }
  if (typeof Image === 'undefined') {
    return Promise.reject(new Error('Image API unavailable'));
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        imageCache.delete(imgSrc);
        reject(new Error(`Image load timed out: ${imgSrc}`));
      }
    }, IMAGE_LOAD_TIMEOUT_MS);

    img.decoding = 'async';
    if (isCrossOriginUrl(imgSrc)) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        imageCache.delete(imgSrc);
        reject(new Error(`Image decoded with zero dimensions: ${imgSrc}`));
      }
    };

    img.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      imageCache.delete(imgSrc);
      reject(new Error(`Failed to load image: ${imgSrc}`));
    };

    img.src = imgSrc;
  });

  imageCache.set(imgSrc, promise);
  return promise;
}

/**
 * Extract raw luminance + alpha Float32Arrays from an HTMLImageElement onto an offscreen canvas.
 * Wrapped strictly in try/catch to guard against file:// or CORS canvas taint SecurityError.
 */
function rasterizeImageToLuminance(img, sampleSize) {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  try {
    // Center-crop ('cover') into square sample canvas so aspect ratio never stretches
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    const cropSize = Math.min(nw, nh);
    const sx = (nw - cropSize) * 0.5;
    const sy = (nh - cropSize) * 0.5;

    ctx.clearRect(0, 0, sampleSize, sampleSize);
    ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, sampleSize, sampleSize);

    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
    const total = sampleSize * sampleSize;
    const rawLum = new Float32Array(total);
    const rawAlpha = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const p = i << 2;
      const a = data[p + 3] / 255;
      rawAlpha[i] = a;
      rawLum[i] = ((0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255) * a;
    }

    return { rawLum, rawAlpha };
  } catch {
    // Canvas tainted (e.g., direct file:// open without local server) -> fall back cleanly
    return null;
  }
}

/**
 * Synthesize a recognizable procedural Albert Einstein bust luminance field
 * (wild curled hair halo, brow ridge, eye hollows, nose bridge, iconic mustache,
 * neck, and arched sloping shoulders) so canvases stay vividly alive if image loading fails.
 */
function synthesizeEinsteinLuminance(size) {
  const total = size * size;
  const rawLum = new Float32Array(total);
  const rawAlpha = new Float32Array(total);
  const inv = 1 / Math.max(1, size - 1);

  for (let y = 0; y < size; y++) {
    const v = y * inv;
    for (let x = 0; x < size; x++) {
      const u = x * inv;
      const idx = y * size + x;

      // Cranium & sculpted face oval
      const dCran = Math.hypot((u - 0.50) / 0.21, (v - 0.42) / 0.25);
      const cran = 1 - smoothstep(0.68, 1.04, dCran);

      // Wild curled Einstein hair crown & side tufts
      const ang = Math.atan2(v - 0.34, u - 0.50);
      const curl =
        0.036 * Math.sin(ang * 9 + 0.6) +
        0.022 * Math.cos(ang * 15 - 0.4) +
        0.014 * Math.sin((u * 38) + (v * 24));
      const dHair = Math.hypot((u - 0.50) / (0.33 + curl), (v - 0.31) / (0.24 + curl));
      const hairWave = 0.84 + 0.16 * Math.sin((u * 62 + v * 28) * 1.15);
      const hair = (1 - smoothstep(0.62, 1.02, dHair)) * (1 - smoothstep(0.45, 0.58, v)) * hairWave;

      // Neck & sloping shoulders
      const dNeck = Math.hypot((u - 0.50) / 0.115, (v - 0.68) / 0.12);
      const neck = 1 - smoothstep(0.62, 1.05, dNeck);
      const shHalfW = 0.19 + 0.30 * smoothstep(0.62, 0.92, v);
      const dSh = Math.hypot((u - 0.50) / shHalfW, (v - 0.90) / 0.25);
      const tweed = 0.88 + 0.12 * Math.sin(u * 95) * Math.cos(v * 95);
      const shoulders = (1 - smoothstep(0.60, 1.01, dSh)) * smoothstep(0.58, 0.74, v) * tweed;

      // Expressive facial topography (dark eye hollows, bright brow, nose bridge, mustache)
      const eyeL = Math.exp(-(((u - 0.435) / 0.042) ** 2 + ((v - 0.42) / 0.027) ** 2));
      const eyeR = Math.exp(-(((u - 0.565) / 0.042) ** 2 + ((v - 0.42) / 0.027) ** 2));
      const brow = Math.exp(-(((u - 0.50) / 0.135) ** 2 + ((v - 0.368) / 0.021) ** 2));
      const forehead = Math.exp(-(((u - 0.50) / 0.125) ** 2 + ((v - 0.295) / 0.055) ** 2));
      const nose = Math.exp(-(((u - 0.505) / 0.030) ** 2 + ((v - 0.48) / 0.072) ** 2));
      const cheekL = Math.exp(-(((u - 0.415) / 0.055) ** 2 + ((v - 0.50) / 0.050) ** 2));
      const cheekR = Math.exp(-(((u - 0.585) / 0.055) ** 2 + ((v - 0.50) / 0.050) ** 2));
      const stache =
        Math.exp(-(((u - 0.50) / 0.105) ** 2 + ((v - 0.565) / 0.034) ** 2)) *
        (0.85 + 0.15 * Math.sin(u * 130));
      const collarL = Math.exp(-(((u - 0.41) / 0.065) ** 2 + ((v - 0.76) / 0.055) ** 2));
      const collarR = Math.exp(-(((u - 0.59) / 0.065) ** 2 + ((v - 0.76) / 0.055) ** 2));

      const base = Math.max(cran * 0.64, hair * 0.90, neck * 0.44, shoulders * 0.52);
      const sculpted = clamp(
        base +
          forehead * 0.16 +
          brow * 0.14 +
          nose * 0.26 +
          (cheekL + cheekR) * 0.10 +
          stache * 0.34 +
          (collarL + collarR) * 0.15 -
          (eyeL + eyeR) * 0.54
      );

      rawLum[idx] = sculpted;
      rawAlpha[idx] = base > 0.02 ? 1 : 0;
    }
  }

  return { rawLum, rawAlpha };
}

/**
 * Compute full portrait raster fields (masked luminance, Sobel edges, silhouette mask,
 * rim glow intensity, pseudo-3D sculptural depth `nz`, and particle importance weights).
 */
function buildPortraitFields(rawLum, rawAlpha, size, useBustMask, isFallback) {
  const total = size * size;
  const edge = new Float32Array(total);
  const mask = new Float32Array(total);
  const effLum = new Float32Array(total);
  const rim = new Float32Array(total);
  const depthZ = new Float32Array(total);
  const weight = new Float32Array(total);

  // 1. 3×3 Sobel gradient magnitude for crisp eyes, wrinkles, mustache, hair & tweed seams
  for (let y = 1; y < size - 1; y++) {
    const rowPrev = (y - 1) * size;
    const rowCurr = y * size;
    const rowNext = (y + 1) * size;
    for (let x = 1; x < size - 1; x++) {
      const tl = rawLum[rowPrev + x - 1];
      const t  = rawLum[rowPrev + x];
      const tr = rawLum[rowPrev + x + 1];
      const l  = rawLum[rowCurr + x - 1];
      const r  = rawLum[rowCurr + x + 1];
      const bl = rawLum[rowNext + x - 1];
      const b  = rawLum[rowNext + x];
      const br = rawLum[rowNext + x + 1];

      const gx = -tl + tr - 2 * l + 2 * r - bl + br;
      const gy = -tl - 2 * t - tr + bl + 2 * b + br;
      edge[rowCurr + x] = clamp(Math.hypot(gx, gy) * 1.15);
    }
  }

  // 2. Local texture density (double box-blur of Sobel energy) separates smooth studio backdrop
  //    from textured wild hair, skin detail, and wool tweed coat on real studio portraits.
  const blurRad1 = Math.max(2, Math.round(size * 0.031));
  const blurRad2 = Math.max(2, Math.round(size * 0.025));
  const texDensity = isFallback ? null : boxBlur(boxBlur(edge, size, blurRad1), size, blurRad2);

  // Smooth luminance field for stable volumetric 3D relief depth
  const lumSmooth = boxBlur(rawLum, size, Math.max(1, Math.round(size * 0.018)));

  const inv = 1 / Math.max(1, size - 1);

  for (let y = 0; y < size; y++) {
    const v = y * inv;
    const rowOff = y * size;
    for (let x = 0; x < size; x++) {
      const u = x * inv;
      const idx = rowOff + x;
      const l = rawLum[idx];
      const e = edge[idx];
      const a = rawAlpha[idx];

      // Anatomical bust silhouette (head + wild hair + neck bridge + sloping shoulders)
      const dHead = Math.hypot((u - 0.50) / 0.35, (v - 0.36) / 0.32);
      const headMask = 1 - smoothstep(0.66, 1.06, dHead);

      const dNeck = Math.hypot((u - 0.50) / 0.17, (v - 0.67) / 0.14);
      const neckMask = 1 - smoothstep(0.60, 1.05, dNeck);

      const shHalfW = 0.23 + 0.27 * smoothstep(0.58, 0.90, v);
      const dShoulder = Math.hypot((u - 0.48) / shHalfW, (v - 0.90) / 0.27);
      const shoulderMask = (1 - smoothstep(0.62, 1.02, dShoulder)) * smoothstep(0.54, 0.70, v);

      // Soft union of head, neck, and shoulders
      const bust = 1 - (1 - headMask) * (1 - neckMask) * (1 - shoulderMask);

      // Anti-square outer edge feather (guarantees ZERO square borders or photo edge seams)
      const featherX = smoothstep(0.025, 0.105, u) * smoothstep(0.045, 0.13, 1 - u);
      const featherY = smoothstep(0.02, 0.085, v) * smoothstep(0.015, 0.125, 1 - v);
      const vignette = (useBustMask ? bust : 1) * featherX * featherY * a;

      // Subject presence mask: keeps core face, bright hair, neck, shoulders, and textured contours
      // while suppressing flat low-frequency studio background gradients cleanly
      let subjectMask = vignette;
      if (useBustMask && !isFallback && texDensity) {
        const dFaceCore = Math.hypot((u - 0.52) / 0.21, (v - 0.42) / 0.26);
        const faceCore = 1 - smoothstep(0.65, 1.12, dFaceCore);

        const dHairCore = Math.hypot((u - 0.47) / 0.30, (v - 0.25) / 0.20);
        const hairCore = (1 - smoothstep(0.60, 1.06, dHairCore)) * smoothstep(0.32, 0.62, l);

        const dShCore = Math.hypot(
          (u - 0.48) / (0.20 + 0.26 * smoothstep(0.62, 0.90, v)),
          (v - 0.89) / 0.23
        );
        const shCore = (1 - smoothstep(0.66, 1.04, dShCore)) * smoothstep(0.58, 0.72, v);

        const texGate = smoothstep(0.035, 0.115, texDensity[idx]);
        subjectMask = Math.max(faceCore, hairCore, neckMask * 0.86, shCore, texGate * 0.95) * vignette;
      }

      mask[idx] = subjectMask;

      // Sculpted contrast luminance: keeps head luminous & crisp while grounding shoulder wool coat
      const shZone = smoothstep(0.60, 0.78, v);
      const headZone = 1 - shZone;
      const lLifted = clamp(l + shZone * (0.08 + 0.14 * e));
      const sculpted = clamp(Math.pow(lLifted, 0.85) * 0.88 + e * 0.32) * subjectMask;
      effLum[idx] = sculpted;

      // Rim glow intensity: iconic acid-lime glow on lower shoulder slopes + subtle lavender hair aura
      const shEdgeRatio = Math.abs(u - 0.48) / Math.max(0.16, shHalfW);
      const shCrest = smoothstep(0.60, 0.78, v) * (1 - smoothstep(0.90, 0.99, v));
      const shRim =
        shCrest *
        (0.24 + 0.76 * smoothstep(0.26, 0.88, shEdgeRatio)) *
        smoothstep(0.40, 0.95, dShoulder + 0.22);
      const headRim = smoothstep(0.64, 0.98, dHead) * headMask * (0.30 + 0.45 * l);
      const rVal = clamp((shRim * 1.18 + headRim * 0.42) * subjectMask);
      rim[idx] = rVal;

      // Pseudo-3D volumetric depth nz in [-0.5, 0.5]:
      // nose bridge / forehead / center cheeks push forward (+nz), hair edges & outer shoulders recede (-nz)
      const dNose = Math.hypot((u - 0.54) / 0.11, (v - 0.48) / 0.14);
      const noseProtrusion = Math.max(0, 1 - dNose) * 0.24;
      const headDome = Math.max(0, 1 - dHead * 0.92) * 0.42;
      const torsoArch = Math.max(0, 1 - shEdgeRatio * 0.85) * shZone * 0.24;
      const rawZ = headDome + torsoArch + noseProtrusion + lumSmooth[idx] * 0.30 + e * 0.10 - 0.46;
      depthZ[idx] = clamp(rawZ * 1.12, -0.5, 0.5);

      // Stratified importance weight for particle point cloud allocation
      if (subjectMask > 0.04 && (sculpted > 0.065 || e * subjectMask > 0.105)) {
        const zoneGain = 1.15 * headZone + 0.86 * shZone;
        weight[idx] =
          (Math.pow(sculpted, 0.88) + e * subjectMask * 0.78 + rVal * 0.22) * zoneGain;
      }
    }
  }

  return { size, effLum, edge, mask, rim, depthZ, weight, isFallback };
}

/**
 * Sample ~maxParticles particles from computed portrait fields using 2D Golden-Ratio
 * R2 quasi-random threshold sampling (isotropic blue-noise distribution, zero striping).
 */
function sampleParticlesFromFields(fields, maxParticles, threshold) {
  const { size, effLum, edge, mask, rim, depthZ, weight } = fields;
  const totalPixels = size * size;

  let totalWeight = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (effLum[i] >= threshold || edge[i] * mask[i] >= threshold * 1.4) {
      totalWeight += weight[i];
    }
  }

  if (totalWeight <= 0) return [];

  const invSize = 1 / Math.max(1, size - 1);
  const jitterAmp = 0.44 / size;

  const collectWithScale = (scale) => {
    const out = [];
    for (let y = 0; y < size; y++) {
      const vBase = y * invSize;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const idx = rowOff + x;
        const wVal = weight[idx];
        if (wVal <= 0) continue;

        const lumVal = effLum[idx];
        const edgeVal = edge[idx] * mask[idx];
        if (lumVal < threshold && edgeVal < threshold * 1.4) continue;

        const expected = wVal * scale;
        const whole = Math.floor(expected);
        const frac = expected - whole;

        // 2D R2 low-discrepancy threshold eliminates horizontal/vertical banding
        const r2 = (0.5 + x * 0.7548776662466927 + y * 0.5698402909980532) % 1;
        let emitCount = whole + (frac > r2 ? 1 : 0);
        if (emitCount > 2) emitCount = 2;
        if (emitCount <= 0) continue;

        const uBase = x * invSize;
        const rimVal = rim[idx];
        const nzBase = depthZ[idx];
        const colorInfo = computeKinTint(lumVal, edgeVal, rimVal, vBase);

        for (let k = 0; k < emitCount; k++) {
          const jx = (hash2D(x, y, k * 3 + 1) - 0.5) * 2 * jitterAmp;
          const jy = (hash2D(x, y, k * 3 + 2) - 0.5) * 2 * jitterAmp;
          const nx = clamp(uBase - 0.5 + jx, -0.5, 0.5);
          const ny = clamp(vBase - 0.5 + jy, -0.5, 0.5);
          const nz = clamp(nzBase + (k > 0 ? (hash2D(x, y, 17) - 0.5) * 0.04 : 0), -0.5, 0.5);

          const phase = hash2D(x, y, k * 7 + 11) * Math.PI * 2;
          const sizeBase = 0.78 + lumVal * 0.95 + edgeVal * 0.42 + rimVal * 0.38;
          const sizeVal = clamp(sizeBase * (k > 0 ? 0.86 : 1.0), 0.65, 2.45);

          out.push({
            nx,
            ny,
            nz,
            lum: lumVal,
            edge: edgeVal,
            rim: rimVal,
            size: sizeVal,
            phase,
            tint: colorInfo.tint,
            r: colorInfo.r,
            g: colorInfo.g,
            b: colorInfo.b,
            lime: colorInfo.lime,
          });
        }
      }
    }
    return out;
  };

  let scale = maxParticles / totalWeight;
  let particles = collectWithScale(scale);

  // Single calibration pass if count deviates by >3% from target maxParticles
  if (particles.length > 0 && Math.abs(particles.length - maxParticles) > maxParticles * 0.03) {
    scale *= maxParticles / particles.length;
    particles = collectWithScale(scale);
  }

  // Deterministic trim if slightly above hard maxParticles cap
  if (particles.length > maxParticles) {
    const stride = particles.length / maxParticles;
    const trimmed = new Array(maxParticles);
    for (let i = 0; i < maxParticles; i++) {
      trimmed[i] = particles[Math.min(particles.length - 1, Math.floor(i * stride))];
    }
    particles = trimmed;
  }

  // Painter's back-to-front depth order (receding edges behind, bright nose/forehead in front)
  particles.sort((a, b) => a.nz - b.nz);

  return particles;
}

/**
 * Downsample computed portrait fields into a dense row-major macro-voxel grid
 * (`gridCols × gridRows`) for Act III's architectural pixel-block relief.
 * Uses area-averaged luminance + peak-preserving Sobel contours + Bayer 4×4 dither glyphing.
 */
function buildMacroGridCells(fields, gridCols, gridRows) {
  const { size, effLum, edge, mask, rim } = fields;
  const cells = new Array(gridCols * gridRows);
  const rampMax = GLYPH_RAMP.length - 1;

  for (let row = 0; row < gridRows; row++) {
    const y0 = Math.floor((row * size) / gridRows);
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) * size) / gridRows));

    for (let col = 0; col < gridCols; col++) {
      const x0 = Math.floor((col * size) / gridCols);
      const x1 = Math.max(x0 + 1, Math.floor(((col + 1) * size) / gridCols));

      let sumLum = 0;
      let sumRim = 0;
      let sumMask = 0;
      let sumEdge = 0;
      let maxEdge = 0;
      let count = 0;

      for (let sy = y0; sy < y1; sy++) {
        const rowOff = sy * size;
        for (let sx = x0; sx < x1; sx++) {
          const idx = rowOff + sx;
          const m = mask[idx];
          const e = edge[idx] * m;
          sumLum += effLum[idx];
          sumRim += rim[idx];
          sumMask += m;
          sumEdge += e;
          if (e > maxEdge) maxEdge = e;
          count++;
        }
      }

      const invCount = count > 0 ? 1 / count : 0;
      const avgMask = sumMask * invCount;
      const cellLum = avgMask < 0.03 ? 0 : clamp(sumLum * invCount);
      const cellEdge = avgMask < 0.03 ? 0 : clamp(sumEdge * invCount * 0.55 + maxEdge * 0.45);
      const cellRim = avgMask < 0.03 ? 0 : clamp(sumRim * invCount);

      // Architectural matrix density with subtle 4×4 Bayer ordered-dither texture
      const dither = BAYER_4X4[((row & 3) << 2) | (col & 3)] * 0.14;
      const reliefEnergy = clamp(cellLum * 0.84 + cellEdge * 0.34);

      let glyph = ' ';
      if (reliefEnergy >= 0.055) {
        const idxGlyph = clamp(
          Math.round((reliefEnergy + dither) * rampMax),
          1,
          rampMax
        );
        glyph = GLYPH_RAMP[idxGlyph];
      }

      cells[row * gridCols + col] = {
        col,
        row,
        lum: cellLum,
        edge: cellEdge,
        rim: cellRim,
        glyph,
      };
    }
  }

  return cells;
}

/**
 * Bounded LRU-style Map setter to prevent unbounded memory growth.
 */
function setBoundedCache(map, key, value, maxEntries) {
  if (map.has(key)) {
    map.delete(key);
  } else if (map.size >= maxEntries) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) map.delete(oldestKey);
  }
  map.set(key, value);
}

/**
 * Clear in-memory portrait sampling caches (useful for testing or forced reload).
 */
export function clearPortraitCache() {
  resultCache.clear();
  inflightResults.clear();
  fieldCache.clear();
  imageCache.clear();
}

/**
 * Sample a portrait image into a 3D particle point cloud and macro-voxel relief grid.
 *
 * @param {string} [imgSrc='assets/einstein-hero.png'] - Source portrait image path or URL
 * @param {Object} [opts={}] - Sampling options
 * @param {number} [opts.sampleSize] - Offscreen sampling canvas size (default 160 desktop / 110 mobile)
 * @param {number} [opts.maxParticles] - Target particle count (~3500–7500; default 6200 desktop / 3500 mobile)
 * @param {number} [opts.gridCols=72] - Macro relief grid columns for Act III
 * @param {number} [opts.gridRows=72] - Macro relief grid rows for Act III
 * @param {number} [opts.threshold=0.065] - Minimum effective luminance threshold
 * @param {boolean} [opts.bustMask=true] - Apply clean head+shoulders bust vignette & backdrop suppression
 * @returns {Promise<{
 *   particles: Array<{nx:number, ny:number, nz:number, lum:number, edge:number, rim:number, size:number, phase:number, tint:string, r:number, g:number, b:number, lime:number}>,
 *   width: number,
 *   height: number,
 *   gridCells: Array<{col:number, row:number, lum:number, edge:number, rim:number, glyph:string}>,
 *   gridCols: number,
 *   gridRows: number,
 *   isFallback: boolean
 * }>}
 */
export async function samplePortraitParticles(imgSrc = DEFAULT_IMG_SRC, opts = {}) {
  const safeSrc = typeof imgSrc === 'string' && imgSrc.trim() ? imgSrc.trim() : DEFAULT_IMG_SRC;
  const safeOpts = opts && typeof opts === 'object' ? opts : {};

  const isMobile =
    typeof window !== 'undefined' && typeof window.innerWidth === 'number'
      ? window.innerWidth <= 768
      : false;

  const sampleSize = clamp(
    Math.round(Number(safeOpts.sampleSize) || (isMobile ? 110 : 160)),
    48,
    320
  );
  const maxParticles = clamp(
    Math.round(Number(safeOpts.maxParticles) || (isMobile ? 3500 : 6200)),
    250,
    12000
  );
  const gridCols = clamp(Math.round(Number(safeOpts.gridCols) || 72), 16, 160);
  const gridRows = clamp(Math.round(Number(safeOpts.gridRows) || 72), 16, 160);
  const threshold = clamp(
    Number.isFinite(Number(safeOpts.threshold)) ? Number(safeOpts.threshold) : 0.065,
    0.01,
    0.5
  );
  const useBustMask = safeOpts.bustMask !== false;

  const resultKey = `${safeSrc}|${maxParticles}|${sampleSize}|${gridCols}x${gridRows}|${useBustMask ? 1 : 0}|${threshold.toFixed(3)}`;
  if (resultCache.has(resultKey)) {
    return resultCache.get(resultKey);
  }
  if (inflightResults.has(resultKey)) {
    return inflightResults.get(resultKey);
  }

  const job = (async () => {
    const fieldKey = `${safeSrc}|${sampleSize}|${useBustMask ? 1 : 0}`;
    let fields = fieldCache.get(fieldKey);

    if (!fields) {
      let raster = null;
      let isFallback = false;

      try {
        const img = await loadImageCached(safeSrc);
        raster = rasterizeImageToLuminance(img, sampleSize);
      } catch {
        raster = null;
      }

      if (!raster) {
        raster = synthesizeEinsteinLuminance(sampleSize);
        isFallback = true;
      }

      fields = buildPortraitFields(
        raster.rawLum,
        raster.rawAlpha,
        sampleSize,
        useBustMask,
        isFallback
      );
      setBoundedCache(fieldCache, fieldKey, fields, MAX_FIELD_CACHE);
    }

    const particles = sampleParticlesFromFields(fields, maxParticles, threshold);
    const gridCells = buildMacroGridCells(fields, gridCols, gridRows);

    const result = {
      particles,
      width: sampleSize,
      height: sampleSize,
      gridCells,
      gridCols,
      gridRows,
      isFallback: fields.isFallback,
    };

    setBoundedCache(resultCache, resultKey, result, MAX_RESULT_CACHE);
    return result;
  })();

  inflightResults.set(resultKey, job);

  try {
    return await job;
  } finally {
    inflightResults.delete(resultKey);
  }
}

export default samplePortraitParticles;
