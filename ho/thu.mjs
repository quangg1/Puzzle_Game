// Chạy cả trận không cần trình duyệt: người chơi cũng do bot lái.
// In bảng xếp hạng, hố to nhất ăn tới cỡ nào, và thời gian chạy.
// Chạy: node ho/thu.mjs [số-trận=5]
import { taoTran, capNhat, bangXep, LOAI, THOI_GIAN } from './luat.js';

const SO = Number(process.argv[2] ?? 5);
const dem = Object.fromEntries(Object.keys(LOAI).map((k) => [k, 0]));
let tongMs = 0;
for (let k = 0; k < SO; k++) {
  const tran = taoTran({ hat: 1000 + k });
  tran.ho[0].laNguoi = false;                   // để bot lái thay người
  if (k === 0) {
    const dv = {};
    for (const v of tran.vat) dv[v.loai] = (dv[v.loai] ?? 0) + 1;
    console.log('đồ trên bản đồ:', tran.vat.length, JSON.stringify(dv));
    console.log('tổng điểm có thể ăn:', tran.vat.reduce((t, v) => t + v.gia, 0));
  }
  const moc = {};
  const t0 = performance.now();
  for (let i = 0; i < THOI_GIAN * 30; i++) {
    capNhat(tran, 1 / 30);
    for (const s of tran.suKien) if (s.loai === 'an') {
      const v = tran.vat.find((x) => x.id === s.vat);
      dem[v.loai]++;
      if (!moc[v.loai]) moc[v.loai] = Math.round(tran.t);
    }
    tran.suKien.length = 0;
  }
  tongMs += performance.now() - t0;
  for (const h of tran.ho) if (!Number.isFinite(h.x + h.z + h.rv)) throw new Error('NaN ở hố ' + h.ten);
  const bx = bangXep(tran);
  console.log(`trận ${k + 1}:`, bx.map((h) => `${h.ten} ${h.diem}đ r${h.rv.toFixed(1)} (nuốt ${h.nuotHo}, bị ${h.biAn})`).join(' | '));
  console.log('   lần đầu ăn được (giây):', JSON.stringify(moc));
}
console.log('đã ăn theo loại:', JSON.stringify(dem));
console.log(`mỗi trận mất ${(tongMs / SO).toFixed(0)} ms cho ${THOI_GIAN * 30} khung hình`);
