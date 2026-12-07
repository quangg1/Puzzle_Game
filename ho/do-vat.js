// Mọi đồ vật dựng bằng code: khối ít mặt, đổ bóng phẳng, một bảng màu chung.
// Mỗi vật gộp thành MỘT hình (màu nằm trên đỉnh) để một vật = một lần vẽ.
// Hình theo (loai, kieu) dựng một lần rồi dùng chung cho mọi vật cùng loại.
import * as THREE from 'three';

const TUONG = ['#f6e7c8', '#f7c9a8', '#d3e8d0', '#f4d47a', '#e9d3f0'];
const MAI = ['#d9614c', '#7a5c99', '#3f8090', '#c27b45', '#b84a62'];
const SON_XE = ['#e85d5d', '#4fa3e3', '#f6c445', '#6cc27a', '#f08bb4', '#f1efe9'];
const LA = ['#6cbf5a', '#4fa35a', '#8ccf5e', '#3e8f62'];
const AO = ['#e85d5d', '#4fa3e3', '#f6c445', '#7a5c99', '#f08bb4', '#5fd38d'];
const DA = ['#f2c9a0', '#d9a37a', '#a8724f', '#f7dcc0'];
const TOC = ['#3a2a1e', '#1f1f24', '#8a5a3b', '#d9b26a'];
const KINH = '#bfe3f2';
const pick = (ds, k) => ds[((k % ds.length) + ds.length) % ds.length];

const mau = new THREE.Color();
function to(g, m) {
  g = g.index ? g.toNonIndexed() : g;
  if (g.attributes.uv) g.deleteAttribute('uv');
  mau.set(m);
  const n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c[i * 3] = mau.r; c[i * 3 + 1] = mau.g; c[i * 3 + 2] = mau.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
// đặt hình: y là ĐÁY của hình
function dat(g, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {}) {
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}
const hop = (w, h, d, m, o = {}) => dat(to(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), m), o);
const tru = (rt, rb, h, m, o = {}, seg = 8) => dat(to(new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0), m), o);
const chop = (r, h, m, o = {}, seg = 8) => dat(to(new THREE.ConeGeometry(r, h, seg).translate(0, h / 2, 0), m), o);
const cau = (r, m, o = {}, chiTiet = 0) => dat(to(new THREE.IcosahedronGeometry(r, chiTiet), m), o);

// mái nhà hình lăng trụ tam giác, sống mái chạy theo trục x
function maiNha(w, h, d, m, o = {}) {
  const a = w / 2, b = d / 2;
  const p = [
    [-a, 0, -b], [a, 0, -b], [a, h, 0], [-a, 0, -b], [a, h, 0], [-a, h, 0],     // mặt sau
    [-a, 0, b], [-a, h, 0], [a, h, 0], [-a, 0, b], [a, h, 0], [a, 0, b],        // mặt trước
    [-a, 0, -b], [-a, h, 0], [-a, 0, b], [a, 0, -b], [a, 0, b], [a, h, 0],      // hai đầu hồi
    [-a, 0, -b], [-a, 0, b], [a, 0, b], [-a, 0, -b], [a, 0, b], [a, 0, -b],     // đáy
  ].flat();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return dat(to(g, m), o);
}

