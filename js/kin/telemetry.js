// PHYS 103 Kin-OS Living Redesign — Real Study Telemetry Engine
// Computes 100% real, non-fabricated telemetry from localStorage history, wrongIds,
// and the authentic 777-question PHYS 103 bank (606 Sabr + 171 Verified Past Exam questions).

const DEFAULT_CHAPTERS = [
  { num: 1, slideFile: '103-CH1.pdf', titleAr: 'الفصل 1: الفيزياء والقياس والأبعاد', titleEn: 'CH 1: Physics & Measurement' },
  { num: 2, slideFile: '103-CH2.pdf', titleAr: 'الفصل 2: الحركة في بُعد واحد', titleEn: 'CH 2: Motion in One Dimension' },
  { num: 3, slideFile: '103-CH3.pdf', titleAr: 'الفصل 3: المتجهات', titleEn: 'CH 3: Vectors' },
  { num: 4, slideFile: '103-CH4.pdf', titleAr: 'الفصل 4: الحركة في بُعدين والمقذوفات', titleEn: 'CH 4: Motion in Two Dimensions' },
  { num: 5, slideFile: '103-CH5.pdf', titleAr: 'الفصل 5: قوانين نيوتن للحركة', titleEn: 'CH 5: The Laws of Motion' },
  { num: 6, slideFile: '103-CH6.pdf', titleAr: 'الفصل 6: الحركة الدائرية وتطبيقات نيوتن', titleEn: 'CH 6: Circular Motion' },
  { num: 7, slideFile: '103-CH7.pdf', titleAr: 'الفصل 7: الشغل والطاقة الحركية', titleEn: 'CH 7: Energy of a System' },
  { num: 8, slideFile: '103-CH8.pdf', titleAr: 'الفصل 8: حفظ الطاقة والقدرة', titleEn: 'CH 8: Conservation of Energy' },
  { num: 9, slideFile: '103-CH9.pdf', titleAr: 'الفصل 9: الزخم الخطي والتصادمات', titleEn: 'CH 9: Linear Momentum & Collisions' },
  { num: 10, slideFile: '103-CH10.pdf', titleAr: 'الفصل 10: الحركة الدورانية والعزم', titleEn: 'CH 10: Rotation of a Rigid Object' }
];

const MINI_BAR_COUNT = 7;
const MINI_FALLBACK_CHAPTERS = [4, 5, 6, 7, 8, 9, 10];
const MIN_BAR_HEIGHT_PCT = 18;
const MIN_SEGMENTS = 2;
const MAX_SEGMENTS = 8;

function clampInt(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function resolveChapterNum(q) {
  if (!q || typeof q !== 'object') return null;
  const direct = Number(q.chapter);
  if (Number.isInteger(direct) && direct >= 1 && direct <= 10) return direct;

  if (typeof q.section === 'string') {
    const m = q.section.match(/^(\d{1,2})\b/);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 10) return n;
    }
  }

  if (typeof q.id === 'string') {
    const m = q.id.match(/ch(\d{1,2})/i);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 10) return n;
    }
  }

  return null;
}

function resolveAttemptPct(attempt) {
  if (!attempt || typeof attempt !== 'object') return 0;
  const rawPct = Number(attempt.pct);
  if (Number.isFinite(rawPct)) return clampInt(rawPct, 0, 100);

  const correct = Number(attempt.correct);
  const total = Number(attempt.total);
  if (Number.isFinite(correct) && Number.isFinite(total) && total > 0) {
    return clampInt((correct / total) * 100, 0, 100);
  }
  return 0;
}

