// Skin nhân vật Nón: biến "skin đang dùng", biểu cảm theo sự kiện, đồ vật theo mùa, thẻ chia sẻ.
// Chỉ ảnh hưởng phần VẼ. Không import được cũng không sao: thiếu ảnh thì game vẽ bản cũ.
// Chạy được trong Node (bộ kiểm import game): mọi chỗ đụng Image / localStorage đều bọc lại.

export const SKIN = [
  ['mac-dinh', 'Nón'], ['noel', 'Nón Noel'], ['tet', 'Nón Tết'],
  ['cu-mam', 'Củ Mắm'], ['banh-chung', 'Bánh Chưng'],
];
const KHOA = 'bcc.skin';            // khoá riêng, không đụng bcc.v1 (tiến độ)
const MAC_DINH = 'mac-dinh';
const GOC = 'assets/skin-game';

// biểu cảm -> tên tệp
const TEP = {
  chinh: '00_chinh', thuong: '01_thuong', so: '02_so', cuoi: '03_cuoi', nuot: '04_bi_nuot',
  tach: '05_bi_tach', choang: '06_chong_mat', thua: '07_thua', thang: '08_thang',
};

// đồ vật theo mùa: [game][cỡ] -> tên tệp (chỉ noel/tet có)
const VAT = {
  noel: { lo: { 1: 'hop_qua', 2: 'nguoi_tuyet', 3: 'cay_thong' } },
  tet: { lo: { 1: 'hop_mut', 2: 'banh_chung', 3: 'chau_mai' } },
};

const co = typeof Image === 'function';
const kho = new Map();               // đường dẫn -> { i: Image, loi: bool }

function nap(duong) {
  if (!co) return null;
  let e = kho.get(duong);
  if (!e) {
    const i = new Image();
    e = { i, loi: false };
    i.onerror = () => { e.loi = true; };
    i.src = duong;
    kho.set(duong, e);
  }
  return e;
}
const xong = (e) => e && !e.loi && e.i.complete && e.i.naturalWidth;

let hienTai = MAC_DINH;
try {
  const v = localStorage.getItem(KHOA);
  if (SKIN.some(([k]) => k === v)) hienTai = v;
} catch { /* không có localStorage: dùng mặc định */ }

export const dangDung = () => hienTai;

// Ảnh của skin đang dùng. Chưa tải xong -> null (game vẽ bản cũ). Tải lỗi (thiếu tệp) -> lùi về skin mặc định.
export function anhSkin(tuong, skin = hienTai) {
  const e = nap(`${GOC}/${skin}/${tuong}.webp`);
  if (xong(e)) return e.i;
  if (e && e.loi && skin !== MAC_DINH) return anhSkin(tuong, MAC_DINH);
  return null;
}
export const anhNon = (bc, skin) => anhSkin(TEP[bc] ?? TEP.thuong, skin);
export const duongNon = (bc, skin = hienTai) => `${GOC}/${skin}/${TEP[bc] ?? TEP.thuong}.webp`;

// Đồ vật theo mùa cho một game + cỡ. Không có skin mùa / thiếu ảnh -> null (game dùng ảnh cũ).
export function anhVat(game, cop) {
  const ten = VAT[hienTai]?.[game]?.[cop];
  return ten ? anhSkin(`${game}/${ten}`) : null;
}

// Tải trước toàn bộ ảnh của skin (chạy khi đổi skin / khi mở trang).
export function taiTruoc(skin = hienTai) {
  if (!co) return;
  for (const t of Object.values(TEP)) nap(`${GOC}/${skin}/${t}.webp`);
  for (const [g, m] of Object.entries(VAT[skin] ?? {})) for (const t of Object.values(m)) nap(`${GOC}/${skin}/${g}/${t}.webp`);
}

