// CollaNote / GoodNotes-style digital scratchpad for PHYS 103 Exam Simulator
// Optimized for iPad Apple Pencil (Pointer Events + coalesced 120Hz/240Hz samples + palm rejection)

const PREFS_KEY = 'phys103_sp_prefs_v1';
const NOTES_PREFIX = 'phys103_sp_note_v1::';

const PEN_COLORS = [
  { id: 'auto', label: 'أساسي', dark: '#f8fafc', light: '#0f172a' },
  { id: '#38bdf8', label: 'سماوي', dark: '#38bdf8', light: '#0284c7' },
  { id: '#facc15', label: 'أصفر', dark: '#facc15', light: '#ca8a04' },
  { id: '#34d399', label: 'أخضر', dark: '#34d399', light: '#059669' },
  { id: '#fb7185', label: 'وردي', dark: '#fb7185', light: '#e11d48' },
  { id: '#a78bfa', label: 'بنفسجي', dark: '#a78bfa', light: '#7c3aed' },
];

const PEN_SIZES = [
  { id: 's', label: 'رفيع', pen: 2.2, hl: 14, eraser: 14 },
  { id: 'm', label: 'متوسط', pen: 3.8, hl: 22, eraser: 24 },
  { id: 'l', label: 'سميك', pen: 6.4, hl: 32, eraser: 40 },
];

const PAPER_STYLES = [
  { id: 'grid', label: 'شبكة', icon: '⊞' },
  { id: 'dots', label: 'نقاط', icon: '⠿' },
  { id: 'lines', label: 'سطور', icon: '☰' },
  { id: 'blank', label: 'سادة', icon: '□' },
];

const memNotes = new Map();
const memRedo = new Map();

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        tool: ['pen', 'highlighter', 'eraser'].includes(p.tool) ? p.tool : 'pen',
        color: PEN_COLORS.some((c) => c.id === p.color) ? p.color : 'auto',
        size: PEN_SIZES.some((s) => s.id === p.size) ? p.size : 'm',
        paper: PAPER_STYLES.some((ps) => ps.id === p.paper) ? p.paper : 'grid',
        pencilOnly: Boolean(p.pencilOnly),
        expanded: Boolean(p.expanded),
        collapsed: Boolean(p.collapsed),
      };
    }
  } catch {}
  return {
    tool: 'pen',
    color: 'auto',
    size: 'm',
    paper: 'grid',
    pencilOnly: false,
    expanded: false,
    collapsed: false,
  };
}

let prefs = loadPrefs();

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

function getStrokeColor(colorId, isDark) {
  const found = PEN_COLORS.find((c) => c.id === colorId) || PEN_COLORS[0];
  return isDark ? found.dark : found.light;
}

function isDarkTheme() {
  return document.documentElement.getAttribute('data-theme') !== 'light';
}

function getStrokes(noteKey) {
  if (memNotes.has(noteKey)) return memNotes.get(noteKey);
  try {
    const raw = localStorage.getItem(NOTES_PREFIX + noteKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memNotes.set(noteKey, parsed);
        return parsed;
      }
    }
  } catch {}
  const empty = [];
  memNotes.set(noteKey, empty);
  return empty;
}

function persistStrokes(noteKey, strokes) {
  memNotes.set(noteKey, strokes);
  try {
    if (!strokes.length) {
      localStorage.removeItem(NOTES_PREFIX + noteKey);
    } else {
      localStorage.setItem(NOTES_PREFIX + noteKey, JSON.stringify(strokes));
    }
  } catch {}
}

function getSizeSpec(sizeId) {
  return PEN_SIZES.find((s) => s.id === sizeId) || PEN_SIZES[1];
}

function widthForPoint(stroke, p) {
  const pressure = typeof p === 'number' && p > 0 ? p : 0.5;
  if (stroke.tool === 'eraser') return stroke.baseWidth;
  if (stroke.tool === 'highlighter') return stroke.baseWidth;
  // Natural Apple Pencil dynamic thickness curve
  const factor = stroke.isPen ? (0.45 + pressure * 1.15) : 1.0;
  return Math.max(0.9, stroke.baseWidth * factor);
}

