# Nâng cấp giao diện: chủ đề Tu Tiên / Tiên Hiệp — Phân công công việc

> Phong cách: **tranh thuỷ mặc có màu** (gần với *thanh lục sơn thuỷ* — núi xanh lam/lục, sương trắng, điểm chu sa và kim nhũ), **không** đen trắng.
> Mục tiêu: app viết truyện InkBound mang cảm giác "mở một cuộn trục tiên giới" nhưng vẫn dễ đọc, dễ viết, nhẹ trên điện thoại.

## 1. Vai trò

| Ai | Vai trò | Phạm vi |
|---|---|---|
| **Claude** | Giám sát + toàn bộ code | Lên kế hoạch, viết brief bàn giao, review & nghiệm thu asset, tích hợp asset vào code, design token (màu, font, bo góc, đổ bóng), sửa component, kiểm tra hiệu năng, mobile, sáng/tối |
| **Codex** | Toàn bộ phần hình ảnh | Hình nền, texture giấy/lụa, minh hoạ, logo/ấn triện, hoạ tiết trang trí (mây, sóng, viền cuộn trục), bộ icon, app icon/favicon |
| **Người dùng (OmaGah)** | Duyệt cuối | Chọn phương án khi có nhiều bản, duyệt PR, quyết định hướng thẩm mỹ |

**Ranh giới rõ ràng:**
- Codex **không** sửa file trong `src/`, `index.html`, `vite.config.ts`, `package.json`. Chỉ thêm/sửa file trong `public/assets/theme/` và file `MANIFEST.md` của thư mục đó.
- Claude **không** tự vẽ asset raster. Nếu cần asset tạm để code trước, Claude dùng CSS gradient/placeholder và ghi rõ `TODO(codex)` trong code.
- Chữ (tên app, nhãn nút, tiêu đề) **luôn do code render**, không vẽ chữ vào hình (để đổi ngôn ngữ Việt/Anh và giữ chữ sắc nét).

## 2. Hiện trạng code (Claude đã đọc repo)

- React 19 + Vite + Tailwind CSS v4, icon dùng `lucide-react`, animation dùng `motion`.
- Chưa có thư mục `public/` và chưa có hình ảnh nào; giao diện hiện tại toàn màu `neutral` + `amber`/`rose` viết thẳng trong class Tailwind ở từng component.
- Chế độ sáng/tối điều khiển bằng `themeMode` (`'light' | 'dark'`) và biến `isLight` ở mỗi component.
- Các màn chính: `Topbar`, `SidebarLeft`, `EditorView`, `ReadingView`, màn trống (chưa có truyện) trong `App.tsx`, và 7 modal (`Settings`, `StorySetup`, `Chapters`, `SceneGen`, `Download`, `DeleteConfirm`).
- Font hiện tại: Cinzel (không có dấu tiếng Việt), Crimson Pro, Lora, Plus Jakarta Sans.

=> Việc code chính: gom màu về **design token** (CSS variables trong `@theme` của Tailwind v4) để đổi theme một chỗ, rồi gắn asset vào.

## 3. Quy trình bàn giao

1. **Claude viết brief** tại `docs/theme-tu-tien/handoffs/NN-codex-<chu-de>.md` (NN = số thứ tự 01, 02, ...).
2. **Codex làm asset** trên nhánh riêng `codex/theme-assets-NN`, đặt file đúng chỗ, cập nhật `public/assets/theme/MANIFEST.md`, mở PR vào `main`. Mô tả PR liệt kê từng file + ảnh xem trước (hoặc link tới file).
3. **Claude review** theo mục "Tiêu chí nghiệm thu" trong brief: kiểm tra kích thước, dung lượng, nền trong suốt, độ tương phản chữ khi đặt lên giao diện thật. Phản hồi bằng comment trong PR, mỗi file một dòng: ✅ đạt / 🔁 cần sửa (lý do cụ thể).
4. **Người dùng duyệt** PR asset (có thể chọn giữa các phương án).
5. **Claude tích hợp** trong PR code riêng (nhánh `claude/...`), kèm ảnh chụp màn hình trước/sau ở cả sáng/tối và mobile/desktop.
6. Nếu tích hợp xong thấy cần chỉnh hình (ví dụ quá đậm sau lớp chữ), Claude ghi vào brief kế tiếp hoặc tạo `NN-codex-sua-<chu-de>.md`.