// ── biểu cảm theo sự kiện ──
let bc = 'thuong', hen = 0;
export const bieuCam = () => bc;
function phat() { if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('non')); }
// ms = 0: giữ tới khi có biểu cảm khác. ms > 0: sau ms quay về "thường".
export function cam(ten, ms = 0) {
  bc = ten;
  clearTimeout(hen);
  if (ms > 0) hen = setTimeout(() => { bc = 'thuong'; phat(); }, ms);
  phat();
}

export function dat(skin) {
  if (!SKIN.some(([k]) => k === skin)) return;
  hienTai = skin;
  try { localStorage.setItem(KHOA, skin); } catch { /* bị chặn: chỉ mất lưu */ }
  taiTruoc(skin);
  phat();
}
taiTruoc();

// ── thẻ chia sẻ 1080x1080 ──
function chu(c, s, x, y, cap, font, mau, canh = 'center') {
  c.font = font; c.fillStyle = mau; c.textAlign = canh; c.textBaseline = 'alphabetic';
  let t = s;
  while (c.measureText(t).width > cap && t.length > 1) t = t.slice(0, -1);
  c.fillText(t === s ? t : t + '…', x, y);
}

export async function veThe({ game, man, sao, nuoc, par, nen, sac, muc, link }) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1080;
  const c = cv.getContext('2d');
  try { await Promise.all(['700 40px Syne', '500 30px "IBM Plex Sans"'].map((f) => document.fonts.load(f, 'Việt'))); } catch { /* dùng font hệ thống */ }
  const HIEN = 'Syne, system-ui, sans-serif', THAN = '"IBM Plex Sans", system-ui, sans-serif';

  const g = c.createRadialGradient(540, 470, 60, 540, 540, 820);
  g.addColorStop(0, sac + '55'); g.addColorStop(1, nen);
  c.fillStyle = nen; c.fillRect(0, 0, 1080, 1080);
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);
  c.strokeStyle = sac; c.lineWidth = 6; c.strokeRect(36, 36, 1008, 1008);

  chu(c, 'BỐN CƠ CHẾ', 540, 120, 900, `700 38px ${HIEN}`, sac);
  chu(c, game, 540, 230, 900, `800 96px ${HIEN}`, muc);
  chu(c, `Màn ${man}`, 540, 300, 900, `500 44px ${THAN}`, muc);

  // ảnh Nón 512px chỉ tải khi chia sẻ (không tính vào dung lượng tải lần đầu)
  const thu = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${GOC}/${s}/the.webp`; });
  const non = (await thu(hienTai)) ?? (await thu(MAC_DINH)) ?? anhNon('thang');
  if (non) {
    const k = Math.min(560 / non.width, 430 / non.height);
    const w = non.width * k, h = non.height * k;
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath(); c.ellipse(540, 800, w * .38, 22, 0, 0, 7); c.fill();
    c.drawImage(non, 540 - w / 2, 790 - h, w, h);
  }
  const s = Math.max(1, Math.min(3, sao || 1));
  chu(c, '★'.repeat(s) + '☆'.repeat(3 - s), 540, 880, 900, `700 72px ${THAN}`, sac);
  chu(c, par != null ? `${nuoc} nước · par ${par}` : `${nuoc} nước`, 540, 945, 900, `500 40px ${THAN}`, muc);
  chu(c, link, 540, 1005, 960, `400 28px ${THAN}`, muc + 'bb');
  return cv;
}

export async function chiaSe(d) {
  const cv = await veThe(d);
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
  if (!blob) return 'loi';
  const f = new File([blob], `non-${d.man}.png`, { type: 'image/png' });
  const goi = { files: [f], title: `${d.game} · màn ${d.man}`, text: `${d.game} màn ${d.man}: ${d.nuoc} nước. ${d.link}`, url: d.link };
  if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) {
    try { await navigator.share(goi); return 'chia-se'; } catch (e) { if (e && e.name === 'AbortError') return 'huy'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = f.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'tai-ve';
}
