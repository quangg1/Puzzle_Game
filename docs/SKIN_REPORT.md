# SKIN_REPORT — gắn Nón (5 skin) vào game

Nhánh local `logic-fix`. Không push. Ảnh gốc trong `assets\nhan-vat*`, `assets\skin\` không bị sửa.

## 1. Đã làm

| Việc | Tệp |
|---|---|
| Thu nhỏ ảnh: cạnh dài 256 (đồ vật 192), WebP, cắt lề theo alpha > 128 (bỏ vệt mờ ở rìa làm Nón lệch). Thêm `the.webp` 512px cho thẻ chia sẻ | `D:\Puzzle_Game\tools\thu-nho-skin.py` → `D:\Puzzle_Game\assets\skin-game\<skin>\` (68 ảnh + `kich-thuoc.json`) |
| Mô-đun skin: biến skin (`mac-dinh, noel, tet, cu-mam, banh-chung`) lưu khoá riêng `bcc.skin` (không đụng `bcc.v1`), tải trước khi đổi, lùi về mặc định khi ảnh 404, biểu cảm, đồ vật mùa, thẻ chia sẻ canvas 1080x1080 | `D:\Puzzle_Game\skin.js` (mới) |
| Biểu cảm theo sự kiện: bị chặn → sợ (1,5 s); lùi / đổi chiều ngược → chóng mặt (0,9 s); nuốt được vật → cười; bí → thua (giữ); qua màn → thắng; còn lại → thường | `D:\Puzzle_Game\nen.js` dòng 5, 382, 479–488, 506, 543, 562, 569, 616 |
| Nón trong Hố Sụt: chóp nón nhô lên khỏi hố, mép hố che chân; thay hai mắt cũ (thiếu ảnh thì vẽ mắt cũ). Đồ vật theo mùa: noel (hộp quà / người tuyết / cây thông), tết (hộp mứt / bánh chưng / chậu mai). Chum nước giữ ảnh cũ để còn nhận ra "−1" | `D:\Puzzle_Game\game\lo.js` dòng 6, 180, 316 (chỉ `ve()`, `buoc()` nguyên) |
| Giao diện: nút tròn 44px ở thanh trên mở bảng 5 skin; Nón nhỏ (56px) cạnh tên game đổi mặt theo sự kiện; ở mobile dòng "màn n/20" xuống hàng riêng | `D:\Puzzle_Game\index.html` dòng 69–79 (HTML), CSS `#chon-skin`, `#skin-ds`, `.non-bc`, phần script đầu |
| Màn thắng có nút "Chia sẻ": thẻ 1080x1080 (skin + game + màn + sao + số nước + par + link `#game/màn`); có `navigator.share` thì chia sẻ file, không thì tải `non-<màn>.png` | `nen.js` (`data-chiase`), `skin.js` (`veThe`, `chiaSe`) |
| Kiểm | `D:\Puzzle_Game\scripts\thu-skin.mjs` (mới); `thu-logic.mjs` không phải sửa |

## 2. Kết quả kiểm thật

- `npm run kiem`: `80/80 màn giải được.`
- `node scripts/thu-logic.mjs`: 34 PASS, 0 FAIL, thoát 0 (`docs\skin-shots\ket-qua-thu-logic.txt`). Không đổi selector nên không sửa script. (Báo cáo trước ghi 35 mục; lần này đếm được 34 dòng PASS.)
- `node scripts/thu-skin.mjs`: thoát 0, 0 FAIL (`docs\skin-shots\ket-qua-thu-skin.txt`). Gồm:
  - mặc định → bị chặn ra `02_so`, 1,5 s sau về `01_thuong`; lùi → `06_chong_mat`; thắng → `08_thang`.
  - đổi noel / tet: mascot đổi, `localStorage bcc.skin` đúng, `bcc.v1` còn, đã tải 3 ảnh đồ vật mùa; F5 giữ skin.
  - tet bị chặn 404 bằng route: mascot lùi về `mac-dinh/01_thuong`, canvas vẫn vẽ, không lỗi trang.
  - thẻ chia sẻ tải về đúng 1080x1080 (1,1 MB PNG); giả `navigator.share`: gọi với 1 file + url `…/#lo/1`.
  - mobile 420x800: không tràn ngang, "màn n/20" không bị cắt, bảng skin nằm gọn (78→400 trong 441), nút 44x44, đổi skin bằng chạm.
