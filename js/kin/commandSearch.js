// PHYS 103 Kin-OS — Floating Command Dock & Instant Smart Search
// Connects to #kinCmdInput, #kinCmdResults, #kinCmdGoBtn inside Act II's floating bottom dock.

const MAX_RESULTS = 7;
const BASE_STYLE_ID = 'kinCmdBaseStyles';

const ARABIC_DIACRITICS_GLOBAL_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const ARABIC_DIACRITIC_CHAR_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;

// Extra Arabic/English physics keywords per chapter so singular/plural & common exam terms hit immediately
const CHAPTER_ALIASES = {
  1: 'ابعاد قياس وحدات تحويل dimensional units measurement length mass time',
  2: 'حركه مستقيمه تسارع سرعه سقوط حر معادلات الحركه kinematics free fall velocity acceleration 1d',
  3: 'متجه متجهات مركبات زاويه ضرب نقطي vectors scalar components unit vector',
  4: 'مقذوف مقذوفات قذيفه مدي افقي حركه دائريه projectile circular motion 2d centripetal',
  5: 'نيوتن قوه قوي احتكاك شد سطح مائل اتزان newton force friction tension incline',
  6: 'دائريه قوه مركزيه منعطف بندول مخروطي circular centripetal banked curve conical pendulum',
  7: 'شغل طاقه حركيه نابض زنبرك هوك قدره ضرب قياسي work kinetic energy spring hooke power dot product',
  8: 'حفظ الطاقه طاقه وضع قوه محافظه احتكاك قدره potential energy conservation mechanical power',
  9: 'زخم دفع تصادم تصادمات مرن عديم المرونه momentum impulse collision elastic inelastic',
  10: 'دوران دورانيه عزم قصور ذاتي سرعه زاويه تسارع زاوي rotation rotational torque inertia angular'
};

// Minimal crisp monochrome SVG icons (inherit text color)
const ICONS = {
  exam: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  section: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><line x1="9" y1="7" x2="16" y2="7"/><line x1="9" y1="11" x2="14" y2="11"/></svg>',
  chapter: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  calc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2.5"/><line x1="8" y1="6" x2="16" y2="6"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>',
  formulas: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5 13.5 7.5M8.5 6.5 10.5 4.5M17.5 15.5 19.5 13.5"/></svg>',
  studio: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
  history: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg>'
};

// Zero-specificity fallback styles prepended to <head> so css/kin-acts.css always takes priority
const FALLBACK_CSS = `
:where(.kin-cmd-results) {
  display: none;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.45rem;
  padding: 0.4rem;
  border-radius: 16px;
  background: rgba(11, 12, 19, 0.94);
  backdrop-filter: blur(22px) saturate(165%);
  -webkit-backdrop-filter: blur(22px) saturate(165%);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 20px 52px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  max-height: min(360px, 46vh);
  overflow-y: auto;
  overscroll-behavior: contain;
}
:where(.kin-cmd-results.is-open) {
  display: flex;
}
:where(.kin-cmd-results:empty) {
  display: none;
}
:where(.kin-cmd-item) {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  padding: 0.56rem 0.72rem;
  border-radius: 11px;
  border: 1px solid transparent;
  background: transparent;
  color: #f4f4f8;
  font-family: inherit;
  text-align: right;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, transform 140ms ease;
}
:where(.kin-cmd-item:hover),
:where(.kin-cmd-item.is-active) {
  background: rgba(167, 139, 250, 0.14);
  border-color: rgba(167, 139, 250, 0.34);
}
:where(.kin-cmd-item.is-active) {
  box-shadow: inset 0 0 0 1px rgba(217, 255, 63, 0.18);
}
:where(.kin-cmd-item-icon) {
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--kin-lavender, #a78bfa);
}
:where(.kin-cmd-item.is-active .kin-cmd-item-icon) {
  background: rgba(217, 255, 63, 0.16);
  border-color: rgba(217, 255, 63, 0.38);
  color: var(--kin-lime, #d9ff3f);
}
:where(.kin-cmd-item-main) {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}
:where(.kin-cmd-item-title) {
  font-size: 0.86rem;
  font-weight: 700;
  color: #f6f7fb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:where(.kin-cmd-item-sub) {
  font-size: 0.74rem;
  color: rgba(226, 228, 240, 0.68);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:where(.kin-cmd-item-meta) {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
:where(.kin-cmd-badge) {
  font-size: 0.69rem;
  font-weight: 800;
  padding: 0.16rem 0.48rem;
  border-radius: 999px;
  background: rgba(167, 139, 250, 0.16);
  color: #dcd0ff;
  border: 1px solid rgba(167, 139, 250, 0.3);
  letter-spacing: 0.01em;
}
:where(.kin-cmd-badge-lime) {
  background: rgba(217, 255, 63, 0.16);
  color: var(--kin-lime, #d9ff3f);
  border-color: rgba(217, 255, 63, 0.34);
}
:where(.kin-cmd-badge-mono) {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}
:where(.kin-cmd-enter) {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.35);
  opacity: 0;
  transition: opacity 120ms ease, color 120ms ease;
}
:where(.kin-cmd-item.is-active .kin-cmd-enter),
:where(.kin-cmd-item:hover .kin-cmd-enter) {
  opacity: 1;
  color: var(--kin-lime, #d9ff3f);
}
:where(.kin-cmd-hl) {
  background: rgba(217, 255, 63, 0.22);
  color: var(--kin-lime, #d9ff3f);
  border-radius: 4px;
  padding: 0 0.14em;
}
:where(.kin-cmd-empty) {
  padding: 0.85rem 0.75rem;
  text-align: center;
  font-size: 0.8rem;
  color: rgba(226, 228, 240, 0.72);
  line-height: 1.5;
}
`;

function ensureBaseStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(BASE_STYLE_ID)) return;
  const styleEl = document.createElement('style');
  styleEl.id = BASE_STYLE_ID;
  styleEl.textContent = FALLBACK_CSS;
  document.head.prepend(styleEl);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeChar(ch) {
  const code = ch.charCodeAt(0);
  // Arabic-Indic digits ٠-٩
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
  // Extended Arabic-Indic digits ۰-۹
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  if (ch === 'ة') return 'ه';
  if (ch === 'ى') return 'ي';
  if (ch === '–' || ch === '—' || ch === '−') return '-';
  if (ch === '\'' || ch === '’' || ch === '`') return '';
  return ch.toLowerCase();
}

function normalizeText(raw) {
  if (raw == null) return '';
  const stripped = String(raw).replace(ARABIC_DIACRITICS_GLOBAL_RE, '');
  let out = '';
  for (let i = 0; i < stripped.length; i++) {
    out += normalizeChar(stripped[i]);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function normalizeQueryForms(rawQuery) {
  const base = normalizeText(rawQuery);
  if (!base) return { q: '', compact: '', tokens: [] };
  // Canonicalize spaced codes: "ch 9" -> "ch9", "sec 9.4" -> "9.4", "47 2" -> "47-2"
  const compact = base
    .replace(/\bch\s*(\d{1,2})\b/g, 'ch$1')
    .replace(/\bsec\s*(\d+(?:\.\d+)?)\b/g, '$1')
    .replace(/\b(\d{2})\s+([123s])\b/g, '$1-$2');
  const tokens = base.split(' ').filter(Boolean);
  return { q: base, compact, tokens };
}

function buildNormMap(str) {
  let norm = '';
  const map = [];
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ARABIC_DIACRITIC_CHAR_RE.test(ch)) continue;
    const n = normalizeChar(ch);
    if (!n) continue;
    norm += n;
    map.push(i);
  }
  return { norm, map };
}

function highlightMatch(text, rawQuery) {
  const safeStr = String(text ?? '');
  const qNorm = normalizeText(rawQuery);
  if (!safeStr || !qNorm) return escapeHtml(safeStr);

  const { norm, map } = buildNormMap(safeStr);
  if (!norm) return escapeHtml(safeStr);

  // Try full query first, then longest matching token (>= 2 chars)
  const candidates = [qNorm, ...qNorm.split(' ').filter((t) => t.length >= 2).sort((a, b) => b.length - a.length)];
  let matchStart = -1;
  let matchLen = 0;
  for (const cand of candidates) {
    const idx = norm.indexOf(cand);
    if (idx !== -1) {
      matchStart = idx;
      matchLen = cand.length;
      break;
    }
  }

  if (matchStart === -1 || matchLen <= 0) return escapeHtml(safeStr);

  const origStart = map[matchStart];
  let origEnd = map[matchStart + matchLen - 1] + 1;
  // Include any trailing combining diacritics attached to the final matched character
  while (origEnd < safeStr.length && ARABIC_DIACRITIC_CHAR_RE.test(safeStr[origEnd])) {
    origEnd++;
  }

  const before = safeStr.slice(0, origStart);
  const middle = safeStr.slice(origStart, origEnd);
  const after = safeStr.slice(origEnd);
  return `${escapeHtml(before)}<mark class="kin-cmd-hl">${escapeHtml(middle)}</mark>${escapeHtml(after)}`;
}

// Expand hyphenated section ranges like "5.1-5.6" into ["5.1","5.2","5.3","5.4","5.5","5.6"]
function expandSectionRange(secStr) {
  const cleaned = String(secStr || '').replace(/[–—−]/g, '-').trim();
  const out = cleaned ? [cleaned] : [];
  const m = cleaned.match(/^(\d+)\.(\d+)\s*-\s*(\d+)\.(\d+)$/);
  if (m && m[1] === m[3]) {
    const ch = m[1];
    const start = Number(m[2]);
    const end = Number(m[4]);
    if (Number.isInteger(start) && Number.isInteger(end) && end >= start && end - start <= 12) {
      for (let sub = start; sub <= end; sub++) {
        out.push(`${ch}.${sub}`);
      }
    }
  }
  return out;
}

function getExamSortScore(ex) {
  if (typeof ex?.sortKey === 'number' && Number.isFinite(ex.sortKey)) return ex.sortKey;
  const m = String(ex?.semester || ex?.shortTitle || ex?.id || '').match(/(\d{2})-([123Ss])/);
  if (!m) return 0;
  const term = m[2].toUpperCase();
  return Number(m[1]) * 10 + (term === 'S' ? 4 : Number(term));
}

