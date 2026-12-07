# Khuôn giao diện Writree: vị trí, nút bấm, thông số ảnh

Đo trực tiếp trên bản hiện tại (commit sau đợt 08, 2026-12-07) bằng trình duyệt tự động:
- máy tính 1440×900, điện thoại 390×844;
- giao diện sáng và tối.

Dùng file này làm **khuôn** khi làm một bộ hình chủ đề khác. Mỗi vị trí (mã `V-xx`) ghi:
- nó nằm ở đâu, là nút gì;
- ảnh đang dùng và kích thước file;
- cỡ hiển thị trên màn hình;
- cách cắt 9-slice;
- các trạng thái và bản sáng/tối cần có.

Bộ mới chỉ cần **đúng tên file, đúng tỉ lệ và đúng vùng cắt** là thay vào được, không phải sửa code.

## Quy ước chung

- **Thư mục:** `public/assets/theme/`. Chủ đề mới nên nằm ở thư mục riêng, ví dụ `public/assets/theme-<ten>/`, cùng cấu trúc con. Khi đó code chỉ phải đổi các biến CSS trong `src/theme/<ten>.css`.
- **Tên file:** `<ten>-<trang-thai>-<dark|light>.png`. Trạng thái gồm `normal`, `hover`, `pressed`, `disabled`, `on`/`selected`, `focus`. Ảnh dùng chung cho cả sáng và tối thì không có hậu tố.
- **@2x:** ảnh vẽ gấp đôi cỡ hiển thị, nên **số cắt trong file = 2 × độ rộng viền trên màn hình**. Ví dụ ô một dòng: file cắt 28/40 px thì viền hiển thị 14/20 px.
- **9-slice:** bốn góc giữ nguyên, bốn cạnh kéo giãn, phần giữa (`fill`) kéo giãn theo nội dung.
  - Mọi hoạ tiết phải nằm **trong vùng góc**.
  - Cạnh và phần giữa phải **trơn, lặp được hoặc kéo giãn được**.
- **Outset:** một số nút vẽ "tràn" ra ngoài khung bấm theo chiều dọc (ví dụ `7px 0`). Ảnh cao hơn nút, nhưng bố cục không xê dịch.
- **Icon:** PNG 96×96, nét đen trên nền trong suốt, nội dung nằm trong vùng 80×80 ở giữa. Code dùng ảnh làm mask nên màu do giao diện quyết định. Một bộ icon dùng chung cho sáng và tối.
- **Màu chữ, màu nhấn, viền vàng đôi, bảng thống kê** là CSS, không phải ảnh. Khi đổi chủ đề, sửa bảng màu ở mục "Bảng màu" của `PHAN-CONG.md`.

---

## A. Toàn màn hình

| Mã | Vị trí | Ảnh hiện tại | Kích thước file | Hiển thị | Cách vẽ / cắt | Bản cần |
|---|---|---|---|---|---|---|
| V-01 | Nền sau toàn app (máy tính) | `backgrounds/bg-mountains-{dark,light}-desktop.webp` | 2560×1440 | phủ kín (`cover`) | Tranh nền 16:9. Vùng giữa (cột viết) phải dịu, chi tiết dồn về mép | sáng, tối |
| V-02 | Nền sau toàn app (điện thoại) | `backgrounds/bg-mountains-{dark,light}-mobile.webp` | 1080×1920 | `cover` | Tranh dọc 9:16. Vùng 15%–75% chiều cao gần như trống | sáng, tối |
| V-03 | Vân nền panel, hộp thoại, thanh trên cùng | `textures/tex-silk-dark.webp`, `tex-rice-paper-light.webp` | 1024×1024 | lặp | Texture **lặp liền mạch**, tương phản rất thấp | sáng, tối |
| V-04 | Logo cạnh chữ "Writree" (góc trên trái) | `brand/brand-seal.svg` | 512×512 (SVG) | 24×24 | Biểu tượng vuông, rõ ở 24 px | 1 |
| V-05 | Icon app, favicon, màn chờ | `app-icons/*` + `assets/icon-only.png`, `splash*.png` | xem `DANH-MUC-ASSET.md` mục A | — | — | — |

