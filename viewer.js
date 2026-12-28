// GMS GLOBAL Virtual Showroom — 3D studio engine (Three.js r160, fully local / zero CDN)
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { DRACOLoader } from './vendor/loaders/DRACOLoader.js';

/* ------------------------------------------------------------------ base vehicle registry
   Real photorealistic .glb vehicles (CC BY 4.0 — see CREDITS.md).
   yaw rotates the raw model so the nose faces +Z; len normalises the overall length in metres.
   paint / accent / rim / head / tail list the source material roles we may re-tint.            */
export const BASE_MODELS = {
  dg_macan: {
    file: 'models/base/dg_macan.glb', yaw: Math.PI / 2, len: 4.70,
    paint: ['Color1Mtl', 'roof_paint'], accent: ['mirror_cap', 'stripe_paint'],
    credit: 'Base: Porsche Macan — Chen931222 / dream-car-garage · CC BY 4.0',
  },
  toyota_corolla_2020: {
    file: 'models/base/toyota_corolla_2020.glb', yaw: 0, len: 4.63,
    paint: ['paint'], accent: [],
    credit: 'Base: Toyota Corolla 2020 — Sketchfab CC BY 4.0 asset pack · CC BY 4.0',
  },
  hyundai_ioniq_5_n: {
    file: 'models/base/hyundai_ioniq_5_n.glb', yaw: 0, len: 4.71,
    paint: ['hHyundai_Ioniq5NRewardRecycled_2023Paint_Material1'], accent: ['red_paint'],
    credit: 'Base: Hyundai Ioniq 5 N — 007 / tangwang920 · CC BY 4.0',
  },
  kia_ev6_gt_line: {
    file: 'models/base/kia_ev6_gt_line.glb', yaw: 0, len: 4.68,
    paint: ['ev6_paint'], accent: ['ev6_trim'],
    credit: 'Base: Kia EV6 GT-Line — Nazh Design · CC BY 4.0',
  },
  dg_cx5: {
    file: 'models/base/dg_cx5.glb', yaw: 0, len: 4.55,
    paint: ['Paint_Color'], accent: ['mirror_cap', 'roof_paint', 'stripe_paint', 'stripe_roof'],
    credit: 'Base: Mazda CX-5 2020 — ItsDiyor / dream-car-garage · CC BY 4.0',
  },
  dg_gt43: {
    file: 'models/base/dg_gt43.glb', yaw: 0, len: 4.87,
    paint: ['gtishka_body'], accent: ['stripe_paint'],
    credit: 'Base: AMG GT 4-Door Coupe — ZapupaNekra · CC BY 4.0',
  },
  hyundai_ioniq_6: {
    file: 'models/base/hyundai_ioniq_6.glb', yaw: 0, len: 4.85,
    paint: ['M_2023_Hyundai_Ioniq_6_car_paint'], accent: [],
    credit: 'Base: Hyundai Ioniq 6 — Sketchfab CC BY 4.0 asset pack · CC BY 4.0',
  },
  toyota_gr_yaris_2021: {
    file: 'models/base/toyota_gr_yaris_2021.glb', yaw: 0, len: 3.99,
    paint: ['YarisToyota_GRYarisRewardRecycled_2021Paint_Material1'],
    accent: ['YarisToyota_GRYarisRewardRecycled_2021Carbon1_Material1', 'YarisToyota_GRYarisRewardRecycled_2021Coloured_Material1'],
    credit: 'Base: Toyota GR Yaris 2021 — 007 / tangwang920 · CC BY 4.0',
  },
  kia_stinger: {
    file: 'models/base/kia_stinger.glb', yaw: 0, len: 4.83,
    paint: ['BODY'], accent: ['black_gloss'],
    credit: 'Base: Kia Stinger (2018) — MattDoesBlender · CC BY 4.0',
  },
  hyundai_veloster_n: {
    file: 'models/base/hyundai_veloster_n.glb', yaw: 0, len: 4.24,
    paint: ['paint'], accent: [],
    credit: 'Base: Hyundai Veloster N 2022 — Sketchfab CC BY 4.0 asset pack · CC BY 4.0',
  },
  hyundai_ioniq_9: {
    file: 'models/base/hyundai_ioniq_9.glb', yaw: Math.PI / 2, len: 5.06,
    paint: ['clearcoat_biophilic_blue_ioniq9'], accent: [],
    credit: 'Base: Hyundai Ioniq 9 (2026) — geyges · Sketchfab Standard license (user-provided, 2026-12-28)',
  },
  mercedes_g63_amg: {
    file: 'models/base/mercedes_g63_amg.glb', yaw: 0, len: 4.72,
    paint: ['bodypaint'], accent: [],
    credit: 'Base: Mercedes-Benz G63 AMG — Black Snow / BlackSnow02 · CC BY 4.0 (Draco-optimised)',
  },
  cadillac_escalade: {
    file: 'models/base/cadillac_escalade.glb', yaw: 0, len: 5.38,
    paint: ['EPaint_Body_swb1'], accent: [],
    credit: 'Base: Cadillac Escalade Premium — RPMRender · Sketchfab Standard license (user-provided, 2026-12-28)',
  },
};

