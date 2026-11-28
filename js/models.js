// 建設的 3D 模型。每個模型的占地大約是 8×8（x、z 介於 -4 到 4），從 y=0 往上蓋。
import * as THREE from 'three';

// ───────── 材質與小工具 ─────────
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.78, metalness: 0.04, ...opts }));
  }
  return matCache.get(key);
}
const texCache = new Map();
// 窗戶格子貼圖
export function facade(base = '#dfe5ea', win = '#6f97b3', cols = 6, rows = 10, frame = 0.18) {
  const key = [base, win, cols, rows, frame].join();
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  const cw = 128 / cols, rh = 256 / rows;
  g.fillStyle = win;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.fillRect(i * cw + cw * frame, j * rh + rh * frame, cw * (1 - 2 * frame), rh * (1 - 2 * frame));
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}
export function facadeMat(base, win, cols, rows, frame, repeat = [1, 1]) {
  const key = 'f' + [base, win, cols, rows, frame, repeat].join();
  if (!matCache.has(key)) {
    const t = facade(base, win, cols, rows, frame).clone(); t.needsUpdate = true; t.repeat.set(...repeat);
    matCache.set(key, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.15 }));
  }
  return matCache.get(key);
}
export const M = {
  glass: () => mat('#8cc3dc', { roughness: 0.12, metalness: 0.45 }),
  darkGlass: () => mat('#3c5566', { roughness: 0.1, metalness: 0.5 }),
  white: () => mat('#f3f1ec'),
  concrete: () => mat('#c9c6be'),
  raw: () => mat('#b7b5ae'),
  dark: () => mat('#3a3f45'),
  asphalt: () => mat('#4a4d52'),
  steel: () => mat('#c8ced4', { metalness: 0.55, roughness: 0.35 }),
  water: () => mat('#3f93c6', { roughness: 0.15, metalness: 0.2 }),
  grass: () => mat('#77b25c'),
  leaf: () => mat('#4c9444'),
  brick: () => mat('#b3523a'),
};

export function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function cyl(rt, rb, h, m, seg = 12, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
const add = (g, ...o) => { o.forEach(x => g.add(x)); return g; };
const water = (w, d, x = 0, z = 0) => box(w, 0.04, d, M.water(), x, -0.03, z);
const lawn = (w, d, x = 0, z = 0) => box(w, 0.04, d, M.grass(), x, 0, z);
const plaza = (w, d, x = 0, z = 0, c = '#d9d3c5') => box(w, 0.03, d, mat(c), x, 0, z);

export function tree(x, z, s = 1, color = '#4c9444') {
  const g = new THREE.Group();
  g.add(cyl(0.06 * s, 0.09 * s, 0.45 * s, mat('#7a5534'), 5));
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38 * s, 0), mat(color));
  top.position.y = 0.65 * s; top.castShadow = true; g.add(top);
  g.position.set(x, 0, z);
  return g;
}
function lines(pairs, color = '#ffffff') {
  const pts = pairs.flat().map(p => new THREE.Vector3(...p));
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
}
function lathe(profile, m, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function extrude(points2d, depth, m, opts = {}) {
  const s = new THREE.Shape(points2d.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, ...opts });
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function car(color) { const g = new THREE.Group(); add(g, box(0.5, 0.2, 0.26, mat(color)), box(0.28, 0.14, 0.24, M.darkGlass(), -0.03, 0.2, 0)); return g; }

// 列車：body 車身色，stripe 色帶，nose 是否有流線車頭
export function train({ body = '#eef1f3', stripe = '#e3002c', cars = 3, len = 1.6, w = 0.6, h = 0.6, nose = false, round = false } = {}) {
  const g = new THREE.Group();
  const total = cars * len + (cars - 1) * 0.06;
  for (let i = 0; i < cars; i++) {
    const x = -total / 2 + len / 2 + i * (len + 0.06);
    const c = new THREE.Group();
    add(c, box(len, h, w, mat(body)), box(len * 0.98, h * 0.2, w + 0.01, mat(stripe), 0, h * 0.12, 0),
      box(len * 0.9, h * 0.22, w + 0.02, M.darkGlass(), 0, h * 0.5, 0));
    if (round) { const r = box(len * 0.96, 0.08, w * 0.7, mat(body), 0, h, 0); c.add(r); }
    c.position.x = x; g.add(c);
    if (nose && (i === 0 || i === cars - 1)) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI), mat(body));
      n.scale.set(w * 0.5, h * 0.5, len * 0.9);
      n.rotation.y = i === 0 ? -Math.PI / 2 : Math.PI / 2;
      n.position.set(i === 0 ? x - len / 2 : x + len / 2, h * 0.45, 0);
      n.castShadow = true; g.add(n);
    }
  }
  return g;
}

// 高架橋：沿 x 軸，長度 L，高度 H
function viaduct(L, H, w = 1.3, z = 0, m = M.concrete()) {
  const g = new THREE.Group();
  for (let x = -L / 2 + 0.8; x <= L / 2 - 0.5; x += 2) {
    add(g, box(0.35, H - 0.2, 0.45, m, x, 0, z), box(0.5, 0.2, w * 0.95, m, x, H - 0.2, z));
  }
  add(g, box(L, 0.3, w, m, 0, H, z), box(L, 0.18, 0.08, m, 0, H + 0.3, z - w / 2 + 0.04), box(L, 0.18, 0.08, m, 0, H + 0.3, z + w / 2 - 0.04));
  return g;
}
function rails(L, z = 0, y = 0, gauge = 0.36) {
  const g = new THREE.Group();
  add(g, box(L, 0.04, 0.05, M.steel(), 0, y, z - gauge / 2), box(L, 0.04, 0.05, M.steel(), 0, y, z + gauge / 2));
  return g;
}
// 往返的動畫
const shuttle = (obj, axis, amp, speed, phase = 0) => t => { obj.position[axis] = Math.sin(t * speed + phase) * amp; };
const loopX = (obj, L, speed, phase = 0, hideBeyond = Infinity) => t => {
  obj.position.x = ((t * speed + phase) % (L * 2)) - L;
  obj.visible = Math.abs(obj.position.x) < hideBeyond;
};

// ───────── 每種建設的模型 ─────────
const B = {};

// 捷運：高架（預設）或地下
B.metro = (p, g, T) => {
  const lc = p.line || '#888';
  if (p.underground) {
    g.add(plaza(8, 8, 0, 0, '#d8d2c6'));
    // 剖面：地下的隧道用玻璃蓋著，看得到列車
    add(g, box(8, 0.06, 1.6, mat('#2a2e33'), 0, -0.02, 1.6), box(8, 0.03, 1.6, mat('#9fd0e6', { transparent: true, opacity: 0.35 }), 0, 0.05, 1.6));
    const t = train({ stripe: lc, cars: 4, len: 1.4, h: 0.5, w: 0.55 }); t.position.set(0, -0.48, 1.6); t.scale.y = 0.9; g.add(t);
    T.push(loopX(t, 6, 1.6, p.start, 4));
    // 出入口：玻璃雨遮 + 線色招牌
    [[-2.4, -1.4], [2, -2.2]].forEach(([x, z]) => {
      add(g, box(1.6, 0.9, 1.1, M.glass(), x, 0, z), box(1.8, 0.1, 1.3, M.steel(), x, 0.9, z), box(0.5, 0.5, 0.06, mat(lc), x - 0.5, 1, z + 0.62));
    });
    add(g, box(0.8, 1.6, 0.8, mat('#9aa3a8'), -0.2, 0, -2.9), cyl(0.12, 0.12, 2.4, mat(lc), 6, 3.3, 0, -0.4));
    add(g, box(0.5, 0.5, 0.06, mat(lc), 3.3, 2.1, -0.4));
    [-3.4, -1.2, 0.6, 3.3].forEach((x, i) => g.add(tree(x, -0.1 + (i % 2) * 0.3, 1)));
    return;
  }
  // 高架捷運
  g.add(viaduct(8, 2.3, 1.4, 1.5));
  g.add(rails(8, 1.5, 2.6, 0.5));
  const t = train({ stripe: lc, cars: 3, len: 1.5, round: true }); t.position.set(0, 2.62, 1.5); g.add(t);
  T.push(loopX(t, 6, 1.8, p.lat * 10, 4.2));
  // 高架車站：跨在軌道上
  add(g, box(3.6, 1.2, 2.2, M.glass(), 0, 2.4, 1.5));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.9, 16, 1, false, 0, Math.PI), M.steel());
  roof.rotation.z = Math.PI / 2; roof.scale.set(0.45, 1, 0.8); roof.position.set(0, 3.55, 1.5); roof.castShadow = true; g.add(roof);
  add(g, box(3.7, 0.14, 2.3, mat(lc), 0, 3.5, 1.5));
  // 地面出入口和電扶梯
  add(g, box(1.2, 2.4, 1, M.glass(), -2.4, 0, -0.6), box(1.4, 0.15, 1.2, mat(lc), -2.4, 2.4, -0.6));
  add(g, box(8, 0.04, 1.6, M.asphalt(), 0, 0, -2.6));
  const c = car('#f2c14e'); c.position.set(0, 0.04, -2.3); g.add(c); T.push(loopX(c, 5, 2, 1, 4));
  g.add(tree(2.8, -0.8), tree(1.4, -0.9, 0.9));
};

