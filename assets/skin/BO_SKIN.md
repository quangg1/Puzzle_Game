# Bộ skin mùa cho Nón

Gốc: `D:\Puzzle_Game\assets\nhan-vat\01_thuong.png`. Script sinh: `D:\Puzzle_Game\assets\skin\sinh_skin.py` (model `gemini-nano-banana-2-1` qua Neon, key lấy từ biến môi trường). Ảnh thô nền magenta ở `raw\` trong từng bộ. Ảnh đã cắt nền và cắt lề (kích thước khác nhau theo ảnh).

## Danh sách bộ

### 1. Nón Noel — `D:\Puzzle_Game\assets\skin\noel\`
Ý nghĩa: Giáng sinh. Mũ ông già Noel, quai đỏ trắng như kẹo gậy. Tông đỏ, xanh thông, trắng tuyết.
- Gợi ý thoại: "Tuyết rơi, Nón vẫn bình thản!" / thua: "Quà đâu mất rồi…" / thắng: "Ho ho… thắng rồi!"
- Âm thanh: chuông leng keng nhẹ khi đi, "ừm…" trầm khi gặp họa, chuông gió khi thắng.

### 2. Nón Tết — `D:\Puzzle_Game\assets\skin\tet\`
Ý nghĩa: Tết Việt. Khăn đóng đỏ vàng nhỏ, hoa mai cài đầu, quai đỏ tua vàng, kèm bao lì xì. Tông đỏ, vàng mai, hồng đào.
- Gợi ý thoại: "Lì xì đâu, Nón chờ nè!" / thua: "Năm nay… hơi xui." / thắng: "Vạn sự như ý!"
- Âm thanh: tiếng pháo tép nhỏ khi thắng, trống lân nhẹ khi vào màn, "tách" gỗ khi đi.

## File (mỗi bộ, thay `<bộ>` bằng `noel` hoặc `tet`)
Skin Nón (nền trong suốt), thư mục `D:\Puzzle_Game\assets\skin\<bộ>\`:
`00_chinh.png`, `01_thuong.png`, `02_so.png`, `03_cuoi.png`, `04_bi_nuot.png`, `05_bi_tach.png`, `06_chong_mat.png`, `07_thua.png`, `08_thang.png`
Thẻ chia sẻ 1080x1080: `D:\Puzzle_Game\assets\skin\<bộ>\the_chia_se.png`
Bảng xem nhanh: `D:\Puzzle_Game\assets\skin\<bộ>\bang_tong_hop.png`

Đồ vật theo game:
| Game | Thư mục | Noel | Tết |
|---|---|---|---|
| Hố Sụt | `lo\` | `hop_qua`, `cay_thong`, `nguoi_tuyet` | `banh_chung`, `chau_mai`, `hop_mut` |
| Cuộn Phim | `thoi-gian\` | `khung_tuyet`, `cuon_phim_noel` | `khung_dao`, `cuon_phim_tet` |
| Thùng Hàng | `xoay\` | `ruong_qua`, `thung_tuyet` | `hom_li_xi`, `thung_banh_mut` |
| Tia Sét | `tach-doi\` | `day_den`, `phao_hoa_noel` | `phao_hoa`, `phao_dien` |

Ví dụ đầy đủ: `D:\Puzzle_Game\assets\skin\noel\lo\hop_qua.png`, `D:\Puzzle_Game\assets\skin\tet\tach-doi\phao_hoa.png`.

## Kiểm tra
- Viền magenta đo bằng máy: Noel 0,00% ở cả 18 ảnh; Tết tối đa 0,0007% (coi như 0).
- Mỗi bộ xem 1 lần bảng tổng hợp; xem thẻ Noel 1 lần.

## Nhận xét trung thực
- Mặt, nét viền nâu, thân nón giữ đúng với Nón gốc ở cả 18 ảnh skin. Mắt hơi khác cỡ giữa các ảnh.
- **05_bi_tach:** Noel tách hai nửa rõ. Tết tách rất xa (nửa phải hơi sát mép, bị cắt gọn), đọc được nhưng hai nửa bị cắt thẳng, trông hơi phẳng.
- **04_bi_nuot:** mặt hoảng thật, nhưng nón vẫn nhô khá cao, chưa thấy "đang chìm".
- **07_thua:** nằm ngang, hai mắt X xếp dọc, hơi khó đọc (giống bản gốc).
- **Tết:** mỗi ảnh có khăn đóng và hoa mai; khăn đóng nhỏ, ở cỡ thu nhỏ dễ nhìn như một cục đỏ. Lì xì nằm cạnh nên sprite bị rộng hơn bản gốc.
- **Cây thông** Noel có mặt (khác phong cách "đồ vật không mặt"); **đèn nháy** Noel trông như các tia sét màu, hợp vai Tia Sét.
- **cuon_phim_tet** khá rối (nhiều hoa, xu); **phao_dien** thiên về pháo, chưa giống tia.
- **Thẻ chia sẻ:** chữ tiếng Việt chèn bằng PIL nên đúng dấu. Nón lệch trái nhẹ so với tâm. Chỉ xem thẻ Noel; thẻ Tết chưa xem bằng mắt.
- Chưa thử trong game thật; chưa cắt về cỡ chuẩn; âm thanh chỉ là mô tả.

## Đề xuất nạp skin trong game (chỉ mô tả, không code)
1. Mỗi skin là một thư mục có cùng tên file (00..08 + 4 thư mục game). Game chỉ cần một biến "skin đang dùng" (`mac-dinh`, `noel`, `tet`) để ghép đường dẫn.
2. Thiếu file nào trong skin thì lùi về `D:\Puzzle_Game\assets\nhan-vat\` (hoặc bản gốc của game).
3. Lưu lựa chọn ở bộ nhớ trình duyệt; tự gợi ý theo ngày (tháng 12 → Noel, quanh Tết → Tết).
4. Tải trước ảnh khi đổi skin; thu nhỏ ảnh về cỡ hiển thị thật để nhẹ.
5. Mở khóa skin bằng thắng màn hoặc chia sẻ thẻ; thẻ chia sẻ dùng `the_chia_se.png` của skin đang mặc.
