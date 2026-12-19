/**
 * PHYS 103 Kin-OS Living Redesign — Kinetic Display Typography & Metric Counters
 * Module Owner: @kinetic-type (Builder #4)
 *
 * Exports:
 *  1. mountKineticHeadline(containerEl, options = {})
 *     -> { destroy(), setMouse(nx, ny), setScroll(p), setPaused(bool) }
 *  2. animateCounters(rootEl)
 *     -> { destroy() }
 */

const STYLE_TAG_ID = 'kin-kinetic-typography-styles';
const MOUNTED_INSTANCES = new WeakMap();

const DEFAULT_HEADLINE = 'HELLO · PHYS 103';
const DEFAULT_SUBTITLE = 'منصة فيز 103 الحية';

// 2x2 Bayer ordered dithering threshold matrix for crisp architectural pixel edges
const BAYER_2X2 = [
  [0.16, 0.64],
  [0.84, 0.36],
];

// Fast deterministic spatial-temporal hash -> [0, 1)
function hash3(x, y, t) {
  let n = (x * 374761393 + y * 668265263 + t * 2147483647) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

function easeOutQuint(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv * inv * inv;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Injects zero-specificity (:where) structural CSS once per document so
 * css/kin-acts.css and css/kin-motion.css always retain full styling precedence
 * while guaranteeing crisp pixel-overlay alignment and edge-to-edge layout.
 */
function ensureTypographyStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_TAG_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = STYLE_TAG_ID;
  style.textContent = `
:where([data-kin-headline-mounted="true"]) {
  position: relative;
  width: 100%;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
}

:where(.kin-headline-track) {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  direction: ltr;
  unicode-bidi: isolate;
  white-space: nowrap;
  overflow: visible;
  line-height: 0.96;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  font-weight: 300;
  letter-spacing: -0.025em;
  color: #f1f2f7;
}

:where(.kin-headline-line) {
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  transform-origin: center center;
  will-change: transform;
}

:where(.kin-glyph) {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  line-height: 1;
  text-align: center;
  will-change: transform;
  pointer-events: auto;
  cursor: default;
}

:where(.kin-glyph-space) {
  display: inline-block;
  width: 0.34em;
  pointer-events: none;
}

:where(.kin-glyph-solid) {
  display: inline-block;
  line-height: 1;
  will-change: opacity;
}

:where(.kin-glyph-px) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -moz-crisp-edges;
  image-rendering: crisp-edges;
  image-rendering: pixelated;
  will-change: opacity;
}

:where(.kin-glyph[data-pixel="true"]) {
  text-shadow: 2px 0 rgba(167, 139, 250, 0.38), -2px 0 rgba(217, 255, 63, 0.18);
}

:where(.kin-headline-sub) {
  margin: 0.55rem 0 0;
  direction: rtl;
  unicode-bidi: isolate;
  font-family: 'Cairo', system-ui, sans-serif;
  font-size: clamp(0.95rem, 1.55vw, 1.28rem);
  font-weight: 700;
  letter-spacing: 0.02em;
  color: rgba(235, 232, 255, 0.72);
  text-shadow: 0 2px 24px rgba(167, 139, 250, 0.25);
  will-change: transform, opacity;
}

:where([data-kin-count]) {
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  :where(.kin-glyph),
  :where(.kin-headline-line),
  :where(.kin-headline-sub) {
    will-change: auto;
  }
}
`;
  document.head.appendChild(style);
}

/**
 * Estimates fallback aspect ratio (width / height) when a glyph's layout box
 * has not yet been painted.
 */
function fallbackCharAspect(ch) {
  if (ch === 'I' || ch === '·' || ch === '.' || ch === "'" || ch === '|') return 0.36;
  if (ch === '1' || ch === 'J' || ch === 'L') return 0.54;
  if (ch === 'M' || ch === 'W') return 0.86;
  return 0.64;
}

/**
 * Rasterizes a single glyph onto a tiny 2x supersampled offscreen canvas and
 * downsamples into a crisp logical pixel grid (cols x rows) of alpha [0..255].
 * Uses 'H' cap-height metrics so all letters, digits, and '·' align accurately
 * on the exact same typographic baseline.
 */
function sampleGlyphAlphaGrid(ch, cols, rows, fontFamily) {
  const ss = 2;
  const sw = cols * ss;
  const sh = rows * ss;

  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return new Uint8Array(cols * rows);
  }

  ctx.clearRect(0, 0, sw, sh);
  const fontSize = Math.round(sh * 0.84);
  ctx.font = `500 ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Consistent baseline from 'H' so glyphs share an exact horizontal baseline
  const ref = ctx.measureText('H');
  const capAscent = ref.actualBoundingBoxAscent || fontSize * 0.72;
  const capDescent = ref.actualBoundingBoxDescent || 0;
  const baselineY = Math.round((sh + capAscent - capDescent) * 0.5);

  if (ch === '·') {
    // Crisp architectural centered dot for the divider glyph
    const dotR = Math.max(1.4, ss * 1.15);
    ctx.beginPath();
    ctx.arc(sw * 0.5, sh * 0.5, dotR, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const measuredW = ctx.measureText(ch).width;
    if (measuredW > sw * 0.92) {
      ctx.save();
      ctx.translate(sw * 0.5, 0);
      ctx.scale((sw * 0.92) / measuredW, 1);
      ctx.fillText(ch, 0, baselineY);
      ctx.restore();
    } else {
      ctx.fillText(ch, sw * 0.5, baselineY);
    }
  }

  let data;
  try {
    data = ctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return new Uint8Array(cols * rows);
  }

  // Box-average 2x2 supersampled alpha into clean cols x rows grid
  const grid = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      for (let dy = 0; dy < ss; dy++) {
        const rowOff = (y * ss + dy) * sw;
        for (let dx = 0; dx < ss; dx++) {
          sum += data[(rowOff + (x * ss + dx)) * 4 + 3];
        }
      }
      grid[y * cols + x] = Math.round(sum / (ss * ss));
    }
  }
  return grid;
}

/**
 * Paints a glyph's crisp pixelated/dithered monospace-glitch texture onto its
 * logical pixel-grid canvas (image-rendering: pixelated).
 */
function paintGlyphPixelCanvas(glyph, tick, dissolveAmt, glitchPulse, reducedMotion) {
  const ctx = glyph.pxCtx;
  if (!ctx || !glyph.alphaGrid) return;

  const { cols, rows, alphaGrid, gx, seed } = glyph;
  ctx.clearRect(0, 0, cols, rows);

  // Determine optional subtle 1-row scanline micro-jitter during active glitch
  const jitterRow =
    !reducedMotion && glitchPulse > 0.25 && hash3(seed, tick, 7) < 0.28 + glitchPulse * 0.35
      ? Math.floor(hash3(seed, tick, 13) * rows)
      : -1;
  const jitterDir = hash3(seed, tick, 19) > 0.5 ? 1 : -1;

  for (let y = 0; y < rows; y++) {
    const rowShift = y === jitterRow ? jitterDir : 0;

    for (let x = 0; x < cols; x++) {
      const a = alphaGrid[y * cols + x] / 255;
      const drawX = x + rowShift;
      if (drawX < 0 || drawX >= cols) continue;

      // Edge proximity toward Einstein's center portrait (nx = 0)
      const normX = cols > 1 ? x / (cols - 1) : 0.5;
      const portraitEdgeBias =
        gx < -0.14 ? normX : gx > 0.14 ? 1 - normX : 1 - Math.abs(normX - 0.5) * 1.4;

      const h = hash3(x + seed * 7, y + seed * 11, reducedMotion ? 1 : tick);

      if (a >= 0.58) {
        // Core crisp pixel block — occasional micro-dissolve dropout right at portrait edge
        const erodeProb = dissolveAmt * (0.04 + portraitEdgeBias * 0.14);
        if (!reducedMotion && a < 0.86 && h < erodeProb) {
          // Soft translucent ghost block instead of harsh full hole
          ctx.fillStyle = 'rgba(167, 139, 250, 0.34)';
          ctx.fillRect(drawX, y, 1, 1);
          continue;
        }

        // Occasional luminous lavender / acid-lime pixel glint during hover/pulse
        if (!reducedMotion && glitchPulse > 0.3 && h > 0.965 - glitchPulse * 0.04) {
          ctx.fillStyle = h > 0.982 ? '#d9ff3f' : '#c4b5fd';
        } else {
          ctx.fillStyle = '#f4f3ff';
        }
        ctx.fillRect(drawX, y, 1, 1);
      } else if (a >= 0.19) {
        // Bayer 2x2 dithered stair-step edge pixel (exact f_09.jpg staircase curve feel)
        const bayer = BAYER_2X2[y & 1][x & 1];
        const threshold = bayer * 0.58 + (reducedMotion ? 0 : (h - 0.5) * 0.14 * dissolveAmt);
        if (a > threshold) {
          if (!reducedMotion && h < dissolveAmt * 0.25) {
            ctx.fillStyle = 'rgba(167, 139, 250, 0.72)';
          } else {
            ctx.fillStyle = 'rgba(220, 216, 248, 0.86)';
          }
          ctx.fillRect(drawX, y, 1, 1);
        }
      } else if (!reducedMotion && dissolveAmt > 0.22) {
        // Subtle detached micro-dissolve particle spark adjacent to solid glyph pixels
        const leftA = x > 0 ? alphaGrid[y * cols + (x - 1)] : 0;
        const rightA = x < cols - 1 ? alphaGrid[y * cols + (x + 1)] : 0;
        const upA = y > 0 ? alphaGrid[(y - 1) * cols + x] : 0;
        const downA = y < rows - 1 ? alphaGrid[(y + 1) * cols + x] : 0;
        const hasSolidNeighbor = leftA > 140 || rightA > 140 || upA > 140 || downA > 140;

        if (hasSolidNeighbor) {
          const sparkThreshold = 0.015 + dissolveAmt * (0.045 + portraitEdgeBias * 0.065);
          if (h < sparkThreshold) {
            ctx.fillStyle =
              h < sparkThreshold * 0.22
                ? 'rgba(217, 255, 63, 0.82)'
                : 'rgba(186, 168, 255, 0.72)';
            ctx.fillRect(drawX, y, 1, 1);
          }
        }
      }
    }
  }
}

/**
 * Extracts headline text and optional Arabic sub-display cleanly whether passed
 * via options, data-attributes, or pre-rendered placeholder markup inside containerEl.
 */
function resolveHeadlineCopy(containerEl, options) {
  const existingSubEl = containerEl.querySelector(
    '.kin-headline-sub, .kin-sub-display, [data-kin-sub], [data-kin-subtitle]'
  );
  const existingMainEl = containerEl.querySelector(
    '.kin-headline-main, .kin-headline-line, .kin-headline-track, h1, [data-kin-main]'
  );

  let extractedMain = '';
  let extractedSub = existingSubEl ? existingSubEl.textContent.trim() : '';

  if (existingMainEl) {
    extractedMain = existingMainEl.textContent.trim();
  } else if (!existingSubEl) {
    const raw = (containerEl.textContent || '').trim();
    if (raw && /[A-Za-z0-9]/.test(raw)) {
      extractedMain = raw;
    } else if (raw && /[\u0600-\u06FF]/.test(raw)) {
      extractedSub = raw;
    }
  }

  const text =
    String(
      options.text ??
        containerEl.dataset.text ??
        containerEl.dataset.headline ??
        (extractedMain || DEFAULT_HEADLINE)
    ).trim() || DEFAULT_HEADLINE;

  // Avoid duplicating Arabic subtitle if parent already renders a dedicated sibling subtitle
  const parentEl = containerEl.parentElement;
  const hasSiblingSub = Boolean(
    parentEl &&
      Array.from(parentEl.children).some(
        (child) =>
          child !== containerEl &&
          (child.matches?.(
            '.kin-headline-sub, .kin-hero-sub, .kin-hero-ar-sub, [data-kin-headline-sub]'
          ) ||
            child.querySelector?.('.kin-headline-sub, [data-kin-headline-sub]'))
      )
  );

  const explicitSub =
    options.subtitle ??
    options.subText ??
    containerEl.dataset.subtitle ??
    containerEl.dataset.sub;

  const showSubtitle =
    options.showSubtitle !== undefined
      ? Boolean(options.showSubtitle)
      : explicitSub !== undefined
        ? String(explicitSub).trim().length > 0
        : !hasSiblingSub;

  const subtitle = String(explicitSub ?? (extractedSub || DEFAULT_SUBTITLE)).trim();

  return { text, subtitle, showSubtitle };
}

/**
 * Mounts the signature edge-to-edge Kin-OS giant hero kinetic headline with
 * center-portrait pixelation/dithering, hover micro-dissolve, entrance stagger,
 * and scroll-linked outward letter separation.
 *
 * @param {HTMLElement} containerEl
 * @param {Object} [options]
 * @param {string} [options.text] - Primary display string (default: 'HELLO · PHYS 103')
 * @param {string} [options.subtitle] - Arabic sub-display (default: 'منصة فيز 103 الحية')
 * @param {boolean} [options.showSubtitle] - Whether to render sub-display inside container
 * @param {number} [options.pixelRadius] - Normalized center radius [0..1] that pixelates (default: 0.54)
 * @param {number} [options.pixelRows] - Logical pixel grid vertical resolution (default: 18 desktop / 14 mobile)
 * @param {boolean} [options.reducedMotion] - Override reduced-motion preference
 * @param {boolean} [options.autoPointer] - Attach automatic pointer listener on hero section (default: true)
 * @param {HTMLElement} [options.pointerTarget] - Optional element for auto pointer tracking
 * @returns {{ destroy: () => void, setMouse: (nx: number|null, ny: number|null) => void, setScroll: (p: number) => void, setPaused: (paused: boolean) => void }}
 */
export function mountKineticHeadline(containerEl, options = {}) {
  const noopHandle = {
    destroy() {},
    setMouse() {},
    setScroll() {},
    setPaused() {},
  };

  if (!containerEl || typeof document === 'undefined') {
    return noopHandle;
  }

  // Tear down any previous instance mounted on the same container
  const existing = MOUNTED_INSTANCES.get(containerEl);
  if (existing) {
    existing.destroy();
  }

  ensureTypographyStyles();

  const motionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reduced =
    options.reducedMotion !== undefined
      ? Boolean(options.reducedMotion)
      : Boolean(motionQuery && motionQuery.matches);
  const { text, subtitle, showSubtitle } = resolveHeadlineCopy(containerEl, options);
  const pixelRadius = typeof options.pixelRadius === 'number' ? options.pixelRadius : 0.54;

  // Build semantic DOM structure matching act1Hero.js direct-child contract
  containerEl.innerHTML = '';
  containerEl.dataset.kinHeadlineMounted = 'true';

  const trackEl = document.createElement('div');
  trackEl.className = 'kin-headline-track';
  trackEl.setAttribute('dir', 'ltr');

  const isContainerHeading = /^H[1-6]$/.test(containerEl.tagName);
  const hasContainerLabel = Boolean(containerEl.getAttribute('aria-label'));
  if (isContainerHeading || hasContainerLabel) {
    if (!hasContainerLabel) {
      containerEl.setAttribute('aria-label', text);
    }
    trackEl.setAttribute('aria-hidden', 'true');
  } else {
    trackEl.setAttribute('role', 'heading');
    trackEl.setAttribute('aria-level', '1');
    trackEl.setAttribute('aria-label', text);
  }

  const lineEl = document.createElement('div');
  lineEl.className = 'kin-headline-line';

  const chars = Array.from(text);
  const totalChars = chars.length;
  const centerIdx = (totalChars - 1) * 0.5;
  const halfSpan = Math.max(1, centerIdx);

  const glyphs = [];

  chars.forEach((ch, idx) => {
    const gx = totalChars > 1 ? (idx - centerIdx) / halfSpan : 0; // [-1..1]

    if (ch === ' ') {
      const sp = document.createElement('span');
      sp.className = 'kin-glyph-space';
      sp.setAttribute('aria-hidden', 'true');
      sp.innerHTML = '&nbsp;';
      lineEl.appendChild(sp);
      return;
    }

    const absGx = Math.abs(gx);
    // Smooth cosine falloff across the center portrait intersection zone
    const basePixel =
      absGx <= pixelRadius
        ? clamp(Math.cos((absGx / pixelRadius) * (Math.PI * 0.5)) * 1.15, 0.58, 1)
        : 0;
    const isCenterPixel = basePixel >= 0.55;

    const glyphEl = document.createElement('span');
    glyphEl.className = 'kin-glyph';
    glyphEl.dataset.char = ch;
    glyphEl.dataset.index = String(idx);
    glyphEl.dataset.pixel = isCenterPixel ? 'true' : 'false';
    glyphEl.dataset.zone = isCenterPixel ? 'center' : 'edge';
    glyphEl.style.setProperty('--kin-px-amt', basePixel.toFixed(3));
    glyphEl.setAttribute('aria-hidden', 'true');

    const solidEl = document.createElement('span');
    solidEl.className = 'kin-glyph-solid';
    solidEl.textContent = ch;

    const pxCanvas = document.createElement('canvas');
    pxCanvas.className = 'kin-glyph-px';
    pxCanvas.setAttribute('aria-hidden', 'true');
    const pxCtx = pxCanvas.getContext('2d');

    glyphEl.appendChild(solidEl);
    glyphEl.appendChild(pxCanvas);
    lineEl.appendChild(glyphEl);

    if (!reduced) {
      solidEl.style.opacity = '0';
      pxCanvas.style.opacity = '0';
      glyphEl.style.transform = 'translate3d(0, 34px, 0) scale(0.94)';
    }

    const glyphObj = {
      el: glyphEl,
      solidEl,
      pxCanvas,
      pxCtx,
      ch,
      idx,
      gx,
      seed: idx * 31 + ch.charCodeAt(0) * 17,
      basePixel,
      isCenterPixel,
      isPixelAttr: isCenterPixel,
      currentPixel: basePixel,
      hovered: false,
      baseWidth: 0,
      widthLocked: false,
      cols: 12,
      rows: 18,
      alphaGrid: null,
      lastPaintedTick: -1,
      staggerDelay: idx * 32,
    };

    // Direct glyph hover reinforces micro-dissolve pulse cleanly
    const onEnter = () => {
      glyphObj.hovered = true;
    };
    const onLeave = () => {
      glyphObj.hovered = false;
    };
    glyphEl.addEventListener('pointerenter', onEnter, { passive: true });
    glyphEl.addEventListener('pointerleave', onLeave, { passive: true });
    glyphObj.cleanupHover = () => {
      glyphEl.removeEventListener('pointerenter', onEnter);
      glyphEl.removeEventListener('pointerleave', onLeave);
    };

    glyphs.push(glyphObj);
  });

  trackEl.appendChild(lineEl);
  containerEl.appendChild(trackEl);

  let subEl = null;
  if (showSubtitle && subtitle) {
    subEl = document.createElement('p');
    subEl.className = 'kin-headline-sub';
    subEl.setAttribute('dir', 'rtl');
    subEl.textContent = subtitle;
    if (!reduced) {
      subEl.style.opacity = '0';
      subEl.style.transform = 'translate3d(0, 14px, 0)';
    }
    containerEl.appendChild(subEl);
  }

  // Runtime animation state
  let destroyed = false;
  let paused = false;
  let inView = true;
  let rafId = 0;

  let containerWidth = containerEl.clientWidth || window.innerWidth || 1280;
  let fitScale = 1;

  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let mouseActive = false;

  let targetScroll = 0;
  let smoothScroll = 0;

  const mountTime = performance.now();
  const enterDuration = 760;

  /**
   * Measures glyph boxes, computes responsive edge-to-edge fitScale so the
   * giant display line NEVER clips horizontally on mobile or ultrawide screens,
   * and rasterizes crisp square-pixel alpha grids for every glyph.
   */
  function measureAndRasterize() {
    if (destroyed) return;

    // Release temporary hover width locks before measuring true responsive widths
    for (let i = 0; i < glyphs.length; i++) {
      if (glyphs[i].widthLocked) {
        glyphs[i].el.style.width = '';
        glyphs[i].widthLocked = false;
      }
    }

    containerWidth = containerEl.clientWidth || window.innerWidth || 1280;

    // Compute clean fit-to-width scale without altering individual glyph transforms
    const prevTransform = lineEl.style.transform;
    lineEl.style.transform = 'none';
    const naturalLineWidth = lineEl.scrollWidth || lineEl.getBoundingClientRect().width;
    lineEl.style.transform = prevTransform;

    if (naturalLineWidth > 0 && containerWidth > 0) {
      const maxWidth = containerWidth * 0.96;
      fitScale = naturalLineWidth > maxWidth ? clamp(maxWidth / naturalLineWidth, 0.32, 1) : 1;
    } else {
      fitScale = 1;
    }

    const isCompact = containerWidth < 680;
    const targetRows =
      typeof options.pixelRows === 'number'
        ? clamp(Math.round(options.pixelRows), 10, 26)
        : isCompact
          ? 14
          : 18;

    const computedTrackFont =
      typeof window !== 'undefined' && window.getComputedStyle
        ? window.getComputedStyle(trackEl).fontFamily
        : '';
    const rasterFont = `'JetBrains Mono', ${computedTrackFont || "'Inter', system-ui, sans-serif"}`;

    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      // Use CSSOM offsetWidth/offsetHeight (immune to CSS transforms on lineEl or g.el)
      let unscaledW = g.el.offsetWidth;
      let unscaledH = g.el.offsetHeight;
      if (!(unscaledW > 4 && unscaledH > 4)) {
        const rect = g.el.getBoundingClientRect();
        unscaledW = rect.width;
        unscaledH = rect.height;
      }

      g.baseWidth = unscaledW;
      const aspect =
        unscaledW > 4 && unscaledH > 4 ? unscaledW / unscaledH : fallbackCharAspect(g.ch);

      const rows = targetRows;
      const cols = clamp(Math.round(rows * aspect), 6, 24);

      g.cols = cols;
      g.rows = rows;
      g.pxCanvas.width = cols;
      g.pxCanvas.height = rows;
      g.alphaGrid = sampleGlyphAlphaGrid(g.ch, cols, rows, rasterFont);
      g.lastPaintedTick = -1;
    }

    // Immediate synchronous paint so first frame is already razor-sharp
    applyFrame(performance.now(), true);
  }

  /**
   * Applies one frame of kinetic entrance, pointer-proximity pixelation/dissolve,
   * and scroll-linked outward separation.
   */
  function applyFrame(now, forceRepaint = false) {
    if (destroyed) return;

    const elapsed = now - mountTime;

    // Smoothly interpolate pointer and scroll state
    const lerpRate = reduced ? 1 : 0.14;
    smoothMouseX += (targetMouseX - smoothMouseX) * lerpRate;
    smoothMouseY += (targetMouseY - smoothMouseY) * lerpRate;
    smoothScroll += (targetScroll - smoothScroll) * (reduced ? 1 : 0.16);

    // Subtle global depth parallax behind Einstein's 3D portrait
    const globalMouseX = mouseActive && !reduced ? -smoothMouseX * 10 : 0;
    const globalMouseY = mouseActive && !reduced ? -smoothMouseY * 6 : 0;
    lineEl.style.transform = `translate3d(${globalMouseX.toFixed(2)}px, ${globalMouseY.toFixed(
      2
    )}px, 0) scale(${fitScale.toFixed(4)})`;

    // Outward horizontal separation range as user scrolls down toward Act II
    const spreadX = Math.min(118, containerWidth * 0.088);
    // ~12.5fps crisp digital pixel-cadence tick for retro-architectural micro-dissolve
    const pixelTick = reduced ? 1 : Math.floor(now / 80);

    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];

      // 1. Entrance stagger progress
      let enterT = 1;
      let enterEased = 1;
      if (!reduced) {
        enterT = clamp((elapsed - g.staggerDelay) / enterDuration, 0, 1);
        enterEased = easeOutQuint(enterT);
      }

      // Brief pixel-lock materialization flash during entrance (echoing f_00 -> f_01)
      const enterPixelFlash =
        !reduced && enterT > 0.04 && enterT < 0.85 ? (1 - enterEased) * 0.62 : 0;

      // 2. Pointer proximity & hover boost
      let prox = 0;
      if (g.hovered) {
        prox = 1;
      } else if (mouseActive) {
        // Headline occupies upper-middle hero band (ny ~ -0.35); soft vertical falloff
        // lets horizontal sweeps across the hero create tactile pixel-dissolve ripples
        const dx = (smoothMouseX - g.gx) * 1.1;
        const dy = (smoothMouseY + 0.35) * 0.72;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.48) {
          const linear = 1 - dist / 0.48;
          prox = linear * linear;
        }
      }

      // 3. Target pixelation intensity [0..1]
      const scrollDissolveBoost = g.isCenterPixel ? smoothScroll * 0.28 : smoothScroll * 0.12;
      const targetPixel = clamp(
        g.basePixel + prox * 0.96 + enterPixelFlash + scrollDissolveBoost * 0.4,
        0,
        1
      );
      g.currentPixel += (targetPixel - g.currentPixel) * (reduced ? 1 : 0.24);

      // Toggle data-pixel="true" cleanly without horizontal layout-shift jitter
      const wantPixelAttr = g.currentPixel >= 0.36;
      if (wantPixelAttr !== g.isPixelAttr) {
        if (!g.isCenterPixel && wantPixelAttr && g.baseWidth > 0 && !g.widthLocked) {
          g.el.style.width = `${g.baseWidth.toFixed(2)}px`;
          g.widthLocked = true;
        }
        g.el.dataset.pixel = wantPixelAttr ? 'true' : 'false';
        g.isPixelAttr = wantPixelAttr;
        if (!g.isCenterPixel && !wantPixelAttr && g.widthLocked) {
          g.el.style.width = '';
          g.widthLocked = false;
        }
      }

      // 4. Composite transform & multiplicative opacity
      // Compose finalOpacity directly on solidEl & pxCanvas so kin-motion.css's
      // [data-pixel="true"] keyframe opacity shimmer never overrides entrance/scroll fades!
      const scrollFade =
        smoothScroll > 0.5 ? clamp(1 - ((smoothScroll - 0.5) / 0.58) * 0.82, 0.14, 1) : 1;
      const finalOpacity = clamp(enterEased * 1.45, 0, 1) * scrollFade;

      const pxAmt = g.currentPixel;
      const solidMix = pxAmt < 0.04 ? 1 : pxAmt >= 0.85 ? 0 : clamp(1 - pxAmt / 0.85, 0, 1);
      g.solidEl.style.opacity = (solidMix * finalOpacity).toFixed(3);
      g.pxCanvas.style.opacity = pxAmt < 0.03 ? '0' : (pxAmt * finalOpacity).toFixed(3);
      g.el.style.setProperty('--kin-px-amt', pxAmt.toFixed(3));

      // Repaint crisp pixel blocks only when visible and tick advanced (or forced)
      if (pxAmt >= 0.03 && (forceRepaint || g.lastPaintedTick !== pixelTick)) {
        const dissolveAmt = clamp(
          (g.isCenterPixel ? 0.34 : 0.12) + prox * 0.65 + scrollDissolveBoost + enterPixelFlash,
          0,
          1
        );
        const glitchPulse = clamp(
          prox * 0.9 +
            enterPixelFlash +
            (g.isCenterPixel ? 0.22 + 0.14 * Math.sin(now * 0.0024 + g.seed) : 0),
          0,
          1
        );
        paintGlyphPixelCanvas(g, pixelTick, dissolveAmt, glitchPulse, reduced);
        g.lastPaintedTick = pixelTick;
      }

      const enterY = (1 - enterEased) * 34;
      const enterScale = 0.94 + enterEased * 0.06;

      const scrollX = g.gx * smoothScroll * spreadX;
      const scrollY = -smoothScroll * (22 + Math.abs(g.gx) * 30);
      const scrollScale = 1 + smoothScroll * 0.045;

      let hoverX = 0;
      let hoverY = 0;
      let hoverScale = 1;
      if (!reduced && prox > 0.02) {
        const repelSign = smoothMouseX >= g.gx ? -1 : 1;
        hoverX = repelSign * prox * 4.5;
        hoverY = -prox * 5.5;
        hoverScale = 1 + prox * 0.032;
      }

      const tx = scrollX + hoverX;
      const ty = enterY + scrollY + hoverY;
      const sc = enterScale * scrollScale * hoverScale;

      g.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(
        4
      )})`;
    }

    // 5. Arabic sub-display entrance & gentle scroll lift
    if (subEl) {
      const subEnter = reduced ? 1 : easeOutCubic(clamp((elapsed - 280) / 640, 0, 1));
      const subY = (1 - subEnter) * 14 - smoothScroll * 36;
      const subOpacity = subEnter * clamp(1 - smoothScroll * 1.35, 0, 1);
      subEl.style.transform = `translate3d(0, ${subY.toFixed(2)}px, 0)`;
      subEl.style.opacity = subOpacity.toFixed(3);
    }
  }

  function loop(now) {
    if (destroyed) return;
    if (paused || !inView || document.hidden) {
      rafId = 0;
      return;
    }

    applyFrame(now, false);
    rafId = window.requestAnimationFrame(loop);
  }

  function startLoop() {
    if (destroyed || paused || !inView || document.hidden || rafId) return;
    if (reduced) {
      applyFrame(performance.now(), false);
      return;
    }
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Automatic pointer tracking on the Act I hero stage (also cleanly overridden by setMouse)
  const pointerTarget =
    options.autoPointer === false
      ? null
      : options.pointerTarget || containerEl.closest('.kin-act1, section') || containerEl;

  function onPointerMove(ev) {
    if (destroyed || !pointerTarget) return;
    const rect = pointerTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = clamp(((ev.clientX - rect.left) / rect.width) * 2 - 1, -1.2, 1.2);
    const ny = clamp(((ev.clientY - rect.top) / rect.height) * 2 - 1, -1.2, 1.2);
    if (!mouseActive) {
      smoothMouseX = nx;
      smoothMouseY = ny;
    }
    targetMouseX = nx;
    targetMouseY = ny;
    mouseActive = true;
    startLoop();
  }

  function onPointerLeave() {
    mouseActive = false;
    targetMouseX = 0;
    targetMouseY = 0;
  }

  if (pointerTarget) {
    pointerTarget.addEventListener('pointermove', onPointerMove, { passive: true });
    pointerTarget.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  // Observe container resize to keep fitScale and pixel grids exact
  let resizeObserver = null;
  let resizeTimer = 0;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measureAndRasterize();
      }, 60);
    });
    resizeObserver.observe(containerEl);
  }

  // Auto-pause rAF when scrolled off-screen
  let intersectionObserver = null;
  if (typeof IntersectionObserver === 'function') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (destroyed) return;
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(containerEl);
  }

  function onVisibilityChange() {
    if (destroyed) return;
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  function onMotionChange(ev) {
    if (destroyed) return;
    reduced = Boolean(ev.matches);
    if (reduced) {
      stopLoop();
      applyFrame(performance.now(), true);
    } else {
      startLoop();
    }
  }
  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }
  }

  // Initial measurement + re-rasterize once web fonts ('Inter', 'JetBrains Mono') finish loading
  measureAndRasterize();
  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => {
      if (!destroyed) {
        measureAndRasterize();
      }
    });
  }

  startLoop();

  const handle = {
    /**
     * Feeds normalized pointer coordinates (nx, ny in [-1, 1], center = 0,0).
     * Pass null/undefined to indicate pointer exited stage.
     */
    setMouse(nx, ny) {
      if (destroyed) return;
      if (nx === null || nx === undefined || ny === null || ny === undefined) {
        mouseActive = false;
        targetMouseX = 0;
        targetMouseY = 0;
        return;
      }
      const x = Number(nx);
      const y = Number(ny);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const clampedX = clamp(x, -1.2, 1.2);
      const clampedY = clamp(y, -1.2, 1.2);
      if (!mouseActive) {
        smoothMouseX = clampedX;
        smoothMouseY = clampedY;
      }
      targetMouseX = clampedX;
      targetMouseY = clampedY;
      mouseActive = true;
      if (reduced) {
        applyFrame(performance.now(), false);
      } else {
        startLoop();
      }
    },

    /**
     * Feeds normalized Act I scroll progress p in [0, 1] for outward letter separation.
     */
    setScroll(p) {
      if (destroyed) return;
      const val = Number(p);
      if (!Number.isFinite(val)) return;
      targetScroll = clamp(val, 0, 1.35);
      if (reduced) {
        applyFrame(performance.now(), false);
      } else {
        startLoop();
      }
    },

    /**
     * Optional manual pause/resume hook for perfGuard / orchestrator integration.
     */
    setPaused(nextPaused) {
      if (destroyed) return;
      paused = Boolean(nextPaused);
      if (paused) {
        stopLoop();
      } else {
        startLoop();
      }
    },

    /**
     * Cleans up all animation frames, observers, timers, and event listeners.
     */
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      window.clearTimeout(resizeTimer);

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
      }
      if (pointerTarget) {
        pointerTarget.removeEventListener('pointermove', onPointerMove);
        pointerTarget.removeEventListener('pointerleave', onPointerLeave);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);

      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', onMotionChange);
        } else if (typeof motionQuery.removeListener === 'function') {
          motionQuery.removeListener(onMotionChange);
        }
      }

      for (let i = 0; i < glyphs.length; i++) {
        glyphs[i].cleanupHover?.();
      }

      if (MOUNTED_INSTANCES.get(containerEl) === handle) {
        MOUNTED_INSTANCES.delete(containerEl);
      }
    },
  };

  MOUNTED_INSTANCES.set(containerEl, handle);
  return handle;
}

