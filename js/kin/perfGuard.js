/**
 * Adaptive Performance Guard for PHYS 103 Kin-OS Living Redesign.
 *
 * Exports:
 * - getAdaptivePerfProfile(): computes viewport-, hardware-, DPR-, and
 *   reduced-motion-aware budgets for particle portraits and macro relief.
 * - observeCanvasVisibility(entriesMap): shares one IntersectionObserver
 *   (threshold: 0.02) and one document visibilitychange listener so off-screen
 *   and background-tab canvases automatically pause their rAF loops.
 */

const VISIBILITY_THRESHOLD = 0.02;

function safeMatchMedia(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return Boolean(window.matchMedia(query).matches);
  } catch {
    return false;
  }
}

function getViewportWidth() {
  if (typeof window !== 'undefined' && Number.isFinite(window.innerWidth) && window.innerWidth > 0) {
    return window.innerWidth;
  }
  if (
    typeof document !== 'undefined'
    && document.documentElement
    && Number.isFinite(document.documentElement.clientWidth)
    && document.documentElement.clientWidth > 0
  ) {
    return document.documentElement.clientWidth;
  }
  return 1280;
}

function getHardwareMetrics() {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const cores = nav && Number.isFinite(nav.hardwareConcurrency) && nav.hardwareConcurrency > 0
    ? nav.hardwareConcurrency
    : null;
  const memory = nav && Number.isFinite(nav.deviceMemory) && nav.deviceMemory > 0
    ? nav.deviceMemory
    : null;
  const saveData = Boolean(nav && nav.connection && nav.connection.saveData);
  const dpr = typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio) && window.devicePixelRatio > 0
    ? window.devicePixelRatio
    : 1;

  return { cores, memory, saveData, dpr };
}

/**
 * Inspects viewport width, navigator.hardwareConcurrency, navigator.deviceMemory,
 * window.devicePixelRatio, and prefers-reduced-motion to return adaptive rendering budgets.
 *
 * @returns {{
 *   reducedMotion: boolean,
 *   isMobile: boolean,
 *   heroParticles: number,
 *   miniParticles: number,
 *   macroCols: number,
 *   macroRows: number,
 *   maxDpr: number
 * }}
 */
export function getAdaptivePerfProfile() {
  const reducedMotion = safeMatchMedia('(prefers-reduced-motion: reduce)');
  const width = getViewportWidth();
  const isCoarsePointer = safeMatchMedia('(pointer: coarse)');
  const isMobile = width <= 768 || (width <= 900 && isCoarsePointer);

  const { cores, memory, saveData, dpr } = getHardwareMetrics();

  const isVeryLowEnd = saveData
    || (cores !== null && cores <= 2)
    || (memory !== null && memory <= 2);

  const isConstrainedDesktop = isVeryLowEnd
    || (memory !== null && memory <= 4)
    || (cores !== null && cores <= 3);

  // Baseline profiles (Desktop vs Mobile)
  let heroParticles = isMobile ? 2400 : 6500;
  let miniParticles = isMobile ? 1100 : 2400;
  let macroCols = isMobile ? 64 : 112;
  let macroRows = isMobile ? 64 : 112;
  let maxDpr = isMobile ? 1.5 : 2;

  if (isMobile) {
    if (isVeryLowEnd) {
      heroParticles = 1600;
      miniParticles = 800;
      macroCols = 50;
      macroRows = 50;
      maxDpr = 1.25;
    } else if (cores !== null && cores <= 4 && memory !== null && memory <= 4 && dpr >= 3) {
      heroParticles = 2000;
      miniParticles = 950;
      macroCols = 56;
      macroRows = 56;
      maxDpr = 1.25;
    }
  } else {
    if (isVeryLowEnd) {
      heroParticles = 3200;
      miniParticles = 1400;
      macroCols = 76;
      macroRows = 76;
      maxDpr = 1.5;
    } else if (isConstrainedDesktop || width < 1024) {
      heroParticles = 4600;
      miniParticles = 1800;
      macroCols = 92;
      macroRows = 92;
      maxDpr = dpr > 2 ? 1.5 : 1.75;
    } else if (dpr > 2 && cores !== null && cores <= 4) {
      heroParticles = 5200;
      miniParticles = 2000;
      macroCols = 100;
      macroRows = 100;
      maxDpr = 1.75;
    }
  }

  // Respect prefers-reduced-motion: render a crisp static portrait quickly
  // without unnecessary overdraw or backing-store bloat.
  if (reducedMotion) {
    heroParticles = Math.min(heroParticles, isMobile ? 1800 : 4200);
    miniParticles = Math.min(miniParticles, isMobile ? 850 : 1600);
    macroCols = Math.min(macroCols, isMobile ? 56 : 96);
    macroRows = Math.min(macroRows, isMobile ? 56 : 96);
    maxDpr = Math.min(maxDpr, 1.5);
  }

  return {
    reducedMotion,
    isMobile,
    heroParticles,
    miniParticles,
    macroCols,
    macroRows,
    maxDpr
  };
}

