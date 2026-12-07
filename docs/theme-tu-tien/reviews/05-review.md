# Review đợt 05 — Thanh công cụ và ô (Claude, 2026-12-07)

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
| `stat-tile` | Chữ nhật xanh bạc hà phẳng, không viền kim, không nút mây. | Thẻ ngọc bài đứng: ngọc bích có vân, viền kim, đỉnh có nút mây và lỗ xâu dây, lòng trơn. Vùng chữ rộng tối thiểu 70% bề ngang. |
| `progress-fill` | Dải xanh lá phẳng. | Dòng mực ngọc trong rãnh: có ánh sáng chảy, vân mực loang nhẹ, lặp ngang liền mạch. |
| `field-area-*-dark`, `field-line-*-dark` | Khung be rộng bao quanh một tấm xám phẳng; lòng chữ quá hẹp so với số cắt (40/28), chữ tràn ra khung. | Lụa xanh mực có vân trên khung gỗ sẫm, góc đồng giống bản sáng. Viền gỗ + góc nằm trọn trong vùng cắt, lòng lụa bắt đầu ngay sau đường cắt. |