- Tải lần đầu (desktop, skin mặc định, Hố Sụt màn 1): ảnh skin 9 tệp = **110 464 byte** (`docs\skin-shots\tai-lan-dau.txt`):
  `01_thuong 10302 · 00_chinh 10224 · 02_so 13624 · 03_cuoi 10382 · 04_bi_nuot 14464 · 05_bi_tach 7842 · 06_chong_mat 14970 · 07_thua 11936 · 08_thang 16720`. Mọi ảnh trong `/assets/` lần đầu: 163 034 byte. Skin khác chỉ tải khi chọn: noel ≈ 241 KB, tet ≈ 226 KB, cu-mam ≈ 117 KB, banh-chung ≈ 159 KB (kể cả đồ vật). `the.webp` chỉ tải khi bấm Chia sẻ.
- FPS Hố Sụt (Chromium headless, 3 s): mac-dinh 144,2 · noel 144,2 · tet 144,5 (trần của màn đo; chỉ để so sánh, không phải máy yếu).
- Ảnh xem thật trong game: `lo-mac-dinh.png`, `lo-noel.png`, `lo-tet.png`, `mobile-lo-tet.png`, `the-chia-se-mac-dinh.png` (+ `lo-tet-thieu-file.png`, `thang-mac-dinh.png`, chưa xem lại).

## 3. Còn xấu / chưa làm (nói thật)

- Chỉ Hố Sụt có Nón trong bàn chơi và đồ vật mùa. Cuộn Phim, Thùng Hàng, Tia Sét mới có Nón ở giao diện + màn thắng + thẻ; ảnh đồ vật mùa của 3 game đó đã thu nhỏ nhưng chưa nối vào `ve()`.
- Biểu cảm `04_bi_nuot`, `05_bi_tach`, `00_chinh` chỉ dùng cho nút chọn skin; chưa có chỗ cho "bị tách" ở Tia Sét.
- Hố to dần (cỡ 2, 3) thì Nón to theo, cỡ 3 chạm sát hàng trên và bị thanh "HỐ CỠ n" đè một phần chóp. Chưa chỉnh.
- Đã xem trong game: mặc định, noel, tet. Củ Mắm và Bánh Chưng chưa xem trong game (chỉ thu nhỏ ảnh và dùng cùng đường nạp).
- Thẻ chia sẻ dùng link `location.origin + pathname`; chạy `localhost` thì link là localhost. Chưa thử `navigator.share` thật trên điện thoại (chỉ giả). Chưa thử Safari/Firefox.
- Font thẻ lấy `Syne`/`IBM Plex Sans` nếu đã tải, không thì font hệ thống; dấu tiếng Việt đúng trong ảnh đã xem.
- FPS đo trên Chromium không GPU; chưa đo máy yếu. Không có tiếng.
- Ảnh gốc skin vẫn chưa được commit (còn untracked trong `assets\`), chỉ `assets\skin-game\` được commit.

## 4. Commit (nhánh `logic-fix`)

Xem `git log --oneline` ở cuối mục này khi commit xong:

```n41ed538 Gß║»n skin N├│n (mß║╖c ─æß╗ïnh, Noel, Tß║┐t, Cß╗º Mß║»m, B├ính Ch╞░ng): chß╗ìn skin, biß╗âu cß║úm, Hß╗æ Sß╗Ñt, thß║╗ chia sß║╗
50389cd Th├¬m scripts/thu-logic.mjs (thß╗¡ Playwright) v├á LOGIC_FIX_REPORT
f7e1616 L╞░u tiß║┐n ─æß╗Ö + hash #game/m├án, lß╗ìc Ctrl/Meta/Alt, m├án thß║»ng c├│ sao v├á n├║t, gß╗úi ├╜ v├á d├▓ b├¡ ß╗ƒ Worker, Tia S├⌐t b├ío nhß║¡p tia v├á ─æß║┐m tia/chß║Ñu
```
