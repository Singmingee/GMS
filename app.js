// GMS GLOBAL — Genesis 1:1 editorial showroom + 내 차 만들기 (Build & Price)
// Full-bleed hero slider · OUR MODELS category tabs · studio photos · estimate · inline edit mode

const STORAGE_KEY = 'gms-showroom-edits-v1';
const CFG_STORE_KEY = 'gms-cfg-selection-v1';
const ADMIN_CODE_SHA256 = '76008510a93031ca62b97d3dc9d02c6165a0b2a1ed479680d24049833d1fb7b0';
const ADMIN_SESSION_KEY = 'gms-admin-unlocked-v1';
const PHOTO_W = 1344, PHOTO_H = 756;
const PHOTO_V = 23; // studio photo · thumb · hero cache-bust — bump together with index.html ?v=
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
// Every photos/ · thumbs/ asset URL carries ?v=PHOTO_V so replaced studio photos load fresh.
function withPhotoV(url) {
  if (!url || typeof url !== 'string') return url;
  if (!/^(\.\/)?(photos|thumbs)\//.test(url)) return url;
  if (/[?&]v=\d+(&|$)/.test(url)) return url;
  return url + (url.includes('?') ? '&' : '?') + 'v=' + PHOTO_V;
}

// Hero flagship slides + OUR MODELS tab labels (Korean + Genesis-style English caps)
// v23: all 32 cars carry a dynamic-angle outdoor hero render (front wheel steered) at photos/heroes/{slug}_hero.webp.
// home hero carousel order stays SAFTE → COMPOTE → SPEAKA → SMALTER (user pick).
const HERO_SLUGS = ['safte', 'compote', 'speaka', 'smalter'];
const HERO_ART = new Set([
  'safte', 'compote', 'elactro5', 'evc', 'gx', 'tarak', 'speaka', 'sta', 'elactro7', 'gms11', 'smoote',
  'elactro1', 'g6', 'smalter', 'g5', 'safteneo', 'compotere', 'smalter88', 'no1', 'compote_ev', 'new10',
  'g01', 'granix', 'roadmax', 'elactro4', 'elactro2', 'compote_s', 'axer', 'nabaka', 'neverke', 'speaka_s', 'vento',
]);
const heroArtUrl = (slug) => (slug && HERO_ART.has(slug) ? `photos/heroes/${slug}_hero.webp` : null);
const HERO_INTERVAL = 6800;
const CAT_EN = { '전체': 'ALL', '세단': 'SEDAN', 'SUV': 'SUV', '밴': 'VAN', '전기': 'ELECTRIC', '컴팩트': 'COMPACT', '오프로더': 'OFF-ROAD', '스페셜': 'SPECIAL' };
const DISCOVER_SLUGS = ['speaka', 'tarak', 'elactro7'];

const state = {
  loaded: false,
  data: null,
  cfg: null,          // configurator.json
  brand: {},
  cats: {},            // category tab labels (editable)
  heritage: [],        // 2024 archive cars (photos only, no configurator)
  cars: [],
  overrides: { brand: {}, cars: {}, cats: {}, her: {} },
  brandDefaults: {},  // default text of static [data-ek^="brand."] elements (for reset)
  filter: '전체',
  editMode: false,
  idx: -1,             // showcase current car index
  view: 'front',       // 'front' | 'rear' photo
  lightbox: null,      // null | 'photo' | 'heritage'
  selByCar: {},        // slug -> { trim, paint, powertrain, wheel, interior, packages: [] }
  lastChanged: 'paint', // 'paint' | 'wheel' | 'trim' — most recently clicked exterior option (real-photo precedence)
  quoteOpen: false,
  quote: { down: 0, months: 36 },
  heroIdx: 0,
  heroPaused: false,
  heroHover: false,
  herIdx: 0,
  herView: 'front',
};

let heroTimer = 0;
let heroSwipe = null;
let photoToken = 0;
let lastToast = '';
let toastTimer = 0;
let saveTimer = 0;
let gridRerenderTimer = 0;
let swipeHintTimer = 0;
let resetArmed = false;
let resetTimer = 0;
let shownPhotoUrl = '';  // genuine studio photo URL currently on the front/rear stage
let photoPrevTimer = 0;
let lbBlobUrl = '';

/* ------------------------------------------------------------------ utils */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const pad2 = (n) => String(n).padStart(2, '0');
const fmtMm = (m) => Math.round(Number(m) * 1000).toLocaleString('en-US');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (n) => Number(n).toLocaleString('en-US');

// v23 Genesis-style full-digit price format — data stays in 만 원 units, display shows every zero + 원 ("189,000,000 원").
function wonFull(man) {
  return `${num(Math.round(Number(man) * 10000))} 원`;
}
const wonPlus = (man) => (man > 0 ? `+${wonFull(man)}` : '기본');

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
function persistCfg() {
  try { localStorage.setItem(CFG_STORE_KEY, JSON.stringify({ sel: state.selByCar, quote: state.quote })); } catch (e) {}
}
function loadCfgStore() {
  try {
    const raw = localStorage.getItem(CFG_STORE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object') {
      if (obj.sel && typeof obj.sel === 'object') {
        for (const k of Object.keys(obj.sel)) {
          const s = obj.sel[k];
          if (s && typeof s === 'object') {
            state.selByCar[k] = {
              trim: Number.isFinite(s.trim) ? s.trim : 0,
              paint: typeof s.paint === 'string' ? s.paint : 'factory',
              powertrain: typeof s.powertrain === 'string' ? s.powertrain : '',
              wheel: typeof s.wheel === 'string' ? s.wheel : '',
              interior: typeof s.interior === 'string' ? s.interior : '',
              packages: Array.isArray(s.packages) ? s.packages.filter((x) => typeof x === 'string') : [],
            };
          }
        }
      }
      if (obj.quote && typeof obj.quote === 'object') {
        state.quote = {
          down: [0, 20, 30, 50].includes(Number(obj.quote.down)) ? Number(obj.quote.down) : 0,
          months: [36, 48, 60].includes(Number(obj.quote.months)) ? Number(obj.quote.months) : 36,
        };
      }
    }
  } catch (e) {}
}

function effectiveCar(slug) { return state.cars.find((c) => c.slug === slug); }
function currentCar() { return state.cars[state.idx] || null; }
function cfgFor(slug) { return state.cfg && state.cfg.cars ? state.cfg.cars[slug] : null; }
function isElectric(car) { const cfg = cfgFor(car.slug); return !!cfg && cfg.fuelType === 'ELECTRIC'; }
// a car belongs to its primary category plus any optional extraCategories (e.g. G1 → 세단 + 컴팩트)
function carCats(car) {
  const list = [car.category];
  if (Array.isArray(car.extraCategories)) car.extraCategories.forEach((c) => { if (c && !list.includes(c)) list.push(c); });
  return list;
}
function filteredCars(cat = state.filter) {
  if (cat === '전체') return state.cars;
  if (cat === '전기') return state.cars.filter(isElectric);
  return state.cars.filter((c) => carCats(c).includes(cat));
}

/* ------------------------------------------------------------------ configurator selection model */
function defaultSel(cfg) {
  return {
    trim: 0,
    paint: cfg.paints[0].id,
    powertrain: cfg.powertrains[0].id,
    wheel: cfg.wheels[0].id,
    interior: cfg.interiors[0].id,
    packages: [],
  };
}
function selFor(slug) {
  const cfg = cfgFor(slug);
  if (!cfg) return null;
  let sel = state.selByCar[slug];
  if (!sel) { sel = defaultSel(cfg); state.selByCar[slug] = sel; }
  return sel;
}
const isLocked = (item, ti) => (item.minTrim || 0) > ti;
const isIncluded = (pkg, ti) => pkg.includedFrom != null && ti >= pkg.includedFrom;
function trimNameAt(cfg, i) { const t = cfg.trims[Math.max(0, Math.min(cfg.trims.length - 1, i))]; return t ? t.name : ''; }

function reconcileSel(cfg, sel) {
  const ti = clamp(sel.trim, 0, cfg.trims.length - 1);
  sel.trim = ti;
  const fix = (arr, id) => { const it = arr.find((x) => x.id === id); return it && !isLocked(it, ti) ? it.id : arr[0].id; };
  sel.powertrain = fix(cfg.powertrains, sel.powertrain);
  sel.wheel = fix(cfg.wheels, sel.wheel);
  sel.interior = fix(cfg.interiors, sel.interior);
  sel.paint = fix(cfg.paints, sel.paint);
  const pkgIds = new Set(cfg.packages.map((p) => p.id));
  sel.packages = sel.packages.filter((id) => {
    const pkg = cfg.packages.find((p) => p.id === id);
    if (!pkgIdSafe(pkg, pkgIds) || isLocked(pkg, ti) || isIncluded(pkg, ti)) return false;
    return true;
  });
}
function pkgIdSafe(pkg, set) { return !!pkg && set.has(pkg.id); }

function calcQuote(car, cfg, sel) {
  const ti = sel.trim;
  const trim = cfg.trims[ti];
  const paint = cfg.paints.find((p) => p.id === sel.paint) || cfg.paints[0];
  const pt = cfg.powertrains.find((p) => p.id === sel.powertrain) || cfg.powertrains[0];
  const wh = cfg.wheels.find((p) => p.id === sel.wheel) || cfg.wheels[0];
  const it = cfg.interiors.find((p) => p.id === sel.interior) || cfg.interiors[0];
  const rows = [];
  rows.push({ group: '트림', name: trim.name, price: trim.price });
  if (paint.price) rows.push({ group: '컬러', name: paint.name, price: paint.price });
  if (pt.price) rows.push({ group: '파워트레인', name: pt.name, price: pt.price });
  if (wh.price) rows.push({ group: '휠', name: wh.name, price: wh.price });
  if (it.price) rows.push({ group: '내장', name: it.name, price: it.price });
  let options = 0;
  const pkgs = [];
  for (const pkg of cfg.packages) {
    const included = isIncluded(pkg, ti);
    const selected = !included && !isLocked(pkg, ti) && sel.packages.includes(pkg.id);
    if (included) { rows.push({ group: '옵션', name: pkg.name, price: 0, free: true, note: '기본 포함', locked: true }); }
    else if (selected) { options += pkg.price; pkgs.push(pkg); rows.push({ group: '옵션', name: pkg.name, price: pkg.price }); }
  }
  const deltas = {
    trim: trim.price, paint: paint.price || 0, powertrain: pt.price || 0,
    wheel: wh.price || 0, interior: it.price || 0, options,
  };
  const total = deltas.trim + deltas.paint + deltas.powertrain + deltas.wheel + deltas.interior + deltas.options;
  const deltaParts = [['트림', deltas.trim], ['컬러', deltas.paint], ['파워트레인', deltas.powertrain], ['휠', deltas.wheel], ['내장', deltas.interior], ['옵션', deltas.options]]
    .filter(([, v]) => v > 0).map(([k, v]) => `${k} ${wonFull(v)}`);
  return { ti, trim, paint, pt, wh, it, pkgs, rows, deltas, total, deltaText: deltaParts.join(' + ') };
}

function taxInfo(car, cfg, vehiclePrice) {
  const meta = state.cfg.meta;
  const pct = meta.acquisitionTaxPct; // 7
  const gross = Math.round(vehiclePrice * pct / 100);
  if (cfg.fuelType === 'ELECTRIC') {
    const relief = Math.min(meta.evTaxRelief, gross);
    return {
      label: `취득세 ${pct}% − 전기차 감면`,
      tax: gross - relief,
      gross, relief,
      note: `차량가의 ${pct}%(${wonFull(gross)})에서 전기차 취득세 감면 최대 ${wonFull(meta.evTaxRelief)}을 적용한 참고 금액입니다. 지자체·차종에 따라 달라질 수 있습니다.`,
    };
  }
  return {
    label: `취득세 ${pct}%`,
    tax: gross, gross, relief: 0,
    note: `차량가의 ${pct}%로 계산한 참고 금액입니다. 실제 취득세는 지자체·차종·감면 여부에 따라 달라질 수 있습니다. 취등록세에는 등록세·지방교육세 등이 포함된 통상 비율 기준입니다.`,
  };
}
function financeCalc(vehiclePrice, downPct, months) {
  const meta = state.cfg.meta.finance;
  const r = meta.ratePct / 100 / 12;
  const principal = vehiclePrice * (1 - downPct / 100);
  const monthly = principal * r / (1 - Math.pow(1 + r, -months));
  return { principal, monthly };
}

/* ------------------------------------------------------------------ edit model */
function setEffective(key, val) {
  const parts = String(key).split('.');
  if (parts[0] === 'brand' && parts[1]) {
    state.brand[parts[1]] = val;
    state.overrides.brand[parts[1]] = val;
  } else if (parts[0] === 'cat' && parts[1]) {
    state.cats[parts[1]] = val;
    state.overrides.cats[parts[1]] = val;
  } else if (parts[0] === 'her' && parts[1] && parts[2]) {
    const slug = parts[1], field = parts[2];
    const item = state.heritage.find((h) => h.slug === slug);
    if (item) item[field] = val;
    if (!state.overrides.her[slug]) state.overrides.her[slug] = {};
    state.overrides.her[slug][field] = val;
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
  const bar = $('#editBar');
  if (bar) bar.hidden = !state.editMode;
  applyEditable();
  if (state.editMode) { clearInterval(heroTimer); heroTimer = 0; }
  else { restartHeroAuto(); resetArmed = false; clearTimeout(resetTimer); const rb = $('#btnResetEdits'); if (rb) { rb.textContent = '초기화'; rb.classList.remove('armed'); } }
}

/* ------------------------------------------------------------------ admin code lock (SHA-256 only) */
async function sha256Hex(text) {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle || typeof crypto.subtle.digest !== 'function') return null;
    const data = new TextEncoder().encode(String(text == null ? '' : text));
    const buf = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(buf);
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
  } catch (e) {
    return null;
  }
}
async function verifyAdminCode(input) {
  const h = await sha256Hex(String(input == null ? '' : input).trim());
  if (!h || h.length !== ADMIN_CODE_SHA256.length) return false;
  let diff = 0;
  for (let i = 0; i < h.length; i++) diff |= h.charCodeAt(i) ^ ADMIN_CODE_SHA256.charCodeAt(i);
  return diff === 0;
}
function openAdminModal() {
  const m = $('#adminModal');
  if (!m || state.editMode) return;
  m.hidden = false;
  const inp = $('#adminCode');
  inp.value = '';
  $('#adminError').hidden = true;
  setTimeout(() => inp.focus({ preventScroll: true }), 30);
}
function closeAdminModal() {
  const m = $('#adminModal');
  if (m) m.hidden = true;
  const inp = $('#adminCode');
  if (inp) inp.value = '';
  const err = $('#adminError');
  if (err) err.hidden = true;
}
async function submitAdminCode() {
  const inp = $('#adminCode');
  const err = $('#adminError');
  const btn = $('#adminSubmit');
  if (!inp) return;
  if (btn) btn.disabled = true;
  const ok = await verifyAdminCode(inp.value);
  if (btn) btn.disabled = false;
  if (!ok) {
    if (err) err.hidden = false;
    inp.select();
    return;
  }
  try { sessionStorage.setItem(ADMIN_SESSION_KEY, '1'); } catch (e) {}
  closeAdminModal();
  setEditMode(true);
  showToast('관리자 편집 모드');
}
function lockAdmin() {
  try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
  setEditMode(false);
  showToast('편집 모드를 잠갔습니다');
}