export const STAGE_INFO = {
  studio: { label: '조명 · 스튜디오', file: 'stages/showroom_cinematic_garage.glb', credit: 'Stage: "Realistic Car Garage" — Sagar Modi · CC BY 4.0' },
  mood:   { label: '조명 · 무드',   file: 'stages/showroom_studio_v1.glb',      credit: 'Stage: "Studio V1 For Car" — Velocity Motion · CC BY 4.0' },
};

export const SWATCHES = [
  { hex: '#0d0f13', name: '옵시디언 블랙' },
  { hex: '#e8eaee', name: '펄 화이트' },
  { hex: '#a8afb8', name: '메탈릭 실버' },
  { hex: '#263852', name: '딥 네이비' },
  { hex: '#475240', name: '올리브 드랩' },
  { hex: '#5e242c', name: '버건디 크림슨' },
  { hex: '#274240', name: '에메랄드 틸' },
  { hex: '#c7bfb0', name: '샴페인 실버' },
];

const FINISHES = {
  gloss:    { roughness: 0.16, metalness: 0.55, cc: 1.0,  ccr: 0.035, env: 1.15 },
  metallic: { roughness: 0.24, metalness: 0.72, cc: 1.0,  ccr: 0.05,  env: 1.20 },
  pearl:    { roughness: 0.20, metalness: 0.55, cc: 1.0,  ccr: 0.04,  env: 1.25 },
  satin:    { roughness: 0.36, metalness: 0.55, cc: 0.85, ccr: 0.16,  env: 1.05 },
  matte:    { roughness: 0.50, metalness: 0.42, cc: 0.30, ccr: 0.45,  env: 0.85 },
};

// camera presets — theta/phi in radians, targetY as a fraction of the car height
const VIEW_DEFS = {
  q_front: { theta: 0.700, phi: 1.400, targetY: 0.455, baseFov: 30 },
  front:   { theta: 0.000, phi: 1.495, targetY: 0.480, baseFov: 26 },
  rear:    { theta: Math.PI, phi: 1.495, targetY: 0.480, baseFov: 26 },
  side:    { theta: Math.PI / 2, phi: 1.510, targetY: 0.470, baseFov: 26 },
  q_rear:  { theta: 2.475, phi: 1.400, targetY: 0.455, baseFov: 30 },
  top:     { theta: 0.768, phi: 1.160, targetY: 0.430, baseFov: 26 },
};
export const VIEW_NAMES = ['q_front', 'front', 'rear', 'side', 'q_rear', 'top'];

const DEG = Math.PI / 180;
const ZOOM_MIN = 0.45, ZOOM_MAX = 1.65;
const PHI_MIN = 1.10, PHI_MAX = 1.535;
const FOV_MAX = 72;
// camera stays inside the showroom room (shared safe box for both stages)
const ROOM = { minX: -3.6, maxX: 3.6, minY: 0.32, maxY: 2.88, minZ: -5.4, maxZ: 4.2 };

