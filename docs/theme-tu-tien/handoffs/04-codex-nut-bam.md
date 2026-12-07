# Bàn giao 04 cho Codex — Bộ nút bấm có hình

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** `D:\App\Write`. Chỉ lưu file, **không** commit, không đổi nhánh, không sửa file ngoài `public/assets/theme/buttons/`.
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) (mục 4–6), [`02-codex-khung-nut.md`](02-codex-khung-nut.md) mục 2–3 (quy tắc 9-slice), [`03-codex-hoa-tiet-dam.md`](03-codex-hoa-tiet-dam.md) mục 2 (độ đậm). Ảnh mẫu: `docs/ref/ui-mau-tien-hiep.webp`.
- **Thay cho phần nút của brief 03:** bỏ qua `btn-*-ornate`, `btn-round-ornate` ở 03 mục 4B. Các phần khác của 03 (khung, ô nhập, biển tên, dải lụa...) vẫn làm. Nếu đã vẽ nút ở 03 thì chuyển sang đây và đổi tên theo bảng dưới.

> **LÀM LẠI (2026-12-07).** Bộ nộp lần 1 bị loại: dựng bằng code (mỗi file 1–8 KB, nét phẳng, viền bo góc trơn), không đúng yêu cầu. Người dùng chốt: **"không cần SVG, ảnh cứng cũng được, nhưng phải cân chỉnh để cắt ra được."** Giữ nguyên **tên file, kích thước, số cắt** như lần 1 để code đã gắn sẵn nhận ảnh mới ngay. Làm theo mục 2A dưới đây.

> **Cập nhật 2026-12-07 — phân công mới:** Codex **chỉ tạo ảnh** (công cụ tạo ảnh AI, nền trong suốt, căn bố cục khi tạo, chưa đạt thì tạo lại). Mọi yêu cầu trong file này về số cắt 9-slice, trạng thái, bản sáng/tối chỉ khác độ sáng, `_preview`, `_stretch-test`, `_mock`, `MANIFEST` là **việc của Claude, Codex bỏ qua**. Xem [PHAN-CONG.md mục 4](../PHAN-CONG.md).

## 2A. Quy trình làm hình (bắt buộc)

**Không dùng SVG** ở đợt này, kể cả icon và vòng xoay chờ. Mọi file là **PNG RGBA**.

