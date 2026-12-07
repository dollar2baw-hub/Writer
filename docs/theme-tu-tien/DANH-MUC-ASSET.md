# Danh mục asset giao diện tu tiên — Writree

Cập nhật: 2026-12-07, sau đợt 07. Giao diện máy tính coi như hoàn thiện. File này liệt kê **toàn bộ** ảnh app cần, gồm cả máy tính và điện thoại, sáng và tối. Mỗi dòng ghi rõ trạng thái để sau này giao Codex làm phần còn thiếu.

**Phân công (không đổi)**
- Codex **chỉ tạo ảnh**: PNG nền trong suốt, căn bố cục ngay lúc tạo, lưu vào `public/assets/theme/raw/NN/` kèm `PROMPTS.md`.
- Claude làm hết hậu kỳ: cắt, 9-slice, trạng thái, sáng/tối, nén, gắn code.

## Ký hiệu trạng thái

| Ký hiệu | Nghĩa |
|---|---|
| ✅ | Đã có, đạt, đang dùng trong app |
| 🟡 | Đã có ảnh nhưng **chưa gắn** vào app (Claude gắn, không cần Codex) |
| 🎨 | Đang dùng **CSS thay ảnh**. Đã duyệt thì giữ; ghi "nên thay" nếu nên có ảnh |
| ♻️ | Đã bị đợt sau thay thế, giữ trong repo để tham khảo, có thể xoá |
| ❌ | **Còn thiếu, cần Codex tạo** (có mã `M-xx` để đưa vào brief) |

Đường dẫn tính từ `public/assets/theme/`. Ký hiệu `{sáng,tối}` nghĩa là có hai bản `-light` / `-dark`. `{trạng thái}` nghĩa là có các bản normal/hover/pressed/disabled… (Claude tự làm từ ảnh gốc).

---

## Mức cần thật sự (rà lại theo code, 2026-12-07)

> **Cập nhật sau đợt 08:** toàn bộ 34 mục "Cần" đã xong và đã gắn: 60 icon nét bút (`buttons/icons/`) thay hết icon lucide, cộng khung điện thoại (`mobile/m-topbar*`, `m-sheet*`, `m-drawer*`). Còn lại chỉ là 8 mục "Nên có".

60 mục M-xx bên dưới là danh sách **đầy đủ nhất có thể**. Sau khi đối chiếu với code, chỉ một phần thật sự cần:

- **Cần (34 ảnh):**
  - M-08…M-38: 31 icon nét bút. App vẫn dùng icon nét mảnh lucide, lệch phong cách.
  - M-42: khung bottom sheet trên điện thoại. `frame-sheet` cũ lệch nét.
  - M-49: thanh trên điện thoại.
  - M-52: ngăn kéo thư viện trên điện thoại.
- **Nên có (8 ảnh):**
  - M-40: mực loang khi AI viết.
  - M-44: hoạ tiết đầu chương ở chế độ Đọc.
  - M-53: bìa sách trong thư viện.
  - M-56, M-57, M-60: màn trống "chưa có chương", "chưa có nhân vật", màn lỗi.
  - M-58: nút nhân vật trong bản đồ quan hệ.
  - M-02: ảnh trình cài đặt.
- **Bỏ (18 mục):** app không có phần đó, hoặc CSS / ảnh sẵn có đã đủ.
  - App không có thanh điều hướng dưới, nút nổi, ô tìm kiếm, dấu trang: M-05, M-07, M-46, M-50, M-51.
  - App không có thanh công cụ trên bàn phím: M-55.
  - Lật chương ở chế độ Đọc dùng lại ô chìm 07, dấu kết chương dùng lại `deco/seal`: M-47, M-48.
  - Giấy đọc dùng vân giấy/lụa sẵn có: M-45.
  - Thanh cuộn và menu giữ CSS: M-03, M-04.
  - Icon khay dùng icon app: M-01.
  - Các mục lẻ không cần: M-06, M-39, M-41, M-43, M-54, M-59.
- **Checkbox, radio, công tắc, thanh trượt** (mục E, 🟡): app hiện không có ô nào loại này, nên chưa cần gắn.

---

## Tóm tắt

