import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { PROJECTS, CATEGORIES, COUNTIES, NETWORK, SEA_AIR, GOV } from './data.js?v=202611290048';
import { buildModel, mat, box, cyl, train, facadeMat, M, cabCar, plainCar } from './models.js?v=202611290048';

// ───────── 基本常數 ─────────
const K = 160, LON0 = 120.95, LAT0 = 23.7, COSL = Math.cos(LAT0 * Math.PI / 180);
const geo = (lon, lat) => new THREE.Vector2((lon - LON0) * K * COSL, -(lat - LAT0) * K);
const TOP = 1.2;          // 島的地面高度
const CELL = 9.4;         // 園區裡每塊建地的格子大小
const GAP = 6;            // 島與島之間的海峽寬度
const tickers = [];
const T0 = performance.now();
let seed = 20101;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const BIOME_NAME = {
  metro: '都會', city: '城市', farm: '農業平原', hills: '丘陵', mountain: '高山', tropical: '熱帶',
  coast: '海岸', harbor: '港都', basalt: '玄武岩群島', minnan: '閩南聚落', stone: '石頭屋聚落', capital: '國家',
};

// ───────── three.js ─────────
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
scene.fog = new THREE.Fog(SKY_DAY.clone(), 500, 1100);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 3000);
// 地圖式操作：左鍵／單指拖曳＝平移，右鍵／雙指＝旋轉，滾輪／捏合＝縮放
const controls = new MapControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.screenSpacePanning = false;
controls.zoomToCursor = true;
controls.maxPolarAngle = Math.PI * 0.44;
controls.minDistance = 12; controls.maxDistance = 750;
controls.autoRotateSpeed = 0.3;

const hemi = new THREE.HemisphereLight('#ffffff', '#6a8d5a', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3dd', 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);

// ───────── 海 ─────────
const seaGeo = new THREE.PlaneGeometry(3600, 3600, 120, 120);
seaGeo.rotateX(-Math.PI / 2);
const seaBase = seaGeo.attributes.position.array.slice();
const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#3d8fc4', flatShading: true, roughness: 0.35, metalness: 0.1 }));
sea.receiveShadow = true;
scene.add(sea);

// ═════════ 1. 縣市島國 ═════════
const ZGAP = 2.6;           // 園區之間的間隔
const CORE = 10;            // 島中央保留給路網通過的半徑
// 把園區緊密排好（不重疊、避開中央），回傳最遠角落到中心的距離
function packZones(zones) {
  const placed = [];
  const far = (x, z, q) => Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => Math.hypot(x + sx * q.w / 2, z + sz * q.d / 2)));
  const nearO = (x, z, q) => Math.hypot(Math.max(Math.abs(x) - q.w / 2, 0), Math.max(Math.abs(z) - q.d / 2, 0));
  for (const q of zones.slice().sort((a, b) => b.w * b.d - a.w * a.d)) {
    let best = null, bestE = Infinity;
    for (let r = 0; r < 260 && !best; r += 1.5) {
      const steps = Math.max(8, Math.round(Math.PI * 2 * r / 1.5));
      for (let k = 0; k < steps; k++) {
        const a = k / steps * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (nearO(x, z, q) < CORE) continue;
        if (!placed.every(o => Math.abs(o.lx - x) >= (o.w + q.w) / 2 + ZGAP || Math.abs(o.lz - z) >= (o.d + q.d) / 2 + ZGAP)) continue;
        const e = far(x, z, q); if (e < bestE) { bestE = e; best = [x, z]; }
      }
    }
    q.lx = best[0]; q.lz = best[1]; placed.push(q);
  }
  return placed.length ? Math.max(...placed.map(q => far(q.lx, q.lz, q))) : 0;
}
const placeOf = p => p.county;
const plotProjects = PROJECTS.filter(p => !p.route);
const counties = COUNTIES.map((c, i) => {
  const plots = plotProjects.filter(p => placeOf(p) === c.id);
  // 同類建設集中成一個園區：每個園區是方格排列的建地
  const zones = Object.keys(CATEGORIES).map(cat => ({ cat, plots: plots.filter(p => p.cat === cat).sort((a, b) => a.start - b.start) }))
    .filter(z => z.plots.length).map(z => {
      const n = z.plots.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
      return { ...z, cols, rows, w: cols * CELL + 1.6, d: rows * CELL + 3.4 };
    });
  // 島的大小由排好的園區決定：建設越多、園區越大，領土就越大
  const E = packZones(zones);
  // 經過的路網越多，需要越多空間讓路線通過
  const nLines = NETWORK.filter(r => r.counties.includes(c.id)).length + PROJECTS.filter(p => p.route?.counties?.includes(c.id)).length;
  let R = zones.length ? (E + 4 + 3.2 * nLines) / 0.84 : 9;
  if (c.biome === 'mountain') R += 6;
  if (c.outlying) R = Math.max(8.5, R - 2);
  const pos = geo(c.lon, c.lat);
  return { ...c, plots, zones, R, pos, anchor: pos.clone(), phase: i * 1.7 + 0.3 };
});
const byId = Object.fromEntries(counties.map(c => [c.id, c]));
const radiusAt = (c, a) => c.R * (1 + 0.07 * Math.sin(3 * a + c.phase) + 0.05 * Math.sin(5 * a + c.phase * 2.3) + 0.03 * Math.sin(7 * a + c.phase * 0.7));
const inIsland = (c, x, z, margin = 0) => {
  const dx = x - c.pos.x, dz = z - c.pos.y;
  return Math.hypot(dx, dz) < radiusAt(c, Math.atan2(dz, dx)) - margin;
};
const countyAt = (x, z) => counties.find(c => Math.abs(x - c.pos.x) < c.R * 1.2 && Math.abs(z - c.pos.y) < c.R * 1.2 && inIsland(c, x, z));

// 環島鐵路是一個正圓：沿線縣市依順序排在圓周上，其他縣市照相對位置放在圓內或圓外
const TRA_IDS = NETWORK.find(r => r.loop).counties;
const ringSet = new Set(TRA_IDS);
const ringCs = TRA_IDS.map(id => byId[id]);
const RING_C = ringCs.reduce((v, c) => v.add(c.anchor), new THREE.Vector2()).divideScalar(ringCs.length);
const spans = ringCs.map(c => c.R * 1.15 + GAP / 2);
const spanTotal = spans.reduce((t, x) => t + 2 * x, 0);
const avgDist = ringCs.reduce((t, c) => t + c.anchor.distanceTo(RING_C), 0) / ringCs.length;
const RING_R = Math.max(spanTotal / (Math.PI * 2) * 1.12, avgDist);
// 依原本的繞行方向（順時針或逆時針）
let area2 = 0; ringCs.forEach((c, i) => { const n = ringCs[(i + 1) % ringCs.length]; area2 += (c.anchor.x - RING_C.x) * (n.anchor.y - RING_C.y) - (n.anchor.x - RING_C.x) * (c.anchor.y - RING_C.y); });
const RING_DIR = Math.sign(area2) || 1;
// 每個縣市保留原本的方位角，只在島太擠時沿著圓推開
const geoA = []; let prev = null;
for (const c of ringCs) {
  let a = Math.atan2(c.anchor.y - RING_C.y, c.anchor.x - RING_C.x);
  if (prev !== null) while ((a - prev) * RING_DIR <= 0) a += RING_DIR * Math.PI * 2;
  geoA.push(a); prev = a;
}
const ang = geoA.slice(), n = ang.length;
for (let it = 0; it < 2000; it++) {
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, wrap = j === 0 ? RING_DIR * Math.PI * 2 : 0;
    const gap = (ang[j] + wrap - ang[i]) * RING_DIR, need = (spans[i] + spans[j]) / RING_R;
    if (gap < need) { const d = (need - gap) / 2 * RING_DIR; ang[i] -= d; ang[j] += d; }
  }
  for (let i = 0; i < n; i++) ang[i] += (geoA[i] - ang[i]) * 0.01;
}
const RING_A0 = ang[0];
const oldPos = new Map();
ringCs.forEach((c, i) => {
  oldPos.set(c, c.anchor.clone());
  c.ringAngle = ang[i];
  c.anchor = new THREE.Vector2(RING_C.x + Math.cos(c.ringAngle) * RING_R, RING_C.y + Math.sin(c.ringAngle) * RING_R);
  c.pos = c.anchor.clone(); c.fixed = true;
});
// 其他縣市跟著附近的環線縣市一起移動
for (const c of counties) if (!c.fixed) {
  let ws = 0; const shift = new THREE.Vector2();
  for (const r of ringCs) { const o = oldPos.get(r), w = 1 / Math.pow(c.anchor.distanceTo(o) + 5, 2); ws += w; shift.add(r.anchor.clone().sub(o).multiplyScalar(w)); }
  c.anchor = c.anchor.clone().add(shift.divideScalar(ws)); c.pos = c.anchor.clone();
  // 離島一定在環的外側
  if (c.outlying) {
    const d = c.anchor.clone().sub(RING_C), need = RING_R + Math.max(...ringCs.map(r => r.R)) + c.R + GAP * 2;
    if (d.length() < need) { c.anchor = RING_C.clone().add(d.setLength(need)); c.pos = c.anchor.clone(); }
  }
}
for (let it = 0; it < 1200; it++) {
  const grow = Math.min(1, 0.15 + it / 700);
  for (let i = 0; i < counties.length; i++) for (let j = i + 1; j < counties.length; j++) {
    const a = counties[i], b = counties[j];
    if (a.fixed && b.fixed) continue;
    const d = b.pos.clone().sub(a.pos); const L = d.length() || 0.01;
    const need = ((a.R + b.R) * 1.15 + GAP) * (a.fixed || b.fixed ? 1 : grow);
    if (L < need) {
      let wa = b.R / (a.R + b.R), wb = a.R / (a.R + b.R);
      if (a.fixed) { wa = 0; wb = 1; } if (b.fixed) { wa = 1; wb = 0; }
      d.multiplyScalar((need - L) / L); a.pos.sub(d.clone().multiplyScalar(wa)); b.pos.add(d.clone().multiplyScalar(wb));
    }
  }
  if (it < 1000) for (const c of counties) if (!c.fixed) c.pos.lerp(c.anchor, 0.02);
}

