import { MIDTERM1_EXAMS } from './data/midterm1.js';
import { MIDTERM2_EXAMS } from './data/midterm2.js';
import { FINAL_EXAMS } from './data/finals.js';
import { SABR_BANK } from './data/sabr_bank.js';
import { PAST_EXPLAINER_PACK } from './data/explainer_pack.js';
import { CHAPTERS } from './formulas.js';
import { renderFigureHtml } from './diagrams.js';
import { generateFreshQuestions } from './generator.js';
import { initCasio991 } from './casio991.js';
import { initVideoExplainer } from './videoExplainer.js';

const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [c.num, c]));
const SECTION_MAP = Object.fromEntries(SABR_BANK.sections.map((s) => [s.sec, s]));
const LETTERS = ['A', 'B', 'C', 'D'];

// Hand-verified full exams (with exact cropped original PNG figures + full step-by-step Arabic solutions + Studio Manim Video/Audio)
const VERIFIED_EXAMS = [...MIDTERM1_EXAMS, ...MIDTERM2_EXAMS, ...FINAL_EXAMS].map((ex) => ({
  ...ex,
  isDetailed: true,
  questions: ex.questions.map((q) => {
    const pack = PAST_EXPLAINER_PACK[q.id];
    if (!pack) return q;
    return {
      ...q,
      explanation: pack.explanation || q.explanation,
      visualType: pack.visualType || q.visualType || '',
      visualLabels: pack.visualLabels || q.visualLabels || [],
      videoSteps: pack.videoSteps || q.videoSteps || null,
      audioSrc: null,
      stepCues: null
    };
  })
}));
const VERIFIED_TAG_SET = new Set([
  'M1-47-2', 'M1-47-1', 'M1-45-1',
  'M2-47-2', 'M2-47-1', 'M2-46-2',
  'F-47-2', 'F-47-1', 'F-46-1'
]);

// Official Abu Al-Reesh Exam Blueprint Presets (derived directly from 1445-1447 KSU PHYS 103 exams & 103-CH1..CH10)
const ABU_ALREESH_PRESETS = [
  {
    id: 'mid1',
    icon: '📘',
    title: 'نموذج النصفي الأول — أبو الريش',
    badge: '15 سؤالاً · 90 دقيقة',
    desc: 'توزيع مطابق لنماذج النصفي الأول (47-1 / 47-2): تركيز على الحركة في بعدين والمتجهات والسقوط الحر.',
    duration: 90,
    weights: { 1: 1, 2: 5, 3: 2, 4: 5, 5: 2, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 }
  },
  {
    id: 'mid2',
    icon: '📗',
    title: 'نموذج النصفي الثاني — أبو الريش',
    badge: '15 سؤالاً · 90 دقيقة',
    desc: 'توزيع مطابق لنماذج النصفي الثاني: قوانين نيوتن والحركة الدائرية والشغل وحفظ الطاقة.',
    duration: 90,
    weights: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 3, 6: 3, 7: 4, 8: 5, 9: 0, 10: 0 }
  },
  {
    id: 'final',
    icon: '🏆',
    title: 'نموذج الاختبار النهائي — أبو الريش',
    badge: '27 سؤالاً · 180 دقيقة',
    desc: 'محاكاة شاملة لجميع الفصول (CH1–CH10) بتوزيع مطابق لاختبارات 46-1 و 47-1 و 47-2 النهائية.',
    duration: 180,
    weights: { 1: 1, 2: 2, 3: 1, 4: 3, 5: 3, 6: 2, 7: 3, 8: 4, 9: 4, 10: 4 }
  },
  {
    id: 'rapid',
    icon: '⚡',
    title: 'تحدّي المراجعة السريعة (شامل)',
    badge: '20 سؤالاً · 60 دقيقة',
    desc: 'سؤالان منتخبان من كل فصل من فصول شرائح أبو الريش العشرة لاختبار الجاهزية السريعة.',
    duration: 60,
    weights: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2 }
  }
];

function formatExamTagMeta(tag) {
  const m = tag.match(/^(M1|M2|F)-(\d{2})-([123S])$/);
  if (m) {
    const [, kind, yr, term] = m;
    const cat = kind === 'M1' ? 'mid1' : kind === 'M2' ? 'mid2' : 'final';
    const catAr = kind === 'M1' ? 'الاختبار النصفي الأول' : kind === 'M2' ? 'الاختبار النصفي الثاني' : 'الاختبار النهائي';
    const shortCat = kind === 'M1' ? 'نصفي أول' : kind === 'M2' ? 'نصفي ثاني' : 'نهائي';
    const termAr = term === '1' ? 'الفصل الأول' : term === '2' ? 'الفصل الثاني' : term === '3' ? 'الفصل الثالث' : 'الفصل الصيفي';
    const termOrder = term === 'S' ? 4 : Number(term);
    return {
      category: cat,
      title: `${catAr} — 14${yr} هـ (${termAr})`,
      shortTitle: `${shortCat} ${yr}-${term}`,
      semester: `14${yr}-${term}`,
      sortKey: Number(yr) * 10 + termOrder,
      durationMinutes: cat === 'final' ? 180 : 90
    };
  }
  const mUnk = tag.match(/^(M1|M2|F)-UNKNOWN$/);
  if (mUnk) {
    const kind = mUnk[1];
    const cat = kind === 'M1' ? 'mid1' : kind === 'M2' ? 'mid2' : 'final';
    const catAr = kind === 'M1' ? 'النصفية الأولى' : kind === 'M2' ? 'النصفية الثانية' : 'الاختبارات النهائية';
    return {
      category: cat,
      title: `أسئلة ${catAr} — سنوات غير محددة (تجميع سبر)`,
      shortTitle: `${kind} غير محدد`,
      semester: 'متنوع',
      sortKey: 0,
      durationMinutes: cat === 'final' ? 90 : 60
    };
  }
  return null;
}

function toSabrQuestionObj(sq, displayNum) {
  const secInfo = SECTION_MAP[sq.section];
  const yrMatch = String(sq.examTag || '').match(/-(\d{2})-/);
  const yearNum = yrMatch ? Number(yrMatch[1]) : 0;
  return {
    id: sq.id,
    num: displayNum,
    chapter: sq.chapter,
    section: sq.section,
    sectionTitle: secInfo ? secInfo.titleEn : `SEC ${sq.section}`,
    examTag: sq.examTag,
    yearNum,
    isImageQuestion: true,
    image: sq.image,
    imageTheme: sq.theme || 'light',
    options: ['A', 'B', 'C', 'D'],
    answer: sq.answer,
    explanation: sq.explanation || `الإجابة الصحيحة المعتمدة من سبر هي الخيار **(${LETTERS[sq.answer]})**.\nالمصدر: \`${sq.examTag}\` · السكشن: \`${secInfo ? secInfo.titleEn : sq.section}\`.`,
    videoSteps: sq.videoSteps || null,
    visualType: sq.visualType || '',
    visualLabels: sq.visualLabels || [],
    audioSrc: null,
    stepCues: null
  };
}

function buildReconstructedExams() {
  const grouped = new Map();
  for (const sq of SABR_BANK.questions) {
    if (!sq.examTag || sq.examTag === 'UNKNOWN' || VERIFIED_TAG_SET.has(sq.examTag)) continue;
    const meta = formatExamTagMeta(sq.examTag);
    if (!meta) continue;
    if (!grouped.has(sq.examTag)) grouped.set(sq.examTag, []);
    grouped.get(sq.examTag).push(sq);
  }

  const exams = [];
  for (const [tag, list] of grouped.entries()) {
    if (list.length < 3) continue;
    const meta = formatExamTagMeta(tag);
    const sorted = [...list].sort((a, b) => a.chapter - b.chapter || a.section.localeCompare(b.section));
    exams.push({
      id: `sabr-exam-${tag.toLowerCase()}`,
      category: meta.category,
      title: meta.title,
      shortTitle: meta.shortTitle,
      semester: meta.semester,
      sortKey: meta.sortKey,
      durationMinutes: Math.min(meta.durationMinutes, Math.max(30, sorted.length * 6)),
      totalMarks: sorted.length,
      note: `Take g = 9.8 m/s² wherever needed · Source: ${tag}`,
      sourceFile: `سبر (${tag})`,
      isDetailed: false,
      questions: sorted.map((sq, i) => toSabrQuestionObj(sq, i + 1))
    });
  }
  return exams;
}

function getExamSortKey(ex) {
  if (typeof ex.sortKey === 'number') return ex.sortKey;
  const m = String(ex.semester || '').match(/(\d{2})-([123S])/);
  if (!m) return 0;
  return Number(m[1]) * 10 + (m[2] === 'S' ? 4 : Number(m[2]));
}

const RECONSTRUCTED_EXAMS = buildReconstructedExams();
const ALL_EXAMS = [...VERIFIED_EXAMS, ...RECONSTRUCTED_EXAMS].sort(
  (a, b) => getExamSortKey(b) - getExamSortKey(a) || a.category.localeCompare(b.category)
);

const ALL_SABR_SIM_QUESTIONS = SABR_BANK.questions.map((sq, i) => toSabrQuestionObj(sq, i + 1));
const ALL_1447_QUESTIONS = VERIFIED_EXAMS
  .filter((ex) => ex.semester.startsWith('1447'))
  .flatMap((ex) => ex.questions.map((q) => ({ ...q, examTitle: ex.shortTitle, examId: ex.id, yearNum: 47 })));
const ALL_DETAILED_QUESTIONS = VERIFIED_EXAMS.flatMap((ex) => {
  const ym = String(ex.semester || '').match(/(\d{2})-/);
  const yearNum = ym ? Number(ym[1]) : 46;
  return ex.questions.map((q) => ({ ...q, examTitle: ex.shortTitle, examId: ex.id, yearNum }));
});
const UNIFIED_POOL = [...ALL_1447_QUESTIONS, ...ALL_SABR_SIM_QUESTIONS];

const QUESTION_BY_ID = new Map();
for (const ex of ALL_EXAMS) {
  for (const q of ex.questions) {
    if (!QUESTION_BY_ID.has(q.id)) QUESTION_BY_ID.set(q.id, { ...q, examTitle: ex.shortTitle });
  }
}
for (const q of ALL_SABR_SIM_QUESTIONS) {
  if (!QUESTION_BY_ID.has(q.id)) QUESTION_BY_ID.set(q.id, q);
}