function getExamCategoryPriority(cat) {
  if (cat === 'final') return 3;
  if (cat === 'mid2') return 2;
  if (cat === 'mid1') return 1;
  return 0;
}

function codeStartsWithQuery(code, q) {
  if (!q || !code.startsWith(q)) return false;
  if (code.length > q.length && /\d$/.test(q) && /^\d/.test(code.slice(q.length))) {
    return false;
  }
  return true;
}

function hasExactWordToken(haystack, tok) {
  if (!haystack || !tok) return false;
  const padded = ` ${haystack} `;
  return padded.includes(` ${tok} `);
}

function buildQuickCommands(ctx) {
  return [
    {
      id: 'cmd-casio',
      type: 'command',
      icon: 'calc',
      title: 'آلة حاسبة كاسيو fx-991EX',
      subtitle: 'CLASSWIZ العلمية المدمجة لحل المسائل',
      subLtr: false,
      badge: 'fx-991EX',
      badgeTone: 'lime',
      badgeLtr: true,
      exactKeys: ['كاسيو', 'حاسبه', 'حاسبة', 'اله حاسبه', 'casio', '991', 'fx991', 'fx-991ex', 'calc', 'calculator'],
      keywords: 'كاسيو حاسبة حاسبه آلة الة حاسبة علمية حساب calc calculator casio 991 fx991 fx-991ex classwiz',
      baseBoost: 45,
      defaultShortcut: true,
      run: () => ctx.openCalc?.()
    },
    {
      id: 'cmd-formulas',
      type: 'command',
      icon: 'formulas',
      title: 'ورقة القوانين والثوابت',
      subtitle: 'ملخص شرائح أبو الريش (CH1–CH10) والثوابت',
      subLtr: false,
      badge: 'قوانين',
      badgeTone: 'lavender',
      badgeLtr: false,
      exactKeys: ['قوانين', 'القوانين', 'ورقه القوانين', 'قانون', 'ثوابت', 'formulas', 'formula', 'formula sheet', 'sheet'],
      keywords: 'قوانين قانون ورقة القوانين ملخص ثوابت صيغ معادلات formulas formula sheet equations constants g=9.8',
      baseBoost: 44,
      defaultShortcut: true,
      run: () => ctx.openFormulas?.()
    },
    {
      id: 'cmd-studio',
      type: 'command',
      icon: 'studio',
      title: 'اصنع محاكيك الخاص',
      subtitle: 'توليد مسائل فيزيائية جديدة بأسلوب أبو الريش',
      subLtr: false,
      badge: 'استوديو',
      badgeTone: 'lime',
      badgeLtr: false,
      exactKeys: ['محاكي', 'اصنع', 'اصنع محاكيك', 'استوديو', 'توليد', 'studio', 'generator', 'custom', 'build'],
      keywords: 'محاكي اصنع محاكيك توليد اختبار مخصص جديد استوديو studio generator custom simulator build create',
      baseBoost: 46,
      defaultShortcut: true,
      run: () => ctx.navigate?.('studio')
    },
    {
      id: 'cmd-history',
      type: 'command',
      icon: 'history',
      title: 'سجل أدائي والأخطاء',
      subtitle: 'تتبع درجاتك والتدرّب على الأسئلة التي أخطأت فيها',
      subLtr: false,
      badge: 'سجلي',
      badgeTone: 'lavender',
      badgeLtr: false,
      exactKeys: ['اخطاء', 'أخطاء', 'اخطائي', 'سجلي', 'سجل', 'درجاتي', 'ادائي', 'history', 'errors', 'wrong', 'mistakes'],
      keywords: 'أخطاء اخطاء خطأ خطا اخطائي سجلي سجل ادائي درجاتي نتائج مراجعة history errors mistakes wrong log scores',
      baseBoost: 43,
      defaultShortcut: true,
      run: () => ctx.navigate?.('history')
    },
    {
      id: 'cmd-exams',
      type: 'command',
      icon: 'exam',
      title: 'أرشيف الاختبارات السابقة',
      subtitle: 'تصفح جميع الاختبارات النصفية والنهائية (1435–1447 هـ)',
      subLtr: false,
      badge: 'الأرشيف',
      badgeTone: 'lavender',
      badgeLtr: false,
      exactKeys: ['ارشيف', 'الاختبارات', 'اختبارات', 'كل الاختبارات', 'exams', 'archive'],
      keywords: 'أرشيف ارشيف كل الاختبارات تصفح الاختبارات اختبارات سابقة past exams archive',
      baseBoost: 15,
      defaultShortcut: false,
      run: () => ctx.navigate?.('exams')
    },
    {
      id: 'cmd-sabr',
      type: 'command',
      icon: 'section',
      title: 'بنك سبر — شرائح أبو الريش',
      subtitle: 'استعراض 606 سؤالاً و42 سكشن وشرائح المراجعة',
      subLtr: false,
      badge: 'سبر',
      badgeTone: 'lavender',
      badgeLtr: false,
      exactKeys: ['سبر', 'بنك سبر', 'سكاشن', 'ابو الريش', 'sabr', 'sections'],
      keywords: 'سبر بنك سبر ابو الريش أبو الريش سكاشن شابتر شرائح المراجعة sabr bank sections explorer',
      baseBoost: 18,
      defaultShortcut: true,
      run: () => ctx.navigate?.('sabr')
    }
  ].map((cmd) => ({
    ...cmd,
    normTitle: normalizeText(cmd.title),
    normSub: normalizeText(cmd.subtitle),
    normCodes: cmd.exactKeys.map((k) => normalizeText(k)).filter(Boolean),
    normKeywords: normalizeText(`${cmd.title} ${cmd.subtitle} ${cmd.keywords}`)
  }));
}

