# Nâng cấp giao diện: chủ đề Tu Tiên / Tiên Hiệp — Phân công công việc

> Phong cách: **tranh thuỷ mặc có màu** (gần với *thanh lục sơn thuỷ* — núi xanh lam/lục, sương trắng, điểm chu sa và kim nhũ), **không** đen trắng.
> Mục tiêu: app viết truyện Writree mang cảm giác "mở một cuộn trục tiên giới" nhưng vẫn dễ đọc, dễ viết, nhẹ trên điện thoại.

## 1. Vai trò

| Ai | Vai trò | Phạm vi |
|---|---|---|
| **Claude** | Giám sát + toàn bộ code + **toàn bộ hậu kỳ ảnh** | Lên kế hoạch, viết brief bàn giao, review & nghiệm thu asset; **đo đạc, cắt 9-slice, làm trạng thái (hover/pressed/…), đổi cỡ, nén, kiểm tra kéo giãn, làm mockup/preview**; tích hợp asset vào code, design token (màu, font, bo góc, đổ bóng), sửa component, kiểm tra hiệu năng, mobile, sáng/tối |
| **Codex** | **Chỉ tạo ảnh** bằng công cụ tạo ảnh AI | Tạo đúng các ảnh trong brief: nền trong suốt, căn vị trí/bố cục ngay khi tạo, tự tạo lại nếu chưa đạt. Hình nền, texture, minh hoạ, khung, nút, hoạ tiết, icon, app icon |
| **Người dùng (OmaGah)** | Duyệt cuối | Chọn phương án khi có nhiều bản, duyệt PR, quyết định hướng thẩm mỹ |

**Ranh giới rõ ràng:**
- Codex **không** sửa file trong `src/`, `index.html`, `vite.config.ts`, `package.json`. Chỉ lưu ảnh vào `public/assets/theme/<thư mục trong brief>/`.
- Codex **không** đo đạc, cắt 9-slice, làm trạng thái, làm mockup/preview/stretch-test hay viết MANIFEST chi tiết. Những việc đó làm Codex rất chậm và là việc của Claude (người dùng chốt 2026-12-07).
- Claude **không** tự vẽ asset raster. Nếu cần asset tạm để code trước, Claude dùng CSS gradient/placeholder và ghi rõ `TODO(codex)` trong code.
- Chữ (tên app, nhãn nút, tiêu đề) **luôn do code render**, không vẽ chữ vào hình (để đổi ngôn ngữ Việt/Anh và giữ chữ sắc nét).

## 2. Hiện trạng code (Claude đã đọc nhánh `desktop`)

- Writree chạy trên **máy tính** (Electron, giao diện 3 cột trong `src/desktop/DesktopShell.tsx`) và **Android** (Capacitor). Nhánh code chính là `desktop`; `main` còn bản InkBound cũ.
- React 19 + Vite + Tailwind CSS v4, icon dùng `lucide-react`, animation dùng `motion`.
- Màu và font được "trỏ lại" một chỗ trong `src/desktop/desktop.css` dưới class `html.writree` (giấy ngà, mực lam đen, điểm nhấn ngọc). Font đã có đủ dấu tiếng Việt: Be Vietnam Pro (chữ giao diện) và Literata (chữ truyện).
- Chế độ sáng/tối điều khiển bằng `themeMode` và class `light` / `dark` trên `<html>`.
- Icon app và màn chờ lấy từ thư mục gốc `assets/` (`icon-only.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`, `splash-dark.png`), rồi `@capacitor/assets` sinh ra bản Android, còn `electron-builder` dùng `icon-only.png` cho Windows.
- Trên máy người dùng có một bộ hình thuỷ mặc **đơn sắc** cũ (`assets/thuy-mac/`, `src/assets/thuy-mac/`, `src/theme/thuyMac.css`, nhánh `ui-thuy-mac`). **Bộ này bị loại** vì không đúng yêu cầu "có màu". Codex không dùng lại; Claude sẽ gỡ nó khỏi code khi tích hợp bộ mới.

=> Việc code chính: chuyển bảng màu `html.writree` sang palette thanh lục sơn thuỷ ở mục 5, thêm lớp hình nền/texture/hoạ tiết, rồi gắn asset vào.

## 3. Quy trình bàn giao