/* ------------------------------------------------------------------ rendering: brand / filters / grid */
function captureBrandDefaults() {
  state.brandDefaults = {};
  $$('[data-ek^="brand."]').forEach((el) => {
    const f = el.dataset.ek.split('.')[1];
    if (f && state.brandDefaults[f] == null) state.brandDefaults[f] = el.textContent;
  });
}
function renderBrand() {
  $$('[data-ek^="brand."]').forEach((el) => {
    const f = el.dataset.ek.split('.')[1];
    if (!f) return;
    const val = state.brand[f] != null ? state.brand[f] : state.brandDefaults[f];
    if (val != null && el.textContent !== String(val)) el.textContent = val;
  });
  $$('[data-ek^="cat."]').forEach((el) => {
    const c = el.dataset.ek.slice(4);
    if (state.cats[c] != null && el.textContent !== state.cats[c]) el.textContent = state.cats[c];
  });
  $$('[data-ek^="her."]').forEach((el) => {
    const parts = el.dataset.ek.split('.');
    const item = state.heritage.find((h) => h.slug === parts[1]);
    if (item && parts[2] && item[parts[2]] != null && el.textContent !== String(item[parts[2]])) el.textContent = item[parts[2]];
  });
  document.title = `${state.brand.name || 'GMS GLOBAL'} · 내 차 만들기 — Build & Price`;
}

const catLabel = (c) => state.cats[c] || c;
const brandText = (key, fallback) => (state.brand[key] != null && state.brand[key] !== '' ? state.brand[key] : fallback);

function categoryCounts() {
  const counts = { 전체: state.cars.length };
  (state.data.categories || []).forEach((c) => { if (c !== '전체') counts[c] = 0; });
  state.cars.forEach((c) => { carCats(c).forEach((k) => { counts[k] = (counts[k] || 0) + 1; }); });
  if ('전기' in counts) counts['전기'] = state.cars.filter(isElectric).length;
  return counts;
}
function renderFilters() {
  const nav = $('#filters');
  const counts = categoryCounts();
  const cats = state.data.categories || ['전체'];
  nav.innerHTML = cats.map((c) =>
    `<button class="filter-btn${state.filter === c ? ' on' : ''}" type="button" role="tab" aria-selected="${state.filter === c}" data-cat="${esc(c)}"><span class="f-ko" data-ek="cat.${esc(c)}">${esc(catLabel(c))}</span><span class="f-en">${esc(CAT_EN[c] || '')}</span><small>${counts[c] || 0}</small></button>`
  ).join('');
  const list = filteredCars();
  $('#filterCount').textContent = `${list.length}대 표시 중`;
  applyEditable();
}
function setFilter(cat) {
  state.filter = cat;
  renderFilters();
  renderGrid();
}

