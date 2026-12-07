# Bàn giao 08 cho Codex — 31 icon còn thiếu + 3 khung điện thoại (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4](../PHAN-CONG.md):
  - dùng công cụ tạo ảnh AI;
  - nền trong suốt;
  - căn bố cục ngay khi tạo;
  - chưa đạt thì tự tạo lại.
- **Không** đo, cắt 9-slice, làm trạng thái, bản sáng/tối, mockup hay preview. Claude làm hết.
- Lưu PNG vào `D:\App\Write\public\assets\theme\raw\08\` đúng tên dưới đây, kèm `PROMPTS.md` (tên ảnh → prompt). Không commit.
- Đây là toàn bộ phần "Cần" trong [DANH-MUC-ASSET.md](../DANH-MUC-ASSET.md) (M-08…M-38, M-42, M-49, M-52).

## A. 31 icon (M-08…M-38)

Phải **cùng bộ** với 29 icon đã có ở `public/assets/theme/buttons/icons/`. Mở `_sheet.png` trong thư mục đó để xem mẫu.

**Yêu cầu chung cho icon**
- Một màu đen, nền trong suốt, tỉ lệ 1 : 1, cạnh ≥ 512 px.
- Nét mực bút lông: đầu nét hơi thon, dày đều như bộ cũ. Không tô bóng, không viền màu.
- Hình nằm giữa, lề trong suốt khoảng 10% mỗi bên.
- Đơn giản, thu nhỏ còn 16 px vẫn nhận ra.
- Không chữ, trừ chỗ ghi rõ.

| # | Tên file | Hình vẽ |
|---|---|---|
| 1 | `alert-triangle.png` | Tam giác cảnh báo có dấu chấm than |
| 2 | `arrow-left-right.png` | Hai mũi tên ngang ngược chiều, chồng lệch nhau |
| 3 | `arrow-right.png` | Mũi tên sang phải |
| 4 | `chevron-left.png` | Dấu `<` |
| 5 | `chevron-right.png` | Dấu `>` |
| 6 | `chevron-up.png` | Dấu `^` (như `chevron-down` lật lên) |
| 7 | `check-circle.png` | Dấu tích trong vòng tròn |
| 8 | `check-square.png` | Dấu tích trong ô vuông |
| 9 | `square.png` | Ô vuông trống |
| 10 | `clapperboard.png` | Bảng clapper quay phim (dùng cho "Tạo cảnh") |
| 11 | `copy.png` | Hai tờ giấy chồng lệch |
| 12 | `download.png` | Mũi tên xuống chạm khay (ngược với `export`) |
| 13 | `edit.png` | Bút lông viết lên một nét gạch |
| 14 | `external-link.png` | Ô vuông có mũi tên chéo thoát ra góc trên phải |
| 15 | `file-text.png` | Tờ giấy gấp góc có 3 dòng kẻ |
| 16 | `file-code.png` | Tờ giấy gấp góc có dấu `< >` |
| 17 | `flame.png` | Ngọn lửa |
| 18 | `key.png` | Chìa khoá cổ |
| 19 | `languages.png` | Hai ô thoại chồng nhau, một ô có chữ "A", ô kia có chữ "文" |
| 20 | `layers.png` | Ba tấm hình thoi xếp chồng |
| 21 | `maximize.png` | Bốn góc vuông chĩa ra ngoài |
| 22 | `minimize.png` | Bốn góc vuông chĩa vào trong |
| 23 | `minus.png` | Một nét ngang (cùng độ dày với `plus`) |
| 24 | `plus-circle.png` | Dấu cộng trong vòng tròn |
| 25 | `rotate-ccw.png` | Mũi tên vòng ngược chiều kim đồng hồ |
| 26 | `scaling.png` | Chữ "A" nhỏ cạnh chữ "A" lớn |
| 27 | `scan-search.png` | Kính lúp trong khung bốn góc |
| 28 | `shield.png` | Tấm khiên trơn |
| 29 | `shield-check.png` | Tấm khiên có dấu tích |
| 30 | `sliders.png` | Ba thanh ngang, mỗi thanh có một núm ở vị trí khác nhau |
| 31 | `wand.png` | Đũa phép chéo, đầu có 2–3 tia sáng nhỏ |

## B. 3 khung điện thoại (M-42, M-49, M-52)

**Yêu cầu chung**
- Nhìn chính diện, không phối cảnh, không bóng đổ ra ngoài vật, không chữ, không hoạ tiết góc rườm rà.
- Cùng chất liệu với đợt 07: sơn mài đỏ sẫm #2A0F0B–#3A1610, chỉ kim #C49A45–#D8B25A, lụa mực #141B24.
- Lòng **trơn đều** để đặt nội dung.
- Mỗi ảnh có **2 bản**:
  - bản tối: tên như dưới;
  - bản sáng: thêm `-light`, lòng giấy ngà #F4EFE3.

| # | Tên file | Tỉ lệ | Mô tả | Căn chỉnh khi tạo |
|---|---|---|---|---|
| 32 | `m-topbar.png` (+ `-light`) | 8 : 1 | Thanh trên cùng điện thoại: dải sơn mài góc vuông như `tb-band` đợt 07, một chỉ kim sát mép dưới. | Phủ kín ảnh, lề ≤ 1%. Không hoạ tiết ở hai đầu. |
| 33 | `m-sheet.png` (+ `-light`) | 3 : 4 | Bảng trượt từ dưới lên: tấm lụa (tối) / giấy (sáng), viền kim mảnh, mép trên có một tay nắm ngọc bích nhỏ hình thanh ngang ở giữa. | Góc trên vuông. Tay nắm nằm trong 6% chiều cao trên cùng. Viền đều bốn cạnh, mảnh (≈2% cạnh ngắn). |
| 34 | `m-drawer.png` (+ `-light`) | 1 : 3 | Ngăn kéo thư viện trượt từ trái: tấm lụa/giấy dọc, mép phải có một nẹp gỗ sơn mài mảnh có chỉ kim. | Nẹp chỉ ở cạnh phải, rộng ≈4% chiều rộng. Ba cạnh còn lại chỉ có chỉ kim mảnh. |

## Tự kiểm trước khi báo xong (chỉ nhìn bằng mắt)

- [ ] Đủ 31 icon + 6 file khung (3 tối + 3 sáng), đúng tên, nền trong suốt sạch.
- [ ] Đặt cạnh `_sheet.png`: 31 icon mới nhìn cùng một bộ với 29 icon cũ (cùng độ dày nét, cùng cỡ).
- [ ] Mỗi icon nhận ra được khi thu nhỏ còn 16 px.
- [ ] Khung điện thoại: lòng trơn, góc vuông, không hoạ tiết rối.
- [ ] Không ảnh nào trông phẳng như vẽ bằng code.