1. **Claude viết brief** tại `docs/theme-tu-tien/handoffs/NN-codex-<chu-de>.md` (NN = số thứ tự 01, 02, ...) và đặt bản sao vào thư mục dự án trên máy người dùng (`D:\App\Write\docs\theme-tu-tien\`).
2. **Codex tạo ảnh** ngay trong `D:\App\Write`, lưu đúng thư mục và tên file trong brief. Chỉ kèm một file `PROMPTS.md` ngắn (tên ảnh → prompt đã dùng). Codex **không** commit, đổi nhánh hay sửa file nào khác. Xong thì báo người dùng.
3. **Claude hậu kỳ + review**: tách viền thừa, đo và cắt 9-slice, làm các trạng thái, đổi cỡ, nén, gắn thử vào app; ảnh nào nhìn chưa đạt thì ghi lại để Codex tạo lại. Kết quả ghi vào `docs/theme-tu-tien/reviews/NN-review.md`, mỗi file một dòng: ✅ đạt / 🔁 cần sửa (lý do cụ thể).
4. **Người dùng duyệt** (có thể chọn giữa các phương án).
5. **Claude tích hợp**: đưa asset đạt yêu cầu lên GitHub và gắn vào code trong một PR vào nhánh `desktop`, kèm ảnh chụp màn hình trước/sau ở cả sáng/tối, máy tính và điện thoại.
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
  app-icons/           # favicon, icon app Android/Windows, màn chờ (Claude chép sang assets/ gốc khi tích hợp)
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
| Khung, nút, hoạ tiết trang trí (mây, cành đào, viền chạm trổ) | **PNG/WebP có alpha**, vẽ bằng công cụ tạo ảnh | Xem mục "Cách tạo hình" dưới. Không dựng bằng code vector. |
| Icon đơn sắc, vòng xoay chờ | **PNG** (icon: PNG chỉ kênh alpha để code làm mask tô màu) | Tạo bằng công cụ tạo ảnh rồi tách nền. **Từ đợt 04 không dùng SVG** (người dùng chốt: ảnh raster là được, miễn cắt được). |
| Favicon / app icon / màn chờ | PNG + `favicon.svg` | Kích thước ghi trong brief tương ứng |

### Cách tạo hình (bắt buộc)

**Việc của Codex (chỉ thế này):**
1. Tạo ảnh bằng **công cụ tạo ảnh AI** (imagegen / gpt-image). Không dựng hình bằng code (Pillow, SVG viết tay, canvas, gradient).
2. **Nền trong suốt** (hoặc nền một màu phẳng rồi tách nền), không viền trắng/xanh quanh vật.
3. **Căn ngay lúc tạo**: nhìn chính diện, không nghiêng, không phối cảnh, đối xứng nếu brief ghi đối xứng, vật nằm giữa, lề đều, đúng **tỉ lệ khung** trong brief. Hoạ tiết đặc trưng dồn ở góc/hai đầu, phần giữa trơn để đặt chữ (theo mô tả từng ảnh).
4. Tự nhìn lại: ảnh nào lệch, méo, phẳng như vẽ máy, sai màu hay có chữ → **tạo lại** đến khi đạt.
5. Xuất PNG, cỡ lớn (cạnh dài ≥ 1024 px là đủ; không cần đúng từng pixel), lưu đúng tên/thư mục. Chỉ **một ảnh trạng thái thường** cho mỗi vật, trừ khi brief ghi rõ cần vẽ riêng một trạng thái (ví dụ "đang chọn" là vật khác màu).
6. Ghi `PROMPTS.md` ngắn: tên ảnh → prompt.

**Việc của Claude:** đo, cắt 9-slice, làm hover/pressed/disabled/focus, đổi cỡ về @2x, nén, làm bản sáng/tối nếu chỉ khác độ sáng, kiểm tra kéo giãn, mockup, gắn vào app.

> Các brief cũ (02–05) còn ghi Codex phải cắt 9-slice, làm trạng thái, `_preview`, `_stretch-test`, `_mock`, `MANIFEST`… **Bỏ qua hết những phần đó**; chỉ làm theo mục này.

### Ngân sách dung lượng (để app nhẹ trên điện thoại)
- Hình nền desktop ≤ **400 KB**, mobile ≤ **250 KB**.
- Texture lặp ≤ **150 KB**.
- Minh hoạ ≤ **300 KB**.
- (SVG cũ của đợt 01 giữ nguyên; đợt mới không làm SVG.)
- Icon app và màn chờ (chỉ dùng lúc build) không tính vào ngân sách, nhưng mỗi file ≤ **1.5 MB**.
- Tổng asset hiển thị trong app của một đợt ≤ **3 MB**.

## 5. Bảng màu (palette) — "Thanh lục sơn thuỷ"

Màu lấy cảm hứng từ khoáng sắc truyền thống; màu nền và chữ giữ khớp với giao diện Writree hiện tại. Codex dùng làm tông chủ đạo khi vẽ; Claude dùng làm design token trong code. Có thể lệch nhẹ ±5% để hình tự nhiên, nhưng không thêm tông chủ đạo mới khi chưa hỏi.

### Chế độ sáng — "Giấy xuyến buổi sớm"
| Token | Tên | Hex | Dùng cho |
|---|---|---|---|
| `paper` | Giấy xuyến | `#F4EFE3` | Nền chính |
| `paper-deep` | Giấy ngả | `#E6DFCF` | Thẻ, panel |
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
| `night` | Đêm mực | `#0F1319` | Nền chính |
| `night-raised` | Đá đêm | `#191F29` | Thẻ, panel |
| `mist` | Sương đêm | `#2A3642` | Viền, phân cách |
| `moon` | Ánh trăng | `#E6E1D5` | Chữ chính |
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
| **1. Nền tảng** | Hình nền sáng/tối, texture giấy/lụa, logo ấn triện, minh hoạ màn trống, icon app, màn chờ (brief 01) | Chuyển palette `html.writree` sang thanh lục sơn thuỷ, gỡ bộ đơn sắc cũ, gắn hình nền + texture + logo, thay icon app và màn chờ |
| **2. Khung & hoạ tiết** | Viền cuộn trục cho hộp thoại, mây góc, cành đào/tùng, đường phân cách nét bút, khung nút | Áp vào thanh công cụ, cột trái, cột trợ lý AI, các hộp thoại; hiệu ứng hover/active |
| **3. Bộ icon** | ~20 icon nét bút lông (thay icon lucide ở các thao tác chính) | Component `<ThemeIcon>`, thay icon, giữ lucide làm dự phòng |
| **4. Đọc & viết** | Trang giấy cho ReadingView, hoạ tiết đầu chương, chỉ dấu trang | ReadingView/EditorView, chủ đề editor mới thay `sepia`/`parchment` |
| **5. Hoàn thiện** | App icon PWA, hoạt hình loang mực (sprite/Lottie nếu cần) | Hiệu ứng chuyển cảnh, kiểm thử mobile, đo hiệu năng, sửa lỗi |

Mỗi giai đoạn: Codex và Claude có thể làm song song (Claude dùng placeholder), nghiệm thu asset trước rồi mới tích hợp.

## 8. Theo dõi các đợt bàn giao

| Đợt | Brief | Người làm | Trạng thái |
|---|---|---|---|
| (cũ) | `docs/codex-ui-thuy-mac.md` trên máy | Codex | Bị loại 2026-12-07: đơn sắc, không đúng yêu cầu có màu |
| 01 | [handoffs/01-codex-nen-tang.md](handoffs/01-codex-nen-tang.md) | Codex | 18/18 đạt (11 file Claude sửa) — xem [reviews/01-review.md](reviews/01-review.md); đã gắn vào app |
| 02 | [handoffs/02-codex-khung-nut.md](handoffs/02-codex-khung-nut.md) | Codex | Xong, đã gắn vào app (trừ `frame-sheet` lệch nét) |
| 03 | [handoffs/03-codex-hoa-tiet-dam.md](handoffs/03-codex-hoa-tiet-dam.md) | Codex | Chờ bắt đầu — người dùng thấy bộ 02 còn đơn điệu (phần nút chuyển sang 04) |
| 04 | [handoffs/04-codex-nut-bam.md](handoffs/04-codex-nut-bam.md) | Codex | Lần 2 đạt, đã gắn vào app (lần 1 dựng bằng code bị loại) |
| 05 | [handoffs/05-codex-thanh-cong-cu-o.md](handoffs/05-codex-thanh-cong-cu-o.md) | Codex | Xong, đã gắn vào app; một số ảnh cần tạo lại → 06 — xem [reviews/05-review.md](reviews/05-review.md) |
| 06 | [handoffs/06-codex-tao-lai.md](handoffs/06-codex-tao-lai.md) | Codex | Xong 8/8 đạt; Claude hậu kỳ và gắn vào app. Ảnh thô lưu ở `design/raw/06/` (không đóng gói vào app) |
| 07 | [handoffs/07-codex-thanh-tren-trang-tri.md](handoffs/07-codex-thanh-tren-trang-tri.md) | Codex | Xong 12/12 đạt; Claude hậu kỳ (toolbar/tb-band*, well*, deco/) và gắn vào app. Ảnh thô ở `design/raw/07/` |
| 08 | [handoffs/08-codex-icon-dien-thoai.md](handoffs/08-codex-icon-dien-thoai.md) | Codex | Xong 37/37 đạt (maximize/minimize vẽ ngược, Claude đổi tên). Đã gắn: 60 icon nét bút thay toàn bộ icon lucide; khung điện thoại ở `mobile/`. Ảnh thô ở `design/raw/08/` |
| 09 | [handoffs/09-codex-giang-sinh.md](handoffs/09-codex-giang-sinh.md) | Codex | Xong, đã gắn: ảnh thô ở design/raw/09-xmas, hậu kỳ bằng `scripts/build-skin-xmas.py` → public/assets/theme-xmas/ (cùng tên file/kích thước với bộ tu tiên), sửa màu chữ ở `src/theme/skin-xmas.css`. Bật trong Cài đặt → Chủ đề → Giáng sinh |
| 10 | [handoffs/10-codex-nut-tu-tien.md](handoffs/10-codex-nut-tu-tien.md) | Codex | Xong, đã gắn: ảnh thô ở design/raw/10-nut-tu-tien, hậu kỳ bằng `scripts/build-tutien-buttons.py` (ghi đè buttons/text, group, icon, giữ kích thước + khung có màu của ảnh cũ) |

Danh mục toàn bộ asset (đã có / chưa gắn / còn thiếu): [DANH-MUC-ASSET.md](DANH-MUC-ASSET.md).

Khuôn vị trí, nút bấm và thông số ảnh để làm chủ đề khác: [KHUON-GIAO-DIEN.md](KHUON-GIAO-DIEN.md).
