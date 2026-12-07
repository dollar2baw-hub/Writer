# Bàn giao 04 cho Codex — Bộ nút bấm có hình

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** `D:\App\Write`. Chỉ lưu file, **không** commit, không đổi nhánh, không sửa file ngoài `public/assets/theme/buttons/`.
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) (mục 4–6), [`02-codex-khung-nut.md`](02-codex-khung-nut.md) mục 2–3 (quy tắc 9-slice), [`03-codex-hoa-tiet-dam.md`](03-codex-hoa-tiet-dam.md) mục 2 (độ đậm). Ảnh mẫu: `docs/ref/ui-mau-tien-hiep.webp`.
- **Thay cho phần nút của brief 03:** bỏ qua `btn-*-ornate`, `btn-round-ornate` ở 03 mục 4B. Các phần khác của 03 (khung, ô nhập, biển tên, dải lụa...) vẫn làm. Nếu đã vẽ nút ở 03 thì chuyển sang đây và đổi tên theo bảng dưới.

> **Cách làm hình:** vẽ bằng **công cụ tạo ảnh AI**, không dựng bằng code. Code chỉ để tách nền, cắt 9-slice, tạo trạng thái, nén, làm preview. Chi tiết: [PHAN-CONG.md mục 4, "Cách tạo hình"](../PHAN-CONG.md).

## 1. Vì sao có đợt này

Người dùng đã chạy bản mới và nhận xét: **"chỉ khoanh tròn thì hơi đơn điệu quá"**. Nút hiện tại chỉ là viền bo góc hoặc vòng tròn. Đợt này cho mỗi loại nút **một hình vật thể riêng** trong thế giới tu tiên (lệnh bài, cuộn thư, ngọc bội, ấn triện...), để nhìn là biết đó là nút và biết nút đó quan trọng cỡ nào.

## 2. Nguyên tắc

1. **Mỗi loại nút là một vật thể**, không phải hình chữ nhật bo góc: có độ dày, ánh kim, vân gỗ/ngọc/lụa, hoạ tiết ở hai đầu.
2. **Thứ bậc rõ:** nút chính (son + kim, nổi nhất) > nút phụ (lụa/ngọc) > nút nhẹ (chỉ dải lụa mảnh) > nút icon. Không để nút phụ nổi hơn nút chính.
3. **Vùng chữ/icon ở giữa phải yên**, đồng màu, để chữ trắng/vàng và icon do code vẽ đọc rõ.
4. **Trạng thái nhìn khác nhau rõ** nhưng cùng kích thước và số cắt: `hover` sáng lên, ánh kim chạy ở mép; `pressed` tối hơn, như bị ấn lún 2 px (vẽ lún trong hình, không dịch khung); `disabled` bạc màu, độ bão hoà còn ~30%, vẫn nhận ra cùng vật; `focus` (nếu bảng ghi) thêm vầng ngọc quanh viền nằm **trong** khung hình.
5. Vẫn theo quy ước brief 02 mục 3: PNG RGBA @2x, nền trong suốt thật, không chữ, không bóng đổ vẽ sẵn (riêng độ dày/lún của vật được vẽ), đủ bản `-light` / `-dark`.
6. Tên file: `<ten>-<trang-thai>-<light|dark>.png`.

## 3. Danh sách asset

### A. Nút có chữ (9-slice, kéo ngang; một số kéo được cả chiều cao) — `buttons/text/`