const STORAGE_KEYS = {
  theme: 'phys103_theme',
  history: 'phys103_history_v1',
  wrongIds: 'phys103_wrong_ids_v1'
};

// Application State
const state = {
  view: 'dashboard', // 'dashboard' | 'exam' | 'results'
  mainSection: 'home', // 'home' | 'exams' | 'sabr' | 'studio' | 'history'
  activeTab: 'all',
  examSearch: '',
  sabrChapter: 1,

  // Abu Al-Reesh Custom Simulator Studio ("اصنع محاكيك")
  studio: {
    presetId: 'final',
    title: 'محاكي النهائي الجديد — أسلوب المنسّق أبو الريش',
    duration: 180,
    mode: 'exam', // 'exam' | 'practice'
    strategy: 'generate_new', // 'generate_new' (DEFAULT: brand-new procedural!) | 'abualreesh' | 'recent' | 'detailed' | 'weakfirst'
    order: 'chapter', // 'chapter' | 'random'
    weights: { ...ABU_ALREESH_PRESETS[2].weights }
  },

  session: null,
  timerInterval: null,
  reviewFilter: 'all',

  history: loadJson(STORAGE_KEYS.history, []),
  wrongIds: new Set(loadJson(STORAGE_KEYS.wrongIds, [])),

  calcDeg: true,
  calcAns: 0
};

// ================= STORAGE HELPERS =================
function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function persistWrongIds() {
  saveJson(STORAGE_KEYS.wrongIds, [...state.wrongIds]);
}

function persistHistory() {
  saveJson(STORAGE_KEYS.history, state.history.slice(0, 40));
}

// ================= FORMATTING & MATH =================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatRichText(str) {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="font-family:JetBrains Mono,monospace;font-size:0.86em;padding:0.08rem 0.35rem;border-radius:5px;background:var(--primary-soft);color:var(--primary);direction:ltr;display:inline-block;">$1</code>');
}

