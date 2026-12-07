# Ô nhập, thẻ và thống kê

PNG RGBA @2x; mỗi họ có hai biến thể theme (`light`, `dark`). Trạng thái được dẫn xuất từ cùng ảnh AI gốc.

| Họ asset | Kích thước | Cắt T-P-D-T | Trạng thái (mỗi theme) | Ghi chú |
|---|---:|---|---|---|
| `field-area` | 320 × 200 | 40-40-40-40 | disabled, focus, hover, normal | Khung gỗ viền kim, góc đồng; lòng giấy ngà / lụa xanh mực. |
| `field-line` | 280 × 88 | 28-40-28-40 | disabled, error, focus, hover, normal | Bản một dòng của khung giấy. |
| `field-select-arrow` | 48 × 48 | — | disabled, normal | Hạt đồng hình mây. |
| `card-board` | 400 × 400 | 72-56-56-56 | normal | Bảng gỗ treo, khung kép và góc khảm mây. |
| `card-title-band` | 480 × 72 | 0-120-0-120 | normal | Dải tiêu đề lụa son / lam thẫm, hai đầu cuộn. |
| `stat-tile` | 160 × 176 | 48-36-36-36 | normal | Thẻ ngọc nhạt viền kim, nút mây trên đỉnh. |
| `progress-track` | 480 × 40 | 0-48-0-48 | normal | Rãnh trúc bổ đôi, lòng tối. |
| `progress-fill` | 480 × 40 | 0-24-0-24 | normal | Dòng mực ngọc phát sáng nhẹ. |
| `progress-cap` | 48 × 48 | — | normal | Hạt châu sáng. |

## Màu chữ gợi ý

- **light:** `#3A281B` trên bề mặt giấy/ngà; `#5A321C` trên gỗ hoặc son nhạt.
- **dark:** `#F1E7D2` trên nền xanh mực/gỗ tối; `#F6D98B` cho nhãn nhấn trên son.
- Giữ chữ trong lòng phẳng; kiểm tra tương phản theo màu bề mặt thực tế khi tích hợp.

## Lệch khỏi brief

- Không ghi nhận lệch về danh sách, kích thước canvas hay số cắt.
- Trạng thái `on` của `tb-key` cũng được xuất theo danh sách trạng thái của họ; dùng khi cần biểu diễn nút bật.

## Prompt

Ảnh nguồn được tạo bằng AI; ảnh cutout trong `_source/` là bản tách nền dùng để dựng asset. Prompt theo từng họ:

### `field-area`

AI image: ornate rectangular xuan paper writing area in a thin wood and gold frame, four bronze cloud corner guards, quiet textured writing surface, transparent background, no text.

### `field-line`

AI image: single-line xuan paper field, thin wood and gold frame, four bronze corner guards, quiet center, transparent background, no text.

### `field-select-arrow`

AI image: small bronze cloud-shaped bead for a dropdown, sculpted metal with clear silhouette, transparent background.

### `card-board`

AI image: hanging rosewood notice board, double wood and gold frame, cloud inlay corners and two small bronze hanging hooks, calm center, transparent background, no text.

### `card-title-band`

AI image: horizontal deep vermilion and blue silk title band, rolled ornamental ends, blank center, transparent background, no text.

### `stat-tile`

AI image: upright pale jade tally tile with gold edge and small cloud knob at top, quiet face for statistics, transparent background, no text.

### `progress-track`

AI image: split bamboo progress channel, dark inner groove, clean horizontal ends, transparent background, no text.

### `progress-fill`

AI image: continuous horizontal stream of softly glowing jade ink, even repeatable center and clean ends, transparent background, no text.

### `progress-cap`

AI image: luminous jade pearl with restrained gold rim, centered, transparent background.

## Bằng chứng

- `_mock.png`: ghép thử giao diện sáng/tối theo brief.
- `_preview.png`: xem toàn bộ asset/trạng thái trên hai theme.
- `_stretch-test.png`: kiểm tra 9-slice ở các độ rộng mẫu.