| Tên | Vật thể | Kích thước @2x | Cắt T-P-D-T đề xuất | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|---|
| `btn-lenh-bai` | **Lệnh bài** gỗ sơn son, viền kim dày có ánh, hai đầu là mây cuộn kim chạm nổi, giữa có vân sơn mài | 320 × 104 | 30-80-30-80 | normal, hover, pressed, disabled, focus | Nút chính: Tạo truyện mới, Lưu truyện, Viết tiếp, Tạo cảnh |
| `btn-ngoc-phu` | **Ngọc phù**: bản ngọc bích trong, viền kim, hai đầu có hoạ tiết phù văn mây, lòng có ánh sáng ngọc nhẹ | 320 × 104 | 30-80-30-80 | normal, hover, pressed, disabled, focus | Nút AI đặc biệt: "Viết tiếp bằng AI", "Gợi ý", "Phân tích" |
| `btn-cuon-thu` | **Cuộn thư** lụa ngà, hai đầu là trục cuộn gỗ bọc kim (đầu trục nằm trọn trong vùng cắt trái/phải) | 320 × 96 | 26-72-26-72 | normal, hover, pressed, disabled, focus | Nút phụ: Huỷ, Xuất, Mở, Thiết lập, Tạo cảnh… |
| `btn-dai-lua` | **Dải lụa** mảnh: chỉ một nét lụa/kim chạy dưới chữ, hai đầu thắt nút như dây tua | 240 × 88 | 24-56-24-56 | normal, hover, pressed, disabled | Nút nhẹ/liên kết: Xem tất cả, Thêm mô tả, Bỏ qua |
| `btn-an-son` | **Ấn son** chữ nhật: khung ấn triện viền son đậm, mép như dấu đóng thật (hơi loang, khuyết nhẹ), lòng giấy nhạt | 280 × 96 | 28-48-28-48 | normal, hover, pressed, disabled, focus | Nút nguy hiểm: Xoá truyện, Xoá chương, Đặt lại |
| `btn-lenh-bai-sm` | Bản nhỏ của lệnh bài, hoạ tiết đầu gọn hơn | 200 × 72 | 20-48-20-48 | normal, hover, pressed, disabled | Nút chính trong thẻ hoặc hàng chật |
| `btn-cuon-thu-sm` | Bản nhỏ của cuộn thư | 200 × 72 | 20-44-20-44 | normal, hover, pressed, disabled | Nút phụ trong thẻ, trong thanh công cụ |

Yêu cầu: kéo từ **rộng 160 px đến 720 px** (@2x) không méo hai đầu, cạnh giữa lặp liền mạch.

### B. Nút icon (không co giãn, icon do code đặt giữa) — `buttons/icon/`

| Tên | Vật thể | Kích thước @2x | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|
| `icon-ngoc-boi` | **Ngọc bội tròn**: vòng ngọc bích, viền kim chạm mây, có tua son nhỏ rủ dưới (tua nằm trong khung hình, không vượt quá 10 px) | 104 × 112 | normal, hover, pressed, disabled, on | Nút icon chính trên thanh công cụ: Cài đặt, Sáng/Tối, Toàn màn hình, Ẩn thanh trên |
| `icon-an-trien` | **Ấn triện vuông**: khối ấn son/ngọc, mặt trên có viền kim, góc vát | 96 × 96 | normal, hover, pressed, disabled, on | Nút chuyển đổi: Ẩn/hiện cột trái, Ẩn/hiện cột phải, chế độ Viết/Đọc |
| `icon-bat-giac` | **Khung bát giác** kim nhũ mảnh, lòng mực/giấy, mỗi đỉnh một chấm kim | 88 × 88 | normal, hover, pressed, disabled | Hoàn tác, Làm lại, Lưu, Tìm kiếm, Đóng (X) |
| `icon-hat-chau` | **Hạt châu nhỏ**: viên ngọc tròn có viền kim | 56 × 56 | normal, hover, pressed, disabled, danger | Nút nhỏ trong hàng danh sách: xoá chương, sửa, mở rộng. `danger` = viên chu sa |
| `icon-tron-cuon` | **Trận bàn** tròn lớn: đĩa ngọc có vòng hoa văn mây và 8 điểm kim xung quanh | 144 × 144 | normal, hover, pressed | Nút nổi (+) trên điện thoại: Tạo truyện/chương mới |

### C. Nhóm nút và tab — `buttons/group/`

| Tên | Vật thể | Kích thước @2x | Cắt | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|---|
| `toolbar-rail` | **Thanh gỗ** sơn mài dài đỡ một nhóm nút icon, hai đầu bọc kim | 480 × 112 | trái/phải 64 | normal | Nền cho nhóm nút icon trên thanh công cụ |
| `segment-rail` | Rãnh **ngọc** dài có viền kim | 320 × 88 | 28-56-28-56 | normal | Nhóm chuyển Viết/Đọc, chọn 1–5 phương án |
| `segment-pick` | **Thẻ ngọc** trượt trong rãnh, đầu có điểm son | 200 × 72 | 24-40-24-40 | normal, hover | Mục đang chọn trong nhóm |
| `tab-the-lua` | **Thẻ lụa** treo (như thẻ đánh dấu sách), đỉnh phẳng, đáy xẻ đuôi én | 200 × 96 | 24-40-32-40 | normal, hover, selected | Tab trong Cài đặt, Thiết lập truyện, cột phải |
| `chip-ngoc` | Viên **thẻ ngọc** dẹt, hai đầu bo, có viền kim mảnh | 200 × 72 | 24-36-24-36 | normal, hover, selected, disabled | Chip thể loại, nhân vật, độ tuổi |