function renderMath(container) {
  if (!container) return;
  if (typeof window.renderMathInElement === 'function') {
    try {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch {
      // ignore
    }
  }
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function getKsuGrade(pct) {
  if (pct >= 95) return { grade: 'A+', color: '#059669', label: 'ممتاز مرتفع' };
  if (pct >= 90) return { grade: 'A', color: '#059669', label: 'ممتاز' };
  if (pct >= 85) return { grade: 'B+', color: '#10b981', label: 'جيد جداً مرتفع' };
  if (pct >= 80) return { grade: 'B', color: '#2563eb', label: 'جيد جداً' };
  if (pct >= 75) return { grade: 'C+', color: '#3b82f6', label: 'جيد مرتفع' };
  if (pct >= 70) return { grade: 'C', color: '#6366f1', label: 'جيد' };
  if (pct >= 65) return { grade: 'D+', color: '#d97706', label: 'مقبول مرتفع' };
  if (pct >= 60) return { grade: 'D', color: '#d97706', label: 'مقبول' };
  return { grade: 'F', color: '#dc2626', label: 'يحتاج مراجعة' };
}

function categoryMeta(cat) {
  if (cat === 'mid1') return { label: 'النصفية الأولى', badge: 'badge-mid1' };
  if (cat === 'mid2') return { label: 'النصفية الثانية', badge: 'badge-mid2' };
  if (cat === 'final') return { label: 'الاختبار النهائي', badge: 'badge-final' };
  if (cat === 'sabr') return { label: 'سبر — فيز 103', badge: 'badge-chapter' };
  return { label: 'محاكي أبو الريش', badge: 'badge-chapter' };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestions(questions) {
  return questions.map((q, idx) => ({ ...q, displayNum: idx + 1 }));
}

// ================= ABU AL-REESH SIMULATOR GENERATOR =================
function getStudioPoolByChapter(chNum) {
  const strat = state.studio.strategy;
  if (strat === 'generate_new') {
    return Array.from({ length: 15 }); // Procedural generator can create unlimited fresh questions per chapter!
  }
  if (strat === 'detailed') {
    return ALL_DETAILED_QUESTIONS.filter((q) => q.chapter === chNum);
  }
  const base = UNIFIED_POOL.filter((q) => q.chapter === chNum);
  if (strat === 'recent') {
    const recent = base.filter((q) => (q.yearNum || 0) >= 44);
    return recent.length ? recent : base;
  }
  return base;
}

function generateAbuAlReeshSimulator() {
  const st = state.studio;

  // DEFAULT MODE: Generate 100% BRAND-NEW procedural physics questions (zero copying from past exams!)
  if (st.strategy === 'generate_new') {
    const fresh = generateFreshQuestions(st.weights, st.order);
    if (!fresh.length) return;
    startExamSession({
      id: `studio-gen-${st.presetId}-${Date.now()}`,
      title: st.title.trim() || 'محاكي مُولَّد جديد — أسلوب المنسّق أبو الريش',
      category: 'custom',
      durationMinutes: Math.max(10, Number(st.duration) || 60),
      note: 'Take g = 9.8 m/s² wherever needed · 100% Fresh Generated Questions (Abu Al-Reesh Blueprint)',
      questions: fresh,
      mode: st.mode
    });
    return;
  }

  const picked = [];
  const usedIds = new Set();

  for (let ch = 1; ch <= 10; ch++) {
    const want = Number(st.weights[ch] || 0);
    if (want <= 0) continue;

    let candidates = getStudioPoolByChapter(ch).filter((q) => !usedIds.has(q.id));

    if (st.strategy === 'weakfirst') {
      const wrongOnes = shuffleArray(candidates.filter((q) => state.wrongIds.has(q.id)));
      const rest = shuffleArray(candidates.filter((q) => !state.wrongIds.has(q.id)));
      candidates = [...wrongOnes, ...rest];
    } else if (st.strategy === 'abualreesh') {
      // Coordinator Abu Al-Reesh style: prioritize modern 45-47 exams & diversify across sections within each chapter!
      const modern = shuffleArray(candidates.filter((q) => (q.yearNum || 0) >= 45));
      const classic = shuffleArray(candidates.filter((q) => (q.yearNum || 0) < 45));
      const ordered = [...modern, ...classic];
      // Spread across distinct sections first (section-stratified sampling)
      const bySec = new Map();
      for (const q of ordered) {
        const sk = q.section || `ch${ch}`;
        if (!bySec.has(sk)) bySec.set(sk, []);
        bySec.get(sk).push(q);
      }
      const stratified = [];
      const secKeys = shuffleArray([...bySec.keys()]);
      let remaining = true;
      while (remaining) {
        remaining = false;
        for (const sk of secKeys) {
          const arr = bySec.get(sk);
          if (arr.length) {
            stratified.push(arr.shift());
            remaining = true;
          }
        }
      }
      candidates = stratified;
    } else {
      candidates = shuffleArray(candidates);
    }

    for (const q of candidates.slice(0, want)) {
      usedIds.add(q.id);
      picked.push(q);
    }
  }

  if (!picked.length) return;

  const finalQuestions = st.order === 'random'
    ? shuffleArray(picked)
    : picked.sort((a, b) => a.chapter - b.chapter);

  startExamSession({
    id: `studio-${st.presetId}-${Date.now()}`,
    title: st.title.trim() || 'محاكي مخصص — أسلوب المنسّق أبو الريش',
    category: 'custom',
    durationMinutes: Math.max(10, Number(st.duration) || 60),
    note: 'Take g = 9.8 m/s² wherever needed · Generated via Abu Al-Reesh Blueprint',
    questions: finalQuestions,
    mode: st.mode
  });
}

// ================= SESSION LIFECYCLE =================
function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function startExamSession({ id, title, category, durationMinutes, note, questions, mode = 'exam' }) {
  stopTimer();
  const prepared = prepareQuestions(questions);
  state.session = {
    id,
    title,
    category,
    mode,
    note: note || 'Take g = 9.8 m/s² wherever needed',
    questions: prepared,
    currentIndex: 0,
    answers: {},
    flagged: new Set(),
    revealed: new Set(),
    durationSeconds: Math.max(10, durationMinutes) * 60,
    remainingSeconds: Math.max(10, durationMinutes) * 60,
    elapsedSeconds: 0,
    startedAt: Date.now(),
    paused: false,
    submitted: false
  };
  state.view = 'exam';
  state.reviewFilter = 'all';
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  state.timerInterval = setInterval(() => {
    if (!state.session || state.session.submitted || state.session.paused) return;
    state.session.elapsedSeconds += 1;
    if (state.session.mode === 'exam') {
      state.session.remainingSeconds = Math.max(0, state.session.remainingSeconds - 1);
      updateTimerDom();
      if (state.session.remainingSeconds === 0) {
        submitExam(true);
      }
    } else {
      updateTimerDom();
    }
  }, 1000);
}

function updateTimerDom() {
  const el = document.getElementById('examTimerDisplay');
  const box = document.getElementById('examTimerBox');
  if (!el || !box || !state.session) return;
  if (state.session.mode === 'exam') {
    const rem = state.session.remainingSeconds;
    el.textContent = formatTime(rem);
    box.classList.toggle('danger', rem <= 180);
    box.classList.toggle('warn', rem > 180 && rem <= 600);
  } else {
    el.textContent = formatTime(state.session.elapsedSeconds);
  }
}

function submitExam(autoByTime = false) {
  if (!state.session || state.session.submitted) return;
  stopTimer();
  const s = state.session;
  s.submitted = true;
  s.autoSubmitted = autoByTime;

  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  const chapterStats = {};

  s.questions.forEach((q, idx) => {
    const ch = q.chapter || 1;
    if (!chapterStats[ch]) chapterStats[ch] = { total: 0, correct: 0 };
    chapterStats[ch].total += 1;

    const chosen = s.answers[idx];
    if (chosen === undefined) {
      skipped += 1;
    } else if (chosen === q.answer) {
      correct += 1;
      chapterStats[ch].correct += 1;
      state.wrongIds.delete(q.id);
    } else {
      wrong += 1;
      state.wrongIds.add(q.id);
    }
  });

  const total = s.questions.length;
  const pct = total ? Math.round((correct / total) * 100) : 0;

  s.results = {
    correct,
    wrong,
    skipped,
    total,
    pct,
    gradeInfo: getKsuGrade(pct),
    chapterStats,
    timeTakenSeconds: s.elapsedSeconds
  };

  persistWrongIds();

  state.history.unshift({
    attemptId: Date.now(),
    examId: s.id,
    title: s.title,
    mode: s.mode,
    correct,
    total,
    pct,
    grade: s.results.gradeInfo.grade,
    timeTakenSeconds: s.elapsedSeconds,
    date: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
  });
  persistHistory();

  state.view = 'results';
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= RENDERERS =================
const appRoot = document.getElementById('appRoot');

function syncHeaderNav() {
  const inSubView = state.view !== 'dashboard';
  const homeBtn = document.getElementById('hnavHomeBtn');
  const homeIcon = document.getElementById('hnavHomeIcon');
  const homeLbl = document.getElementById('hnavHomeLabel');
  if (homeBtn && homeLbl) {
    homeBtn.classList.toggle('is-back', inSubView);
    if (homeIcon) homeIcon.textContent = inSubView ? '↩️' : '🏠';
    homeLbl.textContent = inSubView ? 'رجوع للمنصة' : 'الرئيسية';
  }
  document.querySelectorAll('[data-hnav]').forEach((btn) => {
    const target = btn.dataset.hnav;
    const isAct = !inSubView && target === state.mainSection;
    btn.classList.toggle('active', isAct);
  });
}

function render() {
  syncHeaderNav();
  if (state.view === 'dashboard') {
    renderDashboard();
  } else if (state.view === 'exam') {
    renderExamView();
  } else if (state.view === 'results') {
    renderResultsView();
  }
  renderMath(appRoot);
}

function getBestScoreForExam(examId) {
  const attempts = state.history.filter((h) => h.examId === examId);
  if (!attempts.length) return null;
  return Math.max(...attempts.map((a) => a.pct));
}

function renderDashboard() {
  const totalAttempts = state.history.length;
  const avgPct = totalAttempts
    ? Math.round(state.history.reduce((sum, h) => sum + h.pct, 0) / totalAttempts)
    : 0;
  const wrongCount = [...state.wrongIds].filter((id) => QUESTION_BY_ID.has(id)).length;

  const mid1Count = ALL_EXAMS.filter((e) => e.category === 'mid1').length;
  const mid2Count = ALL_EXAMS.filter((e) => e.category === 'mid2').length;
  const finalCount = ALL_EXAMS.filter((e) => e.category === 'final').length;

  if (state.mainSection === 'home') {
    appRoot.innerHTML = `
      <!-- 1. Open Editorial Royal-Blue Hero (Reference Inspired) -->
      <section class="editorial-hero">
        <div class="editorial-hero-content">
          <div class="editorial-kicker">
            <span class="kicker-dot"></span>
            <span>منصة اختبارات كلية الهندسة · جامعة الملك سعود</span>
          </div>
          <h2 class="editorial-title">
            منصة اختبارات فيز 103
            <span>منصتك الرقمية الشاملة</span>
            <span>للتفوق في الفيزياء</span>
          </h2>
          <p class="editorial-desc">
            انطلق في رحلة تدريبية متكاملة تجمع <strong>جميع الاختبارات السابقة (1435–1447 هـ)</strong> بالصور الأصلية، و<strong>بنك سبر</strong> المرتب على شرائح <strong>المنسّق أبو الريش</strong>، مع محرك ذكي يولّد أسئلة جديدة برسومات هندسية وآلة حاسبة <strong>كاسيو fx-991EX</strong>.
          </p>
          <div class="editorial-cta-row">
            <button class="btn btn-royal-lg" id="heroGoStudioBtn" type="button">
              <span>✨</span>
              <span>اصنع محاكيك الآن</span>
            </button>
            <button class="btn btn-frosted-lg" id="heroGoExamsBtn" type="button">
              <span>🗂️</span>
              <span>تصفح الاختبارات (${ALL_EXAMS.length})</span>
            </button>
          </div>
          <div class="editorial-metrics">
            <div class="emetric">
              <strong>${ALL_EXAMS.length}</strong>
              <span>اختباراً سابقاً</span>
            </div>
            <span class="emetric-sep"></span>
            <div class="emetric">
              <strong>${UNIFIED_POOL.length}</strong>
              <span>سؤالاً أصلياً</span>
            </div>
            <span class="emetric-sep"></span>
            <div class="emetric">
              <strong>${SABR_BANK.sections.length}</strong>
              <span>سكشن أبو الريش</span>
            </div>
            <span class="emetric-sep"></span>
            <div class="emetric">
              <strong>${totalAttempts ? avgPct + '%' : '100%'}</strong>
              <span>${totalAttempts ? `متوسطك (${totalAttempts})` : 'جاهزية تفاعلية'}</span>
            </div>
          </div>
        </div>

        <div class="editorial-hero-visual">
          <div class="einstein-blob-stage">
            <div class="blob-orbit-ring" aria-hidden="true"></div>
            <div class="einstein-blob-mask">
              <img src="assets/einstein-hero.png" alt="Albert Einstein" />
            </div>
            <div class="blob-float-chip chip-top" dir="ltr">
              <span class="chip-dot"></span>
              <span>PHYS 103 · E = mc²</span>
            </div>
            <div class="blob-float-chip chip-bottom">
              <span>⚡ محاكي ذكي + كاسيو 991</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Signature Top-Accented Frosted Glass Showcase Card with Angled Simulator Mockup -->
      <section class="glass-showcase-card" aria-label="تجربة المحاكاة التفاعلية">
        <div class="showcase-text-col">
          <h3 class="showcase-title">جرّب محاكي فيز 103 التفاعلي الجديد الآن</h3>
          <p class="showcase-sub">
            تجربة اختبار احترافية تحاكي القاعة الحقيقية: مؤقّت دقيق، ورقة قوانين أبو الريش، رسومات ديناميكية، وآلة حاسبة كاسيو fx-991EX مدمجة في متناول يدك.
          </p>

          <div class="showcase-pills">
            <span class="check-pill">
              <span class="check-circle">✓</span>
              <span>تجربة أكثر احترافية</span>
            </span>
            <span class="check-pill">
              <span class="check-circle">✓</span>
              <span>شروحات فورية ورسومات هندسية</span>
            </span>
            <span class="check-pill">
              <span class="check-circle">✓</span>
              <span>آلة حاسبة كاسيو fx-991EX</span>
            </span>
          </div>

          <div class="showcase-actions">
            <button class="btn btn-navy-lg" id="heroQuickSimBtn" type="button">
              <span>🚀</span>
              <span>ابدأ محاكاة نهائي 47-2</span>
            </button>
            <button class="btn btn-outline-glass-lg" id="heroOpenCasioBtn" type="button">
              <span>🧮</span>
              <span>تجربة كاسيو fx-991EX</span>
            </button>
            <button class="btn btn-outline-glass-lg" id="heroGoSabrBtn" type="button">
              <span>📘</span>
              <span>تصفح سبر</span>
            </button>
          </div>
        </div>

        <div class="showcase-mockup-col" aria-hidden="true">
          <div class="phone-mockup">
            <div class="phone-notch"></div>
            <div class="phone-screen">
              <div class="phone-mini-head">
                <img src="assets/einstein-hero.png" alt="" />
                <div>
                  <div class="pm-title">منصة فيز 103</div>
                  <div class="pm-sub" dir="ltr">PHYS 103 · KSU</div>
                </div>
              </div>
              <div class="pm-welcome-pill">✨ مرحباً بك يا مهندس</div>
              <div class="pm-question-preview" dir="ltr">
                <div class="pm-q-badge">CH4 · Projectile</div>
                <svg viewBox="0 0 180 76" width="100%" height="72">
                  <line x1="12" y1="64" x2="168" y2="64" stroke="#64748b" stroke-width="1.6"/>
                  <path d="M 22 64 Q 90 4 156 64" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="4,3"/>
                  <circle cx="22" cy="64" r="3.5" fill="#1d4ed8"/>
                  <line x1="22" y1="64" x2="54" y2="38" stroke="#ef4444" stroke-width="2.2"/>
                  <text x="58" y="34" font-size="9" font-weight="700" fill="#ef4444">v₀ = 25 m/s</text>
                  <text x="72" y="20" font-size="8.5" font-weight="700" fill="#2563eb">H_max</text>
                </svg>
              </div>
              <div class="pm-opt-row active"><span>A</span><span>20.4 m</span></div>
              <div class="pm-opt-row"><span>B</span><span>15.9 m</span></div>
              <div class="pm-opt-row"><span>C</span><span>31.8 m</span></div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Centered Royal-Blue Underlined Heading + 4 Frosted Glass Hub Cards -->
      <section class="home-hub-section" aria-label="أقسام المنصة">
        <div class="section-center-head">
          <h2>أقسام المنصة</h2>
          <div class="section-underline"></div>
          <p>كل ما تحتاجه للاستعداد للاختبارات النصفية والنهائية في مقرر فيز 103، منظّماً بدقة وفق ترتيب المنسّق أبو الريش.</p>
        </div>

        <div class="home-hub-grid">
          <button class="hub-card" data-hub-go="exams" type="button">
            <div class="hub-card-top">
              <span class="hub-sq-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </span>
              <span class="badge badge-mid1">${ALL_EXAMS.length} اختبار</span>
            </div>
            <h3>الاختبارات السابقة</h3>
            <p>أرشيف النصفية والنهائية (1435–1447 هـ) بالصور الأصلية المقصوصة والشرح التفصيلي لكل مسألة.</p>
            <span class="hub-link">افتح الأرشيف ←</span>
          </button>

          <button class="hub-card" data-hub-go="sabr" type="button">
            <div class="hub-card-top">
              <span class="hub-sq-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
                  <line x1="9" y1="7" x2="16" y2="7"/>
                  <line x1="9" y1="11" x2="14" y2="11"/>
                </svg>
              </span>
              <span class="badge badge-chapter">${SABR_BANK.questions.length} سؤال</span>
            </div>
            <h3>سبر حسب الشابتر والسكشن</h3>
            <p>منهجية منظمة تطابق شرائح أبو الريش (CH1–CH10) مع شرائح المراجعة والحلول النموذجية.</p>
            <span class="hub-link">تصفح السكاشن ←</span>
          </button>

          <button class="hub-card hub-card-featured" data-hub-go="studio" type="button">
            <div class="hub-card-top">
              <span class="hub-sq-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>
                </svg>
              </span>
              <span class="badge badge-generated">توليد ذكي + رسومات</span>
            </div>
            <h3>اصنع محاكيك الخاص</h3>
            <p>يولّد مسائل جديدة كلياً بأرقام وسيناريوهات متجددة مع رسومات هندسية ديناميكية وشروحات.</p>
            <span class="hub-link">ابدأ التوليد ←</span>
          </button>

          <button class="hub-card" data-hub-go="history" type="button">
            <div class="hub-card-top">
              <span class="hub-sq-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </span>
              <span class="badge ${wrongCount > 0 ? 'badge-final' : 'badge-score'}">${wrongCount > 0 ? `${wrongCount} خطأ` : `${totalAttempts} محاولة`}</span>
            </div>
            <h3>سجل أدائي والأخطاء</h3>
            <p>النتائج أولويتنا: تابع تطور درجاتك وتقديرك وأعد التدرب على الأسئلة التي أخطأت فيها.</p>
            <span class="hub-link">استعرض سجلي ←</span>
          </button>
        </div>
      </section>
    `;
    bindDashboardEvents();
    return;
  }

  let mainBodyHtml = '';
  if (state.mainSection === 'exams') {
    mainBodyHtml = renderPastExamsSection(mid1Count, mid2Count, finalCount);
  } else if (state.mainSection === 'sabr') {
    mainBodyHtml = renderSabrExplorerSection();
  } else if (state.mainSection === 'studio') {
    mainBodyHtml = renderAbuAlReeshStudioSection();
  } else {
    mainBodyHtml = renderHistoryAndErrorsSection(wrongCount);
  }

  appRoot.innerHTML = mainBodyHtml;
  bindDashboardEvents();
}

function renderPastExamsSection(mid1Count, mid2Count, finalCount) {
  const q = state.examSearch.trim().toLowerCase();
  const filteredExams = ALL_EXAMS.filter((ex) => {
    if (state.activeTab !== 'all' && ex.category !== state.activeTab) return false;
    if (!q) return true;
    return `${ex.title} ${ex.shortTitle} ${ex.semester} ${ex.sourceFile}`.toLowerCase().includes(q);
  });

  const examsHtml = filteredExams.length
    ? filteredExams.map((ex) => {
        const meta = categoryMeta(ex.category);
        const best = getBestScoreForExam(ex.id);
        return `
          <article class="exam-card">
            <div class="exam-card-top">
              <span class="badge ${meta.badge}">${meta.label}</span>
              ${best !== null
                ? `<span class="badge badge-score">أفضل درجة: ${best}%</span>`
                : ex.isDetailed
                  ? `<span class="badge badge-chapter">⭐ حلول تفصيلية</span>`
                  : `<span class="badge badge-chapter" dir="ltr">${ex.semester}</span>`}
            </div>
            <h3>${ex.title}</h3>
            <div class="exam-meta">
              <span>📝 ${ex.questions.length} سؤال</span>
              <span>⏱️ ${ex.durationMinutes} دقيقة</span>
              <span dir="ltr">📄 ${ex.sourceFile}</span>
            </div>
            <div class="exam-card-actions">
              <button class="btn btn-primary btn-sm" data-launch-exam="${ex.id}" data-mode="exam" type="button">
                ⏱️ محاكاة اختبار
              </button>
              <button class="btn btn-secondary btn-sm" data-launch-exam="${ex.id}" data-mode="practice" type="button">
                💡 تدريب بالحلول
              </button>
            </div>
          </article>
        `;
      }).join('')
    : `<div class="panel-card" style="text-align:center; padding:2rem;">لا توجد اختبارات مطابقة للبحث.</div>`;

  return `
    <section>
      <div class="section-head">
        <h2>📚 أرشيف الاختبارات السابقة (فيز 103)</h2>
        <div class="tab-group" role="tablist">
          <button class="tab-btn ${state.activeTab === 'all' ? 'active' : ''}" data-tab="all" type="button">الكل (${ALL_EXAMS.length})</button>
          <button class="tab-btn ${state.activeTab === 'mid1' ? 'active' : ''}" data-tab="mid1" type="button">النصفية الأولى (${mid1Count})</button>
          <button class="tab-btn ${state.activeTab === 'mid2' ? 'active' : ''}" data-tab="mid2" type="button">النصفية الثانية (${mid2Count})</button>
          <button class="tab-btn ${state.activeTab === 'final' ? 'active' : ''}" data-tab="final" type="button">النهائية (${finalCount})</button>
        </div>
      </div>
      <div class="exam-search-bar">
        <input type="search" id="examSearchInput" class="input-search" style="flex:1; min-width:240px;" value="${escapeHtml(state.examSearch)}" placeholder="ابحث بالسنة أو النوع (مثال: 47، 46، 44، 40، صيفي، نهائي)..." />
        <span style="font-size:0.84rem; color:var(--text-soft); font-weight:700;">المعروض: ${filteredExams.length} اختبار</span>
      </div>
      <div class="exams-grid">${examsHtml}</div>
    </section>
  `;
}

function renderSabrExplorerSection() {
  const chNum = state.sabrChapter;
  const chMeta = CHAPTER_MAP[chNum];
  const chSections = SABR_BANK.sections.filter((s) => s.ch === chNum);
  const chQuestions = ALL_SABR_SIM_QUESTIONS.filter((q) => q.chapter === chNum);

  const chapterButtonsHtml = CHAPTERS.map((ch) => {
    const cnt = SABR_BANK.questions.filter((q) => q.chapter === ch.num).length;
    return `
      <button class="sabr-ch-btn ${ch.num === chNum ? 'active' : ''}" data-sabr-ch="${ch.num}" type="button">
        <span dir="ltr">CH${ch.num}</span>
        <span style="opacity:0.8; font-size:0.78rem;">(${cnt})</span>
      </button>
    `;
  }).join('');

  const sectionCardsHtml = chSections.map((sec) => {
    const secQs = ALL_SABR_SIM_QUESTIONS.filter((q) => q.section === sec.sec);
    const revSlides = SABR_BANK.reviews[sec.sec] || [];
    const best = getBestScoreForExam(`sabr-sec-${sec.sec}`);
    return `
      <article class="section-card">
        <div class="exam-card-top">
          <span class="badge badge-chapter" dir="ltr">SEC ${sec.sec}</span>
          ${best !== null
            ? `<span class="badge badge-score">أفضل درجة: ${best}%</span>`
            : `<span class="badge" style="background:var(--surface-alt); color:var(--text-muted);">${secQs.length} سؤال</span>`}
        </div>
        <div class="section-card-en">${escapeHtml(sec.titleEn)}</div>
        <div class="section-card-ar">${escapeHtml(sec.titleAr)}</div>
        <div class="exam-meta">
          <span>📝 ${secQs.length} سؤال اختبارات سابقة</span>
          ${revSlides.length ? `<span>📖 ${revSlides.length} شريحة مراجعة</span>` : ''}
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-top:auto; padding-top:0.35rem;">
          <button class="btn btn-primary btn-sm" style="flex:1;" data-launch-sabr-sec="${sec.sec}" data-mode="exam" type="button" ${secQs.length === 0 ? 'disabled' : ''}>
            ⏱️ محاكاة
          </button>
          <button class="btn btn-secondary btn-sm" style="flex:1;" data-launch-sabr-sec="${sec.sec}" data-mode="practice" type="button" ${secQs.length === 0 ? 'disabled' : ''}>
            💡 تدريب
          </button>
          ${revSlides.length ? `
            <button class="btn btn-outline btn-sm" data-open-review="${sec.sec}" type="button" title="عرض شرائح المراجعة من سبر">
              📖 مراجعة
            </button>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');

  return `
    <section>
      <div class="section-head">
        <h2>📘 سبر — فيز 103 (مرتب حسب شرائح أبو الريش)</h2>
        <span class="badge badge-chapter" dir="ltr">103-CH1.pdf → 103-CH10.pdf</span>
      </div>

      <div class="sabr-chapter-strip">${chapterButtonsHtml}</div>

      <div class="sabr-ch-banner">
        <div>
          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.2rem;">
            <span class="badge badge-chapter" dir="ltr">${chMeta.slideFile}</span>
            <span style="font-size:0.84rem; color:var(--text-soft); font-weight:700;">${chSections.length} سكشن · ${chQuestions.length} سؤال</span>
          </div>
          <h3 style="margin:0; font-size:1.15rem; font-weight:800;">${chMeta.titleAr}</h3>
          <div style="font-size:0.85rem; color:var(--text-soft);" dir="ltr">${chMeta.titleEn}</div>
        </div>
        <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" data-launch-sabr-ch="${chNum}" data-mode="exam" type="button" ${chQuestions.length === 0 ? 'disabled' : ''}>
            ⏱️ محاكاة كامل CH${chNum} (${chQuestions.length})
          </button>
          <button class="btn btn-secondary btn-sm" data-launch-sabr-ch="${chNum}" data-mode="practice" type="button" ${chQuestions.length === 0 ? 'disabled' : ''}>
            💡 تدريب كامل CH${chNum}
          </button>
        </div>
      </div>

      <div class="sabr-sections-grid">${sectionCardsHtml}</div>
    </section>
  `;
}

// ================= ABU AL-REESH SIMULATOR STUDIO ("اصنع محاكيك") =================
function renderAbuAlReeshStudioSection() {
  const st = state.studio;
  const totalSelected = Object.values(st.weights).reduce((a, b) => a + Number(b || 0), 0);

  const presetsHtml = ABU_ALREESH_PRESETS.map((p) => `
    <button class="preset-card ${st.presetId === p.id ? 'active' : ''}" data-studio-preset="${p.id}" type="button">
      <div class="preset-title">
        <span>${p.icon} ${p.title}</span>
        <span class="badge badge-chapter">${p.badge}</span>
      </div>
      <div class="preset-desc">${p.desc}</div>
    </button>
  `).join('');

  const weightRowsHtml = CHAPTERS.map((ch) => {
    const isFresh = st.strategy === 'generate_new';
    const avail = getStudioPoolByChapter(ch.num).length;
    const val = Math.min(Number(st.weights[ch.num] || 0), avail);
    return `
      <div class="weight-row ${val > 0 ? 'has-q' : ''}">
        <div>
          <div style="font-weight:800; font-size:0.86rem;">CH${ch.num}: ${ch.titleAr.replace(/^الفصل \d+: /, '')}</div>
          <div style="font-size:0.74rem; color:var(--text-soft);" dir="ltr">${ch.slideFile} · ${isFresh ? 'توليد غير محدود ✨' : `متاح ${avail}`}</div>
        </div>
        <div class="weight-stepper">
          <button class="step-btn" data-step-ch="${ch.num}" data-delta="-1" type="button" aria-label="إنقاص">−</button>
          <span class="step-val">${val}</span>
          <button class="step-btn" data-step-ch="${ch.num}" data-delta="1" type="button" aria-label="زيادة">+</button>
        </div>
      </div>
    `;
  }).join('');

  const blueprintRowsHtml = CHAPTERS
    .filter((ch) => Number(st.weights[ch.num] || 0) > 0)
    .map((ch) => {
      const cnt = Number(st.weights[ch.num]);
      const pct = totalSelected ? Math.round((cnt / totalSelected) * 100) : 0;
      return `
        <div class="bp-row">
          <span><strong>CH${ch.num}</strong> · ${ch.titleAr.replace(/^الفصل \d+: /, '')}</span>
          <span class="badge badge-chapter">${cnt} سؤال (${pct}%)</span>
        </div>
      `;
    }).join('') || `<p class="panel-sub" style="text-align:center;">اختر قالباً جاهزاً أو أضف أسئلة من الفصول.</p>`;

  return `
    <section>
      <div class="studio-hero">
        <div>
          <span class="badge badge-generated" style="margin-bottom:0.45rem;">✨ محرك توليد أسئلة جديدة 100% · يستنبط سلايدات المنسّق أبو الريش</span>
          <h2 style="margin:0 0 0.25rem; font-size:1.3rem; font-weight:900;">اصنع محاكيك الخاص — أسئلة جديدة بالكامل بأسلوب أبو الريش</h2>
          <p class="panel-sub" style="margin:0;">
            يولّد المحرك <strong>مسائل فيزيائية جديدة ومبتكرة بأرقام وسيناريوهات متغيرة في كل مرة (دون نسخ)</strong> وفق قوانين شرائح أبو الريش (CH1–CH10) مع حلول مفصّلة خطوة بخطوة.
          </p>
        </div>
        <button class="btn btn-outline btn-sm" id="studioResetZeroBtn" type="button">تصفير الأوزان</button>
      </div>

      <div class="studio-presets-grid">${presetsHtml}</div>

      <div class="studio-grid">
        <div class="panel-card">
          <h3>⚖️ توزيع الأسئلة على فصول شرائح أبو الريش</h3>
          <p class="panel-sub">عدّل عدد الأسئلة لكل فصل يدوياً أو استخدم أحد القوالب الرسمية بالأعلى:</p>
          <div class="weight-rows">${weightRowsHtml}</div>
        </div>

        <aside class="studio-summary-box">
          <h3 style="margin:0 0 0.75rem; font-size:1.08rem;">🎛️ إعدادات ومخطط المحاكي</h3>

          <div class="studio-field">
            <label for="studioTitleInput">اسم المحاكي:</label>
            <input type="text" id="studioTitleInput" class="input-search" value="${escapeHtml(st.title)}" placeholder="مثال: محاكي النهائي التجريبي" />
          </div>

          <div class="studio-field">
            <label for="studioStrategySelect">مصدر وتوليد الأسئلة:</label>
            <select id="studioStrategySelect" class="select-input">
              <option value="generate_new" ${st.strategy === 'generate_new' ? 'selected' : ''}>✨ توليد أسئلة جديدة كلياً بأسلوب أبو الريش (بدون نسخ)</option>
              <option value="abualreesh" ${st.strategy === 'abualreesh' ? 'selected' : ''}>🧠 سحب ذكي من الاختبارات السابقة (أولوية 45–47)</option>
              <option value="recent" ${st.strategy === 'recent' ? 'selected' : ''}>🆕 اختبارات حديثة فقط (1444–1447 هـ)</option>
              <option value="detailed" ${st.strategy === 'detailed' ? 'selected' : ''}>⭐ ذات الشرح المفصّل والصور الأصلية (171 سؤالاً)</option>
              <option value="weakfirst" ${st.strategy === 'weakfirst' ? 'selected' : ''}>🎯 أولوية لأخطائي السابقة أولاً</option>
            </select>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.6rem;">
            <div class="studio-field">
              <label for="studioDurationInput">المدة (دقيقة):</label>
              <input type="number" id="studioDurationInput" class="select-input" min="10" max="240" value="${st.duration}" />
            </div>
            <div class="studio-field">
              <label for="studioModeSelect">وضع التشغيل:</label>
              <select id="studioModeSelect" class="select-input">
                <option value="exam" ${st.mode === 'exam' ? 'selected' : ''}>⏱️ محاكاة مؤقتة</option>
                <option value="practice" ${st.mode === 'practice' ? 'selected' : ''}>💡 تدريب فوري</option>
              </select>
            </div>
          </div>

          <div class="studio-field">
            <label for="studioOrderSelect">ترتيب الأسئلة في الورقة:</label>
            <select id="studioOrderSelect" class="select-input">
              <option value="chapter" ${st.order === 'chapter' ? 'selected' : ''}>📑 متسلسل حسب الفصول CH1 → CH10 (كالاختبار الرسمي)</option>
              <option value="random" ${st.order === 'random' ? 'selected' : ''}>🔀 خلط عشوائي بالكامل</option>
            </select>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; padding-top:0.5rem; border-top:1px solid var(--border);">
            <span style="font-weight:800; font-size:0.9rem;">إجمالي الأسئلة المختارة:</span>
            <span class="badge badge-score" style="font-size:0.9rem;">${totalSelected} سؤال</span>
          </div>

          <div class="blueprint-bar-list">${blueprintRowsHtml}</div>

          <button class="btn btn-shimmer" id="launchStudioBtn" style="width:100%; padding:0.82rem 1rem; font-size:0.98rem;" type="button" ${totalSelected === 0 ? 'disabled' : ''}>
            🚀 ${st.strategy === 'generate_new' ? 'توليد وبدء المحاكي الجديد' : 'اصنع وابدأ المحاكي الآن'} (${totalSelected} سؤال)
          </button>
        </aside>
      </div>
    </section>
  `;
}

function renderHistoryAndErrorsSection(wrongCount) {
  const historyHtml = state.history.length
    ? state.history.map((h) => {
        const g = getKsuGrade(h.pct);
        return `
          <div class="history-item">
            <div>
              <div class="history-item-title">${escapeHtml(h.title)}</div>
              <div class="history-item-meta">${h.mode === 'exam' ? 'محاكاة' : 'تدريب'} · ${h.correct}/${h.total} · ${formatTime(h.timeTakenSeconds)} · ${h.date}</div>
            </div>
            <div class="history-score" style="background: color-mix(in srgb, ${g.color} 15%, transparent); color: ${g.color};">
              ${h.pct}% (${h.grade})
            </div>
          </div>
        `;
      }).join('')
    : `<p class="panel-sub" style="text-align:center; padding: 2rem 0;">لم تجرِ أي محاولة بعد. ابدأ اختباراً من الأرشيف أو من محرك «اصنع محاكيك»!</p>`;

  return `
    <section class="two-col-panels">
      <div class="panel-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.35rem;">
          <h3>📊 سجل المحاولات السابقة</h3>
          ${state.history.length ? `<button class="btn btn-xs btn-ghost" id="clearHistoryBtn" type="button">مسح السجل</button>` : ''}
        </div>
        <p class="panel-sub">جميع نتائجك وتقديراتك تحفظ تلقائياً على جهازك لمتابعة تقدمك.</p>
        <div class="history-list" style="max-height:460px;">${historyHtml}</div>
      </div>

      <div class="panel-card">
        <h3>🎯 بنك الأخطاء الذكي</h3>
        <p class="panel-sub">كل سؤال تخطئ فيه في أي اختبار أو سكشن يُضاف تلقائياً هنا، ويُزال فور إجابتك عليه بشكل صحيح.</p>
        ${wrongCount > 0 ? `
          <div style="padding:1.25rem; border-radius:14px; background:var(--danger-bg); border:1px solid color-mix(in srgb, var(--danger) 30%, transparent); margin-bottom:1rem;">
            <div style="font-size:1.5rem; font-weight:900; color:var(--danger);">${wrongCount} سؤالاً</div>
            <div style="font-size:0.86rem; color:var(--text-muted); margin-top:0.2rem;">تحتاج إلى إعادة تدريب قبل الاختبار الحقيقي</div>
          </div>
          <button class="btn btn-danger" id="retryWrongPanelBtn" style="width:100%;" type="button">
            🎯 ابدأ جلسة علاج الأخطاء الآن (${wrongCount})
          </button>
        ` : `
          <div style="padding:1.5rem; text-align:center; border-radius:14px; background:var(--success-bg); color:var(--success); font-weight:800;">
            🎉 سجل أخطائك نظيف تماماً!
          </div>
        `}
      </div>
    </section>
  `;
}

function bindDashboardEvents() {
  appRoot.querySelectorAll('[data-hub-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mainSection = btn.dataset.hubGo;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.getElementById('heroGoStudioBtn')?.addEventListener('click', () => {
    state.mainSection = 'studio';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('heroGoExamsBtn')?.addEventListener('click', () => {
    state.mainSection = 'exams';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('heroGoSabrBtn')?.addEventListener('click', () => {
    state.mainSection = 'sabr';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('heroQuickSimBtn')?.addEventListener('click', () => {
    const ex = ALL_EXAMS.find((e) => e.id === 'final-47-2') || ALL_EXAMS[0];
    if (ex) startExamSession({ ...ex, mode: 'exam' });
  });

  document.getElementById('heroOpenCasioBtn')?.addEventListener('click', () => {
    casioCalc?.open();
  });

  const launchWrongDrill = () => {
    const wrongQs = [...state.wrongIds].map((id) => QUESTION_BY_ID.get(id)).filter(Boolean);
    if (!wrongQs.length) return;
    startExamSession({
      id: 'wrong-drill',
      title: `جلسة علاج الأخطاء (${wrongQs.length} سؤال)`,
      category: 'custom',
      durationMinutes: Math.max(15, wrongQs.length * 4),
      questions: shuffleArray(wrongQs),
      mode: 'practice'
    });
  };
  document.getElementById('retryWrongPanelBtn')?.addEventListener('click', launchWrongDrill);

  // Past exams filters & launch
  appRoot.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      render();
    });
  });

  const examSearchInput = document.getElementById('examSearchInput');
  if (examSearchInput) {
    examSearchInput.addEventListener('input', (e) => {
      state.examSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const inp = document.getElementById('examSearchInput');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(pos, pos);
      }
    });
  }

  appRoot.querySelectorAll('[data-launch-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = ALL_EXAMS.find((e) => e.id === btn.dataset.launchExam);
      if (ex) {
        startExamSession({
          id: ex.id,
          title: ex.title,
          category: ex.category,
          durationMinutes: ex.durationMinutes,
          note: ex.note,
          questions: ex.questions,
          mode: btn.dataset.mode
        });
      }
    });
  });

  // Sabr events
  appRoot.querySelectorAll('[data-sabr-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sabrChapter = Number(btn.dataset.sabrCh);
      render();
    });
  });

  appRoot.querySelectorAll('[data-launch-sabr-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const secKey = btn.dataset.launchSabrSec;
      const secMeta = SECTION_MAP[secKey];
      const secQs = ALL_SABR_SIM_QUESTIONS.filter((q) => q.section === secKey);
      if (!secQs.length) return;
      startExamSession({
        id: `sabr-sec-${secKey}`,
        title: `سبر — SEC ${secKey}: ${secMeta ? secMeta.titleAr : ''}`,
        category: 'sabr',
        durationMinutes: Math.max(15, secQs.length * 4),
        note: `Take g = 9.8 m/s² wherever needed · ${secMeta ? secMeta.titleEn : ''}`,
        questions: secQs,
        mode: btn.dataset.mode
      });
    });
  });

  appRoot.querySelectorAll('[data-launch-sabr-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chNum = Number(btn.dataset.launchSabrCh);
      const chMeta = CHAPTER_MAP[chNum];
      const chQs = ALL_SABR_SIM_QUESTIONS.filter((q) => q.chapter === chNum);
      if (!chQs.length) return;
      startExamSession({
        id: `sabr-ch-${chNum}`,
        title: `سبر — ${chMeta.titleAr} (${chQs.length} سؤال)`,
        category: 'sabr',
        durationMinutes: Math.min(180, Math.max(30, chQs.length * 3)),
        note: `Take g = 9.8 m/s² wherever needed · ${chMeta.slideFile}`,
        questions: chQs,
        mode: btn.dataset.mode
      });
    });
  });

  appRoot.querySelectorAll('[data-open-review]').forEach((btn) => {
    btn.addEventListener('click', () => openReviewSlidesModal(btn.dataset.openReview));
  });

  // Abu Al-Reesh Studio ("اصنع محاكيك") events
  appRoot.querySelectorAll('[data-studio-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = ABU_ALREESH_PRESETS.find((x) => x.id === btn.dataset.studioPreset);
      if (!p) return;
      state.studio.presetId = p.id;
      state.studio.title = p.title;
      state.studio.duration = p.duration;
      state.studio.weights = { ...p.weights };
      render();
    });
  });

  appRoot.querySelectorAll('[data-step-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = Number(btn.dataset.stepCh);
      const delta = Number(btn.dataset.delta);
      const maxAvail = getStudioPoolByChapter(ch).length;
      const cur = Number(state.studio.weights[ch] || 0);
      state.studio.weights[ch] = Math.max(0, Math.min(maxAvail, cur + delta));
      state.studio.presetId = 'custom';
      render();
    });
  });

  document.getElementById('studioResetZeroBtn')?.addEventListener('click', () => {
    state.studio.presetId = 'custom';
    for (let c = 1; c <= 10; c++) state.studio.weights[c] = 0;
    render();
  });

  document.getElementById('studioTitleInput')?.addEventListener('input', (e) => {
    state.studio.title = e.target.value;
  });
  document.getElementById('studioStrategySelect')?.addEventListener('change', (e) => {
    state.studio.strategy = e.target.value;
    // Clamp weights to available pool for selected strategy
    for (let c = 1; c <= 10; c++) {
      const avail = getStudioPoolByChapter(c).length;
      if (state.studio.weights[c] > avail) state.studio.weights[c] = avail;
    }
    render();
  });
  document.getElementById('studioDurationInput')?.addEventListener('input', (e) => {
    state.studio.duration = Math.max(10, Number(e.target.value) || 60);
  });
  document.getElementById('studioModeSelect')?.addEventListener('change', (e) => {
    state.studio.mode = e.target.value;
  });
  document.getElementById('studioOrderSelect')?.addEventListener('change', (e) => {
    state.studio.order = e.target.value;
  });

  document.getElementById('launchStudioBtn')?.addEventListener('click', generateAbuAlReeshSimulator);

  document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
    openConfirmModal(
      'مسح سجل المحاولات',
      'هل أنت متأكد من مسح سجل درجاتك السابقة؟',
      () => {
        state.history = [];
        persistHistory();
        render();
      }
    );
  });
}

