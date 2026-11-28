import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { PROJECTS, CATEGORIES } from './data.js';
import { buildModel, mat, tree, box } from './models.js';

// ───────── 座標：經緯度 → 島上的位置 ─────────
const K = 40, LON0 = 120.95, LAT0 = 23.7, COSL = Math.cos(LAT0 * Math.PI / 180);
const geo = (lon, lat) => new THREE.Vector2((lon - LON0) * K * COSL, -(lat - LAT0) * K);
const TOP = 1.2;           // 島的地面高度
const PLOT = 7.4;          // 每塊建地的間距

// 台灣本島的大略輪廓（經度, 緯度）
const OUTLINE = [
  [121.51, 25.30], [121.62, 25.29], [121.75, 25.16], [121.93, 25.02], [121.85, 24.88], [121.82, 24.62],
  [121.86, 24.47], [121.70, 24.20], [121.62, 23.98], [121.52, 23.65], [121.42, 23.35], [121.33, 23.08],
  [121.18, 22.78], [121.02, 22.55], [120.88, 22.30], [120.86, 22.00], [120.82, 21.90], [120.72, 21.94],
  [120.70, 22.12], [120.62, 22.30], [120.52, 22.42], [120.40, 22.48], [120.28, 22.56], [120.20, 22.78],
  [120.12, 23.00], [120.05, 23.20], [120.12, 23.50], [120.18, 23.75], [120.30, 24.00], [120.45, 24.25],
  [120.62, 24.50], [120.80, 24.68], [120.93, 24.85], [121.02, 25.05], [121.20, 25.12], [121.38, 25.20],
];
const outline2D = OUTLINE.map(([lo, la]) => geo(lo, la));
function inside(p, poly = outline2D) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
const insideSquare = (p, r, poly) => [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]
  .every(([dx, dy]) => inside(new THREE.Vector2(p.x + dx, p.y + dy), poly));

// 金門：放在西邊的小島
const KINMEN_C = new THREE.Vector2(-62, -12);
const kinmenPoly = Array.from({ length: 10 }, (_, i) => {
  const a = i / 10 * Math.PI * 2, r = 9 + Math.sin(i * 2.3) * 1.5;
  return new THREE.Vector2(KINMEN_C.x + Math.cos(a) * r * 1.3, KINMEN_C.y + Math.sin(a) * r);
});

// 高鐵路線（台北→左營）
const HSR = [
  [121.61, 25.05], [121.52, 25.05], [121.46, 25.01], [121.21, 25.01], [121.04, 24.81], [120.82, 24.61],
  [120.62, 24.11], [120.57, 23.87], [120.42, 23.74], [120.32, 23.46], [120.29, 22.92], [120.31, 22.69],
].map(([lo, la]) => geo(lo, la));

const tickers = [];

// ───────── three.js 基本設定 ─────────
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
app.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(innerWidth, innerHeight);
labelRenderer.domElement.className = 'labels';
app.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const SKY_DAY = new THREE.Color('#bfe3f2'), SKY_NIGHT = new THREE.Color('#0d1b2a');
scene.background = SKY_DAY.clone();
scene.fog = new THREE.Fog(SKY_DAY.clone(), 220, 520);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 1500);
camera.position.set(110, 150, 150);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.44;
controls.minDistance = 12; controls.maxDistance = 360;
controls.target.set(0, 0, -5);

const hemi = new THREE.HemisphereLight('#ffffff', '#6a8d5a', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3dd', 2.2);
sun.position.set(80, 140, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 400 });
sun.shadow.bias = -0.0005;
scene.add(sun);

// ───────── 海 ─────────
const seaGeo = new THREE.PlaneGeometry(900, 900, 90, 90);
seaGeo.rotateX(-Math.PI / 2);
const seaBase = seaGeo.attributes.position.array.slice();
const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({
  color: '#3d8fc4', flatShading: true, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.93,
}));
sea.receiveShadow = true;
scene.add(sea);

// ───────── 島 ─────────
function makeIsland(poly, depth = 5) {
  const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(p.x, -p.y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 2.2, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [mat('#8cc56b'), mat('#e8d49c')]);
  m.position.y = TOP - depth - 1.2;
  m.receiveShadow = true; m.castShadow = true;
  scene.add(m);
  return m;
}
makeIsland(outline2D);
makeIsland(kinmenPoly);

// ───────── 安排建地位置（依真實位置，再互相推開避免重疊） ─────────
const hsrSamples = [];
for (let i = 0; i < HSR.length - 1; i++) for (let t = 0; t < 1; t += 0.1) hsrSamples.push(HSR[i].clone().lerp(HSR[i + 1], t));

