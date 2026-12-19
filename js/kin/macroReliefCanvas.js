/**
 * macroReliefCanvas.js — Act III Macro Architectural Pixel-Block Relief of Albert Einstein
 * Kin-OS Living Redesign (PHYS 103)
 *
 * Imports `{ samplePortraitParticles }` from `./particleSampler.js` and renders
 * a crisp HiDPI architectural dithered-matrix relief on obsidian `#07070b` with:
 * - Contour-aligned sub-tile micro-blocks & Bayer-modulated architectural striations
 * - Smooth scroll-driven horizontal pan (Beat 1 left -> Beat 1.5 center dissolution -> Beat 2 right)
 * - Ambient z-wave relief breathing, memory-scan crest, and damped pointer shockwave physics
 * - Scroll-adaptive obsidian vignettes preserving ultra-high UI legibility
 * - Automatic IntersectionObserver + visibilitychange pausing and leak-free cleanup
 */

import { samplePortraitParticles } from './particleSampler.js';

const BG_OBSIDIAN = '#07070b';
const BG_RGB = '7, 7, 11';

// 4x4 Ordered Bayer matrix normalized to [0..1) for crisp architectural dithering
const BAYER_4X4 = [
  0 / 16,  8 / 16,  2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16,  6 / 16,
  3 / 16, 11 / 16,  1 / 16,  9 / 16,
  15 / 16, 7 / 16, 13 / 16,  5 / 16,
];

// Pre-allocated zero-GC color LUTs (computed once at module load)
const RELIEF_LUT_SIZE = 64;
const LIME_LUT_SIZE = 24;
const RELIEF_LUT = buildReliefLut(RELIEF_LUT_SIZE);
const DISSOLVE_LUT = buildDissolveLut(RELIEF_LUT_SIZE);
const LIME_LUT = buildLimeLut(LIME_LUT_SIZE);

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function rgbStr(r, g, b) {
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

function sampleStops(stops, t) {
  const u = clamp(t, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (u <= b[0]) {
      const f = (u - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return rgbStr(lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3], b[3], f));
    }
  }
  const last = stops[stops.length - 1];
  return rgbStr(last[1], last[2], last[3]);
}

function buildReliefLut(size) {
  // Sophisticated Kin-OS obsidian dusk -> cool architectural slate-lavender -> crisp platinum alabaster
  // Matches the sculptural monochrome silver-lavender marble look of f_04.jpg, f_06.jpg, f_07.jpg
  const stops = [
    [0.00,  22,  20,  36],
    [0.18,  52,  48,  82],
    [0.38, 102,  96, 152],
    [0.58, 162, 156, 212],
    [0.78, 218, 214, 246],
    [1.00, 249, 248, 255],
  ];
  const lut = new Array(size);
  for (let i = 0; i < size; i++) {
    lut[i] = sampleStops(stops, i / (size - 1));
  }
  return lut;
}

function buildDissolveLut(size) {
  // Shimmering silver-lavender & deeper indigo-violet static for Beat 1.5 center dissolution (f_05.jpg)
  const stops = [
    [0.00,  20,  18,  38],
    [0.22,  64,  56, 114],
    [0.48, 128, 116, 198],
    [0.74, 198, 192, 242],
    [1.00, 248, 247, 255],
  ];
  const lut = new Array(size);
  for (let i = 0; i < size; i++) {
    lut[i] = sampleStops(stops, i / (size - 1));
  }
  return lut;
}

function buildLimeLut(size) {
  // Subtle Kin-OS acid-lime (#d9ff3f) shimmer for shockwave crests & rare dissolution sparks
  const stops = [
    [0.00,  86, 106,  34],
    [0.45, 172, 212,  52],
    [0.80, 217, 255,  63],
    [1.00, 240, 255, 150],
  ];
  const lut = new Array(size);
  for (let i = 0; i < size; i++) {
    lut[i] = sampleStops(stops, i / (size - 1));
  }
  return lut;
}

