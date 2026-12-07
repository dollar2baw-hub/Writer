# Bàn giao 01 cho Codex — Bộ hình ảnh nền tảng

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nhánh làm việc:** `codex/theme-assets-01` → mở PR vào `main`
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) — mục 4 (quy ước asset), mục 5 (bảng màu), mục 6 (nguyên tắc thẩm mỹ)

## 1. Bối cảnh

InkBound là app viết tiểu thuyết (tiếng Việt/Anh) có chế độ sáng và tối. Ta đổi toàn bộ giao diện sang chủ đề **tu tiên / tiên hiệp Trung Hoa**, phong cách **tranh thuỷ mặc có màu** (thanh lục sơn thuỷ): núi xanh lam và lục khoáng, sương trắng ngà, mây cuộn, thác nước, cây tùng, thấp thoáng lầu các trên đỉnh núi, điểm chu sa và kim nhũ. Không đen trắng.

Hình nền nằm **sau** giao diện chữ dày đặc (thanh công cụ, danh sách chương, trình soạn thảo), nên nó phải đẹp nhưng **yên lặng**: vùng giữa nhạt, chi tiết dồn ra mép.

Đợt này chỉ làm phần nền tảng. Viền modal, icon, hoạ tiết trang trí để đợt sau.

## 2. Danh sách asset

Tất cả đặt trong `public/assets/theme/` theo đúng thư mục con và tên file dưới đây.

### A. Hình nền chính (4 file) — `backgrounds/`

| File | Kích thước (px) | Nội dung |
|---|---|---|
| `bg-mountains-light-desktop.webp` | 2560 × 1440 | Ban ngày. Dãy núi thanh lục ở 1/3 dưới và hai bên, sương trắng ngà dày ở giữa, mây trôi ngang. Một lầu các nhỏ trên đỉnh núi bên phải, thác nước mảnh bên trái. Vài cánh chim hạc rất nhỏ phía xa. Nền giấy `#F3EBDD`. |
| `bg-mountains-light-mobile.webp` | 1080 × 1920 | Cùng cảnh, bố cục dọc: núi ở 1/4 dưới, một mỏm núi nhô từ mép trên. Vùng giữa (khoảng 15%–75% chiều cao) gần như chỉ có sương. |
| `bg-mountains-dark-desktop.webp` | 2560 × 1440 | Ban đêm, cùng địa hình với bản sáng (để chuyển sáng/tối không bị "nhảy cảnh"). Trăng tròn góc trên phải toả quầng nhạt, núi lam đêm `#4F7FA3` chìm vào nền `#12171C`, sương phát sáng nhẹ màu `#6FC2B0` ở chân núi. |
| `bg-mountains-dark-mobile.webp` | 1080 × 1920 | Bản tối của bố cục dọc. |

**Yêu cầu riêng cho nhóm A:**
- Vùng an toàn cho nội dung: hình chữ nhật giữa chiếm ~60% chiều rộng × ~70% chiều cao. Trong vùng này độ sáng gần như đồng đều (bản sáng: không tối hơn `#E6D8BF`; bản tối: không sáng hơn `#1E2730`).
- Mép hình có thể bị cắt khi màn hình khác tỉ lệ (code dùng `background-size: cover`), nên không đặt chi tiết quan trọng sát mép.

### B. Texture lặp (2 file) — `textures/`

| File | Kích thước | Nội dung |
|---|---|---|
| `tex-rice-paper-light.webp` | 1024 × 1024, **lặp liền mạch** | Vân giấy xuyến: sợi giấy mảnh, lốm đốm rất nhẹ, tông `#F3EBDD`–`#E6D8BF`. Dùng làm nền panel/thẻ ở chế độ sáng. |
| `tex-silk-dark.webp` | 1024 × 1024, **lặp liền mạch** | Vân lụa tối: thớ dệt rất mờ, tông `#1B232B`–`#12171C`. Dùng làm nền panel ở chế độ tối. |

Texture phải **rất nhạt** (độ lệch sáng giữa điểm sáng nhất và tối nhất ≤ ~8%) để chữ đặt lên vẫn rõ. Ghép 2×2 không thấy đường nối.

### C. Thương hiệu (2 file) — `brand/`

| File | Kích thước | Nội dung |
|---|---|---|
| `brand-seal.svg` | viewBox 512 × 512 | Ấn triện vuông màu chu sa `#B8432F`, mép như dấu đóng trên giấy (hơi loang, có chỗ mực không đều). Bên trong là hoạ tiết trừu tượng: một ngòi bút lông và ngọn núi cách điệu. **Không chữ.** Dùng làm logo cạnh chữ "InkBound". |
| `brand-seal-mono.svg` | viewBox 512 × 512 | Cùng hình nhưng một màu `currentColor` để code tô màu tuỳ ý. |

Phải nhận ra được ở 24 × 24 px (kiểm tra bằng cách thu nhỏ).

