// Thử thật skin Nón bằng trình duyệt. Cần server :4192 và playwright.
// Chạy: node scripts/thu-skin.mjs   (ảnh vào docs/skin-shots/)
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { docMan } from '../nen.js';
import { giai } from './giai.mjs';
import lo from '../game/lo.js';

const require = createRequire('C:/Users/ADMIN/');
const { chromium } = require('playwright');
const RA = 'D:/Puzzle_Game/docs/skin-shots';
mkdirSync(RA, { recursive: true });
const URL = 'http://127.0.0.1:4192/';
const MUI = { len: 'ArrowUp', xuong: 'ArrowDown', trai: 'ArrowLeft', phai: 'ArrowRight' };
const kho = `${process.env.LOCALAPPDATA}/ms-playwright`;
const ban = readdirSync(kho).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const b = await chromium.launch(ban ? { executablePath: `${kho}/${ban}/chrome-win64/chrome.exe` } : {});

let loi = 0;
const ok = (c, ten, ct = '') => { if (!c) loi++; console.log(`${c ? 'PASS' : 'FAIL'}  ${ten}${ct !== '' ? '  → ' + ct : ''}`); };
const doi = (p, ms = 250) => p.waitForTimeout(ms);
const duong = giai(lo, docMan(lo.MAN[0].o)).duong;

async function mo(viewport, mobile, vao = '#lo/1') {
  const c = await b.newContext(mobile ? { viewport, hasTouch: true, isMobile: true } : { viewport });
  const p = await c.newPage();
  p.on('pageerror', (e) => { loi++; console.log('FAIL  pageerror', String(e)); });
  const tai = [];
  p.on('response', async (r) => {
    const u = r.url();
    if (u.includes('/assets/')) { try { tai.push([u.replace(URL, ''), (await r.body()).length]); } catch {} }
  });
  await p.goto(URL + vao);
  await doi(p, 900);
  return { c, p, tai };
}
const nonSrc = (p) => p.locator('[data-san="lo"] .non-bc').getAttribute('src');
const chonSkin = async (p, k) => { await p.click('#chon-skin'); await p.click(`#skin-ds [data-skin="${k}"]`); await doi(p, 700); };
const canvas = (p) => p.locator('[data-san="lo"] canvas.ban');

// ── 1. tải lần đầu (desktop) ──
{
  const { c, p, tai } = await mo({ width: 1100, height: 900 }, false);
  const sk = tai.filter(([u]) => u.includes('skin-game'));
  const tong = sk.reduce((t, [, n]) => t + n, 0);
  const tatCa = tai.reduce((t, [, n]) => t + n, 0);
  console.log('TẢI LẦN ĐẦU, ảnh skin-game:'); for (const [u, n] of sk) console.log(`   ${n}\t${u}`);
  ok(tong > 0, 'có tải ảnh skin', `${sk.length} tệp, ${tong} byte (mọi ảnh trong /assets/: ${tatCa} byte)`);
  writeFileSync(`${RA}/tai-lan-dau.txt`, sk.map(([u, n]) => `${n}\t${u}`).join('\n') + `\nTONG skin-game ${tong}\nTONG /assets/ ${tatCa}\n`);
  ok(await nonSrc(p) && (await nonSrc(p)).includes('mac-dinh/01_thuong'), 'skin mặc định, biểu cảm thường', await nonSrc(p));

  // biểu cảm: đi vào tường -> sợ, rồi về thường
  await p.keyboard.press('ArrowUp'); await doi(p, 150);
  ok((await nonSrc(p)).includes('02_so'), 'bị chặn: Nón sợ', await nonSrc(p));
  await doi(p, 1800);
  ok((await nonSrc(p)).includes('01_thuong'), 'sau 1,5s Nón thường lại');
  await canvas(p).screenshot({ path: `${RA}/lo-mac-dinh.png` });

  // đổi chiều ngược -> chóng mặt
  await p.keyboard.press('ArrowRight'); await doi(p, 120);
  await p.keyboard.press('ArrowLeft'); await doi(p, 120);
  const sauNguoc = await nonSrc(p);
  ok(sauNguoc.includes('06_chong_mat') || sauNguoc.includes('03_cuoi'), 'đổi chiều/lùi: chóng mặt (hoặc cười nếu vừa nuốt)', sauNguoc);
  await p.keyboard.press('z'); await doi(p, 120);
  ok((await nonSrc(p)).includes('06_chong_mat'), 'lùi: chóng mặt', await nonSrc(p));

  // thắng: biểu cảm thắng + thẻ chia sẻ
  await p.keyboard.press('r'); await doi(p, 200);
  for (const h of duong) { await p.keyboard.press(MUI[h]); await doi(p, 70); }
  await doi(p, 600);
  ok(await p.locator('[data-san="lo"] .kq').isVisible(), 'thắng: hiện bảng kết quả');
  ok((await nonSrc(p)).includes('08_thang'), 'thắng: Nón thắng', await nonSrc(p));
  await p.screenshot({ path: `${RA}/thang-mac-dinh.png` });

  // chia sẻ -> không có navigator.share => tải về
  await p.evaluate(() => { try { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); } catch {} });
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('[data-san="lo"] [data-chiase]')]);
  const f = `${RA}/the-chia-se-mac-dinh.png`;
  await dl.saveAs(f);
  const buf = readFileSync(f);
  const rong = buf.readUInt32BE(16), cao = buf.readUInt32BE(20);
  ok(rong === 1080 && cao === 1080, 'thẻ chia sẻ tải về là 1080x1080', `${rong}x${cao}, ${buf.length} byte, tên ${dl.suggestedFilename()}`);

  // có navigator.share => gọi share với file
  await p.evaluate(() => {
    window.__share = null;
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
    Object.defineProperty(navigator, 'share', { value: async (d) => { window.__share = { files: d.files.length, url: d.url, title: d.title, text: d.text }; }, configurable: true });
  });
  await p.click('[data-san="lo"] [data-chiase]'); await doi(p, 1500);
  const sh = await p.evaluate(() => window.__share);
  ok(sh && sh.files === 1 && sh.url.endsWith('#lo/1'), 'có navigator.share: chia sẻ 1 ảnh kèm link #lo/1', JSON.stringify(sh));
  await c.close();
}

