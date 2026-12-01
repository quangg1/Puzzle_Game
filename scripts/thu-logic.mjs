// Thử thật bằng trình duyệt các sửa logic (tiến độ, nước bị chặn, Ctrl, màn thắng, gợi ý, Tia Sét).
// Cần server ở :4192 (npm run dev) và playwright. Chạy: node scripts/thu-logic.mjs [thư-mục-ảnh]
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync } from 'node:fs';
import { docMan, khoa } from '../nen.js';
import { giai } from './giai.mjs';
import lo from '../game/lo.js';
import thoiGian from '../game/thoi-gian.js';
import xoay from '../game/xoay.js';
import tachDoi from '../game/tach-doi.js';

const require = createRequire('C:/Users/ADMIN/');
const { chromium } = require('playwright');
const ra = process.argv[2] ?? 'D:/Puzzle_Game/docs/logic-fix-shots';
mkdirSync(ra, { recursive: true });
const GAME = { lo, 'thoi-gian': thoiGian, xoay, 'tach-doi': tachDoi };
const MUI = { len: 'ArrowUp', xuong: 'ArrowDown', trai: 'ArrowLeft', phai: 'ArrowRight' };
const URL = 'http://127.0.0.1:4192/';

const kho = `${process.env.LOCALAPPDATA}/ms-playwright`;
const ban = readdirSync(kho).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const b = await chromium.launch(ban ? { executablePath: `${kho}/${ban}/chrome-win64/chrome.exe` } : {});

let loi = 0;
const ok = (cond, ten, chiTiet = '') => { if (!cond) loi++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${ten}${chiTiet ? '  → ' + chiTiet : ''}`); };
const doi = (p, ms = 250) => p.waitForTimeout(ms);
const baoCua = (p, g) => p.locator(`[data-san="${g}"] [data-bao]`).textContent();
const soCua = (p, g) => p.locator(`[data-san="${g}"] [data-so]`).textContent();
const duongGiai = (g, k0) => giai(GAME[g], docMan(GAME[g].MAN[k0].o)).duong;

async function ngu(viewport, mobile) {
  const c = await b.newContext(mobile ? { viewport, hasTouch: true, isMobile: true } : { viewport });
  const p = await c.newPage();
  p.on('pageerror', (e) => { loi++; console.log('FAIL  pageerror', String(e)); });
  return { c, p };
}
async function choi(p, huongs, ms = 60) { for (const h of huongs) { await p.keyboard.press(MUI[h]); await doi(p, ms); } }

// ── 1. F5 giữ màn, hash, mở khoá ─────────────────────────────────────────
{
  const { c, p } = await ngu({ width: 1100, height: 900 });
  await p.goto(`${URL}#lo`); await doi(p, 800);
  ok((await soCua(p, 'lo')) === 'màn 1/20', 'mở #lo ở màn 1', await soCua(p, 'lo'));
  ok(await p.evaluate(() => location.hash) === '#lo/1', 'hash thành #lo/1', await p.evaluate(() => location.hash));
  await p.click('[data-san="lo"] [data-lam="sau"]'); await doi(p);
  ok((await soCua(p, 'lo')) === 'màn 1/20', 'màn 2 bị khoá khi chưa thắng màn 1', `${await soCua(p, 'lo')} | ${await baoCua(p, 'lo')}`);
  await choi(p, duongGiai('lo', 0)); await doi(p, 400);
  ok(await p.locator('[data-san="lo"] .kq').isVisible(), 'thắng màn 1: hiện bảng kết quả');
  await p.click('[data-san="lo"] [data-tiep]'); await doi(p, 300);
  ok((await soCua(p, 'lo')) === 'màn 2/20', 'nút Màn kế sang màn 2', await soCua(p, 'lo'));
  const luu = await p.evaluate(() => localStorage.getItem('bcc.v1'));
  ok(/"v":1/.test(luu) && /"lo":\{/.test(luu), 'localStorage bcc.v1 có version', luu);
  await p.reload(); await doi(p, 800);
  ok((await soCua(p, 'lo')) === 'màn 2/20', 'F5 giữ đúng màn 2', `${await soCua(p, 'lo')} hash=${await p.evaluate(() => location.hash)}`);
  await p.goto(`${URL}#lo/12`); await p.reload(); await doi(p, 800);
  ok((await soCua(p, 'lo')) === 'màn 2/20', '#lo/12 khi chưa mở khoá → rơi về màn xa nhất đã mở (2)', `${await soCua(p, 'lo')} | ${await baoCua(p, 'lo')}`);
  // mở khoá giả lập 11 màn đầu rồi thử #lo/12 và hashchange
  await p.evaluate(() => {
    const o = JSON.parse(localStorage.getItem('bcc.v1'));
    for (let i = 1; i <= 11; i++) o.lo.done[i] = { n: 9, par: 9, t: 1 };
    localStorage.setItem('bcc.v1', JSON.stringify(o));
  });
  await p.goto(`${URL}#lo/12`); await p.reload(); await doi(p, 800);
  ok((await soCua(p, 'lo')) === 'màn 12/20', '#lo/12 (đã mở khoá) mở đúng màn 12', await soCua(p, 'lo'));
  await p.evaluate(() => { location.hash = '#lo/5'; }); await doi(p, 400);
  ok((await soCua(p, 'lo')) === 'màn 5/20', 'hashchange sang #lo/5 đổi màn', await soCua(p, 'lo'));
  // localStorage hỏng / bị chặn không làm vỡ trang
  await p.evaluate(() => localStorage.setItem('bcc.v1', '{hỏng'));
  await p.reload(); await doi(p, 800);
  ok((await soCua(p, 'lo')) === 'màn 1/20', 'JSON hỏng → bắt đầu lại, không lỗi', await soCua(p, 'lo'));
  await c.close();
  const k = await ngu({ width: 1100, height: 900 });
  await k.p.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } }); });
  await k.p.goto(`${URL}#lo`); await doi(k.p, 800);
  ok((await soCua(k.p, 'lo')) === 'màn 1/20', 'localStorage ném lỗi (kiểu Safari riêng tư) → vẫn chơi được');
  await choi(k.p, duongGiai('lo', 0)); await doi(k.p, 300);
  ok(await k.p.locator('[data-san="lo"] .kq').isVisible(), '…và vẫn thắng được màn 1 khi không lưu được');
  await k.c.close();
}