const sandMat = mat('#e8d49c');
function makeIsland(c) {
  const pts = [];
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r = radiusAt(c, a); pts.push(new THREE.Vector2(c.pos.x + Math.cos(a) * r, -(c.pos.y + Math.sin(a) * r))); }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 5, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 2.2, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [mat(c.ground), sandMat]);
  m.position.y = TOP - 6.2; m.receiveShadow = true; m.castShadow = true;
  scene.add(m);
  // 國界：沿著海岸的彩色邊線
  const edge = [];
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r = radiusAt(c, a) - 0.4; edge.push(new THREE.Vector3(c.pos.x + Math.cos(a) * r, TOP + 0.08, c.pos.y + Math.sin(a) * r)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 144, 0.28, 5, true), mat(c.flag));
  scene.add(tube);
}
counties.forEach(makeIsland);

// ═════════ 2. 中央路網 ═════════
const STYLE = {
  hsr:     { y: TOP + 3.0, w: 1.9, off: 3.4, deck: '#d9d5cc', pillar: 0.7 },
  tra:     { y: TOP + 0.7, w: 1.6, off: -3.4, deck: '#8f8474', pillar: 0.6 },
  freeway: { y: TOP + 1.7, w: 2.8, off: 0, deck: '#55585d', pillar: 0.8 },
  road:    { y: TOP + 1.0, w: 1.9, off: 0.8, deck: '#5b5e62', pillar: 0.6 },
  mrt:     { y: TOP + 2.3, w: 1.2, off: 6.8, deck: '#d7d1e0', pillar: 0.5 },
};
// 環島鐵路：正圓
function ringCurve(ids) {
  const N = 180, a0 = byId[ids[0]].ringAngle, pts = [];
  for (let i = 0; i < N; i++) { const a = a0 + RING_DIR * i / N * Math.PI * 2; pts.push(new THREE.Vector3(RING_C.x + Math.cos(a) * RING_R, 0, RING_C.y + Math.sin(a) * RING_R)); }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  const knot = i => { let d = (byId[ids[i]].ringAngle - a0) * RING_DIR; d = ((d % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); return d / (Math.PI * 2); };
  return { curve, knot };
}
function makeCurve(ids, closed = false) {
  if (closed) return ringCurve(ids);
  const pts = ids.map(id => new THREE.Vector3(byId[id].pos.x, 0, byId[id].pos.y));
  if (pts.length === 2) { // 兩點之間稍微彎一下，比較自然
    const mid = pts[0].clone().lerp(pts[1], 0.5), n = new THREE.Vector3(-(pts[1].z - pts[0].z), 0, pts[1].x - pts[0].x).normalize();
    pts.splice(1, 0, mid.add(n.multiplyScalar(pts[0].distanceTo(pts[1]) * 0.06)));
    return { curve: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), knot: i => (i === 0 ? 0 : 1) };
  }
  const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
  return { curve, knot: i => closed ? i / pts.length : i / (pts.length - 1) };
}
// 沿曲線取樣，並往側邊偏移
function sample(curve, t0, t1, offset, per = 1.2) {
  const approx = curve.getLength() * (t1 - t0);
  const N = Math.max(8, Math.ceil(approx / per));
  const out = [];
  for (let k = 0; k <= N; k++) {
    const t = t0 + (t1 - t0) * k / N;
    const p = curve.getPoint(t), d = curve.getTangent(t);
    const n = new THREE.Vector2(-d.z, d.x).normalize();
    out.push({ x: p.x + n.x * offset, z: p.z + n.y * offset, t });
  }
  return out;
}
// 帶狀橋面
function ribbon(pts, y, w, th, m) {
  const pos = [], idx = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const n = new THREE.Vector2(-(b.z - a.z), b.x - a.x).normalize().multiplyScalar(w / 2);
    pos.push(p.x + n.x, y, p.z + n.y, p.x - n.x, y, p.z - n.y, p.x + n.x, y - th, p.z + n.y, p.x - n.x, y - th, p.z - n.y);
    if (i) {
      const o = (i - 1) * 4, q = i * 4;
      idx.push(o, q, o + 1, o + 1, q, q + 1, o + 2, o, q + 2, q + 2, o, q, o + 1, q + 1, o + 3, o + 3, q + 1, q + 3, o + 2, q + 2, o + 3, o + 3, q + 2, q + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
const groundY = (x, z) => (countyAt(x, z) ? TOP : -2);
// 依弧長取點，回傳位置、方向與側向
function follower(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const L = cum[cum.length - 1];
  const at = (d) => {
    d = Math.max(0, Math.min(L - 0.001, d));
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; cum[m] <= d ? lo = m : hi = m; }
    const k = (d - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
    const a = pts[lo], b = pts[hi];
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    return { x: a.x + dx * k, z: a.z + dz * k, angle: Math.atan2(-dz, dx), nx: -dz / len, nz: dx / len };
  };
  return { L, at };
}

const pillarList = [];       // 全部的橋墩（之後用 InstancedMesh 一次畫）
const routeSamples = [];     // 路網經過的點，用來讓建地避開
const routeLookup = {};      // 每條路網的曲線
function addPillars(pts, y, size, every = 3.4, list = pillarList) {
  let acc = every;
  for (let i = 1; i < pts.length; i++) {
    acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    if (acc < every) continue; acc = 0;
    const gy = groundY(pts[i].x, pts[i].z);
    list.push({ x: pts[i].x, z: pts[i].z, y0: gy, h: y - 0.3 - gy, s: size });
  }
}
function pillarsMesh(list, m) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), m, Math.max(1, list.length));
  const d = new THREE.Object3D();
  list.forEach((p, i) => { d.position.set(p.x, p.y0, p.z); d.scale.set(p.s, Math.max(0.1, p.h), p.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.count = list.length; im.castShadow = true;
  return im;
}

// 國門：路網進入一個縣市的地方
function gates(pts, y, w, group) {
  let prev = countyAt(pts[0].x, pts[0].z);
  for (let i = 1; i < pts.length; i++) {
    const c = countyAt(pts[i].x, pts[i].z);
    if (c && c !== prev) {
      const f = follower([pts[i - 1], pts[i]]).at(0);
      const g = new THREE.Group();
      const m = mat(c.flag);
      g.add(box(0.25, 2, 0.25, m, 0, 0, w / 2 + 0.2), box(0.25, 2, 0.25, m, 0, 0, -w / 2 - 0.2), box(0.35, 0.45, w + 0.8, m, 0, 2, 0), box(0.36, 0.18, w + 0.82, M.white(), 0, 2.1, 0));
      g.position.set(pts[i].x, y, pts[i].z); g.rotation.y = f.angle;
      group.add(g);
    }
    prev = c;
  }
}

const network = new THREE.Group(); scene.add(network);
const netItems = [];
for (const r of NETWORK) {
  const st = { ...STYLE[r.kind], ...(r.off != null ? { off: r.off } : {}) };
  const { curve, knot } = makeCurve(r.counties, r.loop);
  const pts = sample(curve, 0, 1, st.off);
  routeLookup[r.id] = { curve, knot, st, ids: r.counties, pts };
  routeSamples.push(...pts.map(p => ({ x: p.x, z: p.z, w: st.w })));
  const g = new THREE.Group();
  const deck = ribbon(pts, st.y, st.w, 0.35, mat(st.deck, { side: THREE.DoubleSide }));
  g.add(deck);
  const pl = []; addPillars(pts, st.y, st.pillar, 3.4, pl); g.add(pillarsMesh(pl, M.concrete()));
  gates(pts, st.y, st.w, g);
  const vg = new THREE.Group(); g.add(vg);
  decorateRoute(r.kind, pts, st, g, r, { vg });
  network.add(g);
  const item = { kind: 'network', r, g, vg, pts, st, anchor: new THREE.Vector3(pts[pts.length >> 1].x, st.y, pts[pts.length >> 1].z) };
  routeLookup[r.id].item = item;
  if (r.loop) window.__ringCheck = r.counties.map(id => {
    const c = byId[id]; const d = Math.min(...pts.map(q => Math.hypot(q.x - c.pos.x, q.z - c.pos.y)));
    return [c.name, +(d / c.R).toFixed(2)];
  });
  deck.userData.pick = item; netItems.push(item);
}

// 軌道、車道標線、電車線與行駛的車輛
function decorateRoute(kind, pts, st, g, r, opts = {}) {
  const y = st.y;
  if (kind === 'hsr' || kind === 'tra' || kind === 'mrt') {
    const gauge = kind === 'hsr' ? 0.42 : 0.36;
    for (const s of [-1, 1]) for (const side of kind === 'mrt' ? [0] : [-0.45, 0.45]) {
      g.add(ribbon(offsetPts(pts, side + s * gauge / 2), y + 0.06, 0.07, 0.06, M.steel()));
    }
  }
  if (kind === 'freeway' || kind === 'road') {
    for (const s of [-1, 1]) g.add(ribbon(offsetPts(pts, s * (st.w / 2 - 0.15)), y + 0.02, 0.07, 0.02, M.white()));
    g.add(ribbon(offsetPts(pts, 0), y + 0.02, 0.05, 0.02, mat('#f2c14e')));
  }
  if (opts.noVehicles) return;
  if (opts.vg) g = opts.vg;
  const f = follower(pts);
  if (kind === 'hsr') {
    for (let n = 0; n < 2; n++) movingTrain(g, f, y, { body: '#f7f7f5', stripe: '#f27022', cars: 6, len: 2.2, w: 0.7, h: 0.7 }, 14, n * 0.5, false, 0.45);
  } else if (kind === 'tra') {
    const liveries = ['#f08c1a', '#1f4f99', '#c8102e'];
    for (let n = 0; n < 3; n++) movingTrain(g, f, y, { cab: 'tra', stripe: liveries[n], cars: 5, len: 1.7, w: 0.6, h: 0.6 }, 8, n / 3, r && r.loop, n % 2 ? 0.45 : -0.45);
  } else if (kind === 'mrt') {
    for (let n = 0; n < 2; n++) movingTrain(g, f, y, { cab: 'tymrt', cars: 4, len: 1.5, w: 0.55, h: 0.55 }, 9, n * 0.5, false, 0);
  } else if (kind === 'freeway' || kind === 'road') {
    const colors = ['#d9413a', '#f2c14e', '#2e86ab', '#eeeeee', '#333333', '#4f9a45', '#ffffff'];
    const n = Math.min(40, Math.floor(f.L / 6));
    const cars = [];
    for (let i = 0; i < n; i++) {
      const c = new THREE.Group();
      const truck = i % 6 === 0;
      c.add(box(truck ? 1.2 : 0.6, truck ? 0.45 : 0.24, 0.32, mat(colors[i % colors.length])), box(0.3, 0.16, 0.3, M.darkGlass(), truck ? 0.4 : -0.03, truck ? 0.3 : 0.22, 0));
      g.add(c); cars.push({ c, d: rnd() * f.L, dir: i % 2 ? 1 : -1, v: 5 + rnd() * 4, lane: (i % 2 ? 1 : -1) * (st.w / 4) });
    }
    tickers.push((t, dt) => cars.forEach(o => {
      o.d = (o.d + o.v * dt * o.dir + f.L) % f.L;
      const p = f.at(o.d);
      o.c.position.set(p.x + p.nx * o.lane, y + 0.03, p.z + p.nz * o.lane);
      o.c.rotation.y = p.angle + (o.dir < 0 ? Math.PI : 0);
    }));
  }
}
function offsetPts(pts, off) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const n = new THREE.Vector2(-(b.z - a.z), b.x - a.x).normalize();
    return { x: p.x + n.x * off, z: p.z + n.y * off };
  });
}
function movingTrain(g, f, y, livery, speed, phase, loop, lane) {
  const cars = [];
  for (let i = 0; i < livery.cars; i++) {
    let c;
    if (livery.cab) {
      const o = { len: livery.len, w: livery.w, h: livery.h, stripe: livery.stripe };
      if (i === 0) c = cabCar(livery.cab, o);
      else if (i === livery.cars - 1) { const inner = cabCar(livery.cab, o); inner.rotation.y = Math.PI; c = new THREE.Group(); c.add(inner); }
      else c = plainCar(livery.cab, o);
    } else c = train({ ...livery, cars: 1, nose: (i === 0 || i === livery.cars - 1) && livery.len > 1.6 });
    g.add(c); cars.push(c);
  }
  let d = phase * f.L, dir = 1;
  const span = livery.cars * (livery.len + 0.08);
  tickers.push((t, dt) => {
    if (loop) d = (d + speed * dt) % f.L;
    else {
      d += speed * dt * dir;
      if (d > f.L - 1) { d = f.L - 1; dir = -1; }
      if (d < span) { d = span; dir = 1; }
    }
    cars.forEach((c, i) => {
      let di = d - i * (livery.len + 0.08);
      if (loop) di = (di + f.L) % f.L;
      const p = f.at(di);
      c.position.set(p.x + p.nx * lane, y + 0.08, p.z + p.nz * lane);
      c.rotation.y = p.angle;
    });
  });
}
// 台鐵電車線（南迴段另外由專案控制）
function catenary(pts, y, list) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    if (acc < 3) continue; acc = 0;
    const a = pts[i - 1], b = pts[i], n = new THREE.Vector2(-(b.z - a.z), b.x - a.x).normalize();
    list.push({ x: b.x + n.x * 1.0, z: b.z + n.y * 1.0, y0: y, h: 1.6, s: 0.08 });
  }
}