// 輕軌
B.lrt = (p, g, T) => {
  const lc = p.line || '#7cc142';
  const H = p.viaduct ? 1.6 : 0;
  if (p.viaduct) g.add(viaduct(8, 1.6, 1.4, 1.2, mat('#d6d2c8')));
  // 軌道（高雄是草皮軌道）
  add(g, box(8, 0.05, 1.3, p.nowire ? M.grass() : mat('#9a958a'), 0, H, 1.2));
  g.add(rails(8, 1.2, H + 0.05, 0.42));
  if (!p.nowire) {
    for (let x = -3.5; x <= 3.5; x += 1.75) add(g, cyl(0.04, 0.05, 1.6, M.dark(), 5, x, H, 0.4), box(0.05, 0.05, 0.9, M.dark(), x, H + 1.55, 0.8));
    g.add(lines([[[-4, H + 1.4, 1.2], [4, H + 1.4, 1.2]]], '#333'));
  }
  // 低地板電車：五節、圓角
  const tram = train({ body: p.nowire ? '#f4f6f6' : lc, stripe: p.nowire ? lc : '#ffffff', cars: 5, len: 0.9, w: 0.62, h: 0.55, nose: true });
  tram.position.set(0, H + 0.08, 1.2); g.add(tram);
  T.push(shuttle(tram, 'x', 1.6, 0.45, p.lon));
  // 月台和雨遮
  add(g, box(3, 0.18, 0.7, M.concrete(), 0, H, 0.15), box(3, 0.08, 0.9, mat(lc), 0, H + 1.25, 0.15));
  [-1.2, 1.2].forEach(x => add(g, cyl(0.05, 0.05, 1.1, M.steel(), 6, x, H + 0.15, -0.1)));
  if (!p.viaduct) {
    add(g, box(8, 0.04, 1.4, M.asphalt(), 0, 0, -1.2));
    [['#efe1c4', -2.6, 1.6], ['#dcd2bf', -0.6, 2.4], ['#e8e0d2', 1.6, 1.2], ['#cfc4ae', 3.1, 2.8]].forEach(([c, x, h]) =>
      g.add(box(1.6, h, 1.6, facadeMat(c, '#7f98a8', 3, 4, 0.22), x, 0, -2.9)));
  } else {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(3, 2.6, 7), mat('#5f9a4c'));
    hill.position.set(-1.5, 1.3, -2.2); hill.castShadow = true; g.add(hill);
    g.add(tree(1.8, -2.2, 1.2), tree(3, -1.4, 1.1));
  }
};

// 高鐵車站（苗栗、彰化、雲林、南港）
B.hsrstation = (p, g, T) => {
  g.add(viaduct(8, 2, 2.4, 1.6, M.concrete()));
  g.add(rails(8, 1.1, 2.3, 0.5), rails(8, 2.1, 2.3, 0.5));
  // 700T：白色車身＋橘色色帶，流線車頭
  const t = train({ body: '#f7f7f5', stripe: '#f27022', cars: 4, len: 1.5, w: 0.62, h: 0.62, nose: true });
  t.position.set(0, 2.35, 1.1); g.add(t);
  T.push(t2 => { const k = (t2 * 0.08 + p.lat) % 1; t.position.x = k < 0.45 ? -12 + k / 0.45 * 12 : k < 0.6 ? 0 : (k - 0.6) / 0.4 * 12; t.visible = Math.abs(t.position.x) < 4.5; });
  // 大型弧形屋頂
  const rg = new THREE.CylinderGeometry(3, 3, 7.4, 24, 1, true, Math.PI / 2 - 0.9, 1.8); rg.rotateZ(Math.PI / 2);
  const roof = new THREE.Mesh(rg, mat('#e9ecef', { side: THREE.DoubleSide, metalness: 0.4 }));
  roof.position.set(0, 0.75, 1.6); roof.castShadow = true; g.add(roof);
  // 站體
  add(g, box(4.4, 1.8, 1.8, M.glass(), 0, 0, -1.2), box(4.8, 0.2, 2.2, M.white(), 0, 1.8, -1.2));
  add(g, box(1.2, 0.35, 0.06, mat('#f27022'), 0, 1.35, -0.27));
  // 停車場
  add(g, box(8, 0.03, 1.7, M.asphalt(), 0, 0, -3.1));
  ['#d9413a', '#eeeeee', '#2e86ab', '#333', '#f2c14e'].forEach((c, i) => { const k = car(c); k.position.set(-3 + i * 1.4, 0.03, -3.1); g.add(k); });
  if (p.county !== 'TPE') { [-3.4, 3.4].forEach(x => add(g, box(0.9, 0.04, 2.8, mat('#c9d86a'), x, 0, -1))); }
};

// 臺北表演藝術中心
B.tpac = (p, g) => {
  add(g, plaza(8, 8));
  const skin = facadeMat('#e6e8ea', '#c9cfd4', 14, 6, 0.08, [1, 1]);
  // 主方塊架在玻璃基座上
  add(g, box(3.6, 1, 3.6, M.darkGlass(), 0, 0, 0));
  add(g, box(4, 3.4, 4, skin, 0, 1, 0));
  // 球劇場
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), mat('#d5d8dc', { metalness: 0.6, roughness: 0.3 }));
  ball.position.set(-2.1, 2.9, 0.4); ball.castShadow = true; g.add(ball);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.71, 0.04, 6, 32), M.steel()); band.position.copy(ball.position); band.rotation.x = Math.PI / 2; g.add(band);
  // 藍盒子
  add(g, box(2.2, 2, 2.2, mat('#4b6fa8'), 2.3, 2.2, -0.6));
  // 大劇院（往北凸出）
  add(g, box(2.6, 2.2, 1.6, mat('#bfc4c9', { metalness: 0.3 }), 0.3, 2.4, -2.5));
  [-3.2, 3.2].forEach(x => g.add(tree(x, 3.2), tree(x, 2)));
};

// 臺北流行音樂中心
B.tmc = (p, g) => {
  add(g, plaza(8, 8));
  // 表演廳：多面體的白色量體
  const hall = extrude([[-2.4, 0], [2.4, 0], [2, 3.2], [0.6, 3.8], [-1.8, 3.4]], 3.2, mat('#eeeeea'));
  hall.position.set(-0.8, 0, -1.8); g.add(hall);
  add(g, box(4.4, 0.8, 0.1, M.darkGlass(), -0.8, 0.2, 1.45));
  // 文化館和產業區
  add(g, box(2.2, 1.6, 2, facadeMat('#d9d4ca', '#55606a', 6, 3, 0.15), 2.6, 0, -1.8));
  add(g, box(1.6, 3.6, 1.6, facadeMat('#cfd5da', '#5d7d92', 4, 9, 0.15), 2.8, 0, 2.2));
  add(g, box(2.2, 0.25, 0.8, M.white(), 2.6, 2.2, 0.6));
  g.add(tree(-3.2, 3), tree(-1.6, 3.2), tree(0.2, 3));
};