1. **Tạo ảnh bằng công cụ tạo ảnh AI** (imagegen / gpt-image), không vẽ bằng Pillow, canvas, SVG hay gradient. Mỗi vật thể tạo **một ảnh gốc lớn** (ít nhất gấp 3–4 lần kích thước đích), chụp chính diện, không phối cảnh, không nghiêng, nằm giữa nền **một màu phẳng** (xanh lá #00FF00 hoặc trắng tinh) để dễ tách. Prompt gợi ý cho nút lệnh bài: *"front view game UI button, Chinese xianxia command token, cinnabar red lacquer plate with engraved gold rim, gold cloud scroll ornaments on both ends, empty smooth center for text, symmetrical, flat orthographic, isolated on pure green background, no text"*.
2. **Tách nền** thành trong suốt thật (không viền xanh/trắng ở mép; khử halo bằng defringe 1–2 px).
3. **Thu về đúng kích thước đích** trong bảng mục 3 (giữ nguyên tỉ lệ, rồi đặt vào canvas đúng cỡ, căn giữa).
4. **Cân chỉnh để cắt được (9-slice):**
   - Vẽ lên ảnh 4 đường cắt theo số cắt của file (ví dụ lệnh bài 30-80-30-80). **Toàn bộ hoạ tiết hai đầu (mây, trục cuộn, nút thắt) phải nằm trọn trong vùng góc/đầu**, không vượt qua đường cắt.
   - Vùng **cạnh giữa** (giữa hai đường cắt dọc) phải **đồng đều theo chiều ngang**: cột pixel nào cũng giống nhau về độ dày viền, màu và vân. Cách làm: lấy một dải hẹp sạch ở giữa ảnh, làm cho nó lặp liền mạch (offset + vá chỗ nối), rồi lấp lại toàn bộ vùng cạnh bằng dải đó. Nút kéo cao được thì làm tương tự theo chiều dọc.
   - **Lòng nút** (ô giữa) phải yên: đồng màu hoặc chỉ có vân rất nhẹ, không có hoạ tiết riêng, vì nó sẽ bị kéo giãn.
   - Viền ngoài cách mép canvas 2–4 px, giống nhau ở mọi file cùng họ.
5. **Tạo trạng thái từ cùng một ảnh gốc** (chỉnh sáng/màu/độ bão hoà, thêm ánh kim cho hover, tối + lún cho pressed, vầng ngọc cho focus). Không tạo ảnh AI riêng cho từng trạng thái, vì sẽ lệch từng pixel.
6. **Tự kiểm tra trước khi nộp:** ghép thử 9-slice ở 160 / 360 / 720 px (ảnh `_stretch-test.png`), phóng to 200% chỗ nối cạnh–góc; không được thấy vết nối, góc méo hay hoạ tiết bị kéo dài.
7. Bản `-light` và `-dark` có thể dùng chung ảnh gốc nhưng chỉnh lại độ sáng/viền cho hợp nền (#F4EFE3 / #0F1319).
8. Mỗi file PNG thường sẽ nặng 10–60 KB; **file dưới 5 KB là dấu hiệu dựng bằng code**, Claude sẽ trả lại.
9. Ghi prompt đã dùng của từng họ nút vào `MANIFEST.md`, mục "Prompt", và kèm `_source/` chứa ảnh gốc AI trước khi cắt (không tính vào dung lượng).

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
| `fx-loading-cloud` | 96 × 96, PNG | Vòng mây cuộn kim nhũ để code cho xoay khi nút đang chạy (AI đang viết). Đối xứng xoay quanh tâm. Bản `-light`/`-dark`. |

### E. Bộ icon nét bút — `buttons/icons/` (bắt buộc ở đợt này)

Tạo bằng công cụ tạo ảnh: nét bút lông đen trên nền trắng, rồi tách nền thành **PNG 96 × 96 chỉ có kênh alpha** (nét màu đen, nền trong suốt; code dùng làm mask để tô màu theo theme). Nét như bút lông (đầu nét thon, độ dày không đều nhẹ), cùng độ dày cho cả bộ, chừa lề 8 px. Tên `icons/<ten>.png`. Cần đủ:

`settings, menu, close, sun, moon, plus, save, trash, sparkles (AI), undo, redo, fullscreen, sidebar-left, sidebar-right, eye, eye-off, users (nhân vật), network (sơ đồ quan hệ), export, check, chevron-down, alert, search, book (truyện), scroll (chương), brush (viết), read (đọc), link`.

Mỗi icon phải nhận ra được ngay ở 16 px. Xoá các file `.svg` của lần 1. Kèm `buttons/icons/_sheet.png` hiển thị cả bộ ở 16, 24, 32 px trên cả 2 nền.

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
- [ ] Icon PNG alpha một màu, cùng độ dày, đọc được ở 16 px.
- [ ] Không còn file SVG; không file PNG nào dưới 5 KB (trừ icon và `fx-sparkle`).
- [ ] Có `_source/` (ảnh gốc AI) và mục "Prompt" trong MANIFEST.
- [ ] Mỗi PNG ≤ 80 KB; tổng `buttons/` ≤ 6 MB.

## 7. Claude làm song song

- Chuẩn bị lớp CSS cho từng loại nút (`btn-lenh-bai`, `btn-cuon-thu`, `icon-ngoc-boi`...) và gán vào từng nút thật trong app theo cột "Dùng ở đâu".
- Thay icon lucide hiện tại bằng bộ icon nét bút khi có.