// ═════════ 3. 中央的線狀工程（屬於某條路網的一段，或新的一條線） ═════════
const routeItems = [];
for (const p of PROJECTS.filter(p => p.route)) {
  const r = p.route, g = new THREE.Group();
  let pts, st;
  if (r.network) {
    const base = routeLookup[r.network], ni = base.item;
    st = base.st; pts = base.pts; p._y = st.y;
    const site = new THREE.Group();
    site.add(ribbon(pts, p._y + 0.05, st.w + 0.4, 0.05, mat('#f0a530', { transparent: true, opacity: 0.55 })));
    ni.g.add(site);
    const mid = pts[pts.length >> 1];
    routeItems.push({ p, g: ni.g, site, vehicles: ni.vg, pts, anchor: new THREE.Vector3(mid.x, p._y, mid.z) });
    continue;
  }
  if (r.on) {
    const base = routeLookup[r.on];
    const i0 = base.ids.indexOf(r.from), i1 = base.ids.indexOf(r.to);
    st = base.st;
    pts = sample(base.curve, base.knot(i0), base.knot(i1), st.off);
    if (r.style === 'upperdeck') {
      const up = { ...st, y: st.y + 1.9, w: st.w - 0.3 };
      g.add(ribbon(pts, up.y, up.w, 0.3, mat('#c7c4bd', { side: THREE.DoubleSide })));
      const pl = []; addPillars(offsetPts(pts, st.w / 2 + 0.3), up.y, 0.4, 3.4, pl); g.add(pillarsMesh(pl, M.concrete()));
      decorateRoute('freeway', pts, up, g, null);
      p._y = up.y;
    } else if (r.style === 'electrify') {
      const pl = []; catenary(pts, st.y, pl); g.add(pillarsMesh(pl, M.dark()));
      g.add(ribbon(offsetPts(pts, 0.45), st.y + 1.5, 0.04, 0.03, M.dark()), ribbon(offsetPts(pts, -0.45), st.y + 1.5, 0.04, 0.03, M.dark()));
      p._y = st.y + 1.6;
    }
  } else {
    st = STYLE[r.kind];
    const { curve } = makeCurve(r.counties);
    pts = sample(curve, 0, 1, st.off);
    routeSamples.push(...pts.map(q => ({ x: q.x, z: q.z, w: st.w })));
    const deckM = mat(r.kind === 'mrt' ? st.deck : st.deck, { side: THREE.DoubleSide });
    g.add(ribbon(pts, st.y, st.w, 0.35, deckM));
    if (r.kind === 'mrt') g.add(ribbon(offsetPts(pts, st.w / 2), st.y + 0.05, 0.12, 0.2, mat(r.color)), ribbon(offsetPts(pts, -st.w / 2), st.y + 0.05, 0.12, 0.2, mat(r.color)));
    const pl = []; addPillars(pts, st.y, st.pillar, 3.4, pl); g.add(pillarsMesh(pl, M.concrete()));
    gates(pts, st.y, st.w, g);
    p._y = st.y;
    p._deckKind = r.kind;
  }
  const mid = pts[pts.length >> 1];
  const anchor = new THREE.Vector3(mid.x, p._y, mid.z);
  // 施工中：起重機和橘色標示
  const site = new THREE.Group();
  site.add(ribbon(pts, p._y + 0.05, (st.w || 2) + 0.4, 0.05, mat('#f0a530', { transparent: true, opacity: 0.55 })));
  const crane = new THREE.Group();
  for (let yy = 0; yy < p._y + 4; yy += 0.6) crane.add(box(0.3, 0.58, 0.3, mat('#f2b134'), 0, yy, 0));
  const jib = new THREE.Group(); jib.add(box(6, 0.2, 0.2, mat('#f2b134'), 1.8, 0, 0)); jib.position.y = p._y + 4; crane.add(jib);
  crane.position.set(mid.x + 3, groundY(mid.x + 3, mid.z), mid.z + 3);
  site.add(crane);
  tickers.push(t => { jib.rotation.y = Math.sin(t * 0.3) * 1.3; });
  g.add(site);
  scene.add(g);
  // 完工後才有車
  const vehicles = new THREE.Group(); g.add(vehicles);
  if (!r.on) decorateRoute(r.kind, pts, st, vehicles, null);
  routeItems.push({ p, g, site, vehicles, pts, anchor });
}