function cardHTML(car) {
  const color = car.defaultColorHex || '#888';
  const hero = heroArtUrl(car.slug); // v23: OUR MODELS cards use the dynamic outdoor campaign art
  const photo = withPhotoV(hero || car.photoFront || car.thumbPath || `thumbs/${car.slug}.jpg`);
  const cfg = cfgFor(car.slug);
  const from = cfg ? cfg.fromPrice : 0;
  const dots = (cfg ? cfg.paints.slice(0, 5) : []).map((p) => `<i style="background:${esc(p.hex)}"></i>`).join('');
  const chev = '<svg class="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  return `
  <article class="card" data-slug="${esc(car.slug)}">
    <div class="card-photo">
      <button class="thumb-btn" type="button" data-open="${esc(car.slug)}" aria-label="${esc(car.name)} 내 차 만들기 열기">
        <img src="${esc(photo)}" alt="${esc(car.name)} ${hero ? '다이나믹 야외 화보' : '스튜디오 화보'}" width="${hero ? 1600 : 1344}" height="${hero ? 900 : 756}" loading="lazy" decoding="async">
      </button>
      <div class="card-overlay">
        <h3 class="car-name" data-ek="car.${esc(car.slug)}.name">${esc(car.name)}</h3>
        <p class="car-quote" data-ek="car.${esc(car.slug)}.quote">${esc(car.quote)}</p>
      </div>
    </div>
    <div class="card-body">
      <div class="card-meta">
        <span class="cat" data-ek="car.${esc(car.slug)}.category">${esc(car.category)}</span>
        <span class="sep" aria-hidden="true">·</span>
        <span class="badge" data-ek="car.${esc(car.slug)}.badge">${esc(car.badge)}</span>
        <span class="year" data-ek="car.${esc(car.slug)}.year">${esc(car.year)}</span>
      </div>
      <div class="price-row">
        <div class="price-from"><small>시작 가격 · ${esc(cfg ? cfg.segment : '')}</small><b>${esc(wonFull(from))}~</b></div>
        <div class="swatch-dots" aria-hidden="true" data-color="${esc(color)}">${dots}</div>
      </div>
      <div class="card-cta">
        <button class="link-btn" type="button" data-lightbox="${esc(car.slug)}"><span data-ek="brand.ctaMore">${esc(brandText('ctaMore', '자세히 보기'))}</span>${chev}</button>
        <button class="link-btn primary" type="button" data-open="${esc(car.slug)}"><span data-ek="brand.ctaBuild">${esc(brandText('ctaBuild', '내 차 만들기'))}</span>${chev}</button>
      </div>
    </div>
  </article>`;
}
function renderGrid() {
  const grid = $('#grid');
  const list = filteredCars();
  grid.innerHTML = list.map(cardHTML).join('');
  applyEditable();
  $('#filterCount').textContent = `${list.length}대 표시 중`;
}

/* ------------------------------------------------------------------ DISCOVER GMS MORE */
function discoverHTML(car) {
  const cfg = cfgFor(car.slug);
  if (!cfg) return '';
  const pt = cfg.powertrains[0];
  const hero = heroArtUrl(car.slug);
  const chev = '<svg class="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  return `
  <article class="d-card" data-slug="${esc(car.slug)}">
    <button class="d-photo" type="button" data-open="${esc(car.slug)}" aria-label="${esc(car.name)} 내 차 만들기 열기">
      <img src="${esc(withPhotoV(hero || car.photoFront || car.thumbPath))}" alt="${esc(car.name)} ${hero ? '다이나믹 야외 화보' : '스튜디오 화보'}" width="${hero ? 1600 : 1344}" height="${hero ? 900 : 756}" loading="lazy" decoding="async">
    </button>
    <div class="d-body">
      <p class="d-seg">${esc(cfg.segment)}</p>
      <h3 class="d-name">${esc(car.name)}</h3>
      <p class="d-quote">${esc(car.quote)}</p>
      <dl class="d-specs">
        <div><dt>시작 가격</dt><dd>${esc(wonFull(cfg.fromPrice))}부터</dd></div>
        <div><dt>파워트레인</dt><dd>${esc(pt.name)}</dd></div>
        <div><dt>최고 출력</dt><dd>${esc(String(pt.power))} ps</dd></div>
        <div><dt>구동 방식</dt><dd>${esc(pt.drive)}</dd></div>
      </dl>
      <button class="d-cta" type="button" data-open="${esc(car.slug)}"><span data-ek="brand.ctaMore">${esc(brandText('ctaMore', '자세히 보기'))}</span>${chev}</button>
    </div>
  </article>`;
}
function renderDiscover() {
  const wrap = $('#discoverGrid');
  if (!wrap) return;
  const cars = DISCOVER_SLUGS.map(effectiveCar).filter(Boolean);
  wrap.innerHTML = cars.map(discoverHTML).join('');
  applyEditable();
}

/* ------------------------------------------------------------------ HERITAGE · 2024 ARCHIVE (photos only) */
function heritageCars() { return state.heritage; }
function heritageHTML(car) {
  const chev = '<svg class="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  return `
  <article class="h-card" data-her="${esc(car.slug)}">
    <button class="h-photo" type="button" data-her-open="${esc(car.slug)}" aria-label="${esc(car.name)} 헤리티지 화보 보기">
      <img src="${esc(withPhotoV(car.photoFront))}" alt="${esc(car.name)} 2024 헤리티지 스튜디오 화보" width="1344" height="756" loading="lazy" decoding="async">
    </button>
    <div class="h-body">
      <p class="h-date" data-ek="her.${esc(car.slug)}.date">${esc(car.date)}</p>
      <h3 class="h-name" data-ek="her.${esc(car.slug)}.name">${esc(car.name)}</h3>
      <p class="h-tag" data-ek="her.${esc(car.slug)}.tag">${esc(car.tag)}</p>
      <p class="h-desc" data-ek="her.${esc(car.slug)}.desc">${esc(car.desc)}</p>
      <button class="h-cta" type="button" data-her-open="${esc(car.slug)}"><span data-ek="brand.ctaHeritage">${esc(brandText('ctaHeritage', '자세히 보기'))}</span>${chev}</button>
    </div>
  </article>`;
}
function renderHeritage() {
  const wrap = $('#heritageGrid');
  if (!wrap) return;
  wrap.innerHTML = state.heritage.map(heritageHTML).join('');
  applyEditable();
}

/* ================================================================== FULL-BLEED HERO SLIDER */
function heroCars() {
  const picked = HERO_SLUGS.map(effectiveCar).filter(Boolean);
  return picked.length ? picked : state.cars.slice(0, 4);
}
function heroPhoto(c) {
  // v23: every one of the 32 cars has a dynamic outdoor hero render; studio front is the last-resort fallback
  const hero = heroArtUrl(c && c.slug);
  return hero || c.photoFront || c.thumbPath;
}
function initHero() {
  const media = $('#heroMedia');
  const lines = $('#heroLines');
  const cars = heroCars();
  if (!media || !lines || !cars.length) return;
  media.innerHTML = cars.map((c, i) => {
    const hero = HERO_ART.has(c.slug);
    return `<img class="hero-img${i === 0 ? ' on' : ''}" data-slug="${esc(c.slug)}" src="${esc(withPhotoV(heroPhoto(c)))}" alt="${esc(c.name)} ${hero ? '다이나믹 야외 화보' : '스튜디오 화보'}" width="${hero ? 1600 : 1344}" height="${hero ? 900 : 756}" ${i === 0 ? 'fetchpriority="high"' : ''} decoding="async" draggable="false">`;
  }).join('');
  // safety net: if a hero campaign file ever fails, fall back to that car's studio front photo
  $$('#heroMedia .hero-img').forEach((im, k) => {
    im.addEventListener('error', () => {
      const c = cars[k];
      if (!c) return;
      const fb = withPhotoV(c.photoFront || c.thumbPath);
      if (im.getAttribute('src') !== fb) im.src = fb;
    }, { once: true });
  });
  lines.innerHTML = cars.map((c, i) =>
    `<button type="button" class="hero-line${i === 0 ? ' on' : ''}" role="tab" aria-selected="${i === 0}" aria-label="${esc(c.name)} 슬라이드" data-hero="${i}"></button>`
  ).join('');
  showHero(0, { keepAuto: true });
}
function showHero(i, opts = {}) {
  const cars = heroCars();
  if (!cars.length) return;
  const n = cars.length;
  state.heroIdx = ((i % n) + n) % n;
  const car = cars[state.heroIdx];
  $$('#heroMedia .hero-img').forEach((im, k) => im.classList.toggle('on', k === state.heroIdx));
  $$('#heroLines .hero-line').forEach((b, k) => {
    b.classList.toggle('on', k === state.heroIdx);
    b.setAttribute('aria-selected', String(k === state.heroIdx));
  });
  const cfg = cfgFor(car.slug);
  const eyebrow = $('#heroEyebrow'), name = $('#heroName'), sub = $('#heroSub'), price = $('#heroPrice'), cat = $('#heroCat'), cta = $('#heroCta');
  if (eyebrow) eyebrow.textContent = 'GMS GLOBAL';
  if (name) { name.dataset.ek = `car.${car.slug}.name`; name.textContent = car.name; }
  if (sub) { sub.dataset.ek = `car.${car.slug}.quote`; sub.textContent = car.quote; }
  if (price) price.textContent = cfg ? `${wonFull(cfg.fromPrice)}부터` : '';
  if (cat) cat.textContent = `${car.category}${isElectric(car) ? ' · ELECTRIC' : ''}`;
  if (cta) cta.dataset.open = car.slug;
  const cnt = $('#heroCount');
  if (cnt) cnt.textContent = `${pad2(state.heroIdx + 1)} / ${pad2(n)}`;
  applyEditable();
  if (!opts.keepAuto) restartHeroAuto();
}
function restartHeroAuto() {
  clearInterval(heroTimer);
  heroTimer = 0;
  if (state.heroPaused || state.heroHover) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  heroTimer = setInterval(() => {
    if (document.hidden || !$('#showcase').hidden) return;
    showHero(state.heroIdx + 1, { keepAuto: true });
  }, HERO_INTERVAL);
}
function setHeroPaused(paused) {
  state.heroPaused = !!paused;
  const btn = $('#heroPause');
  if (btn) {
    btn.classList.toggle('paused', state.heroPaused);
    btn.setAttribute('aria-pressed', String(state.heroPaused));
    btn.setAttribute('aria-label', state.heroPaused ? '자동 재생 시작' : '자동 재생 일시정지');
  }
  restartHeroAuto();
}

/* ================================================================== REAL STUDIO PHOTOS · PAINT / WHEEL / TRIM VARIANTS */
// Zero canvas tinting and zero masks: every exterior pick shows a genuine generative studio photo
// all 32 cars: 6 paints + 2 wheels + 2–3 trims + 12 paint×wheel combos front & rear — v19 closes the Stage 2
// matrix so every one of the 32 × 7 × 3 × 2 = 1,344 selections has an exact studio photo (no fallback note).

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('photo load failed: ' + url));
    img.src = url;
  });
}

/* ------------------------------------------------------------------ showcase photo helpers */
function photoUrl(car, view) {
  return withPhotoV(view === 'rear' ? (car.photoRear || car.thumbPath) : (car.photoFront || car.thumbPath));
}
function currentPaint(car) {
  const cfg = cfgFor(car.slug);
  const sel = selFor(car.slug);
  if (!cfg || !sel) return { id: 'factory', hex: car.defaultColorHex || '#888888', name: car.colorName || '', finish: car.paintFinish || 'metallic', price: 0, default: true };
  const p = cfg.paints.find((x) => x.id === sel.paint) || cfg.paints[0];
  return p;
}

function photoVariantsFor(car) {
  const cfg = cfgFor(car.slug);
  const pv = cfg && cfg.photoVariants;
  return {
    paints: (pv && pv.paints) || {}, wheels: (pv && pv.wheels) || {}, trims: (pv && pv.trims) || {}, trimRears: (pv && pv.trimRears) || {}, combos: (pv && pv.combos) || {},
    rearPaints: (pv && pv.rearPaints) || {}, rearWheels: (pv && pv.rearWheels) || {}, rearCombos: (pv && pv.rearCombos) || {},
  };
}

// Which exterior picks differ from the untouched factory studio photo? (paint, wheel, SIGNATURE trim)
function exteriorChanges(car) {
  const cfg = cfgFor(car.slug);
  const sel = selFor(car.slug);
  if (!cfg || !sel) return [];
  const pv = photoVariantsFor(car);
  const defaultPaint = cfg.paints.find((p) => p.default) || cfg.paints[0];
  const defaultWheel = cfg.wheels[0];
  const trim = cfg.trims[clamp(sel.trim, 0, cfg.trims.length - 1)];
  const changed = [];
  if (sel.paint !== defaultPaint.id) changed.push({ type: 'paint', id: sel.paint });
  if (sel.wheel !== defaultWheel.id) changed.push({ type: 'wheel', id: sel.wheel });
  if (trim && (trim.id === 'signature' || pv.trims[trim.id])) changed.push({ type: 'trim', id: trim.id, name: trim.name });
  return changed;
}
// Resolve which genuine studio photo belongs on stage for the current selection + view.
// { url, exact, shown, changed, note, noteText }
// Front 3/4 — exact photo priority matrix (deterministic, never depends on click order):
//   1) exact paint × wheel × trim combo photo (future Waves 2–4: combos key `{paint}__{wheel}__{trim}`)
//   2) exact paint × wheel combo photo (all 32 cars: 6 paints × 2 wheels = 12 combos/car, 384/384 — key `{paint}__{wheel}`)
//   3) single-axis photo: trim (only when paint=factory and default wheel) / wheel (factory paint) / paint (default wheel)
//   4) base factory photo
// Rear 3/4 — synced rear photo priority matrix (deterministic, same selection regardless of click order):
//   1) exact paint × wheel rear combo (`rearCombos["{paint}__{wheel}"]` — all 32 cars, 384 combos = 384/384 complete)
//   0) trim-only change (factory paint + default wheel): `trimRears[trim]` — trim-specific rear studio photo when the car has one (new 13 cars: SIGNATURE · SPEAKA S COACH EDITION), else base rear + honest baseline note
//   2) single-axis rear photo: wheel = default `w1` → `rearPaints[paint]`; paint = `factory` → `rearWheels[wheel]`
//   3) defensive fallback if a rear combo asset is ever missing: non-default paint + non-default wheel → `rearPaints[paint]` + subtle note
//   4) base factory rear photo (`{slug}_rear.webp`)
// The old blanket "기본 외관 기준" note only remains when the factory rear photo itself is on stage (e.g. trim-only change).
function resolveRearPhoto(car) {
  const changed = exteriorChanges(car);
  const baseUrl = photoUrl(car, 'rear');
  const cfg = cfgFor(car.slug);
  const sel = selFor(car.slug);
  if (!cfg || !sel) return { url: baseUrl, exact: !changed.length, shown: null, changed, note: !!changed.length, noteText: changed.length ? '뒤 3/4 화보는 기본 외관 기준입니다' : '' };
  const pv = photoVariantsFor(car);
  const defaultPaint = cfg.paints.find((p) => p.default) || cfg.paints[0];
  const defaultWheel = cfg.wheels[0];
  const paintChanged = sel.paint !== defaultPaint.id;
  const wheelChanged = sel.wheel !== defaultWheel.id;
  if (!paintChanged && !wheelChanged) {
    // factory paint + factory wheel → exact trim rear photo when the car has one (trimRears), else base factory rear photo
    const trim = cfg.trims[clamp(sel.trim, 0, cfg.trims.length - 1)];
    const trimRear = (trim && pv.trimRears[trim.id]) || '';
    if (trimRear) return { url: trimRear, exact: true, shown: { type: 'trim', id: trim.id, name: trim.name }, changed, note: false, noteText: '' };
    // trim-only changes without a trim rear photo keep the honest baseline note
    if (changed.length) return { url: baseUrl, exact: false, shown: null, changed, note: true, noteText: '뒤 3/4 화보는 기본 외관 기준입니다' };
    return { url: baseUrl, exact: true, shown: null, changed, note: false, noteText: '' };
  }
  // 1) exact paint × wheel rear combo
  const exactCombo = pv.rearCombos[`${sel.paint}__${sel.wheel}`];
  if (exactCombo) return { url: exactCombo, exact: true, shown: { type: 'combo', paint: sel.paint, wheel: sel.wheel }, changed, note: false, noteText: '' };
  // 2) single-axis exact rear photos (default wheel → paint photo, factory paint → wheel photo)
  if (!wheelChanged) {
    const u = pv.rearPaints[sel.paint];
    if (u) return { url: u, exact: true, shown: { type: 'paint', id: sel.paint }, changed, note: false, noteText: '' };
  }
  if (!paintChanged) {
    const u = pv.rearWheels[sel.wheel];
    if (u) return { url: u, exact: true, shown: { type: 'wheel', id: sel.wheel }, changed, note: false, noteText: '' };
  }
  // 3) defensive fallback when a rear paint × wheel combo asset is missing: exact rear paint photo + subtle honest note
  if (paintChanged) {
    const u = pv.rearPaints[sel.paint];
    if (u) return { url: u, exact: false, shown: { type: 'paint', id: sel.paint }, changed, note: true, noteText: '뒤 3/4 휠 조합 화보 준비 중 · 컬러 적용됨' };
  }
  // 4) base factory rear photo (defensive fallback when an asset is missing)
  if (paintChanged || wheelChanged) {
    return { url: baseUrl, exact: false, shown: null, changed, note: true, noteText: '뒤 3/4 조합 화보 준비 중 · 기본 화보로 표시합니다' };
  }
  return { url: baseUrl, exact: false, shown: null, changed, note: true, noteText: '뒤 3/4 화보는 기본 외관 기준입니다' };
}
function resolvePhoto(car, view) {
  const changed = exteriorChanges(car);
  const baseUrl = photoUrl(car, view);
  if (view === 'rear') return resolveRearPhoto(car);
  if (!changed.length) return { url: baseUrl, exact: true, shown: null, changed, note: false, noteText: '' };
  const cfg = cfgFor(car.slug);
  const sel = selFor(car.slug);
  const pv = photoVariantsFor(car);
  const defaultPaint = cfg.paints.find((p) => p.default) || cfg.paints[0];
  const defaultWheel = cfg.wheels[0];
  const ti = clamp(sel.trim, 0, cfg.trims.length - 1);
  const trim = cfg.trims[ti];
  const paintChanged = sel.paint !== defaultPaint.id;
  const wheelChanged = sel.wheel !== defaultWheel.id;
  const trimPhoto = (trim && pv.trims[trim.id]) || '';
  // Combo / single-axis photos show the standard-trim exterior; when a higher trim has its own
  // trim-specific exterior shot that is being passed over, say so in the subtle note line.
  const trimNote = (trimPhoto && trim.id !== 'standard')
    ? { note: true, noteText: `${trim.name} 트림 전용 외관은 기본 컬러·기본 휠 화보 기준입니다` }
    : { note: false, noteText: '' };

  // 1) exact paint × wheel × trim combo (future Waves 2–4)
  const exactTriple = trim ? pv.combos[`${sel.paint}__${sel.wheel}__${trim.id}`] : '';
  if (exactTriple) {
    return { url: exactTriple, exact: true, shown: { type: 'combo', paint: sel.paint, wheel: sel.wheel, trim: trim.id }, changed, note: false, noteText: '' };
  }
  // 2) exact paint × wheel combo (all 32 cars, 384/384 combinations)
  const exactCombo = pv.combos[`${sel.paint}__${sel.wheel}`];
  if (exactCombo) {
    return { url: exactCombo, exact: !trimNote.note, shown: { type: 'combo', paint: sel.paint, wheel: sel.wheel }, changed, ...trimNote };
  }
  // 3) single-axis exact photos
  if (!paintChanged && !wheelChanged) {
    // trim-only change (factory paint + default wheel) → exact trim studio photo
    if (trimPhoto) return { url: trimPhoto, exact: true, shown: { type: 'trim', id: trim.id, name: trim.name }, changed, note: false, noteText: '' };
    return { url: baseUrl, exact: false, shown: null, changed, note: true, noteText: `${trim ? trim.name : ''} 트림 화보 준비 중 · 기본 화보로 표시합니다` };
  }
  if (paintChanged && !wheelChanged) {
    const u = pv.paints[sel.paint];
    if (u) return { url: u, exact: !trimNote.note, shown: { type: 'paint', id: sel.paint }, changed, ...trimNote };
  }
  if (!paintChanged && wheelChanged) {
    const u = pv.wheels[sel.wheel];
    if (u) return { url: u, exact: !trimNote.note, shown: { type: 'wheel', id: sel.wheel }, changed, ...trimNote };
  }
  // defensive fallback (missing asset): clean untouched factory studio photo + honest one-line note
  return { url: baseUrl, exact: false, shown: null, changed, note: true, noteText: '선택한 조합 화보 준비 중 · 기본 화보로 표시합니다' };
}

function photoNoteUI(res) {
  const el = $('#photoNote');
  if (!el) return;
  const show = !!res.note;
  el.hidden = !show;
  el.classList.toggle('show', show);
  if (show && res.noteText) el.textContent = res.noteText;
}

function fitCanvas() {
  const wrap = $('#photoWrap');
  if (!wrap || wrap.hidden) return;
  const rw = wrap.clientWidth, rh = wrap.clientHeight;
  if (!rw || !rh) return;
  const ar = PHOTO_W / PHOTO_H;
  let w = rw, h = w / ar;
  if (h > rh) { h = rh; w = h * ar; }
  const ws = Math.round(w) + 'px', hs = Math.round(h) + 'px';
  ['#scPhoto', '#scPhotoPrev'].forEach((sel) => {
    const im = $(sel);
    if (!im) return;
    im.style.width = ws;
    im.style.height = hs;
  });
}

async function showPhoto(car, view) {
  const token = ++photoToken;
  const res = resolvePhoto(car, view);
  let url = withPhotoV(res.url);
  photoNoteUI(res);
  const cur = $('#scPhoto');
  const prev = $('#scPhotoPrev');
  const bg = $('#scPhotoBg');
  if (!cur) return;
  if (shownPhotoUrl === url && cur.complete && cur.naturalWidth > 0) {
    if (bg && bg.getAttribute('src') !== url) bg.src = url;
    cur.alt = `${car.name} ${currentPaint(car).name} 스튜디오 화보`;
    return;
  }
  let loaded = true;
  try { await loadImage(url); } catch (e) { loaded = false; console.warn(e); }
  if (token !== photoToken) return;
  if (!loaded) {
    // studio photo failed to load → fall back to the clean factory photo, never a broken frame
    url = photoUrl(car, view);
    photoNoteUI({ note: true, noteText: '화보를 불러오지 못해 기본 화보를 표시합니다' });
    try { await loadImage(url); } catch (e) { console.warn(e); }
    if (token !== photoToken) return;
  }
  fitCanvas();
  const hadPhoto = !!shownPhotoUrl && cur.complete && cur.naturalWidth > 0;
  if (hadPhoto && prev) {
    // keep the old photo on the top layer and fade it away over the new one (smooth crossfade)
    prev.src = shownPhotoUrl;
    prev.classList.add('show');
    void prev.offsetWidth;
    cur.src = url;
    if (bg) bg.src = url;
    fitCanvas();
    requestAnimationFrame(() => prev.classList.remove('show'));
    clearTimeout(photoPrevTimer);
    photoPrevTimer = setTimeout(() => { if (!prev.classList.contains('show')) prev.removeAttribute('src'); }, 460);
  } else {
    if (prev) { prev.classList.remove('show'); prev.removeAttribute('src'); }
    cur.src = url;
    if (bg) bg.src = url;
    fitCanvas();
  }
  shownPhotoUrl = url;
  cur.alt = `${car.name} ${currentPaint(car).name} 스튜디오 화보`;
}

function refreshPhotoPaint() {
  const car = currentCar();
  if (!car) return;
  showPhoto(car, state.view);
}

function photoFileTag(res) {
  // the saved file name always describes the genuine photo actually on stage
  if (!res.shown) return 'factory';
  if (res.shown.type === 'combo') return `${res.shown.paint}_${res.shown.wheel}`;
  if (res.shown.type === 'paint') return res.shown.id;
  return `${res.shown.type}_${res.shown.id}`;
}

// Draw the genuine studio photo currently on stage into a full-res canvas (for save / lightbox)
async function renderPhotoCanvas(car, view) {
  const res = resolvePhoto(car, view);
  let img;
  try {
    img = await loadImage(withPhotoV(res.url));
  } catch (e) {
    img = await loadImage(photoUrl(car, view));
  }
  const oc = document.createElement('canvas'); oc.width = PHOTO_W; oc.height = PHOTO_H;
  const octx = oc.getContext('2d');
  octx.drawImage(img, 0, 0, PHOTO_W, PHOTO_H);
  return oc;
}

async function savePhoto(view) {
  const car = currentCar();
  if (!car) return;
  const res = resolvePhoto(car, view);
  const tag = photoFileTag(res);
  showToast('화보 저장 준비 중…');
  try {
    const oc = await renderPhotoCanvas(car, view);
    oc.toBlob((blob) => {
      if (!blob) { showToast('화보 저장에 실패했어요'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GMS-${car.slug}_${view}_${tag}.jpg`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('화보 저장됨');
    }, 'image/jpeg', 0.92);
  } catch (e) {
    showToast('화보 저장에 실패했어요');
  }
}

/* ================================================================== CONFIGURATOR UI */
function updateInfoUI(car) {
  if (!car) return;
  const i = state.idx;
  const cfg = cfgFor(car.slug);
  $('#scIndex').textContent = `${pad2(i + 1)} / ${pad2(state.cars.length)}`;
  const topModel = $('#scTopModel');
  if (topModel) topModel.textContent = car.name;
  const setEk = (el, field, val) => { if (!el) return; el.dataset.ek = `car.${car.slug}.${field}`; el.textContent = val; };
  setEk($('#vName'), 'name', car.name);
  setEk($('#vBadge'), 'badge', car.badge);
  setEk($('#vCat'), 'category', car.category);
  setEk($('#vYear'), 'year', car.year);
  setEk($('#vDesc'), 'description', car.description);
  setEk($('#vQuote'), 'quote', car.quote);
  const plateFull = car.plateText || `GMS · ${car.name}`;
  $('#vPlate').textContent = plateFull.replace(/^GMS\s*·\s*/i, '');
  const plateChip = document.querySelector('.plate-chip');
  if (plateChip) plateChip.setAttribute('aria-label', `번호판 ${plateFull}`);
  $('#vSegment').textContent = cfg ? `GMS GLOBAL · ${cfg.segment}` : 'GMS GLOBAL · BUILD & PRICE';
  $('#vFrom').textContent = cfg ? `${wonFull(cfg.fromPrice)}부터` : '';
  const d = car.dims || {};
  $('#dL').textContent = fmtMm(d.L || 0);
  $('#dW').textContent = fmtMm(d.W || 0);
  $('#dH').textContent = fmtMm(d.H || 0);
  $('#dB').textContent = fmtMm(d.wheelbase || 0);
  applyEditable();
}