Trạng thái mỗi đợt ghi ở bảng cuối file này.

## 4. Quy ước asset

### Thư mục
```
public/assets/theme/
  MANIFEST.md          # danh sách file, kích thước, dung lượng, mục đích
  backgrounds/         # hình nền toàn màn
  textures/            # texture lặp (giấy xuyến, lụa)
  illustrations/       # minh hoạ (màn trống, onboarding...)
  ornaments/           # hoạ tiết: mây, viền, đường phân cách
  brand/               # logo, ấn triện
  icons/               # bộ icon tuỳ biến (đợt sau)
  app-icons/           # favicon, PWA icon
  _source/             # (tuỳ chọn) file gốc PNG lớn / file làm việc, KHÔNG dùng trực tiếp trong app
```
Vite phục vụ `public/` ở gốc, nên code gọi bằng đường dẫn `/assets/theme/...`.

### Tên file
- Chữ thường, gạch ngang, tiếng Anh không dấu: `<nhom>-<ten>-<bien-the>[@kich-thuoc].<ext>`
- Biến thể bắt buộc ghi rõ `light` / `dark` nếu có hai phiên bản; `desktop` / `mobile` nếu có hai bố cục.
- Ví dụ: `bg-mountains-light-desktop.webp`, `bg-mountains-dark-mobile.webp`, `tex-rice-paper-light.webp`, `orn-cloud-corner.svg`, `brand-seal.svg`.

### Định dạng
| Loại | Định dạng | Ghi chú |
|---|---|---|
| Hình nền, minh hoạ có nhiều chuyển sắc | **WebP** (chất lượng ~80) | Kèm 1 bản PNG gốc trong `_source/` nếu muốn |
| Minh hoạ cần nền trong suốt | **WebP có alpha** (hoặc PNG nếu WebP bị viền) | Không để viền trắng/răng cưa quanh nét |
| Hoạ tiết, viền, logo, icon | **SVG** | Đã tối ưu (SVGO), không nhúng ảnh raster, không font nhúng |
| Icon đơn sắc | SVG dùng `currentColor` | Để code đổi màu theo theme |
| Favicon / app icon | PNG + `favicon.svg` | Kích thước ở mục 4 của brief tương ứng |

### Ngân sách dung lượng (để app nhẹ trên điện thoại)
- Hình nền desktop ≤ **400 KB**, mobile ≤ **250 KB**.
- Texture lặp ≤ **150 KB**.
- Minh hoạ ≤ **300 KB**.
- Mỗi SVG ≤ **30 KB**.
- Tổng asset của một đợt ≤ **3 MB**.

## 5. Bảng màu (palette) — "Thanh lục sơn thuỷ"

Màu lấy cảm hứng từ khoáng sắc truyền thống. Codex dùng làm tông chủ đạo khi vẽ; Claude dùng làm design token trong code. Có thể lệch nhẹ ±5% để hình tự nhiên, nhưng không thêm tông chủ đạo mới khi chưa hỏi.

### Chế độ sáng — "Giấy xuyến buổi sớm"
| Token | Tên | Hex | Dùng cho |
|---|---|---|---|
| `paper` | Giấy xuyến | `#F3EBDD` | Nền chính |
| `paper-deep` | Giấy ngả | `#E6D8BF` | Thẻ, panel |
| `ink` | Mực tùng yên | `#2B2A28` | Chữ chính |
| `ink-soft` | Mực loãng | `#5A5550` | Chữ phụ |
| `azurite` | Thạch thanh (lam) | `#2F5D7C` | Núi xa, link, trạng thái chọn |
| `malachite` | Thạch lục (lục) | `#3E7C74` | Núi gần, nút phụ |
| `jade` | Ngọc bích nhạt | `#7FB7A4` | Viền sáng, hiệu ứng linh khí |
| `cinnabar` | Chu sa | `#B8432F` | Ấn triện, nút chính, nhấn mạnh |
| `gold` | Kim nhũ | `#C49A45` | Viền trang trí, icon nổi bật |
| `gamboge` | Đằng hoàng | `#D9A441` | Ánh nắng, highlight |
| `peach` | Đào hoa | `#E8A6A0` | Điểm xuyết hoa đào (rất ít) |