function hash2D(col, row, seed) {
  const n = Math.sin(col * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

const GLYPH_DENSITY_MAP = {
  ' ': 0.0,
  '·': 0.14,
  '▪': 0.28,
  '▫': 0.42,
  '░': 0.56,
  '▒': 0.70,
  '▓': 0.85,
  '█': 1.0,
};

function glyphToBias(glyph) {
  if (typeof glyph === 'number' && Number.isFinite(glyph)) {
    return clamp((glyph % 5) / 4, 0, 1);
  }
  if (typeof glyph === 'string' && glyph.length > 0) {
    if (Object.prototype.hasOwnProperty.call(GLYPH_DENSITY_MAP, glyph)) {
      return GLYPH_DENSITY_MAP[glyph];
    }
    return (glyph.charCodeAt(0) % 7) / 6;
  }
  return 0.5;
}

function parseFocusSideToProgress(side) {
  if (typeof side === 'number' && Number.isFinite(side)) {
    return clamp(side, 0, 1);
  }
  const key = String(side || '').toLowerCase().trim();
  if (key === 'right' || key === 'beat2' || key === 'end') return 0.88;
  if (key === 'center' || key === 'middle' || key === 'dissolve') return 0.45;
  return 0.0;
}

/**
 * Fallback procedural sculpted Einstein bust grid (used only if sampler data is unexpectedly empty).
 */
function buildFallbackBustGrid(cols, rows) {
  const cells = [];
  for (let row = 0; row < rows; row++) {
    const ny = (row + 0.5) / rows - 0.5;
    for (let col = 0; col < cols; col++) {
      const nx = (col + 0.5) / cols - 0.5;
      // Head oval
      const headD = Math.hypot(nx / 0.23, (ny + 0.06) / 0.30);
      // Iconic wild Einstein hair halo
      const hairAngle = Math.atan2(ny + 0.14, nx);
      const hairWave = 0.045 * Math.sin(hairAngle * 9.0) + 0.025 * Math.cos(hairAngle * 15.0);
      const hairD = Math.hypot(nx / (0.37 + hairWave), (ny + 0.16) / (0.31 + hairWave));
      // Shoulders bust
      const shoulderD = Math.hypot(nx / 0.44, (ny - 0.42) / 0.28);

      let lum = 0;
      let edge = 0;
      let rim = 0;

      if (hairD < 1.0 && ny < 0.08) {
        const hVal = clamp(1.0 - hairD, 0, 1);
        const strand = 0.5 + 0.5 * Math.sin(nx * 46 + Math.sin(ny * 18) * 2.2);
        lum = Math.max(lum, (0.42 + 0.52 * strand) * Math.pow(hVal, 0.55));
        edge = Math.max(edge, strand * 0.45);
      }

      if (headD < 1.0) {
        let face = 0.78 * Math.pow(clamp(1 - headD * headD, 0, 1), 0.45);
        // Sculpted brow & eye sockets
        const leftEye = Math.hypot((nx + 0.08) / 0.055, (ny + 0.08) / 0.036);
        const rightEye = Math.hypot((nx - 0.07) / 0.055, (ny + 0.08) / 0.036);
        if (leftEye < 1) face *= 0.28 + 0.72 * leftEye;
        if (rightEye < 1) face *= 0.28 + 0.72 * rightEye;
        // Nose bridge highlight
        const nose = Math.hypot(nx / 0.038, (ny + 0.01) / 0.09);
        if (nose < 1) face = Math.min(1, face + (1 - nose) * 0.28);
        // Iconic silver mustache
        const stache = Math.hypot(nx / 0.115, (ny - 0.095) / 0.042);
        if (stache < 1) {
          face = Math.max(face, 0.72 + 0.24 * Math.sin(nx * 90) * (1 - stache));
          edge = Math.max(edge, 0.65 * (1 - stache));
        }
        lum = Math.max(lum, face);
        if (headD > 0.78) rim = Math.max(rim, (headD - 0.78) / 0.22);
      }

      if (shoulderD < 1.0 && ny > 0.16) {
        const sVal = clamp(1 - shoulderD, 0, 1);
        const tweed = 0.5 + 0.5 * Math.sin((col + row) * 1.9);
        lum = Math.max(lum, (0.25 + 0.28 * tweed) * sVal);
        rim = Math.max(rim, sVal > 0.08 && sVal < 0.35 ? 0.8 : 0);
      }

      // Clean radial fade
      const edgeFade = smoothstep(0.50, 0.38, Math.max(Math.abs(nx), Math.abs(ny)));
      lum *= edgeFade;

      if (lum > 0.05) {
        cells.push({
          col,
          row,
          lum: clamp(lum, 0, 1),
          edge: clamp(edge, 0, 1),
          rim: clamp(rim, 0, 1),
          glyph: Math.floor(lum * 4),
        });
      }
    }
  }
  return { gridCells: cells, gridCols: cols, gridRows: rows };
}

/**
 * Rasterize `particles` into a grid if `gridCells` was omitted by a custom sampler.
 */
function rasterizeParticlesToGrid(particles, cols, rows) {
  const accum = new Float32Array(cols * rows);
  const counts = new Uint16Array(cols * rows);
  const edgeMax = new Float32Array(cols * rows);
  const rimMax = new Float32Array(cols * rows);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const col = clamp(Math.floor((p.nx + 0.5) * cols), 0, cols - 1);
    const row = clamp(Math.floor((p.ny + 0.5) * rows), 0, rows - 1);
    const idx = row * cols + col;
    accum[idx] += clamp(p.lum ?? 0.5, 0, 1);
    counts[idx] += 1;
    if ((p.edge || 0) > edgeMax[idx]) edgeMax[idx] = p.edge;
    if ((p.rim || 0) > rimMax[idx]) rimMax[idx] = p.rim;
  }

  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      if (counts[idx] === 0) continue;
      const lum = clamp(accum[idx] / counts[idx], 0, 1);
      cells.push({
        col,
        row,
        lum,
        edge: edgeMax[idx],
        rim: rimMax[idx],
        glyph: Math.floor(lum * 4),
      });
    }
  }
  return { gridCells: cells, gridCols: cols, gridRows: rows };
}

/**
 * Precomputes compact typed arrays with local Sobel contour orientation and
 * 2x2 sub-quadrant bilinear neighbor luminances for museum-grade architectural rendering.
 */
