// Act III — Deep Obsidian Macro Einstein Relief + Study Telemetry + 4-Portal Deck
// Visual reference: f_04.jpg, f_05.jpg, f_06.jpg, f_07.jpg
// Exports: renderAct3MacroHtml(stats, telemetryData)

const DEFAULT_CHAPTER_BARS = [
  { ch: 1, label: 'CH1', qCount: 24, wrongInCh: 0, heightPct: 28, segments: 2, isLime: false },
  { ch: 2, label: 'CH2', qCount: 58, wrongInCh: 0, heightPct: 62, segments: 5, isLime: false },
  { ch: 3, label: 'CH3', qCount: 34, wrongInCh: 0, heightPct: 38, segments: 3, isLime: false },
  { ch: 4, label: 'CH4', qCount: 74, wrongInCh: 0, heightPct: 78, segments: 6, isLime: false },
  { ch: 5, label: 'CH5', qCount: 68, wrongInCh: 0, heightPct: 72, segments: 6, isLime: false },
  { ch: 6, label: 'CH6', qCount: 48, wrongInCh: 0, heightPct: 52, segments: 4, isLime: false },
  { ch: 7, label: 'CH7', qCount: 62, wrongInCh: 0, heightPct: 66, segments: 5, isLime: false },
  { ch: 8, label: 'CH8', qCount: 82, wrongInCh: 0, heightPct: 86, segments: 7, isLime: false },
  { ch: 9, label: 'CH9', qCount: 94, wrongInCh: 0, heightPct: 100, segments: 8, isLime: true },
  { ch: 10, label: 'CH10', qCount: 62, wrongInCh: 0, heightPct: 66, segments: 5, isLime: false }
];

