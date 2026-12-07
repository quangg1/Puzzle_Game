// HỐ SỤT 3D — luật của một trận. Không đụng tới đồ họa, nên chạy được trong
// Node để thử cả trận không cần trình duyệt (xem ho/thu.mjs).
//
// Luật lõi (kiểu Hole.io):
//   - Hố đi dưới mọi thứ. Vật nào LỌT miệng hố và nằm đủ sâu trong miệng thì rơi.
//   - Rơi được bao nhiêu thì cộng điểm bấy nhiêu, hố to theo căn của điểm.
//   - Hố to hơn hẳn thì nuốt được hố nhỏ. Hố bị nuốt hiện lại sau 3 giây, cỡ bé.
//   - Hết 2 phút, hố nhiều điểm nhất thắng.

export const NUA = 70;            // bản đồ từ -NUA tới NUA
export const THOI_GIAN = 120;     // giây mỗi trận
export const TOC = 9;             // tốc độ hố, đơn vị/giây
const LOT = 0.92;                 // vật lọt nếu cỡ ≤ 92% bán kính hố
const AN_HO = 1.15;               // hố phải to hơn 15% mới nuốt được hố khác

// s = bán kính chỗ vật chiếm trên mặt đất, h = cao, gia = điểm.
export const LOAI = {
  non:      { s: .3,  h: .7,  gia: 1 },
  voi:      { s: .3,  h: .7,  gia: 1 },
  thungRac: { s: .4,  h: .9,  gia: 1 },
  nguoi:    { s: .38, h: 1.7, gia: 2 },
  cayNho:   { s: .6,  h: 1.1, gia: 2 },
  den:      { s: .4,  h: 4,   gia: 2 },
  rao:      { s: 1,   h: 1,   gia: 2 },
  ghe:      { s: .9,  h: .9,  gia: 3 },
  cay:      { s: 1.15, h: 3.4, gia: 5 },
  xe:       { s: 1.8, h: 1.7, gia: 9 },
  xeTai:    { s: 2.5, h: 3,   gia: 16 },
  thapNuoc: { s: 2.7, h: 7.5, gia: 26 },
  nha:      { s: 3.3, h: 5.5, gia: 34 },
  cuaHang:  { s: 4.4, h: 5,   gia: 55 },
  toa:      { s: 5.8, h: 16,  gia: 120 },
};

// Nhịp lớn: ~30 điểm mới nuốt được xe, ~190 điểm mới nuốt được nhà,
// ~740 điểm mới nuốt được tòa nhà — chỉ hố dẫn đầu cuối trận mới tới.
export const banKinh = (diem) => 0.85 + 0.2 * Math.sqrt(diem);
export const lot = (vat, ho) => vat.s <= ho.rv * LOT;

const TEN_BOT = ['Mèo Mun', 'Lốc Xoáy', 'Bánh Bao', 'Cú Đêm', 'Sấm Sét', 'Cá Mập', 'Ếch Xanh'];
const MAU = ['#f2c46d', '#ff6b6b', '#5ec8f2', '#9b7bff', '#5fd38d', '#ff9f43', '#f78fb3', '#c8d6e5'];

