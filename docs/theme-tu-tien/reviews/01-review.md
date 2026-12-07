# Nghiệm thu đợt 01: bộ hình ảnh nền tảng

- **Người kiểm tra:** Claude · **Ngày:** 2026-12-07
- **Brief:** [`../handoffs/01-codex-nen-tang.md`](../handoffs/01-codex-nen-tang.md)
- **Kết quả chung:** 7/18 đạt, 11/18 cần sửa → **Claude đã tự sửa cả 11 file theo yêu cầu của người dùng** (xem mục cuối); hiện 18/18 đạt.
- Lúc nộp: 7/18 đạt, 11/18 cần sửa. Màu sắc đúng hướng thanh lục sơn thuỷ; lỗi chủ yếu là ghép ảnh lộ khung và logo ấn triện quá "vector".

## Đã đo

- Đủ 18 file, đúng tên, đúng thư mục, đúng kích thước và định dạng. Mọi file trong ngân sách dung lượng.
- Tương phản chữ thân bài ở vùng giữa 4 hình nền: thấp nhất 10.7:1 (yêu cầu ≥ 4.5:1).
- Minh hoạ: 4 góc alpha = 0, không viền trắng khi đặt lên nền `#0F1319`.
- Texture: ghép 2×2 không thấy đường nối.

## Từng file

| File | Kết quả | Ghi chú |
|---|---|---|
| `backgrounds/bg-mountains-light-desktop.webp` | ✅ | Rất đẹp: núi thanh lục, kim nhũ, hoa đào, lầu các, hạc; vùng giữa yên. |
| `backgrounds/bg-mountains-light-mobile.webp` | ✅ | |
| `backgrounds/bg-mountains-dark-desktop.webp` | 🔁 | Vùng giữa là một **khối chữ nhật tối dán đè**, lộ mép trái/phải/dưới (thấy rõ quanh x≈500 và x≈2080, y≈1230). Cần chuyển sắc mềm từ vùng giữa ra núi, không có cạnh. Giữ nguyên phần núi, trăng, lầu các. |
| `backgrounds/bg-mountains-dark-mobile.webp` | ✅ | Hơi tối, chấp nhận. |
| `textures/tex-rice-paper-light.webp` | ✅ | Gần như phẳng (vân là nhiễu ô vuông rất mờ, không thấy sợi giấy). Dùng được; nếu tiện thì làm lại bằng sợi giấy thật, không bắt buộc. |
| `textures/tex-silk-dark.webp` | ✅ | Như trên. |
| `brand/brand-seal.svg` | 🔁 | Hình học quá: khối đa giác phẳng + đường thẳng, nhìn giống **icon biểu đồ chứng khoán** hơn là ấn son. Brief yêu cầu mép như dấu đóng trên giấy (loang, mực không đều) và núi + bút lông cách điệu. Làm lại: mép ấn sần, lòng ấn có vân son không đều, núi vẽ bằng nét mềm (2–3 đỉnh), bút lông nhận ra được. Vẫn phải rõ ở 24 px. |
| `brand/brand-seal-mono.svg` | 🔁 | Làm lại theo bản màu mới. Đặt `id` của mask khác với bản màu (vd `seal-cut-mono`) để hai SVG dùng chung một trang không đụng nhau. |
| `illustrations/ill-empty-scroll-light.webp` | ✅ | Rất đẹp, đúng tông. Mép cắt hơi "sticker" thay vì tan vào sương, chấp nhận. |
| `illustrations/ill-empty-scroll-dark.webp` | ✅ | |
| `app-icons/favicon.svg` | 🔁 | Theo logo mới. |
| `app-icons/icon-192.png` | 🔁 | Theo logo mới. |
| `app-icons/icon-512.png` | 🔁 | Theo logo mới. |
| `app-icons/icon-foreground.png` | 🔁 | Theo logo mới. |
| `app-icons/icon-background.png` | 🔁 | Dải núi là một mảnh ảnh dán vào, **mép trên cắt ngang thẳng** (y≈440). Núi phải tan dần vào giấy, không có cạnh. |
| `app-icons/icon-only.png` | 🔁 | Ghép lại từ foreground + background mới. |
| `app-icons/splash.png` | 🔁 | Mảnh núi dán vào lệch phải, **cạnh phải và cạnh trên cắt thẳng** (x≈2280). Cần cảnh núi trải hết bề ngang, chân tan vào giấy; chi tiết chính vẫn trong vùng 1200 × 1200 ở giữa. |
| `app-icons/splash-dark.png` | 🔁 | Cùng lỗi như bản sáng, thêm **khung vuông quanh trăng** và trăng dính sát logo. Đưa trăng lên cao, cách xa ấn. |

## Việc cần làm (đợt 01b) — đã xong, do Claude làm

1. Sửa `bg-mountains-dark-desktop.webp`.
2. Làm lại `brand-seal.svg` + `brand-seal-mono.svg`, rồi dựng lại toàn bộ 8 file `app-icons/` từ logo mới.
3. Khi dựng `icon-background`, `splash`, `splash-dark`: không dán mảnh ảnh hình chữ nhật; mọi cảnh núi phải tan mềm vào nền.
4. Ghi đè đúng tên file cũ, cập nhật `MANIFEST.md` và `_preview.png`. Không đụng 7 file đã đạt.

## Kết quả sửa (Claude, 2026-12-07)

- Nền tối máy tính: chuyển sắc mềm quanh mép khối giữa, giữ chi tiết núi/trăng/lầu các/hạc.
- Ấn triện: vẽ lại bằng SVG (filter `feTurbulence` cho mép sần và vân son), núi hai đỉnh + bút lông + nét sương + viền trong đứt. Favicon là bản giản lược không filter.
- Icon app và màn chờ: dựng lại từ logo mới, núi lấy từ hình nền đã đạt và cho tan mềm vào nền; tiền cảnh icon Android nằm trong bán kính 304 px (giới hạn 338).
- Bản gốc của Codex: `public/assets/theme/_source/01-codex-v1/` trên máy.
