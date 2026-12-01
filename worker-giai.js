// Việc nặng (BFS) chạy ở đây để giao diện không khựng. Dùng CHÍNH hàm của game
// và của bộ giải (scripts/giai.mjs), nên không thể lệch luật với trang chơi.
// Tin nhắn vào: { id, op, game, man, tt? }  ·  ra: { id, ... }
//   op 'par'  -> { n }                độ dài lời giải ngắn nhất từ đầu màn (null nếu không rõ)
//   op 'con'  -> { kq }               true / false / null: từ tt còn đường thắng không
//   op 'goiy' -> { huong, trang }     nước đầu của lời giải ngắn nhất từ tt; trang: 'bi' | 'qua'
import { docMan, conDuongThang } from './nen.js';
import { giai } from './scripts/giai.mjs';
import lo from './game/lo.js';
import thoiGian from './game/thoi-gian.js';
import xoay from './game/xoay.js';
import tachDoi from './game/tach-doi.js';

const GAME = { lo, 'thoi-gian': thoiGian, xoay, 'tach-doi': tachDoi };

onmessage = ({ data: { id, op, game, man, tt } }) => {
  try {
    const g = GAME[game];
    const m = docMan(g.MAN[man].o);
    if (op === 'par') {
      const kq = giai(g, m);
      postMessage({ id, n: kq.duong ? kq.duong.length : null });
    } else if (op === 'con') {
      postMessage({ id, kq: conDuongThang(g, m, tt) });
    } else if (op === 'goiy') {
      const kq = giai(g, m, 600000, tt);
      postMessage({ id, huong: kq.duong?.[0] ?? null, trang: kq.bi ? 'bi' : kq.qua ? 'qua' : '' });
    }
  } catch (e) {
    postMessage({ id, loi: String(e) });
  }
};