function buildSearchIndex(ctx) {
  const items = [];

  // 1. Quick Platform Commands
  items.push(...buildQuickCommands(ctx));

  // 2. Past Exams (all 51 exams)
  const exams = Array.isArray(ctx.exams) ? ctx.exams : [];
  for (const ex of exams) {
    if (!ex || !ex.id) continue;
    const cat = String(ex.category || '').toLowerCase();
    const semRaw = String(ex.semester || '');
    const semShortMatch = semRaw.match(/(\d{2})-([123Ss])/);
    const shortSem = semShortMatch ? `${semShortMatch[1]}-${semShortMatch[2].toUpperCase()}` : '';
    const yrShort = semShortMatch ? semShortMatch[1] : '';
    const termCode = semShortMatch ? semShortMatch[2].toUpperCase() : '';

    const catSyns = cat === 'final'
      ? 'نهائي فاينل اختبار نهائي final f'
      : cat === 'mid1'
        ? 'نصفي اول نصفي أول نصفي 1 ميد 1 ميد1 ميجر 1 mid1 midterm1 midterm 1 first m1'
        : cat === 'mid2'
          ? 'نصفي ثاني نصفي 2 ميد 2 ميد2 ميجر 2 mid2 midterm2 midterm 2 second m2'
          : 'اختبار exam';

    const termSyns = termCode === 'S'
      ? 'صيفي صيف الفصل الصيفي summer s'
      : termCode === '1'
        ? 'الفصل الاول ترم 1'
        : termCode === '2'
          ? 'الفصل الثاني ترم 2'
          : termCode === '3'
            ? 'الفصل الثالث ترم 3'
            : '';

    const qCount = Array.isArray(ex.questions)
      ? ex.questions.length
      : Number(ex.questionCount || ex.totalMarks || 0);
    const dur = Number(ex.durationMinutes || 0);

    const subParts = [];
    if (ex.shortTitle) subParts.push(ex.shortTitle);
    if (qCount > 0) subParts.push(`${qCount} سؤال`);
    if (dur > 0) subParts.push(`${dur} د`);
    if (ex.isDetailed) subParts.push('حلول تفصيلية');

    const badge = cat === 'final'
      ? (shortSem ? `نهائي ${shortSem}` : 'نهائي')
      : cat === 'mid1'
        ? (shortSem ? `نصفي1 ${shortSem}` : 'نصفي 1')
        : cat === 'mid2'
          ? (shortSem ? `نصفي2 ${shortSem}` : 'نصفي 2')
          : (shortSem || 'اختبار');

    const exactCodes = [
      ex.id,
      ex.shortTitle,
      semRaw,
      shortSem,
      shortSem ? shortSem.replace('-', ' ') : '',
      yrShort && cat === 'final' ? `نهائي ${yrShort}` : '',
      yrShort && cat === 'final' && shortSem ? `نهائي ${shortSem}` : '',
      yrShort && cat === 'mid1' && shortSem ? `نصفي اول ${shortSem}` : '',
      yrShort && cat === 'mid2' && shortSem ? `نصفي ثاني ${shortSem}` : ''
    ].map((c) => normalizeText(c)).filter(Boolean);

    const sortKey = getExamSortScore(ex);
    const catPriority = getExamCategoryPriority(cat);
    const recencyBoost = Math.min(30, Math.max(0, (sortKey - 350) * 0.22));
    const detailedBoost = ex.isDetailed ? 28 : 0;

    const title = ex.title || ex.shortTitle || ex.id;
    const subtitle = subParts.join(' · ') || ex.sourceFile || '';

    items.push({
      id: `exam:${ex.id}`,
      examId: ex.id,
      type: 'exam',
      icon: 'exam',
      title,
      subtitle,
      subLtr: false,
      badge,
      badgeTone: ex.isDetailed ? 'lime' : 'lavender',
      badgeLtr: false,
      normTitle: normalizeText(title),
      normSub: normalizeText(subtitle),
      normCodes: exactCodes,
      normKeywords: normalizeText(
        `${title} ${ex.shortTitle || ''} ${semRaw} ${shortSem} ${yrShort} ${ex.sourceFile || ''} ${ex.id} ${catSyns} ${termSyns}`
      ),
      baseBoost: recencyBoost + detailedBoost + catPriority * 0.5,
      catPriority,
      isDetailed: Boolean(ex.isDetailed),
      sortKey,
      run: () => ctx.launchExam?.(ex.id)
    });
  }

  // 3. Chapters (CH1–CH10)
  const chapters = Array.isArray(ctx.chapters) ? ctx.chapters : [];
  for (const ch of chapters) {
    if (!ch) continue;
    const chNum = Number(ch.num ?? ch.ch);
    if (!Number.isFinite(chNum) || chNum <= 0) continue;

    const titleAr = ch.titleAr || `الفصل ${chNum}`;
    const titleEn = ch.titleEn || `CH ${chNum}`;
    const slideFile = ch.slideFile || `103-CH${chNum}.pdf`;
    const formulaLabels = Array.isArray(ch.formulas)
      ? ch.formulas.map((f) => f?.label || '').join(' ')
      : '';
    const extraAliases = CHAPTER_ALIASES[chNum] || '';

    const exactCodes = [
      `ch${chNum}`,
      `ch ${chNum}`,
      `chapter ${chNum}`,
      `فصل ${chNum}`,
      `الفصل ${chNum}`,
      `شابتر ${chNum}`,
      `103-ch${chNum}`
    ].map((c) => normalizeText(c));

    items.push({
      id: `chapter:${chNum}`,
      chNum,
      type: 'chapter',
      icon: 'chapter',
      title: titleAr,
      subtitle: `${titleEn} · ${slideFile}`,
      subLtr: true,
      badge: `CH${chNum}`,
      badgeTone: 'lime',
      badgeLtr: true,
      normTitle: normalizeText(titleAr),
      normSub: normalizeText(titleEn),
      normCodes: exactCodes,
      normKeywords: normalizeText(
        `${titleAr} ${titleEn} ${slideFile} ch${chNum} ch ${chNum} chapter ${chNum} فصل ${chNum} شابتر ${chNum} ${formulaLabels} ${extraAliases}`
      ),
      baseBoost: 24,
      run: () => ctx.openSabrChapter?.(chNum)
    });
  }

  // 4. Abu Al-Reesh Sabr Sections (all 42 sections)
  const sections = Array.isArray(ctx.sections) ? ctx.sections : [];
  for (const sec of sections) {
    if (!sec || !sec.sec) continue;
    const chNum = Number(sec.ch);
    const secStr = String(sec.sec).trim();
    const expandedSecs = expandSectionRange(secStr);
    const titleAr = sec.titleAr || sec.titleEn || `سكشن ${secStr}`;
    const titleEn = sec.titleEn || `SEC ${secStr}`;
    const extraAliases = Number.isFinite(chNum) ? (CHAPTER_ALIASES[chNum] || '') : '';

    const exactCodes = [
      ...expandedSecs,
      ...expandedSecs.map((s) => `sec ${s}`),
      ...expandedSecs.map((s) => `سكشن ${s}`)
    ].map((c) => normalizeText(c)).filter(Boolean);

    const chCodeTokens = Number.isFinite(chNum)
      ? `ch${chNum} ch ${chNum} chapter ${chNum} فصل ${chNum} شابتر ${chNum}`
      : '';

    items.push({
      id: `section:${secStr}`,
      chNum,
      sec: secStr,
      type: 'section',
      icon: 'section',
      title: titleAr,
      subtitle: titleEn,
      subLtr: true,
      badge: `SEC ${secStr}`,
      badgeTone: 'lavender',
      badgeLtr: true,
      normTitle: normalizeText(titleAr),
      normSub: normalizeText(titleEn),
      normCodes: exactCodes,
      normKeywords: normalizeText(
        `${secStr} ${expandedSecs.join(' ')} ${titleAr} ${titleEn} ${chCodeTokens} سكشن سبر ${extraAliases}`
      ),
      baseBoost: 16,
      run: () => {
        if (Number.isFinite(chNum) && chNum > 0) {
          ctx.openSabrChapter?.(chNum, secStr);
        } else {
          ctx.navigate?.('sabr');
        }
      }
    });
  }

  return items;
}