// ================= QUESTION BODY RENDER HELPER =================
function renderQuestionContentHtml(q, chosen, showSolution, isPractice, isReview = false) {
  if (q.isImageQuestion) {
    const optsHtml = LETTERS.map((letter, idx) => {
      let cls = 'option-btn';
      if (showSolution || isReview) {
        if (idx === q.answer) cls += ' correct';
        else if (idx === chosen) cls += ' wrong';
      } else if (idx === chosen) {
        cls += ' selected';
      }
      if (isReview) {
        return `<div class="${cls}" style="cursor:default;"><span class="option-letter">${letter}</span><span>الخيار ${letter}</span></div>`;
      }
      return `
        <button class="${cls}" data-choose="${idx}" type="button" ${showSolution && isPractice && chosen !== undefined ? 'disabled' : ''}>
          <span class="option-letter">${letter}</span>
          <span>${letter}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="sabr-q-image-box theme-${q.imageTheme || 'light'}">
        <img src="${q.image}" alt="Question ${q.displayNum || ''}" loading="lazy" />
      </div>
      <div class="options-grid-abcd">${optsHtml}</div>
    `;
  }

  const optsHtml = q.options.map((opt, idx) => {
    let cls = 'option-btn';
    if (showSolution || isReview) {
      if (idx === q.answer) cls += ' correct';
      else if (idx === chosen) cls += ' wrong';
    } else if (idx === chosen) {
      cls += ' selected';
    }
    if (isReview) {
      return `<div class="${cls}" style="cursor:default;"><span class="option-letter">${LETTERS[idx]}</span><span>${formatRichText(opt)}</span></div>`;
    }
    return `
      <button class="${cls}" data-choose="${idx}" type="button" ${showSolution && isPractice && chosen !== undefined ? 'disabled' : ''}>
        <span class="option-letter">${LETTERS[idx]}</span>
        <span class="option-text">${formatRichText(opt)}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="question-stem">${formatRichText(q.text)}</div>
    ${renderFigureHtml(q.figure)}
    <div class="options-list">${optsHtml}</div>
  `;
}

// ================= EXAM VIEW =================
function renderExamView() {
  const s = state.session;
  const q = s.questions[s.currentIndex];
  const chosen = s.answers[s.currentIndex];
  const isFlagged = s.flagged.has(s.currentIndex);
  const isPractice = s.mode === 'practice';
  const showSolution = isPractice && (chosen !== undefined || s.revealed.has(s.currentIndex));
  const chInfo = CHAPTER_MAP[q.chapter];
  const answeredCount = Object.keys(s.answers).length;
  const pctDone = Math.round((answeredCount / s.questions.length) * 100);

  const paletteHtml = s.questions.map((item, idx) => {
    const ans = s.answers[idx];
    let cls = 'q-dot';
    if (idx === s.currentIndex) cls += ' current';
    if (ans !== undefined) {
      if (isPractice) {
        cls += ans === item.answer ? ' p-correct' : ' p-wrong';
      } else {
        cls += ' answered';
      }
    }
    if (s.flagged.has(idx)) cls += ' flagged';
    return `<button class="${cls}" data-jump="${idx}" type="button" title="السؤال ${idx + 1}">${idx + 1}</button>`;
  }).join('');

  const timerText = s.mode === 'exam' ? formatTime(s.remainingSeconds) : formatTime(s.elapsedSeconds);
  const timerCls = s.mode === 'exam'
    ? (s.remainingSeconds <= 180 ? 'danger' : s.remainingSeconds <= 600 ? 'warn' : '')
    : '';

  appRoot.innerHTML = `
    <div class="exam-topbar">
      <div class="exam-topbar-info">
        <h2>${escapeHtml(s.title)}</h2>
        <span class="exam-g-note" dir="ltr">${escapeHtml(s.note)}</span>
      </div>
      <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
        <div class="timer-box ${timerCls}" id="examTimerBox" title="${s.mode === 'exam' ? 'الوقت المتبقي' : 'الوقت المنقضي'}">
          <span>${s.mode === 'exam' ? '⏱️' : '🕒'}</span>
          <span id="examTimerDisplay">${timerText}</span>
        </div>
        ${isPractice ? `
          <button class="btn btn-outline btn-sm" id="pauseTimerBtn" type="button">
            ${s.paused ? '▶️ استئناف' : '⏸️ إيقاف مؤقت'}
          </button>
        ` : ''}
        <button class="btn btn-success btn-sm" id="submitExamTopBtn" type="button">✅ تسليم وإنهاء</button>
        <button class="btn btn-ghost btn-sm" id="exitExamBtn" type="button">خروج</button>
      </div>
    </div>

    <div class="exam-workspace">
      <section class="question-card">
        <div class="question-card-header">
          <div class="q-badges-row">
            <span class="q-num-badge">السؤال ${s.currentIndex + 1} من ${s.questions.length}</span>
            ${q.section ? `<span class="badge badge-chapter" dir="ltr">SEC ${q.section}</span>` : ''}
            ${chInfo ? `<span class="badge badge-chapter" title="${chInfo.slideFile}">CH${chInfo.num} · ${chInfo.titleAr.replace(/^الفصل \d+: /, '')}</span>` : ''}
            ${q.isGenerated ? `<span class="badge badge-generated">✨ سؤال جديد مُولَّد</span>` : ''}
            ${q.examTag && q.examTag !== 'UNKNOWN' && !q.isGenerated ? `<span class="badge badge-mid1" dir="ltr">${q.examTag}</span>` : ''}
          </div>
          <div class="q-badges-row">
            ${isPractice ? `<button class="btn btn-xs btn-video-explainer" id="openVideoExplainerBtn" type="button">🎬 شرح فيديو تفاعلي</button>` : ''}
            ${isPractice && !showSolution ? `<button class="btn btn-xs btn-outline" id="revealSolutionBtn" type="button">💡 أظهر الجواب</button>` : ''}
            <button class="btn btn-xs btn-outline flag-btn ${isFlagged ? 'flagged' : ''}" id="flagQuestionBtn" type="button">
              ${isFlagged ? '🚩 مُعلّم للمراجعة' : '🏳️ تحديد للمراجعة'}
            </button>
          </div>
        </div>

        ${renderQuestionContentHtml(q, chosen, showSolution, isPractice, false)}

        ${showSolution ? `
          <div class="solution-box ${chosen !== undefined && chosen !== q.answer ? 'wrong-border' : ''}">
            <div class="solution-header-row">
              <div class="solution-title">
                ${chosen === q.answer
                  ? '✅ إجابة صحيحة! أحسنت'
                  : chosen === undefined
                    ? `💡 الإجابة الصحيحة: (${LETTERS[q.answer]})`
                    : `❌ إجابة خاطئة — الصحيح هو الخيار (${LETTERS[q.answer]})`}
              </div>
              <button class="btn btn-xs btn-video-explainer" id="openVideoExplainerSolBtn" type="button">🎬 شاهد الشرح التفاعلي</button>
            </div>
            <div class="solution-body">${formatRichText(q.explanation)}</div>
          </div>
        ` : ''}

        <div class="question-nav-footer">
          <button class="btn btn-outline" id="prevQuestionBtn" type="button" ${s.currentIndex === 0 ? 'disabled' : ''}>
            → السؤال السابق
          </button>
          <span class="kbd-hint hide-xs">اختصارات: A–D للاختيار · ◀ ▶ للتنقل · F للتحديد</span>
          ${s.currentIndex < s.questions.length - 1
            ? `<button class="btn btn-primary" id="nextQuestionBtn" type="button">السؤال التالي ←</button>`
            : `<button class="btn btn-success" id="finishExamFooterBtn" type="button">✅ تسليم الاختبار</button>`}
        </div>
      </section>

      <aside class="exam-sidebar">
        <div class="sidebar-title">
          <span>خريطة الأسئلة</span>
          <span style="font-size:0.82rem; color:var(--text-soft);">${answeredCount} / ${s.questions.length} (${pctDone}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pctDone}%"></div></div>

        <div class="q-palette" style="max-height:360px; overflow-y:auto; padding:2px;">${paletteHtml}</div>

        <div class="palette-legend">
          <div class="legend-item"><span class="legend-swatch" style="background:var(--primary);"></span> مُجاب عليه</div>
          <div class="legend-item"><span class="legend-swatch" style="background:var(--surface-alt); border:1px solid var(--border-strong);"></span> لم يُجب</div>
          <div class="legend-item"><span class="legend-swatch" style="background:#f59e0b;"></span> للمراجعة (${s.flagged.size})</div>
          ${isPractice ? `<div class="legend-item"><span class="legend-swatch" style="background:var(--success);"></span> صحيح / خطأ</div>` : ''}
        </div>

        <button class="btn btn-success" style="width:100%;" id="submitExamSideBtn" type="button">
          ✅ تسليم ورقة الإجابة
        </button>
      </aside>
    </div>
  `;

  bindExamEvents();
}

function bindExamEvents() {
  const s = state.session;
  appRoot.querySelectorAll('[data-choose]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = Number(btn.dataset.choose);
      s.answers[s.currentIndex] = choice;
      render();
    });
  });

  appRoot.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.currentIndex = Number(btn.dataset.jump);
      render();
      if (window.scrollY > 140) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  document.getElementById('prevQuestionBtn')?.addEventListener('click', () => {
    if (s.currentIndex > 0) {
      s.currentIndex -= 1;
      render();
    }
  });

  document.getElementById('nextQuestionBtn')?.addEventListener('click', () => {
    if (s.currentIndex < s.questions.length - 1) {
      s.currentIndex += 1;
      render();
    }
  });

  document.getElementById('flagQuestionBtn')?.addEventListener('click', () => {
    if (s.flagged.has(s.currentIndex)) s.flagged.delete(s.currentIndex);
    else s.flagged.add(s.currentIndex);
    render();
  });

  document.getElementById('revealSolutionBtn')?.addEventListener('click', () => {
    s.revealed.add(s.currentIndex);
    render();
  });

  const openCurVideo = () => {
    const curQ = s.questions[s.currentIndex];
    if (curQ) videoExplainer.open(curQ);
  };
  document.getElementById('openVideoExplainerBtn')?.addEventListener('click', openCurVideo);
  document.getElementById('openVideoExplainerSolBtn')?.addEventListener('click', openCurVideo);

  document.getElementById('pauseTimerBtn')?.addEventListener('click', () => {
    s.paused = !s.paused;
    render();
  });

  const askSubmit = () => {
    const unanswered = s.questions.length - Object.keys(s.answers).length;
    const msg = unanswered > 0
      ? `لا يزال لديك <strong>${unanswered}</strong> سؤالاً بدون إجابة، و <strong>${s.flagged.size}</strong> سؤالاً محدداً للمراجعة. هل تريد التسليم الآن وعرض النتيجة؟`
      : `لقد أجبت على جميع الأسئلة (${s.questions.length}/${s.questions.length}). هل تريد تسليم الاختبار الآن؟`;
    openConfirmModal('تسليم الاختبار', msg, () => submitExam(false));
  };

  document.getElementById('submitExamTopBtn')?.addEventListener('click', askSubmit);
  document.getElementById('submitExamSideBtn')?.addEventListener('click', askSubmit);
  document.getElementById('finishExamFooterBtn')?.addEventListener('click', askSubmit);

  document.getElementById('exitExamBtn')?.addEventListener('click', () => {
    openConfirmModal(
      'الخروج من الاختبار',
      'هل تريد مغادرة الاختبار الحالي والعودة إلى منصة الاختبارات؟ (لن يتم حفظ المحاولة الحالية)',
      () => {
        stopTimer();
        state.session = null;
        state.view = 'dashboard';
        render();
      }
    );
  });
}

// ================= RESULTS VIEW =================
function renderResultsView() {
  const s = state.session;
  const r = s.results;

  const chapterEntries = Object.entries(r.chapterStats).sort((a, b) => Number(a[0]) - Number(b[0]));
  const chapterBarsHtml = chapterEntries.map(([chNum, st]) => {
    const ch = CHAPTER_MAP[Number(chNum)];
    const pct = Math.round((st.correct / st.total) * 100);
    const barColor = pct >= 80 ? 'var(--success)' : pct >= 55 ? 'var(--warning)' : 'var(--danger)';
    return `
      <div class="ch-bar-card">
        <div class="ch-bar-head">
          <span>CH${chNum}: ${ch ? ch.titleAr.replace(/^الفصل \d+: /, '') : ''}</span>
          <span style="color:${barColor};">${st.correct}/${st.total} (${pct}%)</span>
        </div>
        <div class="progress-track" style="margin-bottom:0.3rem;">
          <div class="progress-fill" style="width:${pct}%; background:${barColor};"></div>
        </div>
        <div style="font-size:0.75rem; color:var(--text-soft);" dir="ltr">📄 ${ch ? ch.slideFile : ''}</div>
      </div>
    `;
  }).join('');

  const reviewItems = s.questions
    .map((q, idx) => ({ q, idx, chosen: s.answers[idx], flagged: s.flagged.has(idx) }))
    .filter(({ q, chosen, flagged }) => {
      if (state.reviewFilter === 'wrong') return chosen !== q.answer;
      if (state.reviewFilter === 'correct') return chosen === q.answer;
      if (state.reviewFilter === 'flagged') return flagged;
      return true;
    });

  const reviewHtml = reviewItems.length
    ? reviewItems.map(({ q, idx, chosen, flagged }) => {
        const isCorrect = chosen === q.answer;
        const ch = CHAPTER_MAP[q.chapter];
        return `
          <article class="question-card">
            <div class="question-card-header">
              <div class="q-badges-row">
                <span class="q-num-badge">السؤال ${idx + 1}</span>
                ${q.section ? `<span class="badge badge-chapter" dir="ltr">SEC ${q.section}</span>` : ''}
                ${ch ? `<span class="badge badge-chapter">CH${ch.num} · ${ch.slideFile}</span>` : ''}
                ${flagged ? `<span class="badge badge-final">🚩 مُعلّم للمراجعة</span>` : ''}
              </div>
              <span class="badge" style="background:${isCorrect ? 'var(--success-bg)' : 'var(--danger-bg)'}; color:${isCorrect ? 'var(--success)' : 'var(--danger)'};">
                ${isCorrect ? '✅ إجابة صحيحة' : chosen === undefined ? `⚪ غير مُجاب · الصحيح (${LETTERS[q.answer]})` : `❌ اخترت (${LETTERS[chosen]}) والصحيح (${LETTERS[q.answer]})`}
              </span>
            </div>
            ${renderQuestionContentHtml(q, chosen, true, false, true)}
            <div class="solution-box ${isCorrect ? '' : 'wrong-border'}">
              <div class="solution-header-row">
                <div class="solution-title">📘 الإجابة والشرح:</div>
                <button class="btn btn-xs btn-video-explainer" data-open-ve-idx="${idx}" type="button">🎬 شرح فيديو تفاعلي</button>
              </div>
              <div class="solution-body">${formatRichText(q.explanation)}</div>
            </div>
          </article>
        `;
      }).join('')
    : `<div class="panel-card" style="text-align:center; padding:2rem;">لا توجد أسئلة مطابقة لهذا الفلتر 🎉</div>`;

  const wrongQuestionsInSession = s.questions.filter((q, idx) => s.answers[idx] !== q.answer);

  appRoot.innerHTML = `
    <section class="result-hero">
      <div class="score-ring" style="--pct:${r.pct}; --ring-color:${r.gradeInfo.color};">
        <div class="score-ring-inner">
          <div class="score-ring-pct">${r.pct}%</div>
          <div class="score-ring-grade" style="color:${r.gradeInfo.color};">${r.gradeInfo.grade}</div>
        </div>
      </div>

      <div>
        <h2 style="margin:0 0 0.25rem; font-size:1.35rem;">${escapeHtml(s.title)}</h2>
        <div style="color:${r.gradeInfo.color}; font-weight:800; font-size:1rem;">
          التقدير: ${r.gradeInfo.label} (${r.gradeInfo.grade}) ${s.autoSubmitted ? '· انتهى الوقت تلقائياً' : ''}
        </div>
        <div class="result-kpis">
          <div class="kpi-chip" style="color:var(--success);">✅ صحيح: ${r.correct} / ${r.total}</div>
          <div class="kpi-chip" style="color:var(--danger);">❌ خطأ: ${r.wrong}</div>
          <div class="kpi-chip" style="color:var(--text-soft);">⚪ متروك: ${r.skipped}</div>
          <div class="kpi-chip">⏱️ الزمن: ${formatTime(r.timeTakenSeconds)}</div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:0.55rem; min-width:210px;">
        ${wrongQuestionsInSession.length ? `
          <button class="btn btn-danger" id="retrySessionWrongBtn" type="button">
            🎯 أعد الأخطاء فقط (${wrongQuestionsInSession.length})
          </button>
        ` : ''}
        <button class="btn btn-primary" id="retakeExamBtn" type="button">🔄 إعادة الاختبار كاملاً</button>
        <button class="btn btn-outline" id="backHomeBtn" type="button">🏠 العودة للمنصة</button>
      </div>
    </section>

    <section class="panel-card" style="margin-bottom:1.4rem;">
      <h3>📈 تحليل الأداء حسب فصول شرائح أبو الريش</h3>
      <p class="panel-sub">استخدم هذا التحليل لمعرفة الشريحة (PDF) التي تحتاج إلى مراجعة مركزة قبل الاختبار الفعلي.</p>
      <div class="chapter-bars">${chapterBarsHtml}</div>
    </section>

    <section>
      <div class="section-head">
        <h2>📝 مراجعة الإجابات والحلول</h2>
        <div class="tab-group">
          <button class="tab-btn ${state.reviewFilter === 'all' ? 'active' : ''}" data-rev-filter="all" type="button">الكل (${r.total})</button>
          <button class="tab-btn ${state.reviewFilter === 'wrong' ? 'active' : ''}" data-rev-filter="wrong" type="button">الخاطئة والمتروكة (${r.wrong + r.skipped})</button>
          <button class="tab-btn ${state.reviewFilter === 'correct' ? 'active' : ''}" data-rev-filter="correct" type="button">الصحيحة (${r.correct})</button>
          <button class="tab-btn ${state.reviewFilter === 'flagged' ? 'active' : ''}" data-rev-filter="flagged" type="button">المعلّمة (${s.flagged.size})</button>
        </div>
      </div>
      <div class="review-list">${reviewHtml}</div>
    </section>
  `;

  appRoot.querySelectorAll('[data-rev-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reviewFilter = btn.dataset.revFilter;
      render();
    });
  });

  appRoot.querySelectorAll('[data-open-ve-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qObj = s.questions[Number(btn.dataset.openVeIdx)];
      if (qObj) videoExplainer.open(qObj);
    });
  });

  document.getElementById('retrySessionWrongBtn')?.addEventListener('click', () => {
    startExamSession({
      id: s.id + '-wrong',
      title: `إعادة الأخطاء — ${s.title}`,
      category: 'custom',
      durationMinutes: Math.max(15, wrongQuestionsInSession.length * 4),
      questions: wrongQuestionsInSession,
      mode: 'practice'
    });
  });

  document.getElementById('retakeExamBtn')?.addEventListener('click', () => {
    startExamSession({
      id: s.id,
      title: s.title,
      category: s.category,
      durationMinutes: Math.round(s.durationSeconds / 60),
      note: s.note,
      questions: s.questions,
      mode: s.mode
    });
  });

  document.getElementById('backHomeBtn')?.addEventListener('click', () => {
    state.session = null;
    state.view = 'dashboard';
    render();
  });
}