/**
 * Parses numeric target, decimal precision, comma grouping, and prefix/suffix
 * from a `[data-kin-count]` element cleanly.
 */
function parseCounterSpec(el) {
  const rawAttr = (el.getAttribute('data-kin-count') || '').trim();
  const rawText = (el.textContent || '').trim();
  const source = rawAttr !== '' ? rawAttr : rawText;

  const numRegex = /^([^0-9-]*?)(-?\d[\d,]*(?:\.\d+)?)(.*)$/;
  const match = source.match(numRegex);
  if (!match) {
    return null;
  }

  let parsedPrefix = match[1] || '';
  const numToken = match[2];
  let parsedSuffix = match[3] || '';

  // Preserve visual prefix/suffix from textContent when data-kin-count is a bare number
  if (rawAttr !== '' && !parsedPrefix && !parsedSuffix && rawText) {
    const textMatch = rawText.match(numRegex);
    if (textMatch) {
      parsedPrefix = textMatch[1] || '';
      parsedSuffix = textMatch[3] || '';
    }
  }

  const target = Number(numToken.replace(/,/g, ''));
  if (!Number.isFinite(target)) {
    return null;
  }

  const dotIdx = numToken.indexOf('.');
  const decimals = dotIdx >= 0 ? numToken.length - dotIdx - 1 : 0;
  const useCommas = numToken.includes(',');

  const prefix = el.dataset.kinPrefix !== undefined ? el.dataset.kinPrefix : parsedPrefix;
  const suffix = el.dataset.kinSuffix !== undefined ? el.dataset.kinSuffix : parsedSuffix;

  const attrDuration = Number(el.dataset.kinDuration);
  const duration =
    Number.isFinite(attrDuration) && attrDuration > 0
      ? attrDuration
      : clamp(780 + Math.log10(Math.abs(target) + 1) * 210, 820, 1380);

  return { target, decimals, useCommas, prefix, suffix, duration };
}