const nodes = PROJECTS.map(p => {
  const anchor = p.islands ? KINMEN_C.clone() : geo(p.lon, p.lat);
  return { p, anchor, pos: anchor.clone(), poly: p.islands ? kinmenPoly : outline2D };
});
for (let iter = 0; iter < 600; iter++) {
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    const d = b.pos.clone().sub(a.pos); let L = d.length();
    if (L < PLOT) {
      if (L < 1e-3) { d.set(Math.random() - 0.5, Math.random() - 0.5); L = d.length(); }
      d.multiplyScalar((PLOT - L) / L * 0.5);
      a.pos.sub(d); b.pos.add(d);
    }
  }
  for (const n of nodes) {
    n.pos.lerp(n.anchor, 0.01);
    for (const s of hsrSamples) {
      const d = n.pos.clone().sub(s), L = d.length();
      if (L < 5 && L > 1e-3) n.pos.add(d.multiplyScalar((5 - L) / L * 0.3));
    }
    if (!insideSquare(n.pos, 3.6, n.poly)) {
      const c = n.p.islands ? KINMEN_C : new THREE.Vector2(n.anchor.x * 0.2, n.anchor.y);
      n.pos.lerp(c, 0.08);
    }
  }
}

// ───────── 放建築 ─────────
const pickables = [];
const items = nodes.map(n => {
  const color = CATEGORIES[n.p.cat].color;
  const model = buildModel(n.p, color);
  model.position.set(n.pos.x, TOP + 0.25, n.pos.y);
  model.rotation.y = 0;
  model.traverse(o => { if (o.isMesh) { o.userData.item = model; pickables.push(o); } });
  scene.add(model);

  const div = document.createElement('div');
  div.className = 'label';
  div.style.setProperty('--c', color);
  div.textContent = n.p.name;
  div.onclick = () => select(item);
  const label = new CSS2DObject(div);
  label.position.set(0, model.userData.height + 1.2, 0);
  model.add(label);

  const item = { p: n.p, model, label, div, grow: 0, target: 0, state: 'hidden' };
  model.userData.item = item;
  return item;
});

// ───────── 高鐵 ─────────
(function buildHSR() {
  const pts = HSR.map(p => new THREE.Vector3(p.x, TOP + 2, p.y));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const deck = new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.55, 4, false), mat('#d8d4cc'));
  deck.scale.y = 1; deck.castShadow = true; deck.receiveShadow = true; scene.add(deck);
  const L = curve.getLength();
  for (let d = 0; d < L; d += 4) {
    const p = curve.getPointAt(d / L);
    const pillar = box(0.5, 2, 0.5, mat('#bdb8ad'), p.x, TOP - 0.2, p.z);
    scene.add(pillar);
  }
  // 高鐵列車
  const trainG = new THREE.Group();
  const cars = [];
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Group();
    c.add(box(2.4, 0.8, 0.9, mat('#f7f7f5')), box(2.42, 0.18, 0.92, mat('#f27022'), 0, 0.15, 0), box(2.3, 0.2, 0.93, mat('#2b2f33'), 0, 0.5, 0));
    trainG.add(c); cars.push(c);
  }
  scene.add(trainG);
  let s = 0, dir = 1;
  tickers.push((t, dt) => {
    s += dt * 12 * dir;
    if (s > L - 16) { s = L - 16; dir = -1; }
    if (s < 0) { s = 0; dir = 1; }
    cars.forEach((c, i) => {
      const u = Math.min(1, Math.max(0, (s + i * 2.6) / L));
      const p = curve.getPointAt(u), tan = curve.getTangentAt(u);
      c.position.set(p.x, p.y + 0.55, p.z);
      c.rotation.y = Math.atan2(-tan.z, tan.x);
    });
  });
})();

// ───────── 裝飾：山、樹、房子 ─────────
const occupied = nodes.map(n => n.pos);
const free = (p, r) => occupied.every(o => o.distanceTo(p) > r) && hsrSamples.every(o => o.distanceTo(p) > 2.5);
function rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const rnd = rand(20101);