// 台鐵電車線（扣掉南迴段）
{
  const tra = routeLookup.tra, pl = [];
  const gaps = PROJECTS.filter(p => p.route?.on === 'tra' && p.route.style === 'electrify').map(p => {
    const a = tra.knot(tra.ids.indexOf(p.route.from)), b = tra.knot(tra.ids.indexOf(p.route.to));
    return [Math.min(a, b), Math.max(a, b)];
  });
  let part = [];
  for (const q of tra.pts) {
    if (gaps.some(([a, b]) => q.t > a && q.t < b)) { if (part.length > 1) catenary(part, tra.st.y, pl); part = []; }
    else part.push(q);
  }
  if (part.length > 1) catenary(part, tra.st.y, pl);
  network.add(pillarsMesh(pl, M.dark()));
}
network.add(pillarsMesh(pillarList, M.concrete()));

// ═════════ 4. 縣市裡的園區與建地 ═════════
const plotItems = [];
const zoneLabels = [];
function zoneSign(text, color) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 54; g.font = `900 ${size}px "Noto Sans TC", sans-serif`;
  while (g.measureText(text).width > 480) { size -= 3; g.font = `900 ${size}px "Noto Sans TC", sans-serif`; }
  g.fillText(text, 256, 50);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
}
function buildZone(c, z) {
  const cat = CATEGORIES[z.cat], col = new THREE.Color(cat.color);
  const g = new THREE.Group(); g.position.set(z.x, TOP, z.z);
  // 地面、圍籬、大門
  g.add(box(z.w, 0.08, z.d, mat('#' + col.clone().lerp(new THREE.Color('#ffffff'), 0.7).getHexString()), 0, 0, 0));
  const fm = mat(cat.color), hw = z.w / 2, hd = z.d / 2;
  g.add(box(z.w, 0.35, 0.18, fm, 0, 0.08, -hd), box(0.18, 0.35, z.d, fm, -hw, 0.08, 0), box(0.18, 0.35, z.d, fm, hw, 0.08, 0));
  const gap = 3.4;
  g.add(box(hw - gap / 2, 0.35, 0.18, fm, -(hw + gap / 2) / 2, 0.08, hd), box(hw - gap / 2, 0.35, 0.18, fm, (hw + gap / 2) / 2, 0.08, hd));
  g.add(box(0.35, 2.8, 0.35, fm, -gap / 2 - 0.2, 0, hd), box(0.35, 2.8, 0.35, fm, gap / 2 + 0.2, 0, hd));
  const signM = zoneSign(`${c.short}・${cat.zone}`, cat.color);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(gap + 1.6, 0.75, 0.2), [fm, fm, fm, fm, signM, signM]);
  sign.position.set(0, 2.9, hd); sign.castShadow = true; g.add(sign);
  scene.add(g);
  const div = document.createElement('div');
  div.className = 'zone-label'; div.style.setProperty('--c', cat.color);
  div.textContent = cat.zone;
  const lab = new CSS2DObject(div); lab.position.set(0, 3.8, hd); g.add(lab);
  zoneLabels.push({ lab, z });
}
for (const c of counties) {
  const near = routeSamples.filter(s => Math.abs(s.x - c.pos.x) < c.R * 1.25 + 4 && Math.abs(s.z - c.pos.y) < c.R * 1.25 + 4);
  c.near = near;
  const zs = c.zones;
  const fits = z => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([sx, sz]) => inIsland(c, z.x + sx * z.w / 2, z.z + sz * z.d / 2, 0.8));
  // 把排好的園區旋轉一個角度後放上島，跑一次排列，回傳問題數（壓到路網＋超出島）
  const runLayout = rot => {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    zs.forEach(z => { z.x = c.pos.x + z.lx * cr - z.lz * sr; z.z = c.pos.y + z.lx * sr + z.lz * cr; });
    const separate = (k = 0.5) => {
      for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
        const a = zs[i], b = zs[j], dx = b.x - a.x, dz = b.z - a.z;
        const ox = (a.w + b.w) / 2 + ZGAP - Math.abs(dx), oz = (a.d + b.d) / 2 + ZGAP - Math.abs(dz);
        if (ox > 0 && oz > 0) {
          if (ox < oz) { const sg = Math.sign(dx) || 1; a.x -= sg * ox * k; b.x += sg * ox * k; }
          else { const sg = Math.sign(dz) || 1; a.z -= sg * oz * k; b.z += sg * oz * k; }
        }
      }
    };
    for (let it = 0; it < 900; it++) {
      separate(0.5);
      for (const z of zs) {
        for (const sp of near) {
          const ex = Math.max(Math.abs(sp.x - z.x) - z.w / 2, 0), ez = Math.max(Math.abs(sp.z - z.z) - z.d / 2, 0);
          const dist = Math.hypot(ex, ez), need = sp.w / 2 + 1.6;
          if (dist < need) {
            const vx = z.x - sp.x, vz = z.z - sp.z, L = Math.hypot(vx, vz) || 1;
            z.x += vx / L * (need - dist) * 0.2; z.z += vz / L * (need - dist) * 0.2;
          }
        }
        if (!fits(z)) { z.x += (c.pos.x - z.x) * 0.05; z.z += (c.pos.y - z.z) * 0.05; }
      }
    }
    // 最後階段：避開路網、留在島上，並以「園區不重疊」為最優先
    const avoidRoutes = k => { for (const z of zs) for (const sp of near) {
      const ex = Math.max(Math.abs(sp.x - z.x) - z.w / 2, 0), ez = Math.max(Math.abs(sp.z - z.z) - z.d / 2, 0);
      const dist = Math.hypot(ex, ez), need = sp.w / 2 + 1.2;
      if (dist < need) { const vx = z.x - sp.x, vz = z.z - sp.z, L = Math.hypot(vx, vz) || 1; z.x += vx / L * (need - dist) * k; z.z += vz / L * (need - dist) * k; }
    } };
    for (let it = 0; it < 400; it++) {
      avoidRoutes(0.35);
      for (const z of zs) if (!fits(z)) { z.x += (c.pos.x - z.x) * 0.03; z.z += (c.pos.y - z.z) * 0.03; }
      separate(0.5);
    }
    for (let it = 0; it < 100; it++) separate(0.5);
    let bad = 0;
    for (const z of zs) {
      if (!fits(z)) bad++;
      if (near.some(sp => Math.abs(sp.x - z.x) < z.w / 2 + sp.w / 2 && Math.abs(sp.z - z.z) < z.d / 2 + sp.w / 2)) bad++;
    }
    return bad;
  };
  // 先試原本的角度，有問題再換 8 個角度，留下問題最少的
  let best = { bad: runLayout(0), rot: 0 };
  for (let k = 1; k < 8 && best.bad > 0; k++) { const bad = runLayout(k * Math.PI / 4); if (bad < best.bad) best = { bad, rot: k * Math.PI / 4 }; }
  if (best.rot !== 0 || best.bad > 0) runLayout(best.rot);
  c.nodes = [];
  for (const z of zs) {
    buildZone(c, z);
    z.plots.forEach((p, k) => {
      const col = k % z.cols, row = Math.floor(k / z.cols);
      const x = z.x - z.w / 2 + 0.8 + CELL / 2 + col * CELL, zz = z.z - z.d / 2 + 0.8 + CELL / 2 + row * CELL;
      const model = buildModel(p, CATEGORIES[p.cat].color);
      model.position.set(x, TOP + 0.3, zz);
      scene.add(model);
      const item = { p, model, g: model, anchor: model.position.clone(), county: c, zone: z };
      model.traverse(o => { if (o.isMesh) o.userData.pick = item; });
      plotItems.push(item);
      c.nodes.push({ p, x, z: zz });
    });
  }
}
const inZone = (c, x, z, r) => c.zones.some(q => Math.abs(x - q.x) < q.w / 2 + r && Math.abs(z - q.z) < q.d / 2 + r);
// 檢查：園區互相重疊、被路網穿過、超出島嶼的數量（給除錯用）
window.__zoneStats = (() => {
  const out = { overlap: [], route: [], offIsland: [] };
  for (const c of counties) {
    const zs = c.zones;
    for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
      const a = zs[i], b = zs[j];
      if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2) out.overlap.push(`${c.name}:${a.cat}/${b.cat}`);
    }
    for (const z of zs) {
      if (c.near.some(sp => Math.abs(sp.x - z.x) < z.w / 2 + sp.w / 2 && Math.abs(sp.z - z.z) < z.d / 2 + sp.w / 2)) out.route.push(`${c.name}:${z.cat}`);
      if (![[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([sx, sz]) => inIsland(c, z.x + sx * z.w / 2, z.z + sz * z.d / 2, 0))) out.offIsland.push(`${c.name}:${z.cat}`);
    }
  }
  return out;
})();