// ── 2. nước bị chặn, Ctrl, worker không chạy khi bị chặn ───────────────────
{
  const { c, p } = await ngu({ width: 1100, height: 900 });
  await p.addInitScript(() => {
    window.__tr = 0; window.__wk = 0;
    const t = CanvasRenderingContext2D.prototype.translate;
    CanvasRenderingContext2D.prototype.translate = function (...a) { window.__tr++; return t.apply(this, a); };
    const pm = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (...a) { window.__wk++; return pm.apply(this, a); };
    window.__ev = [];
    addEventListener('keydown', (e) => window.__ev.push([e.key, e.ctrlKey, e.defaultPrevented]));
  });
  await p.goto(`${URL}#lo`); await doi(p, 1200);
  const dem = async (ms) => { const a = await p.evaluate(() => window.__tr); await doi(p, ms); return (await p.evaluate(() => window.__tr)) - a; };
  const nen = await dem(250);
  const wk0 = await p.evaluate(() => window.__wk);
  await p.keyboard.press('ArrowLeft');            // Hố Sụt màn 1: '@' sát tường trái
  const sau = await dem(250);
  ok(sau > nen, 'đi vào tường: canvas rung (thêm lệnh translate)', `nền ${nen}, sau phím ${sau}`);
  const t = await baoCua(p, 'lo');
  ok(/tường/.test(t), 'đi vào tường: có chữ báo', t);
  await p.screenshot({ path: `${ra}/tuong-desktop.png` });
  ok((await p.evaluate(() => window.__wk)) === wk0, 'nước bị chặn KHÔNG gửi BFS cho Worker', `postMessage trước ${wk0}, sau ${await p.evaluate(() => window.__wk)}`);
  await p.keyboard.press('Control+d'); await doi(p, 100);
  await p.keyboard.press('Control+r'); await doi(p, 100);
  const ev = await p.evaluate(() => window.__ev.filter((e) => e[1]));
  ok(ev.length >= 2 && ev.every((e) => e[2] === false), 'Ctrl+D / Ctrl+R: game không preventDefault', JSON.stringify(ev));
  ok((await soCua(p, 'lo')) === 'màn 1/20', 'Ctrl+R không reset màn của game');
  await c.close();
}

