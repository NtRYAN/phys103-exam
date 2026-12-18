// Authentic Casio fx-991EX CLASSWIZ Scientific Calculator Engine for PHYS 103
// Supports SHIFT secondary functions, DEG/RAD, S<->D exact fractions/pi, ENG notation,
// M+/M-/MR memory, Replay D-Pad history/cursor, implicit multiplication, and PHYS 103 constants.

export function initCasio991(modalEl, openTriggers = []) {
  if (!modalEl) return;

  const state = {
    expr: '',
    lastExpr: '',
    lastVal: null,
    ans: 0,
    mem: 0,
    deg: true,
    shift: false,
    alpha: false,
    sdMode: 'dec', // 'dec' | 'exact'
    engMode: false,
    constOpen: false,
    history: [],
    histIdx: -1
  };

  const els = {
    indS: modalEl.querySelector('#c991IndS'),
    indA: modalEl.querySelector('#c991IndA'),
    indM: modalEl.querySelector('#c991IndM'),
    indAngle: modalEl.querySelector('#c991IndAngle'),
    indExact: modalEl.querySelector('#c991IndExact'),
    exprInput: modalEl.querySelector('#c991ExprInput'),
    prevExpr: modalEl.querySelector('#c991PrevExpr'),
    result: modalEl.querySelector('#c991Result'),
    constBar: modalEl.querySelector('#c991ConstBar'),
    copyBtn: modalEl.querySelector('#c991CopyBtn'),
    closeBtn: modalEl.querySelector('#closeCalcModal'),
    body: modalEl.querySelector('#c991Body')
  };

  function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || n > 170 || Math.floor(n) !== n) {
      throw new Error('Math ERROR');
    }
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function nCr(n, r) {
    if (r < 0 || r > n || Math.floor(n) !== n || Math.floor(r) !== r) throw new Error('Math ERROR');
    return factorial(n) / (factorial(r) * factorial(n - r));
  }

  function nPr(n, r) {
    if (r < 0 || r > n || Math.floor(n) !== n || Math.floor(r) !== r) throw new Error('Math ERROR');
    return factorial(n) / factorial(n - r);
  }

  function evaluateExpression(raw) {
    const toRad = (x) => (state.deg ? (x * Math.PI) / 180 : x);
    const fromRad = (x) => (state.deg ? (x * 180) / Math.PI : x);

    const scope = {
      sin: (x) => Math.sin(toRad(x)),
      cos: (x) => Math.cos(toRad(x)),
      tan: (x) => Math.tan(toRad(x)),
      asin: (x) => fromRad(Math.asin(x)),
      acos: (x) => fromRad(Math.acos(x)),
      atan: (x) => fromRad(Math.atan(x)),
      sinh: Math.sinh,
      cosh: Math.cosh,
      tanh: Math.tanh,
      sqrt: Math.sqrt,
      cbrt: Math.cbrt,
      abs: Math.abs,
      log: Math.log10,
      ln: Math.log,
      exp: Math.exp,
      fact: factorial,
      nCr,
      nPr,
      Pol: (x, y) => Math.hypot(x, y),
      Rec: (r, th) => r * Math.cos(toRad(th)),
      pi: Math.PI,
      E_CONST: Math.E,
      g: 9.8,
      Ans: state.ans,
      M: state.mem
    };

    let expr = String(raw || '').trim();
    if (!expr) return 0;

    // Normalize display symbols to JS math (inverse trig BEFORE generic ⁻¹!)
    expr = expr
      .replace(/sin⁻¹\(/g, 'asin(')
      .replace(/cos⁻¹\(/g, 'acos(')
      .replace(/tan⁻¹\(/g, 'atan(')
      .replace(/×10\^/g, '*10^')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, 'pi')
      .replace(/²/g, '^2')
      .replace(/³/g, '^3')
      .replace(/⁻¹/g, '^(-1)')
      .replace(/√\(/g, 'sqrt(')
      .replace(/∛\(/g, 'cbrt(')
      .replace(/√([0-9.]+)/g, 'sqrt($1)')
      .replace(/10\^\(/g, '10^(')
      .replace(/e\^\(/g, 'exp(')
      .replace(/\bANS\b/gi, 'Ans')
      .replace(/(?<![A-Za-z0-9_])e(?![A-Za-z0-9_+\-0-9])/g, 'E_CONST');

    // Handle postfix factorial like 5! or (3+2)!
    expr = expr.replace(/(\d+(?:\.\d+)?|\([^()]+\))!/g, 'fact($1)');

    // Implicit multiplication: 2pi, 3sin(30), 2(3+4), )(, pi(2), Ans(2)
    expr = expr
      .replace(/(\d|\)|pi|Ans|E_CONST|M)\s*(?=(?:asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|abs|log|ln|exp|Pol|Rec|pi|Ans|E_CONST|\())/g, '$1*')
      .replace(/(\)|pi|Ans|E_CONST)\s*(\d)/g, '$1*$2');

    // Power operator
    expr = expr.replace(/\^/g, '**');

    // Validate safe tokens only
    const stripped = expr.replace(
      /\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|abs|log|ln|exp|fact|nCr|nPr|Pol|Rec|pi|E_CONST|Ans|g|M)\b/g,
      ''
    );
    if (/[^0-9+\-*/().,eE\s]/.test(stripped)) {
      throw new Error('Syntax ERROR');
    }

    // Auto-close missing trailing parentheses
    const opens = (expr.match(/\(/g) || []).length;
    const closes = (expr.match(/\)/g) || []).length;
    if (opens > closes) expr += ')'.repeat(opens - closes);

    const fn = new Function(...Object.keys(scope), `"use strict"; return (${expr});`);
    const val = fn(...Object.values(scope));
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new Error('Math ERROR');
    }
    return Math.abs(val) < 1e-13 ? 0 : val;
  }

  function toExactString(val) {
    if (!Number.isFinite(val)) return 'Math ERROR';
    if (val === 0) return '0';
    if (Number.isInteger(val)) return String(val);

    // Check simple multiples of pi (p/q * pi)
    const piRatio = val / Math.PI;
    for (let q = 1; q <= 24; q++) {
      const p = Math.round(piRatio * q);
      if (p !== 0 && Math.abs(piRatio - p / q) < 1e-7) {
        const sign = p < 0 ? '−' : '';
        const ap = Math.abs(p);
        if (q === 1) return `${sign}${ap === 1 ? '' : ap}π`;
        return `${sign}${ap === 1 ? '' : ap}π / ${q}`;
      }
    }

    // Check simple sqrt forms (p*sqrt(k)/q) for k in [2,3,5,6]
    for (const k of [2, 3, 5]) {
      const r = val / Math.sqrt(k);
      for (let q = 1; q <= 12; q++) {
        const p = Math.round(r * q);
        if (p !== 0 && Math.abs(r - p / q) < 1e-7) {
          const sign = p < 0 ? '−' : '';
          const ap = Math.abs(p);
          if (q === 1) return `${sign}${ap === 1 ? '' : ap}√${k}`;
          return `${sign}${ap === 1 ? '' : ap}√${k} / ${q}`;
        }
      }
    }

    // Continued fraction rational approximation (max denominator 1000)
    const sign = val < 0 ? '−' : '';
    const x = Math.abs(val);
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    let b = x;
    for (let i = 0; i < 15; i++) {
      const a = Math.floor(b);
      const h = a * h1 + h2;
      const k = a * k1 + k2;
      if (k > 1000) break;
      h2 = h1; h1 = h;
      k2 = k1; k1 = k;
      if (Math.abs(x - h1 / k1) < 1e-8) break;
      const rem = b - a;
      if (rem < 1e-12) break;
      b = 1 / rem;
    }
    if (k1 > 1 && Math.abs(x - h1 / k1) < 1e-7) {
      return `${sign}${h1} / ${k1}`;
    }
    return formatDecimal(val);
  }

  function formatEngineering(val) {
    if (val === 0) return '0';
    const exp = Math.floor(Math.log10(Math.abs(val)) / 3) * 3;
    const mant = val / Math.pow(10, exp);
    const mStr = Number(mant.toPrecision(8)).toString();
    if (exp === 0) return mStr;
    return `${mStr} ×10^${exp}`;
  }

  function formatDecimal(val) {
    if (val === 0) return '0';
    const abs = Math.abs(val);
    if (abs >= 1e10 || abs < 1e-5) {
      const [m, e] = val.toExponential(6).split('e');
      const mClean = parseFloat(m).toString();
      const eClean = parseInt(e, 10);
      return `${mClean} ×10^${eClean}`;
    }
    return Number(val.toPrecision(10)).toString();
  }

  function updateIndicators() {
    if (els.indS) els.indS.classList.toggle('on', state.shift);
    if (els.indA) els.indA.classList.toggle('on', state.alpha);
    if (els.indM) els.indM.classList.toggle('on', Math.abs(state.mem) > 1e-12);
    if (els.indAngle) els.indAngle.textContent = state.deg ? 'D' : 'R';
    if (els.indExact) els.indExact.textContent = state.engMode ? 'ENG' : (state.sdMode === 'exact' ? 'Math▲' : 'Dec');
    if (els.body) {
      els.body.classList.toggle('shift-active', state.shift);
      els.body.classList.toggle('alpha-active', state.alpha);
    }
    if (els.constBar) {
      els.constBar.classList.toggle('open', state.constOpen);
    }
  }

  function renderDisplay(errorText = null) {
    updateIndicators();
    if (els.exprInput && els.exprInput.value !== state.expr) {
      els.exprInput.value = state.expr;
    }
    if (els.prevExpr) {
      els.prevExpr.textContent = state.lastExpr || '\u00A0';
    }
    if (els.result) {
      if (errorText) {
        els.result.textContent = errorText;
        els.result.classList.add('is-err');
      } else {
        els.result.classList.remove('is-err');
        if (state.lastVal === null) {
          els.result.textContent = '0';
        } else if (state.engMode) {
          els.result.textContent = formatEngineering(state.lastVal);
        } else if (state.sdMode === 'exact') {
          els.result.textContent = toExactString(state.lastVal);
        } else {
          els.result.textContent = formatDecimal(state.lastVal);
        }
      }
    }
  }

  function insertText(txt) {
    const inp = els.exprInput;
    if (!inp) {
      state.expr += txt;
      renderDisplay();
      return;
    }
    const start = inp.selectionStart ?? state.expr.length;
    const end = inp.selectionEnd ?? state.expr.length;
    // If starting fresh with an operator after an evaluation, prepend Ans automatically like real Casio!
    if (state.expr === '' && state.lastVal !== null && /^[+\-×÷^²³]/.test(txt)) {
      state.expr = 'Ans' + txt;
      inp.value = state.expr;
      inp.setSelectionRange(state.expr.length, state.expr.length);
    } else {
      state.expr = state.expr.slice(0, start) + txt + state.expr.slice(end);
      inp.value = state.expr;
      const newPos = start + txt.length;
      inp.setSelectionRange(newPos, newPos);
    }
    state.shift = false;
    state.alpha = false;
    renderDisplay();
    inp.focus();
  }

  function deleteChar() {
    const inp = els.exprInput;
    if (!state.expr) return;
    const start = inp ? (inp.selectionStart ?? state.expr.length) : state.expr.length;
    const end = inp ? (inp.selectionEnd ?? state.expr.length) : state.expr.length;
    if (start !== end) {
      state.expr = state.expr.slice(0, start) + state.expr.slice(end);
      if (inp) { inp.value = state.expr; inp.setSelectionRange(start, start); }
    } else if (start > 0) {
      state.expr = state.expr.slice(0, start - 1) + state.expr.slice(start);
      if (inp) { inp.value = state.expr; inp.setSelectionRange(start - 1, start - 1); }
    }
    renderDisplay();
    inp?.focus();
  }

  function allClear() {
    state.expr = '';
    state.lastExpr = '';
    state.lastVal = null;
    state.shift = false;
    state.alpha = false;
    state.sdMode = 'dec';
    state.engMode = false;
    state.histIdx = -1;
    renderDisplay();
    els.exprInput?.focus();
  }

  function evaluateNow() {
    const raw = (els.exprInput?.value ?? state.expr).trim();
    if (!raw) return;
    try {
      const val = evaluateExpression(raw);
      state.ans = val;
      state.lastVal = val;
      state.lastExpr = raw;
      state.sdMode = 'dec';
      state.engMode = false;
      state.history.unshift({ expr: raw, val });
      if (state.history.length > 25) state.history.pop();
      state.histIdx = -1;
      state.expr = '';
      renderDisplay();
    } catch (err) {
      renderDisplay(err.message || 'Syntax ERROR');
    }
  }

  function moveCursor(delta) {
    const inp = els.exprInput;
    if (!inp) return;
    if (!state.expr && state.lastExpr) {
      state.expr = state.lastExpr;
      inp.value = state.expr;
      const p = delta < 0 ? state.expr.length : 0;
      inp.setSelectionRange(p, p);
      renderDisplay();
      inp.focus();
      return;
    }
    const pos = Math.max(0, Math.min(state.expr.length, (inp.selectionStart ?? state.expr.length) + delta));
    inp.setSelectionRange(pos, pos);
    inp.focus();
  }

  function replayHistory(dir) {
    if (!state.history.length) return;
    if (dir === 'up') {
      state.histIdx = Math.min(state.history.length - 1, state.histIdx + 1);
    } else {
      state.histIdx = Math.max(-1, state.histIdx - 1);
    }
    if (state.histIdx === -1) {
      state.expr = '';
      state.lastExpr = '';
      state.lastVal = null;
    } else {
      const item = state.history[state.histIdx];
      state.expr = item.expr;
      state.lastExpr = item.expr;
      state.lastVal = item.val;
    }
    renderDisplay();
    els.exprInput?.focus();
  }

  // Handle key button clicks
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) {
      modalEl.classList.add('hidden');
      return;
    }
    const btn = e.target.closest('[data-c991-act], [data-c991-ins], [data-c991-const]');
    if (!btn) return;

    if (btn.dataset.c991Const !== undefined) {
      insertText(btn.dataset.c991Const);
      return;
    }

    const act = btn.dataset.c991Act;
    if (act) {
      if (act === 'shift') {
        state.shift = !state.shift;
        if (state.shift) state.alpha = false;
        renderDisplay();
        return;
      }
      if (act === 'alpha') {
        state.alpha = !state.alpha;
        if (state.alpha) state.shift = false;
        renderDisplay();
        return;
      }
      if (act === 'angle') {
        state.deg = !state.deg;
        state.shift = false;
        renderDisplay();
        return;
      }
      if (act === 'const') {
        state.constOpen = !state.constOpen;
        state.shift = false;
        renderDisplay();
        return;
      }
      if (act === 'ac') { allClear(); return; }
      if (act === 'del') { deleteChar(); return; }
      if (act === 'eval') { evaluateNow(); return; }
      if (act === 'sd') {
        if (state.lastVal !== null) {
          state.engMode = false;
          state.sdMode = state.sdMode === 'dec' ? 'exact' : 'dec';
          renderDisplay();
        }
        return;
      }
      if (act === 'eng') {
        if (state.lastVal !== null) {
          state.engMode = !state.engMode;
          renderDisplay();
        }
        return;
      }
      if (act === 'mplus') {
        const v = state.expr ? (() => { try { return evaluateExpression(state.expr); } catch { return state.lastVal || 0; } })() : (state.lastVal || 0);
        if (state.shift) {
          state.mem -= v;
        } else {
          state.mem += v;
        }
        state.shift = false;
        renderDisplay();
        return;
      }
      if (act === 'mr') {
        if (state.shift) {
          state.mem = 0;
          state.shift = false;
          renderDisplay();
        } else {
          insertText('M');
        }
        return;
      }
      if (act === 'up') { replayHistory('up'); return; }
      if (act === 'down') { replayHistory('down'); return; }
      if (act === 'left') { moveCursor(-1); return; }
      if (act === 'right') { moveCursor(1); return; }
      if (act === 'copy') {
        const txt = els.result?.textContent || '0';
        navigator.clipboard?.writeText(txt).catch(() => {});
        if (els.copyBtn) {
          const prev = els.copyBtn.textContent;
          els.copyBtn.textContent = '✓ تم النسخ';
          setTimeout(() => { els.copyBtn.textContent = prev; }, 1200);
        }
        return;
      }
    }

    const ins = state.shift && btn.dataset.c991Shift ? btn.dataset.c991Shift : btn.dataset.c991Ins;
    if (ins !== undefined) {
      insertText(ins);
    }
  });

  els.exprInput?.addEventListener('input', (e) => {
    state.expr = e.target.value;
  });

  els.exprInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      evaluateNow();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      replayHistory('up');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      replayHistory('down');
    }
  });

  els.closeBtn?.addEventListener('click', () => modalEl.classList.add('hidden'));

  const openModal = () => {
    modalEl.classList.remove('hidden');
    renderDisplay();
    setTimeout(() => els.exprInput?.focus(), 40);
  };

  openTriggers.forEach((el) => el?.addEventListener('click', openModal));

  renderDisplay();
  return { open: openModal };
}
