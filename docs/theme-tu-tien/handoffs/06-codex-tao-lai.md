# Bàn giao 06 cho Codex — Tạo lại 8 ảnh (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4 "Cách tạo hình"](../PHAN-CONG.md): dùng công cụ tạo ảnh AI, nền trong suốt, căn bố cục ngay khi tạo, chưa đạt thì tự tạo lại.
- **Không** đo, cắt 9-slice, làm trạng thái hover/pressed, làm bản sáng/tối, mockup, preview hay MANIFEST. Claude làm hết phần đó.
- Lưu PNG vào `D:\App\Write\public\assets\theme\raw\06\` với đúng tên dưới đây. Kèm `PROMPTS.md` (tên ảnh → prompt). Không commit.

## Yêu cầu chung cho mọi ảnh

- Nhìn **chính diện**, không nghiêng, không phối cảnh, không bóng đổ ra ngoài vật, **không chữ**.
- Vật nằm giữa ảnh, lề trong suốt đều 2–4% mỗi bên.
- Chất liệu thật (vân gỗ, vân trúc, ánh kim, vân lụa), **không phẳng như vẽ bằng code**.
- Bảng màu: gỗ tử đàn đỏ sẫm, kim nhũ #C49A45–#D8B25A, chu sa #B8432F, ngọc #6FC2B0, mực lam #141B24.
- Cạnh dài ≥ 1024 px, giữ đúng **tỉ lệ khung** ghi ở mỗi ảnh.

## Danh sách ảnh

| # | Tên file | Tỉ lệ khung | Mô tả | Căn chỉnh khi tạo |
|---|---|---|---|---|
| 1 | `tb-bar.png` | 21 : 2 (rất dài, thấp) | Thanh gỗ tử đàn nằm ngang làm nền thanh công cụ. Hai đầu bọc đồng chạm mây cuộn kim. | **Thân giữa là gỗ trơn đồng đều**, chỉ có một chỉ kim mảnh sát mép trên và mép dưới, **không có hoạ tiết hay đường kẻ nào bên trong thân**. Hoạ tiết hai đầu chỉ chiếm khoảng 1/8 chiều dài mỗi bên. Thân cao khoảng 70% chiều cao ảnh, nằm giữa. |
| 2 | `tb-slip.png` | 3 : 1 | Thẻ trúc vàng nằm ngang: vân trúc dọc, mỗi đầu một mắt trúc, hai đầu cắt vát, sợi dây son nhỏ buộc ở đầu trái. | Đối xứng trái phải (trừ sợi dây). Giữa thẻ trơn, đủ chỗ đặt chữ. |
| 3 | `tb-slip-on.png` | 3 : 1 | Cùng thẻ trúc như ảnh 2 nhưng **sơn son bóng** (đỏ chu sa), mắt trúc viền kim. | Cùng bố cục, cùng vị trí với ảnh 2 để chồng khít. |
| 4 | `tb-seal-save.png` | 1 : 1 | Khối ấn triện son nhìn chính diện: mặt son có mép loang như dấu đóng thật, viền khắc chìm, góc hơi vát. | Mặt ấn chiếm ~80% ảnh, ở giữa. Lòng mặt ấn trơn (code đặt icon lên). |
| 5 | `tb-seal-save-saved.png` | 1 : 1 | Cùng ấn như ảnh 4, son nhạt hơn và có **một vòng kim mảnh** bao quanh mặt ấn (đã lưu). | Cùng vị trí với ảnh 4. |
| 6 | `progress-fill.png` | 12 : 1 | Dòng mực ngọc phát sáng nhẹ chảy theo chiều ngang, có vệt ánh sáng và vân mực loang. | **Lặp ngang liền mạch** (mép trái nối khít mép phải). Không có đầu, không có hoạ tiết riêng. |
| 7 | `field-area-dark.png` | 8 : 5 | Ô nhập nhiều dòng cho chế độ tối: khung gỗ sẫm mảnh có chỉ kim, 4 góc bọc đồng chạm mây nhỏ; lòng là **lụa xanh mực sẫm** (#141B24 → #1B2430) có vân lụa rất nhẹ. | Khung mảnh (khoảng 6% cạnh ngắn), góc đồng nhỏ nằm gọn trong góc. **Lòng lụa chiếm gần hết ảnh** và trơn đều để chữ sáng đọc rõ. |
| 8 | `field-line-dark.png` | 7 : 2 | Ô nhập một dòng cùng kiểu ảnh 7. | Như ảnh 7; khung và góc nhỏ hơn cho vừa ô thấp. |

## Tự kiểm trước khi báo xong (chỉ nhìn bằng mắt)

- [ ] Đủ 8 ảnh, đúng tên, nền trong suốt sạch.
- [ ] Ảnh 1: thân giữa trơn, không có đường kẻ bên trong.
- [ ] Ảnh 2–3 và 4–5 chồng lên nhau khít (cùng vị trí, cùng cỡ).
- [ ] Ảnh 6 nối đầu với đuôi không thấy vết.
- [ ] Ảnh 7–8 lòng tối, rộng, không phải tấm xám phẳng.
- [ ] Không ảnh nào trông phẳng như vẽ bằng code.