// 中央山脈
const mountainMats = [mat('#5f8f4e'), mat('#6f9e55'), mat('#7d8a6a')];
for (let i = 0; i < 260; i++) {
  const lat = 22.2 + rnd() * 2.9;
  const spine = 121.0 + (lat - 22.2) * 0.12 + (lat > 24.2 ? -(lat - 24.2) * 0.35 : 0);
  const lon = spine + (rnd() - 0.5) * 0.5;
  const p = geo(lon, lat);
  if (!inside(p) || !insideSquare(p, 3, outline2D) || !free(p, 7)) continue;
  const centrality = 1 - Math.min(1, Math.abs(lat - 23.5) / 1.6);
  const h = 4 + rnd() * 6 + centrality * 9;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3 + rnd() * 3, h, 6 + Math.floor(rnd() * 3)), mountainMats[i % 3]);
  cone.position.set(p.x, TOP + h / 2 - 0.3, p.y); cone.rotation.y = rnd() * 6;
  cone.castShadow = cone.receiveShadow = true; scene.add(cone);
  if (h > 14) {
    const snow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 6), mat('#f4f6f2'));
    snow.position.set(p.x, TOP + h - 1.4, p.y); scene.add(snow);
  }
}
// 樹
for (let i = 0; i < 700; i++) {
  const p = new THREE.Vector2(-40 + rnd() * 85, -70 + rnd() * 140);
  if (!inside(p) || !insideSquare(p, 1.5, outline2D) || !free(p, 4.6)) continue;
  const t = tree(p.x, p.y, 1.2 + rnd() * 1.2); t.position.y = TOP; scene.add(t);
}
for (let i = 0; i < 40; i++) {
  const p = KINMEN_C.clone().add(new THREE.Vector2((rnd() - 0.5) * 22, (rnd() - 0.5) * 16));
  if (!insideSquare(p, 1, kinmenPoly) || !free(p, 4.6)) continue;
  const t = tree(p.x, p.y, 1.3); t.position.y = TOP; scene.add(t);
}
// 城市房子
const houseCols = ['#efe6d2', '#e4d6bd', '#d9cdb5', '#f2ede3', '#cfd8dc'];
[[121.52, 25.04, 26], [121.30, 24.99, 12], [120.97, 24.80, 10], [120.67, 24.15, 18], [120.21, 23.00, 14],
 [120.31, 22.63, 20], [120.45, 23.48, 8], [121.60, 23.98, 6], [121.15, 22.76, 6], [121.75, 24.75, 6]]
  .forEach(([lo, la, n]) => {
    const c = geo(lo, la);
    for (let i = 0; i < n * 3; i++) {
      const p = c.clone().add(new THREE.Vector2((rnd() - 0.5) * 22, (rnd() - 0.5) * 22));
      if (!insideSquare(p, 1.5, outline2D) || !free(p, 4.8)) continue;
      const h = 0.8 + rnd() * (n > 15 ? 4 : 2);
      const b = box(1.2 + rnd() * 0.8, h, 1.2 + rnd() * 0.8, mat(houseCols[i % 5]), p.x, TOP, p.y);
      b.rotation.y = Math.floor(rnd() * 4) * Math.PI / 2;
      scene.add(b);
      occupied.push(p);
    }
  });

// 小船
const boats = [];
for (let i = 0; i < 8; i++) {
  const b = new THREE.Group();
  b.add(box(2, 0.4, 0.8, mat('#ffffff')), box(0.8, 0.5, 0.6, mat('#2e86ab'), -0.3, 0.4, 0));
  b.userData = { r: 95 + i * 9, a: i * 0.8, s: 0.02 + (i % 3) * 0.008 };
  scene.add(b); boats.push(b);
}

// ───────── 狀態、篩選、時間軸 ─────────
const YEAR_MIN = 2010, YEAR_MAX = 2026;
const state = {
  year: YEAR_MAX,
  cats: new Set(Object.keys(CATEGORIES)),
  status: 'all', // all | done | building
  query: '',
  labels: true,
  night: false,
  selected: null,
};
const statusAt = (p, y) => (p.start > y ? 'hidden' : (p.end && p.end <= y ? 'done' : 'building'));
function passes(it) {
  const s = statusAt(it.p, state.year);
  if (s === 'hidden' || !state.cats.has(it.p.cat)) return false;
  if (state.status !== 'all' && state.status !== s) return false;
  if (state.query && !(it.p.name + it.p.city).includes(state.query)) return false;
  return true;
}

function refresh() {
  let done = 0, building = 0;
  for (const it of items) {
    const s = statusAt(it.p, state.year);
    it.state = s;
    const show = passes(it);
    it.target = show ? (s === 'done' ? 1 : 0.5) : 0;
    it.model.userData.site.visible = s === 'building';
    it.div.classList.toggle('building', s === 'building');
    if (show) s === 'done' ? done++ : building++;
  }
  document.getElementById('stat-done').textContent = done;
  document.getElementById('stat-building').textContent = building;
  document.getElementById('year').textContent = state.year;
  renderList();
  if (state.selected) showInfo(state.selected);
}

