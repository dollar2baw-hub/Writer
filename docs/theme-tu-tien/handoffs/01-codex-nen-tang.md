# Bàn giao 01 cho Codex — Bộ hình ảnh nền tảng

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** thư mục dự án `D:\App\Write` trên máy người dùng. Chỉ lưu file, **không** commit, không đổi nhánh git.
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) — mục 4 (quy ước asset), mục 5 (bảng màu), mục 6 (nguyên tắc thẩm mỹ)

## 1. Bối cảnh

Writree là app viết tiểu thuyết (tiếng Việt/Anh) chạy trên máy tính (Windows, giao diện 3 cột: thư viện truyện, trang viết, trợ lý AI) và điện thoại Android, có chế độ sáng và tối. Ta đổi toàn bộ giao diện sang chủ đề **tu tiên / tiên hiệp Trung Hoa**, phong cách **tranh thuỷ mặc có màu** (thanh lục sơn thuỷ): núi xanh lam và lục khoáng, sương trắng ngà, mây cuộn, thác nước, cây tùng, thấp thoáng lầu các trên đỉnh núi, điểm chu sa và kim nhũ. Không đen trắng.

Hình nền nằm **sau** giao diện chữ dày đặc (thanh công cụ, danh sách chương, trình soạn thảo), nên nó phải đẹp nhưng **yên lặng**: vùng giữa nhạt, chi tiết dồn ra mép.

**Làm lại từ đầu.** Bộ hình thuỷ mặc đơn sắc trước đây (`assets/thuy-mac/`, brief `docs/codex-ui-thuy-mac.md` và `docs/codex-ui-kit.md`) đã bị loại vì không có màu. Không dùng lại, không chỉnh sửa và không xoá các file đó; Claude sẽ tự gỡ chúng khỏi app. Đợt 2 (UI kit) của brief cũ cũng dừng.

Ảnh `docs/ref/ui-mau-tien-hiep.webp` do người dùng đưa vào cho thấy cảm giác họ thích: có màu, viền kim nhũ, hoa đào, núi lam. Chỉ dùng để tham khảo không khí và màu, không sao chép.

Đợt này chỉ làm phần nền tảng. Viền hộp thoại, icon, hoạ tiết trang trí để đợt sau.

## 2. Danh sách asset

Tất cả đặt trong `public/assets/theme/` theo đúng thư mục con và tên file dưới đây.

### A. Hình nền chính (4 file) — `backgrounds/`

| File | Kích thước (px) | Nội dung |
|---|---|---|
| `bg-mountains-light-desktop.webp` | 2560 × 1440 | Ban ngày. Dãy núi thanh lục ở 1/3 dưới và hai bên, sương trắng ngà dày ở giữa, mây trôi ngang. Một lầu các nhỏ trên đỉnh núi bên phải, thác nước mảnh bên trái. Vài cánh chim hạc rất nhỏ phía xa. Nền giấy `#F4EFE3`. |
| `bg-mountains-light-mobile.webp` | 1080 × 1920 | Cùng cảnh, bố cục dọc: núi ở 1/4 dưới, một mỏm núi nhô từ mép trên. Vùng giữa (khoảng 15%–75% chiều cao) gần như chỉ có sương. |
| `bg-mountains-dark-desktop.webp` | 2560 × 1440 | Ban đêm, cùng địa hình với bản sáng (để chuyển sáng/tối không bị "nhảy cảnh"). Trăng tròn góc trên phải toả quầng nhạt, núi lam đêm `#4F7FA3` chìm vào nền `#0F1319`, sương phát sáng nhẹ màu `#6FC2B0` ở chân núi. |
| `bg-mountains-dark-mobile.webp` | 1080 × 1920 | Bản tối của bố cục dọc. |

**Yêu cầu riêng cho nhóm A:**
- Vùng an toàn cho nội dung: hình chữ nhật giữa chiếm ~60% chiều rộng × ~70% chiều cao. Trong vùng này độ sáng gần như đồng đều (bản sáng: không tối hơn `#E6DFCF`; bản tối: không sáng hơn `#1E2730`).
- Mép hình có thể bị cắt khi màn hình khác tỉ lệ (code dùng `background-size: cover`), nên không đặt chi tiết quan trọng sát mép.