## B. Máy tính: khung chính

Bố cục ở 1440×900:
- thanh trên cùng cao 44 px;
- cột trái 272 px;
- khung viết giữa 808 px;
- cột phải 312 px.

| Mã | Vị trí | Ảnh hiện tại | File | Hiển thị | Cắt / ghi chú | Bản cần |
|---|---|---|---|---|---|---|
| V-10 | Thanh trên cùng (logo, đường dẫn, Viết/Đọc, các nút tròn) | vân V-03 + viền CSS | — | 1440×44 | Chỉ texture. Có thể thêm một dải ảnh 32:1 nếu muốn | — |
| V-11 | Cột trái (Thư viện, Chương) | vân V-03, **viền vàng đôi vuông bằng CSS** | — | 272×832 | Viền CSS. Nếu vẽ ảnh: 9-slice góc vuông, cắt 16 | — |
| V-12 | Khung viết giữa | vân V-03, viền vàng đôi CSS | — | 808×832 | Như V-11 | — |
| V-13 | Thanh công cụ viết (dải trên cùng khung viết) | `toolbar/tb-band{,-light}.webp` | 1600×96 | 794×48 | **Kéo giãn 100%×100%**, không 9-slice. Góc vuông, không hoạ tiết hai đầu, chỉ kim mảnh mép trên/dưới | sáng, tối |
| V-14 | Đáy khung viết (núi xa) | `deco/mountains.webp` | 1400×213 | rộng 100%, cao ≈190, mờ 22% (sáng 35%) | Núi ở nửa dưới, mép trái/phải tan dần | 1 |
| V-15 | Đáy khung viết (hạc bay) | `deco/cranes.webp` | 520×106 | 180 px rộng, ở 12% / 18% | Ba con hạc, xung quanh trong suốt | 1 |
| V-16 | Góc trên phải khung viết (cành hoa) | `deco/branch-corner.webp` | 520×371 | 200×143, ngay dưới V-13 | Cành mọc từ góc **trên phải**, ¾ ảnh trống | 1 |
| V-17 | Chân trang viết: vạch chia | `deco/divider.webp` | 1200×44 | 100% × 20 px | Đường **thẳng**, giữa có một viên ngọc nhỏ, hai đầu mờ dần | 1 |
| V-18 | Chân trang viết: dấu nhỏ cạnh số chữ | `deco/seal.webp` | 160×158 | 24×24 | Dấu vuông nhỏ | 1 |
| V-19 | Màn chưa có truyện (giữa khung viết) | `deco/empty.webp` | 900×620 | ≤420 px rộng, 4:3 | Minh hoạ tĩnh vật, nền trong suốt | 1 |
| V-20 | Dòng đang chọn ở cột trái (vạch dọc bên trái) | `ui/controls/row-selected-mark-normal-{dark,light}.png` | 16×96 | 100%×100% của dòng (≈258×47) | Vạch dọc mảnh, kéo giãn dọc | sáng, tối |
| V-21 | Vạch chia dưới "Thư viện" | `deco/divider.webp` | 1200×44 | `contain` ở đáy | Dùng chung V-17 | — |
| V-22 | Mây nhỏ trước tiêu đề cột ("Thư viện", "Chương", "Truyện"), chỉ giao diện sáng | `ui/ornaments/orn-cloud-corner-light.png` | 200×200 | ≈16 px | Hoạ tiết góc nhỏ. Người dùng đã chê rối, nên **bỏ** ở chủ đề mới | (bỏ) |

## C. Máy tính: thanh công cụ viết (trên dải V-13)

Thứ tự từ trái sang:

| Nút | Loại | Ảnh | Cỡ hiển thị |
|---|---|---|---|
| Tạo cảnh (icon) | ô chìm dài | V-30 | 70×32 |
| Cỡ chữ − / + | ô chìm vuông | V-31 | 32×32 |
| Ô số cỡ chữ (18) | ô chìm dài | V-30 | 38×32 |
| Serif / Sans / Mono | ô chìm dài, đang chọn = V-32 | V-30 / V-32 | 61–85×32 |
| Hoàn tác, Làm lại | ô chìm vuông, mờ khi không dùng được | V-31 | 32×32 |
| Lưu | ô chìm vuông, đã lưu = V-33 | V-31 / V-33 | 32×32 |
| Toàn màn hình | ô chìm vuông | V-31 | 32×32 |

