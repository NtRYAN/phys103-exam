/**
 * PHYS 103 — Kin-OS Scroll Director (`js/kin/scrollDirector.js`)
 *
 * Orchestrates 60fps scroll-linked choreography across the three-act Kin-OS Home:
 * - Act I  (`#kinAct1`): Normalized hero scroll progress [0..1] for portrait & kinetic headline drift
 * - Act II (`#kinAct2`): Gallery-white backdrop detection for Dynamic-Island contrast + GPU translate3d
 *                        parallax for orbiting `[data-parallax]` spatial widget cards
 * - Act III (`#kinAct3`): Beat-calibrated normalized progress [0..1] gliding the macro Einstein relief
 *                         from physical left (p=0, Beat 1) through center (p≈0.45) to right (p=0.85, Beat 2)
 * - Visibility & Reveals: IntersectionObserver for one-shot `.kin-reveal` entrances and automatic
 *                         off-screen / hidden-tab canvas pausing via `hooks.onVisibilityChange`
 *
 * Zero-leak lifecycle: respects `prefers-reduced-motion` (including live OS changes) and cleans up
 * every listener, observer, rAF handle, and inline transform on `destroy()`.
 */

const EPSILON = 0.0005;
const LERP_LAMBDA = 16; // Frame-rate independent exponential smoothing (~62ms time constant)
const DEFAULT_PARALLAX_DEPTHS = [26, -22, 32, -28, 20];

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function roundPx(value) {
  return Math.round(value * 20) / 20;
}

/**
 * Interprets flexible `[data-parallax]` values:
 * - Named presets: "slow" | "medium" | "fast"
 * - Normalized depth floats in [-2.5, 2.5]: scaled smoothly into subtle px travel (capped ±60px)
 * - Direct pixel amplitudes (|n| > 2.5): clamped safely to ±68px
 * - Bare attribute (`data-parallax` / `""` / `"true"`): balanced per-card fallback depth
 */
function parseParallaxAmplitude(raw, fallbackIndex, maxCap = 64) {
  if (raw === null || raw === undefined || raw === '' || raw === 'true') {
    return DEFAULT_PARALLAX_DEPTHS[fallbackIndex % DEFAULT_PARALLAX_DEPTHS.length];
  }
  const normalized = String(raw).trim().toLowerCase();
  if (normalized === 'false' || normalized === 'none' || normalized === '0') return 0;
  if (normalized === 'slow') return 18;
  if (normalized === 'medium') return 30;
  if (normalized === 'fast') return 44;

  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num)) {
    return DEFAULT_PARALLAX_DEPTHS[fallbackIndex % DEFAULT_PARALLAX_DEPTHS.length];
  }
  if (Math.abs(num) <= 2.5) {
    return clamp(num * 64, -maxCap, maxCap);
  }
  return clamp(num, -maxCap, maxCap);
}

function parseOptionalAxisAmplitude(raw, maxCap = 24) {
  if (raw === null || raw === undefined || raw === '') return 0;
  const num = Number.parseFloat(String(raw).trim());
  if (!Number.isFinite(num) || num === 0) return 0;
  if (Math.abs(num) <= 2.5) {
    return clamp(num * 24, -maxCap, maxCap);
  }
  return clamp(num, -maxCap, maxCap);
}

function querySection(scope, id) {
  if (scope && typeof scope.querySelector === 'function') {
    if (scope.id === id) return scope;
    const found = scope.querySelector(`#${id}`);
    if (found) return found;
  }
  return typeof document !== 'undefined' ? document.getElementById(id) : null;
}

function getHeaderProbeY() {
  if (typeof document === 'undefined') return 48;
  const headerEl =
    document.querySelector('.kin-island-bar') ||
    document.querySelector('.app-header');
  if (!headerEl) return 48;
  const rect = headerEl.getBoundingClientRect();
  if (!rect || rect.height <= 0) return 48;
  return clamp(rect.top + rect.height * 0.5, 24, 84);
}

function getResponsiveParallaxScale() {
  if (typeof window === 'undefined') return 1;
  const width = window.innerWidth || 1280;
  if (width <= 768) return 0;
  if (width <= 1040) return 0.4;
  return 1;
}