### D. Hiệu ứng phủ (code đặt chồng lên nút) — `buttons/fx/`

| Tên | Kích thước @2x | Ghi chú |
|---|---|---|
| `fx-glow-gold` | 400 × 160, cắt trái/phải 80 | Vầng sáng kim mềm, đặt sau nút chính khi hover. Trong mờ, tâm rỗng. |
| `fx-glow-jade` | 400 × 160, cắt trái/phải 80 | Như trên, màu ngọc, cho nút AI. |
| `fx-sparkle` | 64 × 64 | Một đốm ánh kim 4 cánh nhỏ; code rải 2–3 đốm lên nút khi hover. |
| `fx-loading-cloud` | 96 × 96, **SVG** | Vòng mây cuộn để code cho xoay khi nút đang chạy (AI đang viết). Một màu `currentColor`. |

### E. Bộ icon nét bút — `buttons/icons/` (bắt buộc ở đợt này)

Tạo bằng công cụ tạo ảnh (nét bút lông đen trên nền trắng), rồi vector hoá (trace) thành SVG 24 × 24 viewBox, một màu `currentColor`, nét như bút lông (đầu nét thon, độ dày không đều nhẹ), cùng độ dày cho cả bộ, không nền. Cần đủ:

`settings, menu, close, sun, moon, plus, save, trash, sparkles (AI), undo, redo, fullscreen, sidebar-left, sidebar-right, eye, eye-off, users (nhân vật), network (sơ đồ quan hệ), export, check, chevron-down, alert, search, book (truyện), scroll (chương), brush (viết), read (đọc), link`.

Mỗi icon phải nhận ra được ngay ở 16 px. Kèm `buttons/icons/_sheet.png` hiển thị cả bộ ở 16, 24, 32 px trên cả 2 nền.

## 4. Bằng chứng

- `buttons/_preview.png`: mọi nút, mọi trạng thái, trên cả 2 nền, có chữ mẫu đặt lên (chỉ trong ảnh preview, không trong asset).
- `buttons/_stretch-test.png`: mỗi nút nhóm A và C ở rộng 160 / 360 / 720 px.
- `buttons/_mock-toolbar.png`: một thanh công cụ ghép thử (toolbar-rail + 4 icon-ngoc-boi + 2 icon-an-trien) và một hàng nút cuối hộp thoại (btn-cuon-thu "Huỷ" + btn-lenh-bai "Lưu truyện"), cả sáng và tối. Ảnh này để người dùng duyệt trước khi Claude gắn code.

## 5. Nộp bài

1. Lưu vào `public/assets/theme/buttons/` đúng thư mục con.
2. `buttons/MANIFEST.md`: bảng `Tên file | Kích thước | Số cắt (T-P-D-T) | Trạng thái | Ghi chú` + mục "Lệch khỏi brief".
3. Các ảnh bằng chứng ở mục 4.
4. Báo người dùng để Claude kiểm tra.

## 6. Tiêu chí nghiệm thu

- [ ] Đủ file nhóm A–E, đủ trạng thái, đủ sáng/tối, đúng tên và thư mục.
- [ ] Mỗi loại nút là một vật thể nhận ra được (lệnh bài, cuộn thư, ngọc bội, ấn triện...), **không còn là khung bo góc trơn**.
- [ ] Thứ bậc rõ: nút chính nổi nhất; nút AI khác hẳn nút chính nhưng cùng độ nổi; nút nguy hiểm đọc ra là nguy hiểm.
- [ ] Trạng thái hover/pressed/disabled/focus khác nhau rõ trên cả 2 nền; cùng kích thước và số cắt.
- [ ] Vùng giữa yên, chữ/icon đặt lên đọc rõ; tương phản chữ ≥ 4.5:1 với màu chữ ghi trong MANIFEST.
- [ ] Kéo 160–720 px không méo đầu, không lộ vết nối.
- [ ] Nút cao ≥ 88 px @2x (trừ `icon-hat-chau` 56 px, dùng trong hàng có vùng bấm lớn hơn).
- [ ] Icon SVG một màu, cùng độ dày, đọc được ở 16 px.
- [ ] Mỗi PNG ≤ 80 KB; tổng `buttons/` ≤ 6 MB.

## 7. Claude làm song song

- Chuẩn bị lớp CSS cho từng loại nút (`btn-lenh-bai`, `btn-cuon-thu`, `icon-ngoc-boi`...) và gán vào từng nút thật trong app theo cột "Dùng ở đâu".
- Thay icon lucide hiện tại bằng bộ icon nét bút khi có.