| Nhóm | ✅ Đang dùng | 🟡 Có, chưa gắn | ❌ Còn thiếu |
|---|---:|---:|---:|
| A. Nền, texture, thương hiệu, icon app | 18 file | — | 2 |
| B. Khung máy tính (trang, panel, thẻ, hộp thoại) | 7 nhóm | — | 2 |
| C. Thanh công cụ viết | 3 nhóm (đợt 07) | — | — |
| D. Nút bấm | 9 nhóm | 1 nhóm (tab thẻ lụa) | 2 |
| E. Ô nhập, điều khiển | 6 nhóm | 4 nhóm (checkbox, radio, công tắc, thanh trượt) | 1 |
| F. Bộ icon nét bút | — | 29 icon | ~31 icon |
| G. Trang trí | 9 file | 4 hiệu ứng fx | 4 |
| H. Chế độ Đọc (ReadingView) | — | — | 5 |
| I. Giao diện điện thoại | 2 nền | — | 8 |
| J. Màn trống, minh hoạ phụ | 1 | — | 5 |
| **Cộng** | **~200 file** | **~50 file** | **60 ảnh gốc cần Codex** |

Số ❌ được tính theo ảnh gốc Codex phải vẽ. Mỗi ảnh gốc thường cho ra 2–10 file sau hậu kỳ (sáng/tối, trạng thái).

---

## A. Nền, texture, thương hiệu, icon app

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Nền sơn thuỷ máy tính | `backgrounds/bg-mountains-{light,dark}-desktop.webp` | Nền sau toàn app | ✅ (đợt 01) |
| Nền sơn thuỷ điện thoại | `backgrounds/bg-mountains-{light,dark}-mobile.webp` | Nền điện thoại | ✅ (đợt 01) |
| Vân giấy / lụa | `textures/tex-rice-paper-light.webp`, `tex-silk-dark.webp` | Nền panel, hộp thoại | ✅ |
| Logo ấn triện | `brand/brand-seal.svg`, `brand-seal-mono.svg` | Cạnh chữ Writree | ✅ |
| Icon app, favicon, splash | `app-icons/*` (8 file) + `assets/icon-only.png`, `splash*.png` | Windows, Android, PWA | ✅ |
| **M-01** Icon khay hệ thống (tray) 16/32 px | — | Electron tray / thanh tác vụ cỡ nhỏ | ❌ ấn triện giản lược, nét to, đọc rõ ở 16 px |
| **M-02** Ảnh cài đặt (installer banner) | — | Trình cài Windows (NSIS sidebar 164×314) | ❌ dải dọc sơn thuỷ + ấn triện, không chữ |

## B. Khung máy tính

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Khung panel | `ui/frames/frame-panel-{sáng,tối}.png` | Panel chung | ✅ |
| Khung trang viết | `ui/frames/frame-page-*` | Trước đây bọc ô viết | ♻️ thay bằng viền vàng đôi vuông (CSS) |
| Viền vàng đôi vuông | CSS | Khung viết giữa, cột trái | 🎨 đã duyệt, giữ |
| Thẻ cột phải (gỗ tử đàn) | `fields/card-board-*`, `card-title-band-*` | Trợ lý AI, Chương này, Truyện, Phím tắt | ✅ |
| Khung hộp thoại, xác nhận, toast | `ui/frames/frame-modal-*`, `frame-confirm-*`, `frame-toast-{normal,error}-*` | Mọi hộp thoại | ✅ |
| Thẻ chọn trong hộp thoại | `ui/frames/frame-card-{normal,hover,selected}-*` | Thẻ lựa chọn | ✅ |
| Bảng thống kê sơn mài | CSS | "Chương này" (từ / kí tự / phút đọc) | 🎨 người dùng đã duyệt, giữ |
| Khung sheet (điện thoại) | `ui/frames/frame-sheet-*` | Bottom sheet | ♻️ lệch nét, làm lại ở **M-42** |
| **M-03** Thanh cuộn | — | Thanh cuộn cột trái/phải, hộp thoại (đang dùng CSS mảnh) | ❌ con chạy dạng thanh trúc/ngọc mảnh dọc 1:8, rãnh lõm sơn mài 1:16 |
| **M-04** Khung menu thả xuống / tooltip | — | Chọn model (ModelPicker), chọn thể loại, tooltip | ❌ tấm lụa sẫm viền kim mảnh, góc vuông, 4:3, lòng trơn |

## C. Thanh công cụ viết

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Dải sơn mài góc vuông | `toolbar/tb-band.webp`, `tb-band-light.webp` | Nền thanh trên (rộng bằng khung viết) | ✅ (đợt 07) |
| Ô chìm dài / vuông | `toolbar/well.webp`, `well-on.webp`, `well-sq.webp`, `well-sq-on.webp` | Nút Serif/Sans/Mono, cỡ chữ, hoàn tác, lưu, toàn màn hình | ✅ (đợt 07) |
| Thanh gỗ, thẻ trúc, ấn lưu, khay, phím cũ | `toolbar/tb-bar-*`, `tb-slip-*`, `tb-seal-save-*`, `tb-tray-*`, `tb-key-*`, `tb-counter-*`, `tb-divider-*` | — | ♻️ thay bằng đợt 07 |