### B. Texture lặp (2 file) — `textures/`

| File | Kích thước | Nội dung |
|---|---|---|
| `tex-rice-paper-light.webp` | 1024 × 1024, **lặp liền mạch** | Vân giấy xuyến: sợi giấy mảnh, lốm đốm rất nhẹ, tông `#F4EFE3`–`#E6DFCF`. Dùng làm nền panel/thẻ ở chế độ sáng. |
| `tex-silk-dark.webp` | 1024 × 1024, **lặp liền mạch** | Vân lụa tối: thớ dệt rất mờ, tông `#191F29`–`#0F1319`. Dùng làm nền panel ở chế độ tối. |

Texture phải **rất nhạt** (độ lệch sáng giữa điểm sáng nhất và tối nhất ≤ ~8%) để chữ đặt lên vẫn rõ. Ghép 2×2 không thấy đường nối.

### C. Thương hiệu (2 file) — `brand/`

| File | Kích thước | Nội dung |
|---|---|---|
| `brand-seal.svg` | viewBox 512 × 512 | Ấn triện vuông màu chu sa `#B8432F`, mép như dấu đóng trên giấy (hơi loang, có chỗ mực không đều). Bên trong là hoạ tiết trừu tượng: một ngòi bút lông và ngọn núi cách điệu. **Không chữ.** Dùng làm logo cạnh chữ "Writree". |
| `brand-seal-mono.svg` | viewBox 512 × 512 | Cùng hình nhưng một màu `currentColor` để code tô màu tuỳ ý. |

Phải nhận ra được ở 24 × 24 px (kiểm tra bằng cách thu nhỏ).

### D. Minh hoạ màn trống (2 file) — `illustrations/`

Hiển thị khi người dùng chưa có truyện nào, phía trên tiêu đề và nút "Tạo truyện mới".

| File | Kích thước | Nội dung |
|---|---|---|
| `ill-empty-scroll-light.webp` | 1200 × 900, **nền trong suốt** | Một cuộn trục (quyển trục) đang mở ra trên mỏm đá giữa mây, bên cạnh là bút lông và nghiên mực; vài cánh hoa đào bay. Tông thanh lục + chu sa + kim nhũ, mép tan vào sương trong suốt. |
| `ill-empty-scroll-dark.webp` | 1200 × 900, **nền trong suốt** | Cùng cảnh dưới ánh trăng, cuộn trục phát ánh linh quang `#6FC2B0` nhẹ. |

Không có người trong hình (để tránh phải khớp nhân vật của từng truyện). Mép trong suốt mềm, không viền trắng.

### E. Icon app và màn chờ (8 file) — `app-icons/`

Thay icon và màn chờ hiện tại của app (Claude sẽ chép sang thư mục `assets/` gốc khi tích hợp; Codex không sửa `assets/` gốc).

| File | Kích thước | Nội dung |
|---|---|---|
| `favicon.svg` | viewBox 64 × 64 | Ấn triện chu sa đơn giản hoá từ `brand-seal.svg`, nhìn rõ ở 16 × 16. |
| `icon-192.png` | 192 × 192 | Ấn triện trên nền giấy `#F4EFE3`, chừa lề ~10%. |
| `icon-512.png` | 512 × 512 | Như trên. |
| `icon-foreground.png` | 1024 × 1024, **nền trong suốt** | Ấn triện (tiền cảnh icon Android). Toàn bộ hình nằm trong vòng tròn đường kính 676 px ở giữa, vì phần ngoài có thể bị cắt. |
| `icon-background.png` | 1024 × 1024, đục | Nền icon: giấy `#F4EFE3` với núi thanh lục rất nhạt ở nửa dưới, không có chi tiết sát mép. |
| `icon-only.png` | 1024 × 1024, đục | Ghép `icon-foreground` lên `icon-background`. Dùng cho icon Windows. |
| `splash.png` | 2732 × 2732, đục | Màn chờ bản sáng: giấy `#F4EFE3`, ấn triện ở giữa, núi thanh lục và sương ở dưới. Mọi chi tiết quan trọng nằm trong vùng 1200 × 1200 ở giữa (các cạnh bị cắt trên nhiều màn hình). |
| `splash-dark.png` | 2732 × 2732, đục | Màn chờ bản tối: nền `#0F1319`, núi lam đêm, trăng nhạt, ấn chu sa giữ nguyên màu. Bố cục như bản sáng. |