function compileReliefMatrix(rawCells, cols, rows) {
  const total = cols * rows;
  const lumGrid = new Float32Array(total);
  const cellMap = new Array(total);

  for (let i = 0; i < rawCells.length; i++) {
    const c = rawCells[i];
    if (!c) continue;
    const col = Math.round(c.col);
    const row = Math.round(c.row);
    if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
    const idx = row * cols + col;
    const lum = clamp(Number(c.lum) || 0, 0, 1);
    lumGrid[idx] = lum;
    cellMap[idx] = c;
  }

  // Filter active cells and compute sculptural contrast + contour orientation
  const activeIndices = [];
  for (let idx = 0; idx < total; idx++) {
    const c = cellMap[idx];
    if (!c) continue;
    const lum = lumGrid[idx];
    const edge = clamp(Number(c.edge) || 0, 0, 1);
    if (lum > 0.045 || edge > 0.14) {
      activeIndices.push(idx);
    }
  }

  const count = activeIndices.length;
  const colsArr = new Uint16Array(count);
  const rowsArr = new Uint16Array(count);
  const nxArr = new Float32Array(count);
  const nyArr = new Float32Array(count);
  const lumArr = new Float32Array(count);
  const edgeArr = new Float32Array(count);
  const rimArr = new Float32Array(count);
  const bayerArr = new Float32Array(count);
  const orientArr = new Uint8Array(count); // 0 = horizontal architectural slab, 1 = vertical
  const qTLArr = new Float32Array(count);
  const qTRArr = new Float32Array(count);
  const qBLArr = new Float32Array(count);
  const qBRArr = new Float32Array(count);
  const hashXArr = new Float32Array(count);
  const hashYArr = new Float32Array(count);
  const phaseArr = new Float32Array(count);
  const biasArr = new Float32Array(count);

  const sampleLum = (c, r) => {
    const cc = clamp(c, 0, cols - 1);
    const rr = clamp(r, 0, rows - 1);
    return lumGrid[rr * cols + cc];
  };

  for (let i = 0; i < count; i++) {
    const idx = activeIndices[i];
    const row = (idx / cols) | 0;
    const col = idx - row * cols;
    const raw = cellMap[idx];

    const nx = (col + 0.5) / cols - 0.5;
    const ny = (row + 0.5) / rows - 0.5;

    // Gentle perimeter safety feather so portrait never exhibits a hard square crop box
    const borderFade =
      smoothstep(0.50, 0.445, Math.abs(nx)) *
      smoothstep(0.50, 0.455, Math.abs(ny));

    const lum0 = lumGrid[idx] * borderFade;
    const lumL = sampleLum(col - 1, row) * borderFade;
    const lumR = sampleLum(col + 1, row) * borderFade;
    const lumT = sampleLum(col, row - 1) * borderFade;
    const lumB = sampleLum(col, row + 1) * borderFade;

    // Local gradient for contour-aligned architectural micro-bricks
    const gx = lumR - lumL;
    const gy = lumB - lumT;
    const gradMag = Math.hypot(gx, gy);

    // Sculptural high-contrast tonal curve preserving crisp dark eyes/creases and glowing highlights
    const edgeGate = smoothstep(0.025, 0.15, lum0);
    const sCurve = lum0 * lum0 * (3 - 2 * lum0);
    const contrasted = lerp(Math.pow(lum0, 0.90), sCurve, 0.42);
    const sculpted = clamp(
      contrasted * 0.94 +
        edgeGate * Math.min(0.20, (Number(raw.edge) || 0) * 0.16 + gradMag * 0.16),
      0,
      1
    );

    // 2x2 sub-quadrant micro-luminances (doubles perceived architectural crispness!)
    const qTL = clamp(lum0 * 0.56 + (lumL + lumT) * 0.22, 0, 1);
    const qTR = clamp(lum0 * 0.56 + (lumR + lumT) * 0.22, 0, 1);
    const qBL = clamp(lum0 * 0.56 + (lumL + lumB) * 0.22, 0, 1);
    const qBR = clamp(lum0 * 0.56 + (lumR + lumB) * 0.22, 0, 1);

    // Orient slabs along the tangent of facial contours (perpendicular to gradient)
    // Add subtle deterministic architectural weave in flat zones
    const absGx = Math.abs(gx);
    const absGy = Math.abs(gy);
    let orient = 0;
    if (Math.abs(absGx - absGy) > 0.025) {
      orient = absGx > absGy ? 1 : 0; // vertical slab along horizontal gradient (vertical contour)
    } else {
      orient = ((col >> 1) + (row >> 1)) & 1;
    }

    const h1 = hash2D(col, row, 1.37);
    const h2 = hash2D(col, row, 9.73);
    const h3 = hash2D(col, row, 17.41);

    colsArr[i] = col;
    rowsArr[i] = row;
    nxArr[i] = nx;
    nyArr[i] = ny;
    lumArr[i] = sculpted;
    edgeArr[i] = clamp(Math.max(Number(raw.edge) || 0, gradMag * 1.45), 0, 1);
    rimArr[i] = clamp(Number(raw.rim) || 0, 0, 1);
    bayerArr[i] = BAYER_4X4[(row & 3) * 4 + (col & 3)];
    orientArr[i] = orient;
    qTLArr[i] = qTL;
    qTRArr[i] = qTR;
    qBLArr[i] = qBL;
    qBRArr[i] = qBR;
    hashXArr[i] = h1 * 2 - 1;
    hashYArr[i] = h2 * 2 - 1;
    phaseArr[i] = h3 * Math.PI * 2;
    biasArr[i] = glyphToBias(raw.glyph);
  }

  return {
    count,
    cols,
    rows,
    colsArr,
    rowsArr,
    nxArr,
    nyArr,
    lumArr,
    edgeArr,
    rimArr,
    bayerArr,
    orientArr,
    qTLArr,
    qTRArr,
    qBLArr,
    qBRArr,
    hashXArr,
    hashYArr,
    phaseArr,
    biasArr,
  };
}

/**
 * Mounts the Act III macro architectural Einstein relief onto a `<canvas>` element.
 *
 * @param {HTMLCanvasElement} canvasEl
 * @param {Object} [options]
 * @param {string} [options.imgSrc='assets/einstein-hero.png']
 * @param {number} [options.gridCols]
 * @param {number} [options.gridRows]
 * @param {number} [options.macroCols]
 * @param {number} [options.macroRows]
 * @param {number} [options.maxDpr]
 * @param {boolean} [options.isMobile]
 * @param {boolean} [options.reducedMotion]
 * @param {string} [options.bgColor='#07070b']
 * @param {'left'|'center'|'right'|number} [options.focusSide='left']
 * @param {number} [options.scrollProgress]
 * @param {boolean} [options.autoObserveVisibility=true]
 * @returns {{ destroy: () => void, setPaused: (bool: boolean) => void, setFocusSide: (side: string|number) => void, setScrollProgress: (p: number) => void }}
 */
