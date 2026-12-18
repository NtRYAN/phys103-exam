// Procedural Physics Question Generator — Modeled on Coordinator Abu Al-Reesh's Slides (103-CH1..CH10) & KSU PHYS 103 Exams
// Generates BRAND-NEW parameterized questions with LIVE-LABELED textbook SVG diagrams, verified exact answers,
// realistic distractors, clean KaTeX math (zero errors), and step-by-step Arabic+KaTeX solutions.

const g = 9.8;

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const deg2rad = (deg) => (deg * Math.PI) / 180;
const rad2deg = (rad) => (rad * 180) / Math.PI;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Proper KaTeX math-mode unit formatter (NEVER puts ^ or \cdot inside \text{...}!)
const UNIT_LATEX = {
  '': '',
  'm': '\\,\\text{m}',
  'cm': '\\,\\text{cm}',
  'km': '\\,\\text{km}',
  's': '\\,\\text{s}',
  'kg': '\\,\\text{kg}',
  'N': '\\,\\text{N}',
  'J': '\\,\\text{J}',
  'W': '\\,\\text{W}',
  'kW': '\\,\\text{kW}',
  'rev': '\\,\\text{rev}',
  'rad': '\\,\\text{rad}',
  'deg': '^\\circ',
  'm/s': '\\,\\text{m/s}',
  'm/s^2': '\\,\\text{m/s}^2',
  'km/s^2': '\\,\\text{km/s}^2',
  'rad/s': '\\,\\text{rad/s}',
  'rad/s^2': '\\,\\text{rad/s}^2',
  'N/m': '\\,\\text{N/m}',
  'N.m': '\\,\\text{N}\\cdot\\text{m}',
  'N.s': '\\,\\text{N}\\cdot\\text{s}',
  'kg.m^2': '\\,\\text{kg}\\cdot\\text{m}^2',
  'kg.m/s': '\\,\\text{kg}\\cdot\\text{m/s}'
};

function buildNumericOptions(correctVal, distractors, unit = '', decimals = 1) {
  const uLatex = UNIT_LATEX[unit] !== undefined ? UNIT_LATEX[unit] : (unit ? `\\,\\text{${unit}}` : '');
  const fmt = (v) => {
    const numStr = decimals === 0 ? String(Math.round(v)) : Number(v).toFixed(decimals);
    return `$${numStr}${uLatex}$`;
  };
  const correctStr = fmt(correctVal);
  const pool = [];
  const seen = new Set([correctStr]);

  for (const d of distractors) {
    if (!Number.isFinite(d)) continue;
    const s = fmt(d);
    if (!seen.has(s)) {
      seen.add(s);
      pool.push(s);
    }
    if (pool.length === 3) break;
  }

  const factors = [1.35, 0.65, 1.8, 0.45, 2.2, 1.5];
  let fi = 0;
  while (pool.length < 3) {
    const alt = correctVal === 0 ? (fi + 1) * 2 : correctVal * factors[fi % factors.length];
    const s = fmt(alt);
    if (!seen.has(s)) {
      seen.add(s);
      pool.push(s);
    }
    fi++;
  }

  const all = shuffle([
    { text: correctStr, ok: true },
    ...pool.slice(0, 3).map((t) => ({ text: t, ok: false }))
  ]);

  return {
    options: all.map((x) => x.text),
    answer: all.findIndex((x) => x.ok)
  };
}

function buildTextOptions(correctText, wrongTexts) {
  const uniqueWrong = [];
  const seen = new Set([correctText]);
  for (const w of wrongTexts) {
    if (!seen.has(w)) {
      seen.add(w);
      uniqueWrong.push(w);
    }
    if (uniqueWrong.length === 3) break;
  }
  const all = shuffle([
    { text: correctText, ok: true },
    ...uniqueWrong.map((t) => ({ text: t, ok: false }))
  ]);
  return {
    options: all.map((x) => x.text),
    answer: all.findIndex((x) => x.ok)
  };
}

// ================= DYNAMIC PARAMETERIZED PHYSICS DIAGRAM ENGINE =================
const SVG_DEFS = `
  <defs>
    <marker id="ga" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor"/>
    </marker>
    <marker id="gab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563eb"/>
    </marker>
    <marker id="gar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#dc2626"/>
    </marker>
    <marker id="gag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#059669"/>
    </marker>
    <pattern id="ghatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
    </pattern>
  </defs>
`;

const svgFig = (body, w = 360, h = 175) => ({
  type: 'inline-svg',
  html: `<svg class="gen-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${SVG_DEFS}${body}</svg>`
});

const springSvg = (x1, y, x2, amp = 7, coils = 7) => {
  const lead = 10;
  const start = x1 + lead;
  const end = x2 - lead;
  const step = (end - start) / (coils * 2);
  let d = `M ${x1} ${y} L ${start} ${y}`;
  for (let i = 0; i < coils * 2; i++) {
    const cx = start + step * (i + 0.5);
    const cy = y + (i % 2 === 0 ? -amp : amp);
    d += ` L ${cx.toFixed(1)} ${cy.toFixed(1)}`;
  }
  return `${d} L ${end} ${y} L ${x2} ${y}`;
};

const springVertSvg = (x, y1, y2, amp = 8, coils = 6) => {
  const lead = 8;
  const start = y1 + lead;
  const end = y2 - lead;
  const step = (end - start) / (coils * 2);
  let d = `M ${x} ${y1} L ${x} ${start}`;
  for (let i = 0; i < coils * 2; i++) {
    const cy = start + step * (i + 0.5);
    const cx = x + (i % 2 === 0 ? -amp : amp);
    d += ` L ${cx.toFixed(1)} ${cy.toFixed(1)}`;
  }
  return `${d} L ${x} ${end} L ${x} ${y2}`;
};