function scoreItem(item, q, compact, tokens) {
  let score = 0;
  const isChapterCodeQuery = /^ch\d{1,2}$/.test(compact);

  // 1. Exact code / command trigger match
  const hasExactCode = item.normCodes.some((c) => c === q || c === compact);
  if (hasExactCode) {
    score += item.type === 'section' ? 1150 : item.type === 'chapter' ? 1120 : item.type === 'command' ? 1100 : 980;
  } else if (item.normCodes.some((c) => codeStartsWithQuery(c, compact) || codeStartsWithQuery(c, q))) {
    score += 460;
  }

  // 2. Direct phrase match in primary/secondary fields
  if (item.normTitle === q) {
    score += 760;
  } else if (codeStartsWithQuery(item.normTitle, q)) {
    score += 420;
  } else if (!isChapterCodeQuery && item.normTitle.includes(q)) {
    score += 310;
  }

  if (isChapterCodeQuery) {
    if (hasExactWordToken(item.normKeywords, compact)) {
      score += 260;
    }
  } else if (item.normSub && item.normSub.includes(q)) {
    score += 260;
  } else if (compact !== q && item.normKeywords.includes(compact)) {
    score += 240;
  } else if (item.normKeywords.includes(q)) {
    score += 180;
  }

  // 3. Multi-token AND matching (every token must match somewhere)
  const effectiveTokens = isChapterCodeQuery ? [compact] : tokens;
  if (effectiveTokens.length > 0) {
    let tokenScore = 0;
    let allMatched = true;

    for (const tok of effectiveTokens) {
      const isChTok = /^ch\d{1,2}$/.test(tok);
      if (item.normCodes.some((c) => c === tok)) {
        tokenScore += 210;
      } else if (isChTok) {
        if (hasExactWordToken(item.normKeywords, tok)) {
          tokenScore += 180;
        } else {
          allMatched = false;
          break;
        }
      } else if (item.normTitle.includes(tok)) {
        // Extra weight if token starts a word in title
        const startsWord = item.normTitle.startsWith(tok) || item.normTitle.includes(` ${tok}`);
        tokenScore += startsWord ? 130 : 95;
      } else if (item.normSub && item.normSub.includes(tok)) {
        const startsWord = item.normSub.startsWith(tok) || item.normSub.includes(` ${tok}`);
        tokenScore += startsWord ? 115 : 85;
      } else if (item.normKeywords.includes(tok)) {
        tokenScore += 55;
      } else {
        allMatched = false;
        break;
      }
    }

    // Also allow compact form match when user wrote spaced code like "ch 9" or "47 2"
    if (!allMatched) {
      const compactMatches = isChapterCodeQuery
        ? item.normCodes.includes(compact) || hasExactWordToken(item.normKeywords, compact)
        : compact !== q && (item.normCodes.includes(compact) || item.normKeywords.includes(compact));
      if (compactMatches) {
        tokenScore += 240;
      } else {
        return 0;
      }
    }

    score += tokenScore;
  }

  if (score <= 0) return 0;

  // 4. Contextual tie-breaker boost
  return score + (item.baseBoost || 0);
}

