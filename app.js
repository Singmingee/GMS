// GMS GLOBAL Photoreal Concept Gallery — gallery, showcase modal (실사 화보 + 스케치 비교 + lazy 3D), inline edit mode
// The Three.js 3D engine (viewer.js) is imported on demand ONLY when the 3D 베이스 뷰어 tab is opened.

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
  idx: -1,             // showcase current car index
  view: 'front',       // 'front' | 'rear' photo
  tab: 'photo',        // 'photo' | '3d'
  compare: false,
  split: 50,           // % width of the sketch pane in compare mode
  lightbox: null,      // 'photo' | 'sketch' | null
};

let viewer = null;       // 3D viewer instance (lazy)
let viewerMod = null;    // dynamically imported ./viewer.js module
let viewerInitPromise = null;
let photoToken = 0;
let lastToast = '';
let toastTimer = 0;
let saveTimer = 0;
let gridRerenderTimer = 0;
let hintTimer = 0;
let swipeHintTimer = 0;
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
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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
function currentCar() { return state.cars[state.idx] || null; }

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
  document.title = `${state.brand.name || 'GMS GLOBAL'} · Photoreal Concept Gallery`;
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
  const thumb = car.thumbPath || `thumbs/${car.slug}.jpg`;
  return `
  <article class="card" data-slug="${esc(car.slug)}">
    <button class="thumb-btn" type="button" data-open="${esc(car.slug)}" aria-label="${esc(car.name)} 실사 화보 · 스케치 비교 열기">
      <img src="${esc(thumb)}" alt="${esc(car.name)} 실사 스튜디오 화보" width="640" height="360" loading="lazy" decoding="async">
      <span class="chip-photo">실사 화보 · <b>스케치 비교</b></span>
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
      <button class="open-btn" type="button" data-open="${esc(car.slug)}">화보 · 스케치 보기 <span aria-hidden="true">→</span></button>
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

/* ================================================================== SHOWCASE */
function photoUrl(car, view) {
  return view === 'rear' ? (car.photoRear || car.thumbPath) : (car.photoFront || car.thumbPath);
}
function photoDownloadUrl(car, view) {
  return view === 'rear' ? (car.photoRearJpg || car.photoRear || car.thumbPath) : (car.photoFrontJpg || car.photoFront || car.thumbPath);
}
function sketchHalfUrl(car, view) {
  return view === 'rear' ? (car.sketchRear || car.sketch) : (car.sketchFront || car.sketch);
}

let displayToken = 0;
function showPhoto(url, alt) {
  const token = ++displayToken;
  const ph = $('#scPhoto');
  const bg = $('#scPhotoBg');
  const pre = new Image();
  pre.onload = () => {
    if (token !== displayToken) return;
    ph.classList.add('fading');
    requestAnimationFrame(() => {
      ph.src = url; bg.src = url; ph.alt = alt || '';
      const clear = () => ph.classList.remove('fading');
      ph.onload = clear;
      setTimeout(clear, 240);
    });
  };
  pre.onerror = () => {
    if (token !== displayToken) return;
    ph.src = url; bg.src = url; ph.alt = alt || '';
    ph.classList.remove('fading');
  };
  pre.src = url;
}

function updateInfoUI(car) {
  if (!car) return;
  const i = state.idx;
  $('#scIndex').textContent = `${pad2(i + 1)} / ${pad2(state.cars.length)}`;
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
  $('#vColorDot').style.background = car.defaultColorHex || '#888';
  $('#vColorName').textContent = car.colorName || '';

  // photo tab
  $('#scSaveFront').href = car.photoFrontJpg || car.photoFront || '#';
  $('#scSaveFront').setAttribute('download', `GMS-${car.slug}_front.jpg`);
  $('#scSaveRear').href = car.photoRearJpg || car.photoRear || '#';
  $('#scSaveRear').setAttribute('download', `GMS-${car.slug}_rear.jpg`);
  const sk = $('#sideSketchImg');
  sk.src = car.sketch || car.sketchFront || '';
  sk.alt = `${car.name} 원본 공책 스케치`;
  const skDl = $('#scSaveSketch');
  skDl.href = car.sketch || '#';
  skDl.setAttribute('download', `GMS-${car.slug}_sketch.jpg`);

  // 3D tab bits that are safe without the module
  $('#stagePoster').src = car.photoFront || car.thumbPath || '';
  const dl = $('#btnDownload');
  dl.href = car.modelPath || '#';
  dl.setAttribute('download', `GMS-${car.slug}.glb`);
  applyEditable();
}

function updateViewer3DUI(car) {
  if (!car || !viewerMod) return;
  const base = viewerMod.BASE_MODELS ? viewerMod.BASE_MODELS[car.baseModel] : null;
  $('#vCredit').textContent = base ? base.credit : '';
  if (viewerMod.STAGE_INFO) {
    const mode = viewer ? viewer.getStage() : 'studio';
    $('#vStageCredit').textContent = viewerMod.STAGE_INFO[mode].credit;
  }
  if (viewerMod.SWATCHES) renderSwatches(car);
  markPreset('q_front');
}

function updateShowcaseUI(opts = {}) {
  const car = currentCar();
  if (!car) return;
  updateInfoUI(car);
  // photo + view segment
  $$('#scViewSeg .seg-btn').forEach((b) => {
    const on = b.dataset.photoView === state.view;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (!opts.keepPhoto) showPhoto(photoUrl(car, state.view), `${car.name} 실사 스튜디오 화보 · ${state.view === 'rear' ? '뒤 3/4' : '앞 3/4'}`);
  // compare overlay
  if (state.compare) updateCompareSources(car);
  // 3D
  updateViewer3DUI(car);
  if (state.tab === '3d' && viewer) {
    window.__VIEWER_READY__ = false;
    showLoading(car);
    try { viewer.open(car); } catch (e) { showViewerError(e); }
  }
}

function setPhotoView(view) {
  if (view !== 'front' && view !== 'rear') return;
  if (state.view === view) return;
  state.view = view;
  const car = currentCar();
  if (!car) return;
  $$('#scViewSeg .seg-btn').forEach((b) => {
    const on = b.dataset.photoView === view;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (!state.compare) showPhoto(photoUrl(car, view), `${car.name} 실사 스튜디오 화보 · ${view === 'rear' ? '뒤 3/4' : '앞 3/4'}`);
  else updateCompareSources(car);
}

/* ---------------- compare slider ---------------- */
function updateCompareSources(car) {
  const photo = photoUrl(car, state.view);
  const sketch = sketchHalfUrl(car, state.view);
  $('#cmpPhoto').src = photo;
  $('#cmpBg').src = photo;
  $('#cmpPhoto').alt = `${car.name} 실사 화보`;
  $('#cmpSketch').src = sketch;
  $('#cmpSketchBg').src = sketch;
  $('#cmpSketch').alt = `${car.name} 원본 스케치`;
  applySplit();
}
function applySplit() {
  const cmp = $('#cmp');
  if (!cmp) return;
  cmp.style.setProperty('--split', state.split.toFixed(2) + '%');
  const h = $('#cmpHandle');
  if (h) h.setAttribute('aria-valuenow', String(Math.round(state.split)));
}
function setCompare(on) {
  state.compare = !!on;
  const cmp = $('#cmp');
  const btn = $('#scCompareBtn');
  document.body.classList.toggle('comparing', state.compare);
  cmp.hidden = !state.compare;
  if (btn) {
    btn.classList.toggle('on', state.compare);
    btn.setAttribute('aria-pressed', String(state.compare));
    btn.textContent = state.compare ? '✕ 화보로 돌아가기' : '✎ 원본 스케치 비교';
  }
  if (state.compare) {
    const car = currentCar();
    if (car) updateCompareSources(car);
    applySplit();
    $('#scSwipeHint').classList.remove('show');
  } else {
    const car = currentCar();
    if (car) showPhoto(photoUrl(car, state.view), `${car.name} 실사 스튜디오 화보`);
  }
}
function attachCompareDrag() {
  const cmp = $('#cmp');
  let dragging = false;
  const updateFromEvent = (e) => {
    const r = cmp.getBoundingClientRect();
    if (!r.width) return;
    const f = (e.clientX - r.left) / r.width;       // 0..1 from left
    state.split = clamp((1 - f) * 100, 8, 92);       // sketch pane is anchored right
    applySplit();
  };
  cmp.addEventListener('pointerdown', (e) => {
    if (!state.compare) return;
    dragging = true;
    try { cmp.setPointerCapture(e.pointerId); } catch (err) {}
    updateFromEvent(e);
    e.preventDefault();
  });
  cmp.addEventListener('pointermove', (e) => { if (dragging) updateFromEvent(e); });
  const stop = (e) => { dragging = false; try { cmp.releasePointerCapture(e.pointerId); } catch (err) {} };
  cmp.addEventListener('pointerup', stop);
  cmp.addEventListener('pointercancel', stop);

  const handle = $('#cmpHandle');
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { state.split = clamp(state.split + 5, 8, 92); applySplit(); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'ArrowRight') { state.split = clamp(state.split - 5, 8, 92); applySplit(); e.preventDefault(); e.stopPropagation(); }
  });
}

/* ---------------- showcase open / close / navigate ---------------- */
function openShowcase(slug) {
  const idx = state.cars.findIndex((c) => c.slug === slug);
  if (idx < 0) return;
  state.idx = idx;
  state.view = 'front';
  state.compare = false;
  state.split = 50;
  const sc = $('#showcase');
  sc.hidden = false;
  sc.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  document.body.classList.remove('comparing');
  $('#cmp').hidden = true;
  const btn = $('#scCompareBtn');
  btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); btn.textContent = '✎ 원본 스케치 비교';
  applySplit();
  updateShowcaseUI();
  if (state.tab === 'photo') applyTabUI();
  flashSwipeHint();
  window.scrollTo(0, 0);
}
function closeShowcase() {
  closeLightbox();
  const sc = $('#showcase');
  sc.hidden = true;
  sc.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open', 'comparing');
  if (viewer) { try { viewer.close(); } catch (e) {} }
  window.__VIEWER_READY__ = false;
  // reflect any edits made inside the showcase back into the gallery
  renderBrand(); renderFilters(); renderGrid();
}
function stepCar(delta) {
  if (state.idx < 0 || !state.cars.length) return;
  const n = state.cars.length;
  state.idx = ((state.idx + delta) % n + n) % n;
  state.view = 'front';
  updateShowcaseUI();
  flashSwipeHint();
}
function flashSwipeHint() {
  const el = $('#scSwipeHint');
  if (!el || state.compare || state.tab !== 'photo') return;
  el.classList.add('show');
  clearTimeout(swipeHintTimer);
  swipeHintTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ---------------- tabs: 실사 화보 ↔ 3D 베이스 뷰어 ---------------- */
function applyTabUI() {
  const isPhoto = state.tab === 'photo';
  $$('.sc-tab').forEach((b) => {
    const on = b.dataset.tab === state.tab;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  });
  $('#photoWrap').hidden = !isPhoto;
  $('#scBottom').hidden = !isPhoto;
  $('#scZoom').hidden = !isPhoto;
  $('#photoPanel').hidden = !isPhoto;
  $('#threePanel').hidden = isPhoto;
  $('#stage').hidden = isPhoto;
  if (!isPhoto) $('#scSwipeHint').classList.remove('show');
}
async function setTab(tab) {
  if (tab !== 'photo' && tab !== '3d') return;
  if (state.tab === tab && (tab === 'photo' || viewer)) { applyTabUI(); return; }
  state.tab = tab;
  applyTabUI();
  const car = currentCar();
  if (tab === '3d') {
    await ensureViewer3D();
    if (!car || !viewer) return;
    viewer.resize();
    updateViewer3DUI(car);
    window.__VIEWER_READY__ = false;
    showLoading(car);
    setLightUI();
    const spin = $('#btnSpin'); spin.classList.remove('on'); spin.setAttribute('aria-pressed', 'false');
    viewer.setAutoRotate(false);
    try { viewer.open(car); } catch (e) { showViewerError(e); }
  } else {
    if (viewer) { try { viewer.close(); } catch (e) {} }
    window.__VIEWER_READY__ = false;
    const c = currentCar();
    if (c) showPhoto(photoUrl(c, state.view), `${c.name} 실사 스튜디오 화보`);
  }
}

/* ---------------- lazy 3D viewer ---------------- */
function ensureViewer3D() {
  if (viewer) return Promise.resolve(viewer);
  if (viewerInitPromise) return viewerInitPromise;
  const car = currentCar();
  $('#vError').hidden = true;
  if (car) showLoading(car);
  viewerInitPromise = (async () => {
    try {
      const mod = await import('./viewer.js');
      viewerMod = mod;
      viewer = mod.createViewer({
        canvas: $('#gl'),
        container: $('#stage'),
        onLoading: (p) => setLoadingProgress(p),
        onProgress: (p) => setLoadingProgress(p),
        onReady: () => onViewerReady(),
        onError: (err) => showViewerError(err),
        onStageCredit: (txt) => { const el = $('#vStageCredit'); if (el) el.textContent = txt; },
      });
      if (car) updateViewer3DUI(car);
      window.__3D_READY__ = true;
      return viewer;
    } catch (err) {
      viewerInitPromise = null;
      window.__3D_ERROR__ = String((err && err.message) || err);
      showViewerError(err);
      return null;
    }
  })();
  return viewerInitPromise;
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
  $('#vErrMsg').textContent = '네트워크 상태를 확인하고 다시 시도해 주세요. (' + String((err && err.message) || err || '').slice(0, 140) + ')';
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
  if (!viewerMod || !viewerMod.SWATCHES) return;
  const defHex = (car.defaultColorHex || '#888888').toLowerCase();
  const list = [{ hex: car.defaultColorHex, name: car.colorName, def: true }].concat(
    viewerMod.SWATCHES.filter((s) => s.hex.toLowerCase() !== defHex)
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
  if (!viewer || !viewerMod) return;
  const mode = viewer.getStage();
  const btn = $('#btnLight');
  const on = mode === 'mood';
  btn.classList.toggle('on', on);
  btn.setAttribute('aria-pressed', String(on));
  $('#btnLightLabel').textContent = viewerMod.STAGE_INFO[mode].label;
  $('#vStageCredit').textContent = viewerMod.STAGE_INFO[mode].credit;
}

/* ---------------- lightbox (tap-to-zoom) ---------------- */
function openLightbox(kind) {
  const car = currentCar();
  if (!car) return;
  state.lightbox = kind;
  const img = $('#lbImg');
  const lb = $('#lightbox');
  const view = $('#lbView');
  view.classList.remove('zoomed');
  $('#lbZoom').classList.remove('on');
  $('#lbZoom').setAttribute('aria-pressed', 'false');
  $('#lbZoom').textContent = '1× 확대';
  if (kind === 'sketch') {
    img.src = car.sketch || car.sketchFront || '';
    img.alt = `${car.name} 원본 공책 스케치`;
    $('#lbTitle').textContent = `GMS · ${car.name} — 원본 공책 스케치`;
    $('#lbDownload').href = car.sketch || '#';
    $('#lbDownload').setAttribute('download', `GMS-${car.slug}_sketch.jpg`);
  } else {
    img.src = photoUrl(car, state.view);
    img.alt = `${car.name} 실사 화보`;
    $('#lbTitle').textContent = `GMS · ${car.name} — 실사 화보 (${state.view === 'rear' ? '뒤 3/4' : '앞 3/4'})`;
    $('#lbDownload').href = photoDownloadUrl(car, state.view);
    $('#lbDownload').setAttribute('download', `GMS-${car.slug}_${state.view}.jpg`);
  }
  lb.hidden = false;
}
function closeLightbox() {
  if (!state.lightbox) { const lb = $('#lightbox'); if (lb) lb.hidden = true; return; }
  state.lightbox = null;
  const lb = $('#lightbox');
  lb.hidden = true;
  $('#lbView').classList.remove('zoomed');
}
function toggleLightboxZoom(originEvent) {
  const view = $('#lbView');
  const img = $('#lbImg');
  const btn = $('#lbZoom');
  const zoomed = view.classList.toggle('zoomed');
  if (zoomed && originEvent) {
    const r = img.getBoundingClientRect();
    const ox = clamp(((originEvent.clientX - r.left) / Math.max(r.width, 1)) * 100, 5, 95);
    const oy = clamp(((originEvent.clientY - r.top) / Math.max(r.height, 1)) * 100, 5, 95);
    view.style.setProperty('--ox', ox.toFixed(1) + '%');
    view.style.setProperty('--oy', oy.toFixed(1) + '%');
  }
  btn.classList.toggle('on', zoomed);
  btn.setAttribute('aria-pressed', String(zoomed));
  btn.textContent = zoomed ? '1× 원래대로' : '1× 확대';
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
      photoFront: c.photoFront,
      photoRear: c.photoRear,
      photoFrontJpg: c.photoFrontJpg,
      photoRearJpg: c.photoRearJpg,
      sketch: c.sketch,
      sketchFront: c.sketchFront,
      sketchRear: c.sketchRear,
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
  if (!$('#showcase').hidden && currentCar()) updateShowcaseUI({ keepPhoto: true });
  showToast('초기화됨');
}

/* ------------------------------------------------------------------ events */
function isEditingTarget(t) {
  return !!(t && t.closest && t.closest('[contenteditable="true"], [contenteditable="plaintext-only"], input, textarea'));
}

function attachPhotoGestures() {
  const wrap = $('#photoWrap');
  let sx = 0, sy = 0, moved = false, tracking = false;
  wrap.addEventListener('pointerdown', (e) => {
    if (state.compare || state.tab !== 'photo') return;
    if (e.target.closest('button, a, #cmp, .sc-bottom')) return;
    tracking = true; moved = false; sx = e.clientX; sy = e.clientY;
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) moved = true;
  });
  wrap.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    if (e.target.closest('button, a, #cmp, .sc-bottom')) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      setPhotoView(dx < 0 ? 'rear' : 'front');
      flashSwipeHint();
    } else if (!moved && e.target === $('#scPhoto')) {
      openLightbox('photo');
    }
  });
  wrap.addEventListener('pointercancel', () => { tracking = false; });
}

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

  // open showcase from gallery cards / hero feature (editable text keeps its own click in edit mode)
  document.addEventListener('click', (e) => {
    if (state.editMode && e.target.closest('[data-ek]')) return;
    const open = e.target.closest('[data-open]');
    if (!open) return;
    e.preventDefault();
    openShowcase(open.dataset.open);
  });

  // showcase top bar
  $('#scClose').addEventListener('click', closeShowcase);
  $('#scPrev').addEventListener('click', () => stepCar(-1));
  $('#scNext').addEventListener('click', () => stepCar(1));

  // photo view segment
  $('#scViewSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo-view]');
    if (b) setPhotoView(b.dataset.photoView);
  });
  // compare toggle
  $('#scCompareBtn').addEventListener('click', () => setCompare(!state.compare));
  // zoom button
  $('#scZoom').addEventListener('click', () => openLightbox('photo'));
  // sketch card
  $('#openSketchFull').addEventListener('click', () => openLightbox('sketch'));

  // tabs
  $$('.sc-tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

  // 3D controls (work once the viewer is loaded)
  $('#btnRetry').addEventListener('click', () => {
    const c = currentCar();
    if (!c) return;
    if (viewer) { showLoading(c); window.__VIEWER_READY__ = false; viewer.open(c); }
    else ensureViewer3D().then((v) => { if (v) { v.resize(); showLoading(c); v.open(c); } });
  });
  $('#presets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b || !viewer) return;
    viewer.setView(b.dataset.view);
    markPreset(b.dataset.view);
    $('#vHint').classList.remove('show');
  });
  $('#btnSpin').addEventListener('click', () => {
    if (!viewer) return;
    const on = !viewer.isAutoRotate();
    viewer.setAutoRotate(on);
    $('#btnSpin').classList.toggle('on', on);
    $('#btnSpin').setAttribute('aria-pressed', String(on));
  });
  $('#btnLight').addEventListener('click', () => {
    if (!viewer) return;
    const next = viewer.getStage() === 'studio' ? 'mood' : 'studio';
    viewer.setStage(next);
    setLightUI();
  });
  $('#swatches').addEventListener('click', (e) => {
    const b = e.target.closest('.swatch');
    if (!b || !viewer) return;
    const hex = b.dataset.hex;
    viewer.applyPaint(hex);
    markSwatch(hex);
    $('#swatchName').textContent = b.dataset.name;
  });

  // lightbox
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbZoom').addEventListener('click', (e) => toggleLightboxZoom(null));
  $('#lbView').addEventListener('click', (e) => {
    const view = $('#lbView');
    if (view.classList.contains('zoomed')) { toggleLightboxZoom(null); return; }
    if (e.target === $('#lbImg')) { toggleLightboxZoom(e); }
    else if (e.target === view) { closeLightbox(); }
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

  // inline editing (delegated)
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
    const el = e.target && e.target.closest && e.target.closest('[data-ek]');
    if (el && state.editMode) {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); return; }
      if (e.key === 'Escape') { el.blur(); return; }
    }
    if (e.defaultPrevented) return;
    if (state.lightbox) {
      if (e.key === 'Escape') {
        if ($('#lbView').classList.contains('zoomed')) toggleLightboxZoom(null);
        else closeLightbox();
      }
      return;
    }
    if ($('#showcase').hidden) return;
    if (e.key === 'Escape') { closeShowcase(); }
    else if (e.key === 'ArrowLeft' && !isEditingTarget(e.target)) { stepCar(-1); }
    else if (e.key === 'ArrowRight' && !isEditingTarget(e.target)) { stepCar(1); }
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
    showToast('저장됨');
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

  window.addEventListener('resize', () => {
    if (viewer && state.tab === '3d') { try { viewer.resize(); } catch (e) {} }
  });

  attachCompareDrag();
  attachPhotoGestures();
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  bindEvents();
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
  open: (slug) => openShowcase(slug),
  close: () => closeShowcase(),
  next: () => stepCar(1),
  prev: () => stepCar(-1),
  setEdit: (on) => setEditMode(on),
  isEditing: () => state.editMode,
  setFilter: (cat) => setFilter(cat),
  resetEdits: () => doReset(),
  exportData: () => exportData(),
  cars: () => state.cars.map((c) => ({ slug: c.slug, name: c.name, category: c.category, year: c.year, thumbPath: c.thumbPath, photoFront: c.photoFront, photoRear: c.photoRear })),
  viewer: () => viewer,
  setTab: (tab) => setTab(tab),
  setView: (v) => setPhotoView(v),
  setCompare: (on) => setCompare(on),
  setSplit: (v) => { state.split = clamp(Number(v) || 50, 8, 92); applySplit(); },
  openLightbox: (kind) => openLightbox(kind),
  closeLightbox: () => closeLightbox(),
  getState: () => ({
    loaded: state.loaded, filter: state.filter, editMode: state.editMode,
    showcaseOpen: !$('#showcase').hidden, slug: currentCar() ? currentCar().slug : null,
    index: state.idx, tab: state.tab, view: state.view, compare: state.compare, split: state.split,
    lightbox: state.lightbox, toast: lastToast,
    viewer3d: viewer ? viewer.getState() : null,
  }),
};

boot();
