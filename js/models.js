// 低多邊形的建設模型產生器。每個模型的占地大約是 6×6，從 y=0 往上蓋。
import * as THREE from 'three';

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color, flatShading: true, roughness: 0.75, metalness: 0.05, ...opts,
    }));
  }
  return matCache.get(key);
}
const glass = () => mat('#9fd3e8', { roughness: 0.15, metalness: 0.4, emissive: '#000000' });
const white = () => mat('#f4f1ea');
const concrete = () => mat('#c9c5bb');
const dark = () => mat('#3d4248');

function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function cyl(rt, rb, h, m, seg = 12, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function add(g, ...objs) { objs.forEach(o => g.add(o)); return g; }

// 一列車廂
function train(color, cars = 3, len = 1.6) {
  const g = new THREE.Group();
  for (let i = 0; i < cars; i++) {
    const c = box(len, 0.55, 0.6, mat(color), (i - (cars - 1) / 2) * (len + 0.08), 0, 0);
    const w = box(len * 0.9, 0.16, 0.62, dark(), (i - (cars - 1) / 2) * (len + 0.08), 0.3, 0);
    g.add(c, w);
  }
  return g;
}
function tree(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.06 * s, 0.08 * s, 0.4 * s, mat('#7a5534'), 5));
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 * s, 0), mat('#4f9a45'));
  top.position.y = 0.6 * s; top.castShadow = true;
  g.add(top); g.position.set(x, 0, z);
  return g;
}