/**
 * Mounts the Kin-OS Scroll Director for the active Home DOM tree.
 *
 * @param {HTMLElement|Document} rootEl - Container holding `#kinAct1`, `#kinAct2`, `#kinAct3`
 * @param {Object} [hooks]
 * @param {(p: number) => void} [hooks.onAct1Progress] - Act I normalized progress [0..1]
 * @param {(isInView: boolean) => void} [hooks.onAct2InView] - True when Act II white canvas sits behind header island
 * @param {(p: number) => void} [hooks.onAct2Progress] - Optional Act II traversal progress [0..1]
 * @param {(p: number) => void} [hooks.onAct3Progress] - Act III progress [0..1] (Beat 1: 0, mid: 0.45, Beat 2: 0.85)
 * @param {(vis: { act1: boolean, act2: boolean, act3: boolean }) => void} [hooks.onVisibilityChange] - Off-screen canvas pause signal
 * @returns {{ destroy: () => void, scrollToAct2: () => void }}
 */
export function mountScrollDirector(rootEl, hooks = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      destroy() {},
      scrollToAct2() {},
    };
  }

  const scope = rootEl && typeof rootEl.querySelectorAll === 'function' ? rootEl : document;
  const safeHooks = hooks && typeof hooks === 'object' ? hooks : {};

  const act1El = querySection(scope, 'kinAct1');
  const act2El = querySection(scope, 'kinAct2');
  const act3El = querySection(scope, 'kinAct3');
  const beat1El = act3El ? act3El.querySelector('.kin-beat-1') : null;
  const beat2El = act3El ? act3El.querySelector('.kin-beat-2') : null;

  // Collect Act II orbiting widget cards (`[data-parallax]`) and snapshot their original inline styles
  const parallaxItems = act2El
    ? Array.from(act2El.querySelectorAll('[data-parallax]')).map((el, index) => ({
        el,
        ampY: parseParallaxAmplitude(el.getAttribute('data-parallax'), index, 60),
        ampX: parseOptionalAxisAmplitude(el.getAttribute('data-parallax-x'), 20),
        origTransform: el.style.transform,
        origWillChange: el.style.willChange,
        origVarX: el.style.getPropertyValue('--kin-parallax-x'),
        origVarY: el.style.getPropertyValue('--kin-parallax-y'),
        lastTransformStr: null,
        hasWillChange: false,
      }))
    : [];

  const revealEls = Array.from(scope.querySelectorAll('.kin-reveal'));

  // Track `prefers-reduced-motion` reactively
  const motionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reducedMotion = Boolean(motionQuery && motionQuery.matches);

  let destroyed = false;
  let rafId = null;
  let lastFrameTime = 0;
  let isFirstPass = true;
  let headerProbeY = getHeaderProbeY();
  let parallaxScale = getResponsiveParallaxScale();

  // Target & smoothed progress states
  let targetAct1 = 0;
  let targetAct2 = 0.5;
  let targetAct3 = 0;

  let curAct1 = 0;
  let curAct2 = 0.5;
  let curAct3 = 0;

  let lastEmittedAct1 = null;
  let lastEmittedAct2 = null;
  let lastEmittedAct3 = null;
  let lastAct2InView = null;

  // Section visibility state (used to pause off-screen canvases)
  const checkRoughlyVisible = (el, margin = 120) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    return rect.height > 0 && rect.bottom >= -margin && rect.top <= vh + margin;
  };

  const actVisibility = {
    act1: checkRoughlyVisible(act1El),
    act2: checkRoughlyVisible(act2El),
    act3: checkRoughlyVisible(act3El),
  };

  let lastEmittedVis = null;

  function emitVisibility(force = false) {
    if (destroyed) return;
    const hidden = Boolean(document.hidden);
    const next = hidden
      ? { act1: false, act2: false, act3: false }
      : {
          act1: actVisibility.act1,
          act2: actVisibility.act2,
          act3: actVisibility.act3,
        };

    // Keep GPU `will-change` promoted only while Act II is on-screen & motion is enabled
    syncParallaxWillChange(!hidden && actVisibility.act2 && !reducedMotion && parallaxScale > 0);

    if (
      !force &&
      lastEmittedVis &&
      lastEmittedVis.act1 === next.act1 &&
      lastEmittedVis.act2 === next.act2 &&
      lastEmittedVis.act3 === next.act3
    ) {
      return;
    }
    lastEmittedVis = next;
    if (typeof safeHooks.onVisibilityChange === 'function') {
      safeHooks.onVisibilityChange({ ...next });
    }
  }

  function syncParallaxWillChange(active) {
    for (let i = 0; i < parallaxItems.length; i++) {
      const item = parallaxItems[i];
      if (active && !item.hasWillChange) {
        item.el.style.willChange = 'transform';
        item.hasWillChange = true;
      } else if (!active && item.hasWillChange) {
        item.el.style.willChange = item.origWillChange || '';
        item.hasWillChange = false;
      }
    }
  }

  function resetParallaxTransforms() {
    for (let i = 0; i < parallaxItems.length; i++) {
      const item = parallaxItems[i];
      item.el.style.transform = item.origTransform || '';
      if (item.origVarX) {
        item.el.style.setProperty('--kin-parallax-x', item.origVarX);
      } else {
        item.el.style.removeProperty('--kin-parallax-x');
      }
      if (item.origVarY) {
        item.el.style.setProperty('--kin-parallax-y', item.origVarY);
      } else {
        item.el.style.removeProperty('--kin-parallax-y');
      }
      item.lastTransformStr = null;
    }
  }

  function applyAct2Parallax(progress2) {
    if (!parallaxItems.length) return;
    if (reducedMotion || parallaxScale <= 0) {
      if (parallaxItems.some((item) => item.lastTransformStr !== null)) {
        resetParallaxTransforms();
      }
      return;
    }

    // Centered factor in [-1, 1]: 0 when Act II sits dead-center in the viewport
    const centered = (progress2 - 0.5) * 2;
    for (let i = 0; i < parallaxItems.length; i++) {
      const item = parallaxItems[i];
      const ty = roundPx(-centered * item.ampY * parallaxScale);
      const tx = roundPx(centered * item.ampX * parallaxScale);
      const transformStr = `translate3d(${tx}px, ${ty}px, 0)`;

      if (item.lastTransformStr !== transformStr) {
        item.el.style.transform = transformStr;
        item.el.style.setProperty('--kin-parallax-x', `${tx}px`);
        item.el.style.setProperty('--kin-parallax-y', `${ty}px`);
        item.lastTransformStr = transformStr;
      }
    }
  }

  /**
   * Batched DOM read phase — computes normalized [0..1] progress for Acts I–III
   * and whether Act II's gallery-white backdrop is currently behind the Dynamic-Island header.
   */
  function measureScrollTargets() {
    const vh = Math.max(1, window.innerHeight || 800);

    // Act I: 0 at page top, 1 when hero has scrolled fully past top edge
    if (act1El) {
      const r1 = act1El.getBoundingClientRect();
      const denom1 = Math.max(1, r1.height || vh);
      targetAct1 = clamp(-r1.top / denom1, 0, 1);
    } else {
      targetAct1 = 0;
    }

    // Act II: 0 entering viewport bottom, 0.5 dead-center, 1 exiting top
    let act2InView = false;
    if (act2El) {
      const r2 = act2El.getBoundingClientRect();
      const totalTravel2 = Math.max(1, vh + r2.height);
      targetAct2 = clamp((vh - r2.top) / totalTravel2, 0, 1);
      act2InView = r2.height > 0 && r2.top <= headerProbeY && r2.bottom >= headerProbeY;
    } else {
      targetAct2 = 0.5;
    }

    // Act III: Beat-calibrated progress [0..1]
    //   Beat 1 centered  -> p = 0.00 (macro Einstein anchored physical left)
    //   Mid Beat 1 -> 2  -> p = 0.45 (dramatic full-bleed center dissolution)
    //   Beat 2 centered  -> p = 0.85 (macro Einstein anchored physical right beside telemetry)
    //   Beat 3 / bottom  -> p = 0.85..1.00 (remains cleanly parked right)
    if (act3El) {
      if (beat1El && beat2El) {
        const rb1 = beat1El.getBoundingClientRect();
        const rb2 = beat2El.getBoundingClientRect();
        const b1Center = rb1.top + rb1.height * 0.5;
        const b2Center = rb2.top + rb2.height * 0.5;
        const span = b2Center - b1Center;

        if (span > 40) {
          const vpCenter = vh * 0.5;
          const rawT = (vpCenter - b1Center) / span;
          if (rawT <= 0) {
            targetAct3 = 0;
          } else if (rawT <= 1) {
            // Smooth monotonic quadratic passing through (0, 0), (0.5, 0.45), (1, 0.85)
            targetAct3 = clamp(0.95 * rawT - 0.1 * rawT * rawT, 0, 0.85);
          } else {
            targetAct3 = clamp(0.85 + (rawT - 1) * 0.35, 0.85, 1);
          }
        } else {
          const r3 = act3El.getBoundingClientRect();
          const scrollable = r3.height - vh;
          targetAct3 =
            scrollable > 40
              ? clamp(-r3.top / scrollable, 0, 1)
              : clamp((vh - r3.top) / Math.max(1, vh + r3.height), 0, 1);
        }
      } else {
        const r3 = act3El.getBoundingClientRect();
        const scrollable = r3.height - vh;
        targetAct3 =
          scrollable > 40
            ? clamp(-r3.top / scrollable, 0, 1)
            : clamp((vh - r3.top) / Math.max(1, vh + r3.height), 0, 1);
      }
    } else {
      targetAct3 = 0;
    }

    // Fallback visibility sync when IntersectionObserver is unavailable
    if (!actObserver) {
      const next1 = checkRoughlyVisible(act1El);
      const next2 = checkRoughlyVisible(act2El);
      const next3 = checkRoughlyVisible(act3El);
      if (
        actVisibility.act1 !== next1 ||
        actVisibility.act2 !== next2 ||
        actVisibility.act3 !== next3
      ) {
        actVisibility.act1 = next1;
        actVisibility.act2 = next2;
        actVisibility.act3 = next3;
        emitVisibility();
      }
    }

    return act2InView;
  }

  function flushWritePhase(act2InView) {
    if (act2InView !== lastAct2InView) {
      lastAct2InView = act2InView;
      if (typeof safeHooks.onAct2InView === 'function') {
        safeHooks.onAct2InView(act2InView);
      }
    }

    if (lastEmittedAct1 === null || Math.abs(curAct1 - lastEmittedAct1) >= EPSILON) {
      lastEmittedAct1 = curAct1;
      if (typeof safeHooks.onAct1Progress === 'function') {
        safeHooks.onAct1Progress(curAct1);
      }
    }

    const act2Changed =
      lastEmittedAct2 === null || Math.abs(curAct2 - lastEmittedAct2) >= EPSILON;
    if (act2Changed) {
      lastEmittedAct2 = curAct2;
      if (typeof safeHooks.onAct2Progress === 'function') {
        safeHooks.onAct2Progress(curAct2);
      }
    }
    if (act2Changed || isFirstPass) {
      applyAct2Parallax(curAct2);
    }

    if (lastEmittedAct3 === null || Math.abs(curAct3 - lastEmittedAct3) >= EPSILON) {
      lastEmittedAct3 = curAct3;
      if (typeof safeHooks.onAct3Progress === 'function') {
        safeHooks.onAct3Progress(curAct3);
      }
    }
  }

  function tick(now) {
    rafId = null;
    if (destroyed) return;

    const act2InView = measureScrollTargets();

    if (isFirstPass || reducedMotion || document.hidden) {
      curAct1 = targetAct1;
      curAct2 = targetAct2;
      curAct3 = targetAct3;
      flushWritePhase(act2InView);
      isFirstPass = false;
      lastFrameTime = now;
      return;
    }

    const dt = lastFrameTime > 0 ? clamp((now - lastFrameTime) / 1000, 0.001, 0.05) : 1 / 60;
    lastFrameTime = now;

    const alpha = 1 - Math.exp(-LERP_LAMBDA * dt);
    curAct1 += (targetAct1 - curAct1) * alpha;
    curAct2 += (targetAct2 - curAct2) * alpha;
    curAct3 += (targetAct3 - curAct3) * alpha;

    const d1 = Math.abs(targetAct1 - curAct1);
    const d2 = Math.abs(targetAct2 - curAct2);
    const d3 = Math.abs(targetAct3 - curAct3);

    const settled = d1 < EPSILON && d2 < EPSILON && d3 < EPSILON;
    if (settled) {
      curAct1 = targetAct1;
      curAct2 = targetAct2;
      curAct3 = targetAct3;
    }

    flushWritePhase(act2InView);

    // Continue rAF only while easing to rest; zero CPU usage when scroll is idle
    if (!settled) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastFrameTime = 0;
    }
  }

  function scheduleTick() {
    if (destroyed || rafId !== null) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function onScroll() {
    scheduleTick();
  }

  function onResize() {
    headerProbeY = getHeaderProbeY();
    parallaxScale = getResponsiveParallaxScale();
    if (parallaxScale <= 0) {
      resetParallaxTransforms();
      syncParallaxWillChange(false);
    } else {
      syncParallaxWillChange(!document.hidden && actVisibility.act2 && !reducedMotion);
    }
    // Force re-application of parallax with updated responsive scale
    lastEmittedAct2 = null;
    scheduleTick();
  }

  function onDocVisibilityChange() {
    emitVisibility();
    if (!document.hidden) {
      lastFrameTime = 0;
      scheduleTick();
    } else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function revealAllImmediately() {
    for (let i = 0; i < revealEls.length; i++) {
      revealEls[i].classList.add('is-visible');
    }
  }

  // IntersectionObserver #1: Smooth one-shot `.kin-reveal` entrances
  let revealObserver = null;
  if (revealEls.length > 0) {
    if (reducedMotion || typeof window.IntersectionObserver !== 'function') {
      revealAllImmediately();
    } else {
      const vh = window.innerHeight || 800;
      revealObserver = new window.IntersectionObserver(
        (entries) => {
          if (destroyed) return;
          for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          }
        },
        {
          root: null,
          rootMargin: '0px 0px -5% 0px',
          threshold: 0.02,
        }
      );

      for (let i = 0; i < revealEls.length; i++) {
        const el = revealEls[i];
        if (el.classList.contains('is-visible')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 && rect.top < vh * 0.96 && rect.bottom > 0) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      }
    }
  }

  // IntersectionObserver #2: Act I / II / III viewport visibility for canvas auto-pausing
  let actObserver = null;
  const actMap = new Map();
  if (act1El) actMap.set(act1El, 'act1');
  if (act2El) actMap.set(act2El, 'act2');
  if (act3El) actMap.set(act3El, 'act3');

  if (actMap.size > 0 && typeof window.IntersectionObserver === 'function') {
    actObserver = new window.IntersectionObserver(
      (entries) => {
        if (destroyed) return;
        let changed = false;
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const key = actMap.get(entry.target);
          if (key && actVisibility[key] !== entry.isIntersecting) {
            actVisibility[key] = entry.isIntersecting;
            changed = true;
          }
        }
        if (changed) {
          emitVisibility();
        }
      },
      {
        root: null,
        rootMargin: '120px 0px 120px 0px',
        threshold: 0.01,
      }
    );
    actMap.forEach((_, el) => actObserver.observe(el));
  }

  function onMotionChange(event) {
    reducedMotion = Boolean(event.matches);
    if (reducedMotion) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resetParallaxTransforms();
      syncParallaxWillChange(false);
      revealAllImmediately();
      if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
      }
      // Snap progress hooks cleanly without damped glide
      const act2InView = measureScrollTargets();
      curAct1 = targetAct1;
      curAct2 = targetAct2;
      curAct3 = targetAct3;
      flushWritePhase(act2InView);
    } else {
      syncParallaxWillChange(!document.hidden && actVisibility.act2 && parallaxScale > 0);
      lastEmittedAct2 = null;
      scheduleTick();
    }
  }

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });
  document.addEventListener('visibilitychange', onDocVisibilityChange);

  // Run initial synchronous sync so canvases, header contrast, and parallax start accurate on frame 1
  emitVisibility(true);
  tick(typeof performance !== 'undefined' ? performance.now() : Date.now());

  function scrollToAct2() {
    if (destroyed) return;
    const targetEl = act2El || querySection(scope, 'kinAct2');
    const behavior = reducedMotion ? 'auto' : 'smooth';
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const targetY = Math.max(0, Math.round(window.scrollY + rect.top));
      window.scrollTo({ top: targetY, behavior });
    } else {
      window.scrollTo({ top: Math.round(window.innerHeight || 800), behavior });
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;

    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    document.removeEventListener('visibilitychange', onDocVisibilityChange);

    if (motionQuery) {
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', onMotionChange);
      } else if (typeof motionQuery.removeListener === 'function') {
        motionQuery.removeListener(onMotionChange);
      }
    }

    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (actObserver) {
      actObserver.disconnect();
      actObserver = null;
    }

    // Reset Dynamic-Island light backdrop cleanly if leaving Home while scrolled over Act II
    if (lastAct2InView && typeof safeHooks.onAct2InView === 'function') {
      try {
        safeHooks.onAct2InView(false);
      } catch (_) {
        // Ignore teardown callback errors
      }
    }

    resetParallaxTransforms();
    syncParallaxWillChange(false);
    actMap.clear();
    parallaxItems.length = 0;
    revealEls.length = 0;
  }

  return {
    destroy,
    scrollToAct2,
  };
}