// ── 3. Thùng Hàng mobile: vuốt dọc có thông báo, dòng hướng dẫn ────────────
{
  const { c, p } = await ngu({ width: 420, height: 800 }, true);
  await p.goto(`${URL}#xoay`); await doi(p, 1000);
  const phim = await p.locator('[data-san="xoay"] .phim').innerText();
  ok(!/↑|↓/.test(phim), 'dòng hướng dẫn Thùng Hàng chỉ có ← →', phim.replace(/\s+/g, ' '));
  const lo2 = await p.locator('[data-san="lo"] .phim').innerText().catch(() => '');
  ok(/↑/.test(lo2), 'dòng hướng dẫn Hố Sụt vẫn đủ 4 hướng', lo2.replace(/\s+/g, ' '));
  const cv = await p.locator('[data-san="xoay"] canvas').boundingBox();
  const cdp = await c.newCDPSession(p);
  const vuot = async (x1, y1, x2, y2) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: (x1 + x2) / 2, y: (y1 + y2) / 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x2, y: y2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await p.evaluate(() => scrollTo(0, 0));
  const cx = cv.x + cv.width / 2, cy = Math.min(cv.y + cv.height / 2, 700);
  await vuot(cx, cy - 60, cx, cy + 60); await doi(p, 300);
  const t = await baoCua(p, 'xoay');
  ok(/chỉ đi/.test(t), 'vuốt dọc ở Thùng Hàng (mobile) có thông báo', t);
  await p.screenshot({ path: `${ra}/xoay-vuot-doc-mobile.png` });
  await c.close();
}

// ── 4. màn thắng: sao, nút, chạm canvas không nhảy màn ────────────────────
{
  const { c, p } = await ngu({ width: 1100, height: 900 });
  await p.goto(`${URL}#thoi-gian`); await doi(p, 1000);
  const d = duongGiai('thoi-gian', 0);
  await choi(p, d); await doi(p, 600);
  const kq = p.locator('[data-san="thoi-gian"] .kq');
  ok(await kq.isVisible(), 'thắng: bảng kết quả hiện');
  const sao = await p.locator('[data-san="thoi-gian"] [data-sao]').innerText();
  const nuoc = await p.locator('[data-san="thoi-gian"] [data-nuoc]').innerText();
  ok(/★/.test(sao) && sao.length === 3 && nuoc.includes(`${d.length} nước`) && nuoc.includes(`par ${d.length}`), 'số nước + par + sao', `${sao} | ${nuoc}`);
  ok(/Qua màn/.test(await baoCua(p, 'thoi-gian')) && !/phím bất kỳ/.test(await baoCua(p, 'thoi-gian')), 'hết dòng "bấm phím bất kỳ"');
  const cv = await p.locator('[data-san="thoi-gian"] canvas').boundingBox();
  await p.mouse.click(cv.x + cv.width / 2, cv.y + cv.height / 2); await doi(p, 300);
  await p.keyboard.press('ArrowRight'); await doi(p, 300);
  ok((await soCua(p, 'thoi-gian')) === 'màn 1/20', 'chạm canvas / bấm phím sau thắng KHÔNG nhảy màn', await soCua(p, 'thoi-gian'));
  await p.screenshot({ path: `${ra}/man-thang-desktop.png` });
  await p.click('[data-san="thoi-gian"] [data-choilai]'); await doi(p, 300);
  ok(!(await kq.isVisible()) && (await soCua(p, 'thoi-gian')) === 'màn 1/20', 'nút Chơi lại: về đầu màn 1');
  // đi dưới par → 3 sao; đi vòng vèo → ít sao hơn
  await c.close();
}

