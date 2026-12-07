# Bàn giao 02 cho Codex — Khung, ô thông tin và nút bấm

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** `D:\App\Write`. Chỉ lưu file, **không** commit, không đổi nhánh, không sửa file ngoài `public/assets/theme/ui/`.
- **Đọc trước:** [`../PHAN-CONG.md`](../PHAN-CONG.md) (mục 4–6) và [`../reviews/01-review.md`](../reviews/01-review.md). Mở `public/assets/theme/_preview.png` và các hình nền/minh hoạ đợt 01 để khớp phong cách.
- Bộ "UI kit" cũ trong `docs/codex-ui-kit.md` **đã bị loại**, không dùng lại.

## 1. Mục tiêu

Vẽ bộ khung và điều khiển cho giao diện Writree, cùng phong cách với đợt 01: thanh lục sơn thuỷ, viền kim nhũ mảnh, điểm chu sa, có chất nét bút và giấy. Mọi khung phải **co giãn được theo mọi kích thước** (kéo dài, kéo rộng, kéo cao) mà không méo hoạ tiết, vì nội dung trong app thay đổi liên tục.

Thứ tự ưu tiên: **dễ đọc → dễ bấm → đẹp.** Đây là app viết truyện người dùng nhìn hàng giờ, nên hoạ tiết dồn ở góc và mép, lòng khung phải yên.

## 2. Cách co giãn: 9-slice

Code sẽ dùng CSS `border-image` (9-slice). Mỗi khung được cắt thành 3 × 3 ô bởi 4 đường cắt (trên, phải, dưới, trái):

```
┌──────┬────────────────┬──────┐
│ góc  │  cạnh trên     │ góc  │   ← góc: giữ nguyên, chứa toàn bộ hoạ tiết đặc trưng
├──────┼────────────────┼──────┤
│ cạnh │  lòng khung    │ cạnh │   ← cạnh: được LẶP hoặc KÉO theo chiều dài
│ trái │                │ phải │
├──────┼────────────────┼──────┤
│ góc  │  cạnh dưới     │ góc  │
└──────┴────────────────┴──────┘
```

Quy tắc bắt buộc:
1. **Góc** chứa mọi hoạ tiết (xoáy mây, góc gấp, nút thắt...). Không để hoạ tiết nằm ở giữa cạnh.
2. **Cạnh** là một dải đồng đều suốt chiều dài, **lặp liền mạch** (đặt nhiều đoạn cạnh nối nhau không thấy chỗ nối) và nối trơn với góc.
3. **Lòng khung** trong suốt hoàn toàn (alpha = 0). Code tự tô nền và texture giấy/lụa phía sau, để đổi màu không phải vẽ lại.
4. Ghi 4 số cắt (pixel, trên–phải–dưới–trái) của từng file vào `MANIFEST.md`. Số cắt trong bảng dưới là đề xuất; được lệch nếu hoạ tiết cần, nhưng phải ghi lại số thật.
5. Vẽ ở **@2x** (kích thước trong bảng đã là @2x). Nét viền mảnh nhất không dưới 2 px ở @2x để không mất khi thu nhỏ.

## 3. Quy ước chung

- **Thư mục:** `public/assets/theme/ui/` (tạo nếu chưa có), chia thư mục con như các bảng dưới.
- **Định dạng:** PNG 32-bit RGBA, nền trong suốt thật, không viền trắng/halo, không bóng đổ vẽ sẵn (code tự thêm bóng).
- **Tên file:** `<nhom>-<ten>-<trang-thai>-<light|dark>.png`. Ví dụ `btn-primary-hover-dark.png`.
- **Trạng thái:** `normal`, `hover`, `pressed`, `disabled`; thêm `selected`, `focus` hoặc `on`/`off` nếu bảng ghi. Các trạng thái của cùng một thành phần phải **cùng kích thước và cùng số cắt**, chỉ khác màu/độ đậm, để chuyển trạng thái không bị nhảy.
- **Sáng/tối:** bản `-light` dùng trên giấy `#F4EFE3`, bản `-dark` dùng trên `#0F1319`. Màu theo bảng màu ở PHAN-CONG.md mục 5.
- **Không chữ, không icon** trong hình. Chữ và icon do code vẽ lên trên.
- **Vùng bấm:** nút và điều khiển phải đủ lớn để chạm trên điện thoại (cao ≥ 88 px ở @2x, tức 44 px thật).

## 4. Danh sách asset

