// Cinema-Grade 3Blue1Brown / Manim Interactive Explainer + Studio Neural Audio Player for PHYS 103
// Supports Studio Saudi Arabic Neural MP3s (audioSrc + stepCues), upgraded Arabic Web Speech fallback,
// 26 topic-specific 60fps HiDPI Manim physics simulations with live visualLabels glass badges,
// zero-scrollbar auto-fit KaTeX equation cards, ambient chord pad, and translucent Question Peek.

import { SABR_BANK } from './data/sabr_bank.js';

const LETTERS = ['A', 'B', 'C', 'D'];

const CHAPTER_META = {
  1: { en: 'Physics & Measurement', ar: 'الفيزياء والقياس والأبعاد' },
  2: { en: 'Motion in One Dimension', ar: 'الحركة في بُعد واحد' },
  3: { en: 'Vectors & Components', ar: 'المتجهات ومركّباتها' },
  4: { en: 'Motion in Two Dimensions', ar: 'الحركة في بُعدين والمقذوفات' },
  5: { en: "Newton's Laws of Motion", ar: 'قوانين نيوتن والاحتكاك' },
  6: { en: 'Uniform Circular Motion', ar: 'الحركة الدائرية المنتظمة' },
  7: { en: 'Work & Kinetic Energy', ar: 'الشغل والطاقة الحركية' },
  8: { en: 'Conservation of Energy', ar: 'حفظ الطاقة الميكانيكية' },
  9: { en: 'Linear Momentum & Collisions', ar: 'الزخم الخطي والتصادمات' },
  10: { en: 'Torque & Rotational Dynamics', ar: 'العزم والحركة الدورانية' }
};

export const VALID_VISUAL_TYPES = new Set([
  'dimensional_analysis',
  'unit_conversion',
  'kinematics_1d',
  'kinematics_graph',
  'free_fall',
  'vector_components',
  'vector_addition',
  'motion_2d',
  'projectile_ground',
  'projectile_cliff',
  'circular_motion',
  'newton_forces',
  'incline_plane',
  'connected_blocks',
  'equilibrium_ropes',
  'banked_curve',
  'conical_pendulum',
  'work_constant',
  'fx_graph',
  'spring_work',
  'energy_conservation',
  'energy_friction',
  'impulse_rebound',
  'collision_1d',
  'collision_2d',
  'torque_rotation'
]);

// Lazy lookup map so Sabr questions always retain audioSrc/stepCues/visualType/visualLabels
// even if a wrapper object omitted forwarding them.
let _sabrById = null;
function enrichQuestionMeta(q) {
  if (!q || typeof q !== 'object') return q;
  if (q.audioSrc && q.visualType && q.visualLabels && q.stepCues) return q;
  if (q.id && typeof q.id === 'string' && q.id.startsWith('sabr-') && SABR_BANK?.questions) {
    if (!_sabrById) {
      _sabrById = new Map(SABR_BANK.questions.map((item) => [item.id, item]));
    }
    const raw = _sabrById.get(q.id);
    if (raw) {
      return {
        ...q,
        audioSrc: q.audioSrc ?? raw.audioSrc ?? null,
        stepCues: q.stepCues ?? raw.stepCues ?? null,
        visualType: q.visualType ?? raw.visualType ?? null,
        visualLabels: q.visualLabels ?? raw.visualLabels ?? null,
        snippet: q.snippet ?? raw.snippet ?? ''
      };
    }
  }
  return q;
}

// ================= ARABIC TTS NORMALIZATION =================

function latexToSpokenArabic(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 تقسيم $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'جذر $1')
    .replace(/\\times|\\cdot/g, ' ضرب ')
    .replace(/\\approx/g, ' يساوي تقريباً ')
    .replace(/\\neq/g, ' لا يساوي ')
    .replace(/\\le/g, ' أصغر أو يساوي ')
    .replace(/\\ge/g, ' أكبر أو يساوي ')
    .replace(/\\vec\{([^}]+)\}/g, 'المتجه $1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\Delta/g, 'التغير في ')
    .replace(/\\theta/g, 'الزاوية ثيتا')
    .replace(/\\omega/g, 'السرعة الزاوية أوميغا')
    .replace(/\\alpha/g, 'التسارع الزاوي ألفا')
    .replace(/\\tau/g, 'العزم تاو')
    .replace(/\\mu_?[sk]?/g, 'معامل الاحتكاك ميو')
    .replace(/\\pi/g, 'باي')
    .replace(/\\sin/g, 'ساين')
    .replace(/\\cos/g, 'كوساين')
    .replace(/\\tan/g, 'تان')
    .replace(/\\,|\\;|\\quad/g, ' ')
    .replace(/\^2/g, ' تربيع')
    .replace(/\^3/g, ' تكعيب')
    .replace(/[\\{}^_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeArabicForTTS(text) {
  if (!text) return '';
  return latexToSpokenArabic(text)
    .replace(/rad\/s(?:\^?2|²)/gi, 'راديان لكل ثانية تربيع')
    .replace(/rad\/s/gi, 'راديان لكل ثانية')
    .replace(/m\/s(?:\^?2|²)/gi, 'متر لكل ثانية تربيع')
    .replace(/m\/s/gi, 'متر لكل ثانية')
    .replace(/km\/h/gi, 'كيلومتر في الساعة')
    .replace(/kg[·.*]m\/s/gi, 'كيلوغرام متر لكل ثانية')
    .replace(/N[·.*]m/gi, 'نيوتن متر')
    .replace(/\(\s*A\s*\)/g, ' إيه ')
    .replace(/\(\s*B\s*\)/g, ' بي ')
    .replace(/\(\s*C\s*\)/g, ' سي ')
    .replace(/\(\s*D\s*\)/g, ' دي ')
    .replace(/(?<![A-Za-z])A(?![A-Za-z])/g, 'إيه')
    .replace(/(?<![A-Za-z])B(?![A-Za-z])/g, 'بي')
    .replace(/(?<![A-Za-z])C(?![A-Za-z])/g, 'سي')
    .replace(/(?<![A-Za-z])D(?![A-Za-z])/g, 'دي')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildAutoSteps(q) {
  const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
  const ansLetter = LETTERS[ansIdx] || 'A';

  const exp = String(q.explanation || '').trim();
  const mathBlocks = [...exp.matchAll(/\$\$([\s\S]+?)\$\$/g)].map((m) => m[1].trim());
  const inlineMaths = [...exp.matchAll(/\$([^$]+?)\$/g)].map((m) => m[1].trim());
  const allEqs = [...mathBlocks, ...inlineMaths].filter((e) => e.length >= 3);

  const sentences = exp
    .split(/\n+/)
    .map((s) => s.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);

  const chInfo = CHAPTER_META[q.chapter] || CHAPTER_META[2];
  const secTag = q.section ? `SEC ${q.section}` : `CH${q.chapter || 1}`;

  const eq1 = allEqs[0] || `\\text{${secTag}} \\quad (g = 9.8\\,\\text{m/s}^2)`;
  const eq2 = allEqs[1] || allEqs[0] || `\\text{Answer: } (${ansLetter})`;
  const eq3 = allEqs.length >= 3 ? allEqs[allEqs.length - 1] : eq2;

  const cleanAnsEq = q.isImageQuestion
    ? `\\text{Correct Choice: } (${ansLetter})`
    : (q.options?.[ansIdx] && q.options[ansIdx].includes('$')
      ? `(${ansLetter})\\; ${q.options[ansIdx].replace(/\$/g, '')}`
      : `\\text{Answer: } (${ansLetter})`);

  const voice1 = sentences[0]
    ? normalizeArabicForTTS(sentences[0])
    : `نبدأ بتحليل معطيات هذا السؤال من فصل ${chInfo.ar} وتحديد المطلوب بدقة.`;
  const voice2 = sentences[1]
    ? normalizeArabicForTTS(sentences[1])
    : `نختار القانون الفيزيائي المناسب من شرائح المنسق أبو الريش ونرتب حدود المعادلة.`;
  const voice3 = sentences.slice(2).join(' ')
    ? normalizeArabicForTTS(sentences.slice(2).join(' '))
    : `نعوض بالقيم العددية المعطاة خطوة بخطوة مع مراعاة الوحدات والإشارات.`;
  const voice4 = normalizeArabicForTTS(`وبذلك نصل إلى النتيجة النهائية، والإجابة الصحيحة هي الخيار (${ansLetter}).`);

  return [
    { badge: 'STEP 1 • المعطيات والمنهجية', title: 'تحليل المسألة والمعطيات', eq: eq1, voice: voice1 },
    { badge: 'STEP 2 • القانون الأساسي', title: 'تطبيق القانون الفيزيائي', eq: eq2, voice: voice2 },
    { badge: 'STEP 3 • التعويض والحساب', title: 'الحساب الرياضي خطوة بخطوة', eq: eq3, voice: voice3 },
    { badge: 'FINAL • الإجابة الصحيحة', title: `الخيار المعتمد (${ansLetter})`, eq: cleanAnsEq, voice: voice4 }
  ];
}

// ================= WEB AUDIO CHIME & WARM AMBIENT CHORD PAD =================

function playStepChime(isFinal = false, subtle = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ac = new AudioCtx();
    const now = ac.currentTime;
    const peak = subtle ? 0.022 : 0.045;
    const notes = isFinal ? [523.25, 659.25, 783.99] : [440, 587.33];
    notes.forEach((f, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const st = now + idx * 0.06;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(peak, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0006, st + 0.28);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(st);
      osc.stop(st + 0.32);
    });
    setTimeout(() => { try { ac.close(); } catch {} }, 600);
  } catch {
    // ignore autoplay restriction
  }
}

class WarmAmbientPad {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.running = false;
  }

  start() {
    if (this.running) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.Q.value = 0.7;

      const now = ctx.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.036, now + 1.1);

      filter.connect(master);
      master.connect(ctx.destination);

      // Warm Dmaj9 ambient triad (soft sine + gentle detuned shimmer)
      const freqs = [146.83, 220.0, 277.18, 329.63];
      const oscNodes = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 3.5;
        g.gain.value = idx === 0 ? 0.34 : 0.22;
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        return osc;
      });

      // Slow subtle filter breathing LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 95;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(now);

      this.ctx = ctx;
      this.master = master;
      this.nodes = [...oscNodes, lfo];
      this.running = true;
    } catch {
      this.running = false;
    }
  }

  stop() {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
    const master = this.master;
    const nodes = this.nodes;
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.running = false;
    try {
      const now = ctx.currentTime;
      master?.gain.cancelScheduledValues(now);
      master?.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master?.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      setTimeout(() => {
        nodes.forEach((n) => { try { n.stop(); } catch {} });
        try { ctx.close(); } catch {}
      }, 430);
    } catch {
      try { ctx.close(); } catch {}
    }
  }
}

// ================= VISUAL TYPE RESOLVER & LABEL NORMALIZER =================

function resolveVisualType(q) {
  if (q?.visualType && VALID_VISUAL_TYPES.has(q.visualType)) {
    return q.visualType;
  }
  const ch = Number(q?.chapter || 1);
  const sec = String(q?.section || '');
  const blob = `${q?.text || ''} ${q?.snippet || ''} ${q?.sectionTitle || ''} ${q?.explanation || ''}`.toLowerCase();

  if (ch === 1) {
    if (sec === '1.5' || /convert|conversion|km\/h|mile|mi\b|inch|cm\b|unit|تحويل/.test(blob)) {
      return 'unit_conversion';
    }
    return 'dimensional_analysis';
  }
  if (ch === 2) {
    if (sec === '2.6' || /drop|fell|fall|thrown vertically|straight up|well|cliff|سقوط|رأسي/.test(blob)) {
      return 'free_fall';
    }
    if (/graph|slope|area under|curve|plot|رسم بياني|منحنى/.test(blob)) {
      return 'kinematics_graph';
    }
    return 'kinematics_1d';
  }
  if (ch === 3) {
    if (sec === '3.3' || /resultant|sum|add|a \+ b|a - 2b|محصلة/.test(blob)) {
      return 'vector_addition';
    }
    return 'vector_components';
  }
  if (ch === 4) {
    if (sec === '4.4' || sec === '4.5' || /circle|circular|centripetal|radial|دائر/.test(blob)) {
      return 'circular_motion';
    }
    if (sec === '4.3' || /projectile|kicked|launch|range|shell|cannon|artillery|tank|fired|mortar|مقذوف|مدى|قذيفة|دبابة|مدفع/.test(blob)) {
      if (/cliff|building|roof|tower|table|horizontally|حافة|مبنى|برج|أفقياً/.test(blob)) {
        return 'projectile_cliff';
      }
      return 'projectile_ground';
    }
    return 'motion_2d';
  }
  if (ch === 5) {
    if (/incline|ramp|slope|wedge|مائل|منحدر/.test(blob)) return 'incline_plane';
    if (/pulley|atwood|connected|two blocks|two masses|بكرة|متصل/.test(blob)) return 'connected_blocks';
    if (/rope|cord|cable|hanging|equilibrium|ceiling|حبل|متزن|اتزان/.test(blob)) return 'equilibrium_ropes';
    return 'newton_forces';
  }
  if (ch === 6) {
    if (/banked|highway|roadway|curve|مائل/.test(blob)) return 'banked_curve';
    if (/conical|pendulum|مخروطي|بندول/.test(blob)) return 'conical_pendulum';
    return 'circular_motion';
  }
  if (ch === 7) {
    if (/spring|hooke|k =|نابض|زنبرك/.test(blob)) return 'spring_work';
    if (/graph|f\(x\)|varying|area|تكامل|منحنى/.test(blob)) return 'fx_graph';
    return 'work_constant';
  }
  if (ch === 8) {
    if (sec === '8.4' || /friction|rough|thermal|nonconservative|احتكاك|خشن/.test(blob)) {
      return 'energy_friction';
    }
    return 'energy_conservation';
  }
  if (ch === 9) {
    if (sec === '9.2' || /impulse|rebound|wall|bounce|دفع|ارتداد|جدار/.test(blob)) return 'impulse_rebound';
    if (sec === '9.4' || /2d|two-dimensional|glancing|angle|بُعدين|زاوية/.test(blob)) return 'collision_2d';
    return 'collision_1d';
  }
  if (ch === 10) return 'torque_rotation';
  return 'kinematics_1d';
}