## 3. Gợi ý khi tạo hình

- Từ khoá phong cách: *Chinese blue-green landscape painting (qinglu shanshui), mineral pigments azurite and malachite, ink wash on rice paper, soft mist, generous negative space, subtle gold accents, cinnabar red details, no text, no calligraphy, no signature, no watermark*.
- Bản sáng và bản tối nên tạo từ cùng một bố cục gốc (cùng phác thảo núi), chỉ đổi giờ trong ngày.
- Xuất WebP chất lượng ~80. Nếu quá ngân sách dung lượng, giảm chất lượng hoặc làm mờ nhẹ vùng sương trước khi giảm kích thước.
- Tối ưu SVG bằng SVGO; giữ `viewBox`, bỏ `width`/`height` cứng.

## 4. Nộp bài

1. Lưu toàn bộ 18 file vào đúng thư mục con trong `D:\App\Write\public\assets\theme\` (tạo thư mục nếu chưa có).
2. Tạo `public/assets/theme/MANIFEST.md` dạng bảng: `Tên file | Kích thước | Dung lượng | Mục đích | Ghi chú`, kèm mục "Lệch khỏi brief" (nếu có) và lý do.
3. Tạo `public/assets/theme/_preview.png`: đặt từng file lên nền `#F4EFE3` và `#0F1319` để soát nhanh.
4. Không sửa, xoá hay commit file nào ngoài `public/assets/theme/`. Xong thì báo người dùng để Claude kiểm tra.

## 5. Tiêu chí nghiệm thu (Claude sẽ kiểm tra từng mục)

- [ ] Đủ 18 file, đúng tên, đúng thư mục, đúng định dạng.
- [ ] Đúng kích thước pixel / viewBox như bảng.
- [ ] Trong ngân sách dung lượng (PHAN-CONG.md mục 4).
- [ ] Có màu theo bảng màu thanh lục sơn thuỷ; không bị xám đơn sắc.
- [ ] Không có chữ, chữ Hán, chữ ký, watermark trong bất kỳ hình nào.
- [ ] Hình nền: chữ thân bài màu `#2B2A28` (sáng) / `#E6E1D5` (tối) đặt ở vùng giữa đạt tương phản ≥ 4.5:1 (Claude đo trên giao diện thật).
- [ ] Bản sáng và tối cùng địa hình, chuyển qua lại không "nhảy cảnh".
- [ ] Texture ghép 2×2 không thấy đường nối.
- [ ] Minh hoạ trong suốt sạch, không viền trắng khi đặt lên nền tối.
- [ ] Ấn triện nhận ra được ở 24 px; favicon rõ ở 16 px; icon Android nằm gọn trong vòng tròn 676 px.
- [ ] SVG không nhúng ảnh raster; bản `mono` dùng `currentColor`.
- [ ] Có `MANIFEST.md` và `_preview.png` đầy đủ.
- [ ] Không có file nào trong bộ cũ `assets/thuy-mac/` bị dùng lại hay bị sửa.

## 6. Claude làm song song trong lúc chờ

- Chuyển bảng màu `html.writree` trong `src/desktop/desktop.css` sang palette thanh lục sơn thuỷ (PHAN-CONG.md mục 5).
- Gỡ bộ đơn sắc cũ (`src/theme/thuyMac.css`, `src/assets/thuy-mac/`) khỏi code.
- Dựng sẵn chỗ gắn hình nền/texture/minh hoạ/logo với placeholder gradient, để khi asset về chỉ cần trỏ đường dẫn.

Có câu hỏi về brief: ghi vào `MANIFEST.md` hoặc hỏi người dùng trước khi làm phần còn mơ hồ.
