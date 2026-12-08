# Bàn giao 11 cho Codex: ảnh cho khung chat AI "Đàm đạo" (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4](../PHAN-CONG.md). PNG không nền, căn bố cục lúc tạo, chưa đạt thì tự tạo lại.
- Lưu vào `D:\App\Write\public\assets\theme\raw\11-chat\` đúng tên dưới đây, kèm `PROMPTS.md`. Không commit.
- Khung chat đã có trong app (bản máy tính, nút bong bóng chat trên thanh trên, hoặc Ctrl+L). Nó nằm ở cột phải, dùng lại khung gỗ và nút sẵn có, nên chỉ cần thêm ảnh nhân vật và icon.

## A. Tu tiên

Phong cách như các đợt trước: game tiên hiệp Trung Hoa, thuỷ mặc có màu, kim nhũ, chu sa (#B8432F), ngọc bích (#7FB7A4), giấy xuyến (#F4EFE3). Tĩnh, thưa, không mây cuộn rối.

| # | Tên file | Tỉ lệ | Mô tả |
|---|---|---|---|
| 1 | `tt-avatar.png` | 1 : 1 | Ảnh đại diện của AI: tiểu thư đồng tóc búi, áo xanh ngọc, cầm cuộn thư, nhìn chính diện, nửa người. Đặt trong khung tròn ngọc bích viền kim mảnh. Ngoài khung trong suốt |
| 2 | `tt-empty.png` | 3 : 2 | Hình khi chưa có tin nhắn: án thư gỗ thấp, chồng sách đóng chỉ, cuộn thư mở, nghiên mực, ngọn đèn dầu, một cành đào nhỏ. Không người. Nền trong suốt, mép tan mờ như thuỷ mặc |

## B. Giáng sinh

Phong cách như đợt 09: anime / manhwa Hàn, lineart, cel-shading, ít chi tiết, màu tươi pastel. Không chân thực.

| # | Tên file | Tỉ lệ | Mô tả |
|---|---|---|---|
| 3 | `xmas-avatar.png` | 1 : 1 | Ảnh đại diện của AI: cô bé tiên lùn (elf) đội mũ đỏ viền trắng, cầm bút lông vũ, nửa người, cười nhẹ. Trong khung tròn đỏ viền vàng có nhánh thông nhỏ. Ngoài khung trong suốt |
| 4 | `xmas-empty.png` | 3 : 2 | Hình khi chưa có tin nhắn: bàn gỗ nhỏ có xấp thư buộc nơ đỏ, cốc cacao, cây nến, nhánh thông. Không người. Nền trong suốt |

## C. Icon (dùng chung hai chủ đề)

Cùng bộ với `public/assets/theme/buttons/icons/` (xem `_sheet.png`): một màu đen, nền trong suốt, 1 : 1, cạnh ≥ 512 px, nét mực bút lông dày đều như bộ cũ, lề ~10%, thu nhỏ 16 px vẫn nhận ra.

| # | Tên file | Hình vẽ |
|---|---|---|
| 5 | `messages-square.png` | Hai ô lời thoại chồng lệch nhau |
| 6 | `paperclip.png` | Kẹp giấy |
| 7 | `folder-open.png` | Thư mục mở |
| 8 | `send.png` | Máy bay giấy (gửi) |
| 9 | `square-pen.png` | Ô vuông có cây bút chéo (cuộc trò chuyện mới) |
| 10 | `bookmark-plus.png` | Dải đánh dấu sách có dấu + |
| 11 | `refresh-cw.png` | Mũi tên vòng tròn (đọc lại) |
| 12 | `image.png` | Khung ảnh có núi và mặt trời |

## Tiêu chí nhìn bằng mắt

- Ảnh 1 và 3: mặt nhân vật rõ khi thu nhỏ còn 34 px; khung tròn nằm đúng giữa ảnh.
- Ảnh 2 và 4: vật nằm giữa, đặt trên nền gỗ đỏ sẫm vẫn nổi.
- Ảnh 5–12 đặt cạnh `_sheet.png` nhìn như cùng một bộ.
