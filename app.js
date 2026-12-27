// GMS GLOBAL Virtual Showroom — UI, inline edit mode (#43724) & 3D studio controller
import { createViewer, BASE_MODELS, STAGE_INFO, SWATCHES, VIEW_NAMES } from './viewer.js';

const STORAGE_KEY = 'gms-showroom-edits-v1';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const state = {
  loaded: false,
  data: null,
  brand: {},
  cars: [],
  overrides: { brand: {}, cars: {} },
  filter: '전체',
  editMode: false,
  viewIndex: -1,
};
let viewer = null;
let lastToast = '';
let toastTimer = 0;
let saveTimer = 0;
let gridRerenderTimer = 0;
let hintTimer = 0;
let resetArmed = false;
let resetTimer = 0;

/* ------------------------------------------------------------------ utils */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const pad2 = (n) => String(n).padStart(2, '0');
const fmtMm = (m) => Math.round(Number(m) * 1000).toLocaleString('en-US');

function showToast(msg) {
  lastToast = msg;
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.overrides)); } catch (e) {}
}
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { persist(); showToast('저장됨'); }, 220);
}
function flushSave() {
  clearTimeout(saveTimer);
  saveTimer = 0;
  persist();
}

function effectiveCar(slug) { return state.cars.find((c) => c.slug === slug); }
function currentCar() { return state.cars[state.viewIndex] || null; }

/* ------------------------------------------------------------------ edit model */
function setEffective(key, val) {
  const parts = String(key).split('.');
  if (parts[0] === 'brand' && parts[1]) {
    state.brand[parts[1]] = val;
    state.overrides.brand[parts[1]] = val;
  } else if (parts[0] === 'car' && parts[1] && parts[2]) {
    const slug = parts[1], field = parts[2];
    const car = effectiveCar(slug);
    if (car) car[field] = val;
    if (!state.overrides.cars[slug]) state.overrides.cars[slug] = {};
    state.overrides.cars[slug][field] = val;
  }
}
function syncDuplicates(key, source, val) {
  $$(`[data-ek="${key}"]`).forEach((o) => {
    if (o !== source && o.textContent !== val) o.textContent = val;
  });
}

function setEditable(el, on) {
  if (on) {
    if (!el.dataset.ek) return;
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    el.classList.add('is-editable');
  } else {
    el.removeAttribute('contenteditable');
    el.removeAttribute('spellcheck');
    el.classList.remove('is-editable');
  }
}
function applyEditable() {
  $$('[data-ek]').forEach((el) => {
    if (state.editMode && el.dataset.ek && el.dataset.ek !== '.') setEditable(el, true);
    else setEditable(el, false);
  });
}

function setEditMode(on) {
  state.editMode = !!on;
  document.body.classList.toggle('editing', state.editMode);
  const label = state.editMode ? '✏️ 편집 모드 ON' : '✏️ 편집 모드';
  [$('#btnEdit'), $('#btnEditViewer')].forEach((b) => {
    if (!b) return;
    b.classList.toggle('on', state.editMode);
    b.setAttribute('aria-pressed', String(state.editMode));
    b.textContent = label;
  });
  const bar = $('#editBar');
  if (bar) bar.hidden = !state.editMode;
  applyEditable();
  if (!state.editMode) {
    resetArmed = false; clearTimeout(resetTimer);
    const rb = $('#btnResetEdits'); if (rb) { rb.textContent = '초기화'; rb.classList.remove('armed'); }
  }
}

/* ------------------------------------------------------------------ rendering: brand / filters / grid */
function renderBrand() {
  $$('[data-ek^="brand."]').forEach((el) => {
    const f = el.dataset.ek.split('.')[1];
    if (f && state.brand[f] != null) el.textContent = state.brand[f];
  });
  document.title = `${state.brand.name || 'GMS GLOBAL'} · 19-Car Virtual Showroom`;
}

function categoryCounts() {
  const counts = { 전체: state.cars.length };
  (state.data.categories || []).forEach((c) => { if (c !== '전체') counts[c] = 0; });
  state.cars.forEach((c) => { counts[c.category] = (counts[c.category] || 0) + 1; });
  return counts;
}
function renderFilters() {
  const nav = $('#filters');
  const counts = categoryCounts();
  const cats = state.data.categories || ['전체'];
  nav.innerHTML = cats.map((c) =>
    `<button class="filter-btn${state.filter === c ? ' on' : ''}" type="button" role="tab" aria-selected="${state.filter === c}" data-cat="${esc(c)}">${esc(c)}<small>${counts[c] || 0}</small></button>`
  ).join('');
  const filtered = state.filter === '전체' ? state.cars : state.cars.filter((c) => c.category === state.filter);
  $('#filterCount').textContent = `${filtered.length}대 표시 중`;
}
function setFilter(cat) {
  state.filter = cat;
  renderFilters();
  renderGrid();
}

