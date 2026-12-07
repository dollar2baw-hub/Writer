# Bàn giao 03 cho Codex — Hoạ tiết đậm, khung trang trọng

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** `D:\App\Write`. Chỉ lưu file, **không** commit, không đổi nhánh, không sửa file ngoài `public/assets/theme/ui3/`.
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) (mục 4–6), [`02-codex-khung-nut.md`](02-codex-khung-nut.md) (quy tắc 9-slice mục 2–3 vẫn giữ nguyên). Ảnh mẫu tinh thần: `docs/ref/ui-mau-tien-hiep.webp`.

> **Cách làm hình:** vẽ bằng **công cụ tạo ảnh AI**, không dựng bằng code. Code chỉ để tách nền, cắt 9-slice, tạo trạng thái, nén, làm preview. Chi tiết: [PHAN-CONG.md mục 4, "Cách tạo hình"](../PHAN-CONG.md).

> **Cập nhật 2026-12-07 — phân công mới:** Codex **chỉ tạo ảnh** (công cụ tạo ảnh AI, nền trong suốt, căn bố cục khi tạo, chưa đạt thì tạo lại). Mọi yêu cầu trong file này về số cắt 9-slice, trạng thái, bản sáng/tối chỉ khác độ sáng, `_preview`, `_stretch-test`, `_mock`, `MANIFEST` là **việc của Claude, Codex bỏ qua**. Xem [PHAN-CONG.md mục 4](../PHAN-CONG.md).

## 1. Vì sao có đợt này

Bộ 02 đã gắn vào app thật. Người dùng chạy thử và nhận xét: **"vẫn hơi đơn điệu, nút bấm, ô nhập, cả layout đều đơn giản quá mức, cần nhiều hơn thế"**.

Bộ 02 vẽ viền quá mảnh và tiết chế (theo brief 02). Đợt 03 **tăng độ đậm và độ trang trọng**: viền dày hơn, nhiều lớp, góc có hoạ tiết lớn và rõ, có các mảng trang trí riêng (biển tên, dải lụa, ấn triện, trục cuộn). Vẫn giữ: lòng khung yên để đọc chữ, đúng bảng màu, có màu (không đen trắng).

Mức độ mong muốn: nhìn vào phải thấy ngay là **giao diện game/app tiên hiệp** — giống ảnh mẫu (viền vàng chạm trổ, góc mây cuộn, hoa đào), chứ không phải app văn phòng đổi màu.

## 2. Hướng phong cách

- **Viền nhiều lớp:** ngoài cùng là nét kim nhũ (vàng `#C49A45` / đêm `#D8B25A`) dày 4–6 px @2x, có ánh kim (gradient sáng–tối nhẹ, không phẳng); bên trong một nét mảnh thứ hai cách 6–10 px; giữa hai nét có thể có hoa văn hồi văn (回纹) hoặc vân mây lặp.
- **Góc lớn:** góc khung hộp thoại là một cụm mây cuộn + hồi văn kim nhũ, có điểm chu sa hoặc ngọc bích, lớn khoảng 140–180 px @2x, được phép tràn ra ngoài mép khung.
- **Giữa cạnh trên được phép có hoạ tiết** (khác đợt 02): code sẽ đặt riêng một mảng "đỉnh khung" (mục C) vào giữa cạnh trên, nên cạnh của khung vẫn phải lặp liền mạch.
- **Chất liệu:** có chút texture nét bút, ánh kim, không dùng vector phẳng/bóng loáng kiểu 3D.

## 3. Quy ước chung

Giống brief 02 mục 3 (PNG RGBA, @2x, `-light`/`-dark`, không chữ, không icon, lòng trong suốt, các trạng thái cùng kích thước và cùng số cắt). Khác biệt:
- Thư mục mới **`public/assets/theme/ui3/`** (không ghi đè `ui/` của đợt 02).
- Mỗi file ≤ 120 KB (ornament ≤ 250 KB); tổng `ui3/` ≤ 5 MB.

## 4. Danh sách asset

