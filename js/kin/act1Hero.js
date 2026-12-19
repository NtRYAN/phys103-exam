/**
 * PHYS 103 Kin-OS Living Redesign — Act I: The Living Obsidian Particle Hero
 * Pure semantic HTML builder for the full-viewport pitch-obsidian hero stage.
 */

const HEADLINE_TEXT = 'HELLO · PHYS 103';
const HEADLINE_SUBTITLE = 'أهلاً، أنا منصة فيز 103';

/**
 * Safely coerce a stat value into a non-negative integer with fallback.
 * @param {unknown} value
 * @param {number} fallback
 * @returns {number}
 */
function toSafeCount(value, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num);
}

/**
 * Escape HTML entities for safe template interpolation.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Build initial kinetic glyph spans for #kinKineticHeadline so Act I renders
 * the exact pixel-split look around Einstein's portrait even before JS hydration.
 * @param {string} text
 * @returns {string}
 */
function buildInitialHeadlineGlyphs(text) {
  const chars = [...text];
  const centerIdx = (chars.length - 1) / 2;
  const pixelRadius = 3.1;

  return chars
    .map((ch, idx) => {
      if (ch === ' ') {
        return '<span class="kin-glyph kin-glyph-space" aria-hidden="true">&nbsp;</span>';
      }
      const dist = Math.abs(idx - centerIdx);
      const isPixel = dist <= pixelRadius;
      return `<span class="kin-glyph" data-idx="${idx}"${isPixel ? ' data-pixel="true"' : ''} aria-hidden="true">${escapeHtml(ch)}</span>`;
    })
    .join('');
}

/**
 * Render the complete semantic HTML string for Act I — The Living Obsidian Particle Hero.
 *
 * Preserves legacy CTA button IDs (`#heroGoStudioBtn`, `#heroGoExamsBtn`) and
 * provides mount targets for `#kinKineticHeadline`, `#kinHeroCanvas`, and `#kinScrollDownBtn`.
 *
 * @param {object} [stats={}]
 * @param {number} [stats.examsCount=51]
 * @param {number} [stats.detailedCount=777]
 * @param {number} [stats.sectionsCount=42]
 * @returns {string}
 */
export function renderAct1HeroHtml(stats = {}) {
  const safeStats = stats && typeof stats === 'object' ? stats : {};
  const examsCount = toSafeCount(safeStats.examsCount, 51);
  const detailedCount = toSafeCount(
    safeStats.detailedCount ?? safeStats.solutionsCount ?? safeStats.totalPool,
    777
  );
  const sectionsCount = toSafeCount(
    safeStats.sectionsCount ?? safeStats.sabrSectionsCount,
    42
  );

  const initialGlyphs = buildInitialHeadlineGlyphs(HEADLINE_TEXT);

  return `
    <section
      class="kin-act1"
      id="kinAct1"
      data-kin-act="1"
      aria-label="الواجهة التفاعلية — منصة اختبارات فيز 103"
    >
      <!-- Ambient Pitch-Obsidian Depth & Subtle Lavender/Lime Rim Atmosphere -->
      <div class="kin-act1-backdrop" aria-hidden="true">
        <div class="kin-act1-glow kin-act1-glow-lavender"></div>
        <div class="kin-act1-glow kin-act1-glow-lime"></div>
        <div class="kin-act1-grid"></div>
      </div>

      <!-- Layer 1 (Behind Portrait): Full-Width Kinetic Display Headline -->
      <div class="kin-act1-headline-layer">
        <div
          id="kinKineticHeadline"
          class="kin-kinetic-headline"
          data-text="${escapeHtml(HEADLINE_TEXT)}"
          data-subtitle="${escapeHtml(HEADLINE_SUBTITLE)}"
          aria-label="${escapeHtml(HEADLINE_SUBTITLE)} — ${escapeHtml(HEADLINE_TEXT)}"
        >
          <div class="kin-headline-track" dir="ltr" aria-hidden="true">${initialGlyphs}</div>
          <p class="kin-headline-sub">${escapeHtml(HEADLINE_SUBTITLE)}</p>
        </div>
      </div>

      <!-- Layer 2 (Foreground Center): Living 3D Einstein Particle Portrait -->
      <div class="kin-act1-portrait-layer">
        <div class="kin-hero-aura" aria-hidden="true"></div>
        <canvas
          id="kinHeroCanvas"
          class="kin-hero-canvas"
          role="img"
          aria-label="صورة ألبرت أينشتاين التفاعلية بالجسيمات ثلاثية الأبعاد — فيز 103"
        ></canvas>
      </div>

      <!-- Soft Lower Obsidian Vignette for Effortless Text Legibility -->
      <div class="kin-act1-vignette" aria-hidden="true"></div>

      <!-- Layer 3: Floating Corner Editorial Metadata, CTAs & Live Telemetry -->
      <div class="kin-act1-footer-hud">
        <!-- Bottom-Right (RTL Start): Identity Badge, Manifesto & Primary CTAs -->
        <div class="kin-act1-editorial kin-reveal is-visible">
          <div class="kin-act1-meta-row">
            <span class="kin-os-badge" dir="ltr">
              <span class="kin-os-badge-dot" aria-hidden="true"></span>
              <span>KSU · PHYS 103 OS</span>
            </span>
            <span class="kin-act1-org">كلية الهندسة · المنسّق أبو الريش</span>
          </div>

          <h2 class="kin-act1-manifesto">
            <span class="kin-manifesto-lead">منصة الاختبارات التي تتفاعل معك.</span>
            <span class="kin-manifesto-sub">كل اختبارات فيز 103 وسبر في مكان واحد حيّ.</span>
          </h2>

          <div class="kin-act1-actions">
            <button
              class="kin-btn kin-btn-lime"
              id="heroGoStudioBtn"
              type="button"
            >
              <span class="kin-btn-icon" aria-hidden="true">✨</span>
              <span>اصنع محاكيك الآن</span>
            </button>
            <button
              class="kin-btn kin-btn-glass"
              id="heroGoExamsBtn"
              type="button"
            >
              <span class="kin-btn-icon" aria-hidden="true">🗂️</span>
              <span>تصفح الاختبارات (${examsCount})</span>
            </button>
          </div>
        </div>

        <!-- Bottom-Left (RTL End): Live Physics Telemetry Pill & Scroll Cue -->
        <div class="kin-act1-telemetry-col kin-reveal is-visible">
          <div class="kin-telemetry-pill" aria-label="إحصاءات بنك فيز 103">
            <span class="kin-telemetry-dot" aria-hidden="true"></span>
            <span class="kin-telemetry-item">
              <strong class="kin-telemetry-num" data-kin-count="${examsCount}">${examsCount}</strong>
              <span>اختبار</span>
            </span>
            <span class="kin-telemetry-sep" aria-hidden="true">·</span>
            <span class="kin-telemetry-item">
              <strong class="kin-telemetry-num" data-kin-count="${detailedCount}">${detailedCount}</strong>
              <span>شرح</span>
            </span>
            <span class="kin-telemetry-sep" aria-hidden="true">·</span>
            <span class="kin-telemetry-item">
              <strong class="kin-telemetry-num" data-kin-count="${sectionsCount}">${sectionsCount}</strong>
              <span>سكشن</span>
            </span>
          </div>

          <button
            class="kin-scroll-cue"
            id="kinScrollDownBtn"
            type="button"
            aria-label="استكشف المنصة — التمرير إلى القسم التالي"
          >
            <span class="kin-scroll-arrow" aria-hidden="true">↓</span>
            <span>استكشف المنصة</span>
          </button>
        </div>
      </div>
    </section>
  `.trim();
}