### A. Khung chứa (co giãn cả 2 chiều) — `ui/frames/`

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Dùng ở đâu trong Writree |
|---|---|---|---|---|
| `frame-panel` | 256 × 256 | 48 | normal | Cột trái (thư viện, danh sách chương) và cột phải (trợ lý AI) trên máy tính; menu trượt trên điện thoại. Viền mảnh, góc có xoáy mây nhỏ. |
| `frame-card` | 192 × 192 | 32 | normal, hover, selected | Thẻ trong cột: thống kê chương, thẻ truyện, thẻ nhân vật trong sơ đồ quan hệ. `selected` có viền kim/ngọc rõ hơn. |
| `frame-modal` | 512 × 512 | 112 | normal | Hộp thoại trên máy tính: Cài đặt, Thiết lập truyện, Thiết lập chương, Tạo cảnh, Xuất truyện, Sơ đồ quan hệ. Góc trang trọng hơn (mây cuộn, góc gấp kim nhũ). |
| `frame-sheet` | 512 × 320 | trên 112, phải 48, dưới 0, trái 48 | normal | Tấm trượt từ dưới lên trên điện thoại. Chỉ có 2 góc trên trang trí; cạnh dưới không có viền (sát mép màn hình). |
| `frame-confirm` | 384 × 256 | 64 | normal | Hộp xác nhận xoá: viền có điểm chu sa để báo nguy hiểm. |
| `frame-page` | 512 × 512 | 96 | normal | Trang viết/đọc ở giữa. Mép trên và dưới gợi trục cuộn tranh (nhưng mảnh, không lấn chữ); cạnh trái/phải gần như chỉ là một đường kim mờ. |
| `frame-toast` | 320 × 96 | 40 | normal, error | Thông báo nhỏ góc màn hình ("Đã lưu", "Đã đổi ngôn ngữ"). |

### B. Ô nhập — `ui/inputs/`

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Ghi chú |
|---|---|---|---|---|
| `input-field` | 200 × 88 | 22 | normal, hover, focus, error, disabled | Ô nhập một dòng và **cũng dùng cho ô nhập nhiều dòng** (textarea, ô ý tưởng ở Tạo cảnh) nên phải kéo cao được. `focus`: viền ngọc sáng; `error`: viền chu sa. |
| `input-select-arrow` | 40 × 40 | không cắt | normal, disabled | Mũi tên xổ xuống của ô chọn (model AI, độ tuổi). Hình vẽ tay, không dùng tam giác vector phẳng. |

### C. Nút — `ui/buttons/` (co giãn chủ yếu theo chiều ngang)

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|
| `btn-primary` | 240 × 88 | trên/dưới 24, trái/phải 44 | normal, hover, pressed, disabled | Nút chính: "Viết tiếp", "Tạo truyện mới", "Tạo cảnh". Nền chu sa, mép như dấu son/nét bút, viền kim mảnh. |
| `btn-secondary` | 240 × 88 | như trên | normal, hover, pressed, disabled | Nút phụ: "Tạo cảnh…", "Huỷ", "Xuất". Nền giấy/lụa trong mờ, viền mực/ngọc. |
| `btn-danger` | 240 × 88 | như trên | normal, hover, pressed, disabled | Nút "Xoá" trong hộp xác nhận. Viền và chữ chu sa, nền nhạt (khác hẳn `btn-primary`). |
| `btn-icon` | 88 × 88 | không cắt | normal, hover, pressed, disabled, on | Nút icon vuông/tròn trên thanh công cụ (cài đặt, menu, sáng/tối, đóng). Chỉ là khung; icon do code vẽ. |

### D. Điều khiển chọn — `ui/controls/`

| Tên | Kích thước @2x | Cắt đề xuất | Trạng thái | Dùng ở đâu |
|---|---|---|---|---|
| `segment-track` | 200 × 72 | 24 | normal | Rãnh của nhóm nút chuyển "Viết / Đọc", chọn số phương án 1–5. |
| `segment-thumb` | 160 × 60 | 20 | normal, hover | Ô đang chọn trượt trong rãnh. |
| `chip` | 160 × 64 | trên/dưới 20, trái/phải 30 | normal, hover, selected, disabled | Chip nhân vật, thẻ điều chỉnh chương, thể loại. |
| `tab-underline` | 240 × 16 | trái/phải 40 | normal, selected | Gạch dưới tab đang chọn: nét bút ngắn, hai đầu thon. |
| `toggle-track` | 104 × 60 | không cắt | off, on, disabled-off, disabled-on | Công tắc bật/tắt trong Cài đặt. |
| `toggle-knob` | 52 × 52 | không cắt | normal, disabled | Núm tròn như viên ngọc/hạt châu. |
| `checkbox` | 44 × 44 | không cắt | off, on, disabled | Ô đánh dấu; dấu tick vẽ bằng một nét bút. |
| `radio` | 44 × 44 | không cắt | off, on, disabled | Nút chọn một. |
| `slider-track` | 240 × 24 | trái/phải 12 | normal | Rãnh thanh trượt (cỡ chữ, thu phóng giao diện). |
| `slider-fill` | 240 × 24 | trái/phải 12 | normal | Phần đã chọn (ngọc → lam). |
| `slider-thumb` | 48 × 48 | không cắt | normal, hover, pressed | Núm kéo. |
| `progress-track` | 240 × 16 | trái/phải 8 | normal | Thanh tiến độ hôm nay. |
| `progress-fill` | 240 × 16 | trái/phải 8 | normal | Phần đã đạt, lặp được theo chiều ngang. |
| `row-selected-mark` | 16 × 96 | trên/dưới 24 | normal | Vạch đánh dấu chương đang chọn ở mép trái danh sách: nét bút dọc chu sa, kéo cao được. |