function gop(ds) {
  let n = 0;
  for (const g of ds) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
  let k = 0;
  for (const g of ds) {
    P.set(g.attributes.position.array, k * 3);
    N.set(g.attributes.normal.array, k * 3);
    C.set(g.attributes.color.array, k * 3);
    k += g.attributes.position.count;
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.computeBoundingSphere();
  return g;
}

const banhXe = (x, z) => tru(.36, .36, .32, '#2b2b2f', { x: x - .16 * Math.sign(x) * 0, y: .36, z, rz: Math.PI / 2 }, 10);

const DUNG = {
  non: () => [hop(.6, .06, .6, '#ff7a2f'), chop(.27, .65, '#ff7a2f', { y: .05 }), tru(.15, .19, .12, '#ffffff', { y: .3 })],
  voi: () => [tru(.17, .21, .5, '#e04848'), cau(.18, '#e04848', { y: .55 }), hop(.5, .12, .12, '#c23a3a', { y: .3 })],
  thungRac: (k) => [tru(.32, .27, .8, pick(['#4f8a5b', '#5b7fa8', '#8a8f99'], k), {}, 10), tru(.36, .36, .08, '#3c4b46', { y: .8 }, 10)],
  nguoi: (k) => {
    const ao = pick(AO, k), da = pick(DA, k * 3 + 1);
    return [
      hop(.18, .62, .22, '#3b4a6b', { x: -.11 }), hop(.18, .62, .22, '#3b4a6b', { x: .11 }),
      hop(.5, .62, .3, ao, { y: .6 }),
      hop(.13, .55, .15, ao, { x: -.32, y: .65 }), hop(.13, .55, .15, ao, { x: .32, y: .65 }),
      cau(.22, da, { y: 1.45 }, 1), hop(.4, .14, .4, pick(TOC, k * 7 + 2), { y: 1.55 }),
    ];
  },
  cayNho: (k) => [cau(.55, pick(LA, k), { y: .5 }), cau(.38, pick(LA, k + 1), { x: .3, y: .62, z: .12 })],
  den: () => [hop(.36, .15, .36, '#3b3f4a'), tru(.06, .09, 3.8, '#3b3f4a'),
    hop(.6, .1, .2, '#3b3f4a', { x: .22, y: 3.72 }), hop(.32, .14, .26, '#ffe9a8', { x: .42, y: 3.6 })],
  rao: () => [
    hop(.12, 1, .12, '#f3efe6', { x: -.9 }), hop(.12, 1, .12, '#f3efe6'), hop(.12, 1, .12, '#f3efe6', { x: .9 }),
    hop(1.95, .1, .06, '#f3efe6', { y: .38 }), hop(1.95, .1, .06, '#f3efe6', { y: .74 }),
  ],
  ghe: (k) => {
    const go = pick(['#b97a4a', '#8a5a3b', '#6cc27a'], k);
    return [hop(1.6, .1, .5, go, { y: .42 }), hop(1.6, .42, .08, go, { y: .52, z: -.22 }),
      hop(.08, .42, .44, '#444a55', { x: -.65 }), hop(.08, .42, .44, '#444a55', { x: .65 })];
  },
  cay: (k) => {
    if (k % 3 === 2) return [tru(.14, .2, 1, '#8a5a3b'),            // cây thông
      chop(1.15, 1.7, '#3e8f62', { y: .8 }), chop(.9, 1.4, '#4fa35a', { y: 1.65 }), chop(.62, 1.2, '#6cbf5a', { y: 2.4 })];
    return [tru(.16, .24, 1.6, '#8a5a3b'), cau(1.05, pick(LA, k), { y: 2.3 }, 1),
      cau(.7, pick(LA, k + 1), { x: .55, y: 2.85, z: .2 }), cau(.6, pick(LA, k + 2), { x: -.5, y: 2.75, z: -.3 })];
  },
  xe: (k) => {
    const son = pick(SON_XE, k);
    return [
      hop(1.7, .72, 3.5, son, { y: .3 }),
      hop(1.56, .62, 1.9, KINH, { y: 1.02, z: -.2 }), hop(1.62, .08, 1.95, son, { y: 1.64, z: -.2 }),
      hop(1.2, .16, .06, '#fff6c9', { y: .68, z: 1.76 }), hop(1.2, .14, .06, '#ff6b6b', { y: .7, z: -1.76 }),
      banhXe(-.78, 1.1), banhXe(.78, 1.1), banhXe(-.78, -1.1), banhXe(.78, -1.1),
    ];
  },
  xeTai: (k) => {
    const son = pick(SON_XE, k + 2);
    return [
      hop(2, 1.5, 1.7, son, { y: .3, z: 1.85 }), hop(1.86, .55, .06, KINH, { y: 1.15, z: 2.72 }),
      hop(2.15, 2.3, 3.7, pick(['#f1efe9', '#e8d6a8', '#cfd8e0'], k), { y: .45, z: -.8 }),
      banhXe(-.9, 1.9), banhXe(.9, 1.9), banhXe(-.9, -1.6), banhXe(.9, -1.6), banhXe(-.9, -.4), banhXe(.9, -.4),
    ];
  },
  nha: (k) => {
    const tuong = pick(TUONG, k), mai = pick(MAI, k * 2 + 1);
    return [
      hop(4.6, 3, 4.6, tuong), maiNha(5.3, 2.1, 5.3, mai, { y: 3 }),
      hop(.95, 1.7, .08, '#7a4a2e', { z: 2.31 }),
      hop(.85, .85, .06, KINH, { x: -1.4, y: 1.4, z: 2.31 }), hop(.85, .85, .06, KINH, { x: 1.4, y: 1.4, z: 2.31 }),
      hop(.06, .85, .85, KINH, { x: 2.31, y: 1.4 }), hop(.06, .85, .85, KINH, { x: -2.31, y: 1.4 }),
      hop(.55, 1.4, .55, '#9b5b45', { x: 1.3, y: 3.5, z: -1.1 }),
    ];
  },
  cuaHang: (k) => {
    const tuong = pick(TUONG, k + 3), sac = pick(['#e85d5d', '#4fa3e3', '#5fd38d', '#f6c445'], k);
    const ds = [hop(7, 4, 6, tuong), hop(7.3, .35, 6.3, '#e8e2d6', { y: 4 }),
      hop(5.4, 1.9, .06, KINH, { y: .3, z: 3.02 }), hop(3.2, .8, .16, '#ffd166', { y: 3.05, z: 3.06 })];
    for (let i = 0; i < 6; i++) ds.push(hop(1.07, .14, 1.3, i % 2 ? '#ffffff' : sac, { x: -2.7 + i * 1.07, y: 2.55, z: 3.6 }));
    return ds;
  },
  toa: (k) => {
    const than = pick(['#c9d6df', '#e7d7c1', '#b8c7b0', '#d9c2cf'], k);
    const ds = [hop(8, 14, 8, than), hop(6, 1.3, 6, '#9aaab8', { y: 14 }), tru(.08, .08, 2.6, '#666b75', { x: 1.6, y: 15.3 })];
    for (let i = 0; i < 6; i++) ds.push(hop(8.08, .95, 8.08, '#5c7a99', { y: 1.8 + i * 2.05 }));
    ds.push(hop(2, 2.2, .1, '#7a4a2e', { z: 4.02 }));
    return ds;
  },
  thapNuoc: () => {
    const ds = [];
    for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) ds.push(hop(.26, 4.6, .26, '#8a6d55', { x, z }));
    ds.push(hop(3, .12, .12, '#8a6d55', { y: 2.2, z: 1.4 }), hop(3, .12, .12, '#8a6d55', { y: 2.2, z: -1.4 }));
    ds.push(tru(2, 2, 2.3, '#c7b299', { y: 4.5 }, 12), chop(2.15, 1.1, '#8a5a3b', { y: 6.8 }, 12));
    return ds;
  },
};

const kho = new Map();
export function hinhVat(loai, kieu) {
  const k = `${loai}:${kieu}`;
  if (!kho.has(k)) kho.set(k, gop(DUNG[loai](kieu)));
  return kho.get(k);
}

// cây trang trí ngoài rìa bản đồ (không ăn được) — cho bản đồ có khung, không lơ lửng
export function hinhCayRia(k) { return gop(DUNG.cay(k)); }