// 側邊清單
const listEl = document.getElementById('list');
function renderList() {
  listEl.innerHTML = '';
  const sorted = items.filter(passes).sort((a, b) => (a.p.end || 9999) - (b.p.end || 9999));
  if (!sorted.length) listEl.innerHTML = '<li class="empty">沒有符合的建設</li>';
  for (const it of sorted) {
    const li = document.createElement('li');
    li.style.setProperty('--c', CATEGORIES[it.p.cat].color);
    li.innerHTML = `<span class="dot"></span><span class="nm">${it.p.name}</span>
      <span class="yr ${it.state}">${it.state === 'done' ? it.p.end : '施工中'}</span>`;
    li.onclick = () => select(it);
    if (state.selected === it) li.classList.add('active');
    listEl.appendChild(li);
  }
}

// 分類按鈕
const catEl = document.getElementById('cats');
for (const [key, c] of Object.entries(CATEGORIES)) {
  const b = document.createElement('button');
  b.className = 'chip on'; b.style.setProperty('--c', c.color);
  b.innerHTML = `<span class="dot"></span>${c.name}<small>${PROJECTS.filter(p => p.cat === key).length}</small>`;
  b.onclick = () => {
    state.cats.has(key) ? state.cats.delete(key) : state.cats.add(key);
    b.classList.toggle('on', state.cats.has(key)); refresh();
  };
  catEl.appendChild(b);
}
document.querySelectorAll('[data-status]').forEach(b => b.onclick = () => {
  state.status = b.dataset.status;
  document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b));
  refresh();
});
document.getElementById('search').oninput = e => { state.query = e.target.value.trim(); refresh(); };

// 時間軸
const slider = document.getElementById('slider');
slider.min = YEAR_MIN; slider.max = YEAR_MAX; slider.value = YEAR_MAX;
const ticksEl = document.getElementById('ticks');
for (let y = YEAR_MIN; y <= YEAR_MAX; y += 2) ticksEl.insertAdjacentHTML('beforeend', `<span>${y}</span>`);
slider.oninput = () => { state.year = +slider.value; refresh(); };
let playTimer = null;
const playBtn = document.getElementById('play');
playBtn.onclick = () => {
  if (playTimer) { clearInterval(playTimer); playTimer = null; playBtn.textContent = '▶'; return; }
  playBtn.textContent = '❚❚';
  if (state.year >= YEAR_MAX) { state.year = YEAR_MIN; slider.value = YEAR_MIN; refresh(); }
  playTimer = setInterval(() => {
    if (state.year >= YEAR_MAX) { clearInterval(playTimer); playTimer = null; playBtn.textContent = '▶'; return; }
    state.year++; slider.value = state.year; refresh();
  }, 900);
};

// 開關
document.getElementById('t-labels').onchange = e => { state.labels = e.target.checked; };
document.getElementById('t-night').onchange = e => { state.night = e.target.checked; };
document.getElementById('t-rotate').onchange = e => { controls.autoRotate = e.target.checked; };
controls.autoRotateSpeed = 0.4;
document.getElementById('toggle-panel').onclick = () => document.body.classList.toggle('panel-open');
document.getElementById('reset').onclick = () => { select(null); fly(new THREE.Vector3(0, 0, -5), new THREE.Vector3(110, 150, 150)); };

// ───────── 選取 & 鏡頭移動 ─────────
const marker = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), new THREE.MeshBasicMaterial({ color: '#ffcf33' }));
marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
const ring = new THREE.Mesh(new THREE.RingGeometry(4.3, 4.8, 32), new THREE.MeshBasicMaterial({ color: '#ffcf33', side: THREE.DoubleSide }));
ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);

