// Nền chung cho 4 game: đọc màn, dựng canvas, phím, lùi nước, đổi màn,
// VÀ lớp "cảm giác" dùng chung — nội suy chuyển động, hạt bụi, rung, vân nhiễu.
// Mỗi game chỉ phải lo 4 việc: batDau / buoc / ve / MAN.

import * as skin from './skin.js';

export const HUONG = { len: [0, -1], xuong: [0, 1], trai: [-1, 0], phai: [1, 0] };
export const TEN_HUONG = ['len', 'xuong', 'trai', 'phai'];

export const kep = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const muot = (t) => (t < .5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
// vọt quá một chút rồi về — thứ làm chuyển động "có sức nặng" thay vì trôi đều
export const bat = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

export const CHUYEN_MS = 150;

// Khoá trạng thái: dùng chung cho bộ giải (scripts/giai.mjs) và cho trang chơi
// dò "đã bí chưa". Bỏ các trường chỉ phục vụ hoạt ảnh — chúng không đổi luật.
const BO_KHOA = new Set(['luc', 'quay', 'vuaNuot', 'noAt', 'truoc', 'huong', 'doiKhung', 'vuaCat', 'kieu']);
const ssKhoa = (a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
function chuanKhoa(v) {
  if (v instanceof Set) return [...v].map(chuanKhoa).sort(ssKhoa);
  if (v instanceof Map) return [...v.entries()].map(([k, x]) => [k, chuanKhoa(x)]).sort(ssKhoa);
  if (Array.isArray(v)) return v.map(chuanKhoa).sort(ssKhoa);   // 4 game không phụ thuộc thứ tự mảng
  if (v && typeof v === 'object')
    return Object.keys(v).filter((k) => !BO_KHOA.has(k)).sort().map((k) => [k, chuanKhoa(v[k])]);
  return v;
}
export const khoa = (tt) => JSON.stringify(chuanKhoa(tt));

// Từ trạng thái này còn đường thắng không? true / false / null (quá lớn, chưa biết).
// Có trần nút để không treo trang — màn to thì thà im còn hơn báo sai.
export function conDuongThang(game, man, tt, capNut = 20000) {
  const hang = [tt];
  const daXet = new Set([khoa(tt)]);
  for (let i = 0; i < hang.length; i++)
    for (const h of TEN_HUONG) {
      const kq = game.buoc(man, hang[i], h);
      if (!kq || kq.tt === hang[i]) continue;
      if (kq.thang) return true;
      const k = khoa(kq.tt);
      if (daXet.has(k)) continue;
      if (daXet.size >= capNut) return null;
      daXet.add(k);
      hang.push(kq.tt);
    }
  return false;
}

// có cả trong Node (bộ kiểm import luật game), nên phải dò trước khi gọi
const itDong = typeof matchMedia === 'function'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function docMan(dong) {
  const cao = dong.length, rong = Math.max(...dong.map((d) => d.length));
  const tuong = new Set();
  const kyHieu = new Map();            // ký tự -> [[x,y],...]
  for (let y = 0; y < cao; y++)
    for (let x = 0; x < rong; x++) {
      const c = dong[y][x] ?? '#';
      if (c === '#') { tuong.add(`${x},${y}`); continue; }
      if (c === '.') continue;
      if (!kyHieu.has(c)) kyHieu.set(c, []);
      kyHieu.get(c).push([x, y]);
    }
  return { dong, rong, cao, tuong, kyHieu, lay: (c) => kyHieu.get(c) ?? [] };
}

export const laTuong = (man, x, y) =>
  x < 0 || y < 0 || x >= man.rong || y >= man.cao || man.tuong.has(`${x},${y}`);

// ── vẽ dùng chung ───────────────────────────────────────────────────────────
export function khungLuoi(W, H, cot, hang, le = .9) {
  const o = Math.min((W * le) / cot, (H * le) / hang);
  return { o, x0: (W - cot * o) / 2, y0: (H - hang * o) / 2 };
}
export const tamO = (g, x, y) => [g.x0 + x * g.o + g.o / 2, g.y0 + y * g.o + g.o / 2];

export function oTron(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// MỘT hướng sáng cho cả trang. Thiếu nó thì mỗi vật tự sáng một kiểu và
// cả bàn cờ trông như hình dán phẳng.
export const SANG = { x: -.42, y: -.62 };

// Khối có bề dày: mặt bên tối ở dưới, mặt trên sáng, một vệt gờ phía đón sáng.
// Đây là thứ biến "hình vuông" thành "vật thể".
export function khoi(ctx, px, py, w, h, day, tren, canh, r = 4) {
  oTron(ctx, px - SANG.x * day * .5, py + day, w, h, r);
  ctx.fillStyle = canh;
  ctx.fill();
  oTron(ctx, px, py, w, h, r);
  ctx.fillStyle = tren;
  ctx.fill();
  ctx.save();
  oTron(ctx, px, py, w, h, r);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.17)';
  ctx.fillRect(px, py, w, Math.max(1, h * .17));
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  ctx.fillRect(px, py + h * .78, w, h * .22);
  ctx.restore();
}

// Nhân vật: thân + MẮT nhìn theo hướng vừa đi, biết nháy, biết bẹp khi tiếp đất.
// Hai con mắt là khác biệt giữa "một chấm tròn" và "một sinh vật".
export function nhanVat(ctx, x, y, r, { nhin = [0, 1], ep = 0, than = '#f2f7fd', toi = 'rgba(10,12,18,.82)', nay = 0, mam = 0 } = {}) {
  const [nx, ny] = nhin;
  const d = Math.hypot(nx, ny) || 1;
  const lx = (nx / d), ly = (ny / d);

  ctx.save();
  ctx.translate(x, y + r * ep * .55);
  ctx.scale(1 + ep * .3, 1 - ep * .3);

  ctx.fillStyle = than;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  // tô bóng phía khuất sáng cho thân có độ cong
  const t = ctx.createRadialGradient(SANG.x * r * .8, SANG.y * r * .8, r * .12, 0, 0, r * 1.12);
  t.addColorStop(0, 'rgba(255,255,255,.3)');
  t.addColorStop(.62, 'rgba(255,255,255,0)');
  t.addColorStop(1, 'rgba(0,0,0,.26)');
  ctx.fillStyle = t;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();

  // nháy mắt: ~90ms mỗi ~3.4s, lệch pha theo mầm để nhiều nhân vật không nháy cùng lúc
  const chu = 3400 + (mam % 7) * 260;
  const nhay = ((nay + mam * 719) % chu) < 95;
  const cachMat = r * .36, caoMat = r * .1;
  for (const ben of [-1, 1]) {
    const mx = lx * r * .3 - ly * cachMat * ben;
    const my = ly * r * .3 + lx * cachMat * ben - caoMat;
    if (nhay) {
      ctx.strokeStyle = toi;
      ctx.lineWidth = Math.max(1.2, r * .11);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - r * .17, my); ctx.lineTo(mx + r * .17, my);
      ctx.stroke();
    } else {
      ctx.fillStyle = toi;
      ctx.beginPath(); ctx.ellipse(mx, my, r * .17, r * .21, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.arc(mx - r * .055, my - r * .07, r * .055, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

// Kho ảnh sprite. Trả null khi chưa tải xong để game vẽ bản dự phòng bằng code —
// không bao giờ có khoảng trống, và chạy được cả khi thiếu tệp ảnh.
// Chỉ gọi trong ve(); Node (bộ kiểm) không có Image và cũng không bao giờ vẽ.
const khoAnh = new Map();
export function anh(duong) {
  if (!khoAnh.has(duong)) {
    const i = new Image();
    i.src = duong;
    khoAnh.set(duong, i);
  }
  const i = khoAnh.get(duong);
  return i.complete && i.naturalWidth ? i : null;
}

// bóng đổ mềm — thứ duy nhất tạo được cảm giác vật nằm TRÊN mặt sàn
export function bongMem(ctx, x, y, r, dam = .34) {
  const t = ctx.createRadialGradient(x, y, 0, x, y, r);
  t.addColorStop(0, `rgba(0,0,0,${dam})`);
  t.addColorStop(.6, `rgba(0,0,0,${dam * .45})`);
  t.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = t;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * .42, 0, 0, 7);
  ctx.fill();
}

export function toiGoc(ctx, W, H, dam = .5) {
  const t = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .72);
  t.addColorStop(0, 'rgba(0,0,0,0)');
  t.addColorStop(1, `rgba(0,0,0,${dam})`);
  ctx.fillStyle = t;
  ctx.fillRect(0, 0, W, H);
}

// ── vân nhiễu sinh bằng code, không tải tệp ảnh nào ─────────────────────────
const bam = (x, y, s) => {
  let n = (x * 374761393 + y * 668265263 + s * 1442695040) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
export function nhieu(x, y, oLuoi, s = 1) {
  const gx = Math.floor(x / oLuoi), gy = Math.floor(y / oLuoi);
  const fx = x / oLuoi - gx, fy = y / oLuoi - gy;
  const mx = fx * fx * (3 - 2 * fx), my = fy * fy * (3 - 2 * fy);
  const t = (a, b) => a + (b - a) * mx;
  const tren = t(bam(gx, gy, s), bam(gx + 1, gy, s));
  const duoi = t(bam(gx, gy + 1, s), bam(gx + 1, gy + 1, s));
  return tren + (duoi - tren) * my;
}

// Vẽ nền tốn kém thì làm một lần rồi giữ lại, khoá theo kích thước + màn.
export function khoVan() {
  const kho = new Map();
  return (khoa, W, H, veNen) => {
    const k = `${khoa}|${W}x${H}`;
    if (!kho.has(k)) {
      kho.clear();                       // chỉ giữ bản mới nhất, khỏi phình bộ nhớ
      const c = new OffscreenCanvas(Math.max(1, W | 0), Math.max(1, H | 0));
      veNen(c.getContext('2d'), c.width, c.height);
      kho.set(k, c);
    }
    return kho.get(k);
  };
}

// ── hạt bụi ─────────────────────────────────────────────────────────────────
function taoBui() {
  let hat = [];
  return {
    ban(x, y, so, mau, { toc = 60, song = .55, r = 3, rot = 150, toa = 7 } = {}) {
      for (let i = 0; i < so; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = toc * (.4 + Math.random() * .9);
        hat.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - toa,
          t: 0, song: song * (.6 + Math.random() * .8),
          r: r * (.5 + Math.random()), mau, rot,
        });
      }
      if (hat.length > 400) hat = hat.slice(-400);
    },
    chay(ctx, dt) {
      for (const h of hat) {
        h.t += dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.vy += h.rot * dt;
        h.vx *= 1 - 2.2 * dt;
      }
      hat = hat.filter((h) => h.t < h.song);
      for (const h of hat) {
        ctx.globalAlpha = kep(1 - h.t / h.song, 0, 1) ** .7;
        ctx.fillStyle = h.mau;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r * (1 - h.t / h.song * .5), 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    xoa() { hat = []; },
  };
}

// ── lưu tiến độ ─────────────────────────────────────────────────────────────
// MỘT khoá localStorage, có version. Mọi truy cập bọc try/catch: Safari chế độ
// riêng tư, trình duyệt chặn cookie, hay đầy bộ nhớ đều ném lỗi — mất lưu thì
// chấp nhận, vỡ game thì không.
//   bcc.v1 = { v: 1, <khoaGame>: { cur: <màn đang chơi, 0-based>,
//                                   done: { "<số màn 1-based>": { n, par, t } } } }
// Màn k (0-based) chơi được khi k = 0 hoặc đã xong màn k (1-based) ngay trước nó.
const KHOA_LUU = 'bcc.v1';
function docLuu() {
  try {
    const o = JSON.parse(localStorage.getItem(KHOA_LUU));
    if (o && o.v === 1 && typeof o === 'object') return o;
  } catch { /* không có localStorage, hoặc JSON hỏng: coi như chưa lưu gì */ }
  return { v: 1 };
}
function ghiLuu(o) {
  try { localStorage.setItem(KHOA_LUU, JSON.stringify(o)); } catch { /* đầy, hoặc bị chặn */ }
}
function luuGame(o, k) {
  const g = o[k] && typeof o[k] === 'object' ? o[k] : {};
  if (!g.done || typeof g.done !== 'object') g.done = {};
  if (!Number.isInteger(g.cur) || g.cur < 0) g.cur = 0;
  return (o[k] = g);
}

// 3 sao: đúng par hoặc ít hơn · 2 sao: tới 1,5 lần par · còn lại 1 sao
export const saoTheoPar = (n, par) => (n <= par ? 3 : n <= Math.ceil(par * 1.5) ? 2 : 1);

// ── việc nặng chạy ở Worker (worker-giai.js) ────────────────────────────────
// Một Worker dùng chung. Không tạo được (file://, trình duyệt cũ) thì mọi câu hỏi
// trả null và game vẫn chơi bình thường, chỉ mất gợi ý / báo bí / par.
let wk = null, wkHong = false, wkId = 0;
const wkCho = new Map();
function hoi(msg) {
  if (!wk && !wkHong) {
    try {
      wk = new Worker(new URL('./worker-giai.js', import.meta.url), { type: 'module' });
      wk.onmessage = ({ data }) => { wkCho.get(data.id)?.(data.loi ? null : data); wkCho.delete(data.id); };
      wk.onerror = () => {
        wkHong = true; wk = null;
        for (const ok of wkCho.values()) ok(null);
        wkCho.clear();
      };
    } catch { wkHong = true; }
  }
  if (!wk) return Promise.resolve(null);
  return new Promise((ok) => { const id = ++wkId; wkCho.set(id, ok); wk.postMessage({ ...msg, id }); });
}

const NGUOC = { len: 'xuong', xuong: 'len', trai: 'phai', phai: 'trai' };
const MUI = { len: '↑', xuong: '↓', trai: '←', phai: '→' };
const CHU_HUONG = { len: 'lên', xuong: 'xuống', trai: 'sang trái', phai: 'sang phải' };

// ── vòng chạy ───────────────────────────────────────────────────────────────
// game = { ten, goi, mau, MAN, batDau(man), buoc(man,tt,huong)->{tt,thang,bao?,loai?},
//          ve(ctx, man, tt, g, phu), tyLe?, tin?(man, tt) }
// buoc() KHÔNG trả null: nước bị chặn trả { tt (nguyên), bao } để trang báo lý do.
// phu = { W, H, nay, truoc, p, bui, rung(manh), van(khoa, veNen) }
export function chay(hop, game) {
  const khung = hop.querySelector('canvas');
  const ctx = khung.getContext('2d');
  const elTen = hop.querySelector('[data-ten]');
  const elSo = hop.querySelector('[data-so]');
  const elBao = hop.querySelector('[data-bao]');
  const khoaGame = hop.dataset.san;

  // dòng thông tin (vd. đếm tia) và bảng kết quả khi thắng, dựng bằng code
  const elTin = document.createElement('p');
  elTin.className = 'tin';
  khung.after(elTin);
  const elKq = document.createElement('div');
  elKq.className = 'kq';
  elKq.hidden = true;
  elKq.innerHTML = '<p class="kq-sao" data-sao></p><p class="kq-nuoc" data-nuoc></p>'
    + '<div class="kq-nut"><button class="nut" type="button" data-tiep></button>'
    + '<button class="nut" type="button" data-choilai>Chơi lại</button>'
    + '<button class="nut" type="button" data-chiase>Chia sẻ</button></div>';
  elBao.after(elKq);
  const elSao = elKq.querySelector('[data-sao]');
  const elNuoc = elKq.querySelector('[data-nuoc]');
  const elTiep = elKq.querySelector('[data-tiep]');

  let soMan = 0, man, tt, lichSu = [], xong = false, tl = 1;
  let truoc = null, batDauChuyen = -1e9, lanTruoc = performance.now();
  let huongCuoi = 'xuong', lucMoMan = performance.now();
  let rungLuc = -1e9, rungManh = 0;
  let baoHienTai = '', loaiHienTai = '';
  let ketQua = { nuoc: 0, par: null, sao: 1 };     // cho thẻ chia sẻ
  const bui = taoBui();
  const van = khoVan();
  const kho = game.MAN.length;

  // ── tiến độ ──
  const daXong = (k0) => !!luuGame(docLuu(), khoaGame).done[String(k0 + 1)];
  const moKhoa = (k0) => k0 === 0 || daXong(k0 - 1);
  function manToiDa() { let k = 0; while (k + 1 < kho && moKhoa(k + 1)) k++; return k; }
  function luuCur() {
    const o = docLuu();
    luuGame(o, khoaGame).cur = soMan;
    ghiLuu(o);
  }

  // par = độ dài lời giải ngắn nhất, hỏi Worker một lần cho mỗi màn
  const parCache = new Map();
  function layPar(k0) {
    if (!parCache.has(k0)) parCache.set(k0, hoi({ op: 'par', game: khoaGame, man: k0 }).then((r) => r?.n ?? null));
    return parCache.get(k0);
  }

  function moMan(n) {
    soMan = (n + kho) % kho;
    man = docMan(game.MAN[soMan].o);
    tt = game.batDau(man);
    lichSu = [];
    xong = false;
    elKq.hidden = true;
    truoc = null;
    huongCuoi = 'xuong';
    lucMoMan = performance.now();
    bui.xoa();
    bao('');
    skin.cam('thuong');
    capNhatTin();
    luuCur();
    layPar(soMan);
    hop.dispatchEvent(new CustomEvent('doiman', { detail: { so: soMan + 1 } }));
    doCo();
  }

  // đổi màn do người chơi bấm: chỉ tới được màn đã mở khoá
  function dich(n) {
    const k = (n + kho) % kho;
    if (!moKhoa(k)) { bao(`Màn ${k + 1} chưa mở: xong màn ${k} trước đã.`, 'ket'); rung(.5); return false; }
    moMan(k);
    return true;
  }

  // mở theo số màn 1-based (từ hash). Màn chưa mở thì về màn xa nhất đã mở.
  function moSo(n1) {
    const k = Math.trunc(n1) - 1;
    if (!(k >= 0 && k < kho)) return false;
    if (moKhoa(k)) { moMan(k); return true; }
    const toiDa = manToiDa();
    moMan(toiDa);
    bao(`Màn ${k + 1} chưa mở. Đang ở màn ${toiDa + 1}.`, 'ket');
    return false;
  }

  function bao(chu, loai = '') {
    baoHienTai = chu; loaiHienTai = loai;
    elBao.textContent = chu;
    elBao.className = `bao ${loai}`;
  }

  function capNhatTin() {
    elTin.textContent = game.tin && man ? game.tin(man, tt) : '';
  }

  function doCo() {
    const r = khung.getBoundingClientRect();
    if (!r.width) return;
    tl = devicePixelRatio || 1;
    // chặn chiều cao theo cửa sổ: game vuông mà để nguyên tỉ lệ thì tràn màn hình
    const cao = Math.min(r.width * (game.tyLe ?? .78), Math.max(240, innerHeight - 330));
    khung.width = Math.round(r.width * tl);
    khung.height = Math.round(cao * tl);
    khung.style.height = `${Math.round(cao)}px`;
    ve();
  }

  const rung = (manh = 1) => { rungLuc = performance.now(); rungManh = manh; };

  function ve(nay = performance.now()) {
    const W = khung.width / tl, H = khung.height / tl;
    if (!W || !H) return;
    const dt = kep((nay - lanTruoc) / 1000, 0, .05);
    lanTruoc = nay;

    ctx.setTransform(tl, 0, 0, tl, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // rung màn khi có va chạm — nhẹ thôi, đủ thấy mà không chóng mặt
    const rt = kep((nay - rungLuc) / 260, 0, 1);
    if (rt < 1 && !itDong) {
      const m = (1 - rt) ** 2 * rungManh * 4.5;
      ctx.translate(Math.sin(nay / 11) * m, Math.cos(nay / 9) * m);
    }

    const g = khungLuoi(W, H, man.rong, man.cao, .88);
    const p = itDong ? 1 : kep((nay - batDauChuyen) / CHUYEN_MS, 0, 1);
    game.ve(ctx, man, tt, g, {
      W, H, g,
      nay: itDong ? nay + 1e6 : nay,
      truoc, p, pm: bat(p), bui, rung, van,
      huongCuoi,                                   // để nhân vật nhìn theo hướng vừa đi
      vaoMan: itDong ? 1 : kep((nay - lucMoMan) / 680, 0, 1),   // vật nhập cuộc khi mở màn
    });
    bui.chay(ctx, itDong ? 0 : dt);
    ctx.setTransform(tl, 0, 0, tl, 0, 0);
    if (elSo) elSo.textContent = `màn ${soMan + 1}/${kho}`;
  }

  // Hoạt ảnh CHỈ để nhìn — trạng thái đã xong trước khi nó chạy, nên rAF có
  // ngừng (tab nền) cũng không bao giờ chặn được thao tác.
  function vongVe(nay) {
    if (hop.classList.contains('dang-choi') && man) ve(nay);
    requestAnimationFrame(vongVe);
  }
  requestAnimationFrame(vongVe);

  function chuyen(tuTT) { truoc = tuTT; batDauChuyen = performance.now(); }

  function di(huong) {
    if (xong) return;                                // màn đã thắng: dùng nút "Màn kế" / "Chơi lại"
    const kq = game.buoc(man, tt, huong);
    if (!kq) return;
    if (kq.tt === tt) {                              // bị chặn: nói lý do, KHÔNG dò bí (trạng thái không đổi)
      bao(kq.bao || 'Không đi được hướng đó.', kq.loai || 'ket');
      skin.cam('so', 1500);
      rung(.5);
      ve();
      return;
    }
    lichSu.push(tt);
    // đổi chiều ngược lại ngay: chóng mặt một nhịp; nuốt được vật: cười
    if (huong === NGUOC[huongCuoi] && lichSu.length > 1) skin.cam('choang', 900);
    else if (kq.tt.vat && kq.tt.vat.length < tt.vat.length) skin.cam('cuoi', 800);
    else skin.cam('thuong');
    huongCuoi = huong;
    chuyen(tt);
    tt = kq.tt;
    bao(kq.bao ?? '', kq.loai ?? '');
    capNhatTin();
    if (kq.thang) { xong = true; hienThang(); } else doBi();
    ve();
  }

  // ── màn thắng: số nước, so với par, 1–3 sao, nút Màn kế / Chơi lại ──
  function hienThang() {
    const n = lichSu.length, k = soMan;
    const o = docLuu(), g = luuGame(o, khoaGame), cu = g.done[String(k + 1)];
    g.done[String(k + 1)] = { n: cu && cu.n < n ? cu.n : n, par: cu?.par ?? null, t: Math.floor(Date.now() / 1000) };
    ghiLuu(o);

    const cuoi = k + 1 >= kho;
    skin.cam('thang');
    ketQua = { nuoc: n, par: null, sao: 1 };
    bao(cuoi ? 'Hết màn!' : 'Qua màn!', 'thang');
    elTiep.textContent = cuoi ? 'Về màn 1' : 'Màn kế →';
    const hien = (par) => {
      if (par == null) { elSao.textContent = ''; elNuoc.textContent = `Xong trong ${n} nước.`; }
      else {
        const s = saoTheoPar(n, par);
        ketQua = { nuoc: n, par, sao: s };
        elSao.textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
        elSao.setAttribute('aria-label', `${s} sao`);
        elNuoc.textContent = `Xong trong ${n} nước · par ${par}`;
      }
    };
    hien(null);
    elKq.hidden = false;
    layPar(k).then((par) => {
      if (par == null) return;
      const o2 = docLuu(), e = luuGame(o2, khoaGame).done[String(k + 1)];
      if (e) { e.par = par; ghiLuu(o2); }
      if (xong && soMan === k) hien(par);
    });
  }

  // Dò "đã bí chưa" ở Worker, sau mỗi nước ĐI ĐƯỢC. Chỉ giữ một câu hỏi đang chạy;
  // nếu trạng thái đã đổi khi nó về thì hỏi lại cho trạng thái mới (kết quả cũ bỏ).
  let doDang = false;
  function doBi() {
    if (doDang) return;
    doDang = true;
    const dang = tt;
    hoi({ op: 'con', game: khoaGame, man: soMan, tt: dang }).then((r) => {
      doDang = false;
      if (xong) return;
      if (tt !== dang) { doBi(); return; }
      if (!r) return;                                // Worker không chạy được: im lặng
      const dau = loaiHienTai === 'ket' && baoHienTai ? `${baoHienTai} ` : '';
      if (r.kq === false) skin.cam('thua');
      if (r.kq === false) bao(`${dau}Bí rồi: không còn đường thắng. Lùi (Z) hoặc chơi lại (R).`, 'ket');
      else if (r.kq === null) bao(`${dau}Chưa chắc còn đường thắng hay không: màn quá lớn để dò hết.`, 'ket');
    });
  }

  // Gợi ý: nước đầu của lời giải ngắn nhất TỪ TRẠNG THÁI HIỆN TẠI (dùng lại BFS của bộ giải).
  let dangGoiY = false;
  async function goiY() {
    if (xong || dangGoiY) return;
    dangGoiY = true;
    bao('Đang tìm gợi ý…');
    const dang = tt, k = soMan;
    const r = await hoi({ op: 'goiy', game: khoaGame, man: k, tt: dang });
    dangGoiY = false;
    if (tt !== dang || soMan !== k || xong) return;  // người chơi đã đi tiếp, bỏ kết quả cũ
    if (!r) bao('Chưa tính được gợi ý trên trình duyệt này.', 'ket');
    else if (r.huong) bao(`Gợi ý: đi ${CHU_HUONG[r.huong]} (${MUI[r.huong]}).`);
    else if (r.trang === 'qua') bao('Chưa chắc: màn quá lớn để tìm gợi ý.', 'ket');
    else { skin.cam('thua'); bao('Bí rồi: không còn đường thắng. Lùi (Z) hoặc chơi lại (R).', 'ket'); }
  }

  function lui() {
    if (!lichSu.length || xong) return;
    chuyen(tt);
    tt = lichSu.pop();
    skin.cam('choang', 900);
    bao('');
    capNhatTin();
    doBi();
    ve();
  }

  const PHIM = {
    ArrowUp: 'len', ArrowDown: 'xuong', ArrowLeft: 'trai', ArrowRight: 'phai',
    w: 'len', s: 'xuong', a: 'trai', d: 'phai',
  };

  function phim(e) {
    if (!hop.classList.contains('dang-choi')) return;
    // Ctrl/Cmd/Alt + phím là của trình duyệt (Ctrl+D, Ctrl+R, Ctrl+S, Alt+←…): không đụng tới
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const h = PHIM[k];
    if (h) { e.preventDefault(); di(h); return; }
    if (k === 'z' || k === 'u') lui();
    else if (k === 'r') moMan(soMan);
    else if (k === 'n') dich(soMan + 1);
    else if (k === 'p') dich(soMan - 1);
    else if (k === 'h') goiY();
    else if (xong && k === 'Enter' && e.target.tagName !== 'BUTTON') dich(soMan + 1);
  }
  addEventListener('keydown', phim);

  let cham = null;
  khung.addEventListener('pointerdown', (e) => { cham = [e.clientX, e.clientY]; });
  khung.addEventListener('pointerup', (e) => {
    if (!cham) return;
    const dx = e.clientX - cham[0], dy = e.clientY - cham[1];
    cham = null;
    if (xong) return;                                // chạm canvas sau khi thắng KHÔNG nhảy màn
    if (Math.hypot(dx, dy) < 22) return;
    di(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'phai' : 'trai') : dy > 0 ? 'xuong' : 'len');
  });

  elTiep.addEventListener('click', () => dich(soMan + 1));
  elKq.querySelector('[data-choilai]').addEventListener('click', () => moMan(soMan));
  const nutCs = elKq.querySelector('[data-chiase]');
  nutCs.addEventListener('click', async () => {
    const css = getComputedStyle(document.documentElement);
    const mau = (k, d) => (css.getPropertyValue(k).trim() || d);
    nutCs.disabled = true;
    try {
      const kq = await skin.chiaSe({
        game: game.ten, man: soMan + 1, ...ketQua,
        nen: mau('--nen', '#0b0b0d'), sac: mau('--sac', '#c9a227'), muc: mau('--muc', '#f0eee9'),
        link: `${location.origin}${location.pathname}#${khoaGame}/${soMan + 1}`,
      });
      if (kq === 'tai-ve') bao('Đã tải thẻ chia sẻ về máy.', 'thang');
    } catch { bao('Không tạo được thẻ chia sẻ.', 'ket'); }
    nutCs.disabled = false;
  });

  for (const nut of hop.querySelectorAll('[data-lam]')) {
    nut.addEventListener('click', () => {
      const v = nut.dataset.lam;
      if (v === 'lui') lui();
      else if (v === 'lai') moMan(soMan);
      else if (v === 'sau') dich(soMan + 1);
      else if (v === 'truoc') dich(soMan - 1);
      else if (v === 'goiy') goiY();
    });
  }

  if (elTen) elTen.textContent = game.ten;
  new ResizeObserver(doCo).observe(khung);
  const cur = luuGame(docLuu(), khoaGame).cur;
  moMan(cur < kho && moKhoa(cur) ? cur : manToiDa());
  return { moMan, moSo, doCo, hienTai: () => soMan + 1 };
}