### Chế độ tối — "Đêm trăng sơn thuỷ"
| Token | Tên | Hex | Dùng cho |
|---|---|---|---|
| `night` | Đêm mực | `#12171C` | Nền chính |
| `night-raised` | Đá đêm | `#1B232B` | Thẻ, panel |
| `mist` | Sương đêm | `#2A3642` | Viền, phân cách |
| `moon` | Ánh trăng | `#E9E1D0` | Chữ chính |
| `moon-soft` | Trăng mờ | `#A9A498` | Chữ phụ |
| `azurite-night` | Lam đêm | `#4F7FA3` | Núi xa |
| `jade-glow` | Linh quang | `#6FC2B0` | Trạng thái chọn, hiệu ứng phát sáng |
| `cinnabar-night` | Chu sa đêm | `#D2553C` | Nút chính |
| `gold-night` | Kim nguyệt | `#D8B25A` | Viền trang trí |

**Quy tắc độ tương phản:** chữ thân bài phải đạt tỉ lệ ≥ 4.5:1 so với nền ngay phía sau. Vì vậy hình nền phải **nhạt và yên ở vùng giữa** (nơi đặt nội dung), chi tiết đậm dồn về các mép/góc.

## 6. Nguyên tắc thẩm mỹ chung (Codex tuân theo ở mọi đợt)

- Có màu: núi lam/lục, sương trắng ngà, điểm chu sa và kim nhũ. Tránh xám đen đơn sắc.
- Cảm giác nét bút lông và loang màu nước trên giấy: mép mềm, có vân giấy, có khoảng trống (lưu bạch).
- Bố cục thoáng, nhiều sương; không nhồi chi tiết.
- Không chữ, không chữ Hán giả, không chữ ký, không watermark trong hình (ấn triện chỉ là hình khối trang trí, không chứa chữ đọc được trừ khi được yêu cầu riêng).
- Tác phẩm phải nguyên bản: không sao chép tranh có bản quyền, không bắt chước phong cách của một hoạ sĩ còn sống cụ thể, không dùng nhân vật/biểu tượng của truyện, phim, game có sẵn.
- Nhất quán ánh sáng: nguồn sáng từ trên-trái ở bản sáng, trăng trên-phải ở bản tối.

## 7. Giai đoạn

| Giai đoạn | Codex (hình ảnh) | Claude (code) |
|---|---|---|
| **0. Kế hoạch** | — | Viết file này + brief 01 |
| **1. Nền tảng** | Hình nền sáng/tối, texture giấy/lụa, logo ấn triện, minh hoạ màn trống, favicon (brief 01) | Design token màu/font trong `src/index.css`, thay font hỗ trợ tiếng Việt, gom màu cứng trong component về token, gắn hình nền + texture |
| **2. Khung & hoạ tiết** | Viền cuộn trục cho modal, mây góc, đường phân cách nét bút, nền nút dạng nét mực | Áp vào Topbar, SidebarLeft, 7 modal; hiệu ứng hover/active |
| **3. Bộ icon** | ~20 icon nét bút lông (thay icon lucide ở các thao tác chính) | Component `<ThemeIcon>`, thay icon, giữ lucide làm dự phòng |
| **4. Đọc & viết** | Trang giấy cho ReadingView, hoạ tiết đầu chương, chỉ dấu trang | ReadingView/EditorView, chủ đề editor mới thay `sepia`/`parchment` |
| **5. Hoàn thiện** | App icon PWA, hoạt hình loang mực (sprite/Lottie nếu cần) | Hiệu ứng chuyển cảnh, kiểm thử mobile, đo hiệu năng, sửa lỗi |

Mỗi giai đoạn: Codex và Claude có thể làm song song (Claude dùng placeholder), nghiệm thu asset trước rồi mới tích hợp.

## 8. Theo dõi các đợt bàn giao

| Đợt | Brief | Người làm | Trạng thái |
|---|---|---|---|
| 01 | [handoffs/01-codex-nen-tang.md](handoffs/01-codex-nen-tang.md) | Codex | Chờ bắt đầu |
