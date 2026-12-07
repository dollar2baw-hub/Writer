# Thanh công cụ

PNG RGBA @2x; mỗi họ có hai biến thể theme (`light`, `dark`). Trạng thái được dẫn xuất từ cùng ảnh AI gốc.

| Họ asset | Kích thước | Cắt T-P-D-T | Trạng thái (mỗi theme) | Ghi chú |
|---|---:|---|---|---|
| `tb-bar` | 1200 × 112 | 0-160-0-160 | normal | Gỗ tử đàn, hai đầu bọc đồng chạm mây; lòng trơn. |
| `tb-tray` | 240 × 88 | 28-40-28-40 | normal | Khay gỗ khảm lõm nhẹ, viền kim. |
| `tb-key` | 80 × 80 | — | disabled, hover, normal, on, pressed | Phím ngà vuông, mặt lõm và viền đồng. |
| `tb-slip` | 240 × 80 | 24-56-24-56 | disabled, hover, normal, on, pressed | Thẻ trúc ngang, đầu vát, dây son. |
| `tb-counter` | 96 × 80 | — | normal | Ô số mặt đá mực. |
| `tb-seal-save` | 96 × 96 | — | dirty, disabled, hover, normal, pressed, saved | Ấn triện vuông mặt son. |
| `tb-divider` | 16 × 80 | — | normal | Vạch ngăn như cán bút lông. |

## Màu chữ gợi ý

- **light:** `#3A281B` trên bề mặt giấy/ngà; `#5A321C` trên gỗ hoặc son nhạt.
- **dark:** `#F1E7D2` trên nền xanh mực/gỗ tối; `#F6D98B` cho nhãn nhấn trên son.
- Giữ chữ trong lòng phẳng; kiểm tra tương phản theo màu bề mặt thực tế khi tích hợp.

## Lệch khỏi brief

- Không ghi nhận lệch về danh sách, kích thước canvas hay số cắt.
- Trạng thái `on` của `tb-key` cũng được xuất theo danh sách trạng thái của họ; dùng khi cần biểu diễn nút bật.

## Prompt

Ảnh nguồn được tạo bằng AI; ảnh cutout trong `_source/` là bản tách nền dùng để dựng asset. Prompt theo từng họ:

### `tb-bar`

AI image: long dark rosewood writing-desk rail, thin gold top inlay, ornate bronze cloud-carved end caps, calm uninterrupted center, transparent background, no text.

### `tb-tray`

AI image: shallow inset rosewood writing tray with fine brass inlay, restrained cloud details, quiet center, transparent background, no text.

### `tb-key`

AI image: small square ivory writing key, softly rounded carved edge, recessed face, bronze rim, subtle material texture, transparent background, no text.

### `tb-slip`

AI image: horizontal bamboo writing slip, tapered ends, subtle bamboo grain, small vermilion tie at left, blank calm center, transparent background, no text.

### `tb-counter`

AI image: flattened inkstone counter, smooth dark ink face with carved warm stone edge, centered, transparent background, no text.

### `tb-seal-save`

AI image: compact square vermilion seal block with gilt carved rim, lacquered seal face, transparent background, no text.

### `tb-divider`

AI image: slender vertical calligraphy brush handle used as divider, warm bamboo and brass detail, transparent background.

## Bằng chứng

- `_mock.png`: ghép thử giao diện sáng/tối theo brief.
- `_preview.png`: xem toàn bộ asset/trạng thái trên hai theme.
- `_stretch-test.png`: kiểm tra 9-slice ở các độ rộng mẫu.