// ================= MODALS: SABR REVIEW SLIDES =================
const reviewSlidesModal = document.getElementById('reviewSlidesModal');
const reviewSlidesBody = document.getElementById('reviewSlidesBody');

function openReviewSlidesModal(secKey) {
  const secMeta = SECTION_MAP[secKey];
  const slides = SABR_BANK.reviews[secKey] || [];
  document.getElementById('reviewSlidesTitle').textContent = `📖 شرائح المراجعة — SEC ${secKey}`;
  document.getElementById('reviewSlidesSub').textContent = secMeta ? `${secMeta.titleEn} · ${secMeta.titleAr}` : '';
  reviewSlidesBody.innerHTML = slides.length
    ? slides.map((src, i) => `<img class="review-slide-img" src="${src}" alt="Review slide ${i + 1}" loading="lazy" />`).join('')
    : `<p style="text-align:center; color:var(--text-soft);">لا توجد شرائح مراجعة لهذا السكشن.</p>`;
  reviewSlidesModal.classList.remove('hidden');
}

document.getElementById('closeReviewSlidesModal').addEventListener('click', () => {
  reviewSlidesModal.classList.add('hidden');
});
reviewSlidesModal.addEventListener('click', (e) => {
  if (e.target === reviewSlidesModal) reviewSlidesModal.classList.add('hidden');
});