function drawStroke(ctx, stroke, dark) {
  const pts = stroke.points;
  if (!pts || pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.fillStyle = 'rgba(0,0,0,1)';
    ctx.globalAlpha = 1;
  } else if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'source-over';
    const c = getStrokeColor(stroke.color, dark);
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.globalAlpha = dark ? 0.28 : 0.34;
    ctx.lineCap = 'butt';
  } else {
    ctx.globalCompositeOperation = 'source-over';
    const c = getStrokeColor(stroke.color, dark);
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.globalAlpha = 1;
  }

  if (pts.length === 1) {
    const pt = pts[0];
    const w = widthForPoint(stroke, pt[2]);
    ctx.beginPath();
    ctx.arc(pt[0], pt[1], w * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Smooth quadratic Bezier segments with variable pressure width for Apple Pencil
  if (stroke.tool === 'pen' && stroke.isPen) {
    let prevMidX = (pts[0][0] + pts[1][0]) / 2;
    let prevMidY = (pts[0][1] + pts[1][1]) / 2;

    ctx.beginPath();
    ctx.lineWidth = widthForPoint(stroke, pts[0][2]);
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(prevMidX, prevMidY);
    ctx.stroke();

    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i][0] + pts[i + 1][0]) / 2;
      const midY = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.beginPath();
      ctx.lineWidth = widthForPoint(stroke, pts[i][2]);
      ctx.moveTo(prevMidX, prevMidY);
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY);
      ctx.stroke();
      prevMidX = midX;
      prevMidY = midY;
    }
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.lineWidth = widthForPoint(stroke, last[2]);
    ctx.moveTo(prevMidX, prevMidY);
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.lineWidth = stroke.baseWidth;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i][0] + pts[i + 1][0]) / 2;
      const midY = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderScratchpadHtml(noteKey) {
  const strokes = getStrokes(noteKey);
  const dark = isDarkTheme();
  const hasStrokes = strokes.length > 0;
  const redoList = memRedo.get(noteKey) || [];
  const paperObj = PAPER_STYLES.find((p) => p.id === prefs.paper) || PAPER_STYLES[0];

  return `
    <section class="exam-scratchpad ${prefs.collapsed ? 'is-collapsed' : ''} ${prefs.expanded ? 'is-expanded' : ''}" id="examScratchpad" data-note-key="${noteKey.replace(/"/g, '&quot;')}">
      <div class="sp-toolbar" role="toolbar" aria-label="أدوات مساحة الحل">
        <div class="sp-group sp-brand">
          <button type="button" class="sp-collapse-btn" id="spCollapseBtn" title="${prefs.collapsed ? 'إظهار مساحة الحل' : 'طيّ مساحة الحل'}">
            <span class="sp-title-icon">📝</span>
            <span class="sp-title-text">مساحة الحل</span>
            <span class="sp-chevron">${prefs.collapsed ? '▾' : '▴'}</span>
          </button>
          <span class="sp-saved-badge ${hasStrokes ? 'visible' : ''}" id="spSavedBadge">✓ محفوظ</span>
        </div>

        <div class="sp-group sp-tools">
          <button type="button" class="sp-btn ${prefs.tool === 'pen' ? 'active' : ''}" data-sp-tool="pen" title="قلم">
            ✏️ <span class="sp-lbl">قلم</span>
          </button>
          <button type="button" class="sp-btn ${prefs.tool === 'highlighter' ? 'active' : ''}" data-sp-tool="highlighter" title="مُظلّل (هايلايتر)">
            🖍️ <span class="sp-lbl">تظليل</span>
          </button>
          <button type="button" class="sp-btn ${prefs.tool === 'eraser' ? 'active' : ''}" data-sp-tool="eraser" title="ممحاة">
            🧹 <span class="sp-lbl">ممحاة</span>
          </button>
        </div>

        <div class="sp-group sp-colors" aria-label="ألوان القلم">
          ${PEN_COLORS.map((c) => `
            <button type="button" class="sp-swatch ${prefs.color === c.id ? 'active' : ''}" data-sp-color="${c.id}" title="${c.label}" style="--sw:${dark ? c.dark : c.light};"></button>
          `).join('')}
        </div>

        <div class="sp-group sp-sizes" aria-label="سُمك الخط">
          ${PEN_SIZES.map((sz) => `
            <button type="button" class="sp-size-btn ${prefs.size === sz.id ? 'active' : ''}" data-sp-size="${sz.id}" title="${sz.label}">
              <span class="sp-dot sp-dot-${sz.id}"></span>
            </button>
          `).join('')}
        </div>

        <div class="sp-group sp-actions">
          <button type="button" class="sp-btn sp-btn-pencil ${prefs.pencilOnly ? 'active' : ''}" id="spPencilOnlyBtn" title="وضع Apple Pencil فقط (منع اللمس العرضي لراحة اليد)">
            ${prefs.pencilOnly ? '🖊️ قلم فقط' : '✋ الكل'}
          </button>
          <button type="button" class="sp-btn sp-btn-icon" id="spPaperBtn" title="تغيير نمط الورقة (${paperObj.label})">
            ${paperObj.icon}
          </button>
          <button type="button" class="sp-btn sp-btn-icon" id="spUndoBtn" title="تراجع" ${hasStrokes ? '' : 'disabled'}>↩</button>
          <button type="button" class="sp-btn sp-btn-icon" id="spRedoBtn" title="إعادة" ${redoList.length ? '' : 'disabled'}>↪</button>
          <button type="button" class="sp-btn sp-btn-icon sp-btn-danger" id="spClearBtn" title="مسح الصفحة" ${hasStrokes ? '' : 'disabled'}>🗑️</button>
          <button type="button" class="sp-btn sp-btn-icon" id="spExpandBtn" title="${prefs.expanded ? 'تصغير المساحة' : 'توسيع المساحة'}">
            ${prefs.expanded ? '⤡' : '⤢'}
          </button>
        </div>
      </div>

      <div class="sp-stage sp-paper-${prefs.paper}" id="spStage">
        <canvas class="sp-canvas" id="spCanvas"></canvas>
        <div class="sp-hint ${hasStrokes ? 'hidden' : ''}" id="spHint">
          اكتب خطوات الحل هنا بقلم Apple Pencil أو الفأرة…
          ${prefs.pencilOnly ? '<span>(وضع منع راحة اليد مُفعّل — الكتابة بالقلم فقط)</span>' : ''}
        </div>
      </div>
    </section>
  `;
}

