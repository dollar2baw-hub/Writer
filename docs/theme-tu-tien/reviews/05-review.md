# Review đợt 05 — Thanh công cụ và ô (Claude, 2026-12-07)

> **Codex: các ảnh cần tạo lại đã gom vào [handoffs/06-codex-tao-lai.md](../handoffs/06-codex-tao-lai.md)** (chỉ tạo ảnh). File này là ghi chú review của Claude; các toạ độ/số cắt bên dưới là để Claude hậu kỳ, Codex không cần đo theo.

Đã gắn vào app (commit trên nhánh `claude/project-thread-8kpwof`). Số cắt, kích thước, tên file đều đúng; không SVG; không file < 5 KB.

## Đạt, đã dùng

| File | Nhận xét |
|---|---|
| `tb-bar` | Đẹp: gỗ tử đàn, hai đầu chạm mây kim. Dùng làm nền thanh công cụ. |
| `tb-tray`, `tb-key`, `tb-counter` | Dùng được. |
| `card-board`, `card-title-band` | Rất tốt, đúng tinh thần bảng gỗ treo. Dùng cho 3 thẻ cột phải. |
| `field-area-*-light`, `field-line-*-light` | Tốt: giấy ngà, góc đồng. Đang dùng cho **cả hai theme**. |
| `progress-track`, `progress-cap` | Dùng được. |

## Cần làm lại (giữ nguyên tên, kích thước, số cắt)

Các file dưới đây trông phẳng như dựng bằng code (mảng màu đều, không vân, không chất liệu). Làm lại bằng công cụ tạo ảnh theo brief 04 mục 2A.

| File | Vấn đề | Yêu cầu |
|---|---|---|
| `tb-slip-*` | Chỉ là thanh cam/đỏ phẳng, không ra thẻ trúc. | Thẻ trúc thật: vân trúc dọc, một mắt trúc ở mỗi đầu, hai đầu cắt vát, dây buộc son nhỏ ở đầu trái (trong vùng cắt 56 px). `on` = trúc sơn son bóng. |
| `tb-seal-save-*` | Ô vuông đỏ phẳng. | Khối ấn triện nhìn chính diện: mặt son có mép loang, viền khắc, núm ấn nhỏ phía trên hoặc tua; lòng giữa trơn để code đặt icon. `saved` có vòng kim; `dirty` có ánh kim chớp ở mép. |
| `stat-tile` | Chữ nhật xanh bạc hà phẳng, quá hẹp: chữ "phút đọc" tràn ra ngoài. Người dùng chê xấu, **đã bỏ khỏi app**. | Không cần làm lại. Đã thay bằng khay sơn mài vẽ bằng CSS, người dùng đã duyệt ("đây là kết quả tôi cần"). |
| `progress-fill` | Dải xanh lá phẳng. | Dòng mực ngọc trong rãnh: có ánh sáng chảy, vân mực loang nhẹ, lặp ngang liền mạch. |
| `field-area-*-dark`, `field-line-*-dark` | Khung be rộng bao quanh một tấm xám phẳng; lòng chữ quá hẹp so với số cắt (40/28), chữ tràn ra khung. | Lụa xanh mực có vân trên khung gỗ sẫm, góc đồng giống bản sáng. Viền gỗ + góc nằm trọn trong vùng cắt, lòng lụa bắt đầu ngay sau đường cắt. |

## Bổ sung sau lần test thứ hai (người dùng)

### `tb-bar` — vẽ lại cho khớp bố cục

Người dùng: "nền thanh trên vẫn bị đè, chỉ có tạo lại cho khớp thôi". Bản hiện tại có các đường chỉ kim chạy ngang **bên trong** lòng thanh, nên khay và phím đặt lên trông như đè lên hoạ tiết, không nằm trong khung.

Làm lại `tb-bar-normal-light.png` / `-dark.png`, **giữ 1200 × 112 và số cắt 0-160-0-160**:
- Thân thanh (vùng giữa, x 160 → 1040) là **một dải gỗ tử đàn trơn, đồng đều**, cao từ y 16 đến y 96 (80 px), **không có chỉ kim hay hoạ tiết bên trong**; chỉ có một chỉ kim mảnh ở mép trên (y 16–19) và mép dưới (y 93–96).
- Code đặt các khay cao 76 px @2x (38 px thật), căn giữa theo chiều dọc ở y 18 → 94; phím ngà 60 px @2x ở y 26 → 86. Lòng thanh phải đủ trống cho các vật này nằm gọn.
- Hai đầu (x 0–160 và 1040–1200) giữ hoạ tiết mây chạm như cũ, nhưng **không lấn vào trong quá x 150 / 1050**.
- Kèm `toolbar/_mock.png` mới: ghép đúng vị trí trên (khay + phím + ấn Lưu) để thấy mọi thứ nằm trong khung.

### Ô nhập bản tối — ưu tiên cao

Người dùng: ô nhập ở hộp thoại thông tin truyện "sáng hẳn" ở chế độ tối, "cần asset những cái này bản tối". Hiện code tạm dùng khung ô nhập tối của đợt 02 (viền kim mảnh, lòng tối) cho mọi ô trong chế độ tối.

Làm lại `field-area-*-dark` và `field-line-*-dark` (giữ kích thước, số cắt, trạng thái):
- Lòng: **lụa xanh mực sẫm** (#141B24 → #1B2430, có vân lụa rất nhẹ), không phải tấm xám phẳng; chữ màu #F1E7D2 phải đọc rõ.
- Khung: gỗ sẫm mảnh + chỉ kim, góc bọc đồng chạm mây giống bản sáng, **nằm trọn trong vùng cắt** (40 px cho area, 28/40 px cho line); lòng lụa bắt đầu ngay sau đường cắt.
- `hover`: chỉ kim sáng hơn; `focus`: góc đồng sáng + viền ngọc #6FC2B0 mảnh; **không đổi màu lòng** (người dùng phàn nàn ô API "trỏ vào lại nhảy qua màu sáng").