function formatAttemptMiniLabel(attempt, chronologicalIndex) {
  const examId = String(attempt?.examId || '').trim();
  const title = String(attempt?.title || '').trim();

  if (examId === 'wrong-drill' || examId.endsWith('-wrong')) {
    return 'أخطاء';
  }

  const sabrCh = examId.match(/^sabr-ch-(\d{1,2})$/i);
  if (sabrCh) return `CH${sabrCh[1]}`;

  const sabrSec = examId.match(/^sabr-sec-([0-9]+(?:\.[0-9]+)?)/i);
  if (sabrSec) return sabrSec[1];

  const examTerm = examId.match(/(?:final|mid1|mid2|sabr-exam-(?:m1|m2|f))-(\d{2}-[123s])/i);
  if (examTerm) return examTerm[1].toUpperCase();

  if (examId.startsWith('studio-')) {
    if (examId.includes('final')) return 'نهائي';
    if (examId.includes('mid1')) return 'نصفي1';
    if (examId.includes('mid2')) return 'نصفي2';
    if (examId.includes('rapid')) return 'سريع';
    return 'محاكي';
  }

  const titleTerm = title.match(/\b(\d{2}-[123S])\b/i);
  if (titleTerm) return titleTerm[1].toUpperCase();

  const titleCh = title.match(/\bCH\s*(\d{1,2})\b/i);
  if (titleCh) return `CH${titleCh[1]}`;

  return `#${chronologicalIndex}`;
}

function formatArabicAttempts(count) {
  if (count === 1) return 'محاولة واحدة';
  if (count === 2) return 'محاولتان';
  if (count >= 3 && count <= 10) return `${count} محاولات`;
  return `${count} محاولة`;
}

function formatArabicMistakes(count) {
  if (count === 1) return 'خطأ واحد للمراجعة';
  if (count === 2) return 'خطآن للمراجعة';
  if (count >= 3 && count <= 10) return `${count} أخطاء للمراجعة`;
  return `${count} خطأً للمراجعة`;
}

function buildStatusLine({ totalAttempts, avgPct, wrongCount, totalBankQuestions, priorityChapter }) {
  const priLabel = priorityChapter?.label || 'CH1';

  if (totalAttempts === 0 && wrongCount === 0) {
    if (totalBankQuestions > 0) {
      return `بنك كامل يضم ${totalBankQuestions} سؤالاً موزّعة على 10 فصول — جاهز للانطلاق`;
    }
    return 'سجل نظيف تماماً — ابدأ أول محاكاة لقياس جاهزيتك';
  }

  if (totalAttempts === 0 && wrongCount > 0) {
    return `${formatArabicMistakes(wrongCount)} — الأولوية الحالية للفصل ${priLabel}`;
  }

  if (wrongCount === 0) {
    return `${formatArabicAttempts(totalAttempts)} بمتوسط ${avgPct}% — سجل أخطائك نظيف تماماً`;
  }

  return `${formatArabicAttempts(totalAttempts)} بمتوسط ${avgPct}% · ${formatArabicMistakes(wrongCount)} (الأولوية: ${priLabel})`;
}

/**
 * Computes real, non-fabricated Kin-OS study telemetry from localStorage state
 * and the authentic PHYS 103 question bank.
 *
 * @param {Object} params
 * @param {Array} [params.history] - Attempt history array (newest first, as stored in state.history)
 * @param {Set<string>|Array<string>} [params.wrongIds] - Unresolved wrong question IDs
 * @param {Array} [params.sabrQuestions] - Sabr bank questions (606 questions)
 * @param {Array} [params.allExams] - All past exams (51 exams; verified + reconstructed)
 * @param {Array} [params.chapters] - Chapter metadata list (CHAPTERS from formulas.js)
 */
