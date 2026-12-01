# LOGIC_FIX_REPORT — sửa P0 + P1 trong LOGIC_AUDIT.md

Nhánh local `logic-fix` (từ `be51cde`). Không push. Không đụng `assets\`, `bon-co-che`, `main`.

## 1. Đã sửa (tệp:dòng, theo bản trên nhánh)

| Mục | Việc | Chỗ |
|---|---|---|
| P0-1 | Lưu tiến độ: khoá `bcc.v1` `{v:1, <game>:{cur(0-based), done:{"<màn 1-based>":{n,par,t}}}}`, mọi truy cập try/catch, JSON hỏng thì bắt đầu lại | `nen.js:266-285` |
| P0-1 | Mở khoá: màn k chơi được khi k=1 hoặc đã xong màn k-1; nút ←/→ màn và phím n/p bị chặn có chữ báo | `nen.js` `moKhoa`, `dich` (:385) |
| P0-1 | Hash `#lo/12` (1-based): mở đúng màn; màn chưa mở thì về màn xa nhất đã mở + báo; `hashchange`; đổi màn ghi hash bằng `replaceState`; F5 giữ màn | `nen.js` `moSo` (:393); `index.html` `theoHash`, `doiman` (:447, :483) |
| P0-2 | `buoc()` không trả `null` khi bị chặn mà trả `{tt, bao, loai:'ket'}`; trang rung nhẹ + hiện chữ, không dò bí | `lo.js:41`, `thoi-gian.js:23`, `xoay.js:59,71`, `tach-doi.js:54-57`; `nen.js:468` (`di`) |
| P0-2 | Bộ giải coi `kq.tt === tt` là đứng yên (`giai`, `docDoHoc`, `diLai`) | `scripts/giai.mjs` |
| P0-2 | Dòng hướng dẫn phím theo game: Thùng Hàng chỉ `← →` + vuốt ngang; thêm `H` gợi ý | `index.html:427` |
| P0-3 | Bỏ qua phím có ctrl/meta/alt, không `preventDefault` (cả Esc ở `index.html`) | `nen.js:568` |
| P1-1 | Màn thắng: số nước, par (độ dài `giai()`), 1-3 sao (≤par = 3, ≤1,5×par = 2, còn lại 1), nút "Màn kế →" / "Chơi lại"; chạm canvas hoặc bấm phím sau thắng không nhảy màn (Enter = màn kế) | `nen.js:488` `hienThang`, `:587`; CSS `.kq` `index.html:174` |
| P1-2 | Tia Sét: báo "Hai tia nhập làm một — không tách lại được."; dòng đếm "Tia x / chấu y" | `tach-doi.js:54,81,245`; `nen.js` `elTin` |
| P1-3 | Nút Gợi ý (và phím H): nước đầu của lời giải ngắn nhất TỪ trạng thái hiện tại, tính trong Worker; `null` → "Chưa chắc…" | `nen.js:536` `goiY`; `worker-giai.js`; `giai(game, man, cap, dauVao)` |
| P1-3 | "Bí rồi" chạy ở Worker, chỉ sau nước đi được, một câu hỏi tại một lúc; kết quả `null` hiện "Chưa chắc còn đường thắng…" | `nen.js:519` `doBi` |
| nhỏ | README và `kiem-man.mjs` ghi 80 màn | `README.md`, `scripts/kiem-man.mjs` |

Không đổi luật, không đổi màn (`man.js` nguyên vẹn).

## 2. Kết quả kiểm thật

`npm run kiem`: `80/80 màn giải được.` (chạy lại sau khi sửa xong).

Playwright (`node scripts/thu-logic.mjs`, server `npm run dev` cổng 4192, desktop 1100x900 và mobile 420x800 có touch). Kết quả: **TẤT CẢ ĐẠT**, 35 mục PASS, 0 FAIL. Các mục chính:

- F5 giữ màn 2: `màn 2/20 hash=#lo/2`; localStorage `{"v":1,"lo":{"done":{"1":{"n":4,"par":4,...}},"cur":1},...}`
- Màn 2 khoá khi chưa thắng màn 1: "Màn 2 chưa mở: xong màn 1 trước đã."
- `#lo/12` chưa mở khoá → về màn 2; đã mở khoá → `màn 12/20`; `hashchange` sang `#lo/5` → `màn 5/20`.
- localStorage hỏng JSON hoặc ném lỗi (giả lập Safari riêng tư): vẫn chơi và thắng được.
- Đi vào tường (Hố Sụt): chữ "Có tường chắn, không đi được."; rung: thêm 36 lệnh `translate` trong 250 ms (nền: 0); không gửi thêm tin nào cho Worker (`postMessage` 4 → 4).
- Ctrl+D, Ctrl+R: `defaultPrevented = false`, màn không bị reset.
- Thùng Hàng mobile: hướng dẫn chỉ `← →`; vuốt dọc → "Thùng Hàng chỉ đi ← →. Vuốt ngang hoặc bấm ← →."
- Màn thắng Cuộn Phim màn 1: `★★★ | Xong trong 10 nước · par 10`; chạm canvas và bấm phím vẫn ở màn 1; "Chơi lại" về đầu màn.
- Gợi ý bấm liên tiếp giải xong: Thùng Hàng màn 1 (6 gợi ý sau 1 nước đi lệch; par từ đầu = 5), Tia Sét màn 3 (10 gợi ý sau 1 nước lệch; par = 11), Hố Sụt màn 4 (9 gợi ý, par = 9).
- Tia Sét màn 2, đi 3 nước: "Hai tia nhập làm một — không tách lại được. Bí rồi: không còn đường thắng…"; đếm `Tia 2 / chấu 3 → Tia 1 / chấu 3`.

Ảnh: `docs\logic-fix-shots\` (4 ảnh). Đã xem 2 ảnh: màn thắng và Tia Sét nhập tia, đều đúng.

## 3. Chưa làm / còn lỗi (nói thật)

- Sao không trừ khi dùng gợi ý; số nước = nước ròng sau khi lùi (lùi làm số nước giảm).
- Gợi ý và "Bí rồi" cần Worker module. Mở bằng `file://` hoặc trình duyệt không hỗ trợ thì không có gợi ý ("Chưa tính được gợi ý trên trình duyệt này"), không báo bí, không có par/sao (chỉ hiện số nước). Chơi vẫn bình thường.
- Chỉ đo thời gian BFS gián tiếp qua Worker; chưa đo độ khựng của Cuộn Phim màn lớn bằng máy đo. Gợi ý ở trạng thái rất lớn có thể mất vài trăm ms (không treo giao diện).
- Tia Sét: chưa chặn nhập tia (không đổi luật), chỉ báo.
- `scripts/chup.mjs` bấm "màn →" để đi tới màn n nên giờ bị khoá; chưa sửa (cần ghi trước localStorage hoặc vào bằng `#game/n` sau khi mở khoá).
- Chưa kiểm Safari/Firefox thật, chỉ Chromium. Chưa hết P2/P3 (thang khó, chia sẻ, daily, landing).
- Dòng `.tin` hơi lệch trái so với đoạn mô tả (CSS nhỏ, chưa chỉnh).
- Máy chưa có `user.name/email` git; commit dùng `-c user.name=logic-fix -c user.email=logic-fix@local`, không đổi config.

## 4. Commit (nhánh `logic-fix`)

Xem mục `git log` ở cuối báo cáo gốc trong chat; danh sách tại thời điểm viết:

```
d0047ca P0-2: buoc() báo lý do khi nước bị chặn thay vì null; bộ giải coi là đứng yên; README/kiem-man ghi 80 màn
f7e1616 Lưu tiến độ + hash #game/màn, lọc Ctrl/Meta/Alt, màn thắng có sao và nút, gợi ý và dò bí ở Worker, Tia Sét báo nhập tia và đếm tia/chấu
(+ commit thứ ba: scripts/thu-logic.mjs, docs/LOGIC_FIX_REPORT.md, docs/logic-fix-shots)
```
