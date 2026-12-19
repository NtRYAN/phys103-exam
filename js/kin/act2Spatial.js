// PHYS 103 Kin-OS — Act II: Gallery-White Floating Spatial OS Stage
// Visual reference: f_02.jpg, f_03.jpg, f_08.jpg

const DEFAULT_MINI_BARS = [
  { label: 'CH4', pct: 52, isLime: false },
  { label: 'CH5', pct: 74, isLime: false },
  { label: 'CH6', pct: 46, isLime: false },
  { label: 'CH7', pct: 62, isLime: false },
  { label: 'CH8', pct: 86, isLime: false },
  { label: 'CH9', pct: 72, isLime: false },
  { label: 'CH10', pct: 92, isLime: true }
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toSafeCount(value, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

function normalizeMiniBars(rawBars) {
  const source = Array.isArray(rawBars) && rawBars.length > 0 ? rawBars.slice(-7) : [];
  const padded = source.length < 7
    ? [...DEFAULT_MINI_BARS.slice(0, 7 - source.length), ...source]
    : source;

  const bars = padded.map((item, idx) => {
    const fallback = DEFAULT_MINI_BARS[idx] || { label: `CH${idx + 4}`, pct: 55, isLime: idx === 6 };
    const rawPctVal = item?.pct;
    const rawPctNum = rawPctVal === null || rawPctVal === undefined || rawPctVal === '' ? NaN : Number(rawPctVal);
    const rawPct = Number.isFinite(rawPctNum)
      ? Math.max(0, Math.min(100, Math.round(rawPctNum)))
      : fallback.pct;
    const visualPct = Math.max(18, Math.min(100, rawPct));
    const label = typeof item?.label === 'string' && item.label.trim()
      ? item.label.trim()
      : fallback.label;
    const rawValueNum = Number(item?.rawValue);
    const hasRawCount = item?.source === 'bank' && Number.isFinite(rawValueNum) && rawValueNum >= 0;
    const tooltip = hasRawCount
      ? `${label}: ${Math.round(rawValueNum)} سؤال (${rawPct}%)`
      : `${label}: ${rawPct}%`;
    return {
      label,
      rawPct,
      visualPct,
      tooltip,
      isLime: Boolean(item?.isLime)
    };
  });

  if (!bars.some((bar) => bar.isLime) && bars.length > 0) {
    bars[bars.length - 1].isLime = true;
  }

  return bars;
}

function renderMiniBarsHtml(bars) {
  return bars
    .map((bar, idx) => {
      const limeClass = bar.isLime ? ' is-lime' : '';
      return `
        <div class="kin-mini-bar-col" data-bar-index="${idx}" title="${escapeHtml(bar.tooltip)}">
          <span
            class="kin-mini-bar${limeClass}"
            style="--bar-h:${bar.visualPct}%;height:${bar.visualPct}%;"
            data-bar-pct="${bar.rawPct}"
          ></span>
        </div>
      `;
    })
    .join('');
}

function renderSabrPreviewSvg() {
  return `
    <svg class="kin-sabr-preview-svg" viewBox="0 0 180 116" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="kinSabrBg" x1="0" y1="0" x2="180" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2e1065" />
          <stop offset="48%" stop-color="#6d28d9" />
          <stop offset="82%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#a3e635" />
        </linearGradient>
        <radialGradient id="kinSabrGlow" cx="78%" cy="26%" r="60%">
          <stop offset="0%" stop-color="#d9ff3f" stop-opacity="0.72" />
          <stop offset="55%" stop-color="#a78bfa" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#09090f" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="kinSabrArc" x1="18" y1="96" x2="162" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f5f3ff" />
          <stop offset="60%" stop-color="#a78bfa" />
          <stop offset="100%" stop-color="#d9ff3f" />
        </linearGradient>
      </defs>
      <rect width="180" height="116" fill="url(#kinSabrBg)" />
      <rect width="180" height="116" fill="url(#kinSabrGlow)" />
      <g stroke="rgba(255,255,255,0.14)" stroke-width="0.75">
        <line x1="0" y1="29" x2="180" y2="29" />
        <line x1="0" y1="58" x2="180" y2="58" />
        <line x1="0" y1="87" x2="180" y2="87" />
        <line x1="45" y1="0" x2="45" y2="116" />
        <line x1="90" y1="0" x2="90" y2="116" />
        <line x1="135" y1="0" x2="135" y2="116" />
      </g>
      <path d="M0 92 Q 46 64 92 78 T 180 62 L 180 116 L 0 116 Z" fill="rgba(9,9,15,0.34)" />
      <path d="M20 96 Q 90 10 160 92" stroke="url(#kinSabrArc)" stroke-width="2.6" stroke-dasharray="5 4" stroke-linecap="round" />
      <line x1="20" y1="96" x2="54" y2="50" stroke="#d9ff3f" stroke-width="2.2" stroke-linecap="round" />
      <circle cx="20" cy="96" r="4" fill="#f5f3ff" />
      <circle cx="90" cy="52" r="4.5" fill="#d9ff3f" />
      <circle cx="90" cy="52" r="9.5" fill="#d9ff3f" fill-opacity="0.22" />
      <circle cx="160" cy="92" r="3.5" fill="#e9e5ff" />
      <text x="14" y="21" direction="ltr" text-anchor="start" fill="rgba(245,243,255,0.9)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">CH1–CH10</text>
    </svg>
  `;
}

export function renderAct2SpatialHtml(stats = {}, telemetryData = {}) {
  const examsCount = toSafeCount(stats?.examsCount, 51);
  const sabrCount = toSafeCount(stats?.sabrCount, 606);
  const sectionsCount = toSafeCount(stats?.sectionsCount, 42);

  const miniBars = normalizeMiniBars(telemetryData?.miniBars);
  const firstBarLabel = miniBars[0]?.label || 'CH4';
  const lastBarLabel = miniBars[miniBars.length - 1]?.label || 'CH10';

  const rawReadiness = telemetryData?.readinessPct;
  const readinessNum =
    rawReadiness === null || rawReadiness === undefined || rawReadiness === '' || typeof rawReadiness === 'boolean'
      ? NaN
      : Number(rawReadiness);
  const readinessPct = Number.isFinite(readinessNum)
    ? Math.max(0, Math.min(100, Math.round(readinessNum)))
    : 100;
  const chartBadge = readinessPct > 0 ? `+${readinessPct}%` : '0%';

  const cmdPlaceholder = `ابحث في ${examsCount} اختباراً و ${sectionsCount} سكشن... (مثال: نهائي 47، CH9، مقذوفات)`;

  return `
    <section class="kin-act2" id="kinAct2" data-kin-act="2" aria-label="منصة فيز 103 المكانية">
      <div class="kin-act2-stage">
        <!-- Centered Floating Dark-Obsidian OS Screen -->
        <div class="kin-os-frame kin-reveal" data-reveal-delay="0">
          <div class="kin-os-sheen" aria-hidden="true"></div>

          <!-- Top-Left Quick Action Chips inside Frame -->
          <div class="kin-os-chips" role="group" aria-label="اختصارات المنصة السريعة">
            <button type="button" class="kin-os-chip" data-kin-action="formulas">
              <span>ملخص القوانين</span>
              <kbd class="kin-chip-key" dir="ltr">F</kbd>
            </button>
            <button type="button" class="kin-os-chip" data-kin-action="sabr">
              <span>سبر سريع</span>
              <kbd class="kin-chip-key" dir="ltr">S</kbd>
            </button>
            <button type="button" class="kin-os-chip" data-kin-action="quick-final">
              <span>محاكاة</span>
              <kbd class="kin-chip-key" dir="ltr">↵</kbd>
            </button>
          </div>

          <!-- Top Mini Pill + Refined Two-Line Headline -->
          <header class="kin-os-header">
            <div class="kin-os-pill" dir="ltr">
              <span class="kin-os-dot" aria-hidden="true"></span>
              <span>PHYS 103 OS</span>
            </div>
            <h2 class="kin-os-headline">
              <span class="kin-os-headline-primary">كل ما تحتاجه للتفوق،</span>
              <span class="kin-os-headline-secondary">في مكان واحد هادئ.</span>
            </h2>
          </header>

          <!-- Mini Live Einstein Particle Portrait Canvas -->
          <div class="kin-mini-portrait-wrap">
            <div class="kin-mini-aura" aria-hidden="true"></div>
            <canvas
              id="kinMiniCanvas"
              class="kin-mini-canvas"
              role="img"
              aria-label="بورتريه ألبرت أينشتاين الجسيمي الحي"
            ></canvas>
          </div>
        </div>

        <!-- 5 Orbiting Frosted-Glass Floating Spatial Widget Cards -->
        <div class="kin-widgets-orbit" aria-label="بطاقات الوصول السريع">
          <!-- 1. Top-Right Photo Card: Past Exams -->
          <button
            type="button"
            class="kin-widget kin-widget-exams kin-widget-tr kin-float-a kin-reveal"
            data-hub-go="exams"
            data-parallax="0.38"
            data-reveal-delay="90"
            aria-label="الاختبارات السابقة — ${examsCount} اختبار"
          >
            <div class="kin-widget-media kin-widget-media-einstein">
              <img
                src="assets/einstein-hero.png"
                alt="ألبرت أينشتاين — الاختبارات السابقة فيز 103"
                class="kin-widget-thumb"
                loading="lazy"
                decoding="async"
              />
              <span class="kin-widget-media-tint" aria-hidden="true"></span>
              <span class="kin-widget-media-tag" dir="ltr">1435–1447</span>
            </div>
            <div class="kin-widget-foot">
              <span class="kin-widget-label">الاختبارات السابقة</span>
              <span class="kin-widget-count" data-kin-count="${examsCount}">${examsCount}</span>
            </div>
          </button>

          <!-- 2. Middle-Right Pill: Casio fx-991EX -->
          <button
            type="button"
            id="heroOpenCasioBtn"
            class="kin-widget kin-widget-pill kin-widget-casio kin-widget-mr kin-float-b kin-reveal"
            data-parallax="-0.32"
            data-reveal-delay="150"
            title="فتح آلة حاسبة كاسيو fx-991EX CLASSWIZ"
          >
            <span class="kin-pill-plus" aria-hidden="true">+</span>
            <span class="kin-pill-text">آلة كاسيو <span class="kin-mono" dir="ltr">fx-991EX</span></span>
          </button>

          <!-- 3. Bottom-Right Visual Card: Sabr Abu Al-Reesh -->
          <button
            type="button"
            class="kin-widget kin-widget-sabr kin-widget-br kin-float-c kin-reveal"
            data-hub-go="sabr"
            data-parallax="0.46"
            data-reveal-delay="210"
            aria-label="سبر أبو الريش — ${sabrCount} سؤال"
          >
            <div class="kin-widget-media kin-widget-media-sabr">
              ${renderSabrPreviewSvg()}
            </div>
            <div class="kin-widget-foot">
              <span class="kin-widget-label">سبر · أبو الريش</span>
              <span class="kin-widget-count" data-kin-count="${sabrCount}">${sabrCount}</span>
            </div>
          </button>

          <!-- 4. Top-Left Analytics Bar Chart Card -->
          <button
            type="button"
            class="kin-widget kin-widget-chart kin-widget-tl kin-float-b kin-reveal"
            data-hub-go="history"
            data-parallax="-0.4"
            data-reveal-delay="120"
            aria-label="تقدّمك وتغطية الفصول — ${escapeHtml(chartBadge)}"
          >
            <div class="kin-chart-head">
              <span class="kin-chart-title">تقدّمك وتغطية الفصول</span>
              <span class="kin-chart-badge" dir="ltr">${escapeHtml(chartBadge)}</span>
            </div>
            <div
              class="kin-mini-bars"
              dir="ltr"
              role="img"
              aria-label="سبعة أعمدة لتقدّمك وتغطية الفصول"
            >
              ${renderMiniBarsHtml(miniBars)}
            </div>
            <div class="kin-mini-bars-axis" dir="ltr">
              <span>${escapeHtml(firstBarLabel)}</span>
              <span>${escapeHtml(lastBarLabel)}</span>
            </div>
          </button>

          <!-- 5. Bottom-Left Status Toast Pill: Quick Final 47-2 Sim -->
          <button
            type="button"
            id="heroQuickSimBtn"
            class="kin-widget kin-widget-toast kin-widget-bl kin-float-a kin-reveal"
            data-parallax="0.34"
            data-reveal-delay="240"
            title="بدء محاكاة الاختبار النهائي 1447 الفصل الثاني"
          >
            <span class="kin-toast-check" aria-hidden="true">✓</span>
            <span class="kin-toast-text">جاهز لمحاكاة نهائي <span class="kin-mono" dir="ltr">47-2</span></span>
          </button>
        </div>

        <!-- Bottom Floating Command / Smart Search Dock -->
        <div class="kin-cmd-dock kin-reveal" data-reveal-delay="260" role="search" aria-label="البحث الذكي والأوامر السريعة">
          <div class="kin-cmd-input-row">
            <input
              type="search"
              id="kinCmdInput"
              class="kin-cmd-input"
              role="combobox"
              placeholder="${escapeHtml(cmdPlaceholder)}"
              autocomplete="off"
              spellcheck="false"
              aria-label="ابحث في الاختبارات والسكاشن والأوامر"
              aria-controls="kinCmdResults"
              aria-autocomplete="list"
            />
          </div>
          <div
            id="kinCmdResults"
            class="kin-cmd-results"
            role="listbox"
            aria-label="نتائج البحث الذكي"
          ></div>
          <div class="kin-cmd-bar">
            <div class="kin-cmd-chips" role="group" aria-label="أوامر وأدوات سريعة">
              <button type="button" class="kin-cmd-chip" data-kin-action="formulas">
                <span class="kin-cmd-chip-plus" aria-hidden="true">+</span>
                <span>القوانين</span>
              </button>
              <button type="button" class="kin-cmd-chip" data-kin-action="casio">
                <span>كاسيو 991</span>
              </button>
              <button type="button" class="kin-cmd-chip" data-hub-go="studio">
                <span>اصنع محاكيك</span>
              </button>
            </div>
            <button
              type="button"
              id="kinCmdGoBtn"
              class="kin-cmd-go"
              title="تنفيذ البحث أو فتح النتيجة الأولى"
              aria-label="تنفيذ البحث"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}