| Mã | Ảnh | File | Cắt | Hiển thị viền | Ghi chú |
|---|---|---|---|---|---|
| V-30 | `toolbar/well.webp` | 520×160 | `24 fill` | 6 px | Ô **lõm**: lòng tối, mép trên có bóng vào trong, viền kim rất mảnh |
| V-31 | `toolbar/well-sq.webp` | 160×160 | `24 fill` | 6 px | Như V-30, vuông |
| V-32 | `toolbar/well-on.webp` | 520×160 | `24 fill` | 6 px | Trạng thái bật: lòng màu nhấn (son) |
| V-33 | `toolbar/well-sq-on.webp` | 160×160 | `24 fill` | 6 px | Trạng thái đã lưu |

Hover và nhấn làm bằng CSS (sáng lên 35% / tối đi 15%), không cần ảnh. Ảnh V-30…V-33 dùng chung cho sáng và tối.

## D. Máy tính: cột phải (các thẻ)

Mỗi thẻ rộng 312 px: **Trợ lý AI**, **Chương này**, **Truyện**, **Phím tắt**.

| Mã | Vị trí | Ảnh | File | Cắt | Hiển thị | Bản cần |
|---|---|---|---|---|---|---|
| V-40 | Khung thẻ | `fields/card-board-normal-{dark,light}.png` | 400×400 | `72 56 56 fill` (trên 72, ba cạnh còn lại 56) | viền 36/28/28 px | sáng, tối |
| V-41 | Dải tiêu đề thẻ ("Trợ lý AI"…) | `fields/card-title-band-normal-{dark,light}.png` | 480×72 | `0 120 fill` (chỉ cắt hai đầu 120) | ≈183–194×37, hai đầu 60 px | sáng, tối |
| V-42 | Bảng thống kê (từ / kí tự / phút đọc) | **CSS** (sơn mài, 3 cột, vạch chia) | — | — | 280×64 | — |
| V-43 | Thanh tiến độ: rãnh | `fields/progress-track-normal-{dark,light}.png` | 480×40 | `0 48 fill` | 250×14, hai đầu 24 px | sáng, tối |
| V-44 | Thanh tiến độ: phần đã đạt | `fields/progress-fill-normal-{dark,light}.png` | 480×40 | `0 24 0 24 fill` | cao 14, hai đầu 12 px | sáng, tối |
| V-45 | Ô gợi ý cho AI (Trợ lý AI) | V-60 (ô nhiều dòng) | — | — | 262×78 | — |
| V-46 | Nút "Viết tiếp" | V-52 (nút AI) | — | — | 262×36 | — |
| V-47 | Nút "Tạo cảnh…", "AI thêm thông tin…", "Thiết lập chương…", "Mối quan hệ…", "Xuất TXT/DOCX…" | V-51 (nút phụ) | — | — | 262×34 | — |
| V-48 | Chip nhân vật ("Ninh Diêu"…) | V-55 | — | — | ≈84–101×28 | — |
| V-49 | Chọn độ tuổi PG / 13+ / 18+ / 21+ | rãnh V-56 + ô chọn V-57 | — | — | rãnh 262×36, ô 60×26 | — |

## E. Nút bấm (dùng chung máy tính, điện thoại, hộp thoại)