const infoEl = document.getElementById('info');
function showInfo(it) {
  const p = it.p, c = CATEGORIES[p.cat], s = statusAt(p, YEAR_MAX);
  infoEl.style.setProperty('--c', c.color);
  infoEl.innerHTML = `
    <button class="close" aria-label="關閉">×</button>
    <div class="tag"><span class="dot"></span>${c.name}</div>
    <h2>${p.name}</h2>
    <div class="meta">
      <span>📍 ${p.city}</span>
      <span class="badge ${s}">${s === 'done' ? '已完成' : '施工中'}</span>
    </div>
    <div class="years">
      <div><small>開工</small><b>${p.start}</b></div>
      <div class="bar"><i style="width:${s === 'done' ? 100 : 55}%"></i></div>
      <div><small>${p.end ? '完工／通車' : '預計完工'}</small><b>${p.end || '—'}</b></div>
    </div>
    <p>${p.desc}</p>`;
  infoEl.querySelector('.close').onclick = () => select(null);
  infoEl.classList.add('show');
}
function select(it) {
  state.selected = it;
  items.forEach(i => i.div.classList.toggle('sel', i === it));
  if (!it) { infoEl.classList.remove('show'); marker.visible = ring.visible = false; renderList(); return; }
  showInfo(it);
  renderList();
  const target = it.model.position.clone();
  const offset = camera.position.clone().sub(controls.target).normalize().multiplyScalar(30);
  offset.y = Math.max(offset.y, 14);
  fly(target, target.clone().add(offset));
  document.body.classList.remove('panel-open');
}
let flight = null;
function fly(target, pos) {
  flight = { t: 0, fromT: controls.target.clone(), toT: target, fromP: camera.position.clone(), toP: pos };
}

// 點擊 & 滑過
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let downAt = null, hovered = null;
const tip = document.getElementById('tip');
function pick(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(pickables, false).find(h => {
    const it = h.object.userData.item.userData.item; return it && it.grow > 0.05;
  });
  return hit ? hit.object.userData.item.userData.item : null;
}
renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const it = pick(e); if (it) select(it);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  hovered = pick(e);
  renderer.domElement.style.cursor = hovered ? 'pointer' : '';
  if (hovered && !state.labels) {
    tip.textContent = hovered.p.name; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px';
    tip.classList.add('show');
  } else tip.classList.remove('show');
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
});

// ───────── 動畫迴圈 ─────────
const clock = new THREE.Clock();
let nightK = 0;
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;

  // 海浪
  const a = seaGeo.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) {
    const x = seaBase[i], z = seaBase[i + 2];
    a[i + 1] = Math.sin(x * 0.05 + t * 0.8) * 0.35 + Math.cos(z * 0.07 + t * 0.6) * 0.3 - 0.4;
  }
  seaGeo.attributes.position.needsUpdate = true;
  seaGeo.computeVertexNormals();

  // 建築生長
  for (const it of items) {
    it.grow += (it.target - it.grow) * Math.min(1, dt * 4);
    const g = it.grow;
    it.model.visible = g > 0.01;
    it.model.userData.body.scale.set(1, Math.max(0.001, g), 1);
    it.model.scale.setScalar(0.6 + Math.min(1, g * 2) * 0.4);
    it.model.userData.ticks.forEach(f => f(t));
  }
  tickers.forEach(f => f(t, dt));
  boats.forEach(b => {
    const u = b.userData; u.a += u.s * dt * 10;
    b.position.set(Math.cos(u.a) * u.r, -0.1 + Math.sin(t * 2 + u.r) * 0.1, Math.sin(u.a) * u.r * 1.1);
    b.rotation.y = -u.a;
  });

  // 選取標記
  if (state.selected) {
    const p = state.selected.model.position, h = state.selected.model.userData.height;
    marker.visible = ring.visible = true;
    marker.position.set(p.x, p.y + h + 3 + Math.sin(t * 3) * 0.4, p.z);
    marker.rotation.y = t * 2;
    ring.position.set(p.x, p.y + 0.05, p.z);
  }

  // 鏡頭飛行
  if (flight) {
    flight.t = Math.min(1, flight.t + dt * 1.2);
    const k = 1 - Math.pow(1 - flight.t, 3);
    controls.target.lerpVectors(flight.fromT, flight.toT, k);
    camera.position.lerpVectors(flight.fromP, flight.toP, k);
    if (flight.t >= 1) flight = null;
  }

  // 日夜
  nightK += ((state.night ? 1 : 0) - nightK) * Math.min(1, dt * 3);
  scene.background.lerpColors(SKY_DAY, SKY_NIGHT, nightK);
  scene.fog.color.copy(scene.background);
  sun.intensity = 2.2 * (1 - nightK) + 0.15;
  hemi.intensity = 1.1 * (1 - nightK) + 0.35;
  hemi.color.set(nightK > 0.5 ? '#8fa8ff' : '#ffffff');

  // 標籤：太遠時隱藏
  const dist = camera.position.distanceTo(controls.target);
  const showLabels = state.labels && dist < 150;
  for (const it of items) it.label.visible = showLabels && it.grow > 0.3;
  labelRenderer.domElement.classList.toggle('compact', dist > 90);

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(animate);
}

refresh();
animate();
document.getElementById('loading').classList.add('done');