// ── 2. đổi skin, F5 giữ skin, đồ vật mùa ──
for (const k of ['noel', 'tet']) {
  const { c, p, tai } = await mo({ width: 1100, height: 900 }, false);
  await chonSkin(p, k);
  ok((await nonSrc(p)).includes(`${k}/01_thuong`), `đổi sang ${k}: mascot đổi ảnh`, await nonSrc(p));
  ok((await p.evaluate(() => localStorage.getItem('bcc.skin'))) === k, `${k}: lưu localStorage bcc.skin`);
  ok((await p.evaluate(() => localStorage.getItem('bcc.v1'))) !== null, 'bcc.v1 (tiến độ) vẫn còn, khoá riêng');
  const sv = tai.filter(([u]) => u.includes(`skin-game/${k}/lo/`));
  ok(sv.length >= 3, `${k}: đã tải đồ vật mùa của Hố Sụt`, sv.map(([u]) => u.split('/').pop()).join(', '));
  await p.keyboard.press('ArrowRight'); await doi(p, 400);
  await canvas(p).screenshot({ path: `${RA}/lo-${k}.png` });
  await p.reload(); await doi(p, 900);
  ok((await nonSrc(p)).includes(`${k}/01_thuong`), `F5 giữ skin ${k}`, await nonSrc(p));
  ok((await p.evaluate(() => document.querySelector('#chon-skin img').src)).includes(`${k}/00_chinh`), 'nút chọn skin hiện đúng skin');
  await c.close();
}

// ── 3. thiếu file -> lùi về mặc định ──
{
  const c = await b.newContext({ viewport: { width: 1100, height: 900 } });
  await c.route('**/skin-game/tet/**', (r) => r.fulfill({ status: 404, body: 'x' }));
  const p = await c.newPage();
  p.on('pageerror', (e) => { loi++; console.log('FAIL  pageerror', String(e)); });
  await p.goto(URL + '#lo/1'); await doi(p, 800);
  await chonSkin(p, 'tet');
  ok((await nonSrc(p)).includes('mac-dinh/01_thuong'), 'tet bị 404: mascot lùi về mặc định', await nonSrc(p));
  await p.keyboard.press('ArrowRight'); await doi(p, 500);
  await canvas(p).screenshot({ path: `${RA}/lo-tet-thieu-file.png` });
  const px = await p.evaluate(() => { const cv = document.querySelector('[data-san="lo"] canvas.ban'); return cv.width > 0; });
  ok(px, 'canvas vẫn vẽ, không lỗi trang');
  await c.close();
}

// ── 4. mobile 420x800 ──
{
  const { c, p, tai } = await mo({ width: 420, height: 800 }, true);
  const tran = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  ok(!tran, 'mobile 420: không tràn ngang');
  const soMan = await p.evaluate(() => { const e = document.querySelector('[data-san="lo"] [data-so]').getBoundingClientRect(); return e.right <= innerWidth; });
  ok(soMan, 'mobile 420: chữ "màn n/20" không bị cắt');
  await p.tap('#chon-skin'); await doi(p, 300);
  const ds = await p.evaluate(() => { const r = document.querySelector('#skin-ds').getBoundingClientRect(); return [r.left, r.right, innerWidth]; });
  ok(ds[0] >= 0 && ds[1] <= ds[2], 'mobile: bảng chọn skin nằm gọn trong màn hình', JSON.stringify(ds));
  await p.tap('#skin-ds [data-skin="tet"]'); await doi(p, 700);
  ok((await nonSrc(p)).includes('tet/01_thuong'), 'mobile: đổi skin bằng chạm');
  await p.screenshot({ path: `${RA}/mobile-lo-tet.png` });
  const nut = await p.evaluate(() => { const r = document.querySelector('#chon-skin').getBoundingClientRect(); return [r.width, r.height]; });
  ok(nut[0] >= 44 && nut[1] >= 44, 'nút chọn skin >= 44px chạm', JSON.stringify(nut));
  await c.close();
}

// ── 5. FPS Hố Sụt từng skin (Chromium không GPU, chỉ để so sánh) ──
for (const k of ['mac-dinh', 'noel', 'tet']) {
  const { c, p } = await mo({ width: 1100, height: 900 }, false);
  if (k !== 'mac-dinh') await chonSkin(p, k);
  const fps = await p.evaluate(() => new Promise((ok) => {
    let n = 0; const t0 = performance.now();
    const f = (t) => { n++; if (t - t0 < 3000) requestAnimationFrame(f); else ok(n / ((t - t0) / 1000)); };
    requestAnimationFrame(f);
  }));
  ok(fps > 20, `FPS Hố Sụt skin ${k}`, fps.toFixed(1));
  await c.close();
}

console.log(loi ? `\nCÓ ${loi} LỖI` : '\nTẤT CẢ ĐẠT');
await b.close();
process.exit(loi ? 1 : 0);