// ── 5. gợi ý: chuỗi gợi ý giải được màn, độ dài = par ─────────────────────
for (const [g, k0] of [['xoay', 0], ['tach-doi', 2], ['lo', 3]]) {
  const { c, p } = await ngu({ width: 1100, height: 900 });
  await p.goto(`${URL}#${g}`); await doi(p, 800);
  // mở khoá màn k0 bằng localStorage rồi nạp lại
  await p.evaluate(([g2, k]) => {
    const o = JSON.parse(localStorage.getItem('bcc.v1') || '{"v":1}');
    o[g2] = { cur: k, done: Object.fromEntries(Array.from({ length: k }, (_, i) => [i + 1, { n: 1, par: 1, t: 1 }])) };
    localStorage.setItem('bcc.v1', JSON.stringify(o));
  }, [g, k0]);
  await p.goto(`${URL}#${g}/${k0 + 1}`); await p.reload(); await doi(p, 1000);
  const par = duongGiai(g, k0).length;
  // đi sai một nước trước (nếu đi được) để chứng minh gợi ý tính TỪ trạng thái hiện tại
  const sai = ['trai', 'phai', 'len', 'xuong'].find((h) => { const m = docMan(GAME[g].MAN[k0].o); const tt = GAME[g].batDau(m); const r = GAME[g].buoc(m, tt, h); return r && r.tt !== tt; });
  const dao = [];
  if (sai && g !== 'lo') { await choi(p, [sai]); dao.push(sai); }
  let buoc = 0, thang = false, lanHuong = [];
  for (let i = 0; i < par + 12 && !thang; i++) {
    await p.click(`[data-san="${g}"] [data-lam="goiy"]`);
    await p.waitForFunction((g2) => /^(Gợi ý|Bí rồi|Chưa)/.test(document.querySelector(`[data-san="${g2}"] [data-bao]`).textContent), g, { timeout: 15000 });
    const t = await baoCua(p, g);
    const m = t.match(/\((.)\)/);
    if (!/^Gợi ý/.test(t) || !m) { lanHuong.push(t); break; }
    const phim = { '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight' }[m[1]];
    await p.keyboard.press(phim); await doi(p, 120);
    buoc++; lanHuong.push(m[1]);
    thang = await p.locator(`[data-san="${g}"] .kq`).isVisible();
  }
  const sai2 = dao.length;
  ok(thang, `gợi ý liên tiếp giải xong ${g} màn ${k0 + 1}`, `${buoc} gợi ý (${lanHuong.join('')}) sau ${sai2} nước đi lệch; par từ đầu màn = ${par}`);
  if (g === 'xoay') await p.screenshot({ path: `${ra}/goi-y-xoay.png` });
  await c.close();
}

// ── 6. Tia Sét: nhập tia, đếm tia/chấu, bí ────────────────────────────────
{
  // tìm trong Node một chuỗi nước dẫn tới thông báo "nhập"
  let tim = null;
  for (let k0 = 0; k0 < tachDoi.MAN.length && !tim; k0++) {
    const m = docMan(tachDoi.MAN[k0].o);
    const dau = tachDoi.batDau(m);
    const hang = [[dau, []]], da = new Set([khoa(dau)]);
    for (let i = 0; i < hang.length && !tim && i < 5000; i++)
      for (const h of ['len', 'xuong', 'trai', 'phai']) {
        const r = tachDoi.buoc(m, hang[i][0], h);
        if (!r || r.tt === hang[i][0]) continue;
        if (/nhập/.test(r.bao ?? '')) { tim = { k0, duong: [...hang[i][1], h] }; break; }
        const kk = khoa(r.tt);
        if (!da.has(kk)) { da.add(kk); hang.push([r.tt, [...hang[i][1], h]]); }
      }
  }
  ok(!!tim, 'có màn Tia Sét để thử nhập tia', tim ? `màn ${tim.k0 + 1}, ${tim.duong.length} nước` : '');
  const { c, p } = await ngu({ width: 1100, height: 900 });
  await p.goto(`${URL}#tach-doi`); await doi(p, 800);
  await p.evaluate((k) => {
    const o = JSON.parse(localStorage.getItem('bcc.v1') || '{"v":1}');
    o['tach-doi'] = { cur: k, done: Object.fromEntries(Array.from({ length: k }, (_, i) => [i + 1, { n: 1, par: 1, t: 1 }])) };
    localStorage.setItem('bcc.v1', JSON.stringify(o));
  }, tim.k0);
  await p.goto(`${URL}#tach-doi/${tim.k0 + 1}`); await p.reload(); await doi(p, 1000);
  const tin0 = await p.locator('[data-san="tach-doi"] .tin').innerText();
  ok(/^Tia \d+ \/ chấu \d+$/.test(tin0), 'hiển thị đếm tia / chấu', tin0);
  await choi(p, tim.duong.slice(0, -1), 120); await doi(p, 400);
  const tinTruoc = await p.locator('[data-san="tach-doi"] .tin').innerText();
  await choi(p, tim.duong.slice(-1), 120); await doi(p, 700);
  const t = await baoCua(p, 'tach-doi'), tin1 = await p.locator('[data-san="tach-doi"] .tin').innerText();
  ok(/nhập làm một/.test(t), 'báo "hai tia nhập làm một"', t);
  ok(/Bí rồi/.test(t), '…kèm cảnh báo bí (Worker)', '');
  ok(tinTruoc !== tin1, 'đếm tia giảm khi hai tia nhập', `${tinTruoc} → ${tin1}`);
  await p.screenshot({ path: `${ra}/tia-set-nhap.png` });
  await c.close();
}

await b.close();
console.log(loi ? `\n${loi} LỖI` : '\nTẤT CẢ ĐẠT');
process.exit(loi ? 1 : 0);
