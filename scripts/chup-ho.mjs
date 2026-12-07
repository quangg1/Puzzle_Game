// Chơi thử Hố Sụt 3D trong trình duyệt ẩn và chụp vài khoảnh khắc. Cần server ở :4192.
// Chạy: node scripts/chup-ho.mjs [thư-mục-ra]
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync } from 'node:fs';
const require = createRequire('C:/Users/ADMIN/');
const { chromium } = require('playwright');

const ra = process.argv[2] ?? process.env.KIROCREW_SCRATCH ?? '.chup';
mkdirSync(ra, { recursive: true });
const kho = `${process.env.LOCALAPPDATA}/ms-playwright`;
const ban = readdirSync(kho).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const b = await chromium.launch({ executablePath: `${kho}/${ban}/chrome-win64/chrome.exe`, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
const loi = [];
p.on('pageerror', (e) => loi.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error') loi.push(m.text()); });
await p.goto('http://127.0.0.1:4192/ho/');
await p.waitForTimeout(2500);
await p.screenshot({ path: `${ra}/ho-0-mo-dau.png` });
await p.click('#choi');
const lai = async (phim, ms) => { await p.keyboard.down(phim); await p.waitForTimeout(ms); await p.keyboard.up(phim); };
await lai('ArrowUp', 2500); await lai('ArrowRight', 2500);
await p.screenshot({ path: `${ra}/ho-1.png` });
for (let i = 0; i < 6; i++) { await lai(['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'][i % 4], 2200); }
await p.screenshot({ path: `${ra}/ho-2.png` });
const fps = await p.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now();
  const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(n / 2); }; requestAnimationFrame(f); }));
console.log('khung hình/giây (máy ảo, không GPU):', fps);
console.log(loi.length ? 'LỖI:\n' + loi.join('\n') : 'không có lỗi');
await b.close();