// 臺北大巨蛋
B.dome = (p, g) => {
  add(g, plaza(8, 8));
  const d = new THREE.Mesh(new THREE.SphereGeometry(3.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e2e5e8', { metalness: 0.5, roughness: 0.35 }));
  d.scale.set(1, 0.42, 0.85); d.position.y = 0.7; d.castShadow = true; g.add(d);
  const base = cyl(3.3, 3.35, 0.7, M.darkGlass(), 32); base.scale.z = 0.85; g.add(base);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, rib = new THREE.Mesh(new THREE.TorusGeometry(3.31, 0.03, 4, 16, Math.PI / 2), M.steel());
    rib.rotation.set(0, a, 0); rib.scale.set(1, 0.42, 1); rib.position.y = 0.7;
    const wrap = new THREE.Group(); wrap.add(rib); wrap.scale.z = 0.85; g.add(wrap);
  }
  const top = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 24), mat('#8fb3c9'));
  top.rotation.x = Math.PI / 2; top.position.y = 2.05; top.scale.y = 0.85; g.add(top);
  [[-3.6, 3.6], [3.6, 3.6], [3.6, -3.6], [-3.6, -3.6]].forEach(([x, z]) => g.add(tree(x, z)));
};

// 陶朱隱園：雙螺旋
B.taozhu = (p, g) => {
  add(g, lawn(8, 8));
  const N = 21, step = 0.36;
  for (let i = 0; i < N; i++) {
    const f = new THREE.Group();
    const slab = cyl(1.5, 1.5, 0.08, M.white(), 20); slab.scale.z = 0.62; f.add(slab);
    const glassC = cyl(1.3, 1.3, step - 0.08, M.darkGlass(), 20, 0, 0.08); glassC.scale.z = 0.55; f.add(glassC);
    // 兩側的空中花園
    [-1, 1].forEach(s => {
      const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), M.leaf());
      pl.position.set(s * 1.25, 0.22, 0); pl.scale.y = 0.6; f.add(pl);
    });
    f.position.y = 0.6 + i * step; f.rotation.y = i * (Math.PI / 2) / N; g.add(f);
  }
  add(g, cyl(0.45, 0.45, 0.6 + N * step, M.white(), 10));
  const crown = cyl(1.4, 1.5, 0.15, M.white(), 20, 0, 0.6 + N * step); crown.scale.z = 0.62; crown.rotation.y = Math.PI / 2; g.add(crown);
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2], [0, 3.4]].forEach(([x, z]) => g.add(tree(x, z, 1.1)));
};

// 南山廣場：「門」
B.nanshan = (p, g) => {
  add(g, plaza(8, 8));
  const skin = facadeMat('#cdd6dd', '#56778e', 4, 24, 0.1, [1, 1]);
  add(g, box(5.6, 1.6, 4.6, facadeMat('#d8dcdf', '#61798a', 10, 3, 0.12), 0, 0, 0.4)); // 商場
  // 兩片向上收窄的塔身，頂部連成門楣
  const leg = (s) => { const m = box(1.15, 8.4, 2.6, skin, s * 0.85, 1.6, -0.6); m.scale.x = 1; return m; };
  add(g, leg(-1), leg(1));
  add(g, box(2.9, 0.9, 2.6, skin, 0, 9.4, -0.6), box(3.1, 0.15, 2.8, M.steel(), 0, 10.3, -0.6));
  add(g, box(0.5, 7.4, 2.4, M.darkGlass(), 0, 1.6, -0.6));
  for (let y = 2.4; y < 10; y += 1.2) add(g, box(2.95, 0.05, 2.65, M.steel(), 0, y, -0.6));
  g.add(tree(-3.4, 3.4), tree(3.4, 3.4));
};

// 淡江大橋：單塔斜張橋，橋上有輕軌
B.danjiang = (p, g, T) => {
  add(g, water(8.2, 5.4, 0, 0));
  add(g, lawn(8, 1.3, 0, -3.35), lawn(8, 1.3, 0, 3.35));
  const deckY = 0.9;
  add(g, box(1.6, 0.18, 8.2, M.white(), 0, deckY, 0));
  add(g, box(0.36, 0.02, 8.2, mat('#9a958a'), 0.45, deckY + 0.18, 0));
  for (let z = -2.4; z <= 2.4; z += 1.6) if (Math.abs(z - 0.8) > 0.4) add(g, cyl(0.12, 0.16, deckY, M.white(), 8, 0, 0, z));
  // 單一橋塔：往上收窄、頂部微彎
  const pylon = lathe([[0, 0], [0.42, 0], [0.34, 3], [0.22, 6], [0.12, 8.2], [0, 8.4]], M.white(), 10);
  pylon.position.set(0, 0, 0.8); g.add(pylon);
  // 單面扇形鋼纜
  const pr = [];
  for (let k = 0; k < 10; k++) {
    const top = [0, 7.6 - k * 0.22, 0.8];
    pr.push([top, [0, deckY + 0.2, 0.8 - 0.4 - k * 0.36]], [top, [0, deckY + 0.2, 0.8 + 0.4 + k * 0.32]]);
  }
  g.add(lines(pr, '#e8e8e8'));
  const tram = train({ body: '#3fa9c9', stripe: '#ffffff', cars: 3, len: 0.7, w: 0.34, h: 0.36, nose: true });
  tram.rotation.y = Math.PI / 2; tram.position.set(0.45, deckY + 0.2, 0); g.add(tram);
  T.push(shuttle(tram, 'z', 3, 0.35));
  const c = car('#d9413a'); c.rotation.y = Math.PI / 2; c.position.set(-0.35, deckY + 0.18, 0); g.add(c);
  T.push(t => { c.position.z = ((t * 1.3) % 8) - 4; });
};

// 桃園機場第三航廈
B.airport = (p, g, T) => {
  add(g, box(8, 0.03, 3.4, mat('#8c8f93'), 0, 0, 2.2));
  add(g, box(6.4, 1.3, 3, M.glass(), 0, 0, -1.8));
  // 起伏的屋頂
  const geo = new THREE.PlaneGeometry(7.4, 3.8, 30, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, 1.9 + Math.sin(x * 1.1) * 0.35 - y * y * 0.05); }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#f2f1ec', side: THREE.DoubleSide })); roof.rotation.x = -Math.PI / 2; roof.position.z = -1.8; roof.castShadow = true; g.add(roof);
  // 空橋
  [-2, 2].forEach(x => add(g, box(0.3, 0.3, 1.2, M.white(), x, 0.8, 0.2)));
  // 停靠的飛機和滑行的飛機
  const plane = (livery) => {
    const pl = new THREE.Group();
    const body = cyl(0.24, 0.24, 2.6, M.white(), 10); body.rotation.z = Math.PI / 2; body.position.set(0, 0.35, 0); pl.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M.white()); nose.position.set(1.3, 0.35, 0); nose.scale.x = 1.6; pl.add(nose);
    add(pl, box(0.7, 0.05, 2.8, M.white(), -0.1, 0.3, 0), box(0.4, 0.6, 0.05, mat(livery), -1.15, 0.4, 0), box(0.3, 0.04, 1, M.white(), -1.15, 0.45, 0));
    return pl;
  };
  [-2, 2].forEach((x, i) => { const pl = plane(i ? '#1f4f99' : '#00843d'); pl.rotation.y = Math.PI / 2; pl.position.set(x, 0, 1.6); g.add(pl); });
  const taxi = plane('#8246af'); taxi.position.set(0, 0, 3.5); g.add(taxi);
  T.push(t => { const k = (t * 0.1) % 1; taxi.position.x = -5 + k * 10; taxi.visible = Math.abs(taxi.position.x) < 4; });
  // 塔台
  add(g, cyl(0.25, 0.3, 3.4, M.white(), 8, 3.4, 0, -3.4), cyl(0.55, 0.4, 0.5, M.darkGlass(), 8, 3.4, 3.4, -3.4));
};