### E. Hoạ tiết rời — `ui/ornaments/` (không co giãn, code đặt lên góc khung)

| Tên | Kích thước @2x | Trạng thái | Ghi chú |
|---|---|---|---|
| `orn-peach-branch` | 480 × 320 | — | Cành đào nhỏ vươn từ góc trên trái (giống tinh thần ảnh mẫu `docs/ref/ui-mau-tien-hiep.webp`). Chỉ dùng cho hộp thoại lớn và màn chào, không gắn vào từng nút. |
| `orn-cloud-corner` | 200 × 200 | — | Xoáy mây kim nhũ, mọc từ góc trên trái. Code xoay/lật để dùng cho 4 góc. |
| `orn-divider` | 960 × 32, cắt trái/phải 120 | — | Đường phân cách nét bút có điểm giữa là một nút mây nhỏ; hai đầu thon. Kéo dài được. |

Tất cả nhóm A–E đều cần bản `-light` và `-dark`, trừ khi ghi khác.

## 5. Bằng chứng co giãn (bắt buộc)

Tạo `public/assets/theme/ui/_stretch-test.png`: mỗi khung/nút 9-slice được ghép thử ở **3 kích thước khác nhau** (nhỏ, vừa, rất dài hoặc rất cao, ví dụ nút rộng 160 / 320 / 640 px, khung 300 × 200 / 800 × 300 / 400 × 900), đặt trên cả nền `#F4EFE3` và `#0F1319`. Ảnh này để Claude kiểm tra không có góc méo hay vết nối ở cạnh.

## 6. Nộp bài

1. Lưu toàn bộ file vào `public/assets/theme/ui/` đúng thư mục con.
2. Tạo `public/assets/theme/ui/MANIFEST.md`: bảng `Tên file | Kích thước | Số cắt (T-P-D-T) | Trạng thái | Ghi chú`, kèm mục "Lệch khỏi brief".
3. Tạo `public/assets/theme/ui/_preview.png` (mọi file trên 2 nền) và `_stretch-test.png` (mục 5).
4. Báo người dùng để Claude kiểm tra.

## 7. Tiêu chí nghiệm thu

- [ ] Đủ file theo các bảng A–E, đủ trạng thái, đủ bản sáng/tối, đúng tên và thư mục.
- [ ] Các trạng thái của cùng thành phần cùng kích thước và cùng số cắt.
- [ ] `_stretch-test.png` cho thấy mọi khung kéo dài/kéo cao không méo góc, không lộ vết nối ở cạnh.
- [ ] Lòng khung trong suốt hoàn toàn; không có bóng đổ, viền trắng, ô bàn cờ.
- [ ] Không có chữ hay icon trong hình.
- [ ] Đúng bảng màu và phong cách đợt 01 (có màu, kim nhũ mảnh, điểm chu sa); hoạ tiết không lấn vào vùng chữ.
- [ ] Trạng thái `hover` / `pressed` / `selected` / `focus` / `disabled` phân biệt rõ bằng mắt trên cả 2 nền; `disabled` vẫn đọc ra là cùng thành phần.
- [ ] Nút và điều khiển cao ≥ 88 px @2x.
- [ ] Nét mảnh nhất ≥ 2 px @2x.
- [ ] Mỗi file ≤ 60 KB (trừ `orn-peach-branch` ≤ 200 KB); tổng thư mục `ui/` ≤ 2.5 MB.
- [ ] Có `MANIFEST.md`, `_preview.png`, `_stretch-test.png`.

## 8. Claude làm song song

- Viết component dùng 9-slice (`border-image`) cho khung, nút, ô nhập, chip, công tắc..., dùng placeholder CSS trong lúc chờ.
- Gắn bộ hình đợt 01 vào code thật của Writree trên một nhánh riêng để người dùng chạy thử trên máy.