function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(num, min, max) {
  const n = Number(num);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function toInt(value, fallback = 0) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

function normalizeChapterBars(rawBars) {
  const source = Array.isArray(rawBars) && rawBars.length ? rawBars : DEFAULT_CHAPTER_BARS;
  const hasAnyLime = source.some((b) => Boolean(b?.isLime ?? b?.highlight));
  let peakIdx = 0;
  let peakCount = -1;

  const mapped = source.slice(0, 10).map((bar, idx) => {
    const ch = toInt(bar?.ch, idx + 1);
    const label = bar?.label ? String(bar.label) : `CH${ch}`;
    const qCount = toInt(bar?.qCount ?? bar?.count, 0);
    const wrongInCh = toInt(bar?.wrongInCh ?? bar?.wrong, 0);
    const heightPct = clamp(bar?.heightPct ?? bar?.pct ?? 24, 18, 100);

    let segments;
    if (Array.isArray(bar?.segments)) {
      segments = clamp(bar.segments.length, 2, 8);
    } else if (typeof bar?.segments === 'number' && Number.isFinite(bar.segments)) {
      segments = clamp(Math.round(bar.segments), 1, 8);
    } else {
      segments = clamp(Math.round((heightPct / 100) * 8), 2, 8);
    }

    if (qCount > peakCount) {
      peakCount = qCount;
      peakIdx = idx;
    }

    return {
      ch,
      label,
      qCount,
      wrongInCh,
      heightPct,
      segments,
      isLime: Boolean(bar?.isLime ?? bar?.highlight)
    };
  });

  if (!hasAnyLime && mapped.length) {
    mapped[peakIdx].isLime = true;
  }
  return mapped;
}

function renderSegmentedBarCol(bar, colIdx) {
  const blocks = [];
  for (let i = 0; i < bar.segments; i++) {
    blocks.push(`<span class="kin-seg-block" style="--seg-i:${i};"></span>`);
  }

  const wrongTitle = bar.wrongInCh > 0 ? ` · ${bar.wrongInCh} أخطاء للمراجعة` : '';
  const ariaText = `${bar.label}: ${bar.qCount} سؤال${wrongTitle}`;

  return `
    <div class="kin-seg-col${bar.isLime ? ' is-lime' : ''}${bar.wrongInCh > 0 ? ' has-wrong' : ''}"
         data-ch="${bar.ch}"
         data-count="${bar.qCount}"
         style="--col-i:${colIdx}; --bar-pct:${bar.heightPct}%;"
         title="${escHtml(ariaText)}"
         aria-label="${escHtml(ariaText)}">
      <span class="kin-seg-val" aria-hidden="true">${bar.qCount}</span>
      <div class="kin-seg-stack" aria-hidden="true">
        ${blocks.join('')}
      </div>
      <span class="kin-seg-label">${escHtml(bar.label)}</span>
    </div>
  `;
}

const ARROW_LEFT_SVG = `
  <svg class="kin-arrow-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M19 12H5"/>
    <path d="m11 18-6-6 6-6"/>
  </svg>
`;

const ICONS = {
  exams: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  `,
  sabr: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
      <line x1="9" y1="7" x2="16" y2="7"/>
      <line x1="9" y1="11" x2="14" y2="11"/>
    </svg>
  `,
  studio: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>
    </svg>
  `,
  history: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
      <path d="M3 3v5h5"/>
      <path d="M12 7v5l3 2"/>
    </svg>
  `
};

export function renderAct3MacroHtml(stats = {}, telemetryData = {}) {
  const safeStats = stats && typeof stats === 'object' ? stats : {};
  const safeTelemetry = telemetryData && typeof telemetryData === 'object' ? telemetryData : {};

  const examsCount = toInt(safeStats.examsCount, 51);
  const sabrCount = toInt(safeStats.sabrCount, 606);
  const sectionsCount = toInt(safeStats.sectionsCount, 42);
  const reviewSlidesCount = toInt(safeStats.reviewSlidesCount, 65);
  const totalPool = toInt(safeStats.totalPool, 720);
  const detailedCount = toInt(safeStats.detailedCount, 777);
  const svgCount = toInt(safeStats.svgCount ?? safeStats.dynamicSvgCount, 18);
  const wrongCount = toInt(safeStats.wrongCount ?? safeTelemetry.wrongCount, 0);
  const totalAttempts = toInt(safeStats.totalAttempts ?? safeTelemetry.totalAttempts, 0);
  const rawAvg = safeStats.avgPct ?? safeTelemetry.avgPct;
  const avgPct = clamp(
    rawAvg === null || rawAvg === undefined || rawAvg === '' ? 0 : Math.round(Number(rawAvg)),
    0,
    100
  );

  const rawReadiness = safeTelemetry.readinessPct;
  const readinessFallback = totalAttempts > 0 ? avgPct : 100;
  const readinessNum =
    rawReadiness === null || rawReadiness === undefined || rawReadiness === '' || typeof rawReadiness === 'boolean'
      ? readinessFallback
      : Number(rawReadiness);
  const readinessPct = clamp(
    Number.isFinite(readinessNum) ? Math.round(readinessNum) : readinessFallback,
    0,
    100
  );
  const chartTotalQuestions = toInt(
    safeTelemetry.totalBankQuestions ?? safeStats.detailedCount ?? totalPool,
    detailedCount
  );

  const chapterBars = normalizeChapterBars(safeTelemetry.chapterBars);
  const wrongBadgeText = wrongCount > 0 ? `${wrongCount} أخطاء للمراجعة` : 'سجل نظيف ✓';

  const statusLine = safeTelemetry.statusLine
    ? String(safeTelemetry.statusLine)
    : wrongCount > 0
      ? `لديك ${wrongCount} سؤالاً محفوظاً في بنك الأخطاء الذكي جاهزة للمراجعة الفورية.`
      : totalAttempts > 0
        ? `أكملت ${totalAttempts} محاولة بمتوسط ${avgPct}% — سجل أخطائك نظيف تماماً.`
        : 'جاهز للانطلاق — كل سؤال تخطئ فيه يُحفظ تلقائياً بشرحه الكامل.';

  const historyPortalCount = wrongCount > 0 ? wrongCount : totalAttempts > 0 ? totalAttempts : detailedCount;
  const historyPortalUnit =
    wrongCount > 0
      ? 'أخطاء للمراجعة'
      : totalAttempts > 0
        ? `محاولة · ${readinessPct}% جاهزية`
        : 'شرحاً جاهزاً للمراجعة';

  return `
    <section class="kin-act3" id="kinAct3" data-kin-act="3" aria-label="الذاكرة الذكية وإحصائيات فيز 103 وبوابات المنصة">
      <!-- Sticky Full-Bleed Macro Einstein Pixel-Block Relief Backdrop -->
      <div class="kin-macro-sticky" aria-hidden="true">
        <canvas id="kinMacroCanvas" class="kin-macro-canvas"></canvas>
        <div class="kin-macro-vignette"></div>
      </div>

      <div class="kin-act3-content">
        <!-- Beat 1 (f_04 / f_07): Macro Einstein on Physical Left, Floating Editorial Memory Panel on Physical Right -->
        <div class="kin-beat kin-beat-1 kin-reveal" id="kinAct3Beat1" data-beat="1" data-side="right" dir="ltr">
          <div class="kin-memory-panel" dir="rtl">
            <div class="kin-memory-pills-top">
              <span class="kin-micro-pill kin-micro-pill-live">
                <span class="kin-pill-dot" aria-hidden="true"></span>
                <span>ذاكرة ذكية</span>
              </span>
              <span class="kin-micro-pill kin-micro-pill-ghost">تتبع تلقائي</span>
            </div>

            <h2 class="kin-beat-title">المنصة تتذكر أخطاءك، كي لا تكررها في الاختبار.</h2>
            <p class="kin-beat-sub">
              كل سؤال تخطئ فيه يُحفظ تلقائياً في بنك الأخطاء الذكي مع شرحه التفصيلي بـ KaTeX ومشغّل الفيديو التفاعلي Manim.
            </p>

            <!-- 4 Compact Dark Frosted Square Pills (matching f_04.jpg) -->
            <div class="kin-memory-grid" role="navigation" aria-label="تنقل سريع بين الأقسام">
              <button class="kin-memory-tile" data-hub-go="exams" type="button">
                <span class="kin-tile-icon">${ICONS.exams}</span>
                <span class="kin-tile-label">الاختبارات</span>
                <span class="kin-tile-meta" dir="ltr">${examsCount}</span>
              </button>

              <button class="kin-memory-tile" data-hub-go="sabr" type="button">
                <span class="kin-tile-icon">${ICONS.sabr}</span>
                <span class="kin-tile-label">سبر</span>
                <span class="kin-tile-meta" dir="ltr">${sabrCount}</span>
              </button>

              <button class="kin-memory-tile kin-memory-tile-accent" data-hub-go="studio" type="button">
                <span class="kin-tile-icon">${ICONS.studio}</span>
                <span class="kin-tile-label">اصنع محاكيك</span>
                <span class="kin-tile-meta" dir="ltr">AI</span>
              </button>

              <button class="kin-memory-tile" data-hub-go="history" type="button">
                <span class="kin-tile-icon">${ICONS.history}</span>
                <span class="kin-tile-label">سجلي</span>
                <span class="kin-tile-meta" dir="ltr">${wrongCount > 0 ? wrongCount : `${readinessPct}%`}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Beat 2 (f_06): Macro Einstein Glides Physical Right, Floating Obsidian Telemetry Dashboard on Physical Left -->
        <div class="kin-beat kin-beat-2 kin-reveal" id="kinAct3Beat2" data-beat="2" data-side="left" dir="ltr">
          <div class="kin-telemetry-stack" dir="rtl">
            <!-- Card 1: 10-Column Purple & Acid-Lime Segmented Stacked Bar Chart -->
            <article class="kin-telemetry-card kin-telemetry-chart-card" id="kinTelemetryChartCard">
              <header class="kin-tcard-head">
                <h3 class="kin-tcard-title">تغطية فصول أبو الريش (CH1–CH10)</h3>
                <span class="kin-tcard-pill">${chartTotalQuestions} سؤال</span>
              </header>

              <div class="kin-seg-chart" id="kinChapterBars" dir="ltr" role="img" aria-label="رسم بياني عمودي لتغطية أسئلة فصول أبو الريش من CH1 إلى CH10">
                ${chapterBars.map((bar, idx) => renderSegmentedBarCol(bar, idx)).join('')}
              </div>

              <footer class="kin-tcard-foot">
                <span>${sabrCount} سؤال سبر · ${detailedCount} سؤال محلول تفصيلياً</span>
              </footer>
            </article>

            <!-- Card 2: Exam Readiness KPI + Quick Launch -->
            <article class="kin-telemetry-card kin-telemetry-readiness-card" id="kinTelemetryReadinessCard">
              <header class="kin-tcard-head">
                <h3 class="kin-tcard-title">جاهزيتك للاختبار</h3>
                <span class="kin-lime-badge${wrongCount > 0 ? ' is-alert' : ''}">${escHtml(wrongBadgeText)}</span>
              </header>

              <div class="kin-readiness-body">
                <div class="kin-readiness-kpi" dir="ltr">
                  <span class="kin-kpi-num" data-kin-count="${readinessPct}">${readinessPct}</span><span class="kin-kpi-unit">%</span>
                </div>
                <p class="kin-readiness-status">${escHtml(statusLine)}</p>
                <div class="kin-readiness-meter" aria-hidden="true">
                  <span class="kin-readiness-fill" style="width:${readinessPct}%;"></span>
                </div>
              </div>

              <div class="kin-readiness-actions">
                <button class="kin-readiness-btn" data-hub-go="history" type="button">
                  <span>${wrongCount > 0 ? `مراجعة بنك الأخطاء (${wrongCount})` : 'فتح سجل أدائي والأخطاء'}</span>
                  ${ARROW_LEFT_SVG}
                </button>
              </div>
            </article>
          </div>
        </div>

        <!-- Beat 3: 4-Portal Quick Launch Hub -->
        <div class="kin-beat kin-beat-3 kin-portals-section kin-reveal" id="kinAct3Portals" data-beat="3">
          <div class="kin-portals-head">
            <span class="kin-micro-pill kin-micro-pill-live">
              <span class="kin-pill-dot" aria-hidden="true"></span>
              <span>بوابات المنصة</span>
            </span>
            <h2 class="kin-portals-title">اختر مسارك للتفوق في فيز 103</h2>
            <p class="kin-portals-sub">
              أربع بوابات تفاعلية تجمع أرشيف الاختبارات، بنك سبر المرتّب، محرك التوليد الذكي، وسجل الأخطاء.
            </p>
          </div>

          <div class="kin-portals-grid" role="navigation" aria-label="بوابات فيز 103 الرئيسية">
            <!-- Portal 1: Past Exams -->
            <button class="kin-portal-card" data-hub-go="exams" type="button">
              <div class="kin-portal-top">
                <span class="kin-portal-icon">${ICONS.exams}</span>
                <span class="kin-portal-metric">
                  <strong class="kin-portal-count" data-kin-count="${examsCount}">${examsCount}</strong>
                  <span class="kin-portal-unit">اختباراً</span>
                </span>
              </div>
              <h3 class="kin-portal-title">الاختبارات السابقة</h3>
              <p class="kin-portal-desc">
                أرشيف النصفية والنهائية (1435–1447 هـ) بالصور الأصلية المقصوصة والشرح التفصيلي ورسوم Manim.
              </p>
              <span class="kin-portal-cta">
                <span>افتح الأرشيف</span>
                ${ARROW_LEFT_SVG}
              </span>
            </button>

            <!-- Portal 2: Sabr — Abu Al-Reesh -->
            <button class="kin-portal-card" data-hub-go="sabr" type="button">
              <div class="kin-portal-top">
                <span class="kin-portal-icon">${ICONS.sabr}</span>
                <span class="kin-portal-metric">
                  <strong class="kin-portal-count" data-kin-count="${sabrCount}">${sabrCount}</strong>
                  <span class="kin-portal-unit">سؤال · ${sectionsCount} سكشن</span>
                </span>
              </div>
              <h3 class="kin-portal-title">سبر — أبو الريش</h3>
              <p class="kin-portal-desc">
                منهجية منظمة تطابق شرائح المنسّق أبو الريش (CH1–CH10) مع ${reviewSlidesCount} شريحة مراجعة وحلول نموذجية.
              </p>
              <span class="kin-portal-cta">
                <span>تصفح السكاشن</span>
                ${ARROW_LEFT_SVG}
              </span>
            </button>

            <!-- Portal 3: Build Your Smart Simulator -->
            <button class="kin-portal-card kin-portal-featured" data-hub-go="studio" type="button">
              <div class="kin-portal-top">
                <span class="kin-portal-icon">${ICONS.studio}</span>
                <span class="kin-portal-metric">
                  <strong class="kin-portal-count" data-kin-count="${svgCount}">${svgCount}</strong>
                  <span class="kin-portal-unit">رسماً ديناميكياً</span>
                </span>
              </div>
              <h3 class="kin-portal-title">اصنع محاكيك الذكي</h3>
              <p class="kin-portal-desc">
                محرك توليدي يصنع مسائل جديدة بأوزان أبو الريش مع رسومات هندسية تفاعلية وآلة كاسيو fx-991EX.
              </p>
              <span class="kin-portal-cta">
                <span>ابدأ التوليد الآن</span>
                ${ARROW_LEFT_SVG}
              </span>
            </button>

            <!-- Portal 4: Performance History & Smart Wrong Bank -->
            <button class="kin-portal-card" data-hub-go="history" type="button">
              <div class="kin-portal-top">
                <span class="kin-portal-icon">${ICONS.history}</span>
                <span class="kin-portal-metric">
                  <strong class="kin-portal-count" data-kin-count="${historyPortalCount}">${historyPortalCount}</strong>
                  <span class="kin-portal-unit">${escHtml(historyPortalUnit)}</span>
                </span>
              </div>
              <h3 class="kin-portal-title">سجل أدائي والأخطاء</h3>
              <p class="kin-portal-desc">
                تابع تطور درجاتك وتغطية الفصول وأعد التدرب فوراً على الأسئلة التي أخطأت فيها حتى تتقنها.
              </p>
              <span class="kin-portal-cta">
                <span>استعرض سجلي</span>
                ${ARROW_LEFT_SVG}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}