// 棒球場
B.ballpark = (p, g) => {
  add(g, plaza(8, 8, 0, 0, '#cfc9bb'));
  const field = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24, Math.PI * 1.25, Math.PI / 2), M.grass());
  field.rotation.x = -Math.PI / 2; field.position.set(0, 0.05, -1.4); g.add(field);
  const inf = box(1.3, 0.02, 1.3, mat('#c48b5a'), 0, 0.05, -0.5); inf.rotation.y = Math.PI / 4; g.add(inf);
  const grass2 = box(0.8, 0.02, 0.8, M.grass(), 0, 0.06, -0.5); grass2.rotation.y = Math.PI / 4; g.add(grass2);
  // 看台（弧形、階梯）
  for (let r = 0; r < 3; r++) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(1.8 + r * 0.4, 1.8 + r * 0.4, 0.5 + r * 0.5, 20, 1, true, Math.PI * 0.5, Math.PI), mat(r === 2 ? '#1f4f99' : '#d3d6d9', { side: THREE.DoubleSide }));
    stand.position.set(0, (0.5 + r * 0.5) / 2, -1.4); g.add(stand);
  }
  add(g, box(2.4, 1.2, 0.15, M.dark(), 0, 0.4, 3.4));
  [[-3.6, 2.6], [3.6, 2.6], [-3.6, -3.6], [3.6, -3.6]].forEach(([x, z]) => add(g, cyl(0.06, 0.08, 3.4, M.steel(), 6, x, 0, z), box(0.7, 0.4, 0.1, mat('#fffbe0', { emissive: '#665c1a' }), x, 3.4, z)));
};

// 臺灣客家文化館
B.hakka = (p, g) => {
  add(g, lawn(8, 8));
  // 圓弧形的主體，取自客家圍屋
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.4, 32, 1, true, Math.PI * 0.2, Math.PI * 1.6), mat('#c7b9a0', { side: THREE.DoubleSide }));
  ring.position.y = 0.7; ring.castShadow = true; g.add(ring);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.4, 32, 1, true, Math.PI * 0.2, Math.PI * 1.6), M.darkGlass());
  inner.position.y = 0.7; g.add(inner);
  const roof = new THREE.Mesh(new THREE.RingGeometry(2.25, 3.3, 32, 1, Math.PI * 0.2 - Math.PI / 2, Math.PI * 1.6), mat('#6f9a4c', { side: THREE.DoubleSide }));
  roof.rotation.x = -Math.PI / 2; roof.position.y = 1.41; g.add(roof);
  add(g, water(2.6, 2.6, 0, 0));
  g.add(tree(3.4, 3.4), tree(-3.4, 3.4));
};

// 台中車站：新高架站＋紅磚舊站
B.tcstation = (p, g, T) => {
  g.add(viaduct(8, 2, 2.2, 1.9, M.white()));
  g.add(rails(8, 1.4, 2.3, 0.4), rails(8, 2.4, 2.3, 0.4));
  // 新站的白色屋頂
  for (let i = -3; i <= 3; i += 1.5) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 6, 16, Math.PI), M.white());
    arc.rotation.y = Math.PI / 2; arc.position.set(i, 2.3, 1.9); g.add(arc);
  }
  add(g, box(8, 0.06, 2.6, mat('#eef0f0', { transparent: true, opacity: 0.6 }), 0, 3.55, 1.9));
  const t = train({ body: '#f2f2f2', stripe: '#d9282f', cars: 4, len: 1.4, w: 0.55, h: 0.55 }); t.position.set(0, 2.35, 1.4); g.add(t);
  T.push(loopX(t, 7, 1.6, 0, 4.4));
  // 紅磚舊站（文藝復興式，中央鐘塔）
  const old = new THREE.Group();
  add(old, box(3.6, 1.1, 1.2, M.brick()));
  for (const y of [0.3, 0.75, 1.05]) add(old, box(3.62, 0.06, 1.22, M.white(), 0, y, 0));
  add(old, box(0.9, 2.2, 1, M.brick()), box(0.92, 0.08, 1.02, M.white(), 0, 1.6, 0));
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 4), mat('#3c4a3f')); spire.position.y = 2.65; spire.rotation.y = Math.PI / 4; old.add(spire);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), M.white()); clock.position.set(0, 1.9, 0.51); old.add(clock);
  [-1.6, 1.6].forEach(x => { const r = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 4), mat('#3c4a3f')); r.position.set(x, 1.3, 0); r.rotation.y = Math.PI / 4; old.add(r); });
  old.position.set(-1.2, 0, -1.8); g.add(old);
  add(g, plaza(8, 2, 0, -3.1));
  g.add(tree(2.4, -2), tree(3.4, -2.6));
};

// 國道交流道
B.interchange = (p, g, T) => {
  add(g, lawn(8, 8));
  add(g, box(8, 0.04, 1.2, M.asphalt(), 0, 0, -2.4));
  // 高架主線
  for (let x = -3.5; x <= 3.5; x += 1.75) add(g, box(0.35, 1.8, 0.35, M.concrete(), x, 0, 1.6));
  add(g, box(8, 0.25, 1.6, M.concrete(), 0, 1.8, 1.6), box(8, 0.02, 0.05, M.white(), 0, 2.06, 1.6));
  // 環形匝道
  const ramp = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.35, 4, 24, Math.PI * 1.5), M.concrete());
  ramp.rotation.x = Math.PI / 2; ramp.scale.z = 1; ramp.position.set(-1.6, 0.9, -0.6); ramp.castShadow = true; g.add(ramp);
  for (let a = 0; a < Math.PI * 1.5; a += 0.6) add(g, cyl(0.12, 0.12, 0.9, M.concrete(), 6, -1.6 + Math.cos(a) * 1.6, 0, -0.6 + Math.sin(a) * 1.6));
  const cars = ['#d9413a', '#f2c14e', '#2e86ab', '#eeeeee', '#333'].map((c, i) => {
    const k = car(c); k.position.set(0, 2.05, 1.6 + (i % 2 ? 0.4 : -0.4)); g.add(k); return k;
  });
  T.push(t => cars.forEach((c, i) => { const d = i % 2 ? 1 : -1; c.position.x = ((((t * (1.6 + i * 0.25) * d + i * 3) % 8) + 8) % 8) - 4; c.rotation.y = d > 0 ? 0 : Math.PI; }));
};

// 臺中國家歌劇院：曲牆與洞穴
B.opera = (p, g) => {
  add(g, plaza(8, 8));
  const W = 5.6, H = 3.6, D = 4.4;
  add(g, box(W, H, D, mat('#f4f2ee'), 0, 0, 0));
  const hole = mat('#4a6878', { roughness: 0.1, metalness: 0.5 });
  const lip = mat('#ffffff');
  // 每一面都挖出大小不同的曲線洞口
  const holes = [[-1.8, 1.1, 0.75], [-0.3, 2.1, 0.95], [1.5, 1.0, 0.85], [0.6, 0.6, 0.55], [2.2, 2.6, 0.5], [-1.4, 2.8, 0.45]];
  const face = (w, rot, off) => holes.forEach(([x, y, r], i) => {
    if (Math.abs(x) + r > w / 2) return;
    const shape = new THREE.Shape(); shape.absellipse(0, 0, r, r * 1.15, 0, Math.PI * 2);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 16), hole);
    const l = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.13, 8, 24), lip); l.scale.y = 1.15;
    const grp = new THREE.Group(); grp.add(m, l);
    grp.position.set(x, Math.min(y, H - r * 1.2), 0.01); grp.rotation.z = i * 0.3;
    const wrap = new THREE.Group(); wrap.add(grp); wrap.rotation.y = rot; wrap.position.copy(off); g.add(wrap);
  });
  face(W, 0, new THREE.Vector3(0, 0, D / 2)); face(W, Math.PI, new THREE.Vector3(0, 0, -D / 2));
  face(D, Math.PI / 2, new THREE.Vector3(W / 2, 0, 0)); face(D, -Math.PI / 2, new THREE.Vector3(-W / 2, 0, 0));
  // 屋頂花園，露出曲牆的頂端
  add(g, box(W - 0.3, 0.06, D - 0.3, M.grass(), 0, H, 0));
  [[-1.4, 0.6, 1.1], [1, -0.7, 1.2], [0.3, 1.1, 0.7]].forEach(([x, z, r]) => {
    const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 20, Math.PI * 1.3), lip);
    w.rotation.x = Math.PI / 2; w.position.set(x, H + 0.08, z); g.add(w);
  });
  [-3.4, -1.7, 0, 1.7, 3.4].forEach(x => g.add(tree(x, 3.5, 0.9)));
};