function cardHTML(car) {
  const color = car.defaultColorHex || '#888';
  return `
  <article class="card" data-slug="${esc(car.slug)}">
    <button class="thumb-btn" type="button" data-open="${esc(car.slug)}" aria-label="${esc(car.name)} 360° 3D 뷰어 열기">
      <img src="${esc(car.thumbPath)}" alt="${esc(car.name)} 3/4 스튜디오 렌더" width="640" height="400" loading="lazy" decoding="async">
      <span class="chip3d">360° 3D</span>
    </button>
    <div class="card-body">
      <div class="card-top">
        <span class="badge" data-ek="car.${esc(car.slug)}.badge">${esc(car.badge)}</span>
        <span class="year" data-ek="car.${esc(car.slug)}.year">${esc(car.year)}</span>
      </div>
      <h3 class="car-name" data-ek="car.${esc(car.slug)}.name">${esc(car.name)}</h3>
      <p class="car-quote" data-ek="car.${esc(car.slug)}.quote">${esc(car.quote)}</p>
      <div class="card-meta">
        <span class="dot" style="background:${esc(color)}"></span>
        <span class="cat" data-ek="car.${esc(car.slug)}.category">${esc(car.category)}</span>
        <span class="sep">·</span>
        <span class="cname">${esc(car.colorName)}</span>
      </div>
      <button class="open-btn" type="button" data-open="${esc(car.slug)}">3D 스튜디오로 보기 <span aria-hidden="true">→</span></button>
    </div>
  </article>`;
}
function renderGrid() {
  const grid = $('#grid');
  const list = state.filter === '전체' ? state.cars : state.cars.filter((c) => c.category === state.filter);
  grid.innerHTML = list.map(cardHTML).join('');
  applyEditable();
  $('#filterCount').textContent = `${list.length}대 표시 중`;
}
function reRenderAll() {
  renderBrand(); renderFilters(); renderGrid();
}

/* ------------------------------------------------------------------ viewer UI */
function ensureViewer() {
  if (viewer) return viewer;
  viewer = createViewer({
    canvas: $('#gl'),
    container: $('#stage'),
    onLoading: (p) => setLoadingProgress(p),
    onProgress: (p) => setLoadingProgress(p),
    onReady: () => onViewerReady(),
    onError: (err) => showViewerError(err),
    onStageCredit: (txt) => {
      const el = $('#vStageCredit');
      if (el) el.textContent = txt;
    },
  });
  return viewer;
}

function setLoadingProgress(p) {
  const pct = Math.max(0, Math.min(100, Math.round((p || 0) * 100)));
  const bar = $('#vLoadBar'); const msg = $('#vLoadMsg');
  if (bar) bar.style.width = pct + '%';
  if (msg) msg.textContent = pct >= 100 ? '3D 모델 준비 중…' : `3D 모델 불러오는 중… ${pct}%`;
}
function showLoading(car) {
  const ld = $('#vLoading');
  ld.hidden = false; ld.classList.remove('hide');
  $('#vLoadBar').style.width = '0%';
  $('#vLoadMsg').textContent = '3D 모델 불러오는 중…';
  $('#vLoadingName').textContent = `GMS · ${car ? car.name : ''}`;
  $('#vError').hidden = true;
  setLoadingProgress(0);
}
function hideLoading() {
  const ld = $('#vLoading');
  ld.classList.add('hide');
  setTimeout(() => { if (ld.classList.contains('hide')) ld.hidden = true; }, 500);
}
function showViewerError(err) {
  $('#vLoading').hidden = true;
  const e = $('#vError');
  e.hidden = false;
  $('#vErrMsg').textContent = '네트워크 상태를 확인하고 다시 시도해 주세요. (' + String((err && err.message) || err || '').slice(0, 120) + ')';
}
function onViewerReady() {
  setLoadingProgress(1);
  hideLoading();
  const hint = $('#vHint');
  hint.classList.add('show');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hint.classList.remove('show'), 4200);
}