export function mountMacroRelief(canvasEl, options = {}) {
  if (!canvasEl || typeof canvasEl.getContext !== 'function') {
    return {
      destroy() {},
      setPaused() {},
      setFocusSide() {},
      setScrollProgress() {},
    };
  }

  const ctx = canvasEl.getContext('2d', { alpha: false, desynchronized: true }) || canvasEl.getContext('2d');
  if (!ctx) {
    return {
      destroy() {},
      setPaused() {},
      setFocusSide() {},
      setScrollProgress() {},
    };
  }

  const isWindow = typeof window !== 'undefined';
  const initialIsMobile =
    typeof options.isMobile === 'boolean'
      ? options.isMobile
      : isWindow && window.innerWidth < 768;

  const imgSrc = options.imgSrc || 'assets/einstein-hero.png';
  const reqCols = Math.max(24, Math.round(options.gridCols || options.macroCols || (initialIsMobile ? 64 : 114)));
  const reqRows = Math.max(24, Math.round(options.gridRows || options.macroRows || (initialIsMobile ? 64 : 114)));
  const maxDpr = clamp(Number(options.maxDpr) || (initialIsMobile ? 1.5 : 2), 1, 3);
  const bgColor = options.bgColor || BG_OBSIDIAN;
  const autoObserveVisibility = options.autoObserveVisibility !== false;

  const motionQuery =
    isWindow && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  let reducedMotion =
    typeof options.reducedMotion === 'boolean'
      ? options.reducedMotion
      : Boolean(motionQuery && motionQuery.matches);

  const initialProgress =
    typeof options.scrollProgress === 'number' && Number.isFinite(options.scrollProgress)
      ? clamp(options.scrollProgress, 0, 1)
      : parseFocusSideToProgress(options.focusSide || 'left');

  // Lifecycle & state
  let destroyed = false;
  let externalPaused = false;
  let inViewport = true;
  let tabHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
  let rafId = 0;
  let lastTs = 0;
  let simTime = 0;

  // Viewport geometry (CSS px)
  let viewW = 0;
  let viewH = 0;
  let currentDpr = 1;

  // Scroll & pan state
  let targetProgress = initialProgress;
  let currentProgress = initialProgress;

  // Pointer physics state (canvas CSS coordinates + smoothed energy)
  let ptrTargetX = 0;
  let ptrTargetY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let ptrTargetActive = 0;
  let ptrActive = 0;
  let ptrNormX = 0;
  let ptrNormY = 0;
  let canvasRectCache = null;
  let rectCacheTs = 0;

  // Compiled relief matrix
  let matrix = null;

  function isLoopAllowed() {
    return !destroyed && !externalPaused && inViewport && !tabHidden && !reducedMotion;
  }

  function resizeCanvas() {
    if (destroyed) return;
    const rect = canvasEl.getBoundingClientRect();
    const parentRect = canvasEl.parentElement ? canvasEl.parentElement.getBoundingClientRect() : null;
    const w = Math.max(1, Math.round(rect.width || (parentRect ? parentRect.width : 0) || (isWindow ? window.innerWidth : 1280)));
    const h = Math.max(1, Math.round(rect.height || (parentRect ? parentRect.height : 0) || (isWindow ? window.innerHeight : 720)));
    const dpr = Math.min(isWindow ? window.devicePixelRatio || 1 : 1, maxDpr);

    if (w === viewW && h === viewH && dpr === currentDpr) {
      return;
    }

    viewW = w;
    viewH = h;
    currentDpr = dpr;
    canvasRectCache = null;

    const targetW = Math.max(1, Math.round(w * dpr));
    const targetH = Math.max(1, Math.round(h * dpr));
    if (canvasEl.width !== targetW) canvasEl.width = targetW;
    if (canvasEl.height !== targetH) canvasEl.height = targetH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(simTime);
  }

  function drawAtmosphericUnderGlow(cx, cy, portraitW, portraitH, dissolve, dimFactor) {
    // Soft volumetric lavender-indigo halo behind relief + subtle chin/neck mist (f_04 / f_06 / f_07)
    const haloR = Math.max(portraitW, portraitH) * (0.58 + dissolve * 0.10);
    const haloAlpha = (0.11 + dissolve * 0.05) * dimFactor;
    const haloGrad = ctx.createRadialGradient(cx, cy * 0.96, haloR * 0.06, cx, cy, haloR);
    haloGrad.addColorStop(0.0, `rgba(196, 184, 255, ${haloAlpha.toFixed(3)})`);
    haloGrad.addColorStop(0.45, `rgba(138, 120, 232, ${(haloAlpha * 0.45).toFixed(3)})`);
    haloGrad.addColorStop(1.0, `rgba(${BG_RGB}, 0)`);
    ctx.fillStyle = haloGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle luminous base mist near lower portrait neck/collar matching f_04.jpg & f_07.jpg
    const mistY = cy + portraitH * 0.36;
    const mistR = portraitW * 0.46;
    const mistGrad = ctx.createRadialGradient(cx, mistY, 2, cx, mistY, mistR);
    mistGrad.addColorStop(0.0, `rgba(218, 212, 255, ${(0.12 * dimFactor * (1 - dissolve * 0.45)).toFixed(3)})`);
    mistGrad.addColorStop(0.55, `rgba(146, 132, 224, ${(0.045 * dimFactor).toFixed(3)})`);
    mistGrad.addColorStop(1.0, `rgba(${BG_RGB}, 0)`);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  function drawAdaptiveVignettes(panT, dissolve, isCompact) {
    // 1. Top obsidian fade (keeps Dynamic-Island top bar clean)
    const topH = Math.max(64, viewH * 0.14);
    const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
    topGrad.addColorStop(0.0, `rgba(${BG_RGB}, 0.96)`);
    topGrad.addColorStop(0.45, `rgba(${BG_RGB}, 0.52)`);
    topGrad.addColorStop(1.0, `rgba(${BG_RGB}, 0)`);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, viewW, topH);

    // 2. Bottom obsidian fade (clean anchor into Act III Beat 3 / footer)
    const botH = Math.max(88, viewH * 0.18);
    const botGrad = ctx.createLinearGradient(0, viewH - botH, 0, viewH);
    botGrad.addColorStop(0.0, `rgba(${BG_RGB}, 0)`);
    botGrad.addColorStop(0.58, `rgba(${BG_RGB}, 0.58)`);
    botGrad.addColorStop(1.0, `rgba(${BG_RGB}, 0.98)`);
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, viewH - botH, viewW, botH);

    if (isCompact) {
      // Mobile: balanced dark framing so stacked editorial/telemetry cards remain ultra-legible
      const scrim = ctx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.46,
        viewW * 0.12,
        viewW * 0.5,
        viewH * 0.5,
        Math.max(viewW, viewH) * 0.72
      );
      scrim.addColorStop(0.0, `rgba(${BG_RGB}, 0.18)`);
      scrim.addColorStop(0.65, `rgba(${BG_RGB}, 0.52)`);
      scrim.addColorStop(1.0, `rgba(${BG_RGB}, 0.92)`);
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, viewW, viewH);
      return;
    }

    // 3. Beat 1 Left-Anchored Scrim: deep obsidian on RIGHT half for editorial headline & 4 pills (f_04 / f_07)
    const rightScrimWeight = clamp(1 - panT * 1.75, 0, 1) * (1 - dissolve * 0.85);
    if (rightScrimWeight > 0.01) {
      const gRight = ctx.createLinearGradient(viewW * 0.40, 0, viewW * 0.78, 0);
      gRight.addColorStop(0.0, `rgba(${BG_RGB}, 0)`);
      gRight.addColorStop(0.45, `rgba(${BG_RGB}, ${(0.72 * rightScrimWeight).toFixed(3)})`);
      gRight.addColorStop(0.85, `rgba(${BG_RGB}, ${(0.97 * rightScrimWeight).toFixed(3)})`);
      gRight.addColorStop(1.0, `rgba(${BG_RGB}, ${(1.0 * rightScrimWeight).toFixed(3)})`);
      ctx.fillStyle = gRight;
      ctx.fillRect(viewW * 0.38, 0, viewW * 0.62, viewH);
    }

    // 4. Beat 2 Right-Anchored Scrim: deep obsidian on LEFT half for telemetry charts & KPI card (f_06)
    const leftScrimWeight = clamp((panT - 0.42) * 1.75, 0, 1) * (1 - dissolve * 0.85);
    if (leftScrimWeight > 0.01) {
      const gLeft = ctx.createLinearGradient(viewW * 0.22, 0, viewW * 0.60, 0);
      gLeft.addColorStop(0.0, `rgba(${BG_RGB}, ${(1.0 * leftScrimWeight).toFixed(3)})`);
      gLeft.addColorStop(0.18, `rgba(${BG_RGB}, ${(0.97 * leftScrimWeight).toFixed(3)})`);
      gLeft.addColorStop(0.55, `rgba(${BG_RGB}, ${(0.72 * leftScrimWeight).toFixed(3)})`);
      gLeft.addColorStop(1.0, `rgba(${BG_RGB}, 0)`);
      ctx.fillStyle = gLeft;
      ctx.fillRect(0, 0, viewW * 0.62, viewH);
    }

    // 5. Beat 1.5 Center Dissolution Symmetric Framing Vignettes (f_05)
    if (dissolve > 0.03) {
      const edgeW = viewW * 0.26;
      const gL = ctx.createLinearGradient(0, 0, edgeW, 0);
      gL.addColorStop(0.0, `rgba(${BG_RGB}, ${(0.96 * dissolve).toFixed(3)})`);
      gL.addColorStop(1.0, `rgba(${BG_RGB}, 0)`);
      ctx.fillStyle = gL;
      ctx.fillRect(0, 0, edgeW, viewH);

      const gR = ctx.createLinearGradient(viewW - edgeW, 0, viewW, 0);
      gR.addColorStop(0.0, `rgba(${BG_RGB}, 0)`);
      gR.addColorStop(1.0, `rgba(${BG_RGB}, ${(0.96 * dissolve).toFixed(3)})`);
      ctx.fillStyle = gR;
      ctx.fillRect(viewW - edgeW, 0, edgeW, viewH);
    }
  }

  function renderFrame(t) {
    if (destroyed || viewW <= 0 || viewH <= 0) return;

    // 1. Pure obsidian canvas clear
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, viewW, viewH);

    if (!matrix || matrix.count === 0) {
      return;
    }

    const isCompact = viewW < 820;
    const p = currentProgress;

    // Scroll choreography:
    // p = 0.00..0.06 -> left-anchored (Beat 1: f_04 / f_07)
    // p = 0.45       -> full-bleed center dissolution (Beat 1.5: f_05)
    // p = 0.84..1.00 -> right-anchored (Beat 2: f_06) + gentle Beat 3 settle
    const panT = smoothstep(0.05, 0.84, p);
    const dissolveBell = Math.exp(-Math.pow((p - 0.45) / 0.145, 2));
    const dissolve = clamp((dissolveBell - 0.08) / 0.92, 0, 1);
    const scrollVelocity = clamp(Math.abs(targetProgress - p) * 5.0, 0, 1);
    const beat3Dim = 1 - smoothstep(0.91, 1.0, p) * 0.22;

    // Macro architectural framing (monumental close-up scale matching f_04 / f_06 / f_07)
    // Preserve true 1:1 portrait aspect ratio regardless of gridCols/gridRows so Einstein is never stretched!
    const scaleBoost = 1 + dissolve * 0.06;
    let portraitSize;
    if (isCompact) {
      portraitSize = Math.max(viewW * 1.15, viewH * 0.92) * scaleBoost;
    } else {
      portraitSize = clamp(viewH * 1.42, viewW * 0.70, viewH * 1.62) * scaleBoost;
    }
    const portraitW = portraitSize;
    const portraitH = portraitSize;

    // Horizontal anchor glides cleanly from monumental left -> dramatic center -> monumental right
    const anchorLeftX = isCompact ? viewW * 0.36 : viewW * 0.205;
    const anchorRightX = isCompact ? viewW * 0.64 : viewW * 0.795;
    const baseCenterX = lerp(anchorLeftX, anchorRightX, panT);
    // Center Einstein's iconic brow, eyes, nose & mustache vertically while wild hair crowns the top
    const baseCenterY = isCompact ? viewH * 0.56 : viewH * 0.625 + (panT - 0.5) * viewH * 0.015;

    // Subtle pointer 3D shift
    const parallaxX = -ptrNormX * (isCompact ? 5 : 15) * ptrActive;
    const parallaxY = -ptrNormY * (isCompact ? 4 : 10) * ptrActive;
    const centerX = baseCenterX + parallaxX;
    const centerY = baseCenterY + parallaxY;

    // Atmospheric under-glow behind the relief
    drawAtmosphericUnderGlow(centerX, centerY, portraitW, portraitH, dissolve, beat3Dim);

    // Cell dimensions (square architectural voxels)
    const stepX = portraitW / matrix.cols;
    const stepY = portraitH / matrix.rows;
    const step = (stepX + stepY) * 0.5;
    const gutter = clamp(step * 0.10, 0.75, 1.5);
    const originX = centerX - portraitW * 0.5;
    const originY = centerY - portraitH * 0.5;

    // Pointer spotlight parameters
    const ptrRadius = isCompact ? 115 : 195;
    const ptrRadiusSq = ptrRadius * ptrRadius;
    const hasPointer = ptrActive > 0.012;

    // Slow vertical architectural memory-scan crest
    const scanY = ((t * 0.14) % 1.45) - 0.72;
    const activeLut = dissolve > 0.32 ? DISSOLVE_LUT : RELIEF_LUT;
    const lutMax = RELIEF_LUT_SIZE - 1;
    const limeMax = LIME_LUT_SIZE - 1;

    const {
      count,
      colsArr,
      rowsArr,
      nxArr,
      nyArr,
      lumArr,
      edgeArr,
      rimArr,
      bayerArr,
      orientArr,
      qTLArr,
      qTRArr,
      qBLArr,
      qBRArr,
      hashXArr,
      hashYArr,
      phaseArr,
      biasArr,
    } = matrix;

    let lastFill = '';
    const useFill = (color) => {
      if (color !== lastFill) {
        ctx.fillStyle = color;
        lastFill = color;
      }
    };

    const marginCull = step * 4.5;
    const maxW = viewW + marginCull;
    const maxH = viewH + marginCull;

    // Render architectural micro-block matrix
    for (let i = 0; i < count; i++) {
      const col = colsArr[i];
      const row = rowsArr[i];
      const nx = nxArr[i];
      const ny = nyArr[i];
      const baseLum = lumArr[i];
      const edge = edgeArr[i];
      const rim = rimArr[i];
      const bayer = bayerArr[i];
      const orient = orientArr[i];
      const hX = hashXArr[i];
      const hY = hashYArr[i];
      const phase = phaseArr[i];
      const bias = biasArr[i];

      // Nominal cell center on screen
      let x = originX + (col + 0.5) * stepX;
      let y = originY + (row + 0.5) * stepY;

      // Ambient traveling architectural z-wave relief ripple
      const waveA = Math.sin(nx * 10.5 - t * 1.1 + ny * 4.8 + phase * 0.15);
      const waveB = Math.cos(ny * 12.0 + t * 0.72 - nx * 3.6);
      const scanDist = ny - scanY;
      const scanCrest = Math.exp(-(scanDist * scanDist) / 0.0075);
      const zWave = (waveA * 0.55 + waveB * 0.45) * 0.065 + scanCrest * 0.095;

      // Subtle z-elevation micro-parallax shift
      x += waveA * step * 0.065 * (0.4 + baseLum);
      y += waveB * step * 0.055 * (0.4 + baseLum) - scanCrest * step * 0.12;

      // Beat 1.5 Center Dissolution turbulence (f_05.jpg cohesive shimmering vertical matrix breakup)
      let dissolveBoost = 0;
      if (dissolve > 0.008 || scrollVelocity > 0.04) {
        const dAmt = clamp(dissolve + scrollVelocity * 0.22, 0, 1);
        const bandWave = Math.sin(ny * 24.0 + t * 2.0 + hX * 2.2);
        const vertWave = Math.cos(nx * 19.0 - t * 1.5 + hY * 2.0);
        const scatterScale = dAmt * dAmt * step;
        // Edge & lower-luminance blocks feather outward while core remains a dense kinetic column
        const detach = 0.42 + (1 - baseLum) * 0.92 + edge * 0.32;
        x += (hX * 1.65 + bandWave * 1.15) * scatterScale * detach;
        y += (hY * 1.05 + vertWave * 0.75) * scatterScale * detach;
        dissolveBoost = (0.5 + 0.5 * Math.sin(t * 5.2 + phase * 3.0)) * dAmt * 0.14;
      }

      // Cull off-screen cells early
      if (x < -marginCull || x > maxW || y < -marginCull || y > maxH) {
        continue;
      }

      // Interactive pointer z-wave shockwave & magnification
      let ptrLift = 0;
      let limeMix = 0;
      if (hasPointer) {
        const dxp = x - ptrX;
        const dyp = y - ptrY;
        const distSq = dxp * dxp + dyp * dyp;
        if (distSq < ptrRadiusSq) {
          const dist = Math.sqrt(distSq);
          const u = 1 - dist / ptrRadius;
          const u2 = u * u;
          const ringWave = Math.sin(dist * 0.068 - t * 5.4) * u2 * ptrActive;
          ptrLift = (u2 * 0.26 + ringWave * 0.13) * ptrActive;

          const push = (u2 * 8.5 + ringWave * 3.2) * ptrActive;
          const invDist = 1 / (dist + 1);
          x += dxp * invDist * push;
          y += dyp * invDist * push;

          // Subtle electric acid-lime sheen along the shockwave ring crest
          if (u > 0.16 && u < 0.64 && ringWave > 0.025 && (edge > 0.16 || baseLum > 0.42)) {
            limeMix = clamp(ringWave * 2.6, 0, 1);
          }
        }
      }

      // Rare signature acid-lime energy glint on rim / dissolution crest
      if (limeMix < 0.05) {
        if (dissolve > 0.45 && edge > 0.52 && hX > 0.86) {
          limeMix = clamp((dissolve - 0.45) * 1.2 * (0.5 + 0.5 * Math.sin(t * 4.0 + phase)), 0, 0.72);
        } else if (rim > 0.62 && scanCrest > 0.68 && hY > 0.65) {
          limeMix = clamp(scanCrest * 0.55, 0, 0.55);
        }
      }

      // Effective architectural luminance with Bayer modulation
      const rawV = (baseLum + zWave + ptrLift + dissolveBoost) * beat3Dim;
      const ditheredV = clamp(rawV + (bayer - 0.5) * 0.13, 0, 1);

      // Threshold skip for crisp obsidian negative space
      if (ditheredV < 0.075) continue;

      // Choose pre-allocated LUT color
      const color =
        limeMix > 0.24
          ? LIME_LUT[clamp(Math.round((0.35 + ditheredV * 0.65) * limeMax), 0, limeMax)]
          : activeLut[clamp(Math.round(ditheredV * lutMax), 0, lutMax)];
      useFill(color);

      // Compute pixel-crisp block geometry inside the voxel
      const cellScale = 1 + ptrLift * 0.28 + zWave * 0.25;
      const cellW = Math.max(1.5, (stepX - gutter) * cellScale);
      const cellH = Math.max(1.5, (stepY - gutter) * cellScale);
      const x0 = x - cellW * 0.5;
      const y0 = y - cellH * 0.5;

      // --- DISSOLUTION MODE (Beat 1.5, f_05.jpg): dense architectural micro-grain & data shards ---
      if (dissolve > 0.36 && (bayer > 0.22 || ditheredV < 0.78)) {
        const fragW = Math.max(1.5, cellW * (0.28 + 0.36 * (orient === 0 ? 1 : 0.6) * ditheredV));
        const fragH = Math.max(1.5, cellH * (0.24 + 0.34 * (orient === 1 ? 1 : 0.6) * ditheredV));
        ctx.fillRect(Math.round(x - fragW * 0.5), Math.round(y - fragH * 0.5), Math.max(1, Math.round(fragW)), Math.max(1, Math.round(fragH)));

        // Secondary & tertiary fine micro-grain shards for dense f_05 matrix shimmer
        if (ditheredV > 0.36) {
          const s2 = Math.max(1.5, step * (0.18 + ditheredV * 0.14));
          ctx.fillRect(
            Math.round(x + hX * step * 0.62),
            Math.round(y + hY * step * 0.48),
            Math.max(1, Math.round(s2)),
            Math.max(1, Math.round(s2 * 0.85))
          );
        }
        if (ditheredV > 0.66) {
          const s3 = Math.max(1.5, step * 0.18);
          ctx.fillRect(
            Math.round(x - hY * step * 0.52),
            Math.round(y + hX * step * 0.44),
            Math.max(1, Math.round(s3)),
            Math.max(1, Math.round(s3))
          );
        }
        continue;
      }

      // --- ARCHITECTURAL RELIEF MODES (Beats 1 & 2, f_04 / f_06 / f_07) ---

      // TIER 5: Luminous Highlight Crown — high-fill alabaster tile with razor-thin architectural hairline
      if (ditheredV >= 0.73) {
        if ((edge > 0.36 || bayer > 0.74) && step >= 7.5) {
          // Crisp architectural twin-slab separated by razor 1px obsidian micro-groove
          const groove = 1;
          if (orient === 0) {
            const hHalf = Math.max(1, Math.floor((cellH - groove) * 0.5));
            const rw = Math.max(1, Math.round(cellW));
            const rx = Math.round(x0);
            ctx.fillRect(rx, Math.round(y0), rw, hHalf);
            ctx.fillRect(rx, Math.round(y0 + hHalf + groove), rw, Math.max(1, Math.round(cellH) - hHalf - groove));
          } else {
            const wHalf = Math.max(1, Math.floor((cellW - groove) * 0.5));
            const rh = Math.max(1, Math.round(cellH));
            const ry = Math.round(y0);
            ctx.fillRect(Math.round(x0), ry, wHalf, rh);
            ctx.fillRect(Math.round(x0 + wHalf + groove), ry, Math.max(1, Math.round(cellW) - wHalf - groove), rh);
          }
        } else {
          // Crisp dense luminous architectural square tile
          ctx.fillRect(Math.round(x0), Math.round(y0), Math.max(1, Math.round(cellW)), Math.max(1, Math.round(cellH)));
        }
        continue;
      }

      // TIER 4: Sculpted Bright Relief — contour-aligned labyrinthine twin-bricks (f_04 / f_07 signature!)
      if (ditheredV >= 0.52) {
        const groove = Math.max(1, Math.round(step * 0.13));
        if (orient === 0) {
          const barH = Math.max(1, Math.floor((cellH - groove) * 0.5));
          const wTop = Math.max(1, Math.round(cellW * (0.82 + 0.18 * qTLArr[i])));
          const wBot = Math.max(1, Math.round(cellW * (0.76 + 0.24 * qBRArr[i])));
          ctx.fillRect(Math.round(x0), Math.round(y0), wTop, barH);
          ctx.fillRect(Math.round(x0 + cellW - wBot), Math.round(y0 + cellH - barH), wBot, barH);
        } else {
          const barW = Math.max(1, Math.floor((cellW - groove) * 0.5));
          const hLeft = Math.max(1, Math.round(cellH * (0.80 + 0.20 * qTLArr[i])));
          const hRight = Math.max(1, Math.round(cellH * (0.76 + 0.24 * qBRArr[i])));
          ctx.fillRect(Math.round(x0), Math.round(y0), barW, hLeft);
          ctx.fillRect(Math.round(x0 + cellW - barW), Math.round(y0 + cellH - hRight), barW, hRight);
        }
        continue;
      }

      // TIER 3: Architectural Midtone Matrix — 2x2 super-resolved sub-quadrant micro-squares!
      if (ditheredV >= 0.33) {
        const subGap = Math.max(1, Math.round(step * 0.14));
        const subW = Math.max(1.5, (cellW - subGap) * 0.5);
        const subH = Math.max(1.5, (cellH - subGap) * 0.5);
        const rw = Math.max(1, Math.round(subW));
        const rh = Math.max(1, Math.round(subH));
        const rx0 = Math.round(x0);
        const ry0 = Math.round(y0);
        const rx1 = Math.round(x0 + subW + subGap);
        const ry1 = Math.round(y0 + subH + subGap);
        const thresh = 0.18 + (1 - ditheredV) * 0.26 + (bias - 0.5) * 0.05;

        let drawn = 0;
        if (qTLArr[i] >= thresh) { ctx.fillRect(rx0, ry0, rw, rh); drawn++; }
        if (qTRArr[i] >= thresh + 0.03) { ctx.fillRect(rx1, ry0, rw, rh); drawn++; }
        if (qBLArr[i] >= thresh + 0.03) { ctx.fillRect(rx0, ry1, rw, rh); drawn++; }
        if (qBRArr[i] >= thresh) { ctx.fillRect(rx1, ry1, rw, rh); drawn++; }

        if (drawn === 0) {
          // Guarantee subtle structured micro-brick on thin contour strokes
          const mw = Math.max(1, Math.round(cellW * (orient === 0 ? 0.68 : 0.44)));
          const mh = Math.max(1, Math.round(cellH * (orient === 1 ? 0.68 : 0.44)));
          ctx.fillRect(Math.round(x - mw * 0.5), Math.round(y - mh * 0.5), mw, mh);
        }
        continue;
      }

      // TIER 2: Deep Sculpted Shadow — recessed architectural key-block or micro-bar
      if (ditheredV >= 0.17) {
        const frac = 0.34 + (ditheredV - 0.17) * 1.15;
        const rw = Math.max(1, Math.round(cellW * (orient === 0 ? Math.min(0.76, frac * 1.25) : frac * 0.78)));
        const rh = Math.max(1, Math.round(cellH * (orient === 1 ? Math.min(0.76, frac * 1.25) : frac * 0.78)));
        ctx.fillRect(Math.round(x - rw * 0.5), Math.round(y - rh * 0.5), rw, rh);
        continue;
      }

      // TIER 1: Ethereal Stepped Outer Contour Dither — crisp detached micro-square
      const dotSize = Math.max(1, Math.round(clamp(step * (0.18 + ditheredV * 0.9), 1.5, 3.6)));
      ctx.fillRect(Math.round(x - dotSize * 0.5), Math.round(y - dotSize * 0.5), dotSize, dotSize);
    }

    // 3. Crisp obsidian vignettes & scroll-adaptive UI safe-zone scrims
    drawAdaptiveVignettes(panT, dissolve, isCompact);
  }

  function tick(now) {
    rafId = 0;
    if (!isLoopAllowed()) return;

    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000)) : 1 / 60;
    lastTs = now;
    simTime += dt;

    // Smooth exponential damping for scroll progress and pointer physics
    const scrollLerp = 1 - Math.exp(-dt * 8.5);
    currentProgress += (targetProgress - currentProgress) * scrollLerp;
    if (Math.abs(targetProgress - currentProgress) < 0.00025) {
      currentProgress = targetProgress;
    }

    const ptrLerp = 1 - Math.exp(-dt * 10.5);
    ptrX += (ptrTargetX - ptrX) * ptrLerp;
    ptrY += (ptrTargetY - ptrY) * ptrLerp;
    ptrActive += (ptrTargetActive - ptrActive) * (1 - Math.exp(-dt * 6.0));
    if (ptrActive < 0.002 && ptrTargetActive === 0) ptrActive = 0;

    if (viewW > 0 && viewH > 0) {
      const targetNX = ptrTargetActive > 0 ? clamp((ptrX / viewW) * 2 - 1, -1, 1) : 0;
      const targetNY = ptrTargetActive > 0 ? clamp((ptrY / viewH) * 2 - 1, -1, 1) : 0;
      ptrNormX += (targetNX - ptrNormX) * (1 - Math.exp(-dt * 5.0));
      ptrNormY += (targetNY - ptrNormY) * (1 - Math.exp(-dt * 5.0));
    }

    renderFrame(simTime);

    if (isLoopAllowed()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (!isLoopAllowed()) return;
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  }

  function syncRunState() {
    if (destroyed) {
      stopLoop();
      return;
    }
    if (isLoopAllowed()) {
      startLoop();
    } else {
      stopLoop();
      if (reducedMotion && inViewport && !tabHidden && !externalPaused) {
        currentProgress = targetProgress;
        renderFrame(simTime);
      }
    }
  }

  // --- Event Listeners & Observers ---

  function onPointerMove(e) {
    if (destroyed || !inViewport || externalPaused || reducedMotion) return;
    const now = performance.now();
    if (!canvasRectCache || now - rectCacheTs > 180) {
      canvasRectCache = canvasEl.getBoundingClientRect();
      rectCacheTs = now;
    }
    const r = canvasRectCache;
    if (!r || r.width <= 0 || r.height <= 0) return;

    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    const inside = lx >= -80 && lx <= r.width + 80 && ly >= -80 && ly <= r.height + 80;
    if (inside) {
      ptrTargetX = lx;
      ptrTargetY = ly;
      ptrTargetActive = 1;
    } else {
      ptrTargetActive = 0;
    }
  }

  function onPointerLeave() {
    ptrTargetActive = 0;
  }

  function onVisibilityChange() {
    tabHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    syncRunState();
  }

  function onMotionPreferenceChange(e) {
    reducedMotion = Boolean(e.matches);
    syncRunState();
  }

  function onWindowScrollInvalidateRect() {
    canvasRectCache = null;
  }

  if (isWindow) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onWindowScrollInvalidateRect, { passive: true });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionPreferenceChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionPreferenceChange);
    }
  }

  // ResizeObserver (with window resize fallback)
  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(canvasEl);
    if (canvasEl.parentElement) {
      resizeObserver.observe(canvasEl.parentElement);
    }
  } else if (isWindow) {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  // Automatic off-screen pausing via IntersectionObserver
  let intersectionObserver = null;
  if (autoObserveVisibility && typeof IntersectionObserver === 'function') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].target === canvasEl) {
            inViewport = entries[i].isIntersecting;
            syncRunState();
            break;
          }
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(canvasEl);
  }

  // Initial sizing & crisp obsidian paint
  resizeCanvas();

  // Load Einstein portrait gridCells via particleSampler
  Promise.resolve()
    .then(() => samplePortraitParticles(imgSrc, { gridCols: reqCols, gridRows: reqRows }))
    .then((data) => {
      if (destroyed) return;
      let gridCells = data && Array.isArray(data.gridCells) ? data.gridCells : null;
      let cols = (data && data.gridCols) || reqCols;
      let rows = (data && data.gridRows) || reqRows;

      if (!gridCells || gridCells.length === 0) {
        if (data && Array.isArray(data.particles) && data.particles.length > 0) {
          const rast = rasterizeParticlesToGrid(data.particles, reqCols, reqRows);
          gridCells = rast.gridCells;
          cols = rast.gridCols;
          rows = rast.gridRows;
        } else {
          const fb = buildFallbackBustGrid(reqCols, reqRows);
          gridCells = fb.gridCells;
          cols = fb.gridCols;
          rows = fb.gridRows;
        }
      }

      matrix = compileReliefMatrix(gridCells, cols, rows);
      renderFrame(simTime);
      syncRunState();
    })
    .catch(() => {
      if (destroyed) return;
      const fb = buildFallbackBustGrid(reqCols, reqRows);
      matrix = compileReliefMatrix(fb.gridCells, fb.gridCols, fb.gridRows);
      renderFrame(simTime);
      syncRunState();
    });

  // --- Public Controller ---

  function setPaused(bool) {
    if (destroyed) return;
    const wasPaused = externalPaused;
    externalPaused = Boolean(bool);
    if (wasPaused && !externalPaused && inViewport && !tabHidden) {
      renderFrame(simTime);
    }
    syncRunState();
  }

  function setFocusSide(side) {
    if (destroyed) return;
    targetProgress = parseFocusSideToProgress(side);
    if (reducedMotion && inViewport && !tabHidden && !externalPaused) {
      currentProgress = targetProgress;
      renderFrame(simTime);
    } else if (!isLoopAllowed()) {
      currentProgress = targetProgress;
    }
  }

  function setScrollProgress(p) {
    if (destroyed) return;
    if (typeof p !== 'number' || !Number.isFinite(p)) return;
    targetProgress = clamp(p, 0, 1);
    if (reducedMotion && inViewport && !tabHidden && !externalPaused) {
      currentProgress = targetProgress;
      renderFrame(simTime);
    } else if (!isLoopAllowed()) {
      currentProgress = targetProgress;
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopLoop();

    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    } else if (isWindow) {
      window.removeEventListener('resize', resizeCanvas);
    }

    if (intersectionObserver) {
      intersectionObserver.disconnect();
      intersectionObserver = null;
    }

    if (isWindow) {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('scroll', onWindowScrollInvalidateRect);
    }

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }

    if (motionQuery) {
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', onMotionPreferenceChange);
      } else if (typeof motionQuery.removeListener === 'function') {
        motionQuery.removeListener(onMotionPreferenceChange);
      }
    }

    canvasRectCache = null;
    matrix = null;
  }

  return {
    destroy,
    setPaused,
    setFocusSide,
    setScrollProgress,
  };
}