// 臺中綠美圖：錯落的玻璃盒子
B.greenlib = (p, g) => {
  add(g, lawn(8, 8));
  const boxes = [[-1.6, 0, -1, 3, 1.2, 2.4], [1.2, 0.9, -0.4, 3.2, 1.1, 2.8], [-0.6, 2, 0.4, 3.4, 1, 2.2], [1.6, 3, -1, 2.4, 1, 2], [-1.4, 3.9, -0.6, 2.2, 0.9, 1.8]];
  boxes.forEach(([x, y, z, w, h, d]) => {
    add(g, box(w, h, d, mat('#cfe3e8', { roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.85 }), x, y, z));
    add(g, box(w + 0.06, 0.06, d + 0.06, M.white(), x, y + h, z), box(w + 0.06, 0.06, d + 0.06, M.white(), x, y, z));
  });
  for (const [x, z] of [[-2.6, 0.5], [2.6, 1.2], [0, -2.2], [-2.6, -2.2]]) add(g, cyl(0.04, 0.04, 4.8, M.white(), 5, x, 0, z));
  [[-3.4, 3], [-1.8, 3.2], [0.2, 3], [2.2, 3.3], [3.4, 2.4], [3.3, -3]].forEach(([x, z]) => g.add(tree(x, z, 1.1)));
};

// 日月潭向山遊客中心：清水模長量體伸向湖面
B.xiangshan = (p, g) => {
  add(g, water(8.2, 3.6, 0, 2.3), lawn(8, 4.4, 0, -1.8));
  const raw = M.raw();
  const a = box(6.4, 0.9, 1.3, raw, -0.4, 0.7, 0.4); a.rotation.y = -0.12; g.add(a);
  const b = box(5, 0.9, 1.2, raw, 0.8, 0, -1.4); b.rotation.y = 0.08; g.add(b);
  add(g, box(1.3, 0.7, 1.1, M.darkGlass(), -2.6, 0, 0.4), box(4, 0.04, 1, M.grass(), 0.8, 0.9, -1.4));
  add(g, box(3, 0.02, 1.2, mat('#7fc0de'), -0.6, 0.02, 1.5)); // 水池
  const m1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.6, 7), mat('#4f8a45')); m1.position.set(-2.2, 1.8, -3.2); g.add(m1);
  const m2 = new THREE.Mesh(new THREE.ConeGeometry(2, 2.6, 7), mat('#5c9a4f')); m2.position.set(2.4, 1.3, -3.4); g.add(m2);
};

// 嘉義鐵路高架化（施工中的高架橋，舊鐵道還在地面）
B.elevated = (p, g, T) => {
  add(g, box(8, 0.05, 1, mat('#8a8070'), 0, 0, -1.4));
  g.add(rails(8, -1.4, 0.05, 0.4));
  const t = train({ body: '#f2f2f2', stripe: '#1f4f99', cars: 3, len: 1.4, w: 0.55, h: 0.55 }); t.position.set(0, 0.08, -1.4); g.add(t);
  T.push(loopX(t, 7, 1.4, 2, 4.4));
  for (let x = -3.4; x <= 3.4; x += 1.7) add(g, box(0.45, 2, 0.6, M.concrete(), x, 0, 1.4), box(0.9, 0.25, 1.8, M.concrete(), x, 2, 1.4));
  add(g, box(5.1, 0.35, 1.8, M.concrete(), -0.85, 2.25, 1.4));
  // 平交道
  add(g, box(1, 0.05, 8, M.asphalt(), 2.6, 0, 0));
  add(g, cyl(0.05, 0.05, 1, mat('#d9413a'), 5, 2, 0, -2.2), box(0.06, 0.06, 1.2, mat('#f2c14e'), 2, 0.95, -1.7));
  g.add(tree(-3, -3), tree(-1.6, -3.2));
};

// 故宮南院：濃墨、飛白、渲染＋九曲橋
B.palace = (p, g) => {
  add(g, water(8.2, 3.2, 0, 2.4), lawn(8, 4.8, 0, -1.6));
  const cols = [mat('#2f2f33'), mat('#9aa0a6', { metalness: 0.5 }), mat('#d9e8ee', { transparent: true, opacity: 0.8, roughness: 0.1 })];
  cols.forEach((m, i) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.4, 0, -2.6 + i * 1.1), new THREE.Vector3(-1.2, 0, -1.6 + i * 1.0),
      new THREE.Vector3(1.2, 0, -2.2 + i * 1.2), new THREE.Vector3(3.4, 0, -1.2 + i * 0.8),
    ]);
    const s = new THREE.Shape(); const h = 2.2 - i * 0.45;
    s.moveTo(0, -0.5); s.lineTo(0, 0.5); s.lineTo(h, 0.45); s.lineTo(h, -0.45);
    const geo = new THREE.ExtrudeGeometry(s, { steps: 40, extrudePath: curve, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; g.add(mesh);
  });
  // 九曲橋
  let x = -3.6, z = 3.6;
  for (let i = 0; i < 7; i++) {
    const seg = box(1.1, 0.08, 0.3, M.concrete(), x + 0.5, 0.1, z); seg.rotation.y = (i % 2 ? 0.5 : -0.5); g.add(seg);
    x += 1; z -= 0.22;
  }
};

// 高跟鞋教堂
B.heel = (p, g) => {
  add(g, box(8, 0.04, 8, mat('#e9eef2'), 0, 0, 0));
  for (let i = -3; i <= 3; i += 1.5) add(g, box(1.3, 0.05, 7.6, mat('#dbe6ee'), i, 0.02, 0));
  const m = mat('#3d8fd6', { transparent: true, opacity: 0.82, roughness: 0.08, metalness: 0.4 });
  const s = new THREE.Shape();
  s.moveTo(-2.4, 0); s.lineTo(-2.0, 0); s.lineTo(-1.8, 2.6);        // 鞋跟
  s.quadraticCurveTo(-0.6, 2.2, 0.4, 0.9);                            // 鞋弓
  s.lineTo(2.4, 0.2); s.quadraticCurveTo(2.9, 0.1, 2.8, 0);            // 鞋尖
  s.lineTo(0.4, 0); s.quadraticCurveTo(-0.6, 0.9, -1.6, 3.1);
  s.lineTo(-2.6, 4.6); s.lineTo(-3.0, 4.4); s.quadraticCurveTo(-2.2, 2.4, -2.4, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 10 });
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(0.2, 0, -0.8); mesh.castShadow = true; g.add(mesh);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: '#d8ecff' }));
  edges.position.copy(mesh.position); g.add(edges);
};

// 台南鐵路地下化＋白色舊台南車站
B.tnstation = (p, g, T) => {
  // 施工中的明挖隧道
  add(g, box(8, 0.04, 2, mat('#7a6a55'), 0, -0.01, 1.8));
  add(g, box(8, 0.5, 0.15, M.concrete(), 0, -0.5, 0.85), box(8, 0.5, 0.15, M.concrete(), 0, -0.5, 2.75));
  for (let x = -3.5; x <= 3.5; x += 1) add(g, box(0.08, 0.08, 2, mat('#e09a1a'), x, 0, 1.8));
  // 白色二層舊車站，有拱窗
  const old = new THREE.Group();
  add(old, box(4.4, 1.4, 1.6, mat('#f1ede2')), box(1.4, 2, 1.7, mat('#f1ede2')));
  for (let i = -1.8; i <= 1.8; i += 0.6) if (Math.abs(i) > 0.7) {
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10, 0, Math.PI), M.darkGlass()); arch.position.set(i, 0.9, 0.81); old.add(arch);
    old.add(box(0.4, 0.5, 0.02, M.darkGlass(), i, 0.4, 0.8));
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1, 0.6, 4), mat('#7d8a8e')); roof.position.y = 2.3; roof.rotation.y = Math.PI / 4; roof.scale.z = 1.2; old.add(roof);
  old.position.set(0, 0, -1.8); g.add(old);
  g.add(tree(-3.4, -3.3), tree(3.4, -3.3));
};