// ================= MODALS: FORMULA SHEET =================
const formulaModal = document.getElementById('formulaModal');
const formulaModalBody = document.getElementById('formulaModalBody');
const formulaSearchInput = document.getElementById('formulaSearchInput');

function renderFormulaSheet(query = '') {
  const q = query.trim().toLowerCase();
  const filtered = CHAPTERS.filter((ch) => {
    if (!q) return true;
    const hay = `${ch.titleAr} ${ch.titleEn} ${ch.slideFile} ${ch.formulas.map((f) => f.label + ' ' + f.eq).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  formulaModalBody.innerHTML = filtered.length
    ? filtered.map((ch) => `
        <div class="formula-ch-card">
          <div class="formula-ch-head">
            <h4>${ch.titleAr}</h4>
            <span class="badge badge-chapter" dir="ltr">${ch.slideFile}</span>
          </div>
          <div class="formula-rows">
            ${ch.formulas.map((f) => `
              <div class="formula-row">
                <div class="formula-row-label">${f.label}</div>
                <div class="formula-row-eq">${f.eq}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')
    : `<p style="text-align:center; color:var(--text-soft); padding:2rem;">لم يتم العثور على قانون مطابق للبحث.</p>`;

  renderMath(formulaModalBody);
}

document.getElementById('openFormulasBtn').addEventListener('click', () => {
  formulaModal.classList.remove('hidden');
  renderFormulaSheet(formulaSearchInput.value);
});
document.getElementById('closeFormulaModal').addEventListener('click', () => {
  formulaModal.classList.add('hidden');
});
formulaSearchInput.addEventListener('input', (e) => renderFormulaSheet(e.target.value));
formulaModal.addEventListener('click', (e) => {
  if (e.target === formulaModal) formulaModal.classList.add('hidden');
});

// ================= MODALS: CASIO fx-991EX CLASSWIZ CALCULATOR =================
const calcModal = document.getElementById('calcModal');
const casioCalc = initCasio991(calcModal, [
  document.getElementById('openCalcBtn'),
  document.getElementById('floatingCalcFab')
]);
const videoExplainer = initVideoExplainer();

// ================= CONFIRM MODAL =================
const confirmModal = document.getElementById('confirmModal');
let confirmCallback = null;

function openConfirmModal(title, htmlBody, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmBody').innerHTML = htmlBody;
  confirmCallback = onConfirm;
  confirmModal.classList.remove('hidden');
}

function closeConfirm() {
  confirmModal.classList.add('hidden');
  confirmCallback = null;
}

document.getElementById('closeConfirmModal').addEventListener('click', closeConfirm);
document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
document.getElementById('confirmOkBtn').addEventListener('click', () => {
  const cb = confirmCallback;
  closeConfirm();
  if (cb) cb();
});
confirmModal.addEventListener('click', (e) => {
  if (e.target === confirmModal) closeConfirm();
});

// ================= THEME & HEADER NAV =================
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  saveJson(STORAGE_KEYS.theme, theme);
}

applyTheme(loadJson(STORAGE_KEYS.theme, 'light'));

themeToggleBtn.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

function navigatePlatform(targetSection) {
  const doNav = () => {
    stopTimer();
    state.session = null;
    state.view = 'dashboard';
    state.mainSection = targetSection || 'home';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  if (state.view === 'exam' && state.session && !state.session.submitted) {
    openConfirmModal('الرجوع إلى المنصة', 'هل تريد مغادرة الاختبار الحالي والانتقال إلى القسم المختار؟', doNav);
  } else {
    doNav();
  }
}

document.getElementById('brandHomeBtn').addEventListener('click', () => navigatePlatform('home'));

document.querySelectorAll('[data-hnav]').forEach((btn) => {
  btn.addEventListener('click', () => navigatePlatform(btn.dataset.hnav));
});

// ================= KEYBOARD SHORTCUTS =================
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if (!formulaModal.classList.contains('hidden') || !calcModal.classList.contains('hidden') || !confirmModal.classList.contains('hidden') || !reviewSlidesModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      formulaModal.classList.add('hidden');
      calcModal.classList.add('hidden');
      reviewSlidesModal.classList.add('hidden');
      closeConfirm();
    }
    return;
  }
  if (state.view !== 'exam' || !state.session || state.session.submitted) return;

  const s = state.session;
  const k = e.key.toLowerCase();
  const mapKey = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };

  if (k in mapKey) {
    if (s.mode === 'practice' && s.answers[s.currentIndex] !== undefined) return;
    s.answers[s.currentIndex] = mapKey[k];
    render();
  } else if (e.key === 'ArrowLeft') {
    if (s.currentIndex < s.questions.length - 1) {
      s.currentIndex += 1;
      render();
    }
  } else if (e.key === 'ArrowRight') {
    if (s.currentIndex > 0) {
      s.currentIndex -= 1;
      render();
    }
  } else if (k === 'f') {
    if (s.flagged.has(s.currentIndex)) s.flagged.delete(s.currentIndex);
    else s.flagged.add(s.currentIndex);
    render();
  }
});

window.addEventListener('load', () => {
  renderMath(appRoot);
});

render();