function renderTrims(car, cfg, sel) {
  const wrap = $('#trimList');
  wrap.innerHTML = cfg.trims.map((t, i) => `
    <button class="trim-card${i === sel.trim ? ' on' : ''}" type="button" data-trim="${i}" role="radio" aria-checked="${i === sel.trim}">
      <span class="trim-top"><span class="trim-name">${esc(t.name)}</span><span class="trim-right"><span class="trim-price">${esc(wonFull(t.price))}</span></span></span>
      <span class="trim-desc">${esc(t.desc || '')}</span>
      <span class="trim-feats">${(t.features || []).map((f) => `<span>${esc(f)}</span>`).join('')}</span>
    </button>`).join('');
}

function renderPaints(car, cfg, sel) {
  const wrap = $('#paintGrid');
  const ti = sel.trim;
  wrap.innerHTML = cfg.paints.map((p) => {
    const locked = isLocked(p, ti);
    const on = p.id === sel.paint && !locked;
    const priceTxt = p.default ? '기본' : wonPlus(p.price);
    const lockName = trimNameAt(cfg, p.minTrim);
    return `
    <button class="paint-item${on ? ' on' : ''}${locked ? ' locked' : ''}" type="button" data-paint="${esc(p.id)}" role="radio" aria-checked="${on}" aria-disabled="${locked}" aria-label="${esc(p.name)} ${locked ? '(' + esc(lockName) + ' 전용)' : esc(priceTxt)}" title="${esc(p.name)} · ${locked ? esc(lockName) + ' 전용' : esc(priceTxt)}">
      <span class="p-swatch" style="background:${esc(p.hex)}"></span>
      ${locked ? `<span class="p-lock">전용</span>` : ''}
    </button>`;
  }).join('');
  const paint = cfg.paints.find((p) => p.id === sel.paint) || cfg.paints[0];
  $('#vColorDot').style.background = paint.hex;
  $('#vColorName').textContent = paint.name + (paint.default ? ' (기본)' : '');
  $('#paintPrice').textContent = paint.default ? '공장 기본 컬러' : (paint.price ? `${wonPlus(paint.price)} · ${paint.finish}` : paint.finish);
  $('#paintHint').textContent = `컬러를 누르면 스튜디오 화보가 바로 바뀝니다 · 총 ${cfg.paints.length}컬러`;
}

function optRadioRow(attrs, on, name, desc, rightHTML, extraClass = '', tagHTML = '') {
  return `<button class="opt-item${on ? ' on' : ''}${extraClass}" type="button" ${attrs} role="radio" aria-checked="${on}">
    <span class="opt-radio"></span>
    <span class="opt-main"><span class="opt-name">${esc(name)}${tagHTML}</span>${desc ? `<span class="opt-desc">${esc(desc)}</span>` : ''}</span>
    <span class="opt-right">${rightHTML}</span>
  </button>`;
}

function renderPowertrains(car, cfg, sel) {
  const ti = sel.trim;
  $('#powertrainList').innerHTML = cfg.powertrains.map((p) => {
    const locked = isLocked(p, ti);
    const on = p.id === sel.powertrain && !locked;
    const desc = `${p.power}ps · ${p.zero}초 · ${p.eff} · ${p.drive}`;
    if (locked) {
      return `<div class="opt-item locked" role="radio" aria-disabled="true">
        <span class="opt-radio"></span>
        <span class="opt-main"><span class="opt-name">${esc(p.name)}</span><span class="opt-desc">${esc(desc)}</span></span>
        <span class="opt-right"><span class="opt-lockmsg">${esc(trimNameAt(cfg, p.minTrim))} 전용</span><button class="upgrade-btn" type="button" data-upgrade="${p.minTrim}">업그레이드</button></span>
      </div>`;
    }
    const right = `<span class="opt-price${p.price ? '' : ' free'}">${esc(p.price ? wonPlus(p.price) : '기본')}</span>`;
    return optRadioRow(`data-pt="${esc(p.id)}"`, on, p.name, desc, right);
  }).join('');
}

function renderWheels(car, cfg, sel) {
  const ti = sel.trim;
  $('#wheelList').innerHTML = cfg.wheels.map((w) => {
    const locked = isLocked(w, ti);
    const on = w.id === sel.wheel && !locked;
    const desc = w.desc || `${w.size}인치`;
    if (locked) {
      return `<div class="opt-item locked" role="radio" aria-disabled="true">
        <span class="opt-radio"></span>
        <span class="opt-main"><span class="opt-name">${esc(w.name)}</span><span class="opt-desc">${esc(desc)}</span></span>
        <span class="opt-right"><span class="opt-lockmsg">${esc(trimNameAt(cfg, w.minTrim))} 전용</span><button class="upgrade-btn" type="button" data-upgrade="${w.minTrim}">업그레이드</button></span>
      </div>`;
    }
    const right = `<span class="opt-price${w.price ? '' : ' free'}">${esc(w.price ? wonPlus(w.price) : '기본')}</span>`;
    return optRadioRow(`data-wheel="${esc(w.id)}"`, on, w.name, desc, right);
  }).join('');
}

function renderInteriors(car, cfg, sel) {
  const ti = sel.trim;
  $('#interiorList').innerHTML = cfg.interiors.map((it) => {
    const locked = isLocked(it, ti);
    const on = it.id === sel.interior && !locked;
    return `<button class="int-item${on ? ' on' : ''}${locked ? ' locked' : ''}" type="button" data-int="${esc(it.id)}" ${locked ? 'aria-disabled="true"' : ''} aria-checked="${on}" role="radio">
      <span class="int-swatch" style="background:${esc(it.hex)}"></span>
      <span class="int-name">${esc(it.name)}</span>
      <span class="int-meta${!locked && !it.price ? ' free' : ''}${locked ? ' lockmsg' : ''}">${locked ? `${esc(trimNameAt(cfg, it.minTrim))} 전용` : (it.price ? `${esc(wonPlus(it.price))} · ${esc(it.material)}` : '기본')}</span>
    </button>`;
  }).join('');
}

function renderPackages(car, cfg, sel) {
  const ti = sel.trim;
  $('#packageList').innerHTML = cfg.packages.map((pkg) => {
    const included = isIncluded(pkg, ti);
    const locked = !included && isLocked(pkg, ti);
    const on = included || (!locked && sel.packages.includes(pkg.id));
    const needName = trimNameAt(cfg, pkg.minTrim);
    const needTxt = pkg.minTrim >= 2 ? `${needName} 전용` : `${needName} 이상`;
    if (included) {
      return `<div class="opt-item included" role="checkbox" aria-checked="true" aria-disabled="true">
        <span class="opt-radio"></span>
        <span class="opt-main"><span class="pkg-head"><span class="opt-name">${esc(pkg.name)}</span><span class="pkg-badge free">기본 포함</span></span><span class="opt-desc">${esc(pkg.desc)}</span></span>
        <span class="opt-right"><span class="opt-price incl">포함</span></span>
      </div>`;
    }
    if (locked) {
      return `<div class="opt-item locked" role="checkbox" aria-checked="false" aria-disabled="true">
        <span class="opt-radio"></span>
        <span class="opt-main"><span class="pkg-head"><span class="opt-name">${esc(pkg.name)}</span></span><span class="opt-desc">${esc(pkg.desc)}</span></span>
        <span class="opt-right"><span class="opt-lockmsg">${esc(needTxt)}</span><button class="upgrade-btn" type="button" data-upgrade="${pkg.minTrim}">업그레이드</button></span>
      </div>`;
    }
    return `<button class="opt-item${on ? ' on' : ''}" type="button" data-pkg="${esc(pkg.id)}" role="checkbox" aria-checked="${on}">
      <span class="opt-radio"></span>
      <span class="opt-main"><span class="pkg-head"><span class="opt-name">${esc(pkg.name)}</span></span><span class="opt-desc">${esc(pkg.desc)}</span></span>
      <span class="opt-right"><span class="opt-price">${esc(wonPlus(pkg.price))}</span></span>
    </button>`;
  }).join('');
}

function renderSpecs(cfg, sel) {
  const pt = cfg.powertrains.find((p) => p.id === sel.powertrain) || cfg.powertrains[0];
  const setV = (el, txt, small) => { if (!el) return; el.textContent = txt; el.classList.toggle('small-txt', !!small); };
  setV($('#spPower'), String(pt.power), false);
  setV($('#spZero'), Number(pt.zero).toFixed(1), false);
  setV($('#spEff'), pt.eff, String(pt.eff).length > 8);
  setV($('#spDrive'), pt.drive, String(pt.drive).length > 6);
}

function renderEstBar(car, cfg, sel, q) {
  $('#estTotal').textContent = wonFull(q.total);
  $('#estDelta').textContent = q.deltaText;
  $('#spTrim').textContent = q.trim.name;
  $('#spDot').style.background = q.paint.hex;
  $('#spPaint').textContent = q.paint.name;
}

function renderCfg(car) {
  if (!car) return;
  const cfg = cfgFor(car.slug);
  if (!cfg) return;
  const sel = selFor(car.slug);
  reconcileSel(cfg, sel);
  renderTrims(car, cfg, sel);
  renderPaints(car, cfg, sel);
  renderPowertrains(car, cfg, sel);
  renderWheels(car, cfg, sel);
  renderInteriors(car, cfg, sel);
  renderPackages(car, cfg, sel);
  renderSpecs(cfg, sel);
  const q = calcQuote(car, cfg, sel);
  renderEstBar(car, cfg, sel, q);
  updateQuoteModalLive();
}

/* ------------------------------------------------------------------ selection actions */
function selectTrim(i, opts = {}) {
  const car = currentCar(); if (!car) return;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  i = clamp(i, 0, cfg.trims.length - 1);
  if (sel.trim === i && !opts.force) return;
  sel.trim = i;
  state.lastChanged = 'trim';
  reconcileSel(cfg, sel);
  persistCfg();
  renderCfg(car);
  refreshPhotoPaint();
  if (!opts.silent) showToast(`${cfg.trims[i].name} 트림으로 변경`);
}
function selectPaint(id) {
  const car = currentCar(); if (!car) return false;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const p = cfg.paints.find((x) => x.id === id);
  if (!p) return false;
  if (isLocked(p, sel.trim)) {
    showToast(`${trimNameAt(cfg, p.minTrim)} 전용 컬러입니다`);
    return false;
  }
  if (sel.paint === id) return true;
  sel.paint = id;
  state.lastChanged = 'paint';
  persistCfg();
  renderCfg(car);
  refreshPhotoPaint();
  showToast(`${p.name} 컬러로 변경`);
  return true;
}
function selectPowertrain(id) {
  const car = currentCar(); if (!car) return;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const it = cfg.powertrains.find((x) => x.id === id);
  if (!it || isLocked(it, sel.trim)) return;
  sel.powertrain = id; persistCfg(); renderCfg(car);
}
function selectWheel(id) {
  const car = currentCar(); if (!car) return;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const it = cfg.wheels.find((x) => x.id === id);
  if (!it || isLocked(it, sel.trim)) return;
  if (sel.wheel === id) return;
  sel.wheel = id; state.lastChanged = 'wheel'; persistCfg(); renderCfg(car); refreshPhotoPaint();
}
function selectInterior(id) {
  const car = currentCar(); if (!car) return;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const it = cfg.interiors.find((x) => x.id === id);
  if (!it || isLocked(it, sel.trim)) return;
  sel.interior = id; persistCfg(); renderCfg(car);
}
function togglePackage(id) {
  const car = currentCar(); if (!car) return;
  const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const pkg = cfg.packages.find((x) => x.id === id);
  if (!pkg) return;
  if (isIncluded(pkg, sel.trim) || isLocked(pkg, sel.trim)) return;
  const i = sel.packages.indexOf(id);
  if (i >= 0) sel.packages.splice(i, 1); else sel.packages.push(id);
  persistCfg();
  renderCfg(car);
}
function upgradeTrim(minTrim) {
  selectTrim(minTrim, { silent: true });
  showToast(`${trimNameAt(cfgFor(currentCar().slug), minTrim)} 트림으로 업그레이드했습니다`);
}

/* ------------------------------------------------------------------ estimate modal */
function quotePayload() {
  const car = currentCar(); const cfg = cfgFor(car.slug); const sel = selFor(car.slug);
  const q = calcQuote(car, cfg, sel);
  const tax = taxInfo(car, cfg, q.total);
  const fin = financeCalc(q.total, state.quote.down, state.quote.months);
  return { car, cfg, sel, q, tax, fin, down: state.quote.down, months: state.quote.months, rate: state.cfg.meta.finance.ratePct };
}

function quoteTextFor(p) {
  const { car, cfg, q, tax, fin, down, months, rate } = p;
  const lines = [];
  lines.push('[GMS GLOBAL · 내 차 만들기 견적서]');
  lines.push(`차량: GMS ${car.name} ${q.trim.name}`);
  lines.push('');
  for (const r of q.rows) {
    if (r.free) lines.push(`· ${r.group}: ${r.name} (${r.note})`);
    else if (r.group === '트림') lines.push(`· 트림: ${r.name} ${wonFull(r.price)}`);
    else lines.push(`· ${r.group}: ${r.name} +${wonFull(r.price)}`);
  }
  lines.push('');
  lines.push(`차량가 합계: ${wonFull(q.total)}`);
  lines.push(`${tax.label}: ${wonFull(tax.tax)}${tax.relief ? ` (감면 -${wonFull(tax.relief)})` : ''}`);
  lines.push(`예상 월 납입금: ${wonFull(fin.monthly)} (선수금 ${down}% · ${months}개월 · 연 ${rate}% 기준)`);
  lines.push('');
  lines.push('※ 모든 금액은 예시이며 실제 판매 견적이 아닙니다.');
  return lines.join('\n');
}