export function bindScratchpad(noteKey) {
  const root = document.getElementById('examScratchpad');
  const stage = document.getElementById('spStage');
  const canvas = document.getElementById('spCanvas');
  if (!root || !stage || !canvas) return;

  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('spHint');
  const savedBadge = document.getElementById('spSavedBadge');
  const undoBtn = document.getElementById('spUndoBtn');
  const redoBtn = document.getElementById('spRedoBtn');
  const clearBtn = document.getElementById('spClearBtn');

  let strokes = getStrokes(noteKey);
  if (!memRedo.has(noteKey)) memRedo.set(noteKey, []);
  let activeStroke = null;
  let activePointerId = null;

  function syncActionState() {
    const has = strokes.length > 0;
    const redo = memRedo.get(noteKey) || [];
    if (undoBtn) undoBtn.disabled = !has;
    if (redoBtn) redoBtn.disabled = redo.length === 0;
    if (clearBtn) clearBtn.disabled = !has;
    if (hint) hint.classList.toggle('hidden', has);
    if (savedBadge) savedBadge.classList.toggle('visible', has);
  }

  function redraw() {
    if (!ctx) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dark = isDarkTheme();
    for (let i = 0; i < strokes.length; i++) {
      drawStroke(ctx, strokes[i], dark);
    }
    if (activeStroke) {
      drawStroke(ctx, activeStroke, dark);
    }
  }

  function getPoint(ev) {
    const rect = canvas.getBoundingClientRect();
    const p = ev.pointerType === 'pen' ? Math.max(0.05, Math.min(1, ev.pressure || 0.5)) : 0.5;
    return [
      Math.round((ev.clientX - rect.left) * 10) / 10,
      Math.round((ev.clientY - rect.top) * 10) / 10,
      Math.round(p * 100) / 100,
    ];
  }

  function onPointerDown(ev) {
    if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
    if (prefs.pencilOnly && ev.pointerType === 'touch') return;
    if (activePointerId !== null) return;

    ev.preventDefault();
    try { canvas.setPointerCapture(ev.pointerId); } catch {}
    activePointerId = ev.pointerId;

    const sz = getSizeSpec(prefs.size);
    const baseWidth = prefs.tool === 'eraser' ? sz.eraser : prefs.tool === 'highlighter' ? sz.hl : sz.pen;
    activeStroke = {
      tool: prefs.tool,
      color: prefs.color,
      baseWidth,
      isPen: ev.pointerType === 'pen',
      points: [getPoint(ev)],
    };
    if (hint) hint.classList.add('hidden');
    redraw();
  }

  function onPointerMove(ev) {
    if (!activeStroke || ev.pointerId !== activePointerId) return;
    ev.preventDefault();
    const events = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [ev];
    for (let i = 0; i < events.length; i++) {
      const pt = getPoint(events[i]);
      const last = activeStroke.points[activeStroke.points.length - 1];
      const dx = pt[0] - last[0];
      const dy = pt[1] - last[1];
      if (dx * dx + dy * dy >= 0.8 || events.length === 1) {
        activeStroke.points.push(pt);
      }
    }
    redraw();
  }

  function finishStroke(ev) {
    if (!activeStroke || (ev && ev.pointerId !== activePointerId)) return;
    if (ev) {
      try { canvas.releasePointerCapture(ev.pointerId); } catch {}
    }
    strokes.push(activeStroke);
    activeStroke = null;
    activePointerId = null;
    memRedo.set(noteKey, []);
    persistStrokes(noteKey, strokes);
    syncActionState();
    redraw();
  }

  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);

  // Prevent Safari iPad two-finger/stylus accidental context menu or selection
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Toolbar bindings
  root.querySelectorAll('[data-sp-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.tool = btn.dataset.spTool;
      savePrefs();
      root.querySelectorAll('[data-sp-tool]').forEach((b) => b.classList.toggle('active', b === btn));
      canvas.dataset.tool = prefs.tool;
    });
  });
  canvas.dataset.tool = prefs.tool;

  root.querySelectorAll('[data-sp-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.color = btn.dataset.spColor;
      if (prefs.tool === 'eraser') {
        prefs.tool = 'pen';
        root.querySelectorAll('[data-sp-tool]').forEach((b) => b.classList.toggle('active', b.dataset.spTool === 'pen'));
        canvas.dataset.tool = 'pen';
      }
      savePrefs();
      root.querySelectorAll('[data-sp-color]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  root.querySelectorAll('[data-sp-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.size = btn.dataset.spSize;
      savePrefs();
      root.querySelectorAll('[data-sp-size]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('spPencilOnlyBtn')?.addEventListener('click', (e) => {
    prefs.pencilOnly = !prefs.pencilOnly;
    savePrefs();
    e.currentTarget.classList.toggle('active', prefs.pencilOnly);
    e.currentTarget.textContent = prefs.pencilOnly ? '🖊️ قلم فقط' : '✋ الكل';
    if (hint) {
      hint.innerHTML = `اكتب خطوات الحل هنا بقلم Apple Pencil أو الفأرة…${prefs.pencilOnly ? '<span>(وضع منع راحة اليد مُفعّل — الكتابة بالقلم فقط)</span>' : ''}`;
    }
  });

  document.getElementById('spPaperBtn')?.addEventListener('click', (e) => {
    const idx = PAPER_STYLES.findIndex((p) => p.id === prefs.paper);
    const next = PAPER_STYLES[(idx + 1) % PAPER_STYLES.length];
    prefs.paper = next.id;
    savePrefs();
    PAPER_STYLES.forEach((p) => stage.classList.remove(`sp-paper-${p.id}`));
    stage.classList.add(`sp-paper-${next.id}`);
    e.currentTarget.textContent = next.icon;
    e.currentTarget.title = `تغيير نمط الورقة (${next.label})`;
  });

  undoBtn?.addEventListener('click', () => {
    if (!strokes.length) return;
    const popped = strokes.pop();
    const redo = memRedo.get(noteKey) || [];
    redo.push(popped);
    memRedo.set(noteKey, redo);
    persistStrokes(noteKey, strokes);
    syncActionState();
    redraw();
  });

  redoBtn?.addEventListener('click', () => {
    const redo = memRedo.get(noteKey) || [];
    if (!redo.length) return;
    const restored = redo.pop();
    memRedo.set(noteKey, redo);
    strokes.push(restored);
    persistStrokes(noteKey, strokes);
    syncActionState();
    redraw();
  });

  clearBtn?.addEventListener('click', () => {
    if (!strokes.length) return;
    strokes = [];
    memRedo.set(noteKey, []);
    persistStrokes(noteKey, strokes);
    syncActionState();
    redraw();
  });

  document.getElementById('spExpandBtn')?.addEventListener('click', (e) => {
    prefs.expanded = !prefs.expanded;
    if (prefs.expanded) prefs.collapsed = false;
    savePrefs();
    root.classList.toggle('is-expanded', prefs.expanded);
    root.classList.remove('is-collapsed');
    e.currentTarget.textContent = prefs.expanded ? '⤡' : '⤢';
    e.currentTarget.title = prefs.expanded ? 'تصغير المساحة' : 'توسيع المساحة';
    requestAnimationFrame(redraw);
  });

  document.getElementById('spCollapseBtn')?.addEventListener('click', () => {
    prefs.collapsed = !prefs.collapsed;
    savePrefs();
    root.classList.toggle('is-collapsed', prefs.collapsed);
    const chev = root.querySelector('.sp-chevron');
    if (chev) chev.textContent = prefs.collapsed ? '▾' : '▴';
    if (!prefs.collapsed) requestAnimationFrame(redraw);
  });

  // Resize & theme observer so ink stays razor sharp
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => redraw());
    ro.observe(stage);
  }
  const themeObserver = new MutationObserver(() => redraw());
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Initial draw
  syncActionState();
  requestAnimationFrame(redraw);
}