| Mã | Loại nút | Dùng ở đâu | Ảnh | File | Cắt | Viền hiển thị | Outset | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| V-50 | **Nút chính** (màu nhấn) | Tạo truyện mới, Lưu truyện, Đóng, Xong, Tạo cảnh, Bắt đầu; **mọi lựa chọn đang được chọn** (model, số cảnh, nhân vật, Sáng/Tối, ngôn ngữ, định dạng xuất) | `buttons/text/btn-lenh-bai-*` | 320×104 | `30 80 fill` (chip nhỏ hơn: `26 72`) | 15/40 px | 8px 0 | normal, hover, pressed, disabled, focus × sáng/tối |
| V-51 | **Nút phụ** | Huỷ, các nút cột phải, lựa chọn chưa chọn | `buttons/text/btn-cuon-thu-*` | 320×96 | `26 72 fill` | 13/36 px | 7px 0 | normal, hover, pressed, disabled, focus × sáng/tối |
| V-52 | **Nút AI** | Viết tiếp, Viết tiếp bằng AI | `buttons/text/btn-ngoc-phu-*` | 320×104 | `30 80 fill` | 15/40 px | 8px 0 | normal, hover, pressed, disabled × sáng/tối |
| V-53 | **Nút xoá** | Xoá truyện/chương (hộp xác nhận) | `buttons/text/btn-an-son-*` | 280×96 | `28 48 fill` | 14/24 px | — | normal, hover, pressed, disabled × sáng/tối |
| V-54 | **Nút chính nhỏ** | Viết/Đọc đang chọn, độ tuổi đang chọn | `buttons/text/btn-lenh-bai-sm-*` | 200×72 | `20 48 fill` | 10/24 px | 6px | normal, hover × sáng/tối |
| V-55 | **Chip** | Nhân vật trong thẻ Truyện | `buttons/group/chip-ngoc-*` | 200×72 | `24 36 fill` | 12/18 px | 4px 0 | normal, hover, selected × sáng/tối |
| V-56 | **Rãnh nhóm chọn** | Viết/Đọc, PG/13+/18+/21+ | `buttons/group/segment-rail-normal-*` | 320×88 | `28 56 fill` | 14/28 px | 4px 0 | normal × sáng/tối |
| V-57 | Ô chọn trong rãnh | (đang dùng V-54) | `buttons/group/segment-pick-normal-*` | — | `24 40 fill` | 12/20 px | — | dự phòng |
| V-58 | **Nút tròn lớn** (không co giãn) | 5 nút trên thanh trên cùng: Mối quan hệ, Xuất, Sáng/Tối, Cài đặt, Ẩn thanh; Ẩn/hiện cột trái/phải ở trạng thái bật | `buttons/icon/icon-ngoc-boi-{normal,hover,on}-*` | 104×112 | `contain` | hiển thị 34×36 | — | normal, hover, on × sáng/tối |
| V-59 | **Nút tròn nhỏ** | Dấu + ở cột trái (Truyện mới, Chương mới, Thiết lập truyện) | `buttons/icon/icon-hat-chau-{normal,hover,danger}-*` | 56×56 | `contain` | 26×26 | — | normal, hover, danger × sáng/tối |
| V-5A | **Ô + vuông** | "Thông tin khác" trong Tạo cảnh | V-31 (`well-sq`) | 160×160 | `24 fill` | 6 px | — | dùng chung |

Chữ trên nút: nút chính là chữ ngà `#fff9e6`; nút phụ là chữ mực. **Phần giữa ảnh nút phải trơn đồng màu** để chữ đọc rõ.

## F. Ô nhập

| Mã | Loại | Dùng ở đâu | Ảnh | File | Cắt | Viền hiển thị | Trạng thái |
|---|---|---|---|---|---|---|---|
| V-60 | Ô nhiều dòng | Gợi ý AI, Ý tưởng cảnh, Mô tả, Ghi chú, Tóm tắt chương | `fields/field-area-*` | 320×200 | `40 fill` | 20 px | normal, hover, focus, disabled × sáng/tối |
| V-61 | Ô một dòng | Tên cảnh, Mục tiêu cảnh, Tên truyện, Thông tin khác, API key | `fields/field-line-*` | 280×88 | `28 40 fill` | 14/20 px | normal, hover, focus, disabled, error × sáng/tối |
| V-62 | Mũi tên ô chọn | Ô chọn thả xuống (22 chỗ) | `fields/field-select-arrow-*` | 48×48 | `contain` | 16 px | normal, disabled × sáng/tối |

Lòng ô phải trơn, tương phản đủ để đọc chữ: bản tối dùng chữ sáng, bản sáng dùng chữ mực.

## G. Hộp thoại (máy tính) và bảng trượt (điện thoại)