// ═════════ 5. 國旗、縣市府、地貌 ═════════
function findSpot(c, clear, prefer = 0) {
  let best = null, bestScore = Infinity;
  for (let k = 0; k < 400; k++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * c.R;
    const x = c.pos.x + Math.cos(a) * r, z = c.pos.y + Math.sin(a) * r;
    if (!inIsland(c, x, z, clear + 0.5)) continue;
    if (inZone(c, x, z, clear + 0.6)) continue;
    if (c.near.some(s => Math.hypot(s.x - x, s.z - z) < s.w / 2 + clear + 0.6)) continue;
    if ((c.taken || []).some(q => Math.hypot(q.x - x, q.z - z) < q.r + clear)) continue;
    const score = Math.abs(r - prefer * c.R);
    if (score < bestScore) { bestScore = score; best = { x, z }; }
  }
  if (best) (c.taken ||= []).push({ ...best, r: clear });
  return best;
}
function flagTexture(c) {
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = c.flag; g.fillRect(0, 0, 192, 128);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, 100, 192, 10);
  g.fillStyle = '#fff'; g.font = '900 62px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(c.short, 96, 56);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const flags = [];
const countyLabels = [];
for (const c of counties) {
  const spot = findSpot(c, 3.2, 0.25) || { x: c.pos.x, z: c.pos.y };
  c.capital = spot;
  const g = new THREE.Group(); g.position.set(spot.x, TOP, spot.z);
  // 縣市府
  g.add(box(3.4, 1.4, 2.2, M.white(), 0, 0, 0.6), box(3.6, 0.15, 2.4, mat(c.flag), 0, 1.4, 0.6));
  for (const x of [-1.2, -0.4, 0.4, 1.2]) g.add(cyl(0.1, 0.1, 1.4, M.white(), 8, x, 0, 1.8));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.8, 4), mat(c.flag)); roof.rotation.y = Math.PI / 4; roof.position.set(0, 1.95, 0.6); roof.scale.z = 0.7; g.add(roof);
  // 旗桿與國旗
  g.add(cyl(0.08, 0.1, 7, M.steel(), 8, -2.4, 0, -1.2));
  const fg = new THREE.PlaneGeometry(3.2, 2.1, 12, 2); fg.translate(1.6, 0, 0);
  const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagTexture(c), side: THREE.DoubleSide, roughness: 0.8 }));
  flag.position.set(-2.4, 6, -1.2); flag.castShadow = true; g.add(flag);
  flags.push({ flag, base: fg.attributes.position.array.slice(), phase: c.phase });
  scene.add(g);
  g.traverse(o => { if (o.isMesh) o.userData.pick = { kind: 'county', c }; });
  // 縣市名稱
  const div = document.createElement('div');
  div.className = 'county-label'; div.style.setProperty('--c', c.flag);
  div.innerHTML = `<span class="flag"></span>${c.name}<small>${PROJECTS.filter(p => p.county === c.id).length}</small>`;
  div.onclick = () => selectCounty(c);
  const lab = new CSS2DObject(div); lab.position.set(-1, 8.4, -1.2); g.add(lab);
  countyLabels.push({ lab, div, c });
}

// ── 地貌（大量物件用 InstancedMesh） ──
const inst = {};
const push = (k, x, y, z, sx, sy, sz, color, ry = 0) => (inst[k] ||= []).push({ x, y, z, sx, sy, sz, color, ry });
function decorFree(c, x, z, r = 0.8) {
  if (!inIsland(c, x, z, r + 0.8)) return false;
  if (inZone(c, x, z, r + 0.3)) return false;
  if (c.near.some(s => Math.hypot(s.x - x, s.z - z) < s.w / 2 + r + 0.7)) return false;
  if ((c.taken || []).some(q => Math.hypot(q.x - x, q.z - z) < q.r + r)) return false;
  return true;
}
const treeCols = ['#4c9444', '#5aa34d', '#3f8a3d', '#6aac53'];
function scatter(c, count, fn) {
  for (let k = 0; k < count; k++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * c.R * 1.1;
    const x = c.pos.x + Math.cos(a) * r, z = c.pos.y + Math.sin(a) * r;
    fn(x, z, r / c.R);
  }
}
const addTree = (c, x, z, s = 1) => {
  if (!decorFree(c, x, z, 0.5 * s)) return;
  push('trunk', x, TOP, z, s, s * 0.6, s, '#7a5534');
  push('crown', x, TOP + s * 0.5, z, s, s * 1.1, s, treeCols[Math.floor(rnd() * 4)]);
};
const addHouse = (c, x, z, w, h, color, roof) => {
  if (!decorFree(c, x, z, w * 0.75)) return false;
  const ry = Math.floor(rnd() * 4) * Math.PI / 2;
  push(h > 3 ? 'tower' : 'house', x, TOP, z, w, h, w * (0.8 + rnd() * 0.4), color, ry);
  if (roof) push('roof', x, TOP + h, z, w * 1.05, 0.5 + w * 0.15, w * 1.05, roof, ry);
  c.taken.push({ x, z, r: w * 0.7 });
  return true;
};
const houseCols = ['#f1e9d8', '#e6dac2', '#dcd1bb', '#f4efe6', '#d5dde2', '#e9e1d3'];
for (const c of counties) {
  c.taken ||= [];
  const area = c.R * c.R;
  const b = c.biome;
  if (b === 'metro') {
    scatter(c, area * 0.45, (x, z, r) => { const h = 1.5 + rnd() * 6 * (1.2 - r); addHouse(c, x, z, 1.2 + rnd() * 0.8, h, houseCols[Math.floor(rnd() * 6)]); });
    scatter(c, area * 0.06, (x, z) => addTree(c, x, z, 1.2));
  } else if (b === 'city' || b === 'harbor') {
    scatter(c, area * 0.3, (x, z, r) => addHouse(c, x, z, 1.1 + rnd() * 0.7, 1 + rnd() * 2.6 * (1.2 - r), houseCols[Math.floor(rnd() * 6)]));
    scatter(c, area * 0.1, (x, z) => addTree(c, x, z, 1.2 + rnd()));
  } else if (b === 'farm') {
    scatter(c, area * 0.06, (x, z) => {
      if (!decorFree(c, x, z, 2.2)) return;
      const ry = Math.floor(rnd() * 2) * Math.PI / 2;
      for (let i = -1; i <= 1; i++) push('paddy', x + (ry ? 0 : i * 1.25), TOP, z + (ry ? i * 1.25 : 0), ry ? 3.6 : 1.1, 1, ry ? 1.1 : 3.6, rnd() < 0.3 ? '#d9c95a' : '#8cc25a');
      c.taken.push({ x, z, r: 2.2 });
    });
    scatter(c, area * 0.05, (x, z) => addHouse(c, x, z, 1, 0.9, '#efe3cc', '#b0563f'));
    scatter(c, area * 0.08, (x, z) => addTree(c, x, z, 1.2 + rnd() * 0.6));
  } else if (b === 'hills' || b === 'coast' || b === 'tropical') {
    if (b !== 'tropical') scatter(c, area * 0.03, (x, z) => { if (decorFree(c, x, z, 2.4)) { const h = 2 + rnd() * 3; push('cone', x, TOP - 0.2, z, 2.6 + rnd() * 1.5, h, 2.6 + rnd() * 1.5, '#6aa05a', rnd() * 6); c.taken.push({ x, z, r: 2.6 }); } });
    scatter(c, area * 0.06, (x, z) => addHouse(c, x, z, 1, 1 + rnd(), houseCols[Math.floor(rnd() * 6)], b === 'tropical' ? null : '#a5543e'));
    if (b === 'tropical') scatter(c, area * 0.12, (x, z) => {
      if (!decorFree(c, x, z, 0.6)) return; const s = 1 + rnd() * 0.5;
      push('palmTrunk', x, TOP, z, s, s * 2.2, s, '#8a6a45'); push('palm', x, TOP + s * 2.2, z, s * 1.3, s, s * 1.3, '#3f9a45', rnd() * 6);
    });
    scatter(c, area * 0.16, (x, z) => addTree(c, x, z, 1.1 + rnd() * 0.8));
  } else if (b === 'mountain') {
    scatter(c, area * 0.07, (x, z, r) => {
      if (!decorFree(c, x, z, 2.5)) return;
      const h = 5 + (1 - r) * 14 + rnd() * 4, w = 4 + rnd() * 3;
      push('cone', x, TOP - 0.3, z, w, h, w, ['#5f8f4e', '#6f9e55', '#7d8a6a'][Math.floor(rnd() * 3)], rnd() * 6);
      if (h > 15) push('cone', x, TOP - 0.3 + h * 0.78, z, w * 0.24, h * 0.22, w * 0.24, '#f4f6f2', 0);
      c.taken.push({ x, z, r: w * 0.6 });
    });
    scatter(c, area * 0.12, (x, z) => addTree(c, x, z, 1.2 + rnd() * 0.6));
  } else if (b === 'basalt') {
    scatter(c, area * 0.14, (x, z) => { if (decorFree(c, x, z, 0.5)) push('hex', x, TOP, z, 0.7, 0.6 + rnd() * 1.4, 0.7, ['#4a4c4e', '#5b5d5f', '#3e4042'][Math.floor(rnd() * 3)]); });
    scatter(c, area * 0.05, (x, z) => addHouse(c, x, z, 1, 0.8, '#e8e1cf', '#7c8b9a'));
  } else if (b === 'minnan') {
    scatter(c, area * 0.08, (x, z) => addHouse(c, x, z, 1.2, 0.8, '#b85a40', '#9c3b2a'));
    scatter(c, area * 0.12, (x, z) => addTree(c, x, z, 1.2));
  } else if (b === 'stone') {
    scatter(c, area * 0.1, (x, z) => addHouse(c, x, z, 1, 0.9, '#9aa3a8', '#4b5257'));
    scatter(c, area * 0.08, (x, z) => addTree(c, x, z, 1));
  } else if (b === 'capital') {
    // 國家島：林蔭大道與白牆藍頂的部會建築
    scatter(c, area * 0.07, (x, z) => addHouse(c, x, z, 1.6, 1.4 + rnd() * 1.4, '#f2f0ea', '#2f4f8a'));
    for (let r = 0.3; r < 1; r += 0.12) for (let a = 0; a < Math.PI * 2; a += 0.22 / r) addTree(c, c.pos.x + Math.cos(a) * r * c.R, c.pos.y + Math.sin(a) * r * c.R, 1.1);
  }
}