function formatCounterValue(val, spec) {
  const fixed = spec.decimals > 0 ? val.toFixed(spec.decimals) : String(Math.round(val));
  if (!spec.useCommas) {
    return `${spec.prefix}${fixed}${spec.suffix}`;
  }
  const parts = fixed.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${spec.prefix}${parts.join('.')}${spec.suffix}`;
}

/**
 * Smooth easeOutCubic numeric roll-up animation for all `[data-kin-count]`
 * stat elements inside `rootEl` (e.g., 51, 720, 42, 777).
 * Uses IntersectionObserver so below-the-fold counters in Acts II & III animate
 * cleanly as they enter the viewport, and respects prefers-reduced-motion.
 *
 * @param {HTMLElement|Document} rootEl
 * @returns {{ destroy: () => void }}
 */
export function animateCounters(rootEl) {
  if (!rootEl || typeof rootEl.querySelectorAll !== 'function') {
    return { destroy() {} };
  }

  ensureTypographyStyles();

  const elements = [];
  if (typeof rootEl.matches === 'function' && rootEl.matches('[data-kin-count]')) {
    elements.push(rootEl);
  }
  elements.push(...rootEl.querySelectorAll('[data-kin-count]'));

  if (elements.length === 0) {
    return { destroy() {} };
  }

  const reduced = prefersReducedMotion();
  const activeRafs = new Map();
  const specs = new WeakMap();
  let destroyed = false;

  function runRollUp(el) {
    if (destroyed || el.dataset.kinCounted === 'true') return;
    const spec = specs.get(el);
    if (!spec) return;

    el.dataset.kinCounted = 'true';

    if (reduced || spec.target === 0) {
      el.textContent = formatCounterValue(spec.target, spec);
      return;
    }

    const startTime = performance.now();
    const startVal = 0;

    function step(now) {
      if (destroyed) return;
      const progress = clamp((now - startTime) / spec.duration, 0, 1);
      const eased = easeOutCubic(progress);
      const current = startVal + (spec.target - startVal) * eased;
      el.textContent = formatCounterValue(current, spec);

      if (progress < 1) {
        const id = window.requestAnimationFrame(step);
        activeRafs.set(el, id);
      } else {
        activeRafs.delete(el);
        el.textContent = formatCounterValue(spec.target, spec);
      }
    }

    el.textContent = formatCounterValue(0, spec);
    const firstId = window.requestAnimationFrame(step);
    activeRafs.set(el, firstId);
  }

  const pending = [];
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const spec = parseCounterSpec(el);
    if (!spec) continue;
    specs.set(el, spec);

    if (reduced) {
      el.dataset.kinCounted = 'true';
      el.textContent = formatCounterValue(spec.target, spec);
    } else {
      pending.push(el);
    }
  }

  let observer = null;
  if (!reduced && pending.length > 0) {
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(
        (entries) => {
          if (destroyed) return;
          for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.isIntersecting) {
              observer.unobserve(entry.target);
              runRollUp(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -16px 0px' }
      );

      for (let i = 0; i < pending.length; i++) {
        observer.observe(pending[i]);
      }
    } else {
      for (let i = 0; i < pending.length; i++) {
        runRollUp(pending[i]);
      }
    }
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      activeRafs.forEach((id) => window.cancelAnimationFrame(id));
      activeRafs.clear();
    },
  };
}