Các hộp thoại:
- Scene Gen (672×868);
- Cài đặt (512×868);
- Thiết lập chương (672×633);
- Tạo/Sửa truyện (672×802);
- Mối quan hệ;
- Xuất truyện;
- Danh sách chương;
- Xác nhận xoá.

| Mã | Vị trí | Ảnh | File | Cắt | Hiển thị | Bản cần |
|---|---|---|---|---|---|---|
| V-70 | Khung hộp thoại | `ui/frames/frame-modal-normal-*` | 512×512 | `112 fill` | viền 56 px, lặp `round` | sáng, tối |
| V-71 | Khung hộp xác nhận nhỏ (xoá) | `ui/frames/frame-confirm-normal-*` | 384×256 | `64 fill` | viền 32 px | sáng, tối |
| V-72 | Cành hoa trên đầu hộp thoại | `ui/ornaments/orn-peach-branch-*` | 480×320 | `contain`, góc trên phải | ≈200×133 | sáng, tối |
| V-73 | Vạch chia dưới tiêu đề hộp thoại | `deco/divider.webp` | 1200×44 | 100%×100% của dải ≈74 px | (V-17) | — |
| V-74 | Khung nhóm trong hộp thoại ("Thông tin khác", "Mô hình AI", "Giao diện"…) | `ui/frames/frame-card-normal-*` (+ `hover`, `selected`) | 192×192 | `32 fill` | viền 16 px | sáng, tối |
| V-75 | Thông báo nổi (toast) | `ui/frames/frame-toast-{normal,error}-*` | 320×96 | 9-slice | — | sáng, tối |
| V-76 | **Bảng trượt (điện thoại, <640 px)** | `mobile/m-sheet{,-light}.webp` | 525×700 | `12 fill`, cạnh dưới 0 | viền 6 px | sáng, tối |
| V-77 | Tay nắm trên bảng trượt | `mobile/m-sheet-handle.png` | 72×19 | 36 px rộng, cách mép trên 8 px | ngọc nhỏ | 1 |

Bố cục trong hộp thoại:
- Tiêu đề Scene Gen, Cài đặt, Tạo truyện nằm **giữa**.
- Tiêu đề Thiết lập chương, Xuất, Danh sách chương nằm trái, cách mép 44 px để tránh hoạ tiết góc.
- Nút **Làm mới** và **Đóng (X)** ở góc phải.

## H. Điện thoại

| Mã | Vị trí | Ảnh | File | Cắt | Hiển thị | Bản cần |
|---|---|---|---|---|---|---|
| V-80 | Thanh trên cùng (menu, độ tuổi, tên truyện, Viết/Đọc, xem, cài đặt) | `mobile/m-topbar{,-light}.webp` | 1200×96 | kéo giãn 100%×100% | 390×57 | sáng, tối |
| V-81 | Ngăn kéo thư viện (vuốt từ trái) | `mobile/m-drawer{,-light}.webp` | 343×1068 | `8 28 8 8 fill` (nẹp phải 28) | 320×844, viền 4/14/4/4 px | sáng, tối |
| V-82 | Thanh công cụ viết | V-13 + V-30…V-33 | — | — | full ngang, vuốt ngang được | — |
| V-83 | Nền | V-02 | — | — | — | — |

## I. Icon (60 icon, nét mực)

`buttons/icons/<ten>.png`, 96×96, một màu đen trên nền trong suốt, nội dung trong vùng 80×80. Hiển thị 13–16 px, màu theo giao diện. Một bộ dùng cho cả sáng và tối.

Danh sách tên file mà bộ mới phải có đủ:

alert, alert-triangle, arrow-left-right, arrow-right, book, brush, check, check-circle, check-square, chevron-down, chevron-left, chevron-right, chevron-up, clapperboard, close, copy, download, edit, export, external-link, eye, eye-off, file-code, file-text, flame, fullscreen, key, languages, layers, link, maximize, menu, minimize, minus, moon, network, plus, plus-circle, read, redo, rotate-ccw, save, scaling, scan-search, scroll, search, settings, shield, shield-check, sidebar-left, sidebar-right, sliders, sparkles, square, sun, trash, undo, users, wand.