// 認得出來的老地標（2010 年以前的，當作背景）
function taipei101(x, z) {
  const g = new THREE.Group(), m = mat('#6fa3a0', { metalness: 0.4, roughness: 0.3 });
  g.add(box(2.6, 2.2, 2.6, m));
  for (let i = 0; i < 8; i++) { const s = cyl(1.35, 1.05, 1.3, m, 4, 0, 2.2 + i * 1.3, 0); s.rotation.y = Math.PI / 4; g.add(s); }
  g.add(box(0.9, 1.2, 0.9, m, 0, 12.6, 0), cyl(0.06, 0.15, 3, M.steel(), 6, 0, 13.8, 0));
  g.position.set(x, TOP, z); return g;
}
function tower85(x, z) {
  const g = new THREE.Group(), m = facadeMat('#566b78', '#2f3f4a', 4, 20, 0.08);
  g.add(box(1.2, 8, 1.6, m, -1.1, 0, 0), box(1.2, 8, 1.6, m, 1.1, 0, 0), box(1.6, 5, 1.4, m, 0, 8, 0), box(0.8, 1.2, 0.8, m, 0, 13, 0), cyl(0.05, 0.1, 2, M.steel(), 6, 0, 14.2, 0));
  g.position.set(x, TOP, z); return g;
}
{
  const khh = byId.KHH, s2 = findSpot(khh, 2.4, 0.5); if (s2) scene.add(tower85(s2.x, s2.z));
  // 龜山島
  const ila = byId.ILA, gx = ila.pos.x + ila.R + 9, gz = ila.pos.y + 2;
  const turtle = new THREE.Mesh(new THREE.SphereGeometry(4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5e8f4c'));
  turtle.scale.set(1.3, 0.5, 0.8); turtle.position.set(gx, -0.3, gz); scene.add(turtle);
  const head = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 6), mat('#5e8f4c')); head.position.set(gx - 4.6, 1.2, gz); scene.add(head);
}

const DECOR_GEO = {
  trunk: [new THREE.CylinderGeometry(0.08, 0.11, 1, 5).translate(0, 0.5, 0), null],
  crown: [new THREE.IcosahedronGeometry(0.45, 0).translate(0, 0.45, 0), null],
  palmTrunk: [new THREE.CylinderGeometry(0.06, 0.09, 1, 5).translate(0, 0.5, 0), null],
  palm: [new THREE.ConeGeometry(0.8, 0.35, 7).translate(0, 0.1, 0), null],
  house: [new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), facadeMat('#ffffff', '#7e95a5', 3, 3, 0.25)],
  tower: [new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), facadeMat('#ffffff', '#5f86a0', 4, 10, 0.18)],
  roof: [new THREE.ConeGeometry(0.75, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), null],
  cone: [new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), null],
  paddy: [new THREE.BoxGeometry(1, 0.06, 1).translate(0, 0.03, 0), null],
  hex: [new THREE.CylinderGeometry(0.5, 0.5, 1, 6).translate(0, 0.5, 0), null],
};
for (const [k, list] of Object.entries(inst)) {
  const [geom, m] = DECOR_GEO[k];
  const material = m || new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.8 });
  const im = new THREE.InstancedMesh(geom, material, list.length);
  const d = new THREE.Object3D(), col = new THREE.Color();
  list.forEach((o, i) => {
    d.position.set(o.x, o.y, o.z); d.scale.set(o.sx, o.sy, o.sz); d.rotation.set(0, o.ry, 0); d.updateMatrix();
    im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(o.color));
  });
  im.castShadow = k !== 'paddy'; im.receiveShadow = true;
  scene.add(im);
}

// ═════════ 6. 離島航線與渡輪 ═════════
for (const s of SEA_AIR) {
  const a = byId[s.from].capital, b = byId[s.to].capital;
  const A = new THREE.Vector3(a.x, TOP + 2, a.z), Bv = new THREE.Vector3(b.x, TOP + 2, b.z);
  const mid = A.clone().lerp(Bv, 0.5);
  if (s.kind === 'air') mid.y += A.distanceTo(Bv) * 0.25; else { A.y = Bv.y = mid.y = 0.4; }
  const curve = new THREE.QuadraticBezierCurve3(A, mid, Bv);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)),
    new THREE.LineDashedMaterial({ color: s.kind === 'air' ? '#ffffff' : '#1f4f99', dashSize: 2, gapSize: 1.5, transparent: true, opacity: 0.8 }));
  line.computeLineDistances(); scene.add(line);
  const v = new THREE.Group();
  if (s.kind === 'air') {
    const body = cyl(0.35, 0.35, 3.4, M.white(), 8); body.rotation.z = Math.PI / 2; body.position.y = 0; v.add(body);
    v.add(box(0.9, 0.08, 3.6, M.white(), 0, -0.05, 0), box(0.5, 0.8, 0.08, mat('#1f4f99'), -1.5, 0, 0));
  } else {
    v.add(box(3.2, 0.7, 1.1, M.white()), box(1.8, 0.6, 0.9, mat('#1f4f99'), -0.3, 0.7, 0));
  }
  scene.add(v);
  const speed = s.kind === 'air' ? 0.05 : 0.025, ph = rnd();
  tickers.push(t => {
    const k = (t * speed + ph) % 1, u = s.kind === 'air' ? k : 0.5 - 0.5 * Math.cos(k * Math.PI * 2);
    const p = curve.getPoint(u), q = curve.getPoint(Math.min(1, u + 0.01));
    v.position.copy(p); v.lookAt(q); v.rotateY(-Math.PI / 2);
  });
}

// ═════════ 7. 時間軸、篩選、介面 ═════════
const items = [...plotItems, ...routeItems.map(r => ({ ...r, county: byId[r.p.county], isRoute: true }))];
for (const it of items) {
  const div = document.createElement('div');
  div.className = 'label'; div.style.setProperty('--c', CATEGORIES[it.p.cat].color);
  div.textContent = it.p.name;
  div.onclick = () => select(it);
  const label = new CSS2DObject(div);
  if (it.isRoute) { label.position.copy(it.anchor).add(new THREE.Vector3(0, 2.5, 0)); scene.add(label); }
  else { label.position.set(0, it.model.userData.height + 1.4, 0); it.model.add(label); }
  Object.assign(it, { div, label, grow: 0, target: 0, state: 'hidden' });
  if (it.isRoute) it.g.traverse(o => { if (o.isMesh) o.userData.pick = it; });
}

const YEAR_MIN = 2000, YEAR_MAX = 2026;
const state = { year: YEAR_MAX, cats: new Set(Object.keys(CATEGORIES)), status: 'all', query: '', labels: true, night: false, selected: null };
const statusAt = (p, y) => (p.start > y ? 'hidden' : (p.end && p.end <= y ? 'done' : 'building'));
const stLabel = (p, s) => (s === 'done' ? p.end : p.planned ? '規劃中' : '施工中');
function passes(it) {
  const s = statusAt(it.p, state.year);
  if (s === 'hidden' || !state.cats.has(it.p.cat)) return false;
  if (state.status !== 'all' && state.status !== s) return false;
  if (state.query && !(it.p.name + it.county.name + byId[it.p.county].name).includes(state.query)) return false;
  return true;
}
function refresh() {
  let done = 0, building = 0;
  for (const it of items) {
    const s = statusAt(it.p, state.year), show = passes(it);
    it.state = s;
    it.target = show ? (s === 'done' ? 1 : it.p.planned ? 0.25 : 0.5) : 0;
    if (it.isRoute) {
      it.g.visible = show;
      it.site.visible = s === 'building';
      it.vehicles.visible = s === 'done';
    } else it.model.userData.site.visible = s === 'building' && !it.p.planned;
    it.div.classList.toggle('building', s === 'building' && !it.p.planned);
    it.div.classList.toggle('planned', !!it.p.planned);
    if (show) s === 'done' ? done++ : building++;
  }
  document.getElementById('stat-done').textContent = done;
  document.getElementById('stat-building').textContent = building;
  document.getElementById('year').textContent = state.year;
  renderList();
  if (state.selected?.p) showInfo(state.selected);
}