function renderQuoteModal() {
  if (!state.quoteOpen) return;
  const car = currentCar(); if (!car) return;
  const p = quotePayload();
  const { cfg, q, tax, fin } = p;
  $('#qmCar').textContent = `${car.name} ${q.trim.name}`;
  $('#qmBreakdown').innerHTML = q.rows.map((r) => `
    <div class="qm-row"><span class="g">${esc(r.group)}</span><span class="n">${esc(r.name)}</span>
      <span class="p${r.free || r.price === 0 ? ' free' : ''}">${r.free ? esc(r.note || '포함') : (r.group === '트림' ? esc(wonFull(r.price)) : esc(wonPlus(r.price)))}</span></div>`).join('');
  $('#qmTotal').textContent = wonFull(q.total);
  $('#qmTaxLabel').textContent = tax.label;
  $('#qmTax').textContent = wonFull(tax.tax) + (tax.relief ? ` (−${wonFull(tax.relief)})` : '');
  $('#qmTaxNote').textContent = tax.note;
  // chips
  const meta = state.cfg.meta.finance;
  $('#qmDown').innerHTML = meta.downOptions.map((d) => `<button type="button" data-down="${d}" class="${p.down === d ? 'on' : ''}" aria-pressed="${p.down === d}">${d}%</button>`).join('');
  $('#qmMonths').innerHTML = meta.months.map((m) => `<button type="button" data-months="${m}" class="${p.months === m ? 'on' : ''}" aria-pressed="${p.months === m}">${m}개월</button>`).join('');
  $('#qmMonthly').textContent = wonFull(fin.monthly);
  $('#qmMonthlyNote').textContent = `선수금 ${wonFull(Math.round(fin.principal && q.total * p.down / 100))} · 잔액 ${wonFull(Math.round(q.total - q.total * p.down / 100))} · 연 ${p.rate}% 기준 (취득세·보험료 별도)`;
  $('#qmText').textContent = quoteTextFor(p);
}
function updateQuoteModalLive() { if (state.quoteOpen) renderQuoteModal(); }

function openQuote() {
  const car = currentCar(); if (!car) return;
  state.quoteOpen = true;
  const m = $('#quoteModal');
  m.hidden = false;
  renderQuoteModal();
  $('#qmBody').scrollTop = 0;
  $('#qmOk').focus({ preventScroll: true });
}
function closeQuote() {
  state.quoteOpen = false;
  $('#quoteModal').hidden = true;
}
function setQuoteOpt(group, val) {
  if (group === 'down') state.quote.down = Number(val);
  if (group === 'months') state.quote.months = Number(val);
  persistCfg();
  renderQuoteModal();
}
function quoteJson() {
  const p = quotePayload();
  return {
    brand: 'GMS GLOBAL', model: p.car.name, trim: p.q.trim.name,
    selections: {
      trim: p.q.trim.name, paint: p.q.paint.name, paintHex: p.q.paint.hex,
      powertrain: p.q.pt.name, wheel: p.q.wh.name, interior: p.q.it.name,
      packages: p.q.pkgs.map((x) => x.name),
    },
    items: p.q.rows.map((r) => ({ group: r.group, name: r.name, priceMan: r.price, included: !!r.free })),
    deltas: p.q.deltas, vehiclePriceMan: p.q.total,
    acquisitionTaxEstimateMan: p.tax.tax, acquisitionTaxNote: p.tax.note,
    finance: { downPct: p.down, months: p.months, annualRatePct: p.rate, monthlyMan: +p.fin.monthly.toFixed(1) },
    note: '모든 금액은 예시이며 실제 판매 견적이 아닙니다.',
    createdAt: new Date().toISOString(),
  };
}
async function copyText(text) {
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
  return ok;
}
async function copyQuote() {
  const p = quotePayload();
  const ok = await copyText(quoteTextFor(p));
  showToast(ok ? '견적이 복사되었습니다' : '복사에 실패했어요');
  if (ok) { /* also show a copyable modal sheet */ showCopySheet(quoteTextFor(p)); }
}
function showCopySheet(text) {
  let sheet = $('#copySheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'copySheet';
    sheet.className = 'quote-modal';
    sheet.innerHTML = `<div class="qm-card" role="document" aria-label="견적 텍스트">
      <header class="qm-head"><div class="qm-head-txt"><span class="qm-kicker">COPY SHEET</span><h3>견적 텍스트</h3></div>
      <button id="copySheetClose" class="icon-btn" type="button" aria-label="닫기"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="qm-body"><pre id="copySheetText" class="qm-text"></pre></div>
      <footer class="qm-foot"><button id="copySheetClose2" class="pill primary" type="button">닫기</button></footer></div>`;
    document.body.appendChild(sheet);
    sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('#copySheetClose,#copySheetClose2')) sheet.hidden = true; });
  }
  sheet.hidden = false;
  $('#copySheetText').textContent = text;
}
/* ------------------------------------------------------------------ quote image (PNG · pure HTML5 canvas · 0 external libs) */
// GMS GLOBAL estimate sheet — obsidian #0b0b0c · ivory #f2f1ed · champagne bronze #c39f6b · square / 1px hairlines.
// Logical width 1080px, height follows the option-row count. Rendered at devicePixelRatio (capped 2×) for sharp text.
const QI_COLOR = {
  bg: '#0b0b0c', ink: '#f2f1ed', bronze: '#c39f6b', box: '#0f0f11',
  hair: 'rgba(242,241,237,0.14)', hairSoft: 'rgba(242,241,237,0.085)',
  muted: 'rgba(242,241,237,0.64)', faint: 'rgba(242,241,237,0.42)',
  bronzeLine: 'rgba(195,159,107,0.62)',
};
const QI_FONT = 'Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
const qiFont = (size, weight = 400) => `${weight} ${size}px ${QI_FONT}`;
const QI_GEO = {
  W: 1080, PAD: 64, HEADER_H: 148, PHOTO_H: 607.5,
  LABEL_W: 200, LABEL_GAP: 16, PRICE_GAP: 24,
  ROW_PAD: 19, ROW_LINE: 33, SWATCH: 24, SWATCH_GAP: 12,
  BOX_GAP: 40, BOX_H: 178, BOX_PAD: 34, BOX_DIV_W: 292,
  NOTE_GAP: 30, NOTE_LINE: 24, FOOT_GAP: 44, FOOT_PAD: 48,
};
// Official GMS A안 vector lockup (mark 952×900 + GMS wordmark 506.5×96.4 → 785.86 × 186.3), same paths as the site header.
const QI_LOGO = {
  mark: ['M0 0h952v100H100v200h852v100H0z', 'M0 500h952v400H0V800h852V600H0z'],
  word: [
    { t: [0, 0], d: 'M133.9 0H23A23 23 0 0 0 0 23V73.4A23 23 0 0 0 23 96.4H133.9V39.7H63.1V56.7H113.8V79.1H20.1V17.3H133.9Z' },
    { t: [174.8, 0], d: 'M0 0H26.02L80 77.72L133.98 0H160V96.4H139.9V24.85L90.21 96.4H69.79L20.1 24.85V96.4H0Z' },
    { t: [375.7, 0], d: 'M23 0H130.8V17.3H20.1V39.7H107.8A23 23 0 0 1 130.8 62.7V73.4A23 23 0 0 1 107.8 96.4H0V79.1H110.7V56.7H23A23 23 0 0 1 0 33.7V23A23 23 0 0 1 23 0Z' },
  ],
};
let qiLogoPaths = null;
function qiLogo() {
  if (!qiLogoPaths) {
    qiLogoPaths = {
      mark: QI_LOGO.mark.map((d) => new Path2D(d)),
      word: QI_LOGO.word.map((p) => ({ t: p.t, path: new Path2D(p.d) })),
    };
  }
  return qiLogoPaths;
}
function qiDrawLogo(ctx, x, y, height, color) {
  const k = height / 186.3;
  const lp = qiLogo();
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = color;
  ctx.save(); ctx.scale(0.207, 0.207); lp.mark.forEach((p) => ctx.fill(p)); ctx.restore();
  ctx.translate(279.36, 44.95);
  lp.word.forEach((p) => { ctx.save(); ctx.translate(p.t[0], p.t[1]); ctx.fill(p.path); ctx.restore(); });
  ctx.restore();
  return 785.86 * k;
}
// per-character tracking (works on every canvas implementation, no ctx.letterSpacing dependency)
function qiTrackedWidth(ctx, text, tracking) {
  const chars = [...String(text)];
  let w = 0;
  chars.forEach((ch, i) => { w += ctx.measureText(ch).width + (i < chars.length - 1 ? tracking : 0); });
  return w;
}
function qiTracked(ctx, text, x, y, tracking, align = 'left') {
  const total = qiTrackedWidth(ctx, text, tracking);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const ch of [...String(text)]) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + tracking; }
  ctx.textAlign = prev;
  return total;
}
function qiMid(ctx, sample, centerY) {
  const m = ctx.measureText(sample || '가');
  const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
  if (typeof asc === 'number' && typeof desc === 'number' && (asc + desc) > 0) return centerY + (asc - desc) / 2;
  const size = parseFloat((String(ctx.font).match(/([\d.]+)px/) || [0, 16])[1]) || 16;
  return centerY + size * 0.35;
}
function qiWrap(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const out = [];
  let cur = '';
  const charBreak = (word) => {
    let chunk = '';
    for (const ch of [...word]) {
      if (!chunk || ctx.measureText(chunk + ch).width <= maxW) chunk += ch;
      else { out.push(chunk); chunk = ch; }
    }
    return chunk;
  };
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width <= maxW) { cur = test; continue; }
    if (cur) { out.push(cur); cur = ''; }
    if (ctx.measureText(w).width <= maxW) cur = w;
    else cur = charBreak(w);
  }
  if (cur) out.push(cur);
  return out.length ? out : [''];
}
function qiDateStr(d) { return `${d.getFullYear()}. ${pad2(d.getMonth() + 1)}. ${pad2(d.getDate())}`; }

async function qiLoadPhoto(car) {
  const urls = [];
  try { urls.push(withPhotoV(resolvePhoto(car, 'front').url)); } catch (e) {}
  try { urls.push(photoUrl(car, 'front')); } catch (e) {}
  const seen = new Set();
  for (const u of urls) {
    if (!u || seen.has(u)) continue;
    seen.add(u);
    try { return await loadImage(u); } catch (e) { console.warn(e); }
  }
  return null; // → drawn placeholder, never a broken frame
}

function buildQuoteImagePlan(p) {
  const { car, cfg, q, tax } = p;
  const G = QI_GEO, W = G.W;
  const mc = document.createElement('canvas').getContext('2d');
  const F = {
    label: qiFont(18, 500), value: qiFont(23, 500),
    trim: qiFont(23, 600), paid: qiFont(21, 500), zero: qiFont(18, 400), free: qiFont(17, 600),
  };
  const priceFont = (t) => (t === 'trim' ? F.trim : t === 'zero' ? F.zero : t === 'free' ? F.free : F.paid);

  const rows = [];
  rows.push({ label: '트림', value: q.trim.name, price: wonFull(q.trim.price), tone: 'trim' });
  rows.push({ label: '외장 컬러', value: q.paint.name, swatch: q.paint.hex || '#888888', price: q.paint.price ? wonPlus(q.paint.price) : '기본', tone: q.paint.price ? 'paid' : 'zero' });
  rows.push({ label: '파워트레인', value: q.pt.name, price: q.pt.price ? wonPlus(q.pt.price) : '기본', tone: q.pt.price ? 'paid' : 'zero' });
  rows.push({ label: '휠', value: q.wh.name, price: q.wh.price ? wonPlus(q.wh.price) : '기본', tone: q.wh.price ? 'paid' : 'zero' });
  rows.push({ label: '내장', value: q.it.name, price: q.it.price ? wonPlus(q.it.price) : '기본', tone: q.it.price ? 'paid' : 'zero' });
  let pkgFirst = true;
  for (const r of q.rows) {
    if (r.group !== '옵션') continue;
    rows.push({
      label: pkgFirst ? '옵션 패키지' : '',
      value: r.name,
      price: r.free ? (r.note || '기본 포함') : wonPlus(r.price),
      tone: r.free ? 'free' : 'paid',
    });
    pkgFirst = false;
  }

  let priceW = 0;
  for (const r of rows) {
    mc.font = priceFont(r.tone);
    const w = r.tone === 'free' ? qiTrackedWidth(mc, r.price, 1) : mc.measureText(r.price).width;
    priceW = Math.max(priceW, w);
  }
  priceW = Math.ceil(priceW);
  const valueX = G.PAD + G.LABEL_W + G.LABEL_GAP;
  const priceX = W - G.PAD;
  const valueMaxW = Math.floor(priceX - priceW - G.PRICE_GAP - valueX);
  mc.font = F.value;
  for (const r of rows) {
    const avail = valueMaxW - (r.swatch ? G.SWATCH + G.SWATCH_GAP : 0);
    r.lines = qiWrap(mc, r.value, avail);
    r.h = G.ROW_PAD * 2 + r.lines.length * G.ROW_LINE;
  }

  const photoY = G.HEADER_H, photoH = G.PHOTO_H, photoBottom = photoY + photoH;
  const secTitleBase = photoBottom + 58;
  const secRuleY = photoBottom + 82;
  let y = secRuleY;
  for (const r of rows) { r.top = y; y += r.h; }
  const tableBottom = y;

  const boxX = G.PAD, boxW = W - G.PAD * 2;
  const boxTop = tableBottom + G.BOX_GAP, boxBottom = boxTop + G.BOX_H;
  const boxInnerX = boxX + G.BOX_PAD;
  const dividerX = priceX - G.BOX_PAD - G.BOX_DIV_W;
  const leftInnerW = dividerX - 28 - boxInnerX;

  const totalText = wonFull(q.total);
  let totalSize = 64;
  while (totalSize > 34) { mc.font = qiFont(totalSize, 600); if (mc.measureText(totalText).width <= leftInnerW) break; totalSize -= 2; }

  const rightX = dividerX + 30;
  const rightW = priceX - G.BOX_PAD - rightX;
  const taxLabel = `예상 ${tax.label}`;
  let taxLabelSize = 16;
  while (taxLabelSize > 11) { mc.font = qiFont(taxLabelSize, 500); if (mc.measureText(taxLabel).width <= rightW) break; taxLabelSize -= 1; }
  const taxValue = wonFull(tax.tax);
  let taxValueSize = 34;
  while (taxValueSize > 20) { mc.font = qiFont(taxValueSize, 500); if (mc.measureText(taxValue).width <= rightW) break; taxValueSize -= 1; }
  const reliefText = tax.relief ? `전기차 감면 −${wonFull(tax.relief)} 적용` : '';

  const noteText = '※ 모든 금액은 예시이며 실제 판매 견적이 아닙니다. 취득세는 지자체·차종·감면 여부에 따라 달라질 수 있습니다.';
  mc.font = qiFont(14.5, 400);
  const noteLines = qiWrap(mc, noteText, W - G.PAD * 2);
  const noteBase0 = boxBottom + G.NOTE_GAP;
  const noteLastBase = noteBase0 + (noteLines.length - 1) * G.NOTE_LINE;
  const footRuleY = noteLastBase + G.FOOT_GAP;
  const footBase = footRuleY + 42;
  const H = Math.ceil(footBase + G.FOOT_PAD);

  const catEn = CAT_EN[car.category] || car.category;
  const badgeText = [catEn, cfg.segment].filter(Boolean).join(' · ');
  return {
    W, H, rows, valueX, priceX, priceW, photoY, photoH, photoBottom, secTitleBase, secRuleY, tableBottom,
    boxX, boxW, boxTop, boxBottom, boxInnerX, dividerX, rightX, rightW,
    totalText, totalSize, taxLabel, taxLabelSize, taxValue, taxValueSize, reliefText,
    noteLines, noteBase0, footRuleY, footBase,
    carName: car.name, trimName: q.trim.name, badgeText, date: qiDateStr(new Date()),
  };
}