### D. Minh hoạ màn trống (2 file) — `illustrations/`

Hiển thị khi người dùng chưa có truyện nào, phía trên tiêu đề và nút "Tạo truyện mới".

| File | Kích thước | Nội dung |
|---|---|---|
| `ill-empty-scroll-light.webp` | 1200 × 900, **nền trong suốt** | Một cuộn trục (quyển trục) đang mở ra trên mỏm đá giữa mây, bên cạnh là bút lông và nghiên mực; vài cánh hoa đào bay. Tông thanh lục + chu sa + kim nhũ, mép tan vào sương trong suốt. |
| `ill-empty-scroll-dark.webp` | 1200 × 900, **nền trong suốt** | Cùng cảnh dưới ánh trăng, cuộn trục phát ánh linh quang `#6FC2B0` nhẹ. |

Không có người trong hình (để tránh phải khớp nhân vật của từng truyện). Mép trong suốt mềm, không viền trắng.

### E. Favicon (3 file) — `app-icons/`

| File | Kích thước | Nội dung |
|---|---|---|
| `favicon.svg` | viewBox 64 × 64 | Ấn triện chu sa đơn giản hoá từ `brand-seal.svg`, nhìn rõ ở 16 × 16. |
| `icon-192.png` | 192 × 192 | Ấn triện trên nền giấy `#F3EBDD`, chừa lề ~10%. |
| `icon-512.png` | 512 × 512 | Như trên. |

## 3. Gợi ý khi tạo hình

- Từ khoá phong cách: *Chinese blue-green landscape painting (qinglu shanshui), mineral pigments azurite and malachite, ink wash on rice paper, soft mist, generous negative space, subtle gold accents, cinnabar red details, no text, no calligraphy, no signature, no watermark*.
- Bản sáng và bản tối nên tạo từ cùng một bố cục gốc (cùng phác thảo núi), chỉ đổi giờ trong ngày.
- Xuất WebP chất lượng ~80. Nếu quá ngân sách dung lượng, giảm chất lượng hoặc làm mờ nhẹ vùng sương trước khi giảm kích thước.
- Tối ưu SVG bằng SVGO; giữ `viewBox`, bỏ `width`/`height` cứng.

## 4. Nộp bài

1. Thêm toàn bộ 13 file vào đúng thư mục.
2. Tạo `public/assets/theme/MANIFEST.md` dạng bảng: `Tên file | Kích thước | Dung lượng | Mục đích | Ghi chú`.
3. Mở PR từ `codex/theme-assets-01` vào `main`, tiêu đề `Theme assets 01: bộ hình ảnh nền tảng tu tiên`. Mô tả PR gồm: danh sách file, ảnh xem trước (nếu được), và điểm nào lệch khỏi brief (nếu có) kèm lý do.
4. Không sửa file nào ngoài `public/assets/theme/`.

## 5. Tiêu chí nghiệm thu (Claude sẽ kiểm tra từng mục)

- [ ] Đủ 13 file, đúng tên, đúng thư mục, đúng định dạng.
- [ ] Đúng kích thước pixel / viewBox như bảng.
- [ ] Trong ngân sách dung lượng (PHAN-CONG.md mục 4) và tổng ≤ 3 MB.
- [ ] Có màu theo bảng màu thanh lục sơn thuỷ; không bị xám đơn sắc.
- [ ] Không có chữ, chữ Hán, chữ ký, watermark trong bất kỳ hình nào.
- [ ] Hình nền: chữ thân bài màu `#2B2A28` (sáng) / `#E9E1D0` (tối) đặt ở vùng giữa đạt tương phản ≥ 4.5:1 (Claude đo trên giao diện thật).
- [ ] Bản sáng và tối cùng địa hình, chuyển qua lại không "nhảy cảnh".
- [ ] Texture ghép 2×2 không thấy đường nối.
- [ ] Minh hoạ trong suốt sạch, không viền trắng khi đặt lên nền tối.
- [ ] Ấn triện nhận ra được ở 24 px; favicon rõ ở 16 px.
- [ ] SVG không nhúng ảnh raster; bản `mono` dùng `currentColor`.
- [ ] Có `MANIFEST.md` đầy đủ.

## 6. Claude làm song song trong lúc chờ

Để không ai phải chờ ai, trong đợt này Claude sẽ:
- Đưa bảng màu vào `src/index.css` thành design token (Tailwind v4 `@theme`) và thay dần màu `neutral`/`amber` viết cứng trong component.
- Đổi font sang loại có đủ dấu tiếng Việt (thay Cinzel cho tiêu đề).
- Dựng sẵn chỗ gắn hình nền/texture/minh hoạ với placeholder gradient, để khi asset về chỉ cần trỏ đường dẫn.

Có câu hỏi về brief: ghi vào mô tả PR hoặc hỏi lại trước khi làm phần còn mơ hồ.
