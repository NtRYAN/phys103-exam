// PHYS 103 Kin-OS Living Redesign — Home View Orchestrator
// Composes Acts I–III, mounts living particle/relief canvases, kinetic typography,
// scroll director, command dock, and guarantees leak-free teardown on view switch.

import { renderAct1HeroHtml } from './act1Hero.js';
import { renderAct2SpatialHtml } from './act2Spatial.js';
import { renderAct3MacroHtml } from './act3Macro.js';
import { mountParticlePortrait } from './particleCanvas.js';
import { mountMacroRelief } from './macroReliefCanvas.js';
import { mountKineticHeadline, animateCounters } from './kineticTypography.js';
import { mountScrollDirector } from './scrollDirector.js';
import { mountCommandDock } from './commandSearch.js';
import { getAdaptivePerfProfile } from './perfGuard.js';

/**
 * Renders the three-act Kin-OS Home HTML shell.
 *
 * @param {object} [params]
 * @param {object} [params.stats]
 * @param {object} [params.telemetryData]
 * @returns {string}
 */
export function renderKinHomeHtml(params) {
  const safe = params && typeof params === 'object' ? params : {};
  const stats = safe.stats && typeof safe.stats === 'object' ? safe.stats : {};
  const telemetryData = safe.telemetryData && typeof safe.telemetryData === 'object' ? safe.telemetryData : {};
  return `<div class="kin-home-shell">${renderAct1HeroHtml(stats)}${renderAct2SpatialHtml(stats, telemetryData)}${renderAct3MacroHtml(stats, telemetryData)}</div>`;
}

/**
 * Mounts all interactive Kin-OS Home subsystems inside `rootEl` and returns
 * a leak-free `{ destroy() }` handle that tears down every rAF loop, observer,
 * canvas renderer, and DOM listener when leaving Home.
 *
 * @param {HTMLElement} rootEl
 * @param {object} [ctx]
 * @param {object} [ctx.islandHeader]
 * @param {object} [ctx.searchCtx]
 * @param {() => void} [ctx.openFormulas]
 * @param {() => void} [ctx.openCalc]
 * @param {(section: string) => void} [ctx.navigate]
 * @param {() => void} [ctx.launchQuickFinal]
 * @returns {{ destroy: () => void }}
 */
export function mountKinHome(rootEl, ctx = {}) {
  if (!rootEl || typeof rootEl.querySelector !== 'function') {
    return { destroy() {} };
  }

  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const perf = getAdaptivePerfProfile();
  const cleanups = [];
  let destroyed = false;

  // 1. Act I Kinetic Headline & Metric Counters
  const headlineEl = rootEl.querySelector('#kinKineticHeadline');
  const kineticHeadline = headlineEl
    ? mountKineticHeadline(headlineEl, {
        reducedMotion: perf.reducedMotion
      })
    : null;

  const countersHandle = animateCounters(rootEl);

  // 2. Act I Living 3D Einstein Particle Portrait
  const heroCanvas = rootEl.querySelector('#kinHeroCanvas');
  const heroPortrait = heroCanvas
    ? mountParticlePortrait(heroCanvas, {
        mode: 'hero',
        maxParticles: perf.heroParticles,
        maxDpr: perf.maxDpr,
        reducedMotion: perf.reducedMotion,
        onPointerNormalized: (nx, ny) => {
          kineticHeadline?.setMouse?.(nx, ny);
        }
      })
    : null;

  // 3. Act II Mini Living Einstein Portrait inside Floating OS Frame
  const miniCanvas = rootEl.querySelector('#kinMiniCanvas');
  const miniPortrait = miniCanvas
    ? mountParticlePortrait(miniCanvas, {
        mode: 'mini',
        maxParticles: perf.miniParticles,
        maxDpr: perf.maxDpr,
        reducedMotion: perf.reducedMotion
      })
    : null;

  // 4. Act III Macro Architectural Pixel-Block Relief
  const macroCanvas = rootEl.querySelector('#kinMacroCanvas');
  const macroRelief = macroCanvas
    ? mountMacroRelief(macroCanvas, {
        gridCols: perf.macroCols,
        gridRows: perf.macroRows,
        maxDpr: perf.maxDpr,
        isMobile: perf.isMobile,
        reducedMotion: perf.reducedMotion,
        autoObserveVisibility: false
      })
    : null;

  // 5. Act II Floating Command / Instant Smart Search Dock
  const commandDock = mountCommandDock(rootEl, safeCtx.searchCtx || {});

  // 6. Scroll Director connecting Acts I–III progress, visibility pausing & Dynamic-Island contrast
  const scrollDirector = mountScrollDirector(rootEl, {
    onAct1Progress: (p) => {
      heroPortrait?.setScrollProgress(p);
      kineticHeadline?.setScroll?.(p);
    },
    onAct2InView: (isInView) => {
      safeCtx.islandHeader?.setLightBackdrop?.(isInView);
    },
    onAct2Progress: (p) => {
      miniPortrait?.setScrollProgress(p);
    },
    onAct3Progress: (p) => {
      macroRelief?.setScrollProgress(p);
    },
    onVisibilityChange: ({ act1, act2, act3 }) => {
      heroPortrait?.setPaused(!act1);
      kineticHeadline?.setPaused?.(!act1);
      miniPortrait?.setPaused(!act2);
      macroRelief?.setPaused(!act3);
    }
  });

  // 7. Wire Act I scroll cue (#kinScrollDownBtn)
  const scrollDownBtn = rootEl.querySelector('#kinScrollDownBtn');
  if (scrollDownBtn) {
    const onScrollDown = () => scrollDirector?.scrollToAct2?.();
    scrollDownBtn.addEventListener('click', onScrollDown);
    cleanups.push(() => scrollDownBtn.removeEventListener('click', onScrollDown));
  }

  // 8. Wire Act II quick action chips ([data-kin-action="formulas|sabr|quick-final|casio"])
  const actionButtons = rootEl.querySelectorAll('[data-kin-action]');
  actionButtons.forEach((btn) => {
    const action = btn.dataset.kinAction;
    const onActionClick = () => {
      if (action === 'formulas') {
        safeCtx.openFormulas?.();
      } else if (action === 'sabr') {
        safeCtx.navigate?.('sabr');
      } else if (action === 'quick-final') {
        safeCtx.launchQuickFinal?.();
      } else if (action === 'casio') {
        safeCtx.openCalc?.();
      }
    };
    btn.addEventListener('click', onActionClick);
    cleanups.push(() => btn.removeEventListener('click', onActionClick));
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true;

    for (let i = cleanups.length - 1; i >= 0; i--) {
      try {
        cleanups[i]();
      } catch {
        // ignore listener cleanup errors
      }
    }
    cleanups.length = 0;

    try { scrollDirector?.destroy?.(); } catch { /* ignore */ }
    try { commandDock?.destroy?.(); } catch { /* ignore */ }
    try { countersHandle?.destroy?.(); } catch { /* ignore */ }
    try { kineticHeadline?.destroy?.(); } catch { /* ignore */ }
    try { heroPortrait?.destroy?.(); } catch { /* ignore */ }
    try { miniPortrait?.destroy?.(); } catch { /* ignore */ }
    try { macroRelief?.destroy?.(); } catch { /* ignore */ }
  }

  return { destroy };
}