function renderSwatches(car) {
  const wrap = $('#swatches');
  const defHex = (car.defaultColorHex || '#888888').toLowerCase();
  const list = [{ hex: car.defaultColorHex, name: car.colorName, def: true }].concat(
    SWATCHES.filter((s) => s.hex.toLowerCase() !== defHex)
  );
  wrap.innerHTML = list.map((s) =>
    `<button class="swatch${s.def ? ' def' : ''}" type="button" data-hex="${esc(s.hex)}" data-name="${esc(s.name)}" title="${esc(s.name)}" aria-label="${esc(s.name)}" aria-pressed="false" style="--c:${esc(s.hex)}"><span></span></button>`
  ).join('');
  $('#swatchName').textContent = car.colorName;
  markSwatch(car.defaultColorHex);
}
function markSwatch(hex) {
  const h = String(hex || '').toLowerCase();
  $$('#swatches .swatch').forEach((b) => {
    const on = b.dataset.hex.toLowerCase() === h;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
function markPreset(view) {
  $$('#presets .pill').forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
function setLightUI() {
  const mode = viewer ? viewer.getStage() : 'studio';
  const btn = $('#btnLight');
  const on = mode === 'mood';
  btn.classList.toggle('on', on);
  btn.setAttribute('aria-pressed', String(on));
  $('#btnLightLabel').textContent = STAGE_INFO[mode].label;
  $('#vStageCredit').textContent = STAGE_INFO[mode].credit;
}

function updateViewerCarUI(car) {
  if (!car) return;
  const i = state.cars.indexOf(car);
  $('#vIndex').textContent = `${pad2(i + 1)} / ${pad2(state.cars.length)}`;
  const setEk = (el, field, val) => { el.dataset.ek = `car.${car.slug}.${field}`; el.textContent = val; };
  setEk($('#vName'), 'name', car.name);
  setEk($('#vBadge'), 'badge', car.badge);
  setEk($('#vCat'), 'category', car.category);
  setEk($('#vYear'), 'year', car.year);
  setEk($('#vDesc'), 'description', car.description);
  setEk($('#vQuote'), 'quote', car.quote);
  $('#vPlate').textContent = car.plateText || `GMS · ${car.name}`;
  const d = car.dims || {};
  $('#dL').textContent = fmtMm(d.L || 0);
  $('#dW').textContent = fmtMm(d.W || 0);
  $('#dH').textContent = fmtMm(d.H || 0);
  $('#dB').textContent = fmtMm(d.wheelbase || 0);
  const dl = $('#btnDownload');
  dl.href = car.modelPath;
  dl.setAttribute('download', `GMS-${car.slug}.glb`);
  const poster = $('#stagePoster');
  poster.src = car.thumbPath;
  renderSwatches(car);
  markPreset('q_front');
  const base = BASE_MODELS[car.baseModel];
  $('#vCredit').textContent = base ? base.credit : '';
  $('#vStageCredit').textContent = STAGE_INFO[viewer ? viewer.getStage() : 'studio'].credit;
  applyEditable();
}

function openViewer(slug) {
  const idx = state.cars.findIndex((c) => c.slug === slug);
  if (idx < 0) return;
  state.viewIndex = idx;
  const car = state.cars[idx];
  const v = ensureViewer();
  const viewerEl = $('#viewer');
  viewerEl.hidden = false;
  viewerEl.setAttribute('aria-hidden', 'false');
  document.body.classList.add('viewer-open');
  v.resize();
  updateViewerCarUI(car);
  window.__VIEWER_READY__ = false;
  showLoading(car);
  v.setAutoRotate(false);
  const spin = $('#btnSpin'); spin.classList.remove('on'); spin.setAttribute('aria-pressed', 'false');
  setLightUI();
  v.open(car);
}

function switchToCar(idx) {
  if (!state.cars.length) return;
  const n = state.cars.length;
  state.viewIndex = ((idx % n) + n) % n;
  const car = state.cars[state.viewIndex];
  const v = ensureViewer();
  updateViewerCarUI(car);
  window.__VIEWER_READY__ = false;
  showLoading(car);
  v.open(car);
}

function closeViewer() {
  if (viewer) viewer.close();
  const viewerEl = $('#viewer');
  viewerEl.hidden = true;
  viewerEl.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('viewer-open');
  window.__VIEWER_READY__ = false;
  // reflect any text edits made inside the viewer back into the gallery
  renderBrand(); renderFilters(); renderGrid();
}

/* ------------------------------------------------------------------ edit exports */
function exportData() {
  return {
    brand: {
      name: state.brand.name,
      subtitle: state.brand.subtitle,
      slogan: state.brand.slogan,
      footerQuote: state.brand.footerQuote,
    },
    categories: state.data.categories,
    cars: state.cars.map((c) => ({
      slug: c.slug,
      name: c.name,
      badge: c.badge,
      category: c.category,
      year: /^\d+$/.test(String(c.year).trim()) ? Number(String(c.year).trim()) : c.year,
      defaultColorHex: c.defaultColorHex,
      colorName: c.colorName,
      paintFinish: c.paintFinish,
      accentHex: c.accentHex,
      wheelAccentHex: c.wheelAccentHex,
      plateText: c.plateText,
      baseModel: c.baseModel,
      dims: c.dims,
      description: c.description,
      quote: c.quote,
      modelPath: c.modelPath,
      thumbPath: c.thumbPath,
    })),
  };
}

async function copyJson() {
  const text = JSON.stringify(exportData(), null, 2);
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; }
  } catch (e) { ok = false; }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch (e) { ok = false; }
  }
  showToast(ok ? 'JSON 복사됨' : '복사에 실패했어요');
}

function downloadJson() {
  const blob = new Blob([JSON.stringify(exportData(), null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'cars.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast('cars.json 다운로드됨');
}

function doReset() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  state.overrides = { brand: {}, cars: {} };
  state.brand = { ...state.data.brand };
  state.cars = state.data.cars.map((c) => ({ ...c }));
  clearTimeout(saveTimer);
  reRenderAll();
  if (viewer && state.viewIndex >= 0 && !$('#viewer').hidden) updateViewerCarUI(currentCar());
  showToast('초기화됨');
}

/* ------------------------------------------------------------------ events */
function bindEvents() {
  // header edit toggles
  $('#btnEdit').addEventListener('click', () => setEditMode(!state.editMode));
  $('#btnEditViewer').addEventListener('click', () => setEditMode(!state.editMode));
  $('#brandHome').addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // filters
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('.filter-btn');
    if (b) setFilter(b.dataset.cat);
  });

  // gallery click → open viewer (buttons only, editable text keeps its own click)
  $('#grid').addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) openViewer(open.dataset.open);
  });

  // viewer: close / prev / next
  $('#btnClose').addEventListener('click', closeViewer);
  $('#btnPrev').addEventListener('click', () => switchToCar(state.viewIndex - 1));
  $('#btnNext').addEventListener('click', () => switchToCar(state.viewIndex + 1));
  $('#btnRetry').addEventListener('click', () => { const c = currentCar(); if (c) openViewer(c.slug); });

  // camera presets
  $('#presets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b || !viewer) return;
    viewer.setView(b.dataset.view);
    markPreset(b.dataset.view);
    $('#vHint').classList.remove('show');
  });
  // canvas double-tap reset should re-highlight the active preset (same view) — no-op needed

  // turntable
  $('#btnSpin').addEventListener('click', () => {
    if (!viewer) return;
    const on = !viewer.isAutoRotate();
    viewer.setAutoRotate(on);
    $('#btnSpin').classList.toggle('on', on);
    $('#btnSpin').setAttribute('aria-pressed', String(on));
  });
  // stage / lighting toggle
  $('#btnLight').addEventListener('click', () => {
    if (!viewer) return;
    const next = viewer.getStage() === 'studio' ? 'mood' : 'studio';
    viewer.setStage(next);
    setLightUI();
  });
  // swatches
  $('#swatches').addEventListener('click', (e) => {
    const b = e.target.closest('.swatch');
    if (!b || !viewer) return;
    const hex = b.dataset.hex;
    viewer.applyPaint(hex);
    markSwatch(hex);
    $('#swatchName').textContent = b.dataset.name;
  });

  // edit toolbar
  $('#btnCopyJson').addEventListener('click', copyJson);
  $('#btnDownloadJson').addEventListener('click', downloadJson);
  $('#btnResetEdits').addEventListener('click', () => {
    const btn = $('#btnResetEdits');
    if (!resetArmed) {
      resetArmed = true;
      btn.textContent = '한 번 더 누르면 초기화';
      btn.classList.add('armed');
      showToast('한 번 더 누르면 초기화됩니다');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetArmed = false; btn.textContent = '초기화'; btn.classList.remove('armed');
      }, 3200);
      return;
    }
    clearTimeout(resetTimer); resetArmed = false;
    btn.textContent = '초기화'; btn.classList.remove('armed');
    doReset();
  });

  // inline editing (event delegation)
  document.addEventListener('input', (e) => {
    const el = e.target.closest && e.target.closest('[data-ek]');
    if (!el || !state.editMode) return;
    const key = el.dataset.ek;
    if (!key) return;
    const val = el.textContent.replace(/\u200B/g, '');
    setEffective(key, val);
    syncDuplicates(key, el, val);
    scheduleSave();
  });
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest && e.target.closest('[data-ek]');
    if (el && state.editMode) {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); return; }
      if (e.key === 'Escape') { el.blur(); return; }
    }
    if ($('#viewer').hidden) return;
    if (e.key === 'Escape') { closeViewer(); }
    else if (e.key === 'ArrowLeft' && !isEditingTarget(e.target)) { switchToCar(state.viewIndex - 1); }
    else if (e.key === 'ArrowRight' && !isEditingTarget(e.target)) { switchToCar(state.viewIndex + 1); }
  });
  document.addEventListener('paste', (e) => {
    const el = e.target.closest && e.target.closest('[data-ek]');
    if (!el || !state.editMode) return;
    e.preventDefault();
    const text = ((e.clipboardData || window.clipboardData).getData('text/plain') || '').replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertText', false, text);
  });
  document.addEventListener('focusout', (e) => {
    const el = e.target.closest && e.target.closest('[data-ek]');
    if (!el || !state.editMode) return;
    flushSave();
    // re-render the gallery after the click that caused the blur has completed
    if (el.closest('#grid')) {
      clearTimeout(gridRerenderTimer);
      gridRerenderTimer = setTimeout(() => { renderFilters(); renderGrid(); }, 260);
    }
  });

  // header height → CSS var (sticky filter bar sits right below)
  const setHeaderVar = () => {
    const h = $('#siteHeader').offsetHeight || 64;
    document.documentElement.style.setProperty('--header-h', h + 'px');
  };
  setHeaderVar();
  window.addEventListener('resize', setHeaderVar);
  window.addEventListener('orientationchange', () => setTimeout(setHeaderVar, 150));
}
function isEditingTarget(t) {
  return !!(t && t.closest && t.closest('[contenteditable="true"], [contenteditable="plaintext-only"], input, textarea'));
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  bindEvents();
  try { if (new URLSearchParams(location.search).get('thumb') === '1') document.body.classList.add('bare'); } catch (e) {}
  try {
    const res = await fetch('data/cars.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('cars.json HTTP ' + res.status);
    const data = await res.json();
    state.data = data;
    let ov = null;
    try { ov = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { ov = null; }
    if (ov && typeof ov === 'object') {
      state.overrides = {
        brand: (ov.brand && typeof ov.brand === 'object') ? ov.brand : {},
        cars: (ov.cars && typeof ov.cars === 'object') ? ov.cars : {},
      };
    }
    state.brand = { ...data.brand, ...state.overrides.brand };
    state.cars = data.cars.map((c) => ({ ...c, ...(state.overrides.cars[c.slug] || {}) }));
    state.loaded = true;
    reRenderAll();
    applyEditable();
    window.__SHOWROOM_LOADED__ = true;
  } catch (err) {
    const grid = $('#grid');
    if (grid) grid.innerHTML = `<p style="color:#ffc9b8">차량 데이터를 불러오지 못했어요. (${esc(err.message)})</p>`;
    window.__SHOWROOM_ERROR__ = String(err && err.message || err);
  }
}

/* ------------------------------------------------------------------ test / automation hooks */
window.__SHOWROOM__ = {
  open: (slug) => openViewer(slug),
  close: () => closeViewer(),
  next: () => switchToCar(state.viewIndex + 1),
  prev: () => switchToCar(state.viewIndex - 1),
  setEdit: (on) => setEditMode(on),
  isEditing: () => state.editMode,
  setFilter: (cat) => setFilter(cat),
  resetEdits: () => doReset(),
  exportData: () => exportData(),
  cars: () => state.cars.map((c) => ({ slug: c.slug, name: c.name, category: c.category, year: c.year, thumbPath: c.thumbPath })),
  viewer: () => viewer,
  getState: () => ({
    loaded: state.loaded, filter: state.filter, editMode: state.editMode,
    viewerOpen: !$('#viewer').hidden, slug: currentCar() ? currentCar().slug : null,
    index: state.viewIndex, toast: lastToast,
    viewer: viewer ? viewer.getState() : null,
  }),
};

boot();