function normalizeVisualLabels(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .slice(0, 4);
  }
  if (typeof raw === 'object') {
    return Object.entries(raw)
      .map(([k, v]) => {
        const val = String(v ?? '').trim();
        if (!val) return '';
        if (/^(top|bottom)(Left|Right)$/i.test(k) || /^l\d+$/i.test(k)) return val;
        return val.includes('=') ? val : `${k} = ${val}`;
      })
      .filter(Boolean)
      .slice(0, 4);
  }
  return [];
}

// ================= MANIM 60FPS CANVAS PRIMITIVES =================

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawBlueprintBackdrop(ctx, W, H, stepIdx, totalSteps) {
  const isFinal = stepIdx >= totalSteps - 1;
  // Deep Manim midnight radial backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 24, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, isFinal ? '#10243b' : '#111e38');
  bg.addColorStop(1, '#080e1d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle blueprint grid
  ctx.save();
  ctx.strokeStyle = isFinal ? 'rgba(52, 211, 153, 0.065)' : 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 26) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 26) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();
}

function drawArrow(ctx, x1, y1, x2, y2, color, label = '', lxOff = 0, lyOff = -10, lw = 2.6) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) return;
  const ang = Math.atan2(dy, dx);
  const head = Math.min(10, dist * 0.36);

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 7;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - head * 0.65 * Math.cos(ang), y2 - head * 0.65 * Math.sin(ang));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.shadowBlur = 0;
    ctx.font = '700 12.5px "JetBrains Mono", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mx = (x1 + x2) / 2 + lxOff;
    const my = (y1 + y2) / 2 + lyOff;
    ctx.strokeStyle = 'rgba(8, 14, 29, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.strokeText(label, mx, my);
    ctx.fillStyle = color;
    ctx.fillText(label, mx, my);
  }
  ctx.restore();
}

function drawParticle(ctx, x, y, r, color, core = '#ffffff') {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.6);
  g.addColorStop(0, color);
  g.addColorStop(0.45, color + '88');
  g.addColorStop(1, color + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlassTag(ctx, x, y, text, accent = '#38bdf8', align = 'left') {
  if (!text) return;
  ctx.save();
  ctx.font = '700 11.5px "JetBrains Mono", Inter, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 10;
  const h = 23;
  const w = Math.min(220, metrics.width + padX * 2);
  let bx = x;
  if (align === 'right') bx = x - w;
  else if (align === 'center') bx = x - w / 2;

  ctx.fillStyle = 'rgba(10, 18, 36, 0.78)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.25;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  roundRectPath(ctx, bx, y, w, h, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, y + h / 2 + 0.5, w - 12);
  ctx.restore();
}

function drawVisualLabelBadges(ctx, W, H, labels, stepIdx, totalSteps) {
  if (!labels || !labels.length) return;
  const isFinal = stepIdx >= totalSteps - 1;
  const accents = isFinal
    ? ['#34d399', '#38bdf8', '#facc15', '#f472b6']
    : ['#38bdf8', '#facc15', '#34d399', '#f472b6'];
  const slots = [
    { x: 10, y: 10, align: 'left' },
    { x: W - 10, y: 10, align: 'right' },
    { x: 10, y: H - 33, align: 'left' },
    { x: W - 10, y: H - 33, align: 'right' }
  ];
  labels.forEach((lbl, i) => {
    if (i >= slots.length) return;
    const s = slots[i];
    drawGlassTag(ctx, s.x, s.y, lbl, accents[i % accents.length], s.align);
  });
}

function drawSpring(ctx, x1, y1, x2, y2, coils = 9, amp = 11, color = '#38bdf8') {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 12) return;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = 12;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
  const segs = coils * 2;
  const bodyLen = len - lead * 2;
  for (let i = 1; i <= segs; i++) {
    const frac = i / segs;
    const dist = lead + bodyLen * frac;
    const side = i === segs ? 0 : (i % 2 === 0 ? -1 : 1) * amp;
    ctx.lineTo(x1 + ux * dist + nx * side, y1 + uy * dist + ny * side);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawBracket(ctx, x1, y1, x2, y2, label, color = '#94a3b8', offset = 14) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  if (horiz) {
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 5); ctx.lineTo(x1, y1 + 5);
    ctx.moveTo(x2, y2 - 5); ctx.lineTo(x2, y2 + 5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x1 - 5, y1); ctx.lineTo(x1 + 5, y1);
    ctx.moveTo(x2 - 5, y2); ctx.lineTo(x2 + 5, y2);
    ctx.stroke();
  }
  if (label) {
    ctx.font = '700 12px "JetBrains Mono", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, (x1 + x2) / 2 + (horiz ? 0 : offset), (y1 + y2) / 2 + (horiz ? offset : 0));
  }
  ctx.restore();
}

function drawTitleOverlay(ctx, W, y, text, color = '#93c5fd') {
  ctx.save();
  ctx.font = '700 12px "JetBrains Mono", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, y);
  ctx.restore();
}

// ================= TANK PROJECTILE SIMULATION HELPERS (K2 / XK2 Style) =================