function rngTu(hat) {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── dựng thị trấn ───────────────────────────────────────────────────────────
const DUONG = [-56, -28, 0, 28, 56];   // tim đường, cả hai trục
const RONG_DUONG = 7, LE = 1.6;

function dungThiTran(rnd) {
  const vat = [];
  let id = 0;
  const dat = (loai, x, z, rot = 0, kieu = Math.floor(rnd() * 4), di = null) => {
    const L = LOAI[loai];
    if (Math.abs(x) > NUA - L.s || Math.abs(z) > NUA - L.s) return null;
    if (!di) for (const v of vat)
      if (!v.di && (v.x - x) ** 2 + (v.z - z) ** 2 < (v.s + L.s) ** 2 * .8) return null;
    const v = { id: id++, loai, kieu, x, z, rot, s: L.s, h: L.h, gia: L.gia,
      trangThai: 'dung', y: 0, nghieng: 0, lac: 0, di };
    vat.push(v);
    return v;
  };
  const r = (a, b) => a + rnd() * (b - a);

  // vỉa hè: đèn, vòi nước, thùng rác dọc hai bên mọi con đường
  for (const c of DUONG)
    for (let t = -NUA + 4; t < NUA - 4; t += 9) {
      if (DUONG.some((d) => Math.abs(d - t) < 6)) continue;     // chừa ngã tư
      const ben = RONG_DUONG / 2 + LE * .55;
      for (const sgn of [-1, 1]) {
        const loai = rnd() < .45 ? 'den' : rnd() < .5 ? 'voi' : 'thungRac';
        dat(loai, c + sgn * ben, t + r(-1, 1));
        dat(rnd() < .5 ? 'den' : 'thungRac', t + r(-1, 1), c + sgn * ben);
      }
    }

  // xe đỗ sát lề, nón giao thông lác đác
  for (const c of DUONG)
    for (let t = -NUA + 6; t < NUA - 6; t += r(7, 13)) {
      if (DUONG.some((d) => Math.abs(d - t) < 7)) continue;
      const lan = (rnd() < .5 ? -1 : 1) * 2.1;
      if (rnd() < .55) dat(rnd() < .15 ? 'xeTai' : 'xe', c + lan, t, 0);
      else if (rnd() < .5) dat(rnd() < .15 ? 'xeTai' : 'xe', t, c + lan, Math.PI / 2);
      else dat('non', c + r(-2, 2), t);
    }

  // từng ô phố giữa các con đường
  const bien = [-NUA, ...DUONG, NUA];
  for (let i = 0; i < bien.length - 1; i++)
    for (let j = 0; j < bien.length - 1; j++) {
      const x0 = bien[i] + (i === 0 ? 1 : RONG_DUONG / 2 + LE + .6);
      const x1 = bien[i + 1] - (i === bien.length - 2 ? 1 : RONG_DUONG / 2 + LE + .6);
      const z0 = bien[j] + (j === 0 ? 1 : RONG_DUONG / 2 + LE + .6);
      const z1 = bien[j + 1] - (j === bien.length - 2 ? 1 : RONG_DUONG / 2 + LE + .6);
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const rong = x1 - x0, sau = z1 - z0;
      if (rong < 4 || sau < 4) continue;
      const trungTam = Math.hypot(cx, cz) < 30;
      const loaiO = rong < 15 || sau < 15 ? 'ven'
        : trungTam ? (rnd() < .7 ? 'pho' : 'cho') : ['nha', 'nha', 'congVien', 'bai', 'trai'][Math.floor(rnd() * 5)];
      const bat = (n, ham) => { for (let k = 0; k < n; k++) ham(r(x0, x1), r(z0, z1)); };

      if (loaiO === 'ven') {
        bat(Math.round(rong * sau / 14), (x, z) => dat(rnd() < .55 ? 'cay' : 'cayNho', x, z));
      } else if (loaiO === 'pho') {
        dat('toa', cx, cz, 0);
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dat('cuaHang', cx + dx * 5.2, cz + dz * 5.2, 0);
        bat(14, (x, z) => dat(rnd() < .5 ? 'nguoi' : 'ghe', x, z, r(0, 6)));
        bat(6, (x, z) => dat('cayNho', x, z));
      } else if (loaiO === 'cho') {
        dat('cuaHang', cx - 4, cz, 0); dat('cuaHang', cx + 4.5, cz - 3, 0);
        bat(10, (x, z) => dat(rnd() < .6 ? 'xe' : 'nguoi', x, z, rnd() < .5 ? 0 : Math.PI / 2));
        bat(8, (x, z) => dat('cayNho', x, z));
      } else if (loaiO === 'nha') {
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
          dat('nha', cx + dx * 4.6, cz + dz * 4.6, Math.floor(rnd() * 4) * Math.PI / 2);
        for (let k = -3; k <= 3; k++) { dat('rao', cx + k * 2, z0 + .3, 0); dat('rao', cx + k * 2, z1 - .3, 0); }
        bat(10, (x, z) => dat(rnd() < .5 ? 'cay' : 'cayNho', x, z));
        bat(3, (x, z) => dat(rnd() < .5 ? 'xe' : 'ghe', x, z, rnd() < .5 ? 0 : Math.PI / 2));
      } else if (loaiO === 'congVien') {
        bat(18, (x, z) => dat('cay', x, z));
        bat(8, (x, z) => dat('ghe', x, z, r(0, 6)));
        bat(6, (x, z) => dat('cayNho', x, z));
        bat(4, (x, z) => dat('den', x, z));
      } else if (loaiO === 'bai') {
        for (let a = x0 + 2.5; a < x1 - 1.5; a += 3.2)
          for (const b of [cz - 3.5, cz + 3.5]) if (rnd() < .8) dat(rnd() < .12 ? 'xeTai' : 'xe', a, b, rnd() < .5 ? 0 : Math.PI);
        bat(4, (x, z) => dat('non', x, z));
      } else {
        dat('thapNuoc', cx, cz);
        dat('nha', cx - 5, cz + 4, 0);
        bat(14, (x, z) => dat(rnd() < .4 ? 'rao' : 'cayNho', x, z, rnd() < .5 ? 0 : Math.PI / 2));
        bat(5, (x, z) => dat('cay', x, z));
      }
    }

  // người đi bộ trên vỉa hè, xe chạy trên đường: đồ động cho thị trấn có sự sống
  for (let k = 0; k < 34; k++) {
    const c = DUONG[Math.floor(rnd() * DUONG.length)];
    const ben = (rnd() < .5 ? -1 : 1) * (RONG_DUONG / 2 + LE * .5);
    const doc = rnd() < .5;
    const a = r(-NUA + 4, NUA - 20), b = a + r(8, 20);
    dat('nguoi', 0, 0, 0, undefined, { doc, c: c + ben, a, b, t: rnd(), toc: r(1, 1.8) / (b - a) });
  }
  for (let k = 0; k < 14; k++) {
    const c = DUONG[Math.floor(rnd() * DUONG.length)];
    const lan = (rnd() < .5 ? -1 : 1) * .9;
    dat(rnd() < .2 ? 'xeTai' : 'xe', 0, 0, 0, undefined,
      { doc: rnd() < .5, c: c + lan, a: -NUA + 4, b: NUA - 4, t: rnd(), toc: r(4, 7) / (2 * NUA - 8) });
  }
  for (const v of vat) if (v.di) diChuyen(v, 0);
  return vat;
}

// đồ động đi qua lại giữa a và b
function diChuyen(v, dt) {
  const d = v.di;
  d.t = (d.t + d.toc * dt) % 2;
  const p = d.t < 1 ? d.t : 2 - d.t, toi = d.t < 1;
  const u = d.a + (d.b - d.a) * p;
  if (d.doc) { v.x = d.c; v.z = u; v.rot = toi ? 0 : Math.PI; }
  else { v.x = u; v.z = d.c; v.rot = toi ? Math.PI / 2 : -Math.PI / 2; }
}

// ── trận đấu ────────────────────────────────────────────────────────────────
export function taoTran({ hat = Date.now(), soBot = 5, tenNguoi = 'Bạn' } = {}) {
  const rnd = rngTu(hat);
  const vat = dungThiTran(rnd);
  const ten = [...TEN_BOT].sort(() => rnd() - .5);
  const ho = [];
  for (let i = 0; i <= soBot; i++) {
    const h = {
      id: i, ten: i === 0 ? tenNguoi : ten[i - 1], mau: MAU[i % MAU.length],
      laNguoi: i === 0, x: 0, z: 0, diem: 0, r: banKinh(0), rv: banKinh(0),
      song: true, hoiSinh: 0, an: 0, biAn: 0, nuotHo: 0,
      bot: { cho: 0, huong: { x: 0, z: 0 }, tinh: .55 + rnd() * .45, dich: null },
    };
    datLai(h, ho, rnd, i);
    ho.push(h);
  }
  return { t: 0, ket: false, ho, vat, rnd, suKien: [] };
}

function datLai(h, ho, rnd, i = -1) {
  // chọn chỗ xa các hố khác nhất trong vài lần thử
  let tot = null, xa = -1;
  for (let k = 0; k < 12; k++) {
    const c = DUONG[Math.floor(rnd() * DUONG.length)];
    const t = (rnd() * 2 - 1) * (NUA - 8);
    const [x, z] = rnd() < .5 ? [c, t] : [t, c];
    const gan = Math.min(99, ...ho.filter((o) => o !== h && o.song).map((o) => Math.hypot(o.x - x, o.z - z) - o.rv));
    if (gan > xa) { xa = gan; tot = [x, z]; }
  }
  if (i === 0) tot = [0, 0];
  [h.x, h.z] = tot;
  h.diem = 0; h.r = h.rv = banKinh(0); h.song = true;
}

const chuan = (x, z) => { const d = Math.hypot(x, z); return d > 1 ? { x: x / d, z: z / d } : { x, z }; };

function nghiBot(tran, h, dt) {
  const b = h.bot;
  b.cho -= dt;
  if (b.cho > 0) return b.huong;
  b.cho = .25 + (1 - b.tinh) * .5 + tran.rnd() * .15;

  // 1. chạy khỏi hố to hơn đang ở gần
  let fx = 0, fz = 0;
  for (const o of tran.ho) {
    if (o === h || !o.song || o.rv <= h.rv * AN_HO) continue;
    const d = Math.hypot(h.x - o.x, h.z - o.z) - o.rv;
    if (d < 5 + o.rv * 1.2) { const w = 1 / Math.max(.5, d); fx += (h.x - o.x) * w; fz += (h.z - o.z) * w; }
  }
  if (fx || fz) return (b.huong = chuan(fx * 99, fz * 99));

  // 2. đuổi hố nhỏ hơn ở gần (bot kém thì ít đuổi)
  let tot = null, diemTot = 0;
  for (const o of tran.ho) {
    if (o === h || !o.song || o.rv * AN_HO >= h.rv) continue;
    const d = Math.hypot(h.x - o.x, h.z - o.z);
    if (d < 16 && tran.rnd() < b.tinh) { const s = (12 + o.diem) / (d + 3); if (s > diemTot) { diemTot = s; tot = o; } }
  }
  // 3. đi tới vật đáng ăn nhất: điểm lớn, gần
  for (const v of tran.vat) {
    if (v.trangThai !== 'dung' || !lot(v, h)) continue;
    const d = Math.hypot(h.x - v.x, h.z - v.z);
    if (d > 40) continue;
    const s = (v.gia ** (.6 + b.tinh * .5)) / (d + 4) * (.8 + tran.rnd() * .4);
    if (s > diemTot) { diemTot = s; tot = v; }
  }
  if (tot) return (b.huong = chuan((tot.x - h.x) * 99, (tot.z - h.z) * 99));
  return (b.huong = chuan(-h.x * 99, -h.z * 99));
}

// dk = { x, z } hướng người chơi muốn đi, độ dài 0..1
export function capNhat(tran, dt, dk = { x: 0, z: 0 }) {
  if (tran.ket) return;
  tran.t += dt;
  if (tran.t >= THOI_GIAN) { tran.t = THOI_GIAN; tran.ket = true; tran.suKien.push({ loai: 'het' }); return; }
  const sk = tran.suKien;

  for (const v of tran.vat) if (v.di && v.trangThai === 'dung') diChuyen(v, dt);

  for (const h of tran.ho) {
    if (!h.song) {
      h.hoiSinh -= dt;
      if (h.hoiSinh <= 0) { datLai(h, tran.ho, tran.rnd); sk.push({ loai: 'hoiSinh', ho: h.id }); }
      continue;
    }
    const huong = h.laNguoi ? chuan(dk.x, dk.z) : nghiBot(tran, h, dt);
    const toc = TOC * (1 - Math.min(.25, h.rv * .012));     // to thì chậm đi một chút
    h.x = Math.max(-NUA + h.rv * .6, Math.min(NUA - h.rv * .6, h.x + huong.x * toc * dt));
    h.z = Math.max(-NUA + h.rv * .6, Math.min(NUA - h.rv * .6, h.z + huong.z * toc * dt));
    h.rv += (h.r - h.rv) * Math.min(1, dt * 4);
  }

  // vật: đứng, lắc (quá to mà hố đang ở dưới), hoặc rơi
  for (const v of tran.vat) {
    if (v.trangThai === 'dung') {
      v.lac = 0;
      for (const h of tran.ho) {
        if (!h.song) continue;
        const dx = h.x - v.x, dz = h.z - v.z, d = Math.hypot(dx, dz);
        if (d >= h.rv + v.s) continue;
        if (lot(v, h) && d <= h.rv - v.s * .45) {
          v.trangThai = 'roi';
          v.roi = { ho: h.id, vy: 0, quay: (tran.rnd() - .5) * 4 };
          h.diem += v.gia; h.r = banKinh(h.diem); h.an++;
          sk.push({ loai: 'an', ho: h.id, vat: v.id, gia: v.gia });
          break;
        }
        // chạm mép: vật nghiêng về phía hố — lọt thì nghiêng nhiều, quá to thì chỉ rung
        const sau = 1 - d / (h.rv + v.s);
        v.lac = Math.max(v.lac, lot(v, h) ? sau * .9 : sau * .18);
        v.huongLac = { x: dx / (d || 1), z: dz / (d || 1) };
      }
      v.nghieng += (v.lac - v.nghieng) * Math.min(1, dt * 8);
    } else if (v.trangThai === 'roi') {
      const h = tran.ho[v.roi.ho];
      v.roi.vy -= 30 * dt;
      v.y += v.roi.vy * dt;
      // trượt vào lòng hố, kể cả khi hố đang chạy
      v.x += (h.x - v.x) * Math.min(1, dt * 5);
      v.z += (h.z - v.z) * Math.min(1, dt * 5);
      v.nghieng = Math.min(1.4, v.nghieng + dt * 3);
      v.rot += v.roi.quay * dt;
      if (v.y < -(v.h + 4)) v.trangThai = 'het';
    }
  }

  // hố nuốt hố
  for (const a of tran.ho)
    for (const b of tran.ho) {
      if (a === b || !a.song || !b.song || a.rv <= b.rv * AN_HO) continue;
      if (Math.hypot(a.x - b.x, a.z - b.z) > a.rv - b.rv * .4) continue;
      const tien = 8 + Math.round(b.diem * .4);
      a.diem += tien; a.r = banKinh(a.diem); a.nuotHo++;
      b.song = false; b.hoiSinh = 3; b.biAn++;
      sk.push({ loai: 'nuotHo', ho: a.id, nan: b.id, gia: tien });
    }
}

export const bangXep = (tran) => [...tran.ho].sort((a, b) => b.diem - a.diem);