export function computeKinTelemetry(params) {
  const {
    history = [],
    wrongIds = [],
    sabrQuestions = [],
    allExams = [],
    chapters = []
  } = params && typeof params === 'object' ? params : {};
  // 1. Normalize chapter metadata map (CH1..CH10)
  const chapterMetaMap = new Map(DEFAULT_CHAPTERS.map((c) => [c.num, c]));
  if (Array.isArray(chapters)) {
    for (const ch of chapters) {
      const num = Number(ch?.num);
      if (Number.isInteger(num) && num >= 1 && num <= 10) {
        const base = chapterMetaMap.get(num);
        chapterMetaMap.set(num, {
          num,
          slideFile: ch.slideFile || base.slideFile,
          titleAr: ch.titleAr || base.titleAr,
          titleEn: ch.titleEn || base.titleEn
        });
      }
    }
  }

  // 2. Build deduplicated unique question map across allExams + sabrQuestions (matches app.js QUESTION_BY_ID -> 777 unique Qs)
  const questionById = new Map();
  let anonymousCounter = 0;

  const registerQuestion = (q) => {
    if (!q || typeof q !== 'object') return;
    const ch = resolveChapterNum(q);
    if (ch === null) return;
    const id = typeof q.id === 'string' && q.id.length > 0 ? q.id : `__anon_${++anonymousCounter}`;
    if (!questionById.has(id)) {
      questionById.set(id, { id, chapter: ch });
    }
  };

  if (Array.isArray(allExams)) {
    for (const ex of allExams) {
      if (Array.isArray(ex?.questions)) {
        for (const q of ex.questions) registerQuestion(q);
      }
    }
  }

  if (Array.isArray(sabrQuestions)) {
    for (const q of sabrQuestions) registerQuestion(q);
  }

  // 3. Count real questions per chapter (1..10)
  const qCountByCh = {};
  const wrongByCh = {};
  for (let ch = 1; ch <= 10; ch++) {
    qCountByCh[ch] = 0;
    wrongByCh[ch] = 0;
  }

  for (const q of questionById.values()) {
    qCountByCh[q.chapter] += 1;
  }

  const totalBankQuestions = questionById.size;

  // 4. Normalize wrongIds (supports Set or Array) and attribute to chapters
  const uniqueWrongIds = new Set();
  if (wrongIds instanceof Set) {
    for (const id of wrongIds) {
      if (typeof id === 'string' && id.length > 0) uniqueWrongIds.add(id);
    }
  } else if (Array.isArray(wrongIds)) {
    for (const id of wrongIds) {
      if (typeof id === 'string' && id.length > 0) uniqueWrongIds.add(id);
    }
  }

  let wrongCount = 0;
  if (totalBankQuestions > 0) {
    // Match app.js exactly: count unresolved wrongIds present in the real question bank
    for (const id of uniqueWrongIds) {
      const q = questionById.get(id);
      if (q) {
        wrongCount += 1;
        wrongByCh[q.chapter] += 1;
      }
    }
  } else {
    // Isolated fallback if invoked without bank arrays
    for (const id of uniqueWrongIds) {
      wrongCount += 1;
      const m = id.match(/ch(\d{1,2})/i);
      if (m) {
        const ch = Number(m[1]);
        if (ch >= 1 && ch <= 10) wrongByCh[ch] += 1;
      }
    }
  }

  // 5. Normalize attempt history & compute aggregate scores
  const normalizedHistory = Array.isArray(history)
    ? history
        .filter((h) => h && typeof h === 'object')
        .map((h) => ({
          ...h,
          pct: resolveAttemptPct(h)
        }))
    : [];

  const totalAttempts = normalizedHistory.length;
  const avgPct = totalAttempts > 0
    ? clampInt(
        normalizedHistory.reduce((sum, h) => sum + h.pct, 0) / totalAttempts,
        0,
        100
      )
    : 0;

  let readinessPct;
  if (totalAttempts > 0) {
    readinessPct = avgPct;
  } else if (wrongCount === 0) {
    readinessPct = 100;
  } else if (totalBankQuestions > 0) {
    readinessPct = clampInt(((totalBankQuestions - wrongCount) / totalBankQuestions) * 100, 0, 99);
  } else {
    readinessPct = clampInt(100 - wrongCount * 5, 0, 99);
  }

  // 6. Determine the highest-priority chapter (acid-lime highlight in Act III)
  // If user has mistakes: chapter with most wrong answers (tie-break: higher qCount, then higher ch).
  // Otherwise: chapter with largest real question volume in Abu Al-Reesh's bank.
  let priorityCh = 2;
  let bestWrong = -1;
  let bestVolume = -1;

  for (let ch = 1; ch <= 10; ch++) {
    const w = wrongByCh[ch];
    const qCnt = qCountByCh[ch];
    if (wrongCount > 0) {
      if (w > bestWrong || (w === bestWrong && qCnt >= bestVolume)) {
        bestWrong = w;
        bestVolume = qCnt;
        priorityCh = ch;
      }
    } else if (qCnt >= bestVolume) {
      bestVolume = qCnt;
      priorityCh = ch;
    }
  }

  // 7. Build Act III chapterBars (10 columns: CH1..CH10)
  const maxChapterQ = Math.max(0, ...Object.values(qCountByCh));
  const chapterBars = [];

  for (let ch = 1; ch <= 10; ch++) {
    const meta = chapterMetaMap.get(ch);
    const qCount = qCountByCh[ch];
    const wrongInCh = wrongByCh[ch];
    const heightPct = qCount > 0 && maxChapterQ > 0
      ? clampInt((qCount / maxChapterQ) * 100, MIN_BAR_HEIGHT_PCT, 100)
      : 0;
    const segments = qCount > 0
      ? clampInt((heightPct / 100) * MAX_SEGMENTS, MIN_SEGMENTS, MAX_SEGMENTS)
      : 0;

    chapterBars.push({
      ch,
      label: `CH${ch}`,
      qCount,
      wrongInCh,
      heightPct,
      segments,
      isLime: ch === priorityCh,
      titleAr: meta.titleAr,
      titleEn: meta.titleEn,
      slideFile: meta.slideFile
    });
  }

  const priorityBar = chapterBars.find((b) => b.isLime) || chapterBars[0];

  // 8. Build Act II miniBars (always 7 bars; final bar highlighted in acid-lime #d9ff3f)
  const miniChCounts = MINI_FALLBACK_CHAPTERS.map((ch) => qCountByCh[ch]);
  const maxMiniChQ = Math.max(0, ...miniChCounts);
  const bankMiniBars = MINI_FALLBACK_CHAPTERS.map((ch, idx) => {
    const qCount = qCountByCh[ch];
    const pct = qCount > 0 && maxMiniChQ > 0
      ? clampInt((qCount / maxMiniChQ) * 100, MIN_BAR_HEIGHT_PCT, 100)
      : 0;
    return {
      label: `CH${ch}`,
      pct,
      isLime: idx === MINI_BAR_COUNT - 1,
      rawValue: qCount,
      source: 'bank'
    };
  });

  let miniBars;
  let miniMode;

  if (totalAttempts === 0) {
    miniBars = bankMiniBars;
    miniMode = 'chapters';
  } else {
    // state.history is newest-first; take up to 7 most recent and order chronologically (oldest -> newest)
    const recentCount = Math.min(MINI_BAR_COUNT, totalAttempts);
    const recentChronological = normalizedHistory.slice(0, recentCount).reverse();
    const startOrdinal = totalAttempts - recentCount + 1;

    const attemptBars = recentChronological.map((attempt, i) => ({
      label: formatAttemptMiniLabel(attempt, startOrdinal + i),
      pct: attempt.pct,
      isLime: false,
      rawValue: attempt.pct,
      source: 'attempt'
    }));

    if (recentCount >= MINI_BAR_COUNT) {
      miniBars = attemptBars;
      miniMode = 'attempts';
    } else {
      // Fill leading slots with real CH4..CH9 bank distribution (never fabricate attempt scores)
      const leadCount = MINI_BAR_COUNT - recentCount;
      const leadBankBars = bankMiniBars.slice(0, leadCount).map((b) => ({
        ...b,
        isLime: false
      }));
      miniBars = [...leadBankBars, ...attemptBars];
      miniMode = 'mixed';
    }

    // Final bar (newest real attempt) is always highlighted in acid-lime #d9ff3f
    miniBars[MINI_BAR_COUNT - 1].isLime = true;
  }

  const miniBadge = totalAttempts > 0 ? `${avgPct}%` : `${readinessPct}%`;
  const priorityChapter = {
    ch: priorityBar.ch,
    label: priorityBar.label,
    qCount: priorityBar.qCount,
    wrongInCh: priorityBar.wrongInCh,
    titleAr: priorityBar.titleAr,
    slideFile: priorityBar.slideFile
  };

  const statusLine = buildStatusLine({
    totalAttempts,
    avgPct,
    wrongCount,
    totalBankQuestions,
    priorityChapter
  });

  return {
    miniBars,
    chapterBars,
    readinessPct,
    totalAttempts,
    wrongCount,
    avgPct,
    statusLine,
    totalBankQuestions,
    miniMode,
    miniBadge,
    priorityChapter
  };
}