function drawQuoteImage(plan, img) {
  const G = QI_GEO, C = QI_COLOR, W = plan.W, H = plan.H;
  const scale = clamp(window.devicePixelRatio || 1, 1, 2); // 1080px logical · 1080/2160px pixels (crisp on iPhone/iPad Retina)
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

  // background
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

  // ── header: GMS A안 logo + GLOBAL/wordmark block · ESTIMATE SUMMARY · issue date
  const logoH = 44;
  const logoW = qiDrawLogo(ctx, G.PAD, (G.HEADER_H - logoH) / 2, logoH, C.ink);
  const divX = G.PAD + logoW + 22;
  ctx.fillStyle = C.hair; ctx.fillRect(divX, 49, 1, 50);
  ctx.fillStyle = C.ink; ctx.font = qiFont(19, 600);
  qiTracked(ctx, 'GLOBAL', divX + 22, 72, 3.2, 'left');
  ctx.fillStyle = C.bronze; ctx.font = qiFont(11.5, 600);
  qiTracked(ctx, 'BUILD & PRICE', divX + 22, 94, 2.4, 'left');
  ctx.fillStyle = C.bronze; ctx.font = qiFont(14, 600);
  qiTracked(ctx, 'ESTIMATE SUMMARY', W - G.PAD, 70, 4, 'right');
  ctx.fillStyle = C.muted; ctx.font = qiFont(13, 400);
  qiTracked(ctx, plan.date, W - G.PAD, 94, 2, 'right');
  ctx.fillStyle = C.hair; ctx.fillRect(0, G.HEADER_H - 1, W, 1);

  // ── main visual: exact front 3/4 studio photo, 16:9 full width
  ctx.save();
  ctx.beginPath(); ctx.rect(0, plan.photoY, W, plan.photoH); ctx.clip();
  if (img && img.naturalWidth) {
    const ia = img.naturalWidth / img.naturalHeight, ta = W / plan.photoH;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (ia > ta) { sw = sh * ta; sx = (img.naturalWidth - sw) / 2; }
    else if (ia < ta) { sh = sw / ta; sy = (img.naturalHeight - sh) / 2; }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, plan.photoY, W, plan.photoH);
  } else {
    const pg = ctx.createLinearGradient(0, plan.photoY, 0, plan.photoBottom);
    pg.addColorStop(0, '#17181c'); pg.addColorStop(1, '#0c0c0e');
    ctx.fillStyle = pg; ctx.fillRect(0, plan.photoY, W, plan.photoH);
    ctx.fillStyle = C.bronze; ctx.font = qiFont(12, 600);
    qiTracked(ctx, 'STUDIO PHOTO', W / 2, plan.photoY + plan.photoH / 2 - 6, 4, 'center');
    ctx.fillStyle = C.muted; ctx.font = qiFont(20, 500);
    ctx.textAlign = 'center'; ctx.fillText('화보를 불러오지 못했습니다', W / 2, plan.photoY + plan.photoH / 2 + 30); ctx.textAlign = 'left';
  }
  const sg = ctx.createLinearGradient(0, plan.photoBottom - 300, 0, plan.photoBottom);
  sg.addColorStop(0, 'rgba(11,11,12,0)');
  sg.addColorStop(0.55, 'rgba(11,11,12,0.72)');
  sg.addColorStop(1, 'rgba(11,11,12,0.96)');
  ctx.fillStyle = sg; ctx.fillRect(0, plan.photoBottom - 300, W, 300);
  ctx.restore();
  ctx.fillStyle = C.hair; ctx.fillRect(0, plan.photoBottom - 1, W, 1);

  // photo caption — left: car name · trim / right: segment badge
  let nameSize = 62;
  while (nameSize > 38) { ctx.font = qiFont(nameSize, 600); if (ctx.measureText(plan.carName).width <= 560) break; nameSize -= 2; }
  ctx.fillStyle = C.ink; ctx.font = qiFont(nameSize, 600);
  ctx.fillText(plan.carName, G.PAD, plan.photoBottom - 48);
  ctx.fillStyle = C.bronze; ctx.font = qiFont(19, 600);
  qiTracked(ctx, plan.trimName, G.PAD, plan.photoBottom - 18, 4, 'left');

  ctx.font = qiFont(15, 500);
  const bw = qiTrackedWidth(ctx, plan.badgeText, 1.6) + 34;
  const bh = 38, bx = W - G.PAD - bw, by = plan.photoBottom - 16 - bh;
  ctx.fillStyle = 'rgba(11,11,12,0.55)'; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = C.bronzeLine; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  ctx.fillStyle = C.bronze;
  qiTracked(ctx, plan.badgeText, bx + bw / 2, qiMid(ctx, plan.badgeText, by + bh / 2), 1.6, 'center');

  // ── selected specification table
  ctx.fillStyle = C.ink; ctx.font = qiFont(26, 600);
  ctx.fillText('선택 사양', G.PAD, plan.secTitleBase);
  const tw = ctx.measureText('선택 사양').width;
  ctx.fillStyle = C.bronze; ctx.font = qiFont(11, 600);
  qiTracked(ctx, 'SELECTED SPECIFICATION', G.PAD + tw + 16, plan.secTitleBase - 2, 2.6, 'left');
  ctx.fillStyle = C.hair; ctx.fillRect(G.PAD, plan.secRuleY, W - G.PAD * 2, 1);

  const F = { label: qiFont(18, 500), value: qiFont(23, 500), trim: qiFont(23, 600), paid: qiFont(21, 500), zero: qiFont(18, 400), free: qiFont(17, 600) };
  const priceFont = (t) => (t === 'trim' ? F.trim : t === 'zero' ? F.zero : t === 'free' ? F.free : F.paid);
  const priceColor = (t) => (t === 'trim' ? C.ink : t === 'zero' ? C.faint : t === 'free' ? C.bronze : 'rgba(242,241,237,0.92)');
  for (const r of plan.rows) {
    const firstCenter = r.top + G.ROW_PAD + G.ROW_LINE / 2;
    if (r.label) {
      ctx.fillStyle = C.bronze; ctx.font = F.label;
      qiTracked(ctx, r.label, G.PAD, qiMid(ctx, r.label, firstCenter), 1.6, 'left');
    }
    let vx = plan.valueX;
    if (r.swatch) {
      const sy = firstCenter - G.SWATCH / 2;
      ctx.fillStyle = r.swatch; ctx.fillRect(vx, sy, G.SWATCH, G.SWATCH);
      ctx.strokeStyle = 'rgba(242,241,237,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(vx + 0.5, sy + 0.5, G.SWATCH - 1, G.SWATCH - 1);
      vx += G.SWATCH + G.SWATCH_GAP;
    }
    ctx.fillStyle = C.ink; ctx.font = F.value;
    r.lines.forEach((ln, i) => {
      const cy = r.top + G.ROW_PAD + i * G.ROW_LINE + G.ROW_LINE / 2;
      ctx.fillText(ln, vx, qiMid(ctx, ln, cy));
    });
    ctx.font = priceFont(r.tone); ctx.fillStyle = priceColor(r.tone);
    if (r.tone === 'free') qiTracked(ctx, r.price, plan.priceX, qiMid(ctx, r.price, firstCenter), 1, 'right');
    else { ctx.textAlign = 'right'; ctx.fillText(r.price, plan.priceX, qiMid(ctx, r.price, firstCenter)); ctx.textAlign = 'left'; }
    ctx.fillStyle = C.hairSoft; ctx.fillRect(G.PAD, r.top + r.h - 1, W - G.PAD * 2, 1);
  }

  // ── total box: vehicle price (big) + estimated acquisition tax
  ctx.fillStyle = C.box; ctx.fillRect(plan.boxX, plan.boxTop, plan.boxW, G.BOX_H);
  ctx.strokeStyle = 'rgba(195,159,107,0.4)'; ctx.lineWidth = 1;
  ctx.strokeRect(plan.boxX + 0.5, plan.boxTop + 0.5, plan.boxW - 1, G.BOX_H - 1);
  ctx.fillStyle = C.bronze; ctx.fillRect(plan.boxX, plan.boxTop, plan.boxW, 2);

  ctx.fillStyle = 'rgba(242,241,237,0.88)'; ctx.font = qiFont(19, 500);
  ctx.fillText('차량가 합계', plan.boxInnerX, plan.boxTop + 48);
  const lw = ctx.measureText('차량가 합계').width;
  ctx.fillStyle = C.bronze; ctx.font = qiFont(10.5, 600);
  qiTracked(ctx, 'VEHICLE PRICE', plan.boxInnerX + lw + 14, plan.boxTop + 47, 2, 'left');
  ctx.fillStyle = C.ink; ctx.font = qiFont(plan.totalSize, 600);
  ctx.fillText(plan.totalText, plan.boxInnerX, plan.boxTop + 132);

  ctx.fillStyle = C.hair; ctx.fillRect(plan.dividerX, plan.boxTop + 30, 1, G.BOX_H - 60);

  ctx.fillStyle = 'rgba(242,241,237,0.72)'; ctx.font = qiFont(plan.taxLabelSize, 500);
  ctx.fillText(plan.taxLabel, plan.rightX, plan.boxTop + 48);
  ctx.fillStyle = C.ink; ctx.font = qiFont(plan.taxValueSize, 500);
  ctx.fillText(plan.taxValue, plan.rightX, plan.boxTop + 104);
  if (plan.reliefText) {
    ctx.fillStyle = C.bronze; ctx.font = qiFont(13, 500);
    ctx.fillText(plan.reliefText, plan.rightX, plan.boxTop + 134);
  }

  // ── reference note
  ctx.fillStyle = 'rgba(242,241,237,0.56)'; ctx.font = qiFont(14.5, 400);
  plan.noteLines.forEach((ln, i) => ctx.fillText(ln, G.PAD, plan.noteBase0 + i * G.NOTE_LINE));

  // ── footer
  ctx.fillStyle = C.hair; ctx.fillRect(G.PAD, plan.footRuleY, W - G.PAD * 2, 1);
  ctx.fillStyle = 'rgba(242,241,237,0.86)'; ctx.font = qiFont(13, 600);
  qiTracked(ctx, 'GMS GLOBAL · Build & Price', G.PAD, plan.footBase, 2.2, 'left');
  ctx.fillStyle = C.faint; ctx.font = qiFont(11, 400);
  qiTracked(ctx, 'singmingee.github.io/GMS', W - G.PAD, plan.footBase, 1.6, 'right');

  return cv;
}

