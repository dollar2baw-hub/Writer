# Theme assets Writree · Đợt 01

| Tên file | Kích thước | Dung lượng | Mục đích | Ghi chú |
|---|---:|---:|---|---|
| `backgrounds/bg-mountains-light-desktop.webp` | 2560 × 1440 | 177,856 B | Nền tranh sơn thuỷ sáng cho máy tính. | Núi, thác và lầu các dồn về mép; vùng chữ giữa sáng. |
| `backgrounds/bg-mountains-light-mobile.webp` | 1080 × 1920 | 55,306 B | Nền sáng bố cục dọc cho Android. | Sương rộng ở vùng viết; mỏm núi trên mép. |
| `backgrounds/bg-mountains-dark-desktop.webp` | 2560 × 1440 | 133,022 B | Nền đêm cho máy tính. | Đồng địa hình bản sáng; trăng ở góc trên phải. |
| `backgrounds/bg-mountains-dark-mobile.webp` | 1080 × 1920 | 38,340 B | Nền đêm bố cục dọc cho Android. | Vùng viết tối, núi lam và sương linh quang. |
| `textures/tex-rice-paper-light.webp` | 1024 × 1024 | 3,198 B | Vân giấy xuyến lặp cho panel sáng. | Vân tuần hoàn, độ tương phản thấp. |
| `textures/tex-silk-dark.webp` | 1024 × 1024 | 3,122 B | Vân lụa tối lặp cho panel tối. | Vân tuần hoàn, độ tương phản thấp. |
| `brand/brand-seal.svg` | viewBox 512 × 512 | 503 B | Ấn triện chu sa cho thương hiệu Writree. | Nét núi và bút; SVG vector. |
| `brand/brand-seal-mono.svg` | viewBox 512 × 512 | 508 B | Bản đơn sắc của logo. | Dùng currentColor. |
| `illustrations/ill-empty-scroll-light.webp` | 1200 × 900 | 288,270 B | Minh hoạ màn trống sáng: cuộn trục, hoa đào, núi, bút và nghiên. | WebP có alpha; không có người. |
| `illustrations/ill-empty-scroll-dark.webp` | 1200 × 900 | 185,292 B | Minh hoạ màn trống đêm với linh quang trên cuộn trục. | WebP có alpha; không có người. |
| `app-icons/favicon.svg` | viewBox 64 × 64 | 297 B | Favicon ấn triện. | Nét lớn, rõ ở 16 px. |
| `app-icons/icon-192.png` | 192 × 192 | 1,009 B | Icon app cỡ nhỏ. | Nền giấy, chừa lề khoảng 10%. |
| `app-icons/icon-512.png` | 512 × 512 | 2,892 B | Icon app cỡ lớn. | Nền giấy, chừa lề khoảng 10%. |
| `app-icons/icon-foreground.png` | 1024 × 1024 | 6,611 B | Tiền cảnh icon Android. | Trong suốt; dấu nằm gọn trong vòng tròn 676 px. |
| `app-icons/icon-background.png` | 1024 × 1024 | 568,711 B | Nền icon Android. | Giấy ngà và núi thanh lục nhạt. |
| `app-icons/icon-only.png` | 1024 × 1024 | 516,293 B | Icon hoàn chỉnh cho Windows. | Ghép tiền cảnh lên nền. |
| `app-icons/splash.png` | 2732 × 2732 | 537,161 B | Màn chờ sáng. | Giấy ngà, ấn triện và núi mờ. |
| `app-icons/splash-dark.png` | 2732 × 2732 | 466,876 B | Màn chờ tối. | Đêm mực, trăng, núi lam và ấn triện. |

## Tệp xem trước

`_preview.png` — 1580 × 1646 px, 453,022 B. Mỗi file được trình bày trên cả nền `#F4EFE3` và `#0F1319`.

## Sửa đợt 01b (Claude, 2026-12-07)

Theo `docs/theme-tu-tien/reviews/01-review.md`, Claude đã sửa 11 file:
- `bg-mountains-dark-desktop.webp`: xoá vết khối chữ nhật ở giữa (chuyển sắc mềm, giữ nguyên núi, trăng, lầu các).
- `brand-seal.svg`, `brand-seal-mono.svg`: vẽ lại ấn son (mép sần, vân son không đều, núi hai đỉnh + bút lông + nét sương, viền trong đứt như ấn cổ). Hiệu ứng bằng filter SVG; `id` riêng cho từng file.
- `favicon.svg`: bản giản lược không filter, rõ ở 16 px.
- 7 file PNG trong `app-icons/`: dựng lại từ logo mới; núi tan mềm vào nền, không còn mép cắt. Bản gốc của Codex lưu ở `_source/01-codex-v1/`.

## Lệch khỏi brief

Không có sai khác về danh sách file, kích thước hoặc định dạng.