// 國立臺灣歷史博物館
B.nmth = (p, g) => {
  add(g, water(8.2, 2.6, 0, 2.7), lawn(8, 5.4, 0, -1.3));
  add(g, box(5.6, 1.6, 3, facadeMat('#a7a29a', '#6a6a66', 12, 3, 0.12), 0, 0, -1.4));
  // 斜屋頂棚架
  const r = box(6.8, 0.15, 4, mat('#5d6064'), 0, 2.3, -1.2); r.rotation.x = -0.14; g.add(r);
  for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) add(g, cyl(0.06, 0.06, 2.3, M.dark(), 6, x, 0, 0.6));
  add(g, box(6, 0.05, 0.4, M.concrete(), 0, 0.08, 1.4));
  for (let i = 0; i < 6; i++) add(g, cyl(0.02, 0.02, 0.5, mat('#9cba6a'), 4, -3.5 + i * 1.3, 0, 3.3)); // 濕地水草
};

// 臺南市美術館二館：五角碎形屋頂
B.tnam = (p, g) => {
  add(g, plaza(8, 8, 0, 0, '#e4dfd4'));
  [[0, 0, 0, 3.6, 1.1, 3], [-0.7, 1.1, 0.5, 2.8, 1, 2.4], [0.6, 2.1, -0.4, 2.2, 0.9, 2]].forEach(([x, y, z, w, h, d]) => {
    add(g, box(w, h, d, M.white(), x, y, z)); add(g, box(w * 0.7, h * 0.5, 0.02, M.darkGlass(), x, y + h * 0.25, z + d / 2 + 0.01));
  });
  // 由許多小五角形組成的屋頂
  const pent = new THREE.CylinderGeometry(1, 1, 0.06, 5);
  const pm = mat('#f6f4ef', { transparent: true, opacity: 0.92 });
  const roof = new THREE.InstancedMesh(pent, pm, 31);
  const d = new THREE.Object3D(); let n = 0;
  const place = (x, z, r, rot) => { d.position.set(x, 3.6 + (n % 3) * 0.04, z); d.scale.set(r, 1, r); d.rotation.y = rot; d.updateMatrix(); roof.setMatrixAt(n++, d.matrix); };
  place(0, 0, 1.3, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; place(Math.sin(a) * 2, Math.cos(a) * 2, 0.9, Math.PI / 5); }
  for (let i = 0; i < 25 && n < 31; i++) { const a = i / 25 * Math.PI * 2 + 0.2; place(Math.sin(a) * 3.2, Math.cos(a) * 3.2, 0.45 + (i % 3) * 0.1, i); }
  roof.castShadow = true; g.add(roof);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.6; add(g, cyl(0.07, 0.07, 3.6, M.steel(), 6, Math.sin(a) * 2.9, 0, Math.cos(a) * 2.9)); }
};

// 河樂廣場：保留骨架的親水廣場
B.riverplaza = (p, g, T) => {
  add(g, plaza(8, 8, 0, 0, '#cfc8b8'));
  add(g, box(6.4, 0.06, 5, mat('#5fb4e0', { roughness: 0.1 }), 0, 0.01, 0.6));
  // 混凝土骨架（兩層）＋爬藤
  for (let x = -3; x <= 3; x += 1.5) {
    add(g, box(0.25, 2.6, 0.25, M.concrete(), x, 0, -2.8));
    if (x < 3) {
      add(g, box(1.5, 0.22, 0.3, M.concrete(), x + 0.75, 1.3, -2.8), box(1.5, 0.22, 0.3, M.concrete(), x + 0.75, 2.6, -2.8));
      const v = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), M.leaf()); v.position.set(x + 0.6, 2.85, -2.8); v.scale.set(1.8, 0.6, 1); g.add(v);
    }
  }
  for (let x = -3; x <= 3; x += 3) add(g, box(0.22, 2.6, 0.22, M.concrete(), x, 0, -0.6), box(0.25, 0.22, 2.2, M.concrete(), x, 2.6, -1.7));
  const jets = [];
  for (let i = 0; i < 6; i++) { const j = cyl(0.04, 0.1, 0.8, mat('#d6f1ff', { transparent: true, opacity: 0.7 }), 6, -2.5 + i, 0, 1.2); g.add(j); jets.push(j); }
  T.push(t => jets.forEach((j, i) => { j.scale.y = 0.4 + Math.abs(Math.sin(t * 2 + i)) * 1.1; }));
};

// 高雄車站：大屋頂＋帝冠式舊站
B.khstation = (p, g) => {
  add(g, lawn(8, 8));
  // 城市之心大屋頂，挖出圓形天窗
  const s = new THREE.Shape(); s.moveTo(-3.8, -2.6); s.lineTo(3.8, -2.6); s.lineTo(3.8, 1.6); s.lineTo(-3.8, 1.6);
  [[-2, -0.6, 0.7], [0.4, 0.2, 0.9], [2.4, -1.2, 0.6], [-0.6, -1.8, 0.4]].forEach(([x, y, r]) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(h); });
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), M.white());
  roof.rotation.x = -Math.PI / 2; roof.position.y = 2.4; roof.castShadow = true; g.add(roof);
  for (const [x, z] of [[-3.4, 2.2], [3.4, 2.2], [-3.4, -1.2], [3.4, -1.2], [0, 2.2]]) add(g, cyl(0.12, 0.2, 2.4, M.white(), 8, x, 0, z));
  add(g, box(4.4, 1.2, 2.2, M.glass(), 0.4, 0, 0.6));
  // 帝冠式舊站
  const old = new THREE.Group();
  add(old, box(2, 0.9, 1, mat('#efe5cf')), box(0.9, 1.4, 1.1, mat('#efe5cf')));
  const r1 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.7, 4), mat('#3f5e57')); r1.rotation.y = Math.PI / 4; r1.position.y = 1.75; r1.scale.z = 0.9; old.add(r1);
  [-0.8, 0.8].forEach(x => { const r2 = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.4, 4), mat('#3f5e57')); r2.rotation.y = Math.PI / 4; r2.position.set(x, 1.1, 0); old.add(r2); });
  old.position.set(-2.2, 0, -3); g.add(old);
  g.add(tree(1.4, -3.2), tree(2.6, -3), tree(3.6, -3.3));
};

// 高雄港第七貨櫃中心
B.port = (p, g, T) => {
  add(g, water(8.2, 3, 0, 2.5), box(8, 0.2, 5, M.concrete(), 0, 0, -1.5));
  const colors = ['#d9413a', '#2e86ab', '#f2c14e', '#4f9a45', '#e07a5f', '#7a7a7a'];
  const cg = new THREE.BoxGeometry(0.9, 0.38, 0.38);
  const cont = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ flatShading: true }), 60);
  const d = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) for (let h = 0; h < 2 + ((r + c) % 2); h++) {
    if (n >= 60) break;
    d.position.set(-3.2 + c * 1.0, 0.39 + h * 0.39, -3.6 + r * 0.42); d.updateMatrix(); cont.setMatrixAt(n, d.matrix);
    cont.setColorAt(n++, col.set(colors[(r * 7 + c * 3 + h) % 6]));
  }
  cont.count = n; cont.castShadow = true; g.add(cont);
  // 岸邊起重機
  const cranes = [];
  [-2, 1.4].forEach(x => {
    const c = new THREE.Group();
    for (const [dx, dz] of [[-0.45, -0.5], [0.45, -0.5], [-0.45, 0.5], [0.45, 0.5]]) add(c, box(0.12, 3, 0.12, mat('#1f6fb2'), dx, 0, dz));
    add(c, box(1.1, 0.3, 4.6, mat('#1f6fb2'), 0, 3, 1.1), box(0.8, 0.5, 0.8, M.white(), 0, 3.3, -0.3));
    c.position.set(x, 0.2, 0.2); g.add(c); cranes.push(c);
  });
  T.push(t => cranes.forEach((c, i) => { c.position.x = (i ? 1.4 : -2) + Math.sin(t * 0.35 + i * 2) * 0.5; }));
  const ship = new THREE.Group();
  add(ship, box(6.4, 0.6, 1.3, mat('#22313f')), box(6.4, 0.08, 1.32, mat('#b23a2b'), 0, -0.02, 0), box(0.9, 1.2, 1.1, M.white(), 2.6, 0.6, 0));
  for (let i = 0; i < 6; i++) for (let h = 0; h < 2; h++) add(ship, box(0.75, 0.36, 1.1, mat(colors[(i + h) % 6]), -2.6 + i * 0.85, 0.6 + h * 0.37, 0));
  ship.position.set(0, -0.1, 2.6); g.add(ship);
};