// ── 每種類型的模型 ──
const BUILDERS = {
  metro(p, g, ticks) {
    const lc = p.line || '#888';
    if (p.underground) {
      // 地下捷運：出入口 + 通風塔 + 一段沉在地下的軌道
      add(g, box(5.6, 0.05, 1.2, mat('#555'), 0, 0, 1.6));
      add(g, box(1.4, 0.9, 1, glass(), -1.6, 0, -1), box(1.6, 0.15, 1.2, mat(lc), -1.6, 0.9, -1));
      add(g, box(0.7, 1.4, 0.7, concrete(), 1.8, 0, -1.2));
      const t = train(lc, 3, 1.4); t.position.set(0, -0.1, 1.6); t.scale.y = 0.6; g.add(t);
      ticks.push(time => { t.position.x = Math.sin(time * 0.6 + p.lat) * 1.4; });
      return;
    }
    // 高架捷運
    for (let x = -2.4; x <= 2.4; x += 1.6) g.add(cyl(0.18, 0.22, 1.8, concrete(), 6, x, 0, 0.8));
    add(g, box(6, 0.3, 1.1, concrete(), 0, 1.8, 0.8));
    add(g, box(6, 0.08, 0.15, mat(lc), 0, 2.1, 0.3), box(6, 0.08, 0.15, mat(lc), 0, 2.1, 1.3));
    // 車站
    add(g, box(2.6, 1.5, 1.6, glass(), 0, 0, -1.6), box(3, 0.25, 2, mat(lc), 0, 1.5, -1.6));
    const t = train(lc, 3, 1.3); t.position.set(0, 2.1, 0.8); g.add(t);
    ticks.push(time => { t.position.x = ((time * 1.2 + p.lon * 7) % 9) - 4.5; t.visible = Math.abs(t.position.x) < 3.2; });
  },

  lrt(p, g, ticks) {
    const lc = p.line || '#7cc142';
    add(g, box(6, 0.04, 1.6, mat('#6fae55'), 0, 0, 0.6));
    add(g, box(6, 0.06, 0.08, dark(), 0, 0.04, 0.35), box(6, 0.06, 0.08, dark(), 0, 0.04, 0.85));
    for (let x = -2.5; x <= 2.5; x += 1.25) add(g, cyl(0.04, 0.04, 1.4, dark(), 5, x, 0, 1.45));
    // 月台
    add(g, box(2.4, 0.2, 0.7, concrete(), 0, 0, -0.7), box(2.4, 0.08, 0.9, mat(lc), 0, 1.2, -0.7));
    add(g, cyl(0.05, 0.05, 1.2, dark(), 5, -1, 0, -0.7), cyl(0.05, 0.05, 1.2, dark(), 5, 1, 0, -0.7));
    const t = train(lc, 2, 1.4); t.position.set(0, 0.08, 0.6); g.add(t);
    // 路邊小屋
    add(g, box(1.2, 1, 1, mat('#e8d8b8'), -2.2, 0, -2), box(1, 1.6, 1, mat('#d9c7a3'), 2.2, 0, -2));
    ticks.push(time => { t.position.x = Math.sin(time * 0.5 + p.lat * 3) * 2; });
  },

  railline(p, g, ticks) {
    // 電氣化鐵路 + 海岸山丘
    const hill = new THREE.Mesh(new THREE.ConeGeometry(2, 2.2, 7), mat('#5c8f4a'));
    hill.position.set(-1.5, 1.1, -1.7); hill.castShadow = true; g.add(hill);
    add(g, box(6, 0.1, 1.2, mat('#8a8070'), 0, 0, 1));
    for (let x = -2.8; x <= 2.8; x += 0.4) add(g, box(0.1, 0.05, 1, mat('#5b4636'), x, 0.1, 1));
    for (let x = -2.4; x <= 2.4; x += 1.6) {
      add(g, cyl(0.05, 0.05, 1.6, dark(), 5, x, 0, 0.3), box(0.06, 0.06, 1, dark(), x, 1.55, 0.8));
    }
    add(g, box(6, 0.02, 0.02, dark(), 0, 1.45, 1));
    const t = train(p.line || '#f6a01a', 4, 1.1); t.position.set(0, 0.15, 1); g.add(t);
    ticks.push(time => { t.position.x = ((time * 1.5) % 10) - 5; t.visible = Math.abs(t.position.x) < 3; });
  },

  station(p, g, ticks) {
    if (p.underground) {
      // 地下化：地面變成綠園道 + 車站入口
      add(g, box(6, 0.05, 2, mat('#7fbf5f'), 0, 0, 1.4));
      for (let x = -2.5; x <= 2.5; x += 1) g.add(tree(x, 1.4, 0.9));
      add(g, box(3.6, 1.2, 2, glass(), 0, 0, -1.3));
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4, 12, 1, false, 0, Math.PI), white());
      roof.rotation.set(0, 0, Math.PI / 2); roof.position.set(0, 1.2, -1.3); roof.castShadow = true; g.add(roof);
      return;
    }
    // 高架車站：長條車站 + 拱形屋頂
    const lc = p.hsr ? '#f27022' : '#1f4f99';
    for (let x = -2.4; x <= 2.4; x += 1.2) add(g, cyl(0.2, 0.2, 1.2, concrete(), 6, x, 0, 1.4));
    add(g, box(6, 0.3, 1.2, concrete(), 0, 1.2, 1.4));
    add(g, box(4.2, 1.4, 2, glass(), 0, 0, -1));
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 4.8, 14, 1, true, 0, Math.PI),
      mat('#f4f1ea', { side: THREE.DoubleSide }));
    roof.rotation.set(0, 0, Math.PI / 2); roof.position.set(0, 1.4, -1); roof.castShadow = true; g.add(roof);
    const t = train(lc, 3, 1.4); t.position.set(0, 1.5, 1.4); g.add(t);
    ticks.push(time => { t.position.x = Math.sin(time * 0.4 + p.lon) * 1.6; });
  },

  tunnel(p, g, ticks) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(3, 3.5, 7), mat('#56874a'));
    m.position.set(0, 1.75, -0.8); m.castShadow = true; g.add(m);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.75, 12, 0, Math.PI), dark());
    arch.position.set(0, 0.05, 1.05); g.add(arch);
    add(g, box(0.2, 0.9, 0.3, concrete(), -0.85, 0, 1.0), box(0.2, 0.9, 0.3, concrete(), 0.85, 0, 1.0), box(1.9, 0.2, 0.3, concrete(), 0, 0.8, 1.0));
    add(g, box(1.6, 0.08, 3, mat('#4a4a4a'), 0, 0, 2.2));
    // 海邊（蘇花公路沿海）
    add(g, box(6, 0.03, 1.2, mat('#3c8dbc'), 0, -0.02, 2.4));
    const car = box(0.4, 0.3, 0.6, mat('#d9413a')); g.add(car);
    ticks.push(time => { const k = (time * 0.8) % 1; car.position.set(-0.3, 0.08, 1.4 + k * 1.6); });
    for (let i = 0; i < 4; i++) g.add(tree(-2.6 + i * 1.6, -2.6 + (i % 2) * 0.3, 0.8));
  },

  highway(p, g, ticks) {
    // 平面道路 + 上方高架
    add(g, box(6, 0.05, 1.2, mat('#555'), 0, 0, 1.6));
    for (let x = -2.4; x <= 2.4; x += 1.6) add(g, box(0.4, 1.8, 0.4, concrete(), x, 0, 1.6));
    add(g, box(6, 0.25, 1.6, concrete(), 0, 1.8, 1.6));
    add(g, box(6, 0.02, 0.06, white(), 0, 2.06, 1.6));
    const cars = [];
    ['#d9413a', '#f2c14e', '#2e86ab', '#eeeeee'].forEach((c, i) => {
      const car = box(0.55, 0.3, 0.35, mat(c)); car.position.y = i < 2 ? 2.05 : 0.05;
      car.position.z = 1.6 + (i % 2 ? 0.35 : -0.35); g.add(car); cars.push(car);
    });
    ticks.push(time => cars.forEach((c, i) => {
      const dir = i % 2 ? 1 : -1; c.position.x = (((time * (1.5 + i * 0.3) * dir + i * 2) % 6) + 6) % 6 - 3;
    }));
    add(g, box(1.4, 1.2, 1.2, mat('#e0d3b8'), -1.6, 0, -1.6), box(1.2, 2, 1.2, mat('#cdb994'), 1.4, 0, -1.4));
  },

  bridge(p, g, ticks) {
    add(g, box(6.4, 0.03, 6, mat('#3c8dbc'), 0, -0.02, 0));
    const n = p.pylon || 1;
    const deckY = 1;
    add(g, box(6.4, 0.2, 0.9, white(), 0, deckY, 0));
    for (let x = -2.8; x <= 2.8; x += 1.4) add(g, cyl(0.12, 0.12, deckY, concrete(), 6, x, 0, 0));
    const lineMat = new THREE.LineBasicMaterial({ color: '#ffffff' });
    const pylonXs = n === 1 ? [-0.6] : Array.from({ length: n }, (_, i) => -2.4 + i * (4.8 / (n - 1)));
    const ph = n === 1 ? 5.5 : 2.6;
    pylonXs.forEach(px => {
      add(g, box(0.35, ph, 0.35, white(), px, 0, 0));
      const pts = [];
      const span = n === 1 ? 2.8 : 0.9;
      for (let k = 1; k <= 6; k++) {
        const top = new THREE.Vector3(px, ph - 0.2 - k * 0.12, 0);
        pts.push(top, new THREE.Vector3(px - span * k / 6, deckY + 0.2, 0));
        pts.push(top, new THREE.Vector3(px + span * k / 6, deckY + 0.2, 0));
      }
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    });
    const car = box(0.4, 0.25, 0.3, mat('#f2c14e')); car.position.y = deckY + 0.2; g.add(car);
    ticks.push(time => { car.position.x = ((time * 1.4) % 6) - 3; });
  },

  airport(p, g, ticks) {
    add(g, box(6, 0.04, 2, mat('#666'), 0, 0, 1.8));
    add(g, box(5, 1.2, 2.2, glass(), 0, 0, -1.2));
    const rg = new THREE.PlaneGeometry(5.8, 2.8, 24, 6);
    const rp = rg.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i); rp.setZ(i, 1.2 + 0.6 * Math.cos(x / 5.8 * Math.PI)); }
    rg.computeVertexNormals();
    const roof = new THREE.Mesh(rg, mat('#f4f1ea', { side: THREE.DoubleSide }));
    roof.rotation.x = -Math.PI / 2; roof.position.z = -1.2; roof.castShadow = true; g.add(roof);
    // 飛機
    const plane = new THREE.Group();
    plane.add(cyl(0.22, 0.22, 2.2, white(), 10).rotateZ(Math.PI / 2));
    plane.children[0].position.set(0, 0.22, 0);
    plane.add(box(0.6, 0.06, 2.4, white(), 0, 0.2, 0), box(0.3, 0.5, 0.06, mat('#8246af'), -1, 0.3, 0));
    plane.position.set(0, 0.04, 1.8); g.add(plane);
    ticks.push(time => {
      const k = (time * 0.15) % 1;
      plane.position.x = -3 + k * 7; plane.position.y = 0.04 + Math.max(0, (k - 0.55)) * 8;
      plane.visible = plane.position.x < 3.2;
    });
  },

  port(p, g, ticks) {
    add(g, box(6.4, 0.03, 2.4, mat('#3c8dbc'), 0, -0.02, 2));
    add(g, box(6, 0.2, 3.6, concrete(), 0, 0, -1));
    const colors = ['#d9413a', '#2e86ab', '#f2c14e', '#4f9a45', '#e07a5f'];
    for (let i = 0; i < 14; i++) {
      add(g, box(0.9, 0.4, 0.4, mat(colors[i % 5]), -2.3 + (i % 5) * 1, 0.2 + Math.floor(i / 10) * 0.4, -2.2 + Math.floor(i / 5) % 2 * 0.5));
    }
    const cranes = [];
    [-1.6, 0.8].forEach(x => {
      const c = new THREE.Group();
      c.add(box(0.15, 2.6, 0.15, mat('#e4572e'), -0.4, 0, 0), box(0.15, 2.6, 0.15, mat('#e4572e'), 0.4, 0, 0));
      c.add(box(1, 0.2, 3, mat('#e4572e'), 0, 2.6, 0.6));
      c.position.set(x, 0.2, 0.2); g.add(c); cranes.push(c);
    });
    // 貨櫃船
    const ship = new THREE.Group();
    ship.add(box(5, 0.5, 1, mat('#2c3e50')), box(0.8, 0.8, 0.8, white(), 2, 0.5, 0));
    for (let i = 0; i < 5; i++) ship.add(box(0.7, 0.35, 0.8, mat(colors[i]), -1.8 + i * 0.75, 0.5, 0));
    ship.position.set(0, 0, 2.2); g.add(ship);
    ticks.push(time => { cranes.forEach((c, i) => { c.position.x = (i ? 0.8 : -1.6) + Math.sin(time * 0.4 + i) * 0.4; }); });
  },

  opera(p, g) {
    // 曲牆：白色量體 + 很多個圓洞
    add(g, box(4.4, 2.8, 3.4, white(), 0, 0, 0));
    const holeM = mat('#2b2f33');
    [[-1.3, 0.8], [0, 1.6], [1.3, 0.9], [-0.6, 2.1], [0.8, 2.3]].forEach(([x, y]) => {
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14), holeM);
      h.position.set(x, y, 1.71); g.add(h);
      const h2 = h.clone(); h2.position.z = -1.71; h2.rotation.y = Math.PI; g.add(h2);
    });
    [[-0.6, 1.2], [0.7, 1.4]].forEach(([z, y]) => {
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), holeM);
      h.position.set(2.21, y, z); h.rotation.y = Math.PI / 2; g.add(h);
    });
    add(g, box(4.6, 0.12, 3.6, mat('#e9e4d8'), 0, 2.8, 0));
    for (let i = 0; i < 3; i++) g.add(tree(-2 + i * 2, 2.5, 0.9));
  },

  wave(p, g) {
    // 衛武營：大片波浪屋頂 + 下方玻璃量體
    add(g, box(4.6, 1.2, 3.6, glass(), 0, 0, 0));
    const geo = new THREE.PlaneGeometry(5.8, 4.6, 24, 18);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, 1.8 + Math.sin(x * 1.3) * 0.5 + Math.cos(y * 1.1 + x * 0.4) * 0.35);
    }
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, mat('#e8e4dc', { side: THREE.DoubleSide }));
    roof.rotation.x = -Math.PI / 2; roof.castShadow = true; g.add(roof);
    for (let i = 0; i < 4; i++) g.add(tree(-2.6 + i * 1.7, 2.7, 1));
  },

  cubeball(p, g) {
    // 北藝中心：方塊 + 插進去的球
    add(g, box(3.4, 2.4, 3.4, mat('#d7d9db', { metalness: 0.3 }), 0.4, 0, 0));
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), mat('#dedede', { metalness: 0.4 }));
    ball.position.set(-1.6, 1.4, 0.4); ball.castShadow = true; g.add(ball);
    add(g, box(1.4, 1.4, 1.2, mat('#d7d9db', { metalness: 0.3 }), 1, 1.2, 1.9));
    add(g, box(2.4, 0.6, 0.6, glass(), 0.4, 0.2, 1.75));
  },

  hall(p, g) {
    // 北流：主場館 + 斜屋頂
    add(g, box(3.6, 2.2, 3, mat('#e6e1d6'), -0.6, 0, -0.4));
    const r = box(4, 0.25, 3.4, mat('#c64b3a'), -0.6, 2.2, -0.4); r.rotation.z = 0.12; g.add(r);
    add(g, box(1.6, 1.4, 1.4, glass(), 1.8, 0, 1.4), box(1.8, 0.15, 1.6, white(), 1.8, 1.4, 1.4));
    for (let i = 0; i < 3; i++) g.add(tree(-2.4 + i * 1.3, 2.4, 0.8));
  },

  hexes(p, g) {
    // 高流：六角形群組 + 兩座塔
    const hm = mat('#f2f2ee');
    [[-1.8, 1.6, 0.9], [-0.7, 2, 1.1], [0.5, 1.7, 1.0], [1.6, 2.2, 0.8], [-1.2, 0.3, 0.8], [0.2, 0.6, 0.9]].forEach(([x, z, h]) => {
      add(g, cyl(0.6, 0.6, h, hm, 6, x, 0, z));
      add(g, cyl(0.45, 0.45, 0.1, glass(), 6, x, h, z));
    });
    add(g, cyl(0.7, 0.9, 3.6, mat('#e6e6e6'), 6, -1.4, 0, -1.6), cyl(0.6, 0.8, 4.6, mat('#d4d4d4'), 6, 1.2, 0, -1.6));
    add(g, box(6.2, 0.03, 0.8, mat('#3c8dbc'), 0, -0.02, 2.9));
  },

  palace(p, g) {
    // 故宮南院：三道彎曲的「墨」線
    const cols = ['#2f2f33', '#8d8f94', '#d8dadf'];
    cols.forEach((c, i) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, 0, -1.6 + i * 1.2), new THREE.Vector3(-0.8, 0, -0.6 + i * 1.1),
        new THREE.Vector3(1, 0, -1.2 + i * 1.3), new THREE.Vector3(2.6, 0, -0.2 + i * 0.9),
      ]);
      const shape = new THREE.Shape();
      shape.moveTo(-0.45, 0); shape.lineTo(0.45, 0); shape.lineTo(0.45, 1.6 - i * 0.3); shape.lineTo(-0.45, 1.6 - i * 0.3);
      const geo = new THREE.ExtrudeGeometry(shape, { steps: 30, extrudePath: curve, bevelEnabled: false });
      const m = new THREE.Mesh(geo, mat(c, { metalness: i === 2 ? 0.4 : 0.1 }));
      m.castShadow = true; g.add(m);
    });
    add(g, box(6.2, 0.03, 1.2, mat('#5aa3c9'), 0, -0.02, 2.6));
  },

  museum(p, g) {
    add(g, box(4.4, 1.2, 3, mat('#a8a39a'), 0, 0, -0.2));
    add(g, box(2.8, 1, 2, mat('#8c867b'), -0.5, 1.2, -0.4));
    add(g, box(1.6, 0.5, 4, glass(), 1.6, 0, 0.2));
    add(g, box(6.2, 0.03, 1.4, mat('#5aa3c9'), 0, -0.02, 2.4));
    for (let i = 0; i < 4; i++) g.add(tree(-2.6 + i * 1.5, -2.6, 0.8));
  },

  pentagon(p, g) {
    // 南美館二館：方盒子堆疊 + 五角形屋頂
    [[0, 0, 0, 3.2, 0.9], [-0.6, 0.9, 0.4, 2.4, 0.9], [0.5, 1.8, -0.3, 1.8, 0.8]].forEach(([x, y, z, s, h]) => {
      add(g, box(s, h, s, white(), x, y, z));
    });
    const pent = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.1, 5), mat('#e6e2d8'));
    pent.position.y = 3; pent.castShadow = true; g.add(pent);
    const poles = [0, 1, 2, 3, 4].map(i => {
      const a = i / 5 * Math.PI * 2;
      return cyl(0.06, 0.06, 3, mat('#bbb'), 5, Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3);
    });
    add(g, ...poles);
  },

  arena(p, g) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      mat('#e5e7ea', { metalness: 0.35, roughness: 0.4 }));
    dome.scale.y = 0.55; dome.castShadow = true; g.add(dome);
    add(g, cyl(2.75, 2.8, 0.5, mat('#b9bcc1'), 24));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 6, 24), mat('#8fb3c9'));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.47; g.add(ring);
  },

  exhibit(p, g) {
    add(g, box(5, 1.4, 2.6, glass(), 0, 0, -0.6));
    const geo = new THREE.PlaneGeometry(5.6, 3.2, 20, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 1.6 + Math.sin(pos.getX(i) * 1.6) * 0.35);
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, mat('#f0f0ec', { side: THREE.DoubleSide }));
    roof.rotation.x = -Math.PI / 2; roof.position.z = -0.6; roof.castShadow = true; g.add(roof);
    add(g, box(6.2, 0.03, 1.6, mat('#3c8dbc'), 0, -0.02, 2.2));
  },

  library(p, g) {
    add(g, box(3.8, 3, 3.2, glass(), 0, 0, 0));
    for (let y = 0.75; y < 3; y += 0.75) add(g, box(4.2, 0.12, 3.6, white(), 0, y, 0));
    add(g, box(4.2, 0.2, 3.6, mat('#6fae55'), 0, 3, 0));
    for (let i = 0; i < 4; i++) { const t = tree(-1.4 + i * 0.95, 0.4 * (i % 2 ? 1 : -1), 0.7); t.position.y = 3.2; g.add(t); }
    g.add(tree(-2.5, 2.4), tree(2.5, 2.4));
  },

  wedge(p, g) {
    // 蘭陽博物館：斜插地面的單面山
    const w = box(3.4, 2.6, 3.4, mat('#5f6468'), 0, -0.6, 0);
    w.rotation.z = 0.55; w.position.set(-0.2, 0.6, 0); g.add(w);
    add(g, box(6.2, 0.03, 2.4, mat('#5aa3c9'), 0, -0.02, 2));
    add(g, box(0.5, 0.3, 0.5, mat('#6d6d6d'), 2.3, 0, 1.6));
  },

  twist(p, g, ticks) {
    // 陶朱隱園：逐層旋轉
    const floors = 14;
    for (let i = 0; i < floors; i++) {
      const f = box(2.2, 0.4, 2.2, mat(i % 2 ? '#e9e9e6' : '#d8dcd5'), 0, i * 0.42, 0);
      f.rotation.y = i * (Math.PI / 2) / floors; g.add(f);
      if (i % 2 === 0) {
        const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), mat('#4f9a45'));
        plant.position.set(Math.cos(i * 0.5) * 1.1, i * 0.42 + 0.4, Math.sin(i * 0.5) * 1.1); g.add(plant);
      }
    }
    for (let i = 0; i < 3; i++) g.add(tree(-2.4 + i * 2.4, 2.4, 0.9));
  },

  skyscraper(p, g) {
    // 南山廣場：「門」形高樓
    add(g, box(1.1, 7, 2.2, mat('#b8c4cc', { metalness: 0.4 }), -0.9, 0, 0), box(1.1, 7.4, 2.2, mat('#aebbc4', { metalness: 0.4 }), 0.9, 0, 0));
    add(g, box(2.9, 1.2, 2.2, mat('#aebbc4', { metalness: 0.4 }), 0, 6.2, 0));
    add(g, box(4.6, 1.2, 3.4, glass(), 0, 0, 0.4));
    for (let y = 1.5; y < 7; y += 0.6) add(g, box(2.95, 0.05, 2.25, mat('#e8ecef'), 0, y, 0));
  },

  cruise(p, g, ticks) {
    // 旅運中心：高塔 + 曲線基座 + 郵輪
    for (let i = 0; i < 10; i++) {
      const f = cyl(1 - i * 0.04, 1 - i * 0.03, 0.5, mat('#f4f4f2'), 10, -1.2, i * 0.5, -1.2);
      f.scale.x = 1.5; f.rotation.y = i * 0.06; g.add(f);
    }
    const base = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 3, 4, 10), white());
    base.rotation.z = Math.PI / 2; base.position.set(0.8, 0.5, 0.4); base.scale.y = 0.6; g.add(base);
    add(g, box(6.4, 0.03, 1.8, mat('#3c8dbc'), 0, -0.02, 2.2));
    const ship = new THREE.Group();
    ship.add(box(4, 0.6, 0.9, white()), box(3, 0.4, 0.8, white(), 0.2, 0.6, 0), box(2, 0.3, 0.7, mat('#9fd3e8'), 0.3, 1, 0));
    ship.add(cyl(0.15, 0.15, 0.4, mat('#d9413a'), 8, 1, 1.3, 0));
    ship.position.set(0, 0, 2.3); g.add(ship);
    ticks.push(time => { ship.position.y = Math.sin(time * 1.2) * 0.04; });
  },

  plaza(p, g, ticks) {
    // 河樂廣場：沉降式水池 + 柱廊
    add(g, box(5.2, 0.04, 4, mat('#4aa3d6', { roughness: 0.2 }), 0, 0.02, 0));
    add(g, box(5.6, 0.12, 0.3, concrete(), 0, 0, 2.15), box(5.6, 0.12, 0.3, concrete(), 0, 0, -2.15));
    for (let x = -2.2; x <= 2.2; x += 1.1) add(g, cyl(0.1, 0.1, 2.2, concrete(), 6, x, 0, -1.6));
    add(g, box(5, 0.25, 1, mat('#b5b0a3'), 0, 2.2, -1.6));
    const fountains = [];
    for (let i = 0; i < 4; i++) {
      const f = cyl(0.05, 0.15, 0.8, mat('#cfeeff', { transparent: true, opacity: 0.7 }), 6, -1.5 + i, 0, 0.6);
      g.add(f); fountains.push(f);
    }
    ticks.push(time => fountains.forEach((f, i) => { f.scale.y = 0.6 + Math.abs(Math.sin(time * 2 + i)) * 0.8; }));
  },

  heel(p, g) {
    // 高跟鞋教堂：藍色玻璃
    const m = mat('#4fa3e0', { transparent: true, opacity: 0.85, roughness: 0.1, metalness: 0.3 });
    const sole = box(3.6, 0.5, 1.4, m, 0.4, 0, 0); g.add(sole);
    const shape = new THREE.Shape();
    shape.moveTo(-1.4, 0); shape.lineTo(2.2, 0); shape.quadraticCurveTo(2.2, 1.4, 0.6, 1.6);
    shape.lineTo(-1.4, 3.4); shape.lineTo(-1.9, 3.4); shape.lineTo(-1.9, 2.4); shape.quadraticCurveTo(-1.6, 1, -1.4, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: false });
    const upper = new THREE.Mesh(geo, m); upper.position.set(0, 0, -0.7); upper.castShadow = true; g.add(upper);
    add(g, box(0.35, 2.4, 0.35, m, -1.7, 0, 0));
    add(g, box(6.2, 0.03, 1.6, mat('#e9eef2'), 0, -0.02, 2.2)); // 鹽田
  },
};

