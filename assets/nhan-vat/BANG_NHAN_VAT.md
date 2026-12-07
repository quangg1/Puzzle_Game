# Bảng nhân vật chủ thể – Bộ 4 game Bản Cơ Chế

## 1. Ba ý tưởng

| | A. **Nón** (đã chọn) | B. **Cu Mắm** | C. **Bánh Chưng Vuông** |
|---|---|---|---|
| Hình dáng | Thân là một chiếc nón lá hình chóp, hai chân tí hon. Bóng đen là hình tam giác nhọn, nhận ra ngay | Chai nước mắm tròn, nắp nhọn | Khối vuông, buộc dây lạt chữ thập |
| Tính cách | Luôn bình thản, như đang chờ xe buýt giữa thảm họa | Hay cáu, la hét | Ngây ngô, cứng đầu |
| Âm thanh | "Tách" gỗ nhẹ khi đi, "ừm…" trầm khi gặp họa | Tiếng "ọc ọc" | "Bịch" nặng |
| Biểu cảm thua | Nằm ngửa, mắt chữ X, dây quai lỏng | Đổ nước | Rã lạt |
| Nét Việt | Nón lá, quai đỏ | Nước mắm | Bánh chưng Tết |

**Chọn A – Nón.** Lý do:
1. Bóng chóp nhọn khác mọi mascot khác, nhận ra ở cỡ rất nhỏ.
2. Hợp đủ 4 game: bị nuốt vào hố (chóp nhô lên), nhân bản theo thời gian (nhiều chóp giống nhau), lăn tròn khi thùng nghiêng (chóp lăn vòng cung rất vui), bị tách đôi (nón nứt đôi dọc).
3. Nét Việt rõ, dễ thành meme/sticker.
4. Mặt đơn giản (2 mắt, miệng, má hồng) nên dễ giữ đúng một khuôn mặt.

## 2. File đã tạo (tất cả trong `D:\Puzzle_Game\assets\nhan-vat\`)

Ảnh PNG nền trong suốt, 1376x768 (nhân vật nằm giữa, thừa lề; nên cắt lề trước khi đưa vào game).

| Biểu cảm | File |
|---|---|
| Mặt chính | `D:\Puzzle_Game\assets\nhan-vat\00_chinh.png` |
| Thường | `D:\Puzzle_Game\assets\nhan-vat\01_thuong.png` |
| Sợ | `D:\Puzzle_Game\assets\nhan-vat\02_so.png` |
| Cười | `D:\Puzzle_Game\assets\nhan-vat\03_cuoi.png` |
| Bị nuốt | `D:\Puzzle_Game\assets\nhan-vat\04_bi_nuot.png` |
| Bị tách | `D:\Puzzle_Game\assets\nhan-vat\05_bi_tach.png` |
| Chóng mặt | `D:\Puzzle_Game\assets\nhan-vat\06_chong_mat.png` |
| Thua | `D:\Puzzle_Game\assets\nhan-vat\07_thua.png` |
| Thắng | `D:\Puzzle_Game\assets\nhan-vat\08_thang.png` |

Khác:
- Bảng xem nhanh: `D:\Puzzle_Game\assets\nhan-vat\bang_tong_hop.png`
- Ảnh thô (nền magenta): `D:\Puzzle_Game\assets\nhan-vat\raw\`
- Script sinh ảnh: `D:\Puzzle_Game\assets\nhan-vat\sinh_anh.py` (dùng `gen_image`, `key_out` của `D:\RougeLike 2027\gen.py`, model `gemini-nano-banana-2-1` miễn phí qua Neon gateway; key lấy từ biến môi trường, không lưu).

## 3. Nhận xét trung thực

Đã xem bảng tổng hợp (1 ảnh, nền xám để lộ viền).
- **Cùng khuôn mặt:** tốt. 9 ảnh cùng nón, màu, quai đỏ, tỉ lệ. Mắt hơi khác kích cỡ giữa các ảnh, chấp nhận được.
- **Viền tím:** không thấy bằng mắt. Đo bằng máy: 0,0% điểm ảnh gần magenta ở cả 9 ảnh.
- **05 bị tách: yếu.** Chỉ là một đường sáng mỏng ở giữa, chưa thấy hai nửa tách rời. Nên sinh lại với lời nhắc "hai nửa cách xa nhau".
- **04 bị nuốt: ổn.** Chóp nhô khỏi hố đất, nhưng mặt vẫn khá bình thản, chưa "đang chìm".
- **07 thua:** tư thế nằm đúng ý, nhưng mặt xoay ngang khiến hai mắt X xếp dọc, hơi khó đọc. Dây quai rơi ra ngoài thân là điểm vui.
- **02, 03, 06, 08:** đọc rõ cảm xúc.
- **Chưa làm:** mặt nghiêng/lăn, bản nhân bản, cắt lề, thử trong game thật, âm thanh thật (chỉ mô tả).