function normalizeEntries(entriesMap) {
  const list = [];
  if (!entriesMap) return list;

  if (entriesMap instanceof Map) {
    for (const [el, onVisibleChange] of entriesMap.entries()) {
      if (el && typeof onVisibleChange === 'function') {
        list.push({ el, onVisibleChange });
      }
    }
    return list;
  }

  if (typeof entriesMap[Symbol.iterator] === 'function') {
    for (const item of entriesMap) {
      if (!item) continue;
      if (Array.isArray(item)) {
        const [el, onVisibleChange] = item;
        if (el && typeof onVisibleChange === 'function') {
          list.push({ el, onVisibleChange });
        }
      } else if (typeof item === 'object') {
        const { el, onVisibleChange } = item;
        if (el && typeof onVisibleChange === 'function') {
          list.push({ el, onVisibleChange });
        }
      }
    }
  }

  return list;
}

function isDocumentHidden() {
  if (typeof document === 'undefined') return false;
  return document.hidden === true || document.visibilityState === 'hidden';
}

function isEntryIntersecting(entry) {
  if (!entry || !entry.isIntersecting) return false;
  if (typeof entry.intersectionRatio !== 'number') return true;
  if (entry.intersectionRatio >= VISIBILITY_THRESHOLD) return true;
  // Guard for very tall sticky containers where >= 24px is actively on screen
  if (
    entry.intersectionRect
    && entry.boundingClientRect
    && entry.boundingClientRect.height > 0
    && entry.intersectionRect.height >= 24
  ) {
    return true;
  }
  return false;
}

/**
 * Sets up a single shared IntersectionObserver (threshold: 0.02) and a
 * document visibilitychange listener so any off-screen or background-tab
 * canvas automatically pauses its animation loop.
 *
 * @param {Array<{ el: Element, onVisibleChange: (isVisible: boolean) => void }> | Map<Element, (isVisible: boolean) => void>} entriesMap
 * @returns {{ destroy: () => void }}
 */
export function observeCanvasVisibility(entriesMap) {
  const normalized = normalizeEntries(entriesMap);
  if (normalized.length === 0) {
    return { destroy() {} };
  }

  let destroyed = false;
  let docHidden = isDocumentHidden();

  /** @type {Map<Element, { callbacks: Set<Function>, inViewport: boolean | null, lastNotified: boolean | null }>} */
  const records = new Map();
  for (const { el, onVisibleChange } of normalized) {
    let rec = records.get(el);
    if (!rec) {
      rec = {
        callbacks: new Set(),
        inViewport: null,
        lastNotified: null
      };
      records.set(el, rec);
    }
    rec.callbacks.add(onVisibleChange);
  }

  const notifyRecord = (rec) => {
    if (destroyed) return;
    if (!docHidden && rec.inViewport === null) return;
    const nextVisible = !docHidden && Boolean(rec.inViewport);
    if (rec.lastNotified === nextVisible) return;
    rec.lastNotified = nextVisible;
    for (const cb of rec.callbacks) {
      try {
        cb(nextVisible);
      } catch (err) {
        if (typeof console !== 'undefined' && typeof console.error === 'function') {
          console.error('[perfGuard] onVisibleChange callback error:', err);
        }
      }
    }
  };

  let observer = null;
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(
      (ioEntries) => {
        if (destroyed) return;
        docHidden = isDocumentHidden();
        for (const entry of ioEntries) {
          const rec = records.get(entry.target);
          if (!rec) continue;
          rec.inViewport = isEntryIntersecting(entry);
          notifyRecord(rec);
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: VISIBILITY_THRESHOLD
      }
    );

    for (const el of records.keys()) {
      try {
        observer.observe(el);
      } catch (err) {
        records.delete(el);
        if (typeof console !== 'undefined' && typeof console.warn === 'function') {
          console.warn('[perfGuard] Failed to observe element:', err);
        }
      }
    }
  } else {
    // Graceful fallback when IntersectionObserver is unavailable
    for (const rec of records.values()) {
      rec.inViewport = true;
      notifyRecord(rec);
    }
  }

  const handleVisibilityChange = () => {
    if (destroyed) return;
    docHidden = isDocumentHidden();
    for (const rec of records.values()) {
      notifyRecord(rec);
    }
  };

  const hasDocEvents = typeof document !== 'undefined'
    && typeof document.addEventListener === 'function';

  if (hasDocEvents) {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  // If mounted inside an already-hidden background tab, immediately pause all canvases.
  if (docHidden) {
    for (const rec of records.values()) {
      notifyRecord(rec);
    }
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (observer) {
        try {
          observer.disconnect();
        } catch {
          // ignore disconnect errors
        }
        observer = null;
      }
      if (hasDocEvents && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      records.clear();
    }
  };
}