// 施工中：鷹架 + 塔式起重機
function construction(g, ticks, height) {
  const scaffold = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(5, height, 4.4, 4, 3, 3)),
    new THREE.LineBasicMaterial({ color: '#e0a030' }));
  scaffold.position.y = height / 2; g.add(scaffold);
  const crane = new THREE.Group();
  crane.add(box(0.25, height + 2.5, 0.25, mat('#f2b134'), 0, 0, 0));
  const jib = new THREE.Group();
  jib.add(box(4.5, 0.18, 0.18, mat('#f2b134'), 1.2, 0, 0), box(0.6, 0.4, 0.4, dark(), -0.9, -0.1, 0));
  jib.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.2, 0.02), dark()).translateX(2.8).translateY(-0.6));
  jib.position.y = height + 2.5; crane.add(jib);
  crane.position.set(-2.6, 0, -2.4); g.add(crane);
  ticks.push(time => { jib.rotation.y = Math.sin(time * 0.3) * 1.2; });
  return [scaffold, crane];
}

export function buildModel(project, catColor) {
  const root = new THREE.Group();
  const pad = box(6.4, 0.25, 6.4, mat('#dcd6c8'), 0, -0.25, 0);
  pad.receiveShadow = true; root.add(pad);
  const stripe = box(6.45, 0.08, 6.45, mat(catColor), 0, -0.2, 0);
  root.add(stripe);
  const body = new THREE.Group(); root.add(body);
  const ticks = [];
  (BUILDERS[project.type] || BUILDERS.museum)(project, body, ticks);

  const bbox = new THREE.Box3().setFromObject(body);
  const h = Math.max(1.5, bbox.max.y);
  const site = new THREE.Group(); root.add(site);
  construction(site, ticks, Math.min(h, 4));
  root.userData = { project, body, site, ticks, height: h };
  return root;
}

export { tree, box, cyl };