## D. Nút bấm

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Lệnh bài son (nút chính) | `buttons/text/btn-lenh-bai*{trạng thái}` | Tạo truyện, Lưu, Đồng ý; lựa chọn đang chọn | ✅ |
| Cuộn thư (nút phụ) | `buttons/text/btn-cuon-thu*` | Nút phụ ở cột phải, hộp thoại | ✅ |
| Ngọc phù (nút AI) | `buttons/text/btn-ngoc-phu*` | Viết tiếp, Viết tiếp bằng AI | ✅ |
| Ấn son (nút xoá) | `buttons/text/btn-an-son*` | Xoá truyện/chương | ✅ |
| Đai lụa | `buttons/text/btn-dai-lua*` | — | 🟡 chưa có chỗ dùng phù hợp |
| Ngọc bội, hạt châu (nút icon) | `buttons/icon/icon-ngoc-boi*`, `icon-hat-chau*` | Nút + ở cột trái, đóng hộp thoại | ✅ |
| Ấn triện, bát giác, trôn cuộn (nút icon) | `buttons/icon/icon-an-trien*`, `icon-bat-giac*`, `icon-tron-cuon*` | — | 🟡 dự phòng |
| Chip ngọc, rãnh chọn | `buttons/group/chip-ngoc*`, `segment-rail*`, `segment-pick*` | Nhân vật, độ tuổi PG/13+/18+/21+, Viết/Đọc | ✅ |
| Tab thẻ lụa | `buttons/group/tab-the-lua*` | Các tab trong hộp thoại Tạo cảnh, Cài đặt | 🟡 Claude gắn |
| Nút cũ đợt 02 | `ui/buttons/btn-primary*`, `btn-secondary*`, `btn-icon*`, `btn-danger*` | Dự phòng khi nút đợt 04 không vừa | ✅ một phần / ♻️ |
| **M-05** Nút nổi tròn (FAB) | — | Điện thoại: "Viết tiếp bằng AI", "Thêm chương" | ❌ ngọc bội tròn ngọc bích viền kim, 1:1, lòng trơn |
| **M-06** Nút liên kết dạng chữ | — | "Xem thêm", "Mở thư mục" | ❌ gạch chân nét bút lông mảnh, 12:1, lặp ngang được |

## E. Ô nhập, điều khiển

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Ô nhập nhiều dòng / một dòng | `fields/field-area-*`, `field-line-*` (sáng, tối, các trạng thái) | Thông tin truyện, API key, gợi ý AI | ✅ |
| Mũi tên chọn | `fields/field-select-arrow-*` | Ô chọn (22 chỗ) | ✅ |
| Thanh tiến độ | `fields/progress-track-*`, `progress-fill-*`, `progress-cap-*` | Mục tiêu từ của chương | ✅ |
| Ô thống kê | `fields/stat-tile-*` | — | ♻️ bỏ, dùng bảng sơn mài CSS |
| Đánh dấu dòng chọn | `ui/controls/row-mark-*` | Chương đang mở ở cột trái | ✅ |
| Checkbox, radio | `ui/controls/checkbox-*`, `radio-*` | Hộp thoại Tải xuống, Cài đặt | 🟡 Claude gắn |
| Công tắc, thanh trượt | `ui/controls/toggle-*`, `slider-*` | Cài đặt (nếu có) | 🟡 Claude gắn khi có chỗ dùng |
| Gạch chân tab | `ui/controls/tab-underline-*` | — | ♻️ thay bằng tab thẻ lụa |
| **M-07** Ô tìm kiếm có kính lúp | — | Tìm chương / tìm trong truyện (nếu thêm) | ❌ ô một dòng giống `field-line`, đầu trái có ấn tròn nhỏ để đặt icon, 7:1 |

## F. Bộ icon nét bút

App đang dùng **59 icon lucide**. Codex đã vẽ **29 icon** nét bút lông ở `buttons/icons/`, chưa gắn (🟡):