function getDefaultSuggestions(index) {
  const picks = [];
  // Top verified recent exam first (e.g., final-47-2)
  const featuredExam = index
    .filter((it) => it.type === 'exam')
    .sort(
      (a, b) =>
        (Number(b.isDetailed) - Number(a.isDetailed)) ||
        ((b.sortKey || 0) - (a.sortKey || 0)) ||
        ((b.catPriority || 0) - (a.catPriority || 0))
    )[0];

  const studioCmd = index.find((it) => it.id === 'cmd-studio');
  const casioCmd = index.find((it) => it.id === 'cmd-casio');
  const formulasCmd = index.find((it) => it.id === 'cmd-formulas');
  const historyCmd = index.find((it) => it.id === 'cmd-history');
  const sabrCmd = index.find((it) => it.id === 'cmd-sabr');

  for (const cand of [featuredExam, studioCmd, casioCmd, formulasCmd, historyCmd, sabrCmd]) {
    if (cand && picks.length < MAX_RESULTS) picks.push(cand);
  }
  return picks;
}

/**
 * Mounts the floating Act II Command Dock instant search controller.
 *
 * @param {Element|Document|null} rootEl - Container holding #kinCmdInput, #kinCmdResults, #kinCmdGoBtn
 * @param {object} ctx
 * @param {Array} [ctx.exams] - Past exams array (51 exams)
 * @param {Array} [ctx.sections] - Sabr sections array (42 sections)
 * @param {Array} [ctx.chapters] - Chapters array (CH1–CH10)
 * @param {(examId: string) => void} [ctx.launchExam]
 * @param {(chNum: number, sectionSec?: string) => void} [ctx.openSabrChapter]
 * @param {(section: string) => void} [ctx.navigate]
 * @param {() => void} [ctx.openCalc]
 * @param {() => void} [ctx.openFormulas]
 * @returns {{ destroy: () => void }}
 */