// 依縣市分組的清單
const listEl = document.getElementById('list');
function renderList() {
  listEl.innerHTML = '';
  let any = false;
  for (const c of counties) {
    const catOrder = Object.keys(CATEGORIES);
    const its = items.filter(it => it.county === c && passes(it))
      .sort((a, b) => (!!a.isRoute - !!b.isRoute) || (catOrder.indexOf(a.p.cat) - catOrder.indexOf(b.p.cat)) || ((a.p.end || 9999) - (b.p.end || 9999)));
    if (!its.length) continue;
    any = true;
    const h = document.createElement('li'); h.className = 'group'; h.style.setProperty('--c', c.flag);
    h.innerHTML = `<span class="flag"></span>${c.name}<small>${its.length}</small>`;
    h.onclick = () => selectCounty(c);
    listEl.appendChild(h);
    let lastZone = null;
    for (const it of its) {
      const zname = it.isRoute ? '中央路網' : CATEGORIES[it.p.cat].zone;
      if (zname !== lastZone) {
        lastZone = zname;
        const zh = document.createElement('li'); zh.className = 'zone';
        zh.style.setProperty('--c', it.isRoute ? '#1f4f99' : CATEGORIES[it.p.cat].color);
        zh.textContent = zname; listEl.appendChild(zh);
      }
      const li = document.createElement('li');
      li.style.setProperty('--c', CATEGORIES[it.p.cat].color);
      li.innerHTML = `<span class="dot"></span><span class="nm">${it.p.name}</span>${it.p.gov === 'central' ? '<span class="gov">中央</span>' : ''}<span class="yr ${it.state}">${stLabel(it.p, it.state)}</span>`;
      li.onclick = () => select(it);
      if (state.selected === it) li.classList.add('active');
      listEl.appendChild(li);
    }
  }
  if (!any) listEl.innerHTML = '<li class="empty">沒有符合的建設</li>';
}

const catEl = document.getElementById('cats');
for (const [key, c] of Object.entries(CATEGORIES)) {
  const b = document.createElement('button');
  b.className = 'chip on'; b.style.setProperty('--c', c.color);
  b.innerHTML = `<span class="dot"></span>${c.name}<small>${PROJECTS.filter(p => p.cat === key).length}</small>`;
  b.onclick = () => { state.cats.has(key) ? state.cats.delete(key) : state.cats.add(key); b.classList.toggle('on', state.cats.has(key)); refresh(); };
  catEl.appendChild(b);
}
document.querySelectorAll('[data-status]').forEach(b => b.onclick = () => {
  state.status = b.dataset.status;
  document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b));
  refresh();
});
document.getElementById('search').oninput = e => { state.query = e.target.value.trim(); refresh(); };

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
document.getElementById('t-labels').onchange = e => { state.labels = e.target.checked; };
document.getElementById('t-night').onchange = e => { state.night = e.target.checked; };
document.getElementById('t-rotate').onchange = e => { controls.autoRotate = e.target.checked; };
document.getElementById('toggle-panel').onclick = () => document.body.classList.toggle('panel-open');

// 中央路網圖例
const REPO = 'https://github.com/k1vink1vin/taiwan-build-island';
document.getElementById('suggest').href = `${REPO}/issues/new?template=new-project.yml`;
const legendEl = document.getElementById('legend');
const LEGEND = [['hsr', '高鐵', '#f27022'], ['tra', '台鐵', '#8f8474'], ['freeway', '國道', '#55585d'], ['road', '省道', '#5b5e62'], ['air', '航線／渡輪', '#1f4f99']];
legendEl.innerHTML = '<b>中央路網</b>' + LEGEND.map(([, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');

// ── 選取 ──
const marker = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 4), new THREE.MeshBasicMaterial({ color: '#ffcf33' }));
marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
const infoEl = document.getElementById('info');
function showInfo(it) {
  const p = it.p, c = CATEGORIES[p.cat], s = statusAt(p, YEAR_MAX), gov = GOV[p.gov], ct = byId[p.county];
  infoEl.style.setProperty('--c', c.color);
  infoEl.innerHTML = `
    <button class="close" aria-label="關閉">×</button>
    <div class="tag"><span class="dot"></span>${c.name}<span class="govtag" style="--g:${gov.color}">${gov.name}</span></div>
    <h2>${p.name}</h2>
    <div class="meta">
      <button class="cty" style="--f:${ct.flag}" title="實際所在縣市"><span class="flag"></span>📍 ${ct.name}</button>
      <span class="badge ${s}">${s === 'done' ? '已完成' : p.planned ? '規劃中' : '施工中'}</span>
      ${p.route ? '<span class="badge net">中央路網</span>' : `<span class="badge zone" style="--z:${c.color}">${c.zone}</span>`}
    </div>
    <div class="years">
      <div><small>開工</small><b>${p.start}</b></div>
      <div class="bar"><i style="width:${s === 'done' ? 100 : 55}%"></i></div>
      <div><small>${p.end ? '完工／通車' : '預計完工'}</small><b>${p.end || '—'}</b></div>
    </div>
    <p>${p.desc}</p>
    <a class="fix" target="_blank" rel="noopener" href="${REPO}/issues/new?template=fix-project.yml&title=${encodeURIComponent('[資料修正] ' + p.name)}">資料有誤？回報修正 ↗</a>`;
  infoEl.querySelector('.close').onclick = () => select(null);
  infoEl.querySelector('.cty').onclick = () => selectCounty(ct);
  infoEl.classList.add('show');
}
function showNetwork(n) {
  const r = n.r;
  infoEl.style.setProperty('--c', '#1f4f99');
  infoEl.innerHTML = `
    <button class="close" aria-label="關閉">×</button>
    <div class="tag"><span class="dot"></span>中央路網</div>
    <h2>${r.name}</h2>
    <p>${r.since} 年起營運，串起 ${r.counties.length} 個縣市：</p>
    <div class="ctys">${[...new Set(r.counties)].map(id => `<button class="cty" data-id="${id}" style="--f:${byId[id].flag}"><span class="flag"></span>${byId[id].name}</button>`).join('')}</div>`;
  infoEl.querySelector('.close').onclick = () => select(null);
  infoEl.querySelectorAll('.cty').forEach(b => b.onclick = () => selectCounty(byId[b.dataset.id]));
  infoEl.classList.add('show');
}
function selectCounty(c) {
  state.selected = { county: c };
  const its = items.filter(it => it.county === c);
  const here = c.central ? [] : items.filter(it => it.p.county === c.id && it.county !== c);
  const lines = NETWORK.filter(r => r.counties.includes(c.id)).map(r => r.name)
    .concat(SEA_AIR.filter(s => s.from === c.id || s.to === c.id).map(s => s.name));
  infoEl.style.setProperty('--c', c.flag);
  infoEl.innerHTML = `
    <button class="close" aria-label="關閉">×</button>
    <div class="nation"><span class="bigflag" style="background:${c.flag}">${c.short}</span>
      <div><h2>${c.name}</h2><small>${c.central ? '中央政府主辦的建設都在這裡' : BIOME_NAME[c.biome] + '之國'} · ${its.length} 項建設</small></div></div>
    <div class="zones">${c.zones.map(z => `<span style="--c:${CATEGORIES[z.cat].color}"><i></i>${CATEGORIES[z.cat].zone} ${z.plots.length}</span>`).join('')}</div>
    <ul class="mini">${its.map((it, i) => `<li data-i="${i}" style="--c:${CATEGORIES[it.p.cat].color}"><span class="dot"></span>${it.p.name}<em class="${statusAt(it.p, YEAR_MAX)}">${stLabel(it.p, statusAt(it.p, YEAR_MAX))}</em></li>`).join('') || '<li class="none">還沒有收錄建設，歡迎補充</li>'}</ul>
    ${here.length ? `<p class="links"><b>中央在${c.name}的建設（放在中央島）：</b></p><ul class="mini">${here.map((it, i) => `<li data-h="${i}" style="--c:${CATEGORIES[it.p.cat].color}"><span class="dot"></span>${it.p.name}<em class="${statusAt(it.p, YEAR_MAX)}">${stLabel(it.p, statusAt(it.p, YEAR_MAX))}</em></li>`).join('')}</ul>` : ''}
    ${lines.length ? `<p class="links"><b>中央串連：</b>${lines.join('、')}</p>` : ''}`;
  infoEl.querySelector('.close').onclick = () => select(null);
  infoEl.querySelectorAll('.mini li[data-i]').forEach(li => li.onclick = () => select(its[+li.dataset.i]));
  infoEl.querySelectorAll('.mini li[data-h]').forEach(li => li.onclick = () => select(here[+li.dataset.h]));
  infoEl.classList.add('show');
  items.forEach(i => i.div.classList.remove('sel'));
  countyLabels.forEach(l => l.div.classList.toggle('sel', l.c === c));
  const t = new THREE.Vector3(c.pos.x, TOP, c.pos.y);
  const dir = camera.position.clone().sub(controls.target).normalize();
  fly(t, t.clone().add(dir.multiplyScalar(c.R * 3.2 + 30)).setY(Math.max(30, c.R * 2.4)));
  document.body.classList.remove('panel-open');
  renderList();
}
function select(it) {
  state.selected = it;
  countyLabels.forEach(l => l.div.classList.remove('sel'));
  items.forEach(i => i.div.classList.toggle('sel', i === it));
  if (!it) { infoEl.classList.remove('show'); marker.visible = false; renderList(); return; }
  if (it.kind === 'network') showNetwork(it); else showInfo(it);
  renderList();
  const target = it.anchor.clone();
  const offset = camera.position.clone().sub(controls.target).normalize().multiplyScalar(it.isRoute || it.kind === 'network' ? 70 : 34);
  offset.y = Math.max(offset.y, 16);
  fly(target, target.clone().add(offset));
  document.body.classList.remove('panel-open');
}
let flight = null;
const fly = (target, pos) => { flight = { t: 0, fromT: controls.target.clone(), toT: target, fromP: camera.position.clone(), toP: pos }; };

// 初始鏡頭：看整個群島
const bounds = new THREE.Box2();
counties.forEach(c => { bounds.expandByPoint(c.pos.clone().addScalar(c.R)); bounds.expandByPoint(c.pos.clone().subScalar(c.R)); });
const center = bounds.getCenter(new THREE.Vector2()), size = bounds.getSize(new THREE.Vector2());
const HOME_T = new THREE.Vector3(center.x + size.x * 0.1, 0, center.y + size.y * 0.08);
const HOME_P = HOME_T.clone().add(new THREE.Vector3(0, size.y * 1.12, size.y * 0.62));
// 縮放上限與霧依地圖大小調整，確保看得到整個群島
const homeDist = HOME_P.distanceTo(HOME_T);
controls.maxDistance = Math.max(750, homeDist * 1.4);
camera.far = Math.max(3000, homeDist * 4); camera.updateProjectionMatrix();
scene.fog.near = homeDist * 0.9; scene.fog.far = homeDist * 2.4;
controls.target.copy(HOME_T); camera.position.copy(HOME_P);
// 除錯用：在瀏覽器主控台可以調整鏡頭（window.__view(角度)）
window.__view = (az = 0.6, el = 0.5, dist = 26) => { const t = controls.target; camera.position.set(t.x + Math.sin(az) * Math.cos(el) * dist, t.y + Math.sin(el) * dist, t.z + Math.cos(az) * Math.cos(el) * dist); flight = null; };

// ── 平移：鍵盤方向鍵／WASD、畫面上的方向鍵 ──
const panDir = new THREE.Vector2();            // x: 右, y: 前
const held = new Set();
function panBy(dx, dz) {
  // 依鏡頭方向，在地面上往前後左右移動；距離越遠移動越快
  const fwd = controls.target.clone().sub(camera.position).setY(0).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0));
  const step = camera.position.distanceTo(controls.target);
  const move = right.multiplyScalar(dx * step).add(fwd.multiplyScalar(dz * step));
  controls.target.add(move); camera.position.add(move);
  flight = null;
}
function clampTarget() {
  const pad = 40;
  const tx = THREE.MathUtils.clamp(controls.target.x, bounds.min.x - pad, bounds.max.x + pad);
  const tz = THREE.MathUtils.clamp(controls.target.z, bounds.min.y - pad, bounds.max.y + pad);
  const d = new THREE.Vector3(tx - controls.target.x, 0, tz - controls.target.z);
  if (d.lengthSq()) { controls.target.add(d); camera.position.add(d); }
}
const KEYMAP = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if (KEYMAP[e.code]) { held.add(e.code); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') zoomBy(0.8);
  if (e.key === '-') zoomBy(1.25);
});
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => held.clear());
function zoomBy(f) {
  const off = camera.position.clone().sub(controls.target);
  const L = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
  camera.position.copy(controls.target).add(off.setLength(L)); flight = null;
}
document.querySelectorAll('#dpad [data-pan]').forEach(b => {
  const [x, y] = b.dataset.pan.split(',').map(Number);
  const start = e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); panDir.set(x, y); };
  const stop = () => panDir.set(0, 0);
  b.addEventListener('pointerdown', start);
  b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('pointerleave', stop);
});
document.querySelectorAll('#dpad [data-zoom]').forEach(b => b.onclick = () => zoomBy(+b.dataset.zoom));
document.querySelector('#dpad .home').onclick = () => document.getElementById('reset').click();
document.getElementById('reset').onclick = () => { select(null); fly(HOME_T.clone(), HOME_P.clone()); };
const S = Math.max(size.x, size.y) * 0.62;
sun.position.set(center.x + 160, 300, center.y + 120); sun.target.position.set(center.x, 0, center.y);
Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 50, far: 900 });
sun.shadow.camera.updateProjectionMatrix();