/* ------------------------------------------------------------------ helpers */
function radialBlobTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.72)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function floorDecalTexture() {
  const S = 1024, cx = 512, cy = 512;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  // floor plane maps the canvas mirrored horizontally — flip so the lettering reads correctly in 3D
  g.translate(S, 0); g.scale(-1, 1);
  // rings
  g.strokeStyle = 'rgba(196,214,236,0.50)'; g.lineWidth = 3.5;
  g.beginPath(); g.arc(cx, cy, 486, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(196,214,236,0.22)'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(cx, cy, 428, 0, Math.PI * 2); g.stroke();
  // tick marks every 5 degrees
  for (let i = 0; i < 72; i++) {
    const a = (i * 5) * DEG;
    const r0 = i % 6 === 0 ? 496 : 506, r1 = 518;
    g.strokeStyle = i % 6 === 0 ? 'rgba(210,226,244,0.55)' : 'rgba(210,226,244,0.26)';
    g.lineWidth = i % 6 === 0 ? 3 : 1.5;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
  }
  // arc text helper
  const arcText = (text, radius, centerAngle, step, flip) => {
    g.font = '700 46px -apple-system, "Apple SD Gothic Neo", Pretendard, "Segoe UI", Roboto, sans-serif';
    g.fillStyle = 'rgba(224,236,250,0.72)';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const chars = [...text];
    for (let i = 0; i < chars.length; i++) {
      const off = (i - (chars.length - 1) / 2) * step;
      const a = centerAngle + (flip ? -off : off);
      g.save();
      g.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      g.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2));
      g.fillText(chars[i], 0, 0);
      g.restore();
    }
  };
  arcText('GMS GLOBAL', 458, -Math.PI / 2, 0.047, false);
  arcText('VIRTUAL SHOWROOM  ·  19 MODELS', 458, Math.PI / 2, 0.036, true);
  // zigzag S marks at left / right
  const drawS = (px, py, sc, rot) => {
    g.save(); g.translate(px, py); g.rotate(rot); g.scale(sc, sc);
    g.fillStyle = 'rgba(206,224,246,0.62)';
    g.beginPath();
    const pts = [[0, 0], [100, 0], [100, 19], [19, 19], [19, 48.5], [100, 48.5], [100, 97], [0, 97], [0, 116], [81, 116], [81, 67.5], [0, 67.5], [0, 19]];
    pts.forEach(([x, y], i) => { const xx = x - 50, yy = y - 58; if (i === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); });
    g.closePath(); g.fill(); g.restore();
  };
  drawS(cx - 458, cy, 0.30, -Math.PI / 2);
  drawS(cx + 458, cy, 0.30, Math.PI / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

/* PMREM studio environment (offline procedural softbox room) */
function buildEnvironment(renderer) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 30),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.055, 0.065), side: THREE.BackSide }));
  room.position.y = 6; env.add(room);
  const panel = (w, h, pos, rot, i, col = [1, 1, 1]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * i, col[1] * i, col[2] * i), side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); env.add(m); return m;
  };
  panel(12, 2.4, [0, 9, 0], [Math.PI / 2, 0, 0], 4.4);
  panel(7, 1.0, [0, 8.6, 4.5], [Math.PI / 2, 0, 0], 2.6);
  panel(12, 3.4, [0, 3.4, 10], [0, Math.PI, 0], 2.0);
  panel(12, 3.4, [0, 3.4, -10], [0, 0, 0], 2.4);
  panel(12, 3.4, [-10, 3.4, 0], [0, Math.PI / 2, 0], 2.2);
  panel(12, 3.4, [10, 3.4, 0], [0, -Math.PI / 2, 0], 2.0);
  panel(0.9, 5.5, [-9.4, 3.4, 3], [0, Math.PI / 2, 0], 5.0, [0.8, 0.9, 1.0]);
  panel(0.9, 5.5, [9.4, 3.4, 3], [0, -Math.PI / 2, 0], 5.0, [1.0, 0.9, 0.8]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.07, 0.075, 0.085) }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02; env.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.03); pm.dispose();
  return rt.texture;
}