### A. Khung trang trọng (9-slice) — `ui3/frames/`

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|
| `frame-modal-ornate` | 640 × 640 | 160 | normal | Hộp thoại lớn (Cài đặt, Tạo truyện mới, Thiết lập truyện...). Viền kép kim nhũ, 4 góc mây cuộn lớn có điểm chu sa, hoạ tiết được tràn ra ngoài ~24 px. |
| `frame-section` | 384 × 256 | trên 56, phải/trái 40, dưới 40 | normal | Khung từng mục trong hộp thoại ("Thông tin cơ bản", "Thể loại", "Giao diện"...). Cạnh trên dày hơn để làm "mái" cho tiêu đề mục; góc trên có mây nhỏ. |
| `frame-panel-ornate` | 320 × 320 | 64 | normal | Cột trái/phải trên máy tính. Viền kép, góc hồi văn. |
| `frame-page-scroll` | 640 × 512 | trên 120, dưới 120, trái/phải 40 | normal | Trang viết ở giữa: mép trên/dưới là **trục cuộn tranh** gỗ sơn son, đầu trục bọc kim (đầu trục nằm trong góc). Cạnh trái/phải là mép lụa có viền kim mảnh. |
| `frame-card-ornate` | 224 × 224 | 40 | normal, hover, selected | Thẻ thống kê, thẻ truyện, thẻ nhân vật. `selected` viền kim sáng + góc chu sa. |

### B. Nút và ô nhập đậm — `ui3/buttons/`, `ui3/inputs/`

> **Cập nhật:** các nút (`btn-*-ornate`, `btn-round-ornate`) đã chuyển sang [brief 04](04-codex-nut-bam.md). `input-ornate` và `select-arrow-ornate` cũng đã chuyển sang [brief 05](05-codex-thanh-cong-cu-o.md) (`field-*`); `frame-card-ornate` chuyển thành `card-board` ở brief 05. Bỏ qua các mục này ở 03.

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Ghi chú |
|---|---|---|---|---|
| `btn-primary-ornate` | 320 × 96 | trên/dưới 28, trái/phải 72 | normal, hover, pressed, disabled | Nút chính dạng **lệnh bài/biển gỗ sơn son**: nền chu sa có vân, viền kim dày, **hai đầu là mây cuộn kim nhũ** (nằm trọn trong vùng cắt trái/phải). Hover sáng hơn + ánh kim; pressed tối, lún. |
| `btn-secondary-ornate` | 320 × 96 | như trên | normal, hover, pressed, disabled | Nền lụa ngà/ngọc trong mờ, viền kim, hai đầu có nút hồi văn nhỏ. |
| `btn-danger-ornate` | 320 × 96 | như trên | normal, hover, pressed, disabled | Viền chu sa đậm, nền nhạt, hai đầu có điểm son như dấu ấn. |
| `btn-round-ornate` | 96 × 96 | không cắt | normal, hover, pressed, on | Nút icon tròn như **ngọc bội**: vòng kim, viền ngọc, có nút tua nhỏ phía dưới (không quá 8 px). |
| `input-ornate` | 240 × 96 | trên/dưới 26, trái/phải 32 | normal, hover, focus, error, disabled | Ô nhập: mép trên/dưới kim nhũ, 4 góc có **nút góc vuông kim** (như góc khung tranh), lòng trong suốt. `focus`: viền ngọc sáng + ánh kim ở 4 góc. Phải kéo cao được (textarea). |
| `select-arrow-ornate` | 48 × 48 | không cắt | normal, disabled | Mũi tên xổ xuống hình mây/hồi văn kim. |

### C. Mảng trang trí đặt rời — `ui3/ornaments/`