// 衛武營：連續的波浪屋頂
B.weiwuying = (p, g) => {
  add(g, lawn(8, 8));
  [[-1.6, -0.9, 2, 1.4, 1.6], [1.6, -0.9, 2, 1.4, 1.6], [-1.6, 1.1, 1.8, 1.2, 1.4], [1.6, 1.1, 1.8, 1.2, 1.4]].forEach(([x, z, w, h, d]) =>
    add(g, box(w, h, d, M.darkGlass(), x, 0, z)));
  const geo = new THREE.PlaneGeometry(7.8, 6.4, 60, 48);
  const pos = geo.attributes.position;
  // 平滑起伏的大屋頂：邊緣大多是挑高的入口，只有幾個點像榕樹氣根一樣落地
  const legs = [[-3.6, -2.9, 1.6], [3.7, 2.9, 1.5], [3.6, -3, 1.2], [-1.2, 3.1, 1.1], [0.8, -0.2, 0.9]];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    let h = 2.3 + Math.sin(x * 0.9 + 0.4) * 0.3 + Math.cos(y * 1.1 - x * 0.35) * 0.22;
    const ex = Math.max(0, Math.abs(x) - 3.1), ey = Math.max(0, Math.abs(y) - 2.5);
    h -= (ex * ex + ey * ey) * 0.9;                 // 邊緣往下捲
    for (const [lx, ly, r] of legs) { const d = Math.hypot(x - lx, y - ly) / r; if (d < 1) h *= 0.05 + 0.95 * d * d * (3 - 2 * d); }
    pos.setZ(i, Math.max(0.02, h));
  }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#e1e1dc', side: THREE.DoubleSide, metalness: 0.45, roughness: 0.35 }));
  roof.rotation.x = -Math.PI / 2; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
};

// 高雄流行音樂中心
B.kpmc = (p, g) => {
  add(g, water(8.2, 2.6, 0, 2.7), plaza(8, 5.4, 0, -1.3));
  const hexM = mat('#f6f6f2');
  // 珊瑚礁群：一群六角柱
  [[-3, 0.6, 0.9], [-2.1, 0.1, 1.2], [-1.2, 0.6, 0.9], [-2.6, -0.9, 1.4], [-1.6, -0.5, 1.0], [-0.6, -0.2, 0.8]].forEach(([x, z, h]) => {
    add(g, cyl(0.52, 0.52, h, hexM, 6, x, 0, z), cyl(0.36, 0.36, 0.06, M.darkGlass(), 6, x, h, z));
  });
  // 海音館：大六角形量體＋六角紋
  const hall = cyl(1.9, 2.2, 1.8, hexM, 6, 1.6, 0, -0.8); g.add(hall);
  add(g, cyl(1.5, 1.5, 0.08, mat('#d6e2e8'), 6, 1.6, 1.8, -0.8));
  // 兩座塔
  add(g, cyl(0.55, 0.75, 4.6, mat('#ececea'), 6, -1.6, 0, -2.6), cyl(0.6, 0.6, 0.3, M.darkGlass(), 6, -1.6, 4.6, -2.6));
  add(g, cyl(0.5, 0.7, 3.6, mat('#e2e2df'), 6, 3.2, 0, -3.1), cyl(0.55, 0.55, 0.3, M.darkGlass(), 6, 3.2, 3.6, -3.1));
  // 鯨魚堤岸
  const whale = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 4.6, 4, 10), M.white()); whale.rotation.z = Math.PI / 2; whale.position.set(0.4, 0.25, 1.2); whale.scale.y = 0.6; g.add(whale);
};

// 高雄展覽館
B.exhibit = (p, g) => {
  add(g, water(8.2, 2, 0, 3), plaza(8, 6, 0, -1));
  add(g, box(6.6, 1.6, 3.4, M.glass(), 0, 0, -1.4));
  const geo = new THREE.PlaneGeometry(7.6, 5.4, 32, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, 1.9 + Math.sin(x * 1.5) * 0.35 + (y < -1.5 ? (y + 1.5) * 0.4 : 0)); }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#f2f2ee', side: THREE.DoubleSide, roughness: 0.5 })); roof.rotation.x = -Math.PI / 2; roof.position.z = -0.6; roof.castShadow = true; g.add(roof);
};

// 高雄市立圖書館總館：懸吊的樹屋
B.khlib = (p, g) => {
  add(g, lawn(8, 8));
  const floors = 5, fh = 0.75;
  for (let i = 0; i < floors; i++) {
    add(g, box(4.6, 0.12, 4, M.white(), 0, 0.8 + i * fh, 0));
    add(g, box(4.2, fh - 0.12, 3.6, mat('#a9d6e6', { transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0.92 + i * fh, 0));
  }
  add(g, box(4.8, 0.3, 4.2, M.white(), 0, 0.8 + floors * fh, 0), box(4.4, 0.08, 3.8, M.grass(), 0, 1.1 + floors * fh, 0));
  for (const [x, z] of [[-1.6, -1.2], [1.4, 1], [0.2, -1.3]]) { const t = tree(x, z, 0.9); t.position.y = 1.18 + floors * fh; g.add(t); }
  for (const [x, z] of [[-2.1, -1.8], [2.1, -1.8], [-2.1, 1.8], [2.1, 1.8]]) add(g, box(0.15, 0.8, 0.15, M.white(), x, 0, z));
  const inner = tree(0, 0, 2.2); inner.position.y = 0.8; g.add(inner);
  g.add(tree(-3.4, 3.2), tree(3.4, 3.2), tree(3.4, -3.2));
};

// 高雄港埠旅運中心
B.cruise = (p, g, T) => {
  add(g, water(8.2, 2.6, 0, 2.7), plaza(8, 5.4, 0, -1.3));
  // 往上收窄、略為傾斜的白色塔樓
  for (let i = 0; i < 14; i++) {
    const r = 1.15 - i * 0.035;
    const f = cyl(r, r, 0.36, i % 2 ? M.white() : M.darkGlass(), 18, 0, 0, 0); f.scale.z = 0.55;
    f.position.set(-1.8 + i * 0.03, 0.18 + i * 0.36, -2.1); g.add(f);
  }
  // 鯨魚般的流線基座
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 4.4, 6, 16), M.white());
  body.rotation.z = Math.PI / 2; body.scale.set(0.8, 1, 1.1); body.position.set(0.9, 0.55, -0.3); body.castShadow = true; g.add(body);
  add(g, box(4.4, 0.4, 0.05, M.darkGlass(), 0.9, 0.5, 0.75));
  const ship = new THREE.Group();
  add(ship, box(6, 0.7, 1.1, M.white()), box(5, 0.5, 1, M.white(), 0.2, 0.7, 0), box(3.6, 0.4, 0.9, mat('#8cc3dc'), 0.4, 1.2, 0), box(6.02, 0.12, 1.12, mat('#1f4f99'), 0, 0.1, 0));
  add(ship, cyl(0.2, 0.22, 0.5, mat('#d9413a'), 10, 1.6, 1.6, 0));
  ship.position.set(0, -0.15, 2.7); g.add(ship);
  T.push(t => { ship.position.y = -0.15 + Math.sin(t * 1.1) * 0.04; });
};