alert, book, brush, check, chevron-down, close, export, eye, eye-off, fullscreen, link, menu, moon, network, plus, read, redo, save, scroll, search, settings, sidebar-left, sidebar-right, sparkles, sun, trash, undo, users. Trong `buttons/icons/` còn file `_sheet.png`, là bảng xem trước, không tính là icon.

**M-08 … M-38: 31 icon còn thiếu (❌)**. Cùng kiểu với 29 icon trên: nét bút lông một màu, nền trong suốt, 1:1, nét dày đều, đọc rõ ở 16 px. Mỗi tên dưới đây là một icon:

| Tên icon (lucide đang thay) | Ý nghĩa trong app |
|---|---|
| `alert-triangle` (AlertTriangle, ShieldAlert) | Cảnh báo |
| `arrow-left-right` | Đổi chỗ / quan hệ hai chiều |
| `arrow-right`, `chevron-left`, `chevron-right`, `chevron-up` | Điều hướng |
| `check-circle` (CheckCircle, CheckCircle2) | Hoàn tất |
| `check-square`, `square` | Ô đánh dấu (nếu không dùng checkbox ảnh) |
| `clapperboard` | Tạo cảnh |
| `copy` | Sao chép |
| `download` | Tải xuống |
| `edit` (Edit2, Edit3, Pencil, PenLine) | Sửa |
| `external-link` | Mở ngoài |
| `file-code`, `file-text` | Xuất TXT / DOCX |
| `flame` | Độ tuổi 18+/21+ |
| `key` | API key |
| `languages` | Ngôn ngữ |
| `layers` | Nhiều lớp / màn |
| `maximize`, `minimize` | Toàn màn hình, thu nhỏ |
| `minus`, `plus-circle` | Bớt / thêm |
| `rotate-ccw` | Làm lại |
| `scaling` | Cỡ chữ |
| `scan-search` | AI thêm thông tin |
| `shield`, `shield-check` | Bảo mật / đã xác thực |
| `sliders` | Thiết lập chương |
| `wand` | Phép thuật AI |

## G. Trang trí

| Asset | Đường dẫn | Dùng ở đâu | Trạng thái |
|---|---|---|---|
| Núi xa, hạc bay | `deco/mountains.webp`, `deco/cranes.webp` | Đáy khung viết, rất mờ | ✅ (đợt 07) |
| Cành đào góc | `deco/branch-corner.webp` | Góc trên phải khung viết | ✅ (đợt 07) |
| Vạch chia ngọc | `deco/divider.webp` | Dưới tiêu đề thẻ, chân trang viết, thư viện | ✅ (đợt 07) |
| Dấu triện nhỏ | `deco/seal.webp` | Cạnh số chữ | ✅ (đợt 07) |
| Cành đào cũ | `ui/ornaments/orn-peach-branch-*` | Đầu hộp thoại | ✅ |
| Vạch chia, mây góc cũ | `ui/ornaments/orn-divider-*`, `orn-cloud-corner-*` | — | ♻️ người dùng chê rối mắt |
| Hiệu ứng fx | `buttons/fx/fx-glow-gold*`, `fx-glow-jade*`, `fx-loading-cloud*`, `fx-sparkle*` | — | 🟡 dùng cho trạng thái đang tải / AI đang viết |
| **M-39** Cảnh nền chế độ tập trung | — | Toàn màn hình (F11) | ❌ sơn thuỷ rất nhạt, giữa trống hoàn toàn, 16:9, bản sáng + tối |
| **M-40** Hoạt hoạ mực loang khi AI viết | — | Chỉ báo "AI đang viết" | ❌ 8 khung hình giọt mực loang nhỏ dần thành vòng, 1:1 mỗi khung, xếp ngang 8:1 |
| **M-41** Đèn lồng nhỏ | — | Góc topbar, trang trí bên cạnh các nút trên cùng | ❌ đèn lồng son treo dây kim, 1:2, nhỏ gọn |
| **M-43** Cánh hoa đào rơi | — | Rắc nhẹ khi lưu xong / hoàn thành chương | ❌ 6 cánh hoa rời, mỗi cánh một ảnh 1:1, góc nghiêng khác nhau |
| **M-44** Hoạ tiết góc tiêu đề chương | — | Hai bên tiêu đề chương ở chế độ Đọc | ❌ xem mục H |

## H. Chế độ Đọc (ReadingView)

Hiện chưa có ảnh riêng; dùng chung nền và khung.