/* ------------------------------------------------------------------ viewer factory */
export function createViewer({ canvas, container, onProgress, onLoading, onReady, onError, onStageCredit }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  let dirty = true; // on-demand rendering flag (declared early: resize()/setView() during init call markDirty)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090d);
  scene.environment = buildEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 220);

  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('./vendor/libs/draco/gltf/');
  loader.setDRACOLoader(draco);

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0xffe4c4, 0x0e1116, 0.60); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1dd, 2.5);
  key.position.set(4.5, 7.5, 5.5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4.5; key.shadow.camera.right = 4.5; key.shadow.camera.top = 5; key.shadow.camera.bottom = -4.5;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xbcd0ff, 1.25); rim.position.set(-6, 4.5, -6.5); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe6cc, 0.70); fill.position.set(-5, 2.6, 6.5); scene.add(fill);

  const LIGHTS = {
    studio: { hemi: 0.60, key: 2.5, keyCol: 0xfff1dd, rim: 1.25, rimCol: 0xbcd0ff, fill: 0.70, fillCol: 0xffe6cc, exp: 1.06 },
    mood:   { hemi: 0.46, key: 2.1, keyCol: 0xeaf1ff, rim: 1.9,  rimCol: 0x6fb6ff, fill: 0.42, fillCol: 0xcfdaf5, exp: 1.0 },
  };
  function applyLighting(mode) {
    const L = LIGHTS[mode] || LIGHTS.studio;
    hemi.intensity = L.hemi; key.intensity = L.key; key.color.setHex(L.keyCol);
    rim.intensity = L.rim; rim.color.setHex(L.rimCol);
    fill.intensity = L.fill; fill.color.setHex(L.fillCol);
    renderer.toneMappingExposure = L.exp;
  }

  /* ---------- floor decal + contact shadow (flat, flush on the floor — never floating) ---------- */
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4),
    new THREE.MeshBasicMaterial({ map: floorDecalTexture(), transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false }));
  decal.rotation.x = -Math.PI / 2; decal.position.y = 0.012; decal.renderOrder = 3; decal.visible = false; scene.add(decal);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: radialBlobTexture(), transparent: true, depthWrite: false, opacity: 0.62 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.008; blob.renderOrder = 2; blob.visible = false; scene.add(blob);

  /* ---------- stages ---------- */
  const stages = { studio: null, mood: null };
  let stageMode = 'studio';
  let stagesPromise = null;
  function normalizeStage(root, mode) {
    if (mode === 'studio') {
      // cinematic garage (real PBR room)
      root.traverse((o) => {
        if (!o.isMesh) return;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (!m) continue;
          if (m.isMeshStandardMaterial) {
            m.side = THREE.DoubleSide;
            m.envMapIntensity = 0.72;
            m.roughness = Math.max(0.35, Math.min(1, m.roughness ?? 0.6));
            m.metalness = Math.min(m.metalness ?? 0.2, 0.72);
          }
        }
        o.frustumCulled = false;
      });
      root.position.set(0, 0, -2.5);
    } else {
      // sleek LED studio tunnel
      root.traverse((o) => {
        if (!o.isMesh) return;
        const nm = String((o.material && o.material.name) || o.name || '');
        const oldM = o.material;
        let m;
        if (/Tile|Slate|Floor/i.test(nm)) {
          m = new THREE.MeshStandardMaterial({ map: oldM && oldM.map ? oldM.map : null, color: 0x2a2e36, roughness: 0.54, metalness: 0.36, envMapIntensity: 0.55, side: THREE.DoubleSide });
          if (m.map) { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; try { m.map.repeat.set(6, 6); } catch (e) {} }
        } else if (/light/i.test(nm)) {
          m = new THREE.MeshBasicMaterial({ color: 0xb9c8e6, toneMapped: false, side: THREE.DoubleSide });
        } else {
          m = new THREE.MeshStandardMaterial({ color: 0x121419, roughness: 0.46, metalness: 0.5, envMapIntensity: 0.65, side: THREE.DoubleSide });
        }
        try { if (oldM && oldM.dispose) oldM.dispose(); } catch (e) {}
        o.material = m; o.frustumCulled = false;
      });
      const sm = root.getObjectByName('studio_Material'), sl = root.getObjectByName('studio_lights');
      if (sm) sm.scale.x = 2.2; if (sl) sl.scale.x = 2.2;
      root.position.set(1.06, 0, -2.6);
    }
    root.visible = false;
    return root;
  }
  function loadStages() {
    if (stagesPromise) return stagesPromise;
    const one = (mode) => new Promise((resolve) => {
      loader.load(STAGE_INFO[mode].file, (gltf) => {
        const g = normalizeStage(gltf.scene, mode);
        g.name = 'stage_' + mode;
        stages[mode] = g; scene.add(g);
        resolve(g);
      }, undefined, (err) => { console.warn('stage load failed', mode, err); resolve(null); });
    });
    stagesPromise = Promise.all([one('studio'), one('mood')]).then(() => {
      if (stages[stageMode]) stages[stageMode].visible = true;
      markDirty();
    });
    return stagesPromise;
  }
  function setStage(mode) {
    if (!STAGE_INFO[mode]) mode = 'studio';
    stageMode = mode;
    loadStages().then(() => {
      for (const k of Object.keys(stages)) if (stages[k]) stages[k].visible = (k === mode);
    });
    applyLighting(mode);
    if (onStageCredit) onStageCredit(STAGE_INFO[mode].credit);
    markDirty();
  }

  /* ---------- base model cache (LRU) ---------- */
  // Keep exactly ONE decoded base vehicle on the GPU at a time (Safari/WebGL memory safety);
  // local .glb files load in well under a second, so instant re-showing is not worth the VRAM.
  const CACHE_MAX = 1;
  const baseCache = new Map(); // key -> { scene, roles: Map<Material,string>, originals }
  const useTick = new Map(); let tick = 0;

  function roleOf(m, def) {
    const n = m.name || '';
    if (def.paint.includes(n)) return 'paint';
    if (def.accent.includes(n)) return 'accent';
    if (/caliper|calliper/i.test(n)) return 'caliper';
    return '';
  }
  function initBaseMaterials(sceneObj, def) {
    const roles = new Map(); const originals = new Map();
    sceneObj.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = false;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (!m || roles.has(m)) continue;
        const r = roleOf(m, def);
        roles.set(m, r);
        originals.set(m, { color: m.color ? m.color.getHex() : 0xffffff, roughness: m.roughness, metalness: m.metalness });
        if (m.isMeshStandardMaterial) m.envMapIntensity = 1.05;
        if (m.transparent) { o.castShadow = false; }
      }
    });
    return { roles, originals };
  }
  function disposeBase(entry) {
    try {
      const mats = new Set();
      entry.scene.traverse((o) => { if (o.isMesh) { if (o.geometry) o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m && mats.add(m)); } });
      mats.forEach((m) => { for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap']) { const t = m[k]; if (t && t.dispose) t.dispose(); } m.dispose(); });
    } catch (e) {}
  }
  function evictCache(keepKey) {
    const keys = [...baseCache.keys()].filter((k) => k !== keepKey).sort((a, b) => (useTick.get(a) || 0) - (useTick.get(b) || 0));
    while (baseCache.size > CACHE_MAX && keys.length) {
      const k = keys.shift(); const e = baseCache.get(k); baseCache.delete(k);
      if (e && e.scene.parent) e.scene.parent.remove(e.scene);
      if (e) disposeBase(e);
    }
  }
  function loadBase(key) {
    if (baseCache.has(key)) { useTick.set(key, ++tick); return Promise.resolve(baseCache.get(key)); }
    const def = BASE_MODELS[key];
    if (!def) return Promise.reject(new Error('unknown base model ' + key));
    return new Promise((resolve, reject) => {
      loader.load(def.file, (gltf) => {
        const root = gltf.scene;
        const { roles, originals } = initBaseMaterials(root, def);
        const entry = { scene: root, roles, originals, def };
        baseCache.set(key, entry); useTick.set(key, ++tick);
        resolve(entry);
      }, (ev) => {
        if (ev && ev.total > 0 && onProgress) onProgress(Math.min(0.98, ev.loaded / ev.total));
      }, (err) => reject(err));
    });
  }

  /* ---------- car slot & paint ---------- */
  const carSlot = new THREE.Group(); scene.add(carSlot);
  let carDef = null; let baseEntry = null; let carNorm = null; let carReady = false; let loadToken = 0;
  let currentPaintHex = null;
  const bounds = { min: new THREE.Vector3(-1, 0, -2.3), max: new THREE.Vector3(1, 1.5, 2.3) };
  const corners = Array.from({ length: 8 }, () => new THREE.Vector3());
  function refreshCorners() {
    let i = 0;
    for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) corners[i++].set(x, y, z);
  }
  refreshCorners();

  function applyPaint(hex, finishOverride) {
    if (!baseEntry || !carDef) return;
    currentPaintHex = hex;
    const finish = FINISHES[finishOverride || carDef.paintFinish] || FINISHES.satin;
    const pc = new THREE.Color(hex);
    const ac = carDef.accentHex ? new THREE.Color(carDef.accentHex) : null;
    const wc = carDef.wheelAccentHex ? new THREE.Color(carDef.wheelAccentHex) : null;
    const seen = new Set();
    baseEntry.scene.traverse((o) => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (!m || seen.has(m)) continue; seen.add(m);
        const role = baseEntry.roles.get(m); const orig = baseEntry.originals.get(m);
        if (role === 'paint') {
          if (m.color) m.color.copy(pc);
          if ('roughness' in m) m.roughness = finish.roughness;
          if ('metalness' in m) m.metalness = finish.metalness;
          if ('clearcoat' in m) { m.clearcoat = finish.cc; m.clearcoatRoughness = finish.ccr; }
          if ('envMapIntensity' in m) m.envMapIntensity = finish.env;
          m.needsUpdate = true;
        } else if (role === 'accent') {
          if (m.color) m.color.copy(ac || new THREE.Color(orig.color));
          m.needsUpdate = true;
        } else if (role === 'caliper') {
          if (m.color) m.color.copy(wc || new THREE.Color(orig.color));
          m.needsUpdate = true;
        }
      }
    });
    markDirty();
  }

  function open(car) {
    carDef = car; carReady = false; currentPaintHex = car.defaultColorHex;
    loadToken++;
    const token = loadToken;
    const prevBase = baseEntry;
    if (carNorm) { carSlot.remove(carNorm); }
    carNorm = null; baseEntry = null;
    // free the previous base vehicle's GPU buffers BEFORE decoding the next one
    if (prevBase) {
      if (prevBase.scene.parent) prevBase.scene.parent.remove(prevBase.scene);
      for (const [k, e] of [...baseCache.entries()]) {
        if (k === car.baseModel) continue; // same base is reused (fresh paint/finish applied on load)
        baseCache.delete(k); disposeBase(e);
      }
      try { renderer.renderLists.dispose(); } catch (err) {}
    }
    bounds.min.set(-1, 0, -2.3); bounds.max.set(1, 1.5, 2.3);
    refreshCorners();
    if (onLoading) onLoading(0);
    loadStages();
    const p = loadBase(car.baseModel);
    p.then((entry) => {
      if (token !== loadToken) return;
      baseEntry = entry;
      const def = entry.def;
      const sceneObj = entry.scene;
      // detach from any previous holder & configure fresh transform
      if (sceneObj.parent) sceneObj.parent.remove(sceneObj);
      const norm = new THREE.Group();
      sceneObj.rotation.set(0, def.yaw, 0);
      sceneObj.position.set(0, 0, 0);
      sceneObj.scale.set(1, 1, 1);
      norm.add(sceneObj);
      norm.updateMatrixWorld(true);
      let b = new THREE.Box3().setFromObject(norm);
      const s0 = b.getSize(new THREE.Vector3());
      norm.scale.multiplyScalar(def.len / Math.max(0.001, Math.max(s0.x, s0.z)));
      norm.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(norm);
      const c = b.getCenter(new THREE.Vector3());
      norm.position.x -= c.x; norm.position.z -= c.z; norm.position.y -= b.min.y;
      norm.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(norm);
      bounds.min.copy(b.min); bounds.max.copy(b.max); refreshCorners();
      carNorm = norm; carSlot.add(norm);
      // reset view (instant) to 3/4 front
      setView('q_front', true);
      applyPaint(car.defaultColorHex);
      // contact shadow + decal sized to the car footprint
      const sz = b.getSize(new THREE.Vector3());
      blob.scale.set(sz.x + 1.15, sz.z + 1.15, 1); blob.visible = true;
      decal.visible = true;
      evictCache(car.baseModel);
      carReady = true;
      markDirty();
      if (onProgress) onProgress(1);
      if (onReady) onReady({ size: [sz.x, sz.y, sz.z] });
    }).catch((err) => {
      if (token !== loadToken) return;
      console.warn('car load failed', err);
      if (onError) onError(err);
    });
  }
  function close() { loadToken++; carReady = false; }

  /* ---------- camera state & fitting ---------- */
  const cur = { theta: 0.95, phi: 1.30, zoom: 1.35, fov: 32, target: new THREE.Vector3(0, 0.75, 0) };
  const tgt = { theta: 0.700, phi: 1.400, zoom: 1.0, fov: 32, target: new THREE.Vector3(0, 0.75, 0) };
  let currentView = 'q_front';
  let autoRotate = false;
  let W = 1, H = 1;

  const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _d = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  function fitRadius(theta, phi, fov, target, aspect) {
    const sp = Math.sin(phi), cp = Math.cos(phi);
    _v.set(sp * Math.sin(theta), cp, sp * Math.cos(theta));
    _f.copy(_v).negate();
    _r.crossVectors(_f, UP).normalize();
    _u.crossVectors(_r, _f).normalize();
    const tv = Math.tan(fov * Math.PI / 360), th = tv * aspect;
    let need = 0;
    for (const c of corners) {
      _d.copy(c).sub(target);
      const cx = Math.abs(_d.dot(_r)), cy = Math.abs(_d.dot(_u)), cz = _d.dot(_f);
      need = Math.max(need, cx / th - cz, cy / tv - cz);
    }
    return need * 1.12;
  }
  function roomMaxRadius(theta, phi, target) {
    const ux = Math.sin(phi) * Math.sin(theta), uy = Math.cos(phi), uz = Math.sin(phi) * Math.cos(theta);
    let r = 1e9;
    const lim = (o, d, lo, hi) => { if (Math.abs(d) < 1e-6) return; const b = d > 0 ? hi : lo; r = Math.min(r, (b - o) / d); };
    lim(target.x, ux, ROOM.minX, ROOM.maxX); lim(target.y, uy, ROOM.minY, ROOM.maxY); lim(target.z, uz, ROOM.minZ, ROOM.maxZ);
    return Math.max(0.6, r);
  }
  function solvedFov(theta, phi, target) {
    const base = (VIEW_DEFS[currentView] || VIEW_DEFS.q_front).baseFov;
    const aspect = W / Math.max(H, 1);
    const r0 = fitRadius(theta, phi, base, target, aspect);
    const rMax = roomMaxRadius(theta, phi, target) * 0.985;
    if (r0 <= rMax) return base;
    const f = 2 * Math.atan(Math.tan(base * Math.PI / 360) * r0 / rMax) * 180 / Math.PI;
    return Math.min(FOV_MAX, f);
  }
  function viewTarget(name) {
    const v = VIEW_DEFS[name] || VIEW_DEFS.q_front;
    const h = Math.max(0.3, bounds.max.y - bounds.min.y);
    return new THREE.Vector3(0, h * v.targetY, 0);
  }
  function setView(name, instant = false) {
    const v = VIEW_DEFS[name]; if (!v) return;
    currentView = name;
    let dt = v.theta - tgt.theta;
    dt = ((dt + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    tgt.theta = tgt.theta + dt;
    tgt.phi = v.phi; tgt.zoom = 1.0;
    tgt.target.copy(viewTarget(name));
    tgt.fov = solvedFov(tgt.theta, tgt.phi, tgt.target);
    if (instant) {
      cur.theta = tgt.theta; cur.phi = tgt.phi; cur.zoom = tgt.zoom; cur.fov = tgt.fov; cur.target.copy(tgt.target);
    }
    markDirty();
  }
  function resetView() { setView(currentView); }

  /* ---------- interaction ---------- */
  const pointers = new Map();
  let pinchStart = 0, pinchZoom0 = 1, lastTap = 0, lastTapX = 0, lastTapY = 0;
  function clampTarget() {
    tgt.phi = Math.min(PHI_MAX, Math.max(PHI_MIN, tgt.phi));
    tgt.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, tgt.zoom));
  }
  canvas.addEventListener('pointerdown', (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.classList.add('dragging');
    if (pointers.size === 2) {
      const p = [...pointers.values()];
      pinchStart = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      pinchZoom0 = tgt.zoom;
    }
    if (pointers.size === 1) {
      const now = performance.now();
      if (now - lastTap < 300 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 40) resetView();
      lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (!carReady) return;
    if (pointers.size === 1) {
      tgt.theta -= dx * 0.0052;
      tgt.phi -= dy * 0.0042 * (Math.PI / 1.5708 - 0.35);
      clampTarget();
    } else if (pointers.size === 2) {
      const q = [...pointers.values()];
      const dist = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y);
      if (pinchStart > 0) tgt.zoom = pinchZoom0 * (pinchStart / Math.max(dist, 1));
      clampTarget();
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = 0;
    if (pointers.size === 0) canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    tgt.zoom *= Math.exp(e.deltaY * 0.0009);
    clampTarget();
  }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- WebGL context recovery (mobile Safari / software GL) ---------- */
  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); contextLost = true; }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    try { resize(); if (baseEntry && carDef) applyPaint(currentPaintHex || carDef.defaultColorHex); } catch (err) {}
    markDirty();
  }, false);

  /* ---------- resize & loop ---------- */
  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    W = w; H = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    markDirty();
  }
  const ro = new ResizeObserver(() => resize());
  ro.observe(container);
  window.addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  function markDirty() { dirty = true; }
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!carReady || contextLost) return;
    if (autoRotate && pointers.size === 0) tgt.theta += dt * 0.34;
    tgt.fov = solvedFov(tgt.theta, tgt.phi, tgt.target);
    const eps = 1e-4;
    const moving = Math.abs(tgt.theta - cur.theta) > eps || Math.abs(tgt.phi - cur.phi) > eps ||
      Math.abs(tgt.zoom - cur.zoom) > eps || Math.abs(tgt.fov - cur.fov) > eps ||
      cur.target.distanceToSquared(tgt.target) > 1e-8;
    // render on demand only — saves battery/GPU on phones and keeps idle heat at zero
    if (!moving && !dirty) return;
    const k = 1 - Math.exp(-dt * 7.5);
    cur.theta += (tgt.theta - cur.theta) * k;
    cur.phi += (tgt.phi - cur.phi) * k;
    cur.zoom += (tgt.zoom - cur.zoom) * k;
    cur.fov += (tgt.fov - cur.fov) * k;
    cur.target.lerp(tgt.target, k);
    const aspect = W / Math.max(H, 1);
    const rFit = fitRadius(cur.theta, cur.phi, cur.fov, cur.target, aspect);
    const rMax = roomMaxRadius(cur.theta, cur.phi, cur.target) * 0.985;
    const r = Math.min(rFit * cur.zoom, rMax);
    const sp = Math.sin(cur.phi), cp = Math.cos(cur.phi);
    camera.fov = cur.fov;
    camera.aspect = aspect;
    camera.position.set(
      cur.target.x + r * sp * Math.sin(cur.theta),
      cur.target.y + r * cp,
      cur.target.z + r * sp * Math.cos(cur.theta)
    );
    camera.lookAt(cur.target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    dirty = moving; // keep rendering until the glide settles, then stop
    if (carReady && !window.__VIEWER_READY__) { window.__VIEWER_READY__ = true; }
  }
  requestAnimationFrame(frame);

  applyLighting('studio');
  setView('q_front', true);

  return {
    open, close, resize,
    setView, resetView,
    setStage, getStage: () => stageMode,
    applyPaint, getPaintColor: () => currentPaintHex,
    setAutoRotate: (v) => { autoRotate = !!v; },
    isAutoRotate: () => autoRotate,
    getState: () => ({
      ready: carReady, view: currentView, theta: tgt.theta, phi: tgt.phi, zoom: tgt.zoom,
      fov: +cur.fov.toFixed(2), cam: camera.position.toArray().map((n) => +n.toFixed(2)),
      target: cur.target.toArray().map((n) => +n.toFixed(2)), stage: stageMode, autoRotate, paint: currentPaintHex,
      cur: { theta: +cur.theta.toFixed(4), phi: +cur.phi.toFixed(4), zoom: +cur.zoom.toFixed(4), fov: +cur.fov.toFixed(2) },
      settled: Math.abs(tgt.theta - cur.theta) < 0.004 && Math.abs(tgt.phi - cur.phi) < 0.004 && Math.abs(tgt.zoom - cur.zoom) < 0.004 && Math.abs(tgt.fov - cur.fov) < 0.05,
    }),
    getBaseCredit: () => (baseEntry && baseEntry.def ? baseEntry.def.credit : ''),
    snap: () => { renderer.render(scene, camera); return canvas.toDataURL('image/png'); },
    _debug: { scene, camera, renderer, decal, blob, key, rim, fill, hemi },
    forceRender: () => { if (carReady) { cur.theta = tgt.theta; cur.phi = tgt.phi; cur.zoom = tgt.zoom; cur.fov = tgt.fov; cur.target.copy(tgt.target); markDirty(); } },
  };
}