| Tên | Kích thước @2x | Cắt | Ghi chú |
|---|---|---|---|
| `title-plaque` | 560 × 112 | trái/phải 140 (9-slice ngang) | **Biển tên** đặt sau tiêu đề hộp thoại ("Cài đặt", "Tạo truyện mới"): nền son đậm/lam thẫm, viền kim, hai đầu cuộn mây. Lòng giữa đồng màu để chữ vàng đọc rõ. |
| `section-ribbon` | 400 × 64 | trái 80, phải 48 | **Dải lụa** sau tiêu đề mục ("Thông tin cơ bản"): đầu trái có hoạ tiết mây/điểm chu sa, đuôi phải xẻ đuôi én. |
| `frame-crest` | 240 × 80 | không cắt | **Đỉnh khung**: hoạ tiết đối xứng (mây + ngọc/hoa sen) đặt ở giữa cạnh trên hộp thoại, chồm lên mép. |
| `corner-ornate` | 200 × 200 | không cắt | Cụm góc kim nhũ lớn (mây cuộn + hồi văn) mọc từ góc trên trái; code xoay/lật cho 4 góc. |
| `seal-badge` | 96 × 96 | không cắt | Khung **ấn triện** vuông chu sa (không chữ) cho nhãn độ tuổi 13+/16+/18+ và nhãn nhỏ. Cần bản `selected` (son đậm, viền kim) và `normal` (viền son mảnh, nền trong). |
| `bookmark-tab` | 72 × 160 | trên/dưới 40 (kéo cao) | Dải **thẻ đánh dấu** lụa chu sa có tua kim, đánh dấu chương đang chọn trong danh sách. |
| `divider-ornate` | 1200 × 48 | trái/phải 200 | Đường phân cách: nét kim kép, giữa là cụm mây + ngọc, hai đầu thon có điểm chu sa. |
| `cloud-band` | 1600 × 160 | trái/phải 0, lặp ngang | Dải mây cuộn lặp liền mạch theo chiều ngang, dùng làm diềm dưới thanh công cụ và đáy hộp thoại. Màu ngọc/kim nhạt, trong mờ 40–60%. |
| `peach-corner-large` | 720 × 480 | không cắt | Cành đào **lớn và rõ hơn** `orn-peach-branch` đợt 02 (nhiều hoa, nụ, cánh rơi), mọc từ góc trên phải. Dùng cho màn chào và góc trang viết. |
| `pine-corner` | 560 × 560 | không cắt | Cành tùng/mây núi mọc từ góc dưới trái, dùng cho cột trái và nền hộp thoại lớn. |

Tất cả cần bản `-light` (trên giấy `#F4EFE3`) và `-dark` (trên `#0F1319`), trừ khi ghi khác.

### D. Bộ icon nét bút (tuỳ chọn, làm nếu còn thời gian) — `ui3/icons/`

(Đã chuyển sang brief 04 mục E, dạng PNG.) Nét như bút lông, cùng nét dày: `settings, menu, close, sun, moon, plus, book, chapter, write, read, sparkle (AI), export, trash, search, character, chart`. Không bắt buộc ở đợt này.

## 5. Bằng chứng

- `ui3/_preview.png`: mọi file trên cả 2 nền.
- `ui3/_stretch-test.png`: mỗi file 9-slice ở 3 kích thước (như brief 02 mục 5).
- `ui3/_mock-dialog.png`: **một hộp thoại "Tạo truyện mới" ghép thử** từ các mảng trên (khung + biển tên + đỉnh khung + 2 mục có dải lụa + ô nhập + nút chính/phụ + ấn triện độ tuổi), cả bản sáng và tối. Ảnh này để người dùng duyệt độ đậm trước khi Claude gắn code.

## 6. Nộp bài

1. Lưu file vào `public/assets/theme/ui3/` đúng thư mục con.
2. `ui3/MANIFEST.md`: bảng `Tên file | Kích thước | Số cắt (T-P-D-T) | Trạng thái | Ghi chú` + mục "Lệch khỏi brief".
3. Ba ảnh bằng chứng ở mục 5.
4. Báo người dùng để Claude kiểm tra.

## 7. Tiêu chí nghiệm thu

- [ ] Đủ file nhóm A–C, đủ trạng thái, đủ sáng/tối, đúng tên và thư mục.
- [ ] Nhìn `_mock-dialog.png` thấy rõ **đậm và trang trọng hơn hẳn đợt 02** (viền kép, góc lớn, biển tên, dải lụa).
- [ ] Vẫn có màu theo bảng màu; kim nhũ có ánh, không phẳng; chu sa là điểm nhấn, không phủ kín.
- [ ] Lòng khung, lòng ô nhập trong suốt hoàn toàn; chữ đặt lên vẫn đọc rõ.
- [ ] Cạnh 9-slice lặp liền mạch; góc không méo ở cả 3 kích thước thử.
- [ ] Nút cao ≥ 88 px @2x; hai đầu mây của nút nằm trọn trong vùng cắt.
- [ ] Không chữ, không icon (trừ nhóm D), không bóng đổ vẽ sẵn, không viền trắng.
- [ ] Đúng giới hạn dung lượng mục 3.

## 8. Claude làm song song

- Đã đẩy thêm lớp trang trí bằng code từ bộ 02 (tiêu đề serif vàng, mục có khung, nút chu sa, cành đào trên hộp thoại) để người dùng thử ngay.
- Khi có bộ 03: thay khung/nút/ô nhập sang bản `ornate`, gắn biển tên, dải lụa, đỉnh khung, ấn triện độ tuổi, thẻ đánh dấu chương, diềm mây.