Bảng ghép tên icon lucide → tên file nằm ở `src/theme/tuTien.css` mục 10.

## J. Hiệu ứng, trạng thái do CSS (không cần ảnh)

- **Hover / nhấn** ô chìm thanh công cụ: CSS `brightness`.
- **Lựa chọn đang chọn** trong mọi hộp thoại: tự dùng nút chính V-50.
- **Viền vàng đôi** quanh khung viết và cột trái: viền 1 px + đường trong 1 px cách 6 px. Màu theo bảng màu.
- **Bảng thống kê** "Chương này": nền sơn mài bằng gradient, 3 cột.

---

## Tóm tắt số lượng ảnh cho một bộ chủ đề mới

| Nhóm | Ảnh gốc cần vẽ (chưa tính trạng thái và sáng/tối) |
|---|---|
| Nền, texture, logo (V-01…V-04) | 5 |
| Khung chính và trang trí (V-13…V-20) | 8 |
| Thanh công cụ (V-30…V-33) | 2 (thường + bật; bản vuông cắt từ cùng chất liệu) |
| Thẻ cột phải (V-40, V-41, V-43, V-44) | 4 |
| Nút (V-50…V-59) | 9 |
| Ô nhập (V-60…V-62) | 3 |
| Hộp thoại, bảng trượt (V-70…V-77) | 7 |
| Điện thoại (V-80, V-81) | 2 |
| Icon | 60 |
| **Cộng** | **40 ảnh gốc + 60 icon** |

Claude tự làm các bản trạng thái (hover, pressed, disabled…) và sáng/tối từ ảnh gốc, như quy trình hiện tại.

---

## Thêm một chủ đề mới (cách code đang làm)

1. Ảnh của chủ đề đặt trong `public/assets/theme-<ten>/`. Cấu trúc thư mục, tên file và số cắt **giống hệt** `public/assets/theme/` (xem các mục trên).
2. Chạy `node scripts/gen-skin.mjs <ten>`. Lệnh sinh ra `src/theme/skin-<ten>.gen.css`:
   - chép mọi luật của `tuTien.css`;
   - thêm lớp `html.skin-<ten>` vào trước mỗi luật;
   - đổi mọi đường dẫn ảnh sang thư mục mới.

   Thứ tự ưu tiên giữ nguyên, nên giao diện giống hệt, chỉ khác hình.
3. Import file sinh ra trong `src/main.tsx`, rồi thêm chủ đề vào `SKINS` ở `src/theme/skin.ts`. Nút trong **Cài đặt → Chủ đề** tự hiện.
4. Màu riêng của chủ đề, nếu cần, viết trong một file nhỏ `src/theme/skin-<ten>.css` (không sửa file `.gen.css`).
5. Mỗi khi sửa `tuTien.css`, chạy lại bước 2.

## Hậu kỳ của Claude: việc phải kiểm trước khi gắn ảnh (rút từ bản Android)

Đây là việc của Claude, không giao cho Codex.

- **Nền trong suốt sạch:**
  - không còn ô nền đen hay vuông quanh vật;
  - không còn viền màu (xanh/trắng) ở mép sau khi tách nền.

  Cách kiểm: soi kênh alpha và ghép thử lên cả nền sáng lẫn tối.
- **9-slice thật, không kéo giãn cả ảnh:**
  - độ rộng viền hiển thị phải nhỏ hơn nửa chiều cao/rộng của nút trên **mọi** cỡ màn hình;
  - nút thấp trên điện thoại dùng bản `-sm` hoặc giảm số cắt tương ứng;
  - kiểm bằng ảnh chụp ở 360–412 px rộng.
- **Không chen, không tràn khung:**
  - nút điện thoại có vùng bấm tối thiểu 40 px và khoảng cách tối thiểu 6 px;
  - hàng nút quá dài thì xuống dòng hoặc cuộn ngang, không đẩy ra ngoài khung;
  - phần `outset` của nút không được đè lên khung chứa.
- Chụp lại cả máy tính và điện thoại, sáng và tối, rồi mới báo người dùng.