function drawK2Tank(ctx, anchorX, groundY, barrelRad, recoil = 0, scale = 1, opts = {}) {
  // anchorX is the horizontal center of the tank hull; groundY is track bottom contact line.
  // Returns { mx, my } exact world coordinates of the cannon muzzle tip.
  const s = scale;
  const hullKick = recoil * 3.2 * s;
  const barrelKick = recoil * 9.5 * s;
  const pitch = recoil * -0.022;
  const cx = anchorX - hullKick;
  const flagWave = Math.sin((opts.t || 0) * 6.5) * 2.2 * s;

  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(s, s);

  // Subtle ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 43, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear dust kickup when firing
  if (recoil > 0.05) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const puffR = (7 + i * 5) * (0.65 + (1 - recoil) * 0.55);
      const px = -34 - i * 8 - (1 - recoil) * 10;
      const py = -4 - i * 2.6;
      const alpha = Math.max(0, recoil * (0.38 - i * 0.07));
      ctx.fillStyle = `rgba(196, 174, 134, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, puffR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.rotate(pitch);

  // 1. Track loop & running gear (6 road wheels + idler + drive sprocket)
  ctx.fillStyle = '#1f241f';
  ctx.strokeStyle = '#474334';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-31, -13);
  ctx.lineTo(31, -13);
  ctx.lineTo(36, -6);
  ctx.lineTo(29, 0);
  ctx.lineTo(-29, 0);
  ctx.lineTo(-35, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Track inner olive backing
  ctx.fillStyle = '#2d3025';
  ctx.fillRect(-28, -11, 56, 9);

  // 6 road wheels (matching K2 layout)
  for (let i = 0; i < 6; i++) {
    const wx = -21 + i * 8.4;
    const wy = -5.2;
    ctx.fillStyle = '#5c553d';
    ctx.beginPath();
    ctx.arc(wx, wy, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#22261e';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = '#8b7e58';
    ctx.beginPath();
    ctx.arc(wx, wy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rear drive sprocket & front idler
  [-30.5, 30.8].forEach((wx, idx) => {
    ctx.fillStyle = idx === 0 ? '#4b4531' : '#57503a';
    ctx.beginPath();
    ctx.arc(wx, -8.2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f241e';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  });

  // 2. Hull body (sloped K2 modern armor with camo)
  ctx.beginPath();
  ctx.moveTo(-36, -13);
  ctx.lineTo(-34, -20.5);
  ctx.lineTo(22, -20.5);
  ctx.lineTo(38, -14);
  ctx.lineTo(36, -10.5);
  ctx.lineTo(-35, -10.5);
  ctx.closePath();
  ctx.fillStyle = '#556142';
  ctx.fill();

  // Side skirt ERA camo patches
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#8d7d56';
  ctx.beginPath();
  ctx.moveTo(-26, -21); ctx.lineTo(-10, -21); ctx.lineTo(-14, -10); ctx.lineTo(-29, -10); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -21); ctx.lineTo(24, -21); ctx.lineTo(18, -10); ctx.lineTo(3, -10); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3327';
  ctx.beginPath();
  ctx.moveTo(-6, -21); ctx.lineTo(6, -21); ctx.lineTo(1, -10); ctx.lineTo(-9, -10); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -21); ctx.lineTo(39, -14); ctx.lineTo(30, -10); ctx.lineTo(22, -10); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Hull outline & ERA skirt segment lines
  ctx.strokeStyle = '#9aa88c';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-36, -13);
  ctx.lineTo(-34, -20.5);
  ctx.lineTo(22, -20.5);
  ctx.lineTo(38, -14);
  ctx.lineTo(36, -10.5);
  ctx.lineTo(-35, -10.5);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(20, 24, 18, 0.55)';
  ctx.lineWidth = 0.8;
  for (let x = -25; x <= 20; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, -20.2);
    ctx.lineTo(x, -10.8);
    ctx.stroke();
  }

  // Subtle K2 front stencil
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.font = '700 4.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('K2', 28, -13.2);

  // 3. Main gun barrel (pivots at mantlet with smooth recoil)
  const pivotX = 11.5;
  const pivotY = -27.2;
  const barrelLen = 49;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(barrelRad);
  const bx0 = -barrelKick;

  // Barrel base sleeve
  ctx.fillStyle = '#3b4333';
  ctx.fillRect(bx0, -3.1, 13, 6.2);
  // Main tube
  const tubeGrad = ctx.createLinearGradient(0, -2.5, 0, 2.5);
  tubeGrad.addColorStop(0, '#788464');
  tubeGrad.addColorStop(0.5, '#555f46');
  tubeGrad.addColorStop(1, '#2f3527');
  ctx.fillStyle = tubeGrad;
  ctx.fillRect(bx0 + 4, -2.15, barrelLen - 4, 4.3);
  // Camo band on barrel
  ctx.fillStyle = '#8b7b56';
  ctx.fillRect(bx0 + 28, -2.15, 8.5, 4.3);
  // Iconic mid-barrel bore evacuator (fume extractor)
  const evacGrad = ctx.createLinearGradient(0, -3.6, 0, 3.6);
  evacGrad.addColorStop(0, '#6a7459');
  evacGrad.addColorStop(0.5, '#464f39');
  evacGrad.addColorStop(1, '#262c20');
  ctx.fillStyle = evacGrad;
  ctx.beginPath();
  ctx.moveTo(bx0 + 18, -2.2);
  ctx.lineTo(bx0 + 20, -3.4);
  ctx.lineTo(bx0 + 26.5, -3.4);
  ctx.lineTo(bx0 + 28.5, -2.2);
  ctx.lineTo(bx0 + 28.5, 2.2);
  ctx.lineTo(bx0 + 26.5, 3.4);
  ctx.lineTo(bx0 + 20, 3.4);
  ctx.lineTo(bx0 + 18, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1f241c';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Muzzle tip collar & reference sensor
  ctx.fillStyle = '#303628';
  ctx.fillRect(bx0 + barrelLen - 3, -2.6, 3.4, 5.2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(bx0 + barrelLen - 1.8, -3.5, 1.4, 1.2);
  ctx.restore();

  // 4. Turret (angular low-profile K2 turret)
  ctx.beginPath();
  ctx.moveTo(-25, -20.5);
  ctx.lineTo(-27, -29.2);
  ctx.lineTo(-14, -31.8);
  ctx.lineTo(7, -31.8);
  ctx.lineTo(18.5, -26.8);
  ctx.lineTo(16.5, -20.5);
  ctx.closePath();
  ctx.fillStyle = '#5c6848';
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#928159';
  ctx.beginPath();
  ctx.moveTo(-24, -32); ctx.lineTo(-9, -32); ctx.lineTo(-12, -20); ctx.lineTo(-26, -20); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2d3428';
  ctx.beginPath();
  ctx.moveTo(2, -32); ctx.lineTo(15, -32); ctx.lineTo(10, -20); ctx.lineTo(-2, -20); ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#b1bea4';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-25, -20.5);
  ctx.lineTo(-27, -29.2);
  ctx.lineTo(-14, -31.8);
  ctx.lineTo(7, -31.8);
  ctx.lineTo(18.5, -26.8);
  ctx.lineTo(16.5, -20.5);
  ctx.closePath();
  ctx.stroke();

  // Turret rear bustle cage rack
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-26.5, -22.5); ctx.lineTo(-33.5, -22.5); ctx.lineTo(-33.5, -28.8); ctx.lineTo(-26.5, -28.8);
  ctx.moveTo(-30, -22.5); ctx.lineTo(-30, -28.8);
  ctx.stroke();

  // Commander optic & hatch
  ctx.fillStyle = '#384031';
  ctx.fillRect(-10.5, -35.6, 5.2, 3.8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-6.5, -34.6, 1.3, 1.5);
  ctx.fillStyle = '#474f3b';
  ctx.fillRect(0.5, -34.2, 4.6, 2.5);

  // Radio antennas & subtle red range flag (inspired by user's photo 1)
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-20.5, -31.5); ctx.lineTo(-22.5, -45.5);
  ctx.moveTo(-16.8, -31.5); ctx.lineTo(-17.8, -42.5);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(-22.5, -45.5);
  ctx.lineTo(-29.5, -43.2 + flagWave * 0.45);
  ctx.lineTo(-22.5, -40.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Compute exact world muzzle tip coordinates
  const localDist = barrelLen - barrelKick;
  const localX = pivotX + Math.cos(barrelRad) * localDist;
  const localY = pivotY + Math.sin(barrelRad) * localDist;
  const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
  return {
    mx: cx + s * (localX * cosP - localY * sinP),
    my: groundY + s * (localX * sinP + localY * cosP),
  };
}

function drawMuzzleBlast(ctx, mx, my, angle, phase) {
  // phase: 0 (ignition) -> 1 (dissipated)
  if (phase < 0 || phase > 1) return;
  const cosA = Math.cos(angle), sinA = Math.sin(angle);
  const fade = Math.max(0, 1 - phase);

  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(angle);

  // Expanding shockwave ring perpendicular to barrel
  if (phase < 0.72) {
    const sp = phase / 0.72;
    ctx.strokeStyle = `rgba(254, 243, 199, ${(0.65 * (1 - sp)).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 3.2 * (1 - sp));
    ctx.beginPath();
    ctx.ellipse(10 + sp * 28, 0, 5 + sp * 9, 10 + sp * 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Forward jet spear (high-pressure gas exiting barrel)
  const jetLen = (26 + phase * 44) * Math.pow(fade, 0.45);
  const blastR = (13 + Math.sin(Math.min(1, phase * 1.45) * Math.PI * 0.5) * 24) * Math.pow(fade, 0.35);

  // Outer turbulent fireball cloud (like uploaded photo 1)
  const cloudX = 14 + phase * 22;
  const outerGrad = ctx.createRadialGradient(cloudX, 0, blastR * 0.12, cloudX, 0, blastR * 1.35);
  outerGrad.addColorStop(0, `rgba(255, 251, 235, ${(0.95 * fade).toFixed(3)})`);
  outerGrad.addColorStop(0.28, `rgba(251, 146, 60, ${(0.92 * fade).toFixed(3)})`);
  outerGrad.addColorStop(0.62, `rgba(234, 88, 12, ${(0.72 * fade).toFixed(3)})`);
  outerGrad.addColorStop(0.85, `rgba(124, 45, 18, ${(0.38 * fade).toFixed(3)})`);
  outerGrad.addColorStop(1, 'rgba(71, 85, 105, 0)');

  ctx.fillStyle = outerGrad;
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const la = (i / lobes) * Math.PI * 2 + phase * 1.4;
    const dist = blastR * (0.28 + 0.18 * Math.sin(i * 2.1));
    ctx.beginPath();
    ctx.arc(cloudX + Math.cos(la) * dist, Math.sin(la) * dist * 0.85, blastR * (0.68 + 0.12 * (i % 2)), 0, Math.PI * 2);
    ctx.fill();
  }

  // Hot white-yellow core jet
  const coreGrad = ctx.createRadialGradient(6, 0, 1, 10, 0, jetLen * 0.72);
  coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(fade * 0.98).toFixed(3)})`);
  coreGrad.addColorStop(0.35, `rgba(254, 240, 138, ${(fade * 0.88).toFixed(3)})`);
  coreGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.ellipse(jetLen * 0.34, 0, jetLen * 0.52, Math.max(4, blastR * 0.42), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Warm lingering smoke wisps in world coordinates
  if (phase > 0.25) {
    const sp = (phase - 0.25) / 0.75;
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sx = mx + cosA * (18 + i * 7 + sp * 14);
      const sy = my + sinA * (18 + i * 7 + sp * 14) - sp * (10 + i * 4);
      ctx.fillStyle = `rgba(203, 213, 225, ${(0.22 * (1 - sp) * (1 - i * 0.15)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 8 + i * 3 + sp * 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawArtilleryShell(ctx, x, y, headingAngle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle);

  // Hot glowing tracer flame tail
  const tailGrad = ctx.createLinearGradient(-22, 0, -4, 0);
  tailGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
  tailGrad.addColorStop(0.55, 'rgba(251, 146, 60, 0.72)');
  tailGrad.addColorStop(1, 'rgba(254, 240, 138, 0.98)');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-4.5, -3.2);
  ctx.lineTo(-4.5, 3.2);
  ctx.closePath();
  ctx.fill();

  // Outer brass-steel ogive shell body
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-5.5, -3.1);
  ctx.lineTo(2.5, -3.1);
  ctx.quadraticCurveTo(9.5, -2.4, 11.5, 0);
  ctx.quadraticCurveTo(9.5, 2.4, 2.5, 3.1);
  ctx.lineTo(-5.5, 3.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Copper driving band & tip highlight
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(-3.6, -3.1, 2.1, 6.2);
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(6.8, -0.6, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawImpactExplosion(ctx, ix, iy, phase) {
  if (phase < 0 || phase > 1) return;
  const fade = Math.max(0, 1 - phase);

  ctx.save();
  ctx.translate(ix, iy);

  // Expanding blast ring
  ctx.strokeStyle = `rgba(253, 224, 71, ${(0.75 * fade).toFixed(3)})`;
  ctx.lineWidth = Math.max(0.8, 2.8 * fade);
  ctx.beginPath();
  ctx.ellipse(0, -2, 8 + phase * 34, 4 + phase * 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Plume fireball
  const r = 10 + phase * 22;
  const grad = ctx.createRadialGradient(0, -r * 0.45, 2, 0, -r * 0.45, r * 1.2);
  grad.addColorStop(0, `rgba(255, 251, 235, ${(0.95 * fade).toFixed(3)})`);
  grad.addColorStop(0.35, `rgba(251, 146, 60, ${(0.88 * fade).toFixed(3)})`);
  grad.addColorStop(0.7, `rgba(194, 65, 12, ${(0.55 * fade).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(71, 85, 105, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -r * 0.42, r, Math.PI, 0, false);
  ctx.arc(0, -r * 0.55, r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // Debris sparks flying outward
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * (0.12 + 0.76 * (i / 7));
    const d = (10 + phase * 38) * (0.75 + 0.25 * (i % 3));
    const sx = Math.cos(a) * d;
    const sy = Math.sin(a) * d + phase * phase * 18;
    ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${fade.toFixed(3)})` : `rgba(249, 115, 22, ${fade.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.8, 2.3 * fade), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawTargetFlag(ctx, tx, groundY, hitGlow = 0) {
  ctx.save();
  // Sandbag berm base
  ctx.fillStyle = hitGlow > 0.1 ? '#b45309' : '#6b5f45';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(tx, groundY - 2, 13, 4.5, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Bullseye marker
  ctx.strokeStyle = hitGlow > 0.1 ? '#fef08a' : '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx, groundY - 4);
  ctx.lineTo(tx, groundY - 24);
  ctx.stroke();

  ctx.fillStyle = hitGlow > 0.1 ? '#facc15' : '#ef4444';
  ctx.beginPath();
  ctx.arc(tx, groundY - 24, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(tx, groundY - 24, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ================= ALL 26 TOPIC-SPECIFIC 60FPS MANIM PHYSICS SIMULATIONS =================

function drawChapterSimulation(ctx, W, H, q, t, stepIdx, totalSteps) {
  const visualType = resolveVisualType(q);
  const labels = normalizeVisualLabels(q?.visualLabels);
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
  const emphasis = stepIdx >= totalSteps - 1 ? '#34d399' : '#facc15';
  const cx = W / 2;
  const cy = H / 2;

  drawBlueprintBackdrop(ctx, W, H, stepIdx, totalSteps);

  switch (visualType) {
    // 1. DIMENSIONAL ANALYSIS
    case 'dimensional_analysis': {
      const tilt = Math.sin(t * 1.4) * (stepIdx >= 2 ? 0.025 : 0.09);
      const bx = cx, by = cy + 16;
      // Fulcrum
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 18, by + 32);
      ctx.lineTo(bx + 18, by + 32);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Balance beam
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-165, 0); ctx.lineTo(165, 0); ctx.stroke();

      // LHS & RHS glowing dimension tiles
      const drawDimBox = (ox, title, dims, col) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        roundRectPath(ctx, ox - 56, -66, 112, 54, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(title, ox, -48);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 16px "JetBrains Mono", monospace';
        ctx.fillText(dims, ox, -25);
      };
      drawDimBox(-112, '[ LHS ]', 'L · T⁻²', '#38bdf8');
      drawDimBox(112, '[ RHS ]', 'Lᵃ · Tᵇ', '#f472b6');
      ctx.restore();

      // Floating M, L, T orbital chips
      const chips = [
        { txt: '[M]', col: '#a78bfa', ang: t * 0.9 },
        { txt: '[L]', col: '#38bdf8', ang: t * 0.9 + 2.1 },
        { txt: '[T]', col: '#facc15', ang: t * 0.9 + 4.2 }
      ];
      chips.forEach((c) => {
        const px = cx + Math.cos(c.ang) * 46;
        const py = cy - 68 + Math.sin(c.ang) * 14;
        drawGlassTag(ctx, px, py, c.txt, c.col, 'center');
      });

      drawTitleOverlay(ctx, W, H - 18, stepIdx >= 2 ? '[LHS] ≡ [RHS]  ✓  Dimensionally Consistent' : 'Dimensional Homogeneity  [M] · [L] · [T]', emphasis);
      break;
    }

    // 2. UNIT CONVERSION
    case 'unit_conversion': {
      const yMid = cy + 6;
      const boxes = [
        { x: 74, w: 92, top: 'Given', bot: 'km / h', col: '#38bdf8' },
        { x: 204, w: 96, top: '1000 m', bot: '1 km', col: '#facc15' },
        { x: 326, w: 96, top: '1 h', bot: '3600 s', col: '#f472b6' },
        { x: 444, w: 88, top: 'SI Unit', bot: 'm / s', col: '#34d399' }
      ];

      // Connecting glowing track
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(74, yMid); ctx.lineTo(444, yMid); ctx.stroke();

      // Animated pulse bead travelling along chain
      const u = (t * 0.34) % 1;
      const beadX = 74 + 370 * u;
      drawParticle(ctx, beadX, yMid, 5, '#38bdf8');

      boxes.forEach((b, i) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = b.col;
        ctx.lineWidth = i === 3 && stepIdx >= 2 ? 2.8 : 1.8;
        roundRectPath(ctx, b.x - b.w / 2, yMid - 34, b.w, 68, 10);
        ctx.fill(); ctx.stroke();

        if (i === 1 || i === 2) {
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(b.x - 32, yMid); ctx.lineTo(b.x + 32, yMid); ctx.stroke();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.top, b.x, yMid - 12);
        ctx.fillStyle = b.col;
        ctx.fillText(b.bot, b.x, yMid + 18);

        if (i < 2) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '800 16px Inter';
          ctx.fillText('×', (b.x + boxes[i + 1].x) / 2, yMid + 5);
        } else if (i === 2) {
          ctx.fillStyle = '#34d399';
          ctx.font = '800 17px Inter';
          ctx.fillText('=', (b.x + boxes[i + 1].x) / 2, yMid + 5);
        }
      });

      // Glowing cancellation slashes
      const slashProg = Math.min(1, ((t * 0.45) % 1.4));
      if (slashProg > 0.25) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(56, yMid + 26); ctx.lineTo(90, yMid + 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(186, yMid + 26); ctx.lineTo(222, yMid + 8); ctx.stroke();
      }
      if (slashProg > 0.6) {
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(308, yMid - 4); ctx.lineTo(342, yMid - 22); ctx.stroke();
      }
      ctx.restore();
      drawTitleOverlay(ctx, W, H - 20, 'Factor-Label Chain Conversion  →  SI Units', emphasis);
      break;
    }

    // 3. KINEMATICS 1D
    case 'kinematics_1d': {
      const yTrack = cy + 32;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(36, yTrack); ctx.lineTo(W - 36, yTrack); ctx.stroke();
      // Tick marks
      for (let x = 50; x <= W - 50; x += 42) {
        ctx.beginPath(); ctx.moveTo(x, yTrack - 5); ctx.lineTo(x, yTrack + 5); ctx.stroke();
      }

      const u = (t * 0.36) % 1;
      const xStart = 58;
      const xEnd = W - 92;
      const xPos = xStart + (xEnd - xStart) * (0.2 * u + 0.8 * u * u);

      // Strobe motion ghost dots (showing increasing spacing under constant acceleration)
      for (let k = 1; k <= 6; k++) {
        const uk = Math.max(0, u - k * 0.09);
        const gx = xStart + (xEnd - xStart) * (0.2 * uk + 0.8 * uk * uk);
        ctx.fillStyle = `rgba(56, 189, 248, ${(0.55 - k * 0.08).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(gx, yTrack - 14, 4.2, 0, Math.PI * 2); ctx.fill();
      }

      // Glowing block/cart
      ctx.save();
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      roundRectPath(ctx, xPos - 22, yTrack - 32, 44, 26, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 12px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('m', xPos, yTrack - 15);
      ctx.restore();

      drawArrow(ctx, xPos + 24, yTrack - 19, xPos + 24 + 26 + u * 54, yTrack - 19, '#34d399', 'v(t)', 0, -14);
      drawArrow(ctx, xPos - 10, yTrack - 54, xPos + 46, yTrack - 54, '#facc15', 'a = const', 0, -12);
      drawBracket(ctx, xStart, yTrack + 18, xPos, yTrack + 18, 'Δx = v₀t + ½at²', '#93c5fd', 15);
      break;
    }

    // 4. KINEMATICS GRAPH (v-t / x-t Slope & Area)
    case 'kinematics_graph': {
      const ox = 72, oy = H - 52, gx = W - 48, gy = 48;
      const gw = gx - ox, gh = oy - gy;

      // Axes
      drawArrow(ctx, ox, oy, gx + 12, oy, '#94a3b8', 't (s)', 18, 12, 1.8);
      drawArrow(ctx, ox, oy, ox, gy - 12, '#94a3b8', 'v(t)', -24, 0, 1.8);

      // Piecewise / smooth curve function f(u) in [0..1]
      const vFunc = (u) => 0.22 + 0.65 * Math.sin(u * Math.PI * 0.82) + 0.12 * u;
      const prog = 0.15 + 0.82 * (0.5 + 0.5 * Math.sin(t * 0.85));

      // Shaded Area = Δx
      ctx.save();
      const ag = ctx.createLinearGradient(ox, gy, ox, oy);
      ag.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
      ag.addColorStop(1, 'rgba(56, 189, 248, 0.04)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      for (let u = 0; u <= prog; u += 0.015) {
        ctx.lineTo(ox + gw * u, oy - gh * vFunc(u));
      }
      ctx.lineTo(ox + gw * prog, oy);
      ctx.closePath();
      ctx.fill();

      // Full curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let u = 0; u <= 1; u += 0.015) {
        const px = ox + gw * u;
        const py = oy - gh * vFunc(u);
        if (u === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Tracer dot & animated tangent slope line
      const px = ox + gw * prog;
      const py = oy - gh * vFunc(prog);
      const du = 0.01;
      const slopeY = -(vFunc(prog + du) - vFunc(prog - du)) / (2 * du) * (gh / gw);
      const dxT = 46;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(px - dxT, py - slopeY * dxT);
      ctx.lineTo(px + dxT, py + slopeY * dxT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Drop line
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.5)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, oy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      drawParticle(ctx, px, py, 5.5, '#facc15');
      drawGlassTag(ctx, px + 12, Math.max(46, py - 28), 'Slope = dv/dt = a', '#facc15', 'left');
      drawTitleOverlay(ctx, W, H - 16, 'Area under v(t) = Δx  ·  Tangent Slope = a(t)', '#38bdf8');
      break;
    }

    // 5. FREE FALL
    case 'free_fall': {
      const groundY = H - 38;
      const topY = 58;
      const xBall = cx - 24;

      // Ground + Reference tower
      ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.fillRect(cx - 110, topY + 20, 48, groundY - topY - 20);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(50, groundY); ctx.lineTo(W - 50, groundY); ctx.stroke();

      // Cycle: launch up from ground to apex and fall back down
      const u = (t * 0.42) % 1;
      const hFrac = 4 * u * (1 - u); // 0 -> 1 -> 0
      const by = groundY - 12 - (groundY - topY - 18) * hFrac;
      const vyNorm = 1 - 2 * u; // +1 going up, 0 at apex, -1 going down

      // Strobe trail
      for (let k = 1; k <= 5; k++) {
        const uk = Math.max(0, u - k * 0.055);
        const sy = groundY - 12 - (groundY - topY - 18) * (4 * uk * (1 - uk));
        ctx.fillStyle = `rgba(250, 204, 21, ${(0.45 - k * 0.07).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(xBall, sy, 4, 0, Math.PI * 2); ctx.fill();
      }

      // Apex dashed line
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath(); ctx.moveTo(xBall - 24, topY + 6); ctx.lineTo(xBall + 86, topY + 6); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#93c5fd';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.fillText('v_y = 0 (Apex)', xBall + 92, topY + 10);

      // Velocity vector & constant g vector
      if (Math.abs(vyNorm) > 0.08) {
        drawArrow(ctx, xBall + 16, by, xBall + 16, by - vyNorm * 46, '#34d399', 'v_y', 22, 0);
      }
      drawArrow(ctx, cx + 115, cy - 35, cx + 115, cy + 38, '#f472b6', 'g = 9.8 m/s²', 48, 0);
      drawBracket(ctx, xBall - 36, topY + 6, xBall - 36, groundY, 'H_max', '#facc15', -26);
      drawParticle(ctx, xBall, by, 7, '#facc15');
      break;
    }

    // 6. VECTOR COMPONENTS
    case 'vector_components': {
      const ox = W * 0.28, oy = H * 0.76;
      drawArrow(ctx, 40, oy, W - 40, oy, 'rgba(148,163,184,0.55)', '+x', 14, 14, 1.6);
      drawArrow(ctx, ox, H - 24, ox, 34, 'rgba(148,163,184,0.55)', '+y', -18, 0, 1.6);

      const deg = 36 + 15 * Math.sin(t * 0.85);
      const rad = (deg * Math.PI) / 180;
      const len = 168;
      const tx = ox + len * Math.cos(rad);
      const ty = oy - len * Math.sin(rad);

      // Projection dashed lines + right angle square
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath();
      ctx.moveTo(tx, ty); ctx.lineTo(tx, oy);
      ctx.moveTo(tx, ty); ctx.lineTo(ox, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.strokeRect(tx - 11, oy - 11, 11, 11);

      // Angle arc
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ox, oy, 36, -rad, 0); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = '700 12.5px "JetBrains Mono", monospace';
      ctx.fillText(`θ = ${Math.round(deg)}°`, ox + 44, oy - 12);
      ctx.restore();

      drawArrow(ctx, ox, oy, tx, oy, '#34d399', 'A_x = A cos θ', 0, 17);
      drawArrow(ctx, tx, oy, tx, ty, '#f472b6', 'A_y = A sin θ', 54, 0);
      drawArrow(ctx, ox, oy, tx, ty, '#38bdf8', 'A', -16, -12, 3.2);
      drawParticle(ctx, tx, ty, 4.5, '#38bdf8');
      break;
    }

    // 7. VECTOR ADDITION (Tip-to-Tail + Parallelogram)
    case 'vector_addition': {
      const ox = W * 0.24, oy = H * 0.74;
      drawArrow(ctx, 36, oy, W - 36, oy, 'rgba(148,163,184,0.4)', 'x', 10, 12, 1.4);
      drawArrow(ctx, ox, H - 22, ox, 32, 'rgba(148,163,184,0.4)', 'y', -14, 0, 1.4);

      const ax = 128, ay = -34;
      const bx = 66, by = -104;
      const slide = 0.5 + 0.5 * Math.sin(t * 1.05); // smoothly slides B from origin to tip of A

      // Ghost B at origin + parallelogram dashed guide
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + bx, oy + by); ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.beginPath(); ctx.moveTo(ox + bx, oy + by); ctx.lineTo(ox + ax + bx, oy + ay + by); ctx.stroke();
      ctx.restore();

      // Vector A
      drawArrow(ctx, ox, oy, ox + ax, oy + ay, '#38bdf8', 'A', 0, 16, 3);
      // Sliding Vector B
      const bStartX = ox + ax * slide;
      const bStartY = oy + ay * slide;
      drawArrow(ctx, bStartX, bStartY, bStartX + bx, bStartY + by, '#f472b6', 'B', 18, 0, 3);

      // Glowing Resultant R = A + B
      const rx = ox + ax + bx;
      const ry = oy + ay + by;
      drawArrow(ctx, ox, oy, rx, ry, '#facc15', 'R = A + B', -34, -14, 3.4);
      drawParticle(ctx, rx, ry, 5, '#facc15');
      drawTitleOverlay(ctx, W, H - 15, 'R_x = A_x + B_x   ·   R_y = A_y + B_y   ·   |R| = √(R_x² + R_y²)', '#cbd5e1');
      break;
    }

    // 8. MOTION 2D (r(t), v(t), a)
    case 'motion_2d': {
      const ox = 86, oy = H - 46;
      drawArrow(ctx, 44, oy, W - 44, oy, 'rgba(148,163,184,0.48)', 'x (m)', 16, 12, 1.5);
      drawArrow(ctx, ox, H - 22, ox, 34, 'rgba(148,163,184,0.48)', 'y (m)', -20, 0, 1.5);

      const pos = (u) => ({
        x: ox + 32 + 310 * u,
        y: oy - 38 - 140 * Math.sin(u * 2.15) - 24 * u
      });

      // Curved trajectory
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let u = 0; u <= 1; u += 0.02) {
        const p = pos(u);
        if (u === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();

      const u = (t * 0.28) % 1;
      const p = pos(u);
      const p2 = pos(Math.min(1, u + 0.03));
      const ang = Math.atan2(p2.y - p.y, p2.x - p.x);

      drawArrow(ctx, ox, oy, p.x, p.y, '#a78bfa', 'r(t)', -16, 14, 2.2);
      drawArrow(ctx, p.x, p.y, p.x + 56 * Math.cos(ang), p.y + 56 * Math.sin(ang), '#34d399', 'v(t)', 14, -14, 2.6);
      drawArrow(ctx, p.x, p.y, p.x + 24, p.y + 42, '#f472b6', 'a', 14, 6, 2.4);
      drawParticle(ctx, p.x, p.y, 6, '#facc15');
      drawTitleOverlay(ctx, W, H - 14, 'r(t) = r₀ + v₀t + ½at²   (î, ĵ components)', '#93c5fd');
      break;
    }

    // 9. PROJECTILE GROUND (Symmetric K2 Tank Firing Simulation)
    case 'projectile_ground': {
      const groundY = H - 46;
      const tankAnchorX = 76;
      const tankScale = 0.95;
      const barrelRad = -0.785398; // exact 45° elevation so barrel is tangent to symmetric parabola
      const targetX = W - 54;

      // Range ground strip (subtle grass/dirt band under blueprint grid)
      ctx.save();
      const terrainGrad = ctx.createLinearGradient(0, groundY, 0, H);
      terrainGrad.addColorStop(0, 'rgba(63, 78, 52, 0.52)');
      terrainGrad.addColorStop(0.28, 'rgba(42, 48, 36, 0.45)');
      terrainGrad.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
      ctx.fillStyle = terrainGrad;
      ctx.fillRect(24, groundY, W - 48, H - groundY - 6);
      ctx.strokeStyle = '#7c8b6d';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(24, groundY); ctx.lineTo(W - 24, groundY); ctx.stroke();
      ctx.restore();

      // Cycle: 0..0.08 aim/ready | 0.08..0.82 shell flight | 0.82..1.00 impact
      const cycle = (t * 0.27) % 1;
      const fireStart = 0.08;
      const flightEnd = 0.82;
      const flying = cycle >= fireStart && cycle <= flightEnd;
      const u = flying ? (cycle - fireStart) / (flightEnd - fireStart) : (cycle > flightEnd ? 1 : 0);
      const blastPhase = cycle >= fireStart ? Math.min(1.5, (cycle - fireStart) / 0.22) : -1;
      const impactPhase = cycle >= flightEnd ? Math.min(1.5, (cycle - flightEnd) / 0.18) : -1;
      const recoil = blastPhase >= 0 && blastPhase < 1 ? Math.pow(1 - blastPhase, 2.2) : 0;

      // Exact un-recoiled muzzle coordinates = launch origin (x0, y0)
      const x0 = tankAnchorX + tankScale * (11.5 + Math.cos(barrelRad) * 49);
      const y0 = groundY + tankScale * (-27.2 + Math.sin(barrelRad) * 49);
      const span = targetX - x0;
      // Match initial slope dy/dx = -tan(|barrelRad|) for a TRUE symmetric parabola with Δy = 0
      const peak = (span * Math.tan(Math.abs(barrelRad))) / 4;

      // Symmetric parabola: same launch & impact elevation y0 -> apex is EXACTLY at u = 0.5
      const trajAt = (uu) => {
        const px = x0 + span * uu;
        const py = y0 - 4 * peak * uu * (1 - uu);
        const dx = span;
        const dy = -4 * peak * (1 - 2 * uu);
        return { px, py, dx, dy };
      };

      // Horizontal launch-level datum line (Δy = 0 reference connecting muzzle to target)
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(targetX, y0); ctx.stroke();

      // Symmetric trajectory parabola guide
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.62)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const pt = trajAt(k / 60);
        if (k === 0) ctx.moveTo(pt.px, pt.py); else ctx.lineTo(pt.px, pt.py);
      }
      ctx.stroke();

      // Launch angle θ₀ arc at muzzle
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 46, y0); ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x0, y0, 28, barrelRad, 0); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('θ₀', x0 + 34, y0 - 9);

      // Exact symmetric apex marker (u = 0.5, v_y = 0)
      const apex = trajAt(0.5);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.52)';
      ctx.beginPath(); ctx.moveTo(apex.px, y0); ctx.lineTo(apex.px, apex.py); ctx.stroke();
      ctx.restore();

      // Elevated target post so target center sits at exact elevation y0 (symmetric Δy = 0)
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.fillRect(targetX - 3.5, y0, 7, groundY - y0);
      ctx.strokeRect(targetX - 3.5, y0, 7, groundY - y0);
      ctx.fillStyle = impactPhase >= 0 && impactPhase <= 1 ? '#facc15' : '#ef4444';
      ctx.beginPath(); ctx.arc(targetX, y0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(targetX, y0, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Draw K2 Tank & live muzzle blast
      const liveMuzzle = drawK2Tank(ctx, tankAnchorX, groundY, barrelRad, recoil, tankScale, { t });
      if (blastPhase >= 0 && blastPhase <= 1) {
        drawMuzzleBlast(ctx, liveMuzzle.mx, liveMuzzle.my, barrelRad, blastPhase);
      }

      // Draw flying shell + smoke trail + live velocity vectors
      if (flying) {
        for (let k = 1; k <= 10; k++) {
          const uk = u - k * 0.028;
          if (uk < 0) continue;
          const tp = trajAt(uk);
          ctx.fillStyle = k <= 3
            ? `rgba(251, 146, 60, ${(0.55 - k * 0.12).toFixed(2)})`
            : `rgba(203, 213, 225, ${(0.34 - k * 0.03).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(tp.px, tp.py, 2.5 + k * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }

        const cur = trajAt(u);
        const heading = Math.atan2(cur.dy, cur.dx);
        const vyVecLen = cur.dy * 0.13;

        drawArrow(ctx, cur.px, cur.py, cur.px + 42, cur.py, '#34d399', 'v_x', 14, 0, 2.2);
        if (Math.abs(vyVecLen) > 4.5) {
          drawArrow(ctx, cur.px, cur.py, cur.px, cur.py + vyVecLen, '#f472b6', 'v_y', -18, 0, 2.2);
        }
        drawArtilleryShell(ctx, cur.px, cur.py, heading);

        // Live telemetry glass tag (centered top sky so it never overlaps question badges)
        const phaseTxt = Math.abs(u - 0.5) < 0.07 ? 'APEX · v_y = 0' : (u < 0.5 ? 'ASCENT' : 'DESCENT');
        drawGlassTag(ctx, W / 2, 22, phaseTxt, Math.abs(u - 0.5) < 0.07 ? '#facc15' : '#38bdf8', 'center');
      } else if (impactPhase >= 0 && impactPhase <= 1) {
        drawImpactExplosion(ctx, targetX, y0, impactPhase);
        drawGlassTag(ctx, W / 2, 22, 'IMPACT · Δx = R', '#fb923c', 'center');
      } else {
        drawGlassTag(ctx, W / 2, 22, 'LOCKED · READY', '#34d399', 'center');
      }

      ctx.fillStyle = '#93c5fd';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('H_max', apex.px, Math.max(40, apex.py - 12));
      drawBracket(ctx, x0, groundY + 17, targetX, groundY + 17, 'Range R = v₀² sin(2θ) / g', '#cbd5e1', 15);
      break;
    }

    // 10. PROJECTILE CLIFF (K2 Tank Firing Horizontally from Ridge)
    case 'projectile_cliff': {
      const groundY = H - 42;
      const cliffX = 148;
      const cliffY = 104;
      const tankAnchorX = 76;
      const tankScale = 0.88;
      const barrelRad = 0; // Horizontal launch (θ₀ = 0°)
      const landX = W - 56;

      // Cliff silhouette & valley range ground
      ctx.save();
      const cliffGrad = ctx.createLinearGradient(24, cliffY, 24, groundY);
      cliffGrad.addColorStop(0, 'rgba(65, 76, 56, 0.82)');
      cliffGrad.addColorStop(0.22, 'rgba(51, 65, 85, 0.72)');
      cliffGrad.addColorStop(1, 'rgba(30, 41, 59, 0.82)');
      ctx.fillStyle = cliffGrad;
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, groundY);
      ctx.lineTo(24, cliffY);
      ctx.lineTo(cliffX, cliffY);
      ctx.lineTo(cliffX, groundY);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.strokeStyle = '#7c8b6d';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cliffX, groundY); ctx.lineTo(W - 24, groundY); ctx.stroke();
      ctx.restore();

      const cycle = (t * 0.30) % 1;
      const fireStart = 0.08;
      const flightEnd = 0.82;
      const flying = cycle >= fireStart && cycle <= flightEnd;
      const u = flying ? (cycle - fireStart) / (flightEnd - fireStart) : (cycle > flightEnd ? 1 : 0);
      const blastPhase = cycle >= fireStart ? Math.min(1.5, (cycle - fireStart) / 0.22) : -1;
      const impactPhase = cycle >= flightEnd ? Math.min(1.5, (cycle - flightEnd) / 0.18) : -1;
      const recoil = blastPhase >= 0 && blastPhase < 1 ? Math.pow(1 - blastPhase, 2.2) : 0;

      // Reference muzzle coordinates (un-recoiled)
      const x0 = tankAnchorX + tankScale * (11.5 + 49);
      const y0 = cliffY + tankScale * (-27.2);
      const span = landX - x0;

      // Half-parabola path from muzzle tip to valley target
      const trajAt = (uu) => {
        const px = x0 + span * uu;
        const py = y0 + (groundY - y0) * (uu * uu);
        const dx = span;
        const dy = 2 * (groundY - y0) * uu;
        return { px, py, dx, dy };
      };

      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k <= 45; k++) {
        const pt = trajAt(k / 45);
        if (k === 0) ctx.moveTo(pt.px, pt.py); else ctx.lineTo(pt.px, pt.py);
      }
      ctx.stroke();
      ctx.restore();

      drawTargetFlag(ctx, landX, groundY, impactPhase >= 0 && impactPhase <= 1 ? 1 - impactPhase : 0);

      // Draw K2 Tank perched on cliff plateau
      const liveMuzzle = drawK2Tank(ctx, tankAnchorX, cliffY, barrelRad, recoil, tankScale, { t });
      if (blastPhase >= 0 && blastPhase <= 1) {
        drawMuzzleBlast(ctx, liveMuzzle.mx, liveMuzzle.my, barrelRad, blastPhase);
      }

      if (flying) {
        for (let k = 1; k <= 9; k++) {
          const uk = u - k * 0.03;
          if (uk < 0) continue;
          const tp = trajAt(uk);
          ctx.fillStyle = k <= 3
            ? `rgba(251, 146, 60, ${(0.52 - k * 0.12).toFixed(2)})`
            : `rgba(203, 213, 225, ${(0.32 - k * 0.03).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(tp.px, tp.py, 2.4 + k * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
        const cur = trajAt(u);
        const heading = Math.atan2(cur.dy, cur.dx);
        drawArrow(ctx, cur.px, cur.py, cur.px + 42, cur.py, '#34d399', 'v_x', 14, 0, 2.2);
        if (u > 0.08) {
          drawArrow(ctx, cur.px, cur.py, cur.px, cur.py + u * 52, '#f472b6', 'v_y', -18, 4, 2.2);
        }
        drawArtilleryShell(ctx, cur.px, cur.py, heading);
        drawGlassTag(ctx, W / 2, 22, 'HORIZONTAL LAUNCH · θ₀ = 0°', '#38bdf8', 'center');
      } else if (impactPhase >= 0 && impactPhase <= 1) {
        drawImpactExplosion(ctx, landX, groundY, impactPhase);
        drawGlassTag(ctx, W / 2, 22, 'IMPACT · x = v₀x · t', '#fb923c', 'center');
      } else {
        drawGlassTag(ctx, W / 2, 22, 'LOCKED · ELEVATED', '#34d399', 'center');
      }

      drawBracket(ctx, cliffX - 18, cliffY, cliffX - 18, groundY, 'h', '#facc15', -14);
      drawBracket(ctx, cliffX, groundY + 16, landX, groundY + 16, 'x = v₀x · t', '#93c5fd', 14);
      break;
    }

    // 11. CIRCULAR MOTION
    case 'circular_motion': {
      const R = Math.min(W, H) * 0.34;
      const ang = t * 1.25;
      const px = cx + R * Math.cos(ang);
      const py = cy + R * Math.sin(ang);

      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Orbit fading wake arc
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, ang - 0.75, ang); ctx.stroke();

      // Radius vector
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'italic 700 14px serif';
      ctx.fillText('O', cx + 10, cy - 6);
      ctx.restore();

      const frLen = R * 0.62;
      drawArrow(ctx, px, py, px - frLen * Math.cos(ang), py - frLen * Math.sin(ang), '#f472b6', 'a_c / F_r', 14, -12);
      drawArrow(ctx, px, py, px - 58 * Math.sin(ang), py + 58 * Math.cos(ang), '#38bdf8', 'v', 14, 12);
      drawParticle(ctx, px, py, 6.5, '#facc15');
      drawTitleOverlay(ctx, W, H - 15, 'a_c = v² / r   ·   F_c = mv² / r', emphasis);
      break;
    }

    // 12. NEWTON FORCES (Horizontal FBD)
    case 'newton_forces': {
      const floorY = cy + 44;
      const slide = Math.sin(t * 1.1) * 28;
      const bx = cx + slide;
      const by = floorY - 24;

      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(46, floorY); ctx.lineTo(W - 46, floorY); ctx.stroke();

      // Block
      ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, bx - 30, by - 22, 60, 44, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 14px Inter'; ctx.textAlign = 'center';
      ctx.fillText('m', bx, by + 5);

      // Forces: Normal N, Weight mg, Friction fk, Angled applied F
      drawArrow(ctx, bx, by - 22, bx, by - 78, '#34d399', 'N', 14, 0);
      drawArrow(ctx, bx, by + 22, bx, by + 74, '#f472b6', 'mg', 18, 4);
      drawArrow(ctx, bx - 30, by + 8, bx - 92, by + 8, '#facc15', 'f_k', 0, -12);

      const fAng = -0.52;
      const fx = bx + 30 + 78 * Math.cos(fAng);
      const fy = by + 78 * Math.sin(fAng);
      drawArrow(ctx, bx + 30, by, fx, fy, '#38bdf8', 'F', 10, -12, 3);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, by); ctx.lineTo(bx + 30, by); ctx.stroke();
      ctx.restore();
      drawTitleOverlay(ctx, W, H - 14, '∑F_x = F cos θ − f_k = ma   ·   ∑F_y = N + F sin θ − mg = 0', '#cbd5e1');
      break;
    }

    // 13. INCLINE PLANE
    case 'incline_plane': {
      const x1 = 64, y1 = H - 36, x2 = W - 64, y2 = H - 36, x3 = W - 64, y3 = 64;
      ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
      ctx.fill(); ctx.stroke();

      const ang = Math.atan2(y1 - y3, x3 - x1);
      // Angle arc
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x1, y1, 44, -ang, 0); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('θ', x1 + 52, y1 - 10);

      const u = 0.48 + 0.16 * Math.sin(t * 1.05);
      const bx = x1 + (x3 - x1) * u;
      const by = y1 - (y1 - y3) * u;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-ang);
      ctx.fillStyle = '#8b5cf6';
      ctx.strokeStyle = '#ede9fe';
      ctx.lineWidth = 2;
      roundRectPath(ctx, -20, -28, 40, 28, 5);
      ctx.fill(); ctx.stroke();
      drawArrow(ctx, 0, -28, 0, -76, '#34d399', 'N', 13, 0);
      drawArrow(ctx, 20, -14, 70, -14, '#38bdf8', 'T / F', 4, -12);
      drawArrow(ctx, -20, -14, -66, -14, '#facc15', 'mg sin θ', -6, -14);
      ctx.restore();
      drawArrow(ctx, bx, by - 10, bx, by + 54, '#f472b6', 'mg', 18, 6);
      break;
    }

    // 14. CONNECTED BLOCKS (Table + Pulley + Hanging Mass)
    case 'connected_blocks': {
      const tableY = 122;
      const pulleyX = 336;
      const pulleyY = tableY - 12;
      const R = 16;

      // Table body
      ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2;
      ctx.fillRect(54, tableY, pulleyX - 66, 118);
      ctx.strokeRect(54, tableY, pulleyX - 66, 118);

      const disp = 26 * Math.sin(t * 1.15);
      const m1x = 168 + disp;
      const m2y = 186 + disp;

      // Rotating pulley
      ctx.save();
      ctx.translate(pulleyX, pulleyY);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const rot = disp / R;
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * Math.PI) / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * Math.cos(a), R * Math.sin(a)); ctx.stroke();
      }
      ctx.restore();

      // Taut rope
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m1x + 24, tableY - 18);
      ctx.lineTo(pulleyX, pulleyY - R);
      ctx.moveTo(pulleyX + R, pulleyY);
      ctx.lineTo(pulleyX + R, m2y - 18);
      ctx.stroke();

      // Block m1
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
      roundRectPath(ctx, m1x - 24, tableY - 36, 48, 36, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = '800 13px Inter'; ctx.textAlign = 'center';
      ctx.fillText('m₁', m1x, tableY - 14);

      // Hanging block m2
      ctx.fillStyle = '#ec4899'; ctx.strokeStyle = '#fce7f3'; ctx.lineWidth = 2;
      roundRectPath(ctx, pulleyX + R - 20, m2y - 18, 40, 38, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText('m₂', pulleyX + R, m2y + 5);

      drawArrow(ctx, m1x + 24, tableY - 18, m1x + 70, tableY - 18, '#34d399', 'T', 0, -12);
      drawArrow(ctx, pulleyX + R, m2y - 18, pulleyX + R, m2y - 54, '#34d399', 'T', 16, 0);
      drawArrow(ctx, pulleyX + R, m2y + 20, pulleyX + R, m2y + 58, '#f472b6', 'm₂g', 22, 2);
      drawTitleOverlay(ctx, W, H - 15, 'a = (m₂g − f_k) / (m₁ + m₂)   ·   Same |a| and T', emphasis);
      break;
    }

    // 15. EQUILIBRIUM ROPES
    case 'equilibrium_ropes': {
      const ceilY = 52;
      const ax = 128, bx = W - 128;
      const sway = Math.sin(t * 1.4) * 3;
      const kx = cx + sway, ky = 148;

      // Ceiling bar
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(86, ceilY); ctx.lineTo(W - 86, ceilY); ctx.stroke();

      // Ropes
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ax, ceilY); ctx.lineTo(kx, ky);
      ctx.moveTo(bx, ceilY); ctx.lineTo(kx, ky);
      ctx.moveTo(kx, ky); ctx.lineTo(kx, ky + 44);
      ctx.stroke();

      // Tension arrows along ropes
      const drawToward = (x2, y2, col, lbl, ox, oy) => {
        const ang = Math.atan2(y2 - ky, x2 - kx);
        drawArrow(ctx, kx, ky, kx + 76 * Math.cos(ang), ky + 76 * Math.sin(ang), col, lbl, ox, oy, 2.8);
      };
      drawToward(ax, ceilY, '#38bdf8', 'T₁', -18, -10);
      drawToward(bx, ceilY, '#34d399', 'T₂', 18, -10);

      // Dashed equilibrium horizontal reference
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
      ctx.beginPath(); ctx.moveTo(kx - 95, ky); ctx.lineTo(kx + 95, ky); ctx.stroke();
      ctx.restore();

      // Hanging mass
      ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#f3e8ff'; ctx.lineWidth = 2;
      roundRectPath(ctx, kx - 22, ky + 44, 44, 34, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 13px Inter'; ctx.textAlign = 'center';
      ctx.fillText('m', kx, ky + 65);
      drawArrow(ctx, kx, ky + 78, kx, ky + 114, '#f472b6', 'mg', 20, 0);
      drawParticle(ctx, kx, ky, 4.5, '#facc15');
      drawTitleOverlay(ctx, W, H - 12, '∑F_x = 0   ·   ∑F_y = 0  (Static Equilibrium)', emphasis);
      break;
    }

    // 16. BANKED CURVE
    case 'banked_curve': {
      const x1 = 92, y1 = H - 46, x2 = W - 92, y2 = H - 46, x3 = W - 92, y3 = 96;
      ctx.fillStyle = 'rgba(30, 58, 138, 0.24)';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
      ctx.fill(); ctx.stroke();

      const ang = Math.atan2(y1 - y3, x3 - x1);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x1, y1, 48, -ang, 0); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('θ', x1 + 56, y1 - 12);

      // Car cross-section on banked road
      const u = 0.52;
      const bx = x1 + (x3 - x1) * u;
      const by = y1 - (y1 - y3) * u;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-ang);
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      roundRectPath(ctx, -24, -28, 48, 22, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-14, -4, 5, 0, Math.PI * 2); ctx.arc(14, -4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Normal N and its components N cos θ (up) & N sin θ (inward toward center O)
      const nLen = 84;
      const nx = bx - nLen * Math.sin(ang);
      const ny = by - 14 - nLen * Math.cos(ang);
      drawArrow(ctx, bx, by - 14, nx, ny, '#34d399', 'N', -14, -8, 2.8);
      drawArrow(ctx, bx, by - 14, bx, ny, '#38bdf8', 'N cos θ', 34, 0, 2);
      drawArrow(ctx, bx, ny, nx, ny, '#facc15', 'N sin θ = mv²/r', -12, -14, 2.4);
      drawArrow(ctx, bx, by - 10, bx, by + 52, '#f472b6', 'mg', 18, 4, 2.6);

      // Pulsing center of curvature marker on left
      drawParticle(ctx, 64, by - 14, 4 + pulse * 1.5, '#facc15');
      ctx.fillStyle = '#fde047'; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('Center O', 64, by + 6);
      drawTitleOverlay(ctx, W, H - 14, 'tan θ = v² / (r g)', emphasis);
      break;
    }

    // 17. CONICAL PENDULUM
    case 'conical_pendulum': {
      const px = cx, py = 40;
      const ellY = 204;
      const rx = 104, ry = 28;
      const phi = t * 1.75;
      const bx = cx + rx * Math.cos(phi);
      const by = ellY + ry * Math.sin(phi);

      // Vertical axis + horizontal perspective circle
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, ellY); ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, ellY, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // String L
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();

      // Pivot
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

      // Forces on bob
      const tAng = Math.atan2(py - by, px - bx);
      drawArrow(ctx, bx, by, bx + 68 * Math.cos(tAng), by + 68 * Math.sin(tAng), '#38bdf8', 'T', 12, -10);
      drawArrow(ctx, bx, by, bx + (cx - bx) * 0.46, by, '#facc15', 'T sin θ', 0, -12, 2.2);
      drawArrow(ctx, bx, by, bx, by + 48, '#f472b6', 'mg', 18, 4);
      drawParticle(ctx, bx, by, 7.5, '#38bdf8');
      drawTitleOverlay(ctx, W, H - 14, 'r = L sin θ   ·   T sin θ = mv²/r   ·   T cos θ = mg', emphasis);
      break;
    }

    // 18. WORK CONSTANT FORCE
    case 'work_constant': {
      const floorY = cy + 44;
      const u = (t * 0.34) % 1;
      const xStart = 88;
      const xEnd = W - 118;
      const bx = xStart + (xEnd - xStart) * u;

      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(42, floorY); ctx.lineTo(W - 42, floorY); ctx.stroke();

      // Ghost starting position
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.strokeRect(xStart - 22, floorY - 36, 44, 36);
      ctx.restore();

      // Moving block
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
      roundRectPath(ctx, bx - 22, floorY - 36, 44, 36, 7);
      ctx.fill(); ctx.stroke();

      // Pulling force F at angle θ + horizontal component F cos θ
      const ang = -0.58;
      const fl = 74;
      drawArrow(ctx, bx + 16, floorY - 22, bx + 16 + fl * Math.cos(ang), floorY - 22 + fl * Math.sin(ang), '#38bdf8', 'F', 8, -12, 3);
      drawArrow(ctx, bx + 16, floorY - 22, bx + 16 + fl * Math.cos(ang), floorY - 22, '#facc15', 'F cos θ', 10, 14, 2.2);
      drawBracket(ctx, xStart, floorY + 18, bx, floorY + 18, 'd', '#34d399', 14);

      // Live Work energy bar at top
      const barW = 240, barX = cx - barW / 2, barY = 44;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      roundRectPath(ctx, barX, barY, barW, 12, 6); ctx.fill();
      ctx.fillStyle = '#34d399';
      roundRectPath(ctx, barX, barY, Math.max(8, barW * u), 12, 6); ctx.fill();
      drawTitleOverlay(ctx, W, barY - 8, 'W = (F cos θ) · d', '#34d399');
      break;
    }

    // 19. F(x) GRAPH (Area = Work)
    case 'fx_graph': {
      const ox = 74, oy = H - 82, gx = W - 46, gy = 48;
      const gw = gx - ox;

      drawArrow(ctx, ox, oy, gx + 10, oy, '#94a3b8', 'x (m)', 16, 14, 1.7);
      drawArrow(ctx, ox, H - 32, ox, gy - 10, '#94a3b8', 'F(x)', -24, 0, 1.7);

      // Trapezoid positive then triangular negative section
      const pts = [
        [0.0, 0.0],
        [0.25, 0.85],
        [0.62, 0.85],
        [0.78, 0.0],
        [0.95, -0.45]
      ];
      const toXY = ([u, v]) => [ox + gw * u, oy - 96 * v];
      const scanU = (t * 0.28) % 1;

      const sampleF = (u) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [u0, v0] = pts[i], [u1, v1] = pts[i + 1];
          if (u >= u0 && u <= u1) {
            return v0 + ((u - u0) / (u1 - u0)) * (v1 - v0);
          }
        }
        return pts[pts.length - 1][1];
      };

      // Positive & negative dynamic fill
      for (let u = 0; u < scanU; u += 0.01) {
        const v = sampleF(u);
        const x = ox + gw * u;
        const y = oy - 96 * v;
        ctx.fillStyle = v >= 0 ? 'rgba(56, 189, 248, 0.34)' : 'rgba(244, 114, 182, 0.36)';
        ctx.fillRect(x, Math.min(y, oy), gw * 0.012, Math.abs(oy - y));
      }

      // Curve outline
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [x, y] = toXY(p);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Scan line + tracer
      const sx = ox + gw * scanU;
      const sy = oy - 96 * sampleF(scanU);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(sx, oy); ctx.lineTo(sx, sy); ctx.stroke();
      drawParticle(ctx, sx, sy, 5, '#facc15');
      drawTitleOverlay(ctx, W, H - 14, 'W = ∫ F(x) dx = (+Area) − (−Area)', emphasis);
      break;
    }

    // 20. SPRING WORK (Hooke's Law)
    case 'spring_work': {
      const wallX = 64, trackY = cy + 28, eqX = cx + 18;
      const disp = 76 * Math.sin(t * 2.0);
      const bx = eqX + disp;

      // Rigid wall + floor
      ctx.fillStyle = 'rgba(71, 85, 105, 0.7)';
      ctx.fillRect(wallX - 16, trackY - 78, 16, 80);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(wallX, trackY - 78); ctx.lineTo(wallX, trackY); ctx.lineTo(W - 44, trackY); ctx.stroke();

      // Equilibrium dashed line
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
      ctx.beginPath(); ctx.moveTo(eqX, trackY - 76); ctx.lineTo(eqX, trackY + 18); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#fde047'; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('x = 0', eqX, trackY + 30);

      // Coiled spring
      drawSpring(ctx, wallX, trackY - 22, bx - 24, trackY - 22, 10, 12, '#38bdf8');

      // Block m
      ctx.fillStyle = '#8b5cf6'; ctx.strokeStyle = '#ede9fe'; ctx.lineWidth = 2;
      roundRectPath(ctx, bx - 24, trackY - 44, 48, 42, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 14px Inter'; ctx.fillText('m', bx, trackY - 19);

      // Restoring force arrow F_s = -kx
      if (Math.abs(disp) > 8) {
        drawArrow(ctx, bx, trackY - 58, bx - disp * 0.72, trackY - 58, '#f472b6', 'F_s = −kx', 0, -13);
      }

      // Live elastic potential energy bar
      const uFrac = (disp / 76) ** 2;
      const bw = 180, barX = cx - bw / 2, barY = 44;
      ctx.fillStyle = 'rgba(148,163,184,0.16)';
      roundRectPath(ctx, barX, barY, bw, 11, 5); ctx.fill();
      ctx.fillStyle = '#facc15';
      roundRectPath(ctx, barX, barY, Math.max(6, bw * uFrac), 11, 5); ctx.fill();
      drawTitleOverlay(ctx, W, barY - 8, 'U_s = ½ k x²', '#facc15');
      break;
    }

    // 21. ENERGY CONSERVATION (Rollercoaster U-Track + Live K, U, E Bars)
    case 'energy_conservation': {
      const trackCx = W * 0.36, trackBotY = H - 48;
      const halfW = 128, trackH = 148;
      const s = Math.sin(t * 1.55); // -1 to 1
      const bx = trackCx + halfW * s;
      const by = trackBotY - trackH * (s * s);
      const uFrac = s * s;
      const kFrac = 1 - uFrac;

      // Parabolic U-track
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let v = -1; v <= 1.01; v += 0.04) {
        const px = trackCx + halfW * v;
        const py = trackBotY - trackH * (v * v);
        if (v === -1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Height drop line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, trackBotY); ctx.stroke();
      ctx.restore();
      drawParticle(ctx, bx, by - 6, 7.5, '#facc15');

      // Live K, U, and constant E bars on the right
      const barBase = H - 46, barMax = 146;
      const bars = [
        { x: W * 0.67, h: barMax * kFrac, col: '#34d399', lbl: 'K' },
        { x: W * 0.76, h: barMax * uFrac, col: '#facc15', lbl: 'U' },
        { x: W * 0.85, h: barMax, col: '#38bdf8', lbl: 'E' }
      ];
      bars.forEach((b) => {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
        roundRectPath(ctx, b.x, barBase - barMax, 28, barMax, 6); ctx.fill();
        ctx.fillStyle = b.col;
        roundRectPath(ctx, b.x, barBase - Math.max(4, b.h), 28, Math.max(4, b.h), 6); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '800 12.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText(b.lbl, b.x + 14, barBase + 18);
      });
      drawTitleOverlay(ctx, W * 1.54, 42, 'K + U = E (const)', '#93c5fd');
      break;
    }

    // 22. ENERGY FRICTION (Ramp -> Rough Floor + Thermal Sparks + K/U/Eth Bars)
    case 'energy_friction': {
      const floorY = H - 48;
      const rampStartX = 52, rampStartY = 86, rampEndX = 166, roughEndX = 342;

      // Ramp + rough horizontal track
      ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(rampStartX, rampStartY); ctx.lineTo(rampEndX, floorY); ctx.stroke();
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rampEndX, floorY); ctx.lineTo(roughEndX, floorY); ctx.stroke();
      // Rough hatch teeth
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)'; ctx.lineWidth = 1.4;
      for (let x = rampEndX + 6; x < roughEndX; x += 10) {
        ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 5, floorY + 8); ctx.stroke();
      }

      const cycle = (t * 0.36) % 1;
      let bx, by, ang = 0, uFrac = 0, kFrac = 0, ethFrac = 0;
      if (cycle < 0.42) {
        const s = cycle / 0.42;
        const p = s * s;
        bx = rampStartX + (rampEndX - rampStartX) * p;
        by = rampStartY + (floorY - rampStartY) * p;
        ang = Math.atan2(floorY - rampStartY, rampEndX - rampStartX);
        uFrac = 1 - p;
        kFrac = p;
        ethFrac = 0;
      } else {
        const s = (cycle - 0.42) / 0.58;
        const p = 1 - (1 - s) * (1 - s); // decelerating to stop
        bx = rampEndX + (roughEndX - rampEndX - 24) * p;
        by = floorY;
        uFrac = 0;
        kFrac = Math.max(0, 1 - p);
        ethFrac = p;
        // Heat sparks under block
        for (let k = 0; k < 4; k++) {
          const sx = bx - 8 - ((t * 90 + k * 14) % 24);
          const sy = floorY - 3 - Math.abs(Math.sin(t * 16 + k)) * 12;
          ctx.fillStyle = '#fb923c';
          ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.8;
      roundRectPath(ctx, -16, -24, 32, 24, 5);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // K, U, E_th bars on right
      const barBase = H - 48, barMax = 138;
      const bars = [
        { x: 376, h: barMax * uFrac, col: '#facc15', lbl: 'U' },
        { x: 414, h: barMax * kFrac, col: '#34d399', lbl: 'K' },
        { x: 452, h: barMax * ethFrac, col: '#fb923c', lbl: 'E_th' }
      ];
      bars.forEach((b) => {
        ctx.fillStyle = 'rgba(148,163,184,0.14)';
        roundRectPath(ctx, b.x, barBase - barMax, 26, barMax, 5); ctx.fill();
        ctx.fillStyle = b.col;
        roundRectPath(ctx, b.x, barBase - Math.max(3, b.h), 26, Math.max(3, b.h), 5); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText(b.lbl, b.x + 13, barBase + 16);
      });
      drawTitleOverlay(ctx, W, H - 14, 'ΔK + ΔU = −f_k d  (Thermal Energy Loss)', '#fb923c');
      break;
    }

    // 23. IMPULSE & REBOUND
    case 'impulse_rebound': {
      const wallX = W - 92;
      const yMid = cy + 16;

      // Rigid vertical wall
      ctx.fillStyle = 'rgba(71, 85, 105, 0.72)';
      ctx.fillRect(wallX, 52, 22, H - 104);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(wallX, 52); ctx.lineTo(wallX, H - 52); ctx.stroke();

      const cyc = (t * 0.65) % 2;
      let bx, scaleX = 1, scaleY = 1;
      if (cyc < 0.9) {
        bx = 78 + (wallX - 16 - 78) * (cyc / 0.9);
        drawArrow(ctx, bx + 18, yMid, bx + 68, yMid, '#38bdf8', 'v_i', 0, -14);
      } else if (cyc < 1.1) {
        const squash = Math.sin(((cyc - 0.9) / 0.2) * Math.PI);
        bx = wallX - 15 + squash * 4;
        scaleX = 1 - squash * 0.34;
        scaleY = 1 + squash * 0.28;
        // Impact glow
        drawParticle(ctx, wallX, yMid, 12 * squash, '#facc15', '#fef08a');
        drawArrow(ctx, wallX - 16, yMid - 36, wallX - 88, yMid - 36, '#facc15', 'J = Δp', 0, -13, 3);
      } else {
        const back = (cyc - 1.1) / 0.9;
        bx = (wallX - 16) - (wallX - 16 - 78) * back;
        drawArrow(ctx, bx - 18, yMid, bx - 68, yMid, '#f472b6', 'v_f', 0, -14);
      }

      // Ball with squash/stretch
      ctx.save();
      ctx.translate(bx, yMid);
      ctx.scale(scaleX, scaleY);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Mini F(t) bell-curve inset in upper-left
      const ix = 54, iy = 96, iw = 138, ih = 46;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw, iy); ctx.stroke();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.26)';
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      for (let u = 0; u <= 1; u += 0.04) {
        const bell = Math.exp(-Math.pow((u - 0.5) / 0.18, 2));
        ctx.lineTo(ix + iw * u, iy - ih * bell);
      }
      ctx.lineTo(ix + iw, iy);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = '700 10.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('J = ∫ F dt = m(v_f − v_i)', ix + iw / 2, iy + 16);
      break;
    }

    // 24. COLLISION 1D (Head-on Air Track)
    case 'collision_1d': {
      const yMid = cy + 12;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(36, yMid + 18); ctx.lineTo(W - 36, yMid + 18); ctx.stroke();

      const cyc = (t * 0.48) % 2.2;
      let x1, x2;
      if (cyc < 1.0) {
        x1 = 70 + (cx - 88) * cyc;
        x2 = cx + 18;
      } else {
        const dt = cyc - 1.0;
        x1 = cx - 18 + dt * 26;
        x2 = cx + 18 + dt * 116;
      }

      // Impact shockwave ring
      if (cyc >= 0.94 && cyc <= 1.32) {
        const p = (cyc - 0.94) / 0.38;
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - p).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, yMid, 12 + p * 44, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Mass 1 & Mass 2
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x1, yMid, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = '800 12px Inter'; ctx.textAlign = 'center'; ctx.fillText('m₁', x1, yMid + 4);

      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(x2, yMid, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillText('m₂', x2, yMid + 4);

      if (cyc < 1.0) {
        drawArrow(ctx, x1 + 18, yMid, x1 + 66, yMid, '#facc15', 'v₁ᵢ', 0, -14);
      } else {
        drawArrow(ctx, x1 + 18, yMid - 24, x1 + 48, yMid - 24, '#38bdf8', 'v₁f', 0, -12);
        drawArrow(ctx, x2 + 18, yMid, x2 + 78, yMid, '#f472b6', 'v₂f', 0, -14);
      }
      drawTitleOverlay(ctx, W, H - 18, 'm₁v₁ᵢ + m₂v₂ᵢ = m₁v₁f + m₂v₂f', '#34d399');
      break;
    }

    // 25. COLLISION 2D (Glancing Billiard Scatter)
    case 'collision_2d': {
      const yMid = cy;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
      ctx.beginPath(); ctx.moveTo(32, yMid); ctx.lineTo(W - 32, yMid); ctx.stroke();
      ctx.restore();

      const cyc = (t * 0.45) % 2.4;
      let x1, y1 = yMid, x2, y2 = yMid;
      if (cyc < 1.0) {
        x1 = 58 + (cx - 76) * cyc;
        x2 = cx + 8;
      } else {
        const dt = cyc - 1.0;
        x1 = cx - 16 + dt * 96;
        y1 = yMid - dt * 56;
        x2 = cx + 8 + dt * 102;
        y2 = yMid + dt * 48;

        // Scatter dashed rays
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath(); ctx.moveTo(cx - 8, yMid); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.45)';
        ctx.beginPath(); ctx.moveTo(cx + 8, yMid); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
      }

      if (cyc >= 0.95 && cyc <= 1.28) {
        const alpha = 1 - Math.abs(cyc - 1.06) / 0.24;
        drawParticle(ctx, cx - 2, yMid, Math.max(2, 13 * alpha), '#facc15', '#fef08a');
      }

      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x1, y1, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = '800 11.5px Inter'; ctx.textAlign = 'center'; ctx.fillText('m₁', x1, y1 + 4);
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(x2, y2, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillText('m₂', x2, y2 + 4);

      if (cyc < 1.0) {
        drawArrow(ctx, x1 + 16, y1, x1 + 58, y1, '#facc15', 'p₁ᵢ', 0, -13);
      } else {
        drawArrow(ctx, x1 + 12, y1 - 6, x1 + 54, y1 - 30, '#38bdf8', 'p₁f (θ₁)', -4, -14);
        drawArrow(ctx, x2 + 12, y2 + 6, x2 + 56, y2 + 26, '#f472b6', 'p₂f (θ₂)', 4, 18);
      }
      drawTitleOverlay(ctx, W, H - 15, '∑p_x = const   ·   ∑p_y = 0', '#34d399');
      break;
    }

    // 26. TORQUE & ROTATION
    case 'torque_rotation':
    default: {
      const R = 74;
      const wy = cy - 18;
      const speedFactor = 0.5 + 0.5 * Math.sin(t * 0.9);
      const rot = t * 1.85;

      ctx.save();
      ctx.translate(cx, wy);
      // Glowing outer wheel
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Rotating spokes
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * Math.cos(a), R * Math.sin(a)); ctx.stroke();
      }
      // Highlighted lever arm r
      const armA = -0.35;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * Math.cos(armA), R * Math.sin(armA)); ctx.stroke();
      // Tangential force F at rim
      const rx = R * Math.cos(armA), ry = R * Math.sin(armA);
      drawArrow(ctx, rx, ry, rx - 46 * Math.sin(armA), ry + 46 * Math.cos(armA), '#f472b6', 'F', 16, 4, 2.8);

      // Hub
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Curved torque arc
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, R + 17, -1.0, 0.25); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.font = 'italic 700 15px serif';
      ctx.fillText('τ = rF = Iα', R + 24, -14);
      ctx.restore();

      // Angular Speed ω(t) bar
      const bw = W * 0.62, bx = (W - bw) / 2, by = H - 36;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      roundRectPath(ctx, bx, by, bw, 10, 5); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundRectPath(ctx, bx, by, bw * (0.22 + 0.72 * speedFactor), 10, 5); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('Angular Speed ω(t)', cx, by - 8);
      break;
    }
  }

  // Render crisp question-specific visualLabels glass badges in corners!
  drawVisualLabelBadges(ctx, W, H, labels, stepIdx, totalSteps);
}

// ================= FORMATTING HELPERS =================

function formatAudioTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSimpleTextHtml(raw) {
  return escapeHtml(raw)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

// ================= MAIN CONTROLLER =================

export function initVideoExplainer() {
  const modal = document.getElementById('videoExplainerModal');
  if (!modal) return { open: () => {}, close: () => {} };

  const els = {
    secPill: modal.querySelector('#veSecPill'),
    titleEn: modal.querySelector('#veTitleEn'),
    titleAr: modal.querySelector('#veTitleAr'),
    stepsCol: modal.querySelector('#veStepsCol'),
    canvas: modal.querySelector('#veCanvas'),
    optionsGrid: modal.querySelector('#veOptionsGrid'),
    caption: modal.querySelector('#veCaption'),
    captionBadge: modal.querySelector('#veCaptionBadge'),
    waveform: modal.querySelector('#veWaveform'),
    playBtn: modal.querySelector('#vePlayBtn'),
    prevBtn: modal.querySelector('#vePrevBtn'),
    nextBtn: modal.querySelector('#veNextBtn'),
    muteBtn: modal.querySelector('#veMuteBtn'),
    speedBtn: modal.querySelector('#veSpeedBtn'),
    ambientBtn: modal.querySelector('#veAmbientBtn'),
    timeline: modal.querySelector('#veTimeline'),
    stepCounter: modal.querySelector('#veStepCounter'),
    audioTime: modal.querySelector('#veAudioTime'),
    peekBtn: modal.querySelector('#vePeekBtn'),
    peekDrawer: modal.querySelector('#vePeekDrawer'),
    peekBody: modal.querySelector('#vePeekBody'),
    closeBtn: modal.querySelector('#closeVideoExplainerModal')
  };

  const ambientPad = new WarmAmbientPad();

  let curQuestion = null;
  let steps = [];
  let stepIdx = 0;
  let playing = false;
  let muted = false;
  let ambientOn = false;
  let speed = 1.0;
  let rafId = null;
  let stepTimer = null;
  let startTime = performance.now();

  // Studio Neural Audio state
  let audioEl = null;
  let audioBlobUrl = null;
  let audioMode = 'tts'; // 'neural' | 'tts'
  let activeCues = [];
  let ttsSpeaking = false;
  let sessionToken = 0;
  let peekOpen = false;

  const LOGICAL_W = 520;
  const LOGICAL_H = 290;

  function syncCanvasDPR() {
    const c = els.canvas;
    if (!c) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);
    if (c.width !== targetW || c.height !== targetH) {
      c.width = targetW;
      c.height = targetH;
    }
    const ctx = c.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function syncAmbientState() {
    // Audio disabled (silent visual mode)
  }

  function updateWaveformUI() {
    if (els.waveform) els.waveform.classList.remove('speaking');
  }

  function updateAudioBadgeUI() {
    if (!els.captionBadge) return;
    els.captionBadge.textContent = '💡 شرح الخطوة';
    els.captionBadge.classList.remove('studio');
  }

  function stopSpeech() {
    ttsSpeaking = false;
    if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
  }

  function destroyAudio() {
    audioEl = null;
    if (audioBlobUrl) {
      try { URL.revokeObjectURL(audioBlobUrl); } catch {}
      audioBlobUrl = null;
    }
    activeCues = [];
    if (els.audioTime) els.audioTime.classList.add('hidden');
  }

  function pickArabicVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    return (
      voices.find((v) => /Microsoft\s+Hamed.*Online/i.test(v.name)) ||
      voices.find((v) => /Hamed/i.test(v.name)) ||
      voices.find((v) => /Microsoft\s+Zariyah.*Online/i.test(v.name)) ||
      voices.find((v) => /Zariyah/i.test(v.name)) ||
      voices.find((v) => /Google/i.test(v.name) && (/^ar/i.test(v.lang) || /العربية|Arabic/i.test(v.name))) ||
      voices.find((v) => /Majed/i.test(v.name)) ||
      voices.find((v) => /^ar[-_]SA/i.test(v.lang)) ||
      voices.find((v) => /^ar[-_](AE|EG|KW|QA|BH|JO|LB)/i.test(v.lang)) ||
      voices.find((v) => /^ar/i.test(v.lang)) ||
      null
    );
  }

  // Zero-scrollbar dynamic KaTeX auto-fit (scales down cleanly to 0.72rem, never overflows)
  function fitEquationElement(eqEl) {
    if (!eqEl) return;
    const avail = eqEl.clientWidth;
    if (!avail || avail < 40) return;

    eqEl.style.fontSize = '';
    const inner = eqEl.querySelector('.katex-display') || eqEl.querySelector('.katex');
    if (inner) inner.style.transform = '';

    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const minPx = 0.72 * rootPx;
    let curPx = parseFloat(getComputedStyle(eqEl).fontSize) || 17;

    let sw = eqEl.scrollWidth;
    if (sw > avail) {
      for (let iter = 0; iter < 4 && sw > avail && curPx > minPx + 0.1; iter++) {
        const ratio = (avail - 4) / sw;
        curPx = Math.max(minPx, curPx * ratio);
        eqEl.style.fontSize = `${(curPx / rootPx).toFixed(3)}rem`;
        sw = eqEl.scrollWidth;
      }
      // Last-resort micro-scale if an ultra-long formula still exceeds by a few px at 0.72rem
      if (eqEl.scrollWidth > avail && inner) {
        const scale = Math.max(0.76, (avail - 4) / eqEl.scrollWidth);
        inner.style.transform = `scale(${scale.toFixed(3)})`;
      }
    }
  }

  function fitAllEquations() {
    if (!els.stepsCol || modal.classList.contains('hidden')) return;
    els.stepsCol.querySelectorAll('.ve-step-eq').forEach(fitEquationElement);
  }

  // Sync step highlight with Studio Neural Audio currentTime
  function syncNeuralStepFromTime() {
    if (audioMode !== 'neural' || !audioEl) return;
    const curT = audioEl.currentTime || 0;
    const dur = audioEl.duration;

    if (els.audioTime && Number.isFinite(dur) && dur > 0) {
      els.audioTime.classList.remove('hidden');
      els.audioTime.textContent = `${formatAudioTime(curT)} / ${formatAudioTime(dur)}`;
    }

    if (!activeCues.length) return;
    let targetIdx = 0;
    const limit = Math.min(steps.length, activeCues.length);
    for (let i = 0; i < limit; i++) {
      if (curT + 0.05 >= activeCues[i]) {
        targetIdx = i;
      } else {
        break;
      }
    }

    if (targetIdx !== stepIdx) {
      stepIdx = targetIdx;
      if (!muted) playStepChime(stepIdx === steps.length - 1, true);
      renderStepState();
    }
    updateWaveformUI();
  }

  function fallbackToTTS(token) {
    if (token !== sessionToken) return;
    destroyAudio();
    audioMode = 'tts';
    updateAudioBadgeUI();
    updateControls();
    if (playing) {
      speakCurrentStep(true);
    }
  }

  function startNeuralAudio(q, token) {
    destroyAudio();
    audioMode = 'neural';
    updateAudioBadgeUI();

    const rawCues = Array.isArray(q.stepCues) && q.stepCues.length >= 2
      ? q.stepCues.map((n) => Math.max(0, Number(n) || 0))
      : [];
    activeCues = rawCues;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.playbackRate = speed;
    audio.muted = muted;
    audioEl = audio;

    // Fetch as in-memory Blob URL so instant seeking works even on SimpleHTTP servers without Byte-Range headers
    fetch(q.audioSrc)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.blob();
      })
      .then((blob) => {
        if (token !== sessionToken || audioEl !== audio) return;
        audioBlobUrl = URL.createObjectURL(blob);
        audio.src = audioBlobUrl;
        audio.playbackRate = speed;
        audio.muted = muted;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (token !== sessionToken || audioEl !== audio) return;
            if (err && err.name === 'NotAllowedError') {
              playing = false;
              updateControls();
              updateWaveformUI();
              syncAmbientState();
            } else if (err && err.name !== 'AbortError') {
              fallbackToTTS(token);
            }
          });
        }
      })
      .catch(() => {
        if (token !== sessionToken || audioEl !== audio) return;
        fallbackToTTS(token);
      });

    audio.addEventListener('loadedmetadata', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      if (!activeCues.length && Number.isFinite(audio.duration) && audio.duration > 0) {
        const count = Math.max(1, steps.length);
        activeCues = Array.from({ length: count }, (_, i) => (audio.duration * i) / count);
      }
      syncNeuralStepFromTime();
    });

    audio.addEventListener('timeupdate', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      syncNeuralStepFromTime();
    });

    audio.addEventListener('play', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      playing = true;
      updateControls();
      updateWaveformUI();
      syncAmbientState();
    });

    audio.addEventListener('pause', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      if (!audio.ended) {
        playing = false;
        updateControls();
        syncAmbientState();
      }
    });

    audio.addEventListener('ended', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      playing = false;
      stepIdx = Math.max(0, steps.length - 1);
      renderStepState();
      updateControls();
      updateWaveformUI();
      syncAmbientState();
    });

    audio.addEventListener('error', () => {
      if (token !== sessionToken || audioEl !== audio) return;
      fallbackToTTS(token);
    });
  }

  function speakCurrentStep(autoAdvance) {
    stopSpeech();
    const st = steps[stepIdx];
    if (!st || !autoAdvance) return;

    const captionLen = (st.voice || st.title || '').length;
    const delayMs = Math.max(3600, Math.min(8200, captionLen * 58)) / speed;

    stepTimer = setTimeout(() => {
      if (!playing) return;
      if (stepIdx < steps.length - 1) {
        stepIdx += 1;
        renderStepState();
        speakCurrentStep(true);
      } else {
        playing = false;
        updateControls();
      }
    }, delayMs);
  }

  function jumpToStep(idx) {
    if (!Number.isFinite(idx) || idx < 0 || idx >= steps.length) return;
    stepIdx = idx;
    renderStepState();

    if (audioMode === 'neural' && audioEl) {
      const cue = activeCues[idx] ?? 0;
      const targetTime = idx > 0 ? cue + 0.02 : cue;
      const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : targetTime + 1;
      try {
        audioEl.currentTime = Math.min(Math.max(0, targetTime), Math.max(0, dur - 0.05));
      } catch {}
      if (playing && audioEl.paused) {
        audioEl.playbackRate = speed;
        audioEl.muted = muted;
        audioEl.play().catch(() => {});
      }
      updateWaveformUI();
    } else {
      speakCurrentStep(playing);
    }
  }

  function renderQuestionPeek(q) {
    if (!els.peekBody || !q) return;
    const tagHtml = q.examTag && q.examTag !== 'UNKNOWN'
      ? `<span class="ve-peek-tag" dir="ltr">${escapeHtml(q.examTag)}</span>`
      : '';

    if (q.isImageQuestion && q.image) {
      els.peekBody.innerHTML = `
        <div class="ve-peek-meta">
          <span>نص السؤال الأصلي</span>
          ${tagHtml}
        </div>
        <div class="ve-peek-img-wrap theme-${escapeHtml(q.imageTheme || 'light')}">
          <img src="${escapeHtml(q.image)}" alt="Original Question" />
        </div>
      `;
      return;
    }

    let figHtml = '';
    if (q.figure) {
      if (typeof q.figure === 'string') {
        figHtml = `<div class="ve-peek-fig-wrap"><img src="${escapeHtml(q.figure)}" alt="Question figure" /></div>`;
      } else if ((q.figure.type === 'img' || q.figure.type === 'slide') && q.figure.src) {
        figHtml = `<div class="ve-peek-fig-wrap"><img src="${escapeHtml(q.figure.src)}" alt="${escapeHtml(q.figure.alt || 'Figure')}" /></div>`;
      } else if (q.figure.type === 'inline-svg' && q.figure.html) {
        figHtml = `<div class="ve-peek-fig-wrap">${q.figure.html}</div>`;
      }
    }

    const bodyText = q.text || q.snippet || 'لا يتوفر نص إضافي لهذا السؤال.';
    els.peekBody.innerHTML = `
      <div class="ve-peek-meta">
        <span>نص السؤال الأصلي</span>
        ${tagHtml}
      </div>
      <div class="ve-peek-text" id="vePeekMathText">${formatSimpleTextHtml(bodyText)}</div>
      ${figHtml}
    `;

    const mathNode = els.peekBody.querySelector('#vePeekMathText');
    if (mathNode && typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(mathNode, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      } catch {}
    }
  }

  function setPeekOpen(openState) {
    peekOpen = Boolean(openState);
    if (els.peekDrawer) {
      els.peekDrawer.classList.toggle('open', peekOpen);
      els.peekDrawer.setAttribute('aria-hidden', String(!peekOpen));
    }
    if (els.peekBtn) {
      els.peekBtn.classList.toggle('active', peekOpen);
      els.peekBtn.setAttribute('aria-expanded', String(peekOpen));
      els.peekBtn.textContent = peekOpen ? '✕ إخفاء السؤال' : '📄 عرض السؤال';
    }
  }

  function renderStepState() {
    if (!els.stepsCol) return;
    const isFinalStep = stepIdx === steps.length - 1;

    els.stepsCol.innerHTML = steps.map((st, idx) => {
      const visible = idx <= stepIdx;
      const active = idx === stepIdx;
      const finalCls = idx === steps.length - 1 ? 've-step-final' : '';
      return `
        <div class="ve-step-card ${visible ? 'visible' : 'locked'} ${active ? 'active' : ''} ${finalCls}" data-ve-jump="${idx}">
          <div class="ve-step-top">
            <span class="ve-step-badge">${escapeHtml(st.badge || `STEP ${idx + 1}`)}</span>
            <span class="ve-step-title">${escapeHtml(st.title || '')}</span>
          </div>
          <div class="ve-step-eq" dir="ltr" data-ve-eq="${idx}"></div>
        </div>
      `;
    }).join('');

    // Render crisp KaTeX and auto-fit every equation card so ZERO horizontal scrollbars ever appear
    steps.forEach((st, idx) => {
      const eqEl = els.stepsCol.querySelector(`[data-ve-eq="${idx}"]`);
      if (!eqEl) return;
      const rawEq = String(st.eq || '').replace(/^\$+|\$+$/g, '').trim();
      if (window.katex && rawEq) {
        try {
          window.katex.render(rawEq, eqEl, { displayMode: true, throwOnError: false });
        } catch {
          eqEl.textContent = rawEq;
        }
      } else {
        eqEl.textContent = rawEq;
      }
      fitEquationElement(eqEl);
    });
    requestAnimationFrame(fitAllEquations);

    // Update Arabic voiceover caption
    if (els.caption) {
      els.caption.textContent = steps[stepIdx]?.voice || '';
    }

    // Update options reveal grid (highlights correct choice in emerald green on FINAL step)
    if (els.optionsGrid && curQuestion) {
      const ansIdx = typeof curQuestion.answer === 'number' ? curQuestion.answer : 0;
      els.optionsGrid.innerHTML = LETTERS.map((L, idx) => {
        const isCorrect = isFinalStep && idx === ansIdx;
        return `
          <div class="ve-opt ${isCorrect ? 've-opt-correct' : ''}" dir="ltr">
            <span class="ve-opt-let">(${L.toLowerCase()})</span>
            <span class="ve-opt-val" data-ve-opt-idx="${idx}">${curQuestion.isImageQuestion ? `الخيار ${L}` : ''}</span>
            ${isCorrect ? '<span class="ve-opt-check">✓</span>' : ''}
          </div>
        `;
      }).join('');

      if (!curQuestion.isImageQuestion && curQuestion.options) {
        curQuestion.options.forEach((optStr, idx) => {
          const valEl = els.optionsGrid.querySelector(`[data-ve-opt-idx="${idx}"]`);
          if (!valEl) return;
          valEl.textContent = optStr;
          if (typeof window.renderMathInElement === 'function') {
            try {
              window.renderMathInElement(valEl, {
                delimiters: [
                  { left: '$$', right: '$$', display: true },
                  { left: '$', right: '$', display: false }
                ],
                throwOnError: false
              });
            } catch {}
          }
        });
      }
    }

    // Timeline pills
    if (els.timeline) {
      els.timeline.innerHTML = steps.map((_, idx) =>
        `<button type="button" class="ve-dot ${idx <= stepIdx ? 'done' : ''} ${idx === stepIdx ? 'active' : ''}" data-ve-jump="${idx}" aria-label="خطوة ${idx + 1}"></button>`
      ).join('');
    }
    if (els.stepCounter) {
      els.stepCounter.textContent = `الخطوة ${stepIdx + 1} من ${steps.length}`;
    }

    const activeCard = els.stepsCol.querySelector('.ve-step-card.active');
    activeCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    updateControls();
  }

  function updateControls() {
    if (els.playBtn) els.playBtn.textContent = playing ? '⏸️ إيقاف مؤقت' : '▶️ تشغيل الشرح';
    if (els.muteBtn) els.muteBtn.textContent = muted ? '🔇 صامت' : '🔊 الصوت مفعل';
    if (els.speedBtn) els.speedBtn.textContent = `${speed}×`;
    if (els.ambientBtn) {
      els.ambientBtn.classList.toggle('active', ambientOn);
      els.ambientBtn.setAttribute('aria-pressed', String(ambientOn));
    }
    if (els.prevBtn) els.prevBtn.disabled = stepIdx <= 0;
    if (els.nextBtn) els.nextBtn.disabled = stepIdx >= steps.length - 1;
    updateWaveformUI();
  }

  function startCanvasLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    const tick = (now) => {
      if (modal.classList.contains('hidden')) return;
      const ctx = syncCanvasDPR();
      if (ctx) {
        const t = (now - startTime) / 1000;
        drawChapterSimulation(ctx, LOGICAL_W, LOGICAL_H, curQuestion, t, stepIdx, steps.length);
      }
      if (audioMode === 'neural' && audioEl && !audioEl.paused) {
        syncNeuralStepFromTime();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function closeModal() {
    sessionToken += 1;
    playing = false;
    stopSpeech();
    destroyAudio();
    ambientPad.stop();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    setPeekOpen(false);
    modal.classList.add('hidden');
  }

  function open(rawQ) {
    if (!rawQ) return;
    sessionToken += 1;
    const token = sessionToken;

    stopSpeech();
    destroyAudio();
    ambientPad.stop();

    const q = enrichQuestionMeta(rawQ);
    curQuestion = q;
    steps = Array.isArray(q.videoSteps) && q.videoSteps.length >= 2
      ? q.videoSteps
      : buildAutoSteps(q);
    stepIdx = 0;
    playing = true;
    startTime = performance.now();

    const chMeta = CHAPTER_META[q.chapter] || { en: 'PHYS 103 Problem', ar: 'شرح مسألة فيز 103' };
    if (els.secPill) els.secPill.textContent = q.section ? `SEC ${q.section}` : `CH${q.chapter || 1}`;
    if (els.titleEn) els.titleEn.textContent = q.sectionTitle || chMeta.en;
    if (els.titleAr) els.titleAr.textContent = chMeta.ar;

    setPeekOpen(false);
    renderQuestionPeek(q);

    modal.classList.remove('hidden');
    renderStepState();
    startCanvasLoop();

    audioMode = 'silent';
    updateAudioBadgeUI();
    speakCurrentStep(true);
    syncAmbientState();
  }

  // ================= EVENT BINDINGS =================

  els.closeBtn?.addEventListener('click', closeModal);

  els.peekBtn?.addEventListener('click', () => {
    setPeekOpen(!peekOpen);
  });

  els.ambientBtn?.addEventListener('click', () => {
    ambientOn = !ambientOn;
    updateControls();
    syncAmbientState();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
      return;
    }
    const jump = e.target.closest('[data-ve-jump]');
    if (jump) {
      const idx = Number(jump.dataset.veJump);
      jumpToStep(idx);
    }
  });

  els.playBtn?.addEventListener('click', () => {
    if (audioMode === 'neural' && audioEl) {
      if (playing && !audioEl.paused) {
        playing = false;
        audioEl.pause();
        updateControls();
        syncAmbientState();
      } else {
        const atEnd = audioEl.ended || (Number.isFinite(audioEl.duration) && audioEl.currentTime >= audioEl.duration - 0.15);
        if (atEnd) {
          stepIdx = 0;
          audioEl.currentTime = activeCues[0] ?? 0;
          renderStepState();
        }
        playing = true;
        audioEl.playbackRate = speed;
        audioEl.muted = muted;
        audioEl.play().catch(() => {});
        updateControls();
        syncAmbientState();
      }
      return;
    }

    if (playing) {
      playing = false;
      stopSpeech();
      updateControls();
      syncAmbientState();
    } else {
      if (stepIdx >= steps.length - 1) stepIdx = 0;
      playing = true;
      renderStepState();
      speakCurrentStep(true);
      syncAmbientState();
    }
  });

  els.prevBtn?.addEventListener('click', () => {
    if (stepIdx > 0) jumpToStep(stepIdx - 1);
  });

  els.nextBtn?.addEventListener('click', () => {
    if (stepIdx < steps.length - 1) jumpToStep(stepIdx + 1);
  });

  els.muteBtn?.addEventListener('click', () => {
    muted = !muted;
    if (audioMode === 'neural' && audioEl) {
      audioEl.muted = muted;
      updateControls();
      syncAmbientState();
      return;
    }
    if (muted) stopSpeech();
    updateControls();
    syncAmbientState();
    if (!muted && playing) speakCurrentStep(true);
  });

  els.speedBtn?.addEventListener('click', () => {
    const speeds = [0.85, 1.0, 1.25];
    speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    if (audioMode === 'neural' && audioEl) {
      audioEl.playbackRate = speed;
      updateControls();
      return;
    }
    updateControls();
    if (playing) speakCurrentStep(true);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (modal.classList.contains('hidden')) return;
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitAllEquations, 80);
  });

  // Pre-warm browser TTS voices (and refresh when voiceschanged fires)
  try {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
      try { window.speechSynthesis.getVoices(); } catch {}
    });
  } catch {}

  return { open, close: closeModal };
}