// ================= PROCEDURAL TEMPLATES BY CHAPTER (CH1 - CH10) =================
const TEMPLATES = {
  1: [
    () => {
      const n = pick([2, 3, 4]);
      const lhs = pick([
        { sym: 'x', name: 'position', dim: 'L', expT: -n },
        { sym: 'v', name: 'velocity', dim: 'LT^{-1}', expT: -(n + 1) },
        { sym: 'a', name: 'acceleration', dim: 'LT^{-2}', expT: -(n + 2) }
      ]);
      const correct = `$LT^{${lhs.expT}}$`;
      const wrongs = [
        `$LT^{${lhs.expT + 1}}$`,
        `$LT^{${lhs.expT - 1}}$`,
        `$LT^{${Math.abs(lhs.expT)}}$`,
        `$L^2T^{${lhs.expT}}$`
      ];
      const { options, answer } = buildTextOptions(correct, wrongs);
      return {
        chapter: 1,
        section: '1.4',
        text: `If the ${lhs.name} $${lhs.sym}$ of a moving body is given by $${lhs.sym} = c_1 + b t^{${n}}$, where $t$ is time, then the dimension of the constant $b$ is:`,
        options,
        answer,
        explanation: `بتحقيق التجانس البُعدي، يجب أن تكون أبعاد الحد $bt^{${n}}$ مساوية لأبعاد $${lhs.sym}$ وهي $[${lhs.dim}]$:\n$$[b]\\cdot T^{${n}} = ${lhs.dim} \\implies [b] = LT^{${lhs.expT}}$$`
      };
    },
    () => {
      const kmh = pick([36, 54, 72, 90, 108, 126, 144]);
      const ms = kmh / 3.6;
      const { options, answer } = buildNumericOptions(ms, [kmh * 3.6, kmh / 6, kmh / 2.5, ms * 1.5], 'm/s', 1);
      return {
        chapter: 1,
        section: '1.5',
        text: `A car travels along a straight highway at a speed of $${kmh}\\,\\text{km/h}$. What is this speed in SI units ($\\text{m/s}$)?`,
        options,
        answer,
        explanation: `للتحويل من $\\text{km/h}$ إلى $\\text{m/s}$ نقسم على $3.6$:\n$$v = \\frac{${kmh}}{3.6} = ${ms.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const variant = pick([
        {
          q: 'Suppose the centripetal acceleration $a_c$ is written as $a_c = k r^n v^m$ (where $k$ is dimensionless, $r$ is radius, $v$ is speed). Using dimensional analysis, the values of $(n, m)$ are:',
          c: '$(-1,\\ 2)$',
          w: ['$(1,\\ -2)$', '$(1,\\ 2)$', '$(2,\\ -1)$'],
          ex: 'نوازن الأبعاد:\n$$LT^{-2} = L^n (LT^{-1})^m = L^{n+m} T^{-m}$$\nبمقارنة أس الزمن: $-m = -2 \\implies m = 2$. وبمقارنة أس الطول: $n + 2 = 1 \\implies n = -1$.'
        },
        {
          q: 'If the period $T$ of a simple pendulum is given by $T = k L^n g^m$ (where $L$ is length and $g$ is gravitational acceleration), then $(n, m)$ are:',
          c: '$(1/2,\\ -1/2)$',
          w: ['$(-1/2,\\ 1/2)$', '$(1,\\ -1)$', '$(2,\\ -1)$'],
          ex: 'نوازن الأبعاد:\n$$T^1 = L^n (LT^{-2})^m = L^{n+m} T^{-2m}$$\nإذن $-2m = 1 \\implies m = -\\frac{1}{2}$، و $n + m = 0 \\implies n = \\frac{1}{2}$.'
        }
      ]);
      const { options, answer } = buildTextOptions(variant.c, variant.w);
      return {
        chapter: 1,
        section: '1.4',
        text: variant.q,
        options,
        answer,
        explanation: variant.ex
      };
    }
  ],

  2: [
    () => {
      const c0 = randInt(2, 9);
      const c2 = randInt(2, 6);
      const c3 = randInt(1, 3);
      const t = pick([2, 3, 4]);
      const a = 2 * c2 - 6 * c3 * t;
      const v = 2 * c2 * t - 3 * c3 * t * t;
      const { options, answer } = buildNumericOptions(a, [v, -a, 2 * c2 - 3 * c3 * t, 2 * c2 + 6 * c3 * t], 'm/s^2', 0);
      return {
        chapter: 2,
        section: '2.3',
        text: `A particle moves along the x-axis according to $x(t) = ${c0} + ${c2}t^2 - ${c3}t^3\\,\\text{(m)}$. What is its acceleration at $t = ${t}\\,\\text{s}$?`,
        options,
        answer,
        explanation: `نشتق الموقع مرتين بالنسبة للزمن:\n$$v(t) = \\frac{dx}{dt} = ${2 * c2}t - ${3 * c3}t^2$$\n$$a(t) = \\frac{dv}{dt} = ${2 * c2} - ${6 * c3}t$$\nعند $t = ${t}\\,\\text{s}$:\n$$a(${t}) = ${2 * c2} - ${6 * c3}(${t}) = ${a}\\,\\text{m/s}^2$$`
      };
    },
    () => {
      const dCm = pick([2.0, 2.5, 3.0, 4.0, 4.5, 5.0]);
      const tMs = pick([4.0, 5.0, 6.0, 8.0, 10.0]);
      const d = dCm / 100;
      const t = tMs / 1000;
      const aKm = (2 * d / (t * t)) / 1000;
      const { options, answer } = buildNumericOptions(aKm, [aKm / 2, aKm * 2, (d / t) / 10, aKm * 1.4], 'km/s^2', 2);
      return {
        chapter: 2,
        section: '2.5',
        text: `An electron starts from rest and moves with a constant acceleration, traveling $${dCm.toFixed(1)}\\,\\text{cm}$ in $${tMs.toFixed(1)}\\,\\text{ms}$. What is the magnitude of its acceleration?`,
        options,
        answer,
        explanation: `نحوّل للوحدات الدولية: $\\Delta x = ${d}\\,\\text{m}$ و $t = ${tMs}\\times 10^{-3}\\,\\text{s}$ و $v_0 = 0$:\n$$a = \\frac{2\\Delta x}{t^2} = \\frac{2(${d})}{(${t})^2} = ${(aKm * 1000).toFixed(0)}\\,\\text{m/s}^2 = ${aKm.toFixed(2)}\\,\\text{km/s}^2$$`
      };
    },
    () => {
      const v0 = pick([4, 6, 8, 10, 12]);
      const h = pick([20, 25, 30, 40, 45, 50]);
      const vf = Math.sqrt(v0 * v0 + 2 * g * h);
      const { options, answer } = buildNumericOptions(vf, [Math.sqrt(2 * g * h) - v0, Math.sqrt(Math.max(1, 2 * g * h - v0 * v0)), vf + 5, vf * 0.78], 'm/s', 1);
      return {
        chapter: 2,
        section: '2.6',
        text: `A hot-air balloon is rising vertically at $${v0}\\,\\text{m/s}$. When it is at a height of $${h}\\,\\text{m}$ above the ground, a package is released from the balloon (see Figure). Neglecting air resistance, what is the speed of the package just before it hits the ground?`,
        figure: svgFig(`
          <line x1="30" y1="150" x2="330" y2="150" stroke="currentColor" stroke-width="2.2"/>
          <rect x="30" y="150" width="300" height="10" fill="url(#ghatch)"/>
          <ellipse cx="145" cy="40" rx="26" ry="28" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="2"/>
          <line x1="133" y1="65" x2="137" y2="78" stroke="currentColor" stroke-width="1.4"/>
          <line x1="157" y1="65" x2="153" y2="78" stroke="currentColor" stroke-width="1.4"/>
          <rect x="134" y="78" width="22" height="15" rx="2" fill="#f59e0b" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5"/>
          <line x1="184" y1="62" x2="184" y2="24" stroke="#059669" stroke-width="2.2" marker-end="url(#gag)"/>
          <text x="192" y="46" font-size="12" font-weight="700" fill="#059669">v₀ = ${v0} m/s ↑</text>
          <rect x="140" y="98" width="10" height="10" fill="#dc2626" stroke="currentColor" stroke-width="1.2"/>
          <line x1="145" y1="108" x2="145" y2="144" stroke="#dc2626" stroke-dasharray="4,3" stroke-width="1.6" marker-end="url(#gar)"/>
          <line x1="92" y1="86" x2="92" y2="148" stroke="currentColor" stroke-width="1.4" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="36" y="122" font-size="12" font-weight="700" fill="currentColor">h = ${h} m</text>
          <text x="160" y="142" font-size="12" font-weight="700" fill="#dc2626">v_f = ?</text>
        `),
        options,
        answer,
        explanation: `تبدأ العبوة بسرعة المنطاد للأعلى $v_0 = +${v0}\\,\\text{m/s}$ وإزاحتها $\\Delta y = -${h}\\,\\text{m}$:\n$$v_f^2 = v_0^2 - 2g\\Delta y = (${v0})^2 + 2(9.8)(${h}) = ${(v0 * v0 + 2 * g * h).toFixed(1)}$$\n$$v_f = \\sqrt{${(v0 * v0 + 2 * g * h).toFixed(1)}} \\approx ${vf.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const v1 = pick([40, 50, 60]);
      const t1 = pick([1, 2]);
      const v2 = pick([70, 80, 90, 100]);
      const t2 = pick([2, 3]);
      const vAvgMs = ((v1 * t1 + v2 * t2) / (t1 + t2)) / 3.6;
      const { options, answer } = buildNumericOptions(vAvgMs, [((v1 + v2) / 2) / 3.6, vAvgMs * 3.6, vAvgMs * 1.35, vAvgMs * 0.7], 'm/s', 1);
      return {
        chapter: 2,
        section: '2.1',
        text: `A car travels in a straight line at $${v1}\\,\\text{km/h}$ for $${t1}\\,\\text{hour(s)}$ and then at $${v2}\\,\\text{km/h}$ for $${t2}\\,\\text{hours}$. What is the average speed of the car for the entire trip (in $\\text{m/s}$)?`,
        options,
        answer,
        explanation: `المسافة الكلية $d = ${v1}(${t1}) + ${v2}(${t2}) = ${v1 * t1 + v2 * t2}\\,\\text{km}$ والزمن الكلي $t = ${t1 + t2}\\,\\text{h}$:\n$$v_{\\text{avg}} = \\frac{${v1 * t1 + v2 * t2}}{${t1 + t2}} = ${((v1 * t1 + v2 * t2) / (t1 + t2)).toFixed(2)}\\,\\text{km/h} = \\frac{${((v1 * t1 + v2 * t2) / (t1 + t2)).toFixed(2)}}{3.6} \\approx ${vAvgMs.toFixed(1)}\\,\\text{m/s}$$`
      };
    }
  ],

  3: [
    () => {
      const ay = pick([10, 12, 14, 15, 18, 20]);
      const theta = pick([25, 30, 32, 35, 38, 40]);
      const ax = ay * Math.tan(deg2rad(theta));
      const { options, answer } = buildNumericOptions(ax, [-ax, ay / Math.tan(deg2rad(theta)), ay * Math.sin(deg2rad(theta)), ay * Math.cos(deg2rad(theta))], 'm', 1);
      const vx = 140 + Math.round(92 * Math.sin(deg2rad(theta)));
      const vy = 145 - Math.round(92 * Math.cos(deg2rad(theta)));
      return {
        chapter: 3,
        section: '3.4',
        text: `Vector $\\vec{A}$ lies in the first quadrant with y-component $A_y = +${ay}\\,\\text{m}$ and makes an angle of $${theta}^\\circ$ with the **positive y-axis** (see Figure). What is its x-component $A_x$?`,
        figure: svgFig(`
          <line x1="95" y1="145" x2="290" y2="145" stroke="currentColor" stroke-width="1.7" marker-end="url(#ga)"/>
          <line x1="140" y1="158" x2="140" y2="20" stroke="currentColor" stroke-width="1.7" marker-end="url(#ga)"/>
          <text x="295" y="149" font-size="13" font-style="italic" fill="currentColor">x</text>
          <text x="148" y="25" font-size="13" font-style="italic" fill="currentColor">y</text>
          <line x1="140" y1="145" x2="${vx}" y2="${vy}" stroke="#2563eb" stroke-width="2.8" marker-end="url(#gab)"/>
          <line x1="${vx}" y1="${vy}" x2="${vx}" y2="145" stroke="#2563eb" stroke-dasharray="4,3" stroke-width="1.3"/>
          <line x1="140" y1="${vy}" x2="${vx}" y2="${vy}" stroke="#2563eb" stroke-dasharray="4,3" stroke-width="1.3"/>
          <path d="M 140 100 A 45 45 0 0 1 ${140 + Math.round(45 * Math.sin(deg2rad(theta)))} ${145 - Math.round(45 * Math.cos(deg2rad(theta)))}" fill="none" stroke="#dc2626" stroke-width="1.8"/>
          <text x="${146 + Math.round(14 * Math.sin(deg2rad(theta)))}" y="94" font-size="12" font-weight="700" fill="#dc2626">${theta}°</text>
          <text x="${vx + 8}" y="${vy + 5}" font-size="14" font-weight="800" fill="#2563eb">A</text>
          <text x="64" y="${vy + 18}" font-size="12" font-weight="700" fill="currentColor">A_y = +${ay} m</text>
          <text x="${Math.round((140 + vx) / 2) - 16}" y="164" font-size="12" font-weight="700" fill="#dc2626">A_x = ?</text>
        `),
        options,
        answer,
        explanation: `بما أن الزاوية $${theta}^\\circ$ مقاسة من محور $y$ الموجب في الربع الأول:\n$$\\tan ${theta}^\\circ = \\frac{A_x}{A_y} \\implies A_x = ${ay}\\tan ${theta}^\\circ \\approx ${ax.toFixed(1)}\\,\\text{m}$$`
      };
    },
    () => {
      const ax = randInt(2, 7), ay = -randInt(2, 7);
      const bx = -randInt(1, 5), by = randInt(1, 5);
      const k = pick([2, 3]);
      const cx = ax - k * bx;
      const cy = ay - k * by;
      const mag = Math.hypot(cx, cy);
      const { options, answer } = buildNumericOptions(mag, [Math.hypot(ax + k * bx, ay + k * by), Math.abs(cx) + Math.abs(cy), Math.hypot(ax - bx, ay - by), mag * 0.72], '', 1);
      return {
        chapter: 3,
        section: '3.4',
        text: `Given two vectors $\\vec{A} = ${ax}\\hat{i} ${ay}\\hat{j}$ and $\\vec{B} = ${bx}\\hat{i} + ${by}\\hat{j}$, what is the magnitude of the vector $\\vec{C} = \\vec{A} - ${k}\\vec{B}$?`,
        options,
        answer,
        explanation: `نحسب مركّبات $\\vec{C} = \\vec{A} - ${k}\\vec{B}$:\n$$C_x = ${ax} - ${k}(${bx}) = ${cx}, \\quad C_y = ${ay} - ${k}(${by}) = ${cy}$$\nإذن المقدار:\n$$|\\vec{C}| = \\sqrt{(${cx})^2 + (${cy})^2} = \\sqrt{${cx * cx + cy * cy}} \\approx ${mag.toFixed(1)}$$`
      };
    },
    () => {
      const east = pick([5, 6, 8, 9, 10]);
      const north = pick([7, 11, 12, 14, 15]);
      const mag = Math.hypot(east, north);
      const ang = rad2deg(Math.atan2(north, east));
      const cText = `$${mag.toFixed(1)}\\,\\text{km},\\ ${ang.toFixed(1)}^\\circ$`;
      const wTexts = [
        `$${(east + north).toFixed(1)}\\,\\text{km},\\ ${ang.toFixed(1)}^\\circ$`,
        `$${mag.toFixed(1)}\\,\\text{km},\\ ${(90 - ang).toFixed(1)}^\\circ$`,
        `$${Math.abs(north - east).toFixed(1)}\\,\\text{km},\\ ${ang.toFixed(1)}^\\circ$`
      ];
      const { options, answer } = buildTextOptions(cText, wTexts);
      return {
        chapter: 3,
        section: '3.3',
        text: `A hiker walks $${east}\\,\\text{km}$ due east and then $${north}\\,\\text{km}$ due north (see Figure). What are the magnitude and direction (north of east) of the resultant displacement vector?`,
        figure: svgFig(`
          <line x1="85" y1="140" x2="245" y2="140" stroke="#2563eb" stroke-width="2.6" marker-end="url(#gab)"/>
          <line x1="245" y1="140" x2="245" y2="35" stroke="#059669" stroke-width="2.6" marker-end="url(#gag)"/>
          <line x1="85" y1="140" x2="242" y2="38" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5,3" marker-end="url(#gar)"/>
          <text x="142" y="158" font-size="12" font-weight="700" fill="#2563eb">${east} km (East)</text>
          <text x="255" y="92" font-size="12" font-weight="700" fill="#059669">${north} km (North)</text>
          <text x="132" y="78" font-size="13" font-weight="800" fill="#dc2626">R = ?</text>
          <text x="122" y="132" font-size="12" font-weight="700" fill="#dc2626">θ</text>
        `),
        options,
        answer,
        explanation: `مقدار الإزاحة المحصلة:\n$$R = \\sqrt{${east}^2 + ${north}^2} = \\sqrt{${east * east + north * north}} \\approx ${mag.toFixed(1)}\\,\\text{km}$$\nالزاوية شمال الشرق:\n$$\\theta = \\tan^{-1}\\left(\\frac{${north}}{${east}}\\right) \\approx ${ang.toFixed(1)}^\\circ$$`
      };
    }
  ],

  4: [
    () => {
      const R = pick([50, 65, 80, 90, 100, 120]);
      const theta = pick([30, 35, 45, 55, 60]);
      const v0 = Math.sqrt((R * g) / Math.sin(deg2rad(2 * theta)));
      const { options, answer } = buildNumericOptions(v0, [Math.sqrt(R * g), v0 * 0.72, v0 * 1.28, (R * g) / 20], 'm/s', 1);
      return {
        chapter: 4,
        section: '4.3',
        text: `A ball is kicked from level ground at an angle of $${theta}^\\circ$ above the horizontal and lands $${R}\\,\\text{m}$ away from the launch point (see Figure). What was its initial launch speed $v_0$?`,
        figure: svgFig(`
          <line x1="35" y1="140" x2="325" y2="140" stroke="currentColor" stroke-width="2"/>
          <path d="M 65 140 Q 180 18 295 140" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="6,4"/>
          <circle cx="65" cy="140" r="5" fill="#dc2626"/>
          <line x1="65" y1="140" x2="115" y2="85" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gar)"/>
          <text x="108" y="77" font-size="12" font-weight="800" fill="#dc2626">v₀ = ?</text>
          <path d="M 102 140 A 37 37 0 0 0 92 112" fill="none" stroke="#dc2626" stroke-width="1.6"/>
          <text x="108" y="131" font-size="12" font-weight="700" fill="#dc2626">${theta}°</text>
          <line x1="65" y1="158" x2="295" y2="158" stroke="currentColor" stroke-width="1.4" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="155" y="172" font-size="12" font-weight="700" fill="currentColor">R = ${R} m</text>
        `),
        options,
        answer,
        explanation: `من قانون المدى الأفقي للمقذوفات:\n$$R = \\frac{v_0^2 \\sin(2\\theta)}{g} \\implies v_0 = \\sqrt{\\frac{Rg}{\\sin(${2 * theta}^\\circ)}} = \\sqrt{\\frac{${R}\\times 9.8}{\\sin ${2 * theta}^\\circ}} \\approx ${v0.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const h = pick([20, 25, 35, 45, 60]);
      const vx = pick([15, 20, 25, 30, 35]);
      const vf = Math.sqrt(vx * vx + 2 * g * h);
      const { options, answer } = buildNumericOptions(vf, [Math.sqrt(2 * g * h), vx + Math.sqrt(2 * g * h), vx * 1.15, vf * 0.75], 'm/s', 1);
      return {
        chapter: 4,
        section: '4.3',
        text: `A stone is thrown horizontally with an initial speed of $${vx}\\,\\text{m/s}$ from the top of a building of height $${h}\\,\\text{m}$ (see Figure). What is the speed of the stone just before striking the ground?`,
        figure: svgFig(`
          <rect x="45" y="48" width="64" height="102" fill="#94a3b8" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/>
          <line x1="25" y1="150" x2="335" y2="150" stroke="currentColor" stroke-width="2"/>
          <line x1="109" y1="48" x2="165" y2="48" stroke="#2563eb" stroke-width="2.4" marker-end="url(#gab)"/>
          <text x="118" y="39" font-size="12" font-weight="700" fill="#2563eb">v₀ = ${vx} m/s</text>
          <path d="M 109 48 Q 225 48 272 150" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5,4"/>
          <circle cx="109" cy="48" r="4.5" fill="#dc2626"/>
          <line x1="272" y1="150" x2="290" y2="168" stroke="#dc2626" stroke-width="2.2" marker-end="url(#gar)"/>
          <text x="292" y="168" font-size="12" font-weight="800" fill="#dc2626">v = ?</text>
          <line x1="30" y1="48" x2="30" y2="150" stroke="currentColor" stroke-width="1.4" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="52" y="104" font-size="12" font-weight="700" fill="currentColor">${h} m</text>
        `),
        options,
        answer,
        explanation: `المركّبة الأفقية ثابتة $v_x = ${vx}\\,\\text{m/s}$، ومربع المركّبة الرأسية $v_y^2 = 2gh = 2(9.8)(${h}) = ${(2 * g * h).toFixed(1)}$:\n$$v = \\sqrt{v_x^2 + v_y^2} = \\sqrt{${vx}^2 + ${(2 * g * h).toFixed(1)}} \\approx ${vf.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const aTot = pick([10, 12, 15, 18, 20]);
      const r = pick([2.0, 2.5, 3.0, 4.0]);
      const theta = pick([25, 30, 35, 40]);
      const ac = aTot * Math.cos(deg2rad(theta));
      const v = Math.sqrt(ac * r);
      const { options, answer } = buildNumericOptions(v, [Math.sqrt(aTot * Math.sin(deg2rad(theta)) * r), Math.sqrt(aTot * r), v * 0.65, v * 1.35], 'm/s', 1);
      return {
        chapter: 4,
        section: '4.5',
        text: `The figure represents the total acceleration ($a = ${aTot}\\,\\text{m/s}^2$) of a particle moving clockwise in a circle of radius $${r}\\,\\text{m}$ at a certain instant. What is the speed of the particle at this instant?`,
        figure: svgFig(`
          <circle cx="155" cy="90" r="60" fill="none" stroke="currentColor" stroke-dasharray="5,4" stroke-width="1.8"/>
          <circle cx="155" cy="90" r="3" fill="currentColor"/>
          <circle cx="187" cy="39" r="4.5" fill="#2563eb"/>
          <line x1="155" y1="90" x2="187" y2="39" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3,3"/>
          <text x="108" y="75" font-size="12" font-weight="700" fill="currentColor">r = ${r} m</text>
          <line x1="187" y1="39" x2="240" y2="71" stroke="#2563eb" stroke-width="2.2" marker-end="url(#gab)"/>
          <text x="245" y="76" font-size="13" font-weight="800" fill="#2563eb">v = ?</text>
          <line x1="187" y1="39" x2="187" y2="104" stroke="#dc2626" stroke-width="2.4" marker-end="url(#gar)"/>
          <text x="195" y="102" font-size="12" font-weight="800" fill="#dc2626">a = ${aTot} m/s²</text>
          <text x="163" y="82" font-size="11" font-weight="700" fill="#dc2626">${theta}°</text>
        `),
        options,
        answer,
        explanation: `المركّبة المركزية (القطرية) للتسارع هي:\n$$a_c = a\\cos ${theta}^\\circ = ${aTot}\\cos ${theta}^\\circ = ${ac.toFixed(2)}\\,\\text{m/s}^2$$\nومن علاقة $a_c = \\frac{v^2}{r}$:\n$$v = \\sqrt{a_c r} = \\sqrt{${ac.toFixed(2)}\\times ${r}} \\approx ${v.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const rev = pick([3, 4, 5, 6]);
      const t = pick([4, 5, 6, 8, 10]);
      const r = pick([1.5, 2.0, 2.5, 3.0]);
      const T = t / rev;
      const ac = (4 * Math.PI * Math.PI * r) / (T * T);
      const { options, answer } = buildNumericOptions(ac, [ac / 2, ac * 1.5, (2 * Math.PI * r) / T, ac / (2 * Math.PI)], 'm/s^2', 1);
      return {
        chapter: 4,
        section: '4.4',
        text: `A particle moves at constant speed in a horizontal circle of radius $${r}\\,\\text{m}$ and completes $${rev}$ full revolutions every $${t}\\,\\text{seconds}$. What is the magnitude of its centripetal acceleration?`,
        options,
        answer,
        explanation: `الزمن الدوري للدورة الواحدة $T = \\frac{${t}}{${rev}} = ${T.toFixed(3)}\\,\\text{s}$:\n$$a_c = \\frac{4\\pi^2 r}{T^2} = \\frac{4\\pi^2 (${r})}{(${T.toFixed(3)})^2} \\approx ${ac.toFixed(1)}\\,\\text{m/s}^2$$`
      };
    }
  ],

  5: [
    () => {
      const T2 = pick([20, 25, 30, 35, 40, 45]);
      const alpha = pick([30, 35, 40, 45, 50]);
      const M = (T2 * Math.tan(deg2rad(alpha))) / g;
      const { options, answer } = buildNumericOptions(M, [(T2 / Math.tan(deg2rad(alpha))) / g, T2 * Math.tan(deg2rad(alpha)), (T2 * Math.sin(deg2rad(alpha))) / g, M * 1.45], 'kg', 2);
      return {
        chapter: 5,
        section: '5.7',
        text: `Calculate the suspended mass $M$ shown in the figure, given that the tension in the horizontal rope is $${T2}\\,\\text{N}$ and the inclined rope makes an angle of $${alpha}^\\circ$ with the ceiling:`,
        figure: svgFig(`
          <line x1="75" y1="24" x2="270" y2="24" stroke="currentColor" stroke-width="2.5"/>
          <rect x="75" y="16" width="195" height="8" fill="url(#ghatch)"/>
          <line x1="270" y1="24" x2="270" y2="155" stroke="currentColor" stroke-width="2.5"/>
          <line x1="105" y1="24" x2="178" y2="85" stroke="#2563eb" stroke-width="2.4"/>
          <line x1="178" y1="85" x2="270" y2="85" stroke="#dc2626" stroke-width="2.4"/>
          <line x1="178" y1="85" x2="178" y2="122" stroke="currentColor" stroke-width="2"/>
          <rect x="155" y="122" width="46" height="32" rx="4" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="2"/>
          <text x="171" y="143" font-size="13" font-weight="800" fill="currentColor">M</text>
          <text x="132" y="42" font-size="12" font-weight="800" fill="#2563eb">${alpha}°</text>
          <text x="200" y="76" font-size="12" font-weight="800" fill="#dc2626">${T2} N</text>
        `),
        options,
        answer,
        explanation: `من شروط الاتزان عند العقدة: $T_1\\cos ${alpha}^\\circ = ${T2}\\,\\text{N}$ و $T_1\\sin ${alpha}^\\circ = Mg$. بقسمة المعادلتين:\n$$M = \\frac{${T2}\\tan ${alpha}^\\circ}{9.8} \\approx ${M.toFixed(2)}\\,\\text{kg}$$`
      };
    },
    () => {
      const m1 = pick([4, 6, 8, 10]);
      const m2 = pick([6, 9, 12, 15]);
      const F = pick([40, 50, 60, 75, 90, 100]);
      const a = F / (m1 + m2);
      const { options, answer } = buildNumericOptions(a, [F / m1, F / m2, a * 1.6, a * 0.55], 'm/s^2', 2);
      return {
        chapter: 5,
        section: '5.7',
        text: `Two boxes $m_1 = ${m1}\\,\\text{kg}$ and $m_2 = ${m2}\\,\\text{kg}$ are connected by a light cord on a frictionless horizontal table (see Figure). A horizontal force $F = ${F}\\,\\text{N}$ pulls the front box. What is the acceleration of the system?`,
        figure: svgFig(`
          <line x1="25" y1="125" x2="335" y2="125" stroke="currentColor" stroke-width="2"/>
          <rect x="25" y="125" width="310" height="10" fill="url(#ghatch)"/>
          <rect x="55" y="72" width="68" height="53" rx="4" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="2"/>
          <text x="72" y="103" font-size="13" font-weight="800" fill="currentColor">${m1} kg</text>
          <line x1="123" y1="98" x2="180" y2="98" stroke="currentColor" stroke-width="2.2"/>
          <rect x="180" y="72" width="68" height="53" rx="4" fill="#3b82f6" fill-opacity="0.32" stroke="#2563eb" stroke-width="2"/>
          <text x="197" y="103" font-size="13" font-weight="800" fill="currentColor">${m2} kg</text>
          <line x1="248" y1="98" x2="318" y2="98" stroke="#dc2626" stroke-width="2.8" marker-end="url(#gar)"/>
          <text x="258" y="86" font-size="12" font-weight="800" fill="#dc2626">F = ${F} N</text>
        `),
        options,
        answer,
        explanation: `نطبق قانون نيوتن الثاني على النظام ككل:\n$$a = \\frac{F}{m_1 + m_2} = \\frac{${F}}{${m1} + ${m2}} = ${a.toFixed(2)}\\,\\text{m/s}^2$$`
      };
    },
    () => {
      const m = pick([4, 5, 6, 8, 10]);
      const theta = pick([25, 30, 35, 37]);
      const a = pick([1.5, 2.0, 2.5]);
      const fk = m * (g * Math.sin(deg2rad(theta)) - a);
      const { options, answer } = buildNumericOptions(fk, [m * g * Math.sin(deg2rad(theta)), m * (g * Math.sin(deg2rad(theta)) + a), m * g * Math.cos(deg2rad(theta)) * 0.25, fk * 0.6], 'N', 1);
      return {
        chapter: 5,
        section: '5.8',
        text: `A $${m}\\,\\text{kg}$ block slides down a rough inclined plane making an angle of $${theta}^\\circ$ with the horizontal (see Figure). If its downward acceleration is $${a}\\,\\text{m/s}^2$, what is the magnitude of the kinetic friction force acting on the block?`,
        figure: svgFig(`
          <polygon points="60,145 280,145 60,45" fill="#94a3b8" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/>
          <g transform="translate(152,87) rotate(24.5)">
            <rect x="-24" y="-30" width="48" height="30" rx="3" fill="#3b82f6" fill-opacity="0.28" stroke="#2563eb" stroke-width="2"/>
            <text x="-15" y="-11" font-size="11" font-weight="800" fill="currentColor">${m} kg</text>
            <line x1="28" y1="-15" x2="66" y2="-15" stroke="#dc2626" stroke-width="2.2" marker-end="url(#gar)"/>
            <text x="26" y="-24" font-size="11" font-weight="700" fill="#dc2626">a = ${a} m/s²</text>
          </g>
          <text x="218" y="138" font-size="12" font-weight="800" fill="#dc2626">${theta}°</text>
        `),
        options,
        answer,
        explanation: `نطبق قانون نيوتن الثاني على طول المستوى المائل:\n$$mg\\sin ${theta}^\\circ - f_k = ma$$\n$$f_k = ${m}(9.8\\sin ${theta}^\\circ - ${a}) \\approx ${fk.toFixed(1)}\\,\\text{N}$$`
      };
    },
    () => {
      const m = pick([3, 4, 5]);
      const F = pick([20, 25, 30]);
      const theta = pick([25, 30, 35]);
      const mu = pick([0.2, 0.25, 0.3]);
      const N = m * g + F * Math.sin(deg2rad(theta));
      const a = (F * Math.cos(deg2rad(theta)) - mu * N) / m;
      if (a <= 0.2) return TEMPLATES[5][1]();
      const { options, answer } = buildNumericOptions(a, [(F * Math.cos(deg2rad(theta)) - mu * m * g) / m, (F * Math.cos(deg2rad(theta))) / m, a * 1.55, a * 0.5], 'm/s^2', 2);
      return {
        chapter: 5,
        section: '5.8',
        text: `A $${m}\\,\\text{kg}$ block is pushed across a rough horizontal floor ($\\mu_k = ${mu}$) by a constant force $F = ${F}\\,\\text{N}$ directed at $${theta}^\\circ$ **below** the horizontal (see Figure). What is the acceleration of the block?`,
        figure: svgFig(`
          <line x1="35" y1="130" x2="325" y2="130" stroke="currentColor" stroke-width="2"/>
          <rect x="35" y="130" width="290" height="10" fill="url(#ghatch)"/>
          <rect x="165" y="70" width="76" height="60" rx="4" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="2"/>
          <text x="187" y="105" font-size="13" font-weight="800" fill="currentColor">${m} kg</text>
          <line x1="85" y1="95" x2="165" y2="95" stroke="currentColor" stroke-dasharray="4,3" stroke-width="1.3"/>
          <line x1="92" y1="52" x2="162" y2="93" stroke="#dc2626" stroke-width="2.6" marker-end="url(#gar)"/>
          <text x="95" y="45" font-size="12" font-weight="800" fill="#dc2626">F = ${F} N</text>
          <text x="115" y="88" font-size="12" font-weight="700" fill="#dc2626">${theta}°</text>
          <text x="255" y="122" font-size="12" font-weight="700" fill="currentColor">μₖ = ${mu}</text>
        `),
        options,
        answer,
        explanation: `القوة العمودية تزداد بسبب المركّبة الرأسية للأسفل:\n$$N = mg + F\\sin ${theta}^\\circ = ${(m * g).toFixed(1)} + ${(F * Math.sin(deg2rad(theta))).toFixed(2)} = ${N.toFixed(2)}\\,\\text{N}$$\nإذن الاحتكاك $f_k = ${mu}(${N.toFixed(2)}) = ${(mu * N).toFixed(2)}\\,\\text{N}$ والتسارع:\n$$a = \\frac{F\\cos ${theta}^\\circ - f_k}{m} \\approx ${a.toFixed(2)}\\,\\text{m/s}^2$$`
      };
    }
  ],

  6: [
    () => {
      const m = pick([0.2, 0.3, 0.4, 0.5]);
      const theta = pick([25, 30, 35, 40]);
      const Fc = m * g * Math.tan(deg2rad(theta));
      const { options, answer } = buildNumericOptions(Fc, [m * g * Math.sin(deg2rad(theta)), m * g * Math.cos(deg2rad(theta)), m * g / Math.tan(deg2rad(theta)), Fc * 2], 'N', 2);
      return {
        chapter: 6,
        section: '6.1',
        text: `A conical pendulum consists of a $${m}\\,\\text{kg}$ bob revolving at constant speed in a horizontal circle while the string makes an angle of $${theta}^\\circ$ with the vertical (see Figure). What is the magnitude of the centripetal force acting on the bob?`,
        figure: svgFig(`
          <line x1="115" y1="20" x2="245" y2="20" stroke="currentColor" stroke-width="2.5"/>
          <rect x="115" y="12" width="130" height="8" fill="url(#ghatch)"/>
          <line x1="180" y1="20" x2="180" y2="145" stroke="currentColor" stroke-dasharray="4,4" stroke-width="1.3"/>
          <ellipse cx="180" cy="122" rx="62" ry="17" fill="none" stroke="currentColor" stroke-dasharray="4,3" stroke-width="1.5"/>
          <line x1="180" y1="20" x2="118" y2="122" stroke="#2563eb" stroke-width="2.3"/>
          <path d="M 180 58 A 38 38 0 0 1 160 53" fill="none" stroke="#dc2626" stroke-width="1.7"/>
          <text x="150" y="72" font-size="12" font-weight="800" fill="#dc2626">${theta}°</text>
          <circle cx="118" cy="122" r="9" fill="#3b82f6" stroke="currentColor" stroke-width="1.6"/>
          <text x="52" y="126" font-size="12" font-weight="700" fill="currentColor">${m} kg</text>
          <line x1="118" y1="131" x2="118" y2="162" stroke="#dc2626" stroke-width="2" marker-end="url(#gar)"/>
          <text x="125" y="162" font-size="12" font-weight="700" fill="#dc2626">mg</text>
        `),
        options,
        answer,
        explanation: `في البندول المخروطي: $T\\cos\\theta = mg$ و $F_c = T\\sin\\theta$. بقسمتهما:\n$$F_c = mg\\tan\\theta = (${m})(9.8)\\tan ${theta}^\\circ \\approx ${Fc.toFixed(2)}\\,\\text{N}$$`
      };
    },
    () => {
      const r = pick([80, 100, 120, 150, 200]);
      const theta = pick([10, 12, 15, 18, 20]);
      const v = Math.sqrt(r * g * Math.tan(deg2rad(theta)));
      const { options, answer } = buildNumericOptions(v, [Math.sqrt(r * g * Math.sin(deg2rad(theta))), Math.sqrt(r * g / Math.tan(deg2rad(theta))), v * 1.4, v * 0.68], 'm/s', 1);
      return {
        chapter: 6,
        section: '6.1',
        text: `A highway curve of radius $${r}\\,\\text{m}$ is banked at an angle of $${theta}^\\circ$ (see Figure) so that a car can round the curve safely with zero friction. What is the design speed for this curve?`,
        figure: svgFig(`
          <line x1="45" y1="138" x2="315" y2="138" stroke="currentColor" stroke-dasharray="4,3" stroke-width="1.5"/>
          <line x1="45" y1="138" x2="310" y2="66" stroke="currentColor" stroke-width="2.4"/>
          <g transform="translate(185,100) rotate(-15)">
            <rect x="-28" y="-24" width="56" height="24" rx="5" fill="#3b82f6" fill-opacity="0.28" stroke="#2563eb" stroke-width="2"/>
            <line x1="0" y1="-24" x2="0" y2="-66" stroke="#2563eb" stroke-width="2.2" marker-end="url(#gab)"/>
            <text x="8" y="-56" font-size="12" font-weight="800" fill="#2563eb">N</text>
          </g>
          <line x1="185" y1="100" x2="185" y2="156" stroke="#dc2626" stroke-width="2.2" marker-end="url(#gar)"/>
          <text x="193" y="155" font-size="12" font-weight="700" fill="#dc2626">mg</text>
          <text x="108" y="131" font-size="12" font-weight="800" fill="#dc2626">θ = ${theta}°</text>
          <text x="235" y="130" font-size="12" font-weight="700" fill="currentColor">r = ${r} m</text>
        `),
        options,
        answer,
        explanation: `للمنعطف المائل الأملس:\n$$v = \\sqrt{rg\\tan\\theta} = \\sqrt{${r}\\times 9.8\\times \\tan ${theta}^\\circ} \\approx ${v.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const r = pick([35, 40, 50, 60, 80]);
      const mu = pick([0.25, 0.3, 0.35, 0.4, 0.5]);
      const vmax = Math.sqrt(mu * g * r);
      const { options, answer } = buildNumericOptions(vmax, [mu * g * r, Math.sqrt((g * r) / mu), vmax * 1.35, vmax * 0.72], 'm/s', 1);
      return {
        chapter: 6,
        section: '6.1',
        text: `A car takes a flat, unbanked circular turn of radius $${r}\\,\\text{m}$. If the coefficient of static friction between the tires and the road is $${mu}$, what is the maximum speed the car can have without skidding?`,
        options,
        answer,
        explanation: `توفر قوة الاحتكاك السكوني القصوى القوة المركزية:\n$$\\mu_s mg = \\frac{mv^2}{r} \\implies v_{\\max} = \\sqrt{\\mu_s g r} = \\sqrt{${mu}\\times 9.8\\times ${r}} \\approx ${vmax.toFixed(1)}\\,\\text{m/s}$$`
      };
    }
  ],

  7: [
    () => {
      // Dynamic F-x graph work problem (classic Abu Al-Reesh CH7!)
      const fPeak = pick([4, 6, 8, 10]);
      const fNeg = pick([2, 3, 4]);
      const x1 = pick([4, 6]);
      const x2 = x1 + 2;
      const W = 0.5 * x1 * fPeak - 0.5 * (x2 - x1) * fNeg;
      const { options, answer } = buildNumericOptions(W, [0.5 * x1 * fPeak + 0.5 * (x2 - x1) * fNeg, 0.5 * x1 * fPeak, W * 2, W + 5], 'J', 1);
      return {
        chapter: 7,
        section: '7.4',
        text: `The force $F_x$ acting on a particle varies with position $x$ as shown in the graph. Find the net work done by this force as the particle moves from $x = 0$ to $x = ${x2}\\,\\text{m}$:`,
        figure: svgFig(`
          <line x1="50" y1="115" x2="315" y2="115" stroke="currentColor" stroke-width="1.8" marker-end="url(#ga)"/>
          <line x1="60" y1="162" x2="60" y2="16" stroke="currentColor" stroke-width="1.8" marker-end="url(#ga)"/>
          <text x="292" y="106" font-size="11" font-weight="700" fill="currentColor">x (m)</text>
          <text x="68" y="24" font-size="11" font-weight="700" fill="currentColor">Fₓ (N)</text>
          <polygon points="60,115 140,38 220,115" fill="#2563eb" fill-opacity="0.18"/>
          <polygon points="220,115 275,152 275,115" fill="#dc2626" fill-opacity="0.18"/>
          <polyline points="60,115 140,38 220,115 275,152" fill="none" stroke="#2563eb" stroke-width="2.6"/>
          <line x1="60" y1="38" x2="140" y2="38" stroke="currentColor" stroke-dasharray="3,3" stroke-width="1"/>
          <line x1="60" y1="152" x2="275" y2="152" stroke="currentColor" stroke-dasharray="3,3" stroke-width="1"/>
          <text x="34" y="42" font-size="11" font-weight="700" fill="#2563eb">+${fPeak}</text>
          <text x="34" y="156" font-size="11" font-weight="700" fill="#dc2626">-${fNeg}</text>
          <text x="135" y="130" font-size="11" font-weight="700" fill="currentColor">${x1 / 2}</text>
          <text x="216" y="130" font-size="11" font-weight="700" fill="currentColor">${x1}</text>
          <text x="270" y="130" font-size="11" font-weight="700" fill="currentColor">${x2}</text>
        `),
        options,
        answer,
        explanation: `الشغل يساوي المساحة الجبرية تحت منحنى $(F_x - x)$:\n- المثلث الموجب: $A_1 = \\frac{1}{2}(${x1})(${fPeak}) = +${(0.5 * x1 * fPeak).toFixed(1)}\\,\\text{J}$\n- المثلث السالب: $A_2 = -\\frac{1}{2}(${x2 - x1})(${fNeg}) = -${(0.5 * (x2 - x1) * fNeg).toFixed(1)}\\,\\text{J}$\nإذن الشغل الكلي:\n$$W = ${(0.5 * x1 * fPeak).toFixed(1)} - ${(0.5 * (x2 - x1) * fNeg).toFixed(1)} = ${W.toFixed(1)}\\,\\text{J}$$`
      };
    },
    () => {
      const fx = randInt(2, 9), fy = -randInt(2, 8);
      const dx = randInt(2, 6), dy = randInt(1, 5);
      const W = fx * dx + fy * dy;
      const { options, answer } = buildNumericOptions(W, [fx * dx - fy * dy, Math.hypot(fx, fy) * Math.hypot(dx, dy), fx * dy + fy * dx, W + 12], 'J', 0);
      return {
        chapter: 7,
        section: '7.3',
        text: `A constant force $\\vec{F} = (${fx}\\hat{i} ${fy}\\hat{j})\\,\\text{N}$ acts on a particle as it undergoes a displacement $\\Delta\\vec{r} = (${dx}\\hat{i} + ${dy}\\hat{j})\\,\\text{m}$. How much work is done by this force?`,
        options,
        answer,
        explanation: `الشغل هو الضرب النقطي للقوة في الإزاحة:\n$$W = \\vec{F}\\cdot\\Delta\\vec{r} = (${fx})(${dx}) + (${fy})(${dy}) = ${fx * dx} + (${fy * dy}) = ${W}\\,\\text{J}$$`
      };
    },
    () => {
      const m = pick([4, 5, 6]);
      const F = pick([20, 25, 30]);
      const theta = pick([20, 25, 30]);
      const d = pick([10, 12, 15]);
      const vi = pick([2, 3, 4]);
      const vf = vi + pick([3, 4]);
      const WF = F * d * Math.cos(deg2rad(theta));
      const dK = 0.5 * m * (vf * vf - vi * vi);
      const magWf = Math.abs(WF - dK);
      if (WF <= dK + 5) return TEMPLATES[7][0]();
      const { options, answer } = buildNumericOptions(magWf, [WF, dK, WF + dK, magWf * 0.72], 'J', 1);
      return {
        chapter: 7,
        section: '7.6-7.7',
        text: `A $${m}\\,\\text{kg}$ block is pulled across a rough horizontal surface for $${d}\\,\\text{m}$ by a constant force of $${F}\\,\\text{N}$ at $${theta}^\\circ$ above the horizontal (see Figure). If the speed increases from $${vi}\\,\\text{m/s}$ to $${vf}\\,\\text{m/s}$, what is the magnitude of the work done by friction?`,
        figure: svgFig(`
          <line x1="35" y1="130" x2="325" y2="130" stroke="currentColor" stroke-width="2"/>
          <rect x="35" y="130" width="290" height="10" fill="url(#ghatch)"/>
          <rect x="105" y="72" width="76" height="58" rx="4" fill="#3b82f6" fill-opacity="0.22" stroke="#2563eb" stroke-width="2"/>
          <text x="128" y="106" font-size="13" font-weight="800" fill="currentColor">${m} kg</text>
          <line x1="181" y1="92" x2="275" y2="92" stroke="currentColor" stroke-dasharray="4,3" stroke-width="1.3"/>
          <line x1="181" y1="92" x2="262" y2="52" stroke="#dc2626" stroke-width="2.6" marker-end="url(#gar)"/>
          <text x="230" y="45" font-size="12" font-weight="800" fill="#dc2626">F = ${F} N</text>
          <text x="232" y="84" font-size="12" font-weight="700" fill="#dc2626">${theta}°</text>
          <text x="125" y="158" font-size="12" font-weight="700" fill="currentColor">d = ${d} m</text>
        `),
        options,
        answer,
        explanation: `من مبرهنة الشغل والطاقة $W_F + W_f = \\Delta K$:\n$$W_F = (${F})(${d})\\cos ${theta}^\\circ = ${WF.toFixed(1)}\\,\\text{J}, \\quad \\Delta K = \\frac{1}{2}(${m})(${vf}^2 - ${vi}^2) = ${dK.toFixed(1)}\\,\\text{J}$$\n$$|W_f| = W_F - \\Delta K = ${WF.toFixed(1)} - ${dK.toFixed(1)} \\approx ${magWf.toFixed(1)}\\,\\text{J}$$`
      };
    },
    () => {
      const m = pick([1200, 1500, 1800, 2000]);
      const f = pick([2000, 3000, 4000]);
      const a = pick([1.0, 1.5, 2.0]);
      const v = pick([2.0, 2.5, 3.0]);
      const P_kW = ((m * (g + a) + f) * v) / 1000;
      const { options, answer } = buildNumericOptions(P_kW, [(m * g * v) / 1000, ((m * (g - a) + f) * v) / 1000, ((m * (g + a)) * v) / 1000, P_kW * 1.25], 'kW', 1);
      return {
        chapter: 7,
        section: '7.8',
        text: `An elevator of total mass $${m}\\,\\text{kg}$ is lifted upward with a constant acceleration of $${a}\\,\\text{m/s}^2$ against a constant frictional force of $${f}\\,\\text{N}$. What power must the motor deliver at the instant its upward speed is $${v}\\,\\text{m/s}$?`,
        options,
        answer,
        explanation: `شد الكابل للأعلى:\n$$T = m(g + a) + f = ${m}(9.8 + ${a}) + ${f} = ${(m * (g + a) + f).toFixed(0)}\\,\\text{N}$$\nالقدرة اللحظية:\n$$P = Tv = ${(m * (g + a) + f).toFixed(0)}\\times ${v} = ${P_kW.toFixed(1)}\\,\\text{kW}$$`
      };
    }
  ],

  8: [
    () => {
      const m = pick([0.2, 0.25, 0.4, 0.5]);
      const k = pick([2000, 3000, 4000, 5000]);
      const x = pick([0.08, 0.1, 0.12, 0.15]);
      const h = (0.5 * k * x * x) / (m * g);
      const { options, answer } = buildNumericOptions(h, [h * 2, h / 2, (k * x) / (m * g), h * 1.35], 'm', 1);
      return {
        chapter: 8,
        section: '8.2',
        text: `A $${m}\\,\\text{kg}$ block rests on top of a vertical light spring ($k = ${k}\\,\\text{N/m}$) compressed by $${x}\\,\\text{m}$ (see Figure). After release from rest, what maximum height $h$ above the release point does the block reach?`,
        figure: svgFig(`
          <line x1="65" y1="152" x2="295" y2="152" stroke="currentColor" stroke-width="2.2"/>
          <path d="${springVertSvg(130, 108, 152, 9, 5)}" fill="none" stroke="currentColor" stroke-width="2"/>
          <rect x="110" y="84" width="40" height="24" rx="3" fill="#3b82f6" fill-opacity="0.28" stroke="#2563eb" stroke-width="2"/>
          <text x="52" y="100" font-size="11" font-weight="700" fill="currentColor">${m} kg</text>
          <text x="64" y="135" font-size="11" font-weight="700" fill="currentColor">x=${x}m</text>
          <path d="${springVertSvg(225, 86, 152, 9, 6)}" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <rect x="205" y="24" width="40" height="24" rx="3" fill="#dc2626" fill-opacity="0.22" stroke="#dc2626" stroke-dasharray="4,3" stroke-width="2"/>
          <line x1="262" y1="36" x2="262" y2="96" stroke="#dc2626" stroke-width="1.6" marker-start="url(#gar)" marker-end="url(#gar)"/>
          <text x="270" y="70" font-size="13" font-weight="800" fill="#dc2626">h = ?</text>
        `),
        options,
        answer,
        explanation: `من حفظ الطاقة الميكانيكية تتحول طاقة النابض إلى طاقة وضع جاذبية:\n$$\\frac{1}{2}kx^2 = mgh \\implies h = \\frac{${k}(${x})^2}{2(${m})(9.8)} \\approx ${h.toFixed(1)}\\,\\text{m}$$`
      };
    },
    () => {
      const vA = pick([10, 15, 20, 25]);
      const yA = pick([150, 180, 200, 220]);
      const drop = pick([30, 40, 50, 60]);
      const yC = yA - drop;
      const vC = Math.sqrt(vA * vA + 2 * g * drop);
      const { options, answer } = buildNumericOptions(vC, [Math.sqrt(2 * g * drop), vA + drop / 2, Math.sqrt(Math.max(1, vA * vA + g * drop)), vC * 1.3], 'm/s', 1);
      return {
        chapter: 8,
        section: '8.2',
        text: `An object moves with speed $${vA}\\,\\text{m/s}$ at point A (height $${yA}\\,\\text{m}$) on the frictionless track shown in the Figure. What is its speed when it reaches point C at height $${yC}\\,\\text{m}$?`,
        figure: svgFig(`
          <line x1="35" y1="145" x2="325" y2="145" stroke="currentColor" stroke-dasharray="5,4" stroke-width="1.4"/>
          <path d="M 50 52 Q 85 26 120 88 T 185 145 T 262 64 Q 285 56 308 102" fill="none" stroke="#2563eb" stroke-width="2.6"/>
          <circle cx="84" cy="40" r="5" fill="#dc2626"/><text x="78" y="28" font-size="12" font-weight="800" fill="#dc2626">A (${vA} m/s)</text>
          <circle cx="185" cy="145" r="4" fill="currentColor"/><text x="181" y="137" font-size="12" font-weight="700" fill="currentColor">B</text>
          <circle cx="272" cy="62" r="5" fill="#dc2626"/><text x="260" y="50" font-size="12" font-weight="800" fill="#dc2626">C (v=?)</text>
          <line x1="84" y1="45" x2="84" y2="143" stroke="currentColor" stroke-width="1.3" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="36" y="100" font-size="11" font-weight="700" fill="currentColor">${yA} m</text>
          <line x1="272" y1="67" x2="272" y2="143" stroke="currentColor" stroke-width="1.3" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="279" y="112" font-size="11" font-weight="700" fill="currentColor">${yC} m</text>
        `),
        options,
        answer,
        explanation: `فرق الارتفاع $\\Delta y = ${yA} - ${yC} = ${drop}\\,\\text{m}$. من حفظ الطاقة الميكانيكية:\n$$v_C = \\sqrt{v_A^2 + 2g\\Delta y} = \\sqrt{${vA}^2 + 2(9.8)(${drop})} \\approx ${vC.toFixed(1)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const m = pick([6, 8, 10]);
      const h = pick([3.0, 4.0, 5.0]);
      const d = pick([5.0, 6.0, 8.0]);
      const k = pick([1600, 2000, 2400]);
      const x = pick([0.25, 0.3, 0.35]);
      const mu = (m * g * h - 0.5 * k * x * x) / (m * g * d);
      if (mu <= 0.08 || mu >= 0.95) return TEMPLATES[8][0]();
      const { options, answer } = buildNumericOptions(mu, [h / d, (m * g * h + 0.5 * k * x * x) / (m * g * d), mu * 1.6, mu * 0.5], '', 2);
      return {
        chapter: 8,
        section: '8.4',
        text: `A $${m}\\,\\text{kg}$ block is released from rest at point A (height $${h}\\,\\text{m}$) on a frictionless curved ramp, slides across a rough section BC of length $${d}\\,\\text{m}$, and compresses a spring ($k = ${k}\\,\\text{N/m}$) by $${x}\\,\\text{m}$ before stopping momentarily (see Figure). Find $\\mu_k$ between B and C:`,
        figure: svgFig(`
          <path d="M 60 36 Q 64 132 125 132 L 315 132 L 315 92" fill="none" stroke="currentColor" stroke-width="2.2"/>
          <rect x="61" y="34" width="24" height="18" rx="2" fill="#3b82f6" fill-opacity="0.3" stroke="#2563eb" stroke-width="1.8"/>
          <line x1="45" y1="36" x2="45" y2="132" stroke="currentColor" stroke-width="1.3" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="10" y="88" font-size="11" font-weight="700" fill="currentColor">${h} m</text>
          <line x1="132" y1="132" x2="232" y2="132" stroke="#dc2626" stroke-width="4.5" stroke-dasharray="4,2"/>
          <text x="128" y="152" font-size="12" font-weight="800" fill="#dc2626">B</text>
          <text x="228" y="152" font-size="12" font-weight="800" fill="#dc2626">C</text>
          <text x="150" y="120" font-size="11" font-weight="700" fill="#dc2626">d = ${d} m (μₖ=?)</text>
          <path d="${springSvg(248, 118, 315, 7, 6)}" fill="none" stroke="currentColor" stroke-width="1.9"/>
          <text x="255" y="96" font-size="10" font-weight="700" fill="currentColor">k=${k}</text>
        `),
        options,
        answer,
        explanation: `طاقة الوضع الابتدائية تذهب لضغط النابض وشغل الاحتكاك:\n$$mgh = \\frac{1}{2}kx^2 + \\mu_k mgd$$\n$$\\mu_k = \\frac{${m}(9.8)(${h}) - 0.5(${k})(${x})^2}{${m}(9.8)(${d})} \\approx ${mu.toFixed(2)}$$`
      };
    },
    () => {
      const a = randInt(3, 9);
      const b = randInt(2, 6);
      const x0 = pick([1, 2, 3]);
      const Fx = -(2 * a * x0 - b);
      const { options, answer } = buildNumericOptions(Fx, [-Fx, -(a * x0 * x0 - b * x0), -(2 * a * x0 + b), Fx - 6], 'N', 0);
      return {
        chapter: 8,
        section: '8.5',
        text: `The potential energy of a particle moving along the x-axis is given by $U(x) = ${a}x^2 - ${b}x\\,\\text{(J)}$. What is the conservative force $F_x$ acting on the particle at $x = ${x0}\\,\\text{m}$?`,
        options,
        answer,
        explanation: `القوة المحافظة تساوي سالب مشتقة طاقة الوضع:\n$$F_x = -\\frac{dU}{dx} = -(${2 * a}x - ${b})$$\nعند $x = ${x0}\\,\\text{m}$:\n$$F_x = -(${2 * a * x0} - ${b}) = ${Fx}\\,\\text{N}$$`
      };
    }
  ],

  9: [
    () => {
      const m = pick([2, 3, 4]);
      const v = pick([8, 10, 12, 15]);
      const theta = pick([30, 45, 60]);
      const dt = pick([0.2, 0.25, 0.3, 0.4]);
      const Favg = (2 * m * v * Math.sin(deg2rad(theta))) / dt;
      const { options, answer } = buildNumericOptions(Favg, [Favg / 2, (2 * m * v * Math.cos(deg2rad(theta))) / dt, (2 * m * v) / dt, Favg * 1.3], 'N', 1);
      return {
        chapter: 9,
        section: '9.2',
        text: `A $${m}\\,\\text{kg}$ steel ball strikes a vertical wall at $${v}\\,\\text{m/s}$ making an angle of $${theta}^\\circ$ with the **wall surface**, and rebounds symmetrically at the same speed and angle (see Figure). If contact lasts $${dt}\\,\\text{s}$, what is the magnitude of the average force exerted by the wall on the ball?`,
        figure: svgFig(`
          <rect x="245" y="18" width="16" height="140" fill="url(#ghatch)" stroke="currentColor" stroke-width="2"/>
          <line x1="95" y1="88" x2="265" y2="88" stroke="currentColor" stroke-dasharray="4,3" stroke-width="1.3"/>
          <line x1="145" y1="30" x2="243" y2="88" stroke="#2563eb" stroke-width="2.4" marker-end="url(#gab)"/>
          <line x1="243" y1="88" x2="145" y2="146" stroke="#dc2626" stroke-width="2.4" marker-end="url(#gar)"/>
          <circle cx="168" cy="44" r="7" fill="#3b82f6" fill-opacity="0.35" stroke="#2563eb" stroke-width="1.6"/>
          <circle cx="168" cy="132" r="7" fill="#dc2626" fill-opacity="0.35" stroke="#dc2626" stroke-width="1.6"/>
          <text x="198" y="55" font-size="12" font-weight="800" fill="#2563eb">${theta}°</text>
          <text x="198" y="132" font-size="12" font-weight="800" fill="#dc2626">${theta}°</text>
          <text x="90" y="45" font-size="11" font-weight="700" fill="#2563eb">${v} m/s</text>
        `),
        options,
        answer,
        explanation: `التغير في الزخم يكون في الاتجاه العمودي على الجدار ($\\Delta v_\\perp = 2v\\sin ${theta}^\\circ$):\n$$F_{\\text{avg}} = \\frac{2mv\\sin ${theta}^\\circ}{\\Delta t} = \\frac{2(${m})(${v})\\sin ${theta}^\\circ}{${dt}} \\approx ${Favg.toFixed(1)}\\,\\text{N}$$`
      };
    },
    () => {
      const M = pick([0.5, 1.0, 1.5]);
      const ratio = pick([2, 3, 4]);
      const vHeavy = pick([2.0, 3.0]);
      const vLight = ratio * vHeavy;
      const U = 0.5 * M * vLight * vLight + 0.5 * (ratio * M) * vHeavy * vHeavy;
      const { options, answer } = buildNumericOptions(U, [0.5 * M * vLight * vLight, 0.5 * (ratio * M) * vHeavy * vHeavy, U * 2, U * 0.5], 'J', 1);
      return {
        chapter: 9,
        section: '9.1',
        text: `Two blocks of masses $M = ${M}\\,\\text{kg}$ and $${ratio}M$ are pushed together with a compressed massless spring between them on a frictionless surface (see Figure). When the cord is burned, the heavier block ($${ratio}M$) moves right at $${vHeavy}\\,\\text{m/s}$. What was the original elastic potential energy stored in the spring?`,
        figure: svgFig(`
          <line x1="35" y1="138" x2="325" y2="138" stroke="currentColor" stroke-width="2"/>
          <rect x="75" y="100" width="44" height="38" rx="3" fill="#3b82f6" fill-opacity="0.25" stroke="#2563eb" stroke-width="2"/>
          <text x="89" y="124" font-size="12" font-weight="800" fill="currentColor">M</text>
          <line x1="115" y1="86" x2="68" y2="86" stroke="#dc2626" stroke-width="2.2" marker-end="url(#gar)"/>
          <text x="74" y="76" font-size="12" font-weight="800" fill="#dc2626">v = ?</text>
          <path d="${springSvg(145, 118, 215, 7, 6)}" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <rect x="215" y="90" width="60" height="48" rx="3" fill="#3b82f6" fill-opacity="0.35" stroke="#2563eb" stroke-width="2"/>
          <text x="233" y="119" font-size="13" font-weight="800" fill="currentColor">${ratio}M</text>
          <line x1="222" y1="78" x2="282" y2="78" stroke="#059669" stroke-width="2.2" marker-end="url(#gag)"/>
          <text x="220" y="68" font-size="12" font-weight="800" fill="#059669">${vHeavy} m/s →</text>
        `),
        options,
        answer,
        explanation: `من حفظ الزخم: $M v_1 = ${ratio}M(${vHeavy}) \\implies v_1 = ${vLight}\\,\\text{m/s}$.\nالطاقة المختزنة تساوي مجموع الطاقتين الحركيتين:\n$$U_s = \\frac{1}{2}(${M})(${vLight})^2 + \\frac{1}{2}(${ratio * M})(${vHeavy})^2 = ${U.toFixed(1)}\\,\\text{J}$$`
      };
    },
    () => {
      const m1 = pick([2, 3, 4, 5]);
      const v1 = pick([4, 6, 8]);
      const m2 = pick([3, 4, 5, 6]);
      const v2 = pick([1, 2, 3]);
      const vf = (m1 * v1 + m2 * v2) / (m1 + m2);
      const { options, answer } = buildNumericOptions(vf, [(m1 * v1 - m2 * v2) / (m1 + m2), (v1 + v2) / 2, (m1 * v1) / (m1 + m2), vf * 1.4], 'm/s', 2);
      return {
        chapter: 9,
        section: '9.3',
        text: `A $${m1}\\,\\text{kg}$ cart moving at $${v1}\\,\\text{m/s}$ in the $+x$ direction collides with and sticks to a $${m2}\\,\\text{kg}$ cart moving at $${v2}\\,\\text{m/s}$ in the **same** direction. What is their common speed just after the collision?`,
        options,
        answer,
        explanation: `من حفظ الزخم الخطي في التصادم عديم المرونة:\n$$v_f = \\frac{m_1 v_1 + m_2 v_2}{m_1 + m_2} = \\frac{${m1}(${v1}) + ${m2}(${v2})}{${m1} + ${m2}} \\approx ${vf.toFixed(2)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const m1 = pick([2, 3, 4]);
      const v1 = pick([4, 5, 6]);
      const m2 = pick([2, 3, 4]);
      const v2 = pick([3, 4, 6]);
      const M = m1 + m2;
      const vx = (m1 * v1) / M;
      const vy = -(m2 * v2) / M;
      const cText = `$${vx.toFixed(2)}\\hat{i} ${vy.toFixed(2)}\\hat{j}$`;
      const wTexts = [
        `$${vx.toFixed(2)}\\hat{i} + ${Math.abs(vy).toFixed(2)}\\hat{j}$`,
        `$${Math.abs(vy).toFixed(2)}\\hat{i} - ${vx.toFixed(2)}\\hat{j}$`,
        `$${(v1 / 2).toFixed(2)}\\hat{i} - ${(v2 / 2).toFixed(2)}\\hat{j}$`
      ];
      const { options, answer } = buildTextOptions(cText, wTexts);
      return {
        chapter: 9,
        section: '9.4',
        text: `An object of mass $${m1}\\,\\text{kg}$ moving with velocity $${v1}\\hat{i}\\,\\text{m/s}$ collides with and sticks to an object of mass $${m2}\\,\\text{kg}$ moving with velocity $-${v2}\\hat{j}\\,\\text{m/s}$. What is the final velocity (in $\\text{m/s}$) of the composite object?`,
        options,
        answer,
        explanation: `نطبق حفظ الزخم المتجه في بُعدين:\n$$\\vec{v}_f = \\frac{m_1\\vec{v}_1 + m_2\\vec{v}_2}{m_1 + m_2} = \\frac{${m1 * v1}\\hat{i} - ${m2 * v2}\\hat{j}}{${M}} = ${vx.toFixed(2)}\\hat{i} ${vy.toFixed(2)}\\hat{j}\\,\\text{m/s}$$`
      };
    }
  ],

  10: [
    () => {
      const M = pick([1.2, 1.5, 1.8, 2.4, 3.0]);
      const L = pick([0.8, 1.0, 1.2, 1.5]);
      const F = pick([4, 5, 6, 8, 10]);
      const I = (1 / 3) * M * L * L;
      const alpha = (F * L) / I;
      const { options, answer } = buildNumericOptions(alpha, [alpha / 3, alpha * 2, F / M, (F * L) / (M * L * L)], 'rad/s^2', 1);
      return {
        chapter: 10,
        section: '10.7',
        text: `A uniform rod of mass $M = ${M}\\,\\text{kg}$ and length $L = ${L}\\,\\text{m}$ lies on a frictionless horizontal table and is pivoted at one end ($I = \\frac{1}{3}ML^2$, see Figure). If a perpendicular force $F = ${F}\\,\\text{N}$ acts at the far end, what is the resulting angular acceleration?`,
        figure: svgFig(`
          <rect x="75" y="92" width="205" height="16" rx="4" fill="#3b82f6" fill-opacity="0.28" stroke="#2563eb" stroke-width="2"/>
          <circle cx="84" cy="100" r="6" fill="#dc2626"/>
          <text x="64" y="128" font-size="11" font-weight="800" fill="#dc2626">Pivot</text>
          <line x1="274" y1="92" x2="274" y2="30" stroke="#dc2626" stroke-width="2.8" marker-end="url(#gar)"/>
          <text x="284" y="55" font-size="12" font-weight="800" fill="#dc2626">F = ${F} N</text>
          <line x1="84" y1="142" x2="274" y2="142" stroke="currentColor" stroke-width="1.4" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="150" y="160" font-size="12" font-weight="700" fill="currentColor">L = ${L} m (M = ${M} kg)</text>
        `),
        options,
        answer,
        explanation: `عزم القصور الذاتي $I = \\frac{1}{3}(${M})(${L})^2 = ${I.toFixed(3)}\\,\\text{kg}\\cdot\\text{m}^2$، وعزم الدوران $\\tau = FL = (${F})(${L}) = ${(F * L).toFixed(1)}\\,\\text{N}\\cdot\\text{m}$:\n$$\\alpha = \\frac{\\tau}{I} = \\frac{${(F * L).toFixed(1)}}{${I.toFixed(3)}} \\approx ${alpha.toFixed(1)}\\,\\text{rad/s}^2$$`
      };
    },
    () => {
      const m1 = pick([12, 14, 15, 16]);
      const m2 = pick([8, 9, 10]);
      const M = pick([2, 4, 6]);
      const sep = pick([2.0, 3.0, 4.0]);
      const h = sep / 2;
      const v = Math.sqrt((2 * (m1 - m2) * g * h) / (m1 + m2 + 0.5 * M));
      const { options, answer } = buildNumericOptions(v, [Math.sqrt((2 * (m1 - m2) * g * sep) / (m1 + m2 + 0.5 * M)), Math.sqrt((2 * (m1 - m2) * g * h) / (m1 + m2)), v * 0.65, v * 1.4], 'm/s', 2);
      return {
        chapter: 10,
        section: '10.8',
        text: `Two masses $m_1 = ${m1}\\,\\text{kg}$ and $m_2 = ${m2}\\,\\text{kg}$ hang over a solid disk pulley ($I = \\frac{1}{2}MR^2$) of mass $M = ${M}\\,\\text{kg}$ without slipping (see Figure). Starting from rest at a vertical separation of $${sep.toFixed(1)}\\,\\text{m}$, what is their speed as they pass each other?`,
        figure: svgFig(`
          <line x1="140" y1="14" x2="220" y2="14" stroke="currentColor" stroke-width="2.5"/>
          <line x1="180" y1="14" x2="180" y2="48" stroke="currentColor" stroke-width="2"/>
          <circle cx="180" cy="48" r="24" fill="#94a3b8" fill-opacity="0.3" stroke="currentColor" stroke-width="2"/>
          <circle cx="180" cy="48" r="3" fill="currentColor"/>
          <text x="155" y="53" font-size="10" font-weight="800" fill="currentColor">M=${M}kg</text>
          <line x1="156" y1="48" x2="156" y2="85" stroke="currentColor" stroke-width="1.8"/>
          <rect x="136" y="85" width="40" height="26" rx="3" fill="#3b82f6" fill-opacity="0.25" stroke="#2563eb" stroke-width="2"/>
          <text x="142" y="102" font-size="10" font-weight="800" fill="currentColor">${m1} kg</text>
          <line x1="204" y1="48" x2="204" y2="132" stroke="currentColor" stroke-width="1.8"/>
          <rect x="184" y="132" width="40" height="26" rx="3" fill="#dc2626" fill-opacity="0.22" stroke="#dc2626" stroke-width="2"/>
          <text x="190" y="149" font-size="10" font-weight="800" fill="currentColor">${m2} kg</text>
          <line x1="242" y1="98" x2="242" y2="145" stroke="currentColor" stroke-width="1.4" marker-start="url(#ga)" marker-end="url(#ga)"/>
          <text x="250" y="126" font-size="11" font-weight="800" fill="#dc2626">${sep.toFixed(1)} m</text>
        `),
        options,
        answer,
        explanation: `تتحرك كل كتلة مسافة $h = \\frac{${sep}}{2} = ${h}\\,\\text{m}$ حتى تتلاقيا. من حفظ الطاقة الميكانيكية (مع طاقة دوران البكرة):\n$$(m_1 - m_2)gh = \\frac{1}{2}\\left(m_1 + m_2 + \\frac{1}{2}M\\right)v^2$$\n$$v = \\sqrt{\\frac{2(${m1 - m2})(9.8)(${h})}{${m1} + ${m2} + ${0.5 * M}}} \\approx ${v.toFixed(2)}\\,\\text{m/s}$$`
      };
    },
    () => {
      const c0 = randInt(2, 8);
      const w0 = pick([6, 8, 10, 12]);
      const c2 = pick([1.5, 2.0, 2.5, 3.0]);
      const tAns = pick([3, 4, 5, 6]);
      const wf = w0 + 2 * c2 * tAns;
      const { options, answer } = buildNumericOptions(tAns, [tAns * 2, tAns / 2, (wf - c0) / (2 * c2), tAns + 2], 's', 1);
      return {
        chapter: 10,
        section: '10.1-10.2',
        text: `The angular position of a rotating wheel is described by $\\theta(t) = ${c0} + ${w0}t + ${c2}t^2\\,\\text{rad}$ (where $t$ is in seconds). After how many seconds will its angular speed reach $${wf}\\,\\text{rad/s}$?`,
        options,
        answer,
        explanation: `نشتق الموضع الزاوي لإيجاد السرعة الزاوية:\n$$\\omega(t) = \\frac{d\\theta}{dt} = ${w0} + ${2 * c2}t$$\nنعوض $\\omega = ${wf}$:\n$$${w0} + ${2 * c2}t = ${wf} \\implies t = \\frac{${wf - w0}}{${2 * c2}} = ${tAns.toFixed(1)}\\,\\text{s}$$`
      };
    },
    () => {
      const v = pick([18, 20, 22, 24, 26]);
      const t = pick([6, 8, 9, 10]);
      const dCm = pick([50, 56, 60, 64]);
      const dist = 0.5 * v * t;
      const rev = dist / (Math.PI * (dCm / 100));
      const { options, answer } = buildNumericOptions(rev, [dist, rev / 2, rev * 2, dist / (dCm / 100)], 'rev', 1);
      return {
        chapter: 10,
        section: '10.3',
        text: `A car accelerates uniformly from rest to a speed of $${v}\\,\\text{m/s}$ in $${t}\\,\\text{s}$. If the diameter of each tire is $${dCm}\\,\\text{cm}$, how many full revolutions does a tire make during this interval (assuming no slipping)?`,
        options,
        answer,
        explanation: `المسافة الخطية $d = \\frac{0 + ${v}}{2}(${t}) = ${dist}\\,\\text{m}$. ومحيط الإطار $C = \\pi D = \\pi(${dCm / 100}) = ${(Math.PI * dCm / 100).toFixed(3)}\\,\\text{m}$:\n$$N = \\frac{d}{C} = \\frac{${dist}}{${(Math.PI * dCm / 100).toFixed(3)}} \\approx ${rev.toFixed(1)}\\,\\text{rev}$$`
      };
    },
    () => {
      const tau = pick([24, 30, 36, 42, 48]);
      const t = pick([4, 5, 6, 8]);
      const wf = pick([8, 10, 12, 16]);
      const alpha = wf / t;
      const I = tau / alpha;
      const { options, answer } = buildNumericOptions(I, [tau * alpha, tau / wf, I * 1.5, I * 0.5], 'kg.m^2', 1);
      return {
        chapter: 10,
        section: '10.7',
        text: `A constant net torque of $${tau}\\,\\text{N}\\cdot\\text{m}$ acts for $${t}\\,\\text{s}$ on a wheel initially at rest, increasing its angular speed to $${wf}\\,\\text{rad/s}$. What is the moment of inertia $I$ of the wheel?`,
        options,
        answer,
        explanation: `نحسب التسارع الزاوي $\\alpha = \\frac{${wf} - 0}{${t}} = ${alpha.toFixed(2)}\\,\\text{rad/s}^2$، ثم من $\\tau = I\\alpha$:\n$$I = \\frac{\\tau}{\\alpha} = \\frac{${tau}}{${alpha.toFixed(2)}} \\approx ${I.toFixed(1)}\\,\\text{kg}\\cdot\\text{m}^2$$`
      };
    }
  ]
};

export function generateFreshQuestions(weights, orderMode = 'chapter') {
  const out = [];
  const seed = Date.now().toString(36);
  let counter = 0;

  for (let ch = 1; ch <= 10; ch++) {
    const count = Number(weights[ch] || 0);
    if (count <= 0) continue;
    const chTemplates = TEMPLATES[ch] || [];
    if (!chTemplates.length) continue;

    // Ensure visual diagram templates appear prominently & without repeating consecutive templates
    const order = shuffle(chTemplates.map((_, i) => i));
    for (let i = 0; i < count; i++) {
      const tpl = chTemplates[order[i % order.length]];
      const q = tpl();
      counter += 1;
      out.push({
        ...q,
        id: `gen-${seed}-ch${ch}-${counter}`,
        num: counter,
        isGenerated: true,
        examTag: 'مُولَّد بأسلوب أبو الريش'
      });
    }
  }

  return orderMode === 'random' ? shuffle(out) : out;
}