// 屏東縣立圖書館總館：公園裡的玻璃盒子
B.ptlib = (p, g) => {
  add(g, lawn(8, 8));
  add(g, box(4.4, 1.8, 3, mat('#b9dceb', { transparent: true, opacity: 0.7, roughness: 0.1 }), 0, 0, 0));
  add(g, box(5.4, 0.15, 4, M.white(), 0, 1.8, 0));
  for (let x = -2.4; x <= 2.4; x += 1.2) add(g, cyl(0.04, 0.04, 1.8, M.white(), 5, x, 0, 1.9));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(tree(Math.cos(a) * 3.4, Math.sin(a) * 3.3, 1.4)); }
};

// 鐵花村：音樂聚落與熱氣球燈籠
B.tiehua = (p, g, T) => {
  add(g, lawn(8, 8));
  g.add(rails(8, 3.2, 0.03, 0.4));
  add(g, box(3, 0.4, 2, mat('#8b5e3c'), -1, 0, -0.6), box(3.2, 0.12, 2.4, mat('#6b4a30'), -1, 2, -0.6));
  for (const [x, z] of [[-2.4, -1.6], [0.4, -1.6], [-2.4, 0.4], [0.4, 0.4]]) add(g, cyl(0.06, 0.06, 2, mat('#6b4a30'), 5, x, 0, z));
  add(g, box(1.8, 1.2, 1.4, mat('#e0cfae'), 2.4, 0, -2.2), box(2, 0.1, 1.6, mat('#a5492f'), 2.4, 1.2, -2.2));
  const lanterns = [];
  const cols = ['#f6c344', '#ef7d57', '#e94f64', '#7fc8a9', '#f9e79f'];
  for (let i = 0; i < 8; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mat(cols[i % 5], { emissive: cols[i % 5], emissiveIntensity: 0.5 }));
    l.scale.y = 1.25; l.position.set(-3 + (i % 4) * 2, 2.6 + (i > 3 ? 0.6 : 0), i > 3 ? 1.6 : 0.6); g.add(l); lanterns.push(l);
  }
  T.push(t => lanterns.forEach((l, i) => { l.position.y = 2.6 + (i > 3 ? 0.6 : 0) + Math.sin(t * 1.3 + i) * 0.1; }));
  g.add(tree(3.4, 1.4, 1.2), tree(3.2, 2.8));
};

// 蘭陽博物館：單面山
B.lanyang = (p, g) => {
  add(g, water(8.2, 3.6, 0, 2.2), lawn(8, 4.4, 0, -1.8));
  // 一邊緩坡（約 20 度）、一邊陡坡（約 70 度）的三角柱
  const prism = extrude([[-3.2, 0], [2.4, 0], [1.6, 2.6], [1.3, 2.7]], 3.4, facadeMat('#5d6266', '#3f4448', 8, 6, 0.04));
  prism.position.set(0, 0, -2.6); g.add(prism);
  add(g, box(0.06, 2.2, 3.2, M.darkGlass(), 2.1, 0, 0.3));
  // 前面的岩石
  [[2.8, 1.6], [3.2, 2.6], [-2, 2.2]].forEach(([x, z], i) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + i * 0.1, 0), mat('#6c6f6a')); r.position.set(x, 0.1, z); g.add(r); });
};

// 基隆塔＋空橋
B.kltower = (p, g) => {
  add(g, water(8.2, 2.4, 0, 2.8), plaza(8, 5.6, 0, -1.2));
  const hill = new THREE.Mesh(new THREE.ConeGeometry(2.8, 4.2, 8), mat('#5f9a4c')); hill.position.set(-2.4, 2.1, -2.2); hill.castShadow = true; g.add(hill);
  add(g, box(1, 5, 1, mat('#e7ecef'), 1.8, 0, -1.2), box(1.6, 0.9, 1.6, M.darkGlass(), 1.8, 5, -1.2), box(1.8, 0.12, 1.8, M.white(), 1.8, 5.9, -1.2));
  for (let y = 0.6; y < 5; y += 0.6) add(g, box(1.04, 0.04, 1.04, mat('#c1cbd1'), 1.8, y, -1.2));
  // 往中正公園的空橋
  const bridge = box(3.2, 0.2, 0.6, M.white(), 0, 3.6, -1.6); bridge.rotation.y = -0.15; g.add(bridge);
  add(g, box(1.6, 1, 0.4, mat('#f6c344'), -1.6, 3.9, -3.4)); // 公園裡的大佛位置示意
};

// 金門大橋
B.kinmenbridge = (p, g, T) => {
  add(g, water(8.2, 8.2, 0, 0), lawn(1.4, 8, -3.4, 0), lawn(1.4, 8, 3.4, 0));
  const deckY = 1;
  add(g, box(8, 0.25, 1, M.white(), 0, deckY, 0));
  for (let x = -2.4; x <= 2.4; x += 1.2) add(g, box(0.3, deckY, 0.6, M.concrete(), x, 0, 0));
  // 低矮的脊背橋塔
  const pr = [];
  [-1.8, 0, 1.8].forEach(px => {
    add(g, box(0.22, 1.4, 0.22, M.white(), px, deckY + 0.25, -0.35), box(0.22, 1.4, 0.22, M.white(), px, deckY + 0.25, 0.35));
    for (let k = 1; k <= 4; k++) [-1, 1].forEach(s => pr.push([[px, deckY + 1.5 - k * 0.12, 0.35], [px + s * k * 0.2, deckY + 0.25, 0.35]], [[px, deckY + 1.5 - k * 0.12, -0.35], [px + s * k * 0.2, deckY + 0.25, -0.35]]));
  });
  g.add(lines(pr, '#e0e0e0'));
  const c = car('#f2c14e'); c.position.y = deckY + 0.25; g.add(c);
  T.push(t => { c.position.x = ((t * 1.3) % 8) - 4; });
  // 閩南紅磚屋
  [[-3.4, -2.6], [3.4, 2.6]].forEach(([x, z]) => { add(g, box(1, 0.6, 0.8, M.brick(), x, 0, z)); const r = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.4, 4), mat('#9c3b2a')); r.rotation.y = Math.PI / 4; r.scale.z = 0.8; r.position.set(x, 0.8, z); g.add(r); });
};

// ───────── 施工中：鷹架＋塔吊 ─────────
function construction(g, T, height) {
  const scaffold = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4, height, 5.6, 4, 3, 3)), new THREE.LineBasicMaterial({ color: '#e0a030' }));
  scaffold.position.y = height / 2; g.add(scaffold);
  const net = box(6.4, height, 5.6, mat('#7fae5a', { transparent: true, opacity: 0.18, depthWrite: false }), 0, 0, 0); net.castShadow = false; g.add(net);
  const crane = new THREE.Group();
  for (let y = 0; y < height + 3; y += 0.5) crane.add(box(0.3, 0.48, 0.3, mat('#f2b134'), 0, y, 0));
  const jib = new THREE.Group();
  add(jib, box(5.4, 0.2, 0.2, mat('#f2b134'), 1.6, 0, 0), box(0.8, 0.5, 0.5, M.dark(), -1.2, -0.15, 0));
  const hook = box(0.03, 1.4, 0.03, M.dark(), 3.4, -1.4, 0); jib.add(hook);
  jib.position.y = height + 3; crane.add(jib);
  crane.position.set(-3.3, 0, -3.1); g.add(crane);
  T.push(t => { jib.rotation.y = Math.sin(t * 0.3) * 1.3; });
}

export function buildModel(project, catColor) {
  const root = new THREE.Group();
  const pad = box(8.4, 0.25, 8.4, mat('#d6d0c2'), 0, -0.25, 0);
  root.add(pad, box(8.5, 0.06, 8.5, mat(catColor), 0, -0.2, 0));
  const body = new THREE.Group(); root.add(body);
  const ticks = [];
  (B[project.type] || B.ptlib)(project, body, ticks);
  const bbox = new THREE.Box3().setFromObject(body);
  const h = Math.max(1.5, bbox.max.y);
  const site = new THREE.Group(); root.add(site);
  construction(site, ticks, Math.min(h, 4.5));
  root.userData = { project, body, site, ticks, height: h };
  return root;
}

export const MODEL_TYPES = Object.keys(B);