export function mountCommandDock(rootEl, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const scope = rootEl && typeof rootEl.querySelector === 'function' ? rootEl : document;

  const inputEl =
    scope.querySelector('#kinCmdInput') ||
    (scope !== document && typeof document !== 'undefined' ? document.getElementById('kinCmdInput') : null);
  const resultsEl =
    scope.querySelector('#kinCmdResults') ||
    (scope !== document && typeof document !== 'undefined' ? document.getElementById('kinCmdResults') : null);
  const goBtnEl =
    scope.querySelector('#kinCmdGoBtn') ||
    (scope !== document && typeof document !== 'undefined' ? document.getElementById('kinCmdGoBtn') : null);

  if (!inputEl || !resultsEl) {
    return { destroy() {} };
  }

  ensureBaseStyles();

  const dockEl = inputEl.closest('.kin-cmd-dock') || resultsEl.parentElement || scope;
  const searchIndex = buildSearchIndex(safeCtx);
  const defaultSuggestions = getDefaultSuggestions(searchIndex);

  let destroyed = false;
  let isOpen = false;
  let suppressNextFocusOpen = false;
  let currentResults = [];
  let activeIndex = -1;
  let lastQueryRaw = '';

  if (!inputEl.hasAttribute('role')) {
    inputEl.setAttribute('role', 'combobox');
  }
  inputEl.setAttribute('aria-expanded', 'false');
  inputEl.removeAttribute('aria-activedescendant');

  function runSearch(rawQuery) {
    const { q, compact, tokens } = normalizeQueryForms(rawQuery);
    if (!q) return defaultSuggestions.slice(0, MAX_RESULTS);

    const scored = [];
    for (let i = 0; i < searchIndex.length; i++) {
      const item = searchIndex[i];
      const s = scoreItem(item, q, compact, tokens);
      if (s > 0) scored.push({ item, score: s });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, MAX_RESULTS).map((entry) => entry.item);
  }

  function syncActiveItemDom(shouldScroll = false) {
    const optionNodes = resultsEl.querySelectorAll('.kin-cmd-item');
    optionNodes.forEach((node, idx) => {
      const active = idx === activeIndex;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        inputEl.setAttribute('aria-activedescendant', node.id);
        if (shouldScroll && typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'nearest' });
        }
      }
    });
    if (activeIndex < 0 || activeIndex >= optionNodes.length) {
      inputEl.removeAttribute('aria-activedescendant');
    }
  }

  function renderResults(items, rawQuery) {
    if (destroyed) return;
    currentResults = items;
    lastQueryRaw = rawQuery;
    isOpen = true;

    resultsEl.classList.add('is-open');
    resultsEl.setAttribute('data-open', 'true');
    inputEl.setAttribute('aria-expanded', 'true');

    if (!items.length) {
      activeIndex = -1;
      inputEl.removeAttribute('aria-activedescendant');
      resultsEl.innerHTML = `
        <div class="kin-cmd-empty" role="status">
          لا توجد نتائج مطابقة لـ <strong>«${escapeHtml(rawQuery.trim())}»</strong><br />
          جرّب: <span dir="ltr">47-2</span> · نهائي · <span dir="ltr">CH9</span> · مقذوفات · عزم · كاسيو · قوانين
        </div>
      `;
      return;
    }

    activeIndex = 0;
    const html = items
      .map((item, idx) => {
        const isActive = idx === activeIndex;
        const iconSvg = ICONS[item.icon] || ICONS.exam;
        const titleHtml = highlightMatch(item.title, rawQuery);
        const subHtml = item.subtitle ? highlightMatch(item.subtitle, rawQuery) : '';
        const badgeToneClass = item.badgeTone === 'lime' ? ' kin-cmd-badge-lime' : '';
        const badgeMonoClass = item.badgeLtr ? ' kin-cmd-badge-mono' : '';

        return `
          <button
            type="button"
            id="kinCmdOpt-${idx}"
            class="kin-cmd-item${isActive ? ' is-active' : ''}"
            role="option"
            aria-selected="${isActive ? 'true' : 'false'}"
            data-cmd-idx="${idx}"
            data-cmd-type="${escapeHtml(item.type)}"
          >
            <span class="kin-cmd-item-icon">${iconSvg}</span>
            <span class="kin-cmd-item-main">
              <span class="kin-cmd-item-title">${titleHtml}</span>
              ${subHtml ? `<span class="kin-cmd-item-sub"${item.subLtr ? ' dir="ltr"' : ''}>${subHtml}</span>` : ''}
            </span>
            <span class="kin-cmd-item-meta">
              <span class="kin-cmd-badge${badgeToneClass}${badgeMonoClass}" dir="${item.badgeLtr ? 'ltr' : 'rtl'}">${escapeHtml(item.badge)}</span>
              <span class="kin-cmd-enter" aria-hidden="true">↵</span>
            </span>
          </button>
        `;
      })
      .join('');

    resultsEl.innerHTML = html;
    inputEl.setAttribute('aria-activedescendant', 'kinCmdOpt-0');
  }

  function closeResults() {
    isOpen = false;
    activeIndex = -1;
    currentResults = [];
    resultsEl.classList.remove('is-open');
    resultsEl.removeAttribute('data-open');
    resultsEl.innerHTML = '';
    inputEl.setAttribute('aria-expanded', 'false');
    inputEl.removeAttribute('aria-activedescendant');
  }

  function executeItem(item) {
    if (destroyed || !item || typeof item.run !== 'function') return;
    closeResults();
    inputEl.value = '';
    inputEl.blur();
    try {
      item.run();
    } catch {
      // keep UI resilient if a callback throws
    }
  }

  function handleInputOrSearch() {
    if (destroyed) return;
    const raw = inputEl.value || '';
    const trimmed = raw.trim();
    if (!trimmed) {
      if (document.activeElement === inputEl) {
        renderResults(defaultSuggestions.slice(0, MAX_RESULTS), '');
      } else {
        closeResults();
      }
      return;
    }
    const matches = runSearch(trimmed);
    renderResults(matches, trimmed);
  }

  function handleFocus() {
    if (destroyed) return;
    if (suppressNextFocusOpen) {
      suppressNextFocusOpen = false;
      return;
    }
    const trimmed = (inputEl.value || '').trim();
    const matches = runSearch(trimmed);
    renderResults(matches, trimmed);
  }

  function handleKeyDown(e) {
    if (destroyed) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        const trimmed = (inputEl.value || '').trim();
        renderResults(runSearch(trimmed), trimmed);
        return;
      }
      if (!currentResults.length) return;
      activeIndex = (activeIndex + 1) % currentResults.length;
      syncActiveItemDom(true);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        const trimmed = (inputEl.value || '').trim();
        const matches = runSearch(trimmed);
        renderResults(matches, trimmed);
        if (matches.length) {
          activeIndex = matches.length - 1;
          syncActiveItemDom(true);
        }
        return;
      }
      if (!currentResults.length) return;
      activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
      syncActiveItemDom(true);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (isOpen && currentResults.length > 0) {
        const target = currentResults[activeIndex >= 0 ? activeIndex : 0];
        executeItem(target);
        return;
      }
      const trimmed = (inputEl.value || '').trim();
      const matches = runSearch(trimmed);
      if (matches.length > 0 && trimmed) {
        executeItem(matches[0]);
      } else {
        renderResults(matches, trimmed);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        closeResults();
      } else if (inputEl.value) {
        e.preventDefault();
        inputEl.value = '';
      } else {
        inputEl.blur();
      }
    }
  }

  function handleResultsKeyDown(e) {
    if (destroyed) return;
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeResults();
      suppressNextFocusOpen = true;
      inputEl.focus();
    }
  }

  function handleResultsMouseDown(e) {
    // Prevent input blur before click fires on a result item
    e.preventDefault();
  }

  function handleResultsClick(e) {
    if (destroyed) return;
    const itemBtn = e.target && e.target.closest ? e.target.closest('.kin-cmd-item') : null;
    if (!itemBtn || !resultsEl.contains(itemBtn)) return;
    const idx = Number(itemBtn.dataset.cmdIdx);
    if (Number.isInteger(idx) && idx >= 0 && idx < currentResults.length) {
      executeItem(currentResults[idx]);
    }
  }

  function handleResultsMouseMove(e) {
    if (destroyed || !isOpen) return;
    const itemBtn = e.target && e.target.closest ? e.target.closest('.kin-cmd-item') : null;
    if (!itemBtn || !resultsEl.contains(itemBtn)) return;
    const idx = Number(itemBtn.dataset.cmdIdx);
    if (Number.isInteger(idx) && idx !== activeIndex && idx >= 0 && idx < currentResults.length) {
      activeIndex = idx;
      syncActiveItemDom(false);
    }
  }

  function handleGoClick() {
    if (destroyed) return;
    const trimmed = (inputEl.value || '').trim();
    if (isOpen && currentResults.length > 0) {
      const target = currentResults[activeIndex >= 0 ? activeIndex : 0];
      executeItem(target);
      return;
    }
    if (trimmed) {
      const matches = runSearch(trimmed);
      if (matches.length > 0) {
        executeItem(matches[0]);
      } else {
        renderResults(matches, trimmed);
        inputEl.focus();
      }
      return;
    }
    // Empty input: open quick suggestions and focus input
    inputEl.focus();
    renderResults(defaultSuggestions.slice(0, MAX_RESULTS), '');
  }

  function handleOutsidePointerDown(e) {
    if (destroyed || !isOpen) return;
    const target = e.target;
    if (!target) return;
    if (dockEl && typeof dockEl.contains === 'function' && dockEl.contains(target)) return;
    if (target === inputEl || target === resultsEl || target === goBtnEl) return;
    closeResults();
  }

  inputEl.addEventListener('input', handleInputOrSearch);
  inputEl.addEventListener('search', handleInputOrSearch);
  inputEl.addEventListener('focus', handleFocus);
  inputEl.addEventListener('keydown', handleKeyDown);

  resultsEl.addEventListener('mousedown', handleResultsMouseDown);
  resultsEl.addEventListener('click', handleResultsClick);
  resultsEl.addEventListener('mousemove', handleResultsMouseMove);
  resultsEl.addEventListener('keydown', handleResultsKeyDown);

  if (goBtnEl) {
    goBtnEl.addEventListener('click', handleGoClick);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', handleOutsidePointerDown);
  }

  // Keep reference to lastQueryRaw clean if inspected later
  void lastQueryRaw;

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;

      inputEl.removeEventListener('input', handleInputOrSearch);
      inputEl.removeEventListener('search', handleInputOrSearch);
      inputEl.removeEventListener('focus', handleFocus);
      inputEl.removeEventListener('keydown', handleKeyDown);

      resultsEl.removeEventListener('mousedown', handleResultsMouseDown);
      resultsEl.removeEventListener('click', handleResultsClick);
      resultsEl.removeEventListener('mousemove', handleResultsMouseMove);
      resultsEl.removeEventListener('keydown', handleResultsKeyDown);

      if (goBtnEl) {
        goBtnEl.removeEventListener('click', handleGoClick);
      }

      if (typeof document !== 'undefined') {
        document.removeEventListener('pointerdown', handleOutsidePointerDown);
      }

      closeResults();
    }
  };
}