| Mã | Asset | Mô tả cho Codex | Trạng thái |
|---|---|---|---|
| M-44 | Hoạ tiết đầu chương | Một nét mây/sóng ngắn đối xứng kèm viên ngọc giữa, thẳng hàng, 8:1. Bản sáng + tối | ❌ |
| M-45 | Trang giấy đọc | Tờ giấy xuyến ngà (sáng) / lụa mực (tối) có mép xơ nhẹ, 3:4, lòng trơn, lặp dọc được | ❌ |
| M-46 | Dải đánh dấu trang | Dải lụa son treo từ mép trên, đuôi cắt chữ V, 1:6 | ❌ |
| M-47 | Nút lật trang trái/phải | Đầu trục cuộn gỗ có mũi kim chỉ hướng, 1:1, một ảnh (Claude lật) | ❌ |
| M-48 | Dấu kết chương | Ấn triện tròn nhỏ hoa văn trừu tượng, không chữ, 1:1 | ❌ |

## I. Giao diện điện thoại

Hiện điện thoại mới có nền, màu và phần nút chung. Các mảng riêng sau còn thiếu:

| Mã | Asset | Mô tả cho Codex | Trạng thái |
|---|---|---|---|
| M-42 | Khung bottom sheet | Tấm lụa sẫm/giấy ngà, mép trên có tay nắm ngọc nhỏ ở giữa, góc trên vuông, 3:4. Thay `frame-sheet` lệch nét | ❌ |
| M-49 | Thanh trên điện thoại | Dải sơn mài góc vuông như `tb-band`, cao hơn, 8:1, sáng + tối | ❌ |
| M-50 | Thanh điều hướng dưới | Dải gỗ tử đàn góc vuông, chỉ kim mép trên, 8:1 | ❌ |
| M-51 | Ô tab đang chọn (thanh dưới) | Ô chìm son như `well-on`, 1:1 | ❌ |
| M-52 | Ngăn kéo bên (drawer) | Tấm lụa dọc 1:3, viền kim một bên phải | ❌ |
| M-53 | Thẻ truyện trong thư viện | Bìa sách đóng chỉ kiểu cổ (gáy chỉ son, nhãn trống ở giữa), 3:4, 4 màu bìa: lam, lục, son, nâu | ❌ |
| M-54 | Dòng chương | Dải giấy mảnh có ấn tròn nhỏ ở đầu trái làm số thứ tự, 8:1 | ❌ |
| M-55 | Bàn phím thanh công cụ (thanh trên bàn phím) | Dải sơn mài mỏng 12:1 như `tb-band` | ❌ |

## J. Màn trống và minh hoạ phụ

| Asset | Dùng ở đâu | Trạng thái |
|---|---|---|
| `deco/empty.webp` (nghiên, bút, cuộn giấy) | Chưa có truyện | ✅ (đợt 07) |
| `illustrations/ill-empty-scroll-*` | — | ♻️ thay bằng `deco/empty` |
| **M-56** Chưa có chương | Cột trái / màn viết khi truyện trống | ❌ bút lông gác trên giấy trắng, 4:3, nhỏ gọn |
| **M-57** Chưa có nhân vật | Bản đồ quan hệ, Tạo cảnh | ❌ hai chiếc mặt nạ / bóng người cách điệu bằng mực, không mặt chi tiết, 4:3 |
| **M-58** Nút nhân vật trong bản đồ quan hệ | Bản đồ quan hệ | ❌ ngọc bội tròn lòng trơn để đặt tên, 1:1; dây nối là CSS |
| **M-59** Ảnh đại diện nhân vật mặc định | Chip nhân vật, bản đồ quan hệ | ❌ bóng người mực trong khung tròn, 1:1, 3 kiểu (nam, nữ, không rõ) |
| **M-60** Lỗi / mất kết nối | Lỗi API, mất mạng | ❌ cuộn giấy rách nhẹ, mực đổ, 4:3 |

---

## Thứ tự giao đề xuất

1. **Claude gắn ngay, không cần Codex:** 29 icon nét bút, tab thẻ lụa, checkbox/radio, fx đang tải.
2. **Brief 08 (Codex):** 31 icon còn thiếu (M-08…M-38). Một bộ, cùng nét với 29 icon đã có.
3. **Brief 09 (Codex):** chế độ Đọc (M-44…M-48) + màn trống phụ (M-56…M-60).
4. **Brief 10 (Codex):** giao diện điện thoại (M-42, M-49…M-55, M-05).
5. **Brief 11 (Codex):** phần lẻ còn lại (M-01…M-04, M-06, M-07, M-39…M-41, M-43).
6. **Dọn repo:** xoá các file ♻️ sau khi người dùng đồng ý.