let quoteImgBusy = false;
async function saveQuoteImage() {
  const car = currentCar(); if (!car || quoteImgBusy) return;
  const btn = $('#qmSave'); if (!btn) return;
  quoteImgBusy = true;
  const t0 = performance.now();
  btn.disabled = true; btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true');
  btn.textContent = '저장 중…';
  try {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    const p = quotePayload();
    const img = await qiLoadPhoto(car);
    const plan = buildQuoteImagePlan(p);
    const canvas = drawQuoteImage(plan, img);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) throw new Error('PNG blob failed');
    const wait = Math.max(0, 220 - (performance.now() - t0));
    if (wait) await new Promise((r) => setTimeout(r, wait));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `GMS-${car.slug}-${p.q.trim.id}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    showToast('견적서 이미지를 저장했습니다');
  } catch (e) {
    console.warn(e);
    showToast('견적서 이미지 저장에 실패했어요');
  } finally {
    quoteImgBusy = false;
    btn.disabled = false; btn.classList.remove('busy'); btn.removeAttribute('aria-busy');
    btn.textContent = '견적서 이미지 저장';
  }
}

/* ================================================================== SHOWCASE */
function setActiveStep(stepId) {
  $$('[data-step]').forEach((b) => b.classList.toggle('on', b.dataset.step === stepId));
}

function updateShowcaseUI(opts = {}) {
  const car = currentCar();
  if (!car) return;
  updateInfoUI(car);
  renderCfg(car);
  // photo + view segment
  $$('#scViewSeg .seg-btn').forEach((b) => {
    const on = b.dataset.photoView === state.view;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (!opts.keepPhoto) showPhoto(car, state.view);
  fitCanvas();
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
  showPhoto(car, view);
}

/* ---------------- showcase open / close / navigate ---------------- */
function openShowcase(slug) {
  const idx = state.cars.findIndex((c) => c.slug === slug);
  if (idx < 0) return;
  closeMenu();
  state.idx = idx;
  state.view = 'front';
  const sc = $('#showcase');
  sc.hidden = false;
  sc.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  updateShowcaseUI();
  flashSwipeHint();
  fitCanvas();
  setActiveStep('secTrim');
  sc.scrollTop = 0;
  const ss = $('#sideScroll'); if (ss) ss.scrollTop = 0;
}
function closeShowcase() {
  closeLightbox();
  if (state.quoteOpen) closeQuote();
  const sc = $('#showcase');
  sc.hidden = true;
  sc.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  const hdr = $('#siteHeader'); if (hdr) hdr.classList.remove('hide');
  // reflect any edits made inside the showcase back into the page
  renderBrand(); renderFilters(); renderGrid(); renderDiscover();
  showHero(state.heroIdx, { keepAuto: true });
}
function stepCar(delta) {
  if (state.idx < 0 || !state.cars.length) return;
  const n = state.cars.length;
  state.idx = ((state.idx + delta) % n + n) % n;
  state.view = 'front';
  updateShowcaseUI();
  flashSwipeHint();
  const ss = $('#sideScroll'); if (ss) ss.scrollTop = 0;
  sc.scrollTop = 0;
  setActiveStep('secTrim');
}
function flashSwipeHint() {
  const el = $('#scSwipeHint');
  if (!el) return;
  el.classList.add('show');
  clearTimeout(swipeHintTimer);
  swipeHintTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ---------------- lightbox (tap-to-zoom) ---------------- */
async function openLightbox() {
  const car = currentCar();
  if (!car) return;
  state.lightbox = 'photo';
  const lb = $('#lightbox');
  const view = $('#lbView');
  view.classList.remove('zoomed');
  $('#lbZoom').classList.remove('on');
  $('#lbZoom').setAttribute('aria-pressed', 'false');
  $('#lbZoom').textContent = '1× 확대';
  const paint = currentPaint(car);
  const res = resolvePhoto(car, state.view);
  $('#lbTitle').textContent = `GMS · ${car.name} ${paint.name} (${state.view === 'rear' ? '뒤 3/4' : '앞 3/4'})${res.note && res.noteText ? ' · ' + res.noteText : ''}`;
  lb.hidden = false;
  try {
    const oc = await renderPhotoCanvas(car, state.view);
    const blob = await new Promise((res2) => oc.toBlob(res2, 'image/jpeg', 0.92));
    if (lbBlobUrl) URL.revokeObjectURL(lbBlobUrl);
    lbBlobUrl = blob ? URL.createObjectURL(blob) : oc.toDataURL('image/jpeg', 0.92);
    $('#lbImg').src = lbBlobUrl;
    $('#lbImg').alt = `${car.name} ${paint.name} 스튜디오 화보`;
    $('#lbDownload').href = lbBlobUrl;
    $('#lbDownload').setAttribute('download', `GMS-${car.slug}_${state.view}_${photoFileTag(res)}.jpg`);
  } catch (e) {
    $('#lbImg').src = withPhotoV(res.url);
  }
}
// "자세히 보기" on a model card → fullscreen studio photo of that model (front 3/4)
function openLightboxFor(slug) {
  const idx = state.cars.findIndex((c) => c.slug === slug);
  if (idx < 0) return;
  state.idx = idx;
  state.view = 'front';
  showPhoto(currentCar(), 'front');
  openLightbox();
}

/* ---------------- HERITAGE 2024 showcase (studio photos only — no trims, no configurator, no pricing) ---------------- */
function currentHeritage() { return state.heritage[state.herIdx] || null; }
function heritagePhotoUrl(car, view) { return withPhotoV(view === 'rear' ? car.photoRear : car.photoFront); }
function openHeritage(slug) {
  const idx = state.heritage.findIndex((h) => h.slug === slug);
  if (idx < 0) return;
  closeMenu();
  state.herIdx = idx;
  state.herView = 'front';
  const m = $('#heritageModal');
  m.hidden = false;
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  showHeritage();
}
function closeHeritage() {
  closeLightbox();
  const m = $('#heritageModal');
  if (!m) return;
  m.hidden = true;
  m.setAttribute('aria-hidden', 'true');
  if ($('#showcase').hidden) document.body.classList.remove('modal-open');
}
function showHeritage() {
  const car = currentHeritage();
  if (!car) return;
  const n = state.heritage.length;
  const idxEl = $('#herIndex');
  if (idxEl) idxEl.textContent = `${pad2(state.herIdx + 1)} / ${pad2(n)}`;
  const setEk = (el, field, val) => { if (!el) return; el.dataset.ek = `her.${car.slug}.${field}`; el.textContent = val; };
  setEk($('#herDate'), 'date', car.date);
  setEk($('#herName'), 'name', car.name);
  setEk($('#herTag'), 'tag', car.tag);
  setEk($('#herDesc'), 'desc', car.desc);
  $$('#herViewSeg .seg-btn').forEach((b) => {
    const on = b.dataset.herView === state.herView;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const lines = $('#herLines');
  if (lines) {
    lines.innerHTML = state.heritage.map((h, i) => `<button type="button" class="hm-line${i === state.herIdx ? ' on' : ''}" role="tab" aria-selected="${i === state.herIdx}" aria-label="${esc(h.name)} 헤리티지 화보" data-her-jump="${i}"></button>`).join('');
  }
  const url = heritagePhotoUrl(car, state.herView);
  const fg = $('#herPhoto');
  const bg = $('#herPhotoBg');
  if (fg) {
    fg.classList.remove('show');
    const im = new Image();
    im.onload = () => {
      if (!currentHeritage() || currentHeritage().slug !== car.slug) return;
      fg.src = url;
      fg.alt = `${car.name} 2024 헤리티지 ${state.herView === 'rear' ? '뒤 3/4' : '앞 3/4'} 스튜디오 화보`;
      if (bg) bg.src = url;
      requestAnimationFrame(() => fg.classList.add('show'));
    };
    im.src = url;
  }
  applyEditable();
}
function setHerView(view) {
  if (view !== 'front' && view !== 'rear') return;
  if (state.herView === view) return;
  state.herView = view;
  showHeritage();
}
function stepHeritage(delta) {
  if (!state.heritage.length) return;
  const n = state.heritage.length;
  state.herIdx = ((state.herIdx + delta) % n + n) % n;
  state.herView = 'front';
  showHeritage();
}
async function heritageCanvas(car, view) {
  const img = await loadImage(heritagePhotoUrl(car, view));
  const oc = document.createElement('canvas'); oc.width = PHOTO_W; oc.height = PHOTO_H;
  oc.getContext('2d').drawImage(img, 0, 0, PHOTO_W, PHOTO_H);
  return oc;
}
async function saveHeritagePhoto() {
  const car = currentHeritage();
  if (!car) return;
  showToast('화보 저장 준비 중…');
  try {
    const oc = await heritageCanvas(car, state.herView);
    oc.toBlob((blob) => {
      if (!blob) { showToast('화보 저장에 실패했어요'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `GMS-HERITAGE-${car.slug}_${state.herView}.jpg`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('화보 저장됨');
    }, 'image/jpeg', 0.92);
  } catch (e) {
    showToast('화보 저장에 실패했어요');
  }
}
async function openHeritageLightbox() {
  const car = currentHeritage();
  if (!car) return;
  state.lightbox = 'heritage';
  const lb = $('#lightbox');
  const view = $('#lbView');
  view.classList.remove('zoomed');
  $('#lbZoom').classList.remove('on');
  $('#lbZoom').setAttribute('aria-pressed', 'false');
  $('#lbZoom').textContent = '1× 확대';
  const viewName = state.herView === 'rear' ? '뒤 3/4' : '앞 3/4';
  $('#lbTitle').textContent = `GMS HERITAGE · ${car.name} (${car.date}) ${viewName}`;
  lb.hidden = false;
  try {
    const oc = await heritageCanvas(car, state.herView);
    const blob = await new Promise((res2) => oc.toBlob(res2, 'image/jpeg', 0.92));
    if (lbBlobUrl) URL.revokeObjectURL(lbBlobUrl);
    lbBlobUrl = blob ? URL.createObjectURL(blob) : oc.toDataURL('image/jpeg', 0.92);
    $('#lbImg').src = lbBlobUrl;
    $('#lbImg').alt = `${car.name} 헤리티지 스튜디오 화보`;
    $('#lbDownload').href = lbBlobUrl;
    $('#lbDownload').setAttribute('download', `GMS-HERITAGE-${car.slug}_${state.herView}.jpg`);
  } catch (e) {
    $('#lbImg').src = heritagePhotoUrl(car, state.herView);
  }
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

/* ------------------------------------------------------------------ edit exports / import */
function exportData() {
  return {
    brand: { ...state.brand, ...state.overrides.brand },
    categories: state.data.categories,
    categoryLabels: { ...state.cats },
    heritage: state.heritage.map((h) => ({ slug: h.slug, name: h.name, tag: h.tag, date: h.date, desc: h.desc, photoFront: h.photoFront, photoRear: h.photoRear })),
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
      dims: c.dims,
      description: c.description,
      quote: c.quote,
      thumbPath: c.thumbPath,
      photoFront: c.photoFront,
      photoRear: c.photoRear,
      photoFrontJpg: c.photoFrontJpg,
      photoRearJpg: c.photoRearJpg,
    })),
  };
}

async function copyJson() {
  const text = JSON.stringify(exportData(), null, 2);
  const ok = await copyText(text);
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

// Rebuild live state from the base data + current overrides
function applyOverridesToState() {
  const ov = state.overrides;
  state.brand = { ...state.data.brand, ...(ov.brand || {}) };
  state.cats = {};
  (state.data.categories || []).forEach((c) => { state.cats[c] = (ov.cats && ov.cats[c] != null) ? ov.cats[c] : c; });
  state.heritage = (state.data.heritage || []).map((h) => ({ ...h, ...((ov.her && ov.her[h.slug]) || {}) }));
  state.cars = state.data.cars.map((c) => ({ ...c, ...((ov.cars && ov.cars[c.slug]) || {}) }));
}

function importData(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('invalid JSON');
  const ov = { brand: {}, cars: {}, cats: {}, her: {} };
  if (obj.brand && typeof obj.brand === 'object') ov.brand = { ...obj.brand };
  if (obj.cars && Array.isArray(obj.cars)) {
    for (const c of obj.cars) {
      if (!c || typeof c !== 'object' || !c.slug) continue;
      const base = state.data.cars.find((x) => x.slug === c.slug);
      if (!base) continue;
      const patch = {};
      for (const k of ['name', 'badge', 'category', 'year', 'quote', 'description', 'plateText', 'colorName', 'defaultColorHex', 'paintFinish']) {
        if (c[k] != null && String(c[k]) !== String(base[k] == null ? '' : base[k])) patch[k] = c[k];
      }
      if (Object.keys(patch).length) ov.cars[c.slug] = patch;
    }
  }
  if (obj.categoryLabels && typeof obj.categoryLabels === 'object') {
    for (const k of Object.keys(obj.categoryLabels)) {
      if (state.data.categories && state.data.categories.includes(k)) ov.cats[k] = String(obj.categoryLabels[k]);
    }
  }
  if (obj.heritage && Array.isArray(obj.heritage)) {
    for (const h of obj.heritage) {
      if (!h || typeof h !== 'object' || !h.slug) continue;
      const base = (state.data.heritage || []).find((x) => x.slug === h.slug);
      if (!base) continue;
      const patch = {};
      for (const k of ['name', 'tag', 'date', 'desc']) {
        if (h[k] != null && String(h[k]) !== String(base[k] == null ? '' : base[k])) patch[k] = h[k];
      }
      if (Object.keys(patch).length) ov.her[h.slug] = patch;
    }
  }
  state.overrides = ov;
  persist();
  applyOverridesToState();
  reRenderAll();
  if (!$('#showcase').hidden && currentCar()) updateShowcaseUI({ keepPhoto: false });
  if (!$('#heritageModal').hidden) showHeritage();
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(String(reader.result || ''));
      importData(obj);
      showToast('JSON을 불러왔습니다');
    } catch (e) {
      showToast('JSON을 읽지 못했어요');
    }
  };
  reader.readAsText(file, 'utf-8');
}

function doReset() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  state.overrides = { brand: {}, cars: {}, cats: {}, her: {} };
  applyOverridesToState();
  clearTimeout(saveTimer);
  reRenderAll();
  if (!$('#showcase').hidden && currentCar()) updateShowcaseUI({ keepPhoto: false });
  if (!$('#heritageModal').hidden) showHeritage();
  showToast('초기화됨');
}

/* ------------------------------------------------------------------ events */
function isEditingTarget(t) {
  return !!(t && t.closest && t.closest('[contenteditable="true"], [contenteditable="plaintext-only"], input, textarea'));
}

function attachHeritageGestures() {
  const wrap = $('#herPhotoWrap');
  if (!wrap) return;
  let sx = 0, sy = 0, moved = false, tracking = false;
  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .hm-bottom, .hm-copy')) return;
    tracking = true; moved = false; sx = e.clientX; sy = e.clientY;
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) moved = true;
  });
  wrap.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    if (e.target.closest('button, a, .hm-bottom, .hm-copy')) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      setHerView(dx < 0 ? 'rear' : 'front');
    } else if (!moved) {
      openHeritageLightbox();
    }
  });
  wrap.addEventListener('pointercancel', () => { tracking = false; });
}

function attachPhotoGestures() {
  const wrap = $('#photoWrap');
  let sx = 0, sy = 0, moved = false, tracking = false;
  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .sc-bottom, .stage-pill')) return;
    tracking = true; moved = false; sx = e.clientX; sy = e.clientY;
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) moved = true;
  });
  wrap.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    if (e.target.closest('button, a, .sc-bottom, .stage-pill')) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      setPhotoView(dx < 0 ? 'rear' : 'front');
      flashSwipeHint();
    } else if (!moved) {
      openLightbox();
    }
  });
  wrap.addEventListener('pointercancel', () => { tracking = false; });
}

function attachHeroGestures() {
  const hero = $('#hero');
  if (!hero) return;
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    heroSwipe = { x: e.clientX, y: e.clientY };
  });
  hero.addEventListener('pointerup', (e) => {
    if (!heroSwipe) return;
    const dx = e.clientX - heroSwipe.x, dy = e.clientY - heroSwipe.y;
    heroSwipe = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      showHero(state.heroIdx + (dx < 0 ? 1 : -1));
    }
  });
  hero.addEventListener('pointercancel', () => { heroSwipe = null; });
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { state.heroHover = true; clearInterval(heroTimer); } });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { state.heroHover = false; restartHeroAuto(); } });
}

let lastHeaderY = 0;
function updateHeaderOnScroll() {
  const h = $('#siteHeader');
  if (!h) return;
  const y = window.scrollY;
  h.classList.toggle('solid', y > 24);
  if (y > 480 && y > lastHeaderY + 4) h.classList.add('hide');
  else if (y < lastHeaderY - 4 || y < 120) h.classList.remove('hide');
  else if (y <= 24) h.classList.remove('hide');
  lastHeaderY = y;
}

/* ------------------------------------------------------------------ phone menu drawer */
const isPhoneLayout = () => window.matchMedia('(max-width: 760px), (orientation: landscape) and (max-height: 520px) and (max-width: 950px)').matches;
function openMenu() {
  const drawer = $('#menuDrawer');
  const toggle = $('#menuToggle');
  if (!drawer) return;
  drawer.hidden = false;
  if (toggle) toggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('modal-open');
}
function closeMenu() {
  const drawer = $('#menuDrawer');
  const toggle = $('#menuToggle');
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
  if ($('#showcase').hidden && $('#heritageModal').hidden) document.body.classList.remove('modal-open');
}

function bindEvents() {
  // header — logo: single click scrolls to top, triple-click quietly opens the admin code modal
  let logoClicks = 0, logoTimer = 0;
  $('#brandHome').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    logoClicks += 1;
    clearTimeout(logoTimer);
    if (logoClicks >= 3) {
      logoClicks = 0;
      openAdminModal();
      return;
    }
    logoTimer = setTimeout(() => { logoClicks = 0; }, 750);
  });
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  // admin code modal
  $('#adminForm').addEventListener('submit', (e) => { e.preventDefault(); submitAdminCode(); });
  $('#adminCancel').addEventListener('click', closeAdminModal);
  $('#adminModal').addEventListener('click', (e) => { if (e.target === $('#adminModal')) closeAdminModal(); });
  $('#adminCode').addEventListener('input', () => { const err = $('#adminError'); if (err) err.hidden = true; });

  // phone menu drawer (toggle / scrim / close / link navigation)
  const menuToggle = $('#menuToggle');
  const menuDrawer = $('#menuDrawer');
  if (menuToggle) menuToggle.addEventListener('click', () => {
    if (!menuDrawer) return;
    if (menuDrawer.hidden) openMenu(); else closeMenu();
  });
  if ($('#menuClose')) $('#menuClose').addEventListener('click', closeMenu);
  if ($('#menuScrim')) $('#menuScrim').addEventListener('click', closeMenu);
  document.addEventListener('click', (e) => {
    const item = e.target.closest('[data-menu-close]');
    if (!item) return;
    if (state.editMode && e.target.closest('[data-ek]')) return;
    closeMenu();
  });

  // hero slider
  $('#heroPrev').addEventListener('click', () => showHero(state.heroIdx - 1));
  $('#heroNext').addEventListener('click', () => showHero(state.heroIdx + 1));
  $('#heroLines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hero]');
    if (b) showHero(Number(b.dataset.hero));
  });
  $('#heroPause').addEventListener('click', () => setHeroPaused(!state.heroPaused));
  const heroMore = $('#heroMore');
  if (heroMore) heroMore.addEventListener('click', () => {
    const c = heroCars()[state.heroIdx];
    if (c) openLightboxFor(c.slug);
  });
  const toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  attachHeroGestures();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restartHeroAuto(); });

  // filters
  $('#filters').addEventListener('click', (e) => {
    if (state.editMode && e.target.closest('[data-ek]')) return;
    const b = e.target.closest('.filter-btn');
    if (b) setFilter(b.dataset.cat);
  });

  // "START YOUR JOURNEY" jump buttons
  document.addEventListener('click', (e) => {
    if (state.editMode && e.target.closest('[data-ek]')) return;
    const j = e.target.closest('[data-jump]');
    if (!j) return;
    if (j.dataset.filter) setFilter(j.dataset.filter);
    const target = document.querySelector(j.dataset.jump);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // open showcase from gallery cards / hero CTA / journey / discover (editable text keeps its own click in edit mode)
  document.addEventListener('click', (e) => {
    if (state.editMode && e.target.closest('[data-ek]')) return;
    const herOpen = e.target.closest('[data-her-open]');
    if (herOpen) { e.preventDefault(); openHeritage(herOpen.dataset.herOpen); return; }
    const lb = e.target.closest('[data-lightbox]');
    if (lb) { e.preventDefault(); openLightboxFor(lb.dataset.lightbox); return; }
    const open = e.target.closest('[data-open]');
    if (!open) return;
    e.preventDefault();
    let openSlug = open.dataset.open;
    if (openSlug === 'active-hero') {
      const hc = heroCars()[state.heroIdx];
      openSlug = hc ? hc.slug : HERO_SLUGS[0];
    }
    openShowcase(openSlug);
  });

  // heritage 2024 showcase modal
  $('#herClose').addEventListener('click', closeHeritage);
  $('#herPrev').addEventListener('click', () => stepHeritage(-1));
  $('#herNext').addEventListener('click', () => stepHeritage(1));
  $('#herViewSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-her-view]');
    if (b) setHerView(b.dataset.herView);
  });
  $('#herLines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-her-jump]');
    if (!b) return;
    state.herIdx = Number(b.dataset.herJump);
    state.herView = 'front';
    showHeritage();
  });
  const herZoomBtn = $('#herZoom');
  if (herZoomBtn) herZoomBtn.addEventListener('click', () => openHeritageLightbox());
  $('#herSave').addEventListener('click', () => saveHeritagePhoto());
  attachHeritageGestures();

  // BTO step breadcrumb ("01 트림 … 05 패키지")
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    const target = document.getElementById(step.dataset.step);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveStep(step.dataset.step);
  });
  // phone: keep the active breadcrumb step in sync while the option panel scrolls
  const sideScrollEl = $('#sideScroll');
  if (sideScrollEl) {
    const stepSecs = ['secTrim', 'secPaint', 'secSpec', 'secWheel', 'secOptions'];
    let spyRaf = 0;
    sideScrollEl.addEventListener('scroll', () => {
      if (!isPhoneLayout() || spyRaf) return;
      spyRaf = requestAnimationFrame(() => {
        spyRaf = 0;
        const line = sideScrollEl.getBoundingClientRect().top + 72;
        let cur = stepSecs[0];
        for (const id of stepSecs) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) cur = id;
        }
        if (sideScrollEl.scrollTop + sideScrollEl.clientHeight >= sideScrollEl.scrollHeight - 6) cur = stepSecs[stepSecs.length - 1];
        setActiveStep(cur);
      });
    }, { passive: true });
  }

  // showcase top bar
  $('#scClose').addEventListener('click', closeShowcase);
  $('#scPrev').addEventListener('click', () => stepCar(-1));
  $('#scNext').addEventListener('click', () => stepCar(1));

  // photo view segment
  $('#scViewSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo-view]');
    if (b) setPhotoView(b.dataset.photoView);
  });
  // zoom button
  $('#scZoom').addEventListener('click', () => openLightbox());
  // save buttons
  $('#scSaveFront').addEventListener('click', () => savePhoto('front'));
  $('#scSaveRear').addEventListener('click', () => savePhoto('rear'));

  // configurator delegated clicks
  const side = $('#scSide');
  side.addEventListener('click', (e) => {
    const up = e.target.closest('[data-upgrade]');
    if (up) { e.preventDefault(); e.stopPropagation(); upgradeTrim(Number(up.dataset.upgrade)); return; }
    const tr = e.target.closest('[data-trim]');
    if (tr) { selectTrim(Number(tr.dataset.trim)); return; }
    const pt = e.target.closest('[data-paint]');
    if (pt) { selectPaint(pt.dataset.paint); return; }
    const pw = e.target.closest('[data-pt]');
    if (pw) { selectPowertrain(pw.dataset.pt); return; }
    const wh = e.target.closest('[data-wheel]');
    if (wh) { selectWheel(wh.dataset.wheel); return; }
    const it = e.target.closest('[data-int]');
    if (it) {
      const cfg = cfgFor(currentCar().slug); const sel = selFor(currentCar().slug);
      const obj = cfg.interiors.find((x) => x.id === it.dataset.int);
      if (obj && isLocked(obj, sel.trim)) { showToast(`${trimNameAt(cfg, obj.minTrim)} 전용 내장 테마입니다`); return; }
      selectInterior(it.dataset.int); return;
    }
    const pk = e.target.closest('[data-pkg]');
    if (pk) { togglePackage(pk.dataset.pkg); return; }
  });

  $('#btnQuote').addEventListener('click', openQuote);
  $('#qmClose').addEventListener('click', closeQuote);
  $('#qmOk').addEventListener('click', closeQuote);
  $('#quoteModal').addEventListener('click', (e) => {
    if (e.target === $('#quoteModal')) { closeQuote(); return; }
    const d = e.target.closest('[data-down]');
    if (d) { setQuoteOpt('down', d.dataset.down); return; }
    const m = e.target.closest('[data-months]');
    if (m) { setQuoteOpt('months', m.dataset.months); return; }
  });
  $('#qmCopy').addEventListener('click', copyQuote);
  $('#qmSave').addEventListener('click', saveQuoteImage);

  // lightbox
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbZoom').addEventListener('click', () => toggleLightboxZoom(null));
  $('#lbView').addEventListener('click', (e) => {
    const view = $('#lbView');
    if (view.classList.contains('zoomed')) { toggleLightboxZoom(null); return; }
    if (e.target === $('#lbImg')) { toggleLightboxZoom(e); }
    else if (e.target === view) { closeLightbox(); }
  });

  // edit toolbar (visible only while admin edit mode is unlocked)
  $('#btnCopyJson').addEventListener('click', copyJson);
  $('#btnDownloadJson').addEventListener('click', downloadJson);
  $('#btnLockAdmin').addEventListener('click', lockAdmin);
  $('#editImportFile').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) handleImportFile(f);
    e.target.value = '';
  });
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
    // admin code modal takes priority
    if (!$('#adminModal').hidden) {
      if (e.key === 'Escape') closeAdminModal();
      return;
    }
    // phone menu drawer
    if (menuDrawer && !menuDrawer.hidden) {
      if (e.key === 'Escape') closeMenu();
      return;
    }
    const sheet = $('#copySheet');
    if (sheet && !sheet.hidden) {
      if (e.key === 'Escape') sheet.hidden = true;
      return;
    }
    if (state.quoteOpen) {
      if (e.key === 'Escape') closeQuote();
      return;
    }
    if (state.lightbox) {
      if (e.key === 'Escape') {
        if ($('#lbView').classList.contains('zoomed')) toggleLightboxZoom(null);
        else closeLightbox();
      }
      return;
    }
    // heritage 2024 showcase modal
    if (!$('#heritageModal').hidden) {
      if (e.key === 'Escape') closeHeritage();
      else if (e.key === 'ArrowLeft' && !isEditingTarget(e.target)) stepHeritage(-1);
      else if (e.key === 'ArrowRight' && !isEditingTarget(e.target)) stepHeritage(1);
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
    } else if (el.closest('#heritageGrid')) {
      clearTimeout(gridRerenderTimer);
      gridRerenderTimer = setTimeout(() => { renderHeritage(); }, 260);
    } else if (el.closest('#filters')) {
      clearTimeout(gridRerenderTimer);
      gridRerenderTimer = setTimeout(() => { renderFilters(); }, 260);
    } else if (el.closest('#discoverGrid')) {
      clearTimeout(gridRerenderTimer);
      gridRerenderTimer = setTimeout(() => { renderDiscover(); }, 260);
    }
  });

  const onResize = () => {
    if (!window.matchMedia('(max-width: 760px)').matches) closeMenu();
    fitCanvas();
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 180));

  attachPhotoGestures();
}

/* ------------------------------------------------------------------ boot */
function reRenderAll() {
  renderBrand(); renderFilters(); renderGrid(); renderDiscover(); renderHeritage();
  initHero();
}

async function boot() {
  bindEvents();
  try {
    const [res, resCfg] = await Promise.all([
      fetch('data/cars.json?v=23', { cache: 'no-store' }),
      fetch('data/configurator.json?v=23', { cache: 'no-store' }),
    ]);
    if (!res.ok) throw new Error('cars.json HTTP ' + res.status);
    if (!resCfg.ok) throw new Error('configurator.json HTTP ' + resCfg.status);
    const data = await res.json();
    const cfg = await resCfg.json();
    state.data = data;
    state.cfg = cfg;
    let ov = null;
    try { ov = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { ov = null; }
    if (ov && typeof ov === 'object') {
      state.overrides = {
        brand: (ov.brand && typeof ov.brand === 'object') ? ov.brand : {},
        cars: (ov.cars && typeof ov.cars === 'object') ? ov.cars : {},
        cats: (ov.cats && typeof ov.cats === 'object') ? ov.cats : {},
        her: (ov.her && typeof ov.her === 'object') ? ov.her : {},
      };
    }
    applyOverridesToState();
    loadCfgStore();
    state.loaded = true;
    captureBrandDefaults();
    reRenderAll();
    applyEditable();
    restartHeroAuto();
    // restore admin edit mode for the same browser session only
    try { if (sessionStorage.getItem(ADMIN_SESSION_KEY) === '1') setEditMode(true); } catch (e) {}
    window.__SHOWROOM_LOADED__ = true;
    window.__CFG_LOADED__ = true;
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
  isEditing: () => state.editMode,
  setFilter: (cat) => setFilter(cat),
  filterNow: () => state.filter,
  resetEdits: () => doReset(),
  exportData: () => exportData(),
  importData: (obj) => importData(obj),
  cars: () => state.cars.map((c) => ({ slug: c.slug, name: c.name, category: c.category, year: c.year, thumbPath: c.thumbPath, photoFront: c.photoFront, photoRear: c.photoRear })),
  setView: (v) => setPhotoView(v),
  openLightbox: () => openLightbox(),
  openLightboxFor: (slug) => openLightboxFor(slug),
  closeLightbox: () => closeLightbox(),
  // hero slider
  hero: () => ({ idx: state.heroIdx, total: heroCars().length, paused: state.heroPaused, slug: heroCars()[state.heroIdx] ? heroCars()[state.heroIdx].slug : null }),
  showHero: (i) => showHero(i),
  pauseHero: (p) => setHeroPaused(p),
  // heritage 2024 archive (photos only)
  heritage: () => state.heritage.map((h) => ({ slug: h.slug, name: h.name, tag: h.tag, date: h.date, desc: h.desc, photoFront: h.photoFront, photoRear: h.photoRear })),
  openHeritage: (slug) => openHeritage(slug),
  closeHeritage: () => closeHeritage(),
  heritageState: () => ({ open: !$('#heritageModal').hidden, idx: state.herIdx, view: state.herView, slug: currentHeritage() ? currentHeritage().slug : null }),
  setHerView: (v) => setHerView(v),
  stepHeritage: (d) => stepHeritage(d),
  // configurator API
  cfg: (slug) => cfgFor(slug || (currentCar() ? currentCar().slug : '')),
  selection: (slug) => { const c = slug ? effectiveCar(slug) : currentCar(); if (!c) return null; const cfg = cfgFor(c.slug); if (!cfg) return null; const sel = selFor(c.slug); reconcileSel(cfg, sel); const q = calcQuote(c, cfg, sel); return { ...sel, packages: [...sel.packages], quote: q, tax: taxInfo(c, cfg, q.total), finance: financeCalc(q.total, state.quote.down, state.quote.months), quoteOpt: { ...state.quote } }; },
  selectTrim: (i) => selectTrim(i),
  selectPaint: (id) => selectPaint(id),
  selectPowertrain: (id) => selectPowertrain(id),
  selectWheel: (id) => selectWheel(id),
  selectInterior: (id) => selectInterior(id),
  togglePackage: (id) => togglePackage(id),
  upgradeTrim: (i) => upgradeTrim(i),
  openQuote: () => openQuote(),
  closeQuote: () => closeQuote(),
  setQuoteOpt: (g, v) => setQuoteOpt(g, v),
  quoteText: () => quoteTextFor(quotePayload()),
  quoteJson: () => quoteJson(),
  quoteOpen: () => state.quoteOpen,
  savePhoto: (v) => savePhoto(v || state.view),
  renderPhotoCanvas: (slug, view, paintId) => {
    const c = effectiveCar(slug); if (!c) return null;
    if (paintId) { const s = selFor(c.slug); s.paint = paintId; }
    return renderPhotoCanvas(c, view || 'front');
  },
  fitCanvas: () => fitCanvas(),
  photo: () => {
    const car = currentCar(); if (!car) return null;
    const res = resolvePhoto(car, state.view);
    return { url: withPhotoV(res.url), exact: res.exact, shown: res.shown, lastChanged: state.lastChanged, shownUrl: shownPhotoUrl };
  },
  getState: () => ({
    loaded: state.loaded, filter: state.filter, editMode: state.editMode,
    showcaseOpen: !$('#showcase').hidden, slug: currentCar() ? currentCar().slug : null,
    index: state.idx, view: state.view, heroIdx: state.heroIdx, heroPaused: state.heroPaused,
    heritageOpen: !$('#heritageModal').hidden, herIdx: state.herIdx, herView: state.herView,
    lightbox: state.lightbox, toast: lastToast, quoteOpen: state.quoteOpen,
    lastChanged: state.lastChanged, photoUrl: shownPhotoUrl,
  }),
};

boot();