// 點擊與滑過
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const pickables = [];
scene.traverse(o => { if (o.isMesh && o.userData.pick) pickables.push(o); });
let downAt = null;
const tip = document.getElementById('tip');
function pick(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  for (const h of ray.intersectObjects(pickables, false)) {
    let o = h.object, vis = true;
    while (o) { if (!o.visible) { vis = false; break; } o = o.parent; }
    if (vis) return h.object.userData.pick;
  }
  return null;
}
renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const it = pick(e); if (!it) return;
  it.kind === 'county' ? selectCounty(it.c) : select(it);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const h = pick(e);
  renderer.domElement.style.cursor = h ? 'pointer' : '';
  const name = h && (h.p?.name || h.r?.name || h.c?.name);
  if (name) { tip.textContent = name; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; tip.classList.add('show'); }
  else tip.classList.remove('show');
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
});

// ═════════ 8. 動畫 ═════════
const boats = [];
for (let i = 0; i < 14; i++) {
  const b = new THREE.Group();
  b.add(box(2, 0.4, 0.8, M.white()), box(0.8, 0.5, 0.6, mat('#2e86ab'), -0.3, 0.4, 0));
  b.userData = { r: size.x * 0.55 + i * 6, a: i * 0.7, s: 0.012 + (i % 3) * 0.005 };
  scene.add(b); boats.push(b);
}
const clock = new THREE.Clock();
let nightK = 0;
const tmpV = new THREE.Vector3();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  const a = seaGeo.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) a[i + 1] = Math.sin(seaBase[i] * 0.04 + t * 0.8) * 0.35 + Math.cos(seaBase[i + 2] * 0.05 + t * 0.6) * 0.3 - 0.5;
  seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();

  for (const it of items) {
    it.grow += (it.target - it.grow) * Math.min(1, dt * 4);
    if (!it.isRoute) {
      const g = it.grow;
      it.model.visible = g > 0.01;
      it.model.userData.body.scale.set(1, Math.max(0.001, g), 1);
      it.model.scale.setScalar(0.6 + Math.min(1, g * 2) * 0.4);
      if (it.model.visible) it.model.userData.ticks.forEach(f => f(t));
    }
  }
  tickers.forEach(f => f(t, dt));
  for (const f of flags) {
    const p = f.flag.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = f.base[i * 3]; p.array[i * 3 + 2] = Math.sin(x * 1.6 - t * 4 + f.phase) * 0.18 * (x / 3.2); }
    p.needsUpdate = true;
  }
  boats.forEach(b => {
    const u = b.userData; u.a += u.s * dt * 10;
    b.position.set(center.x + Math.cos(u.a) * u.r, -0.2 + Math.sin(t * 2 + u.r) * 0.1, center.y + Math.sin(u.a) * u.r * 1.2);
    b.rotation.y = -u.a;
  });
  if (state.selected?.anchor) {
    const s = state.selected, h = s.model ? s.model.userData.height : 2;
    marker.visible = true;
    marker.position.copy(s.anchor).setY(s.anchor.y + h + 4 + Math.sin(t * 3) * 0.4);
    marker.rotation.y = t * 2;
  } else marker.visible = false;
  if (flight) {
    flight.t = Math.min(1, flight.t + dt * 1.1);
    const k = 1 - Math.pow(1 - flight.t, 3);
    controls.target.lerpVectors(flight.fromT, flight.toT, k);
    camera.position.lerpVectors(flight.fromP, flight.toP, k);
    if (flight.t >= 1) flight = null;
  }
  nightK += ((state.night ? 1 : 0) - nightK) * Math.min(1, dt * 3);
  scene.background.lerpColors(SKY_DAY, SKY_NIGHT, nightK);
  scene.fog.color.copy(scene.background);
  sun.intensity = 2.3 * (1 - nightK) + 0.15;
  hemi.intensity = 1.1 * (1 - nightK) + 0.35;

  // 標籤：建設名稱只在靠近時出現，縣市名稱在遠處也看得到
  for (const it of items) {
    it.label.getWorldPosition(tmpV);
    it.label.visible = state.labels && it.grow > 0.3 && camera.position.distanceTo(tmpV) < 120;
  }
  const far = camera.position.distanceTo(controls.target);
  for (const l of countyLabels) l.lab.visible = state.labels;
  for (const l of zoneLabels) { l.lab.getWorldPosition(tmpV); l.lab.visible = state.labels && camera.position.distanceTo(tmpV) < 190; }
  labelRenderer.domElement.classList.toggle('far', far > 260);

  {
    let kx = panDir.x, kz = panDir.y;
    for (const k of held) { kx += KEYMAP[k][0]; kz += KEYMAP[k][1]; }
    if (kx || kz) panBy(kx * dt * 0.6, kz * dt * 0.6);
  }
  clampTarget();
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(animate);
}
refresh();
animate();
document.getElementById('loading').classList.add('done');
window.__initMs = Math.round(performance.now() - T0);
