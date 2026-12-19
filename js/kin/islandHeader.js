/**
 * Kin-OS Floating Dynamic-Island Header Controller (`js/kin/islandHeader.js`)
 *
 * Drives the floating Dynamic-Island top pill bar:
 *  - Live 24-hour ticking clock (`HH:MM:SS` in JetBrains Mono) updated every 1000ms
 *  - Context-aware live platform status telemetry in `#islandStatusText` + `#islandLiveDot`
 *    (cycles curated PHYS 103 telemetry on dashboard views, or tracks live exam title/progress)
 *  - Adaptive contrast (`setLightBackdrop(isLight)`) when crossing Act II's gallery-white canvas
 *  - 100% preservation of all existing `app.js` header IDs & event bindings:
 *    `#brandHomeBtn`, `#hnavHomeBtn`, `#hnavHomeIcon`, `#hnavHomeLabel`, `[data-hnav]`,
 *    `#openFormulasBtn`, `#openCalcBtn`, `#themeToggleBtn`, `#themeIcon`
 */

let activeInstance = null;

const DEFAULT_STATS = {
  examsCount: 51,
  sabrCount: 606,
  sectionsCount: 42,
  detailedCount: 777
};

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatWallClock(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

function formatDurationClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600) % 100;
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`;
}

function truncateText(text, maxLen = 24) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

function prefersReducedMotion() {
  try {
    return typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function buildSectionTelemetry(mainSection, stats, customHomeItems) {
  const exams = Number(stats.examsCount) || DEFAULT_STATS.examsCount;
  const sabr = Number(stats.sabrCount) || DEFAULT_STATS.sabrCount;
  const sections = Number(stats.sectionsCount) || DEFAULT_STATS.sectionsCount;
  const detailed = Number(stats.detailedCount) || DEFAULT_STATS.detailedCount;

  if (mainSection === 'exams') {
    return [
      `${exams} اختبار سابق · 1435–1447 هـ`,
      `${detailed} شرح تفاعلي`,
      'فيز 103 نشط'
    ];
  }
  if (mainSection === 'sabr') {
    return [
      `بنك سبر · ${sections} سكشن`,
      `${sabr} سؤال بأسلوب أبو الريش`,
      '65 شريحة مراجعة'
    ];
  }
  if (mainSection === 'studio') {
    return [
      'استوديو اصنع محاكيك',
      'توليد فوري · أسلوب أبو الريش',
      '18 رسماً هندسياً ديناميكياً'
    ];
  }
  if (mainSection === 'history') {
    return [
      'سجل الأداء وبنك الأخطاء',
      'تتبع تلقائي لنقاط الضعف',
      'فيز 103 نشط'
    ];
  }

  if (Array.isArray(customHomeItems) && customHomeItems.length > 0) {
    return customHomeItems.filter((item) => typeof item === 'string' && item.trim().length > 0);
  }

  return [
    'فيز 103 نشط',
    `${detailed} شرح تفاعلي`,
    'أسلوب أبو الريش',
    `${exams} اختبار سابق`,
    `${sections} سكشن سبر`,
    'كاسيو fx-991EX جاهزة'
  ];
}

function extractExamTelemetry(meta, getSession) {
  const session = (meta && (meta.session || meta))
    || (typeof getSession === 'function' ? getSession() : null);

  if (session && typeof session === 'object') {
    const rawTitle = session.shortTitle || session.title || '';
    const total = Number(session.totalQuestions ?? session.questions?.length ?? 0);
    const curIdx = Number(session.currentIndex ?? 0);
    const currentNum = total > 0 ? Math.min(total, Math.max(1, curIdx + 1)) : 0;
    const answeredCount = typeof session.answeredCount === 'number'
      ? session.answeredCount
      : (session.answers && typeof session.answers === 'object'
        ? Object.keys(session.answers).length
        : null);

    const shortTitle = truncateText(rawTitle, 20);
    if (shortTitle && total > 0) {
      return {
        text: `${shortTitle} · س ${currentNum}/${total}`,
        fullTitle: answeredCount !== null
          ? `${rawTitle} — السؤال ${currentNum} من ${total} (مُجاب: ${answeredCount})`
          : `${rawTitle} — السؤال ${currentNum} من ${total}`
      };
    }
    if (total > 0) {
      return {
        text: `اختبار نشط · س ${currentNum}/${total}`,
        fullTitle: `اختبار نشط — السؤال ${currentNum} من ${total}`
      };
    }
    if (shortTitle) {
      return {
        text: shortTitle,
        fullTitle: rawTitle
      };
    }
  }

  // Fallback: inspect live rendered exam DOM when app.js only passes (view, mainSection, theme)
  if (typeof document !== 'undefined') {
    const titleEl = document.querySelector('#appRoot .exam-topbar-info h2, #appRoot [data-exam-title]');
    const qBadgeEl = document.querySelector('#appRoot .q-num-badge');
    const dots = document.querySelectorAll('#appRoot .q-dot');

    const domTitle = titleEl?.textContent?.trim() || '';
    const badgeText = qBadgeEl?.textContent?.trim() || '';
    const badgeMatch = badgeText.match(/(\d+)\s*من\s*(\d+)/);

    let progressPart = '';
    if (badgeMatch) {
      progressPart = `س ${badgeMatch[1]}/${badgeMatch[2]}`;
    } else if (dots.length > 0) {
      const answered = document.querySelectorAll('#appRoot .q-dot.answered, #appRoot .q-dot.p-correct, #appRoot .q-dot.p-wrong').length;
      progressPart = `${answered}/${dots.length}`;
    }

    const shortDomTitle = truncateText(domTitle, 20);
    if (shortDomTitle && progressPart) {
      return {
        text: `${shortDomTitle} · ${progressPart}`,
        fullTitle: `${domTitle} — ${progressPart}`
      };
    }
    if (shortDomTitle) {
      return { text: shortDomTitle, fullTitle: domTitle };
    }
    if (progressPart) {
      return { text: `اختبار نشط · ${progressPart}`, fullTitle: `اختبار نشط — ${progressPart}` };
    }
  }

  return {
    text: 'اختبار نشط · فيز 103',
    fullTitle: 'جلسة اختبار نشطة — فيز 103'
  };
}

function extractResultsTelemetry(meta, getSession) {
  const session = (meta && (meta.session || meta))
    || (typeof getSession === 'function' ? getSession() : null);

  if (session && session.results && typeof session.results.pct === 'number') {
    const grade = session.results.gradeInfo?.grade ? ` (${session.results.gradeInfo.grade})` : '';
    const text = `النتيجة ${session.results.pct}%${grade} · مراجعة الحلول`;
    return {
      text: truncateText(text, 28),
      fullTitle: session.title ? `${session.title} — ${text}` : text
    };
  }

  if (typeof document !== 'undefined') {
    const pctEl = document.querySelector('#appRoot .score-ring-pct');
    const gradeEl = document.querySelector('#appRoot .score-ring-grade');
    const pctText = pctEl?.textContent?.trim();
    const gradeText = gradeEl?.textContent?.trim();
    if (pctText) {
      const label = gradeText ? `النتيجة ${pctText} (${gradeText}) · مراجعة` : `النتيجة ${pctText} · مراجعة الحلول`;
      return { text: label, fullTitle: label };
    }
  }

  return {
    text: 'تحليل النتيجة ومراجعة الحلول',
    fullTitle: 'تحليل النتيجة ومراجعة الحلول'
  };
}

/**
 * Initialize and bind the Floating Dynamic-Island Header.
 *
 * @param {Object} [options]
 * @param {HTMLElement} [options.headerEl] - Optional root header element (defaults to `.app-header`)
 * @param {Object} [options.stats] - Live platform counts `{ examsCount, sabrCount, sectionsCount, detailedCount }`
 * @param {string[]} [options.telemetryItems] - Optional custom home telemetry rotation items
 * @param {number} [options.telemetryIntervalMs=4200] - Interval (ms) between status telemetry swaps
 * @param {'local'|'session'} [options.clockMode='local'] - Wall clock (`HH:MM:SS`) or elapsed session clock
 * @param {Function} [options.getSession] - Optional callback returning active exam session object
 * @returns {{ syncState(view, mainSection, theme, meta?): void, setLightBackdrop(isLight): void, destroy(): void }}
 */
export function initIslandHeader(options = {}) {
  // Ensure idempotency if re-initialized without explicit teardown
  if (activeInstance) {
    activeInstance.destroy();
    activeInstance = null;
  }

  const opts = options && typeof options === 'object' ? options : {};
  const stats = { ...DEFAULT_STATS, ...(opts.stats || {}) };
  const telemetryIntervalMs = Math.max(1800, Number(opts.telemetryIntervalMs) || 4200);
  const clockMode = opts.clockMode === 'session' ? 'session' : 'local';
  const getSession = typeof opts.getSession === 'function'
    ? opts.getSession
    : (typeof opts.getExamSession === 'function' ? opts.getExamSession : null);

  const hasDoc = typeof document !== 'undefined';
  const hasWin = typeof window !== 'undefined';

  const headerEl = opts.headerEl || (hasDoc ? document.querySelector('.app-header') : null);
  const islandBarEl = headerEl
    ? (headerEl.querySelector('.kin-island-bar') || headerEl.querySelector('.header-inner'))
    : null;
  const navEl = hasDoc ? document.getElementById('headerNav') : null;
  const brandHomeBtn = hasDoc ? document.getElementById('brandHomeBtn') : null;

  const injectedNodes = [];
  let addedHeaderClass = false;
  let addedBarClass = false;

  if (headerEl && !headerEl.classList.contains('kin-island-header')) {
    headerEl.classList.add('kin-island-header');
    addedHeaderClass = true;
  }
  if (islandBarEl && !islandBarEl.classList.contains('kin-island-bar')) {
    islandBarEl.classList.add('kin-island-bar');
    addedBarClass = true;
  }

  // Bind existing island telemetry elements from index.html; only inject missing ones
  // without touching, cloning, or re-parenting ANY existing app.js buttons.
  let clockEl = hasDoc ? document.getElementById('islandClock') : null;
  let liveDotEl = hasDoc ? document.getElementById('islandLiveDot') : null;
  let statusTextEl = hasDoc ? document.getElementById('islandStatusText') : null;

  if (hasDoc && islandBarEl && (!clockEl || !liveDotEl || !statusTextEl)) {
    const capsule = document.createElement('div');
    capsule.className = 'kin-island-telemetry';
    capsule.setAttribute('aria-label', 'حالة المنصة المباشرة');

    if (!clockEl) {
      clockEl = document.createElement('time');
      clockEl.id = 'islandClock';
      clockEl.className = 'kin-island-clock';
      clockEl.setAttribute('dir', 'ltr');
      clockEl.setAttribute('aria-live', 'off');
      capsule.appendChild(clockEl);
    }

    const statusWrap = document.createElement('div');
    statusWrap.className = 'kin-island-status';

    if (!liveDotEl) {
      liveDotEl = document.createElement('span');
      liveDotEl.id = 'islandLiveDot';
      liveDotEl.className = 'kin-live-dot kin-island-live-dot';
      liveDotEl.setAttribute('aria-hidden', 'true');
      statusWrap.appendChild(liveDotEl);
    }

    if (!statusTextEl) {
      statusTextEl = document.createElement('span');
      statusTextEl.id = 'islandStatusText';
      statusTextEl.className = 'kin-status-text kin-island-status-text';
      statusWrap.appendChild(statusTextEl);
    }

    if (statusWrap.childNodes.length > 0) {
      capsule.appendChild(statusWrap);
    }

    if (capsule.childNodes.length > 0) {
      if (navEl && navEl.parentNode === islandBarEl) {
        islandBarEl.insertBefore(capsule, navEl);
      } else if (brandHomeBtn && brandHomeBtn.parentNode === islandBarEl) {
        brandHomeBtn.insertAdjacentElement('afterend', capsule);
      } else {
        islandBarEl.appendChild(capsule);
      }
      injectedNodes.push(capsule);
    }
  }

  if (clockEl) {
    if (!clockEl.hasAttribute('dir')) clockEl.setAttribute('dir', 'ltr');
    clockEl.setAttribute('aria-live', 'off');
  }

  // Internal state
  let destroyed = false;
  let clockTimeoutId = null;
  let telemetryIntervalId = null;
  let swapTimeoutId = null;
  let domSyncRafId = null;
  let scrollRafId = null;

  const startedAtMs = Date.now();
  let lastClockText = '';
  let lastStatusText = '';
  let currentView = 'dashboard';
  let currentSection = 'home';
  let currentTheme = hasDoc
    ? (document.documentElement.getAttribute('data-theme') || 'dark')
    : 'dark';
  let currentMeta = null;
  let hasSyncedOnce = false;
  let isLightBackdrop = false;

  let telemetryPool = buildSectionTelemetry('home', stats, opts.telemetryItems);
  let telemetryIndex = 0;

  // ================= LIVE CLOCK (1000ms) =================
  function renderClockNow() {
    if (destroyed || !clockEl) return;
    const formatted = clockMode === 'session'
      ? formatDurationClock((Date.now() - startedAtMs) / 1000)
      : formatWallClock(new Date());

    if (formatted !== lastClockText) {
      clockEl.textContent = formatted;
      if (clockEl.tagName === 'TIME') {
        clockEl.setAttribute('datetime', formatted);
      }
      lastClockText = formatted;
    }
  }

  function clearClockTimer() {
    if (clockTimeoutId !== null) {
      clearTimeout(clockTimeoutId);
      clockTimeoutId = null;
    }
  }

  function scheduleNextClockTick() {
    clearClockTimer();
    if (destroyed || !hasWin) return;
    if (hasDoc && document.hidden) return;

    // Align smoothly to wall-clock second boundary so ticks stay crisp at 1000ms without skipping
    const msRemaining = 1000 - (Date.now() % 1000);
    const delay = Math.min(1000, Math.max(80, msRemaining + 10));

    clockTimeoutId = window.setTimeout(() => {
      clockTimeoutId = null;
      if (destroyed) return;
      renderClockNow();
      scheduleNextClockTick();
    }, delay);
  }

  // ================= LIVE STATUS TELEMETRY =================
  function setDotMode(mode) {
    if (!liveDotEl) return;
    liveDotEl.dataset.state = mode;
    liveDotEl.dataset.mode = mode;
    liveDotEl.classList.toggle('is-exam', mode === 'exam');
    liveDotEl.classList.toggle('is-results', mode === 'results');
    liveDotEl.classList.toggle('is-live', mode === 'live');
  }

  function writeStatusText(nextText, fullTitle, animate = false) {
    if (destroyed || !statusTextEl) return;
    const cleanText = String(nextText || '').trim();
    if (!cleanText) return;

    if (fullTitle) {
      statusTextEl.title = fullTitle;
    } else {
      statusTextEl.removeAttribute('title');
    }

    if (cleanText === lastStatusText) return;
    lastStatusText = cleanText;

    if (swapTimeoutId !== null) {
      clearTimeout(swapTimeoutId);
      swapTimeoutId = null;
    }

    if (!animate || prefersReducedMotion()) {
      statusTextEl.classList.remove('is-swapping');
      statusTextEl.textContent = cleanText;
      return;
    }

    statusTextEl.classList.add('is-swapping');
    swapTimeoutId = window.setTimeout(() => {
      swapTimeoutId = null;
      if (destroyed || !statusTextEl) return;
      statusTextEl.textContent = cleanText;
      statusTextEl.classList.remove('is-swapping');
    }, 200);
  }

  function stopTelemetryCycle() {
    if (telemetryIntervalId !== null) {
      clearInterval(telemetryIntervalId);
      telemetryIntervalId = null;
    }
  }

  function startTelemetryCycle() {
    stopTelemetryCycle();
    if (destroyed || !hasWin) return;
    if (hasDoc && document.hidden) return;
    if (currentView !== 'dashboard') return;
    if (!telemetryPool.length || telemetryPool.length < 2) return;

    telemetryIntervalId = window.setInterval(() => {
      if (destroyed || (hasDoc && document.hidden) || currentView !== 'dashboard') return;
      telemetryIndex = (telemetryIndex + 1) % telemetryPool.length;
      writeStatusText(telemetryPool[telemetryIndex], '', true);
    }, telemetryIntervalMs);
  }

  function refreshActiveStatus(animate = false) {
    if (destroyed) return;

    if (domSyncRafId !== null && hasWin && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(domSyncRafId);
      domSyncRafId = null;
    }

    if (currentView === 'exam') {
      stopTelemetryCycle();
      setDotMode('exam');
      const info = extractExamTelemetry(currentMeta, getSession);
      writeStatusText(info.text, info.fullTitle, animate);

      // If app.js invokes syncState() right before renderExamView() populates #appRoot,
      // re-read once on the next frame so the live exam title & question counter appear immediately.
      if (hasWin && typeof window.requestAnimationFrame === 'function') {
        domSyncRafId = window.requestAnimationFrame(() => {
          domSyncRafId = null;
          if (destroyed || currentView !== 'exam') return;
          const postInfo = extractExamTelemetry(currentMeta, getSession);
          writeStatusText(postInfo.text, postInfo.fullTitle, false);
        });
      }
      return;
    }

    if (currentView === 'results') {
      stopTelemetryCycle();
      setDotMode('results');
      const info = extractResultsTelemetry(currentMeta, getSession);
      writeStatusText(info.text, info.fullTitle, animate);

      if (hasWin && typeof window.requestAnimationFrame === 'function') {
        domSyncRafId = window.requestAnimationFrame(() => {
          domSyncRafId = null;
          if (destroyed || currentView !== 'results') return;
          const postInfo = extractResultsTelemetry(currentMeta, getSession);
          writeStatusText(postInfo.text, postInfo.fullTitle, false);
        });
      }
      return;
    }

    // Dashboard views: cycle subtle platform status telemetry
    setDotMode('live');
    const item = telemetryPool[telemetryIndex % telemetryPool.length] || 'فيز 103 نشط';
    writeStatusText(item, '', animate);
    startTelemetryCycle();
  }

  // ================= BACKDROP CONTRAST ADAPTATION =================
  function setLightBackdrop(isLight) {
    if (destroyed || !hasDoc) return;
    const light = Boolean(isLight);
    isLightBackdrop = light;

    document.body.classList.toggle('kin-over-light', light);

    if (headerEl) {
      headerEl.classList.toggle('is-light-backdrop', light);
      headerEl.classList.toggle('is-over-light', light);
      headerEl.dataset.backdrop = light ? 'light' : 'dark';
    }
    if (islandBarEl && islandBarEl !== headerEl) {
      islandBarEl.classList.toggle('is-light-backdrop', light);
      islandBarEl.classList.toggle('is-over-light', light);
      islandBarEl.dataset.backdrop = light ? 'light' : 'dark';
    }
    if (navEl) {
      navEl.classList.toggle('is-light-backdrop', light);
    }
  }

  // ================= HEADER STATE SYNC =================
  function syncState(view, mainSection, theme, meta) {
    if (destroyed) return;

    const nextView = view || 'dashboard';
    const nextSection = mainSection || 'home';
    const nextTheme = theme
      || (hasDoc ? document.documentElement.getAttribute('data-theme') : null)
      || currentTheme
      || 'dark';

    const viewChanged = !hasSyncedOnce || nextView !== currentView;
    const sectionChanged = !hasSyncedOnce || nextSection !== currentSection;
    const isHome = nextView === 'dashboard' && nextSection === 'home';

    currentView = nextView;
    currentSection = nextSection;
    currentTheme = nextTheme;
    currentMeta = meta ?? null;
    hasSyncedOnce = true;

    if (hasDoc) {
      // Coordinate full-bleed Home canvas vs. centered inner platform views
      document.body.classList.toggle('kin-home-active', isHome);

      if (headerEl) {
        headerEl.dataset.view = nextView;
        headerEl.dataset.section = nextSection;
        headerEl.dataset.theme = nextTheme;
        headerEl.classList.toggle('is-home', isHome);
        headerEl.classList.toggle('is-exam', nextView === 'exam');
        headerEl.classList.toggle('is-results', nextView === 'results');
      }
      if (islandBarEl && islandBarEl !== headerEl) {
        islandBarEl.classList.toggle('is-home', isHome);
        islandBarEl.classList.toggle('is-exam', nextView === 'exam');
        islandBarEl.classList.toggle('is-results', nextView === 'results');
      }

      // Preserve & mirror existing app.js navigation button states idempotently
      const inSubView = nextView !== 'dashboard';
      const homeBtn = document.getElementById('hnavHomeBtn');
      const homeIcon = document.getElementById('hnavHomeIcon');
      const homeLbl = document.getElementById('hnavHomeLabel');

      if (homeBtn && homeLbl) {
        homeBtn.classList.toggle('is-back', inSubView);
        if (homeIcon) homeIcon.textContent = inSubView ? '↩️' : '🏠';
        homeLbl.textContent = inSubView ? 'رجوع للمنصة' : 'الرئيسية';
      }

      document.querySelectorAll('[data-hnav]').forEach((btn) => {
        const isActive = !inSubView && btn.dataset.hnav === nextSection;
        btn.classList.toggle('active', isActive);
        if (isActive) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });

      const themeIcon = document.getElementById('themeIcon');
      if (theme && themeIcon) {
        themeIcon.textContent = nextTheme === 'dark' ? '☀️' : '🌙';
      }
    }

    // Adapt light-backdrop contrast cleanly across route/theme changes:
    // - Outside Home, light theme sits over gallery-paper background -> light backdrop
    // - Entering Home starts over Act I's obsidian stage -> dark backdrop (until scrollDirector enters Act II)
    if (!isHome) {
      setLightBackdrop(nextTheme === 'light');
    } else if (viewChanged || sectionChanged) {
      setLightBackdrop(false);
    }

    if (viewChanged || sectionChanged) {
      telemetryPool = buildSectionTelemetry(nextSection, stats, opts.telemetryItems);
      telemetryIndex = 0;
    }

    refreshActiveStatus(false);
  }

  // ================= SCROLL ELEVATION & VISIBILITY =================
  function updateScrollState() {
    scrollRafId = null;
    if (destroyed || !hasWin || !headerEl) return;
    const scrolled = (window.scrollY || window.pageYOffset || 0) > 20;
    headerEl.classList.toggle('is-scrolled', scrolled);
    if (islandBarEl && islandBarEl !== headerEl) {
      islandBarEl.classList.toggle('is-scrolled', scrolled);
    }
  }

  function onScroll() {
    if (destroyed || scrollRafId !== null || !hasWin) return;
    if (typeof window.requestAnimationFrame === 'function') {
      scrollRafId = window.requestAnimationFrame(updateScrollState);
    } else {
      updateScrollState();
    }
  }

  function onVisibilityChange() {
    if (destroyed || !hasDoc) return;
    if (document.hidden) {
      clearClockTimer();
      stopTelemetryCycle();
    } else {
      renderClockNow();
      scheduleNextClockTick();
      if (currentView === 'dashboard') {
        startTelemetryCycle();
      }
    }
  }

  // Keyboard accessibility for #brandHomeBtn (div[role="button"] in index.html)
  // Triggers native click so app.js's existing click listener handles navigation with zero duplication.
  function onBrandKeydown(e) {
    if (destroyed || !brandHomeBtn) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      brandHomeBtn.click();
    }
  }

  if (hasWin) {
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
  }
  if (hasDoc) {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  if (brandHomeBtn && brandHomeBtn.tagName !== 'BUTTON') {
    brandHomeBtn.addEventListener('keydown', onBrandKeydown);
  }

  // Start live clock & initial status telemetry immediately
  renderClockNow();
  scheduleNextClockTick();
  setDotMode('live');
  writeStatusText(telemetryPool[0] || 'فيز 103 نشط', '', false);
  startTelemetryCycle();

  // ================= CLEAN TEARDOWN =================
  function destroy() {
    if (destroyed) return;
    destroyed = true;

    clearClockTimer();
    stopTelemetryCycle();

    if (swapTimeoutId !== null) {
      clearTimeout(swapTimeoutId);
      swapTimeoutId = null;
    }
    if (domSyncRafId !== null && hasWin && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(domSyncRafId);
      domSyncRafId = null;
    }
    if (scrollRafId !== null && hasWin && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(scrollRafId);
      scrollRafId = null;
    }

    if (hasWin) {
      window.removeEventListener('scroll', onScroll);
    }
    if (hasDoc) {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.body.classList.remove('kin-over-light');
    }
    if (brandHomeBtn && brandHomeBtn.tagName !== 'BUTTON') {
      brandHomeBtn.removeEventListener('keydown', onBrandKeydown);
    }

    if (headerEl) {
      headerEl.classList.remove('is-light-backdrop', 'is-over-light', 'is-scrolled', 'is-home', 'is-exam', 'is-results');
      if (addedHeaderClass) headerEl.classList.remove('kin-island-header');
      delete headerEl.dataset.backdrop;
      delete headerEl.dataset.view;
      delete headerEl.dataset.section;
      delete headerEl.dataset.theme;
    }
    if (islandBarEl && islandBarEl !== headerEl) {
      islandBarEl.classList.remove('is-light-backdrop', 'is-over-light', 'is-scrolled', 'is-home', 'is-exam', 'is-results');
      if (addedBarClass) islandBarEl.classList.remove('kin-island-bar');
      delete islandBarEl.dataset.backdrop;
    }
    if (navEl) {
      navEl.classList.remove('is-light-backdrop');
    }
    if (statusTextEl) {
      statusTextEl.classList.remove('is-swapping');
    }
    if (liveDotEl) {
      liveDotEl.classList.remove('is-exam', 'is-results', 'is-live');
      delete liveDotEl.dataset.state;
      delete liveDotEl.dataset.mode;
    }

    // Remove ONLY nodes dynamically injected by initIslandHeader (never touch index.html nodes)
    for (const node of injectedNodes) {
      if (node && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    }
    injectedNodes.length = 0;

    if (activeInstance === controller) {
      activeInstance = null;
    }
  }

  const controller = {
    syncState,
    setLightBackdrop,
    destroy
  };

  activeInstance = controller;
  return controller;
}
