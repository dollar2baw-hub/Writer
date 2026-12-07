# Bàn giao 10 cho Codex: vẽ lại bộ nút chủ đề Tu tiên (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4](../PHAN-CONG.md), giống đợt 09.
- Lưu PNG vào `D:\App\Write\public\assets\theme\raw\10-nut-tu-tien\` đúng tên dưới đây, kèm `PROMPTS.md`. Không commit.
- **Ảnh mẫu** là bộ nút đang dùng: giữ đúng **vật** và **bố cục** của mẫu, chỉ vẽ lại cho đẹp, nét và rõ hơn (bộ cũ nhỏ, mờ, có vết bẩn).
  - Mẫu nằm ở `D:\App\Write\public\assets\theme\buttons\` (file `*-normal-dark.png`).
  - Ví dụ: ảnh 1 xem `text\btn-lenh-bai-normal-dark.png`.

## Phong cách

- Giữ phong cách tu tiên của app: **game tiên hiệp Trung Hoa, trang trọng**, chất liệu ngọc, kim nhũ, sơn son, giấy lụa.
- Màu theo [PHAN-CONG.md mục 5](../PHAN-CONG.md):

  | Màu | Mã |
  |---|---|
  | Chu sa | #B8432F |
  | Kim nhũ | #C49A45 |
  | Ngọc bích | #7FB7A4 |
  | Thạch lục | #3E7C74 |
  | Giấy xuyến | #F4EFE3 |

- Hoạ tiết (mây cuộn kim, đầu trục) chỉ ở **hai đầu**. **Phần giữa trơn đều**, một mảng màu, để đặt chữ và kéo dài được.
- Nhìn chính diện, không phối cảnh, không bóng đổ ra ngoài vật. Lề trong suốt 2–4%.
- Không chữ. Cạnh dài ≥ 1024 px.

## Danh sách

| # | Tên file | Tỉ lệ | Mẫu | Mô tả | V |
|---|---|---|---|---|---|
| 1 | `btn-primary.png` | 3 : 1 | `text\btn-lenh-bai` | Nút chính: lệnh bài sơn son đỏ, viền kim, hai đầu có mây cuộn kim. Lòng đỏ trơn, để đặt chữ trắng ngà | V-50 |
| 2 | `btn-secondary.png` | 10 : 3 | `text\btn-cuon-thu` | Nút phụ: cuộn thư giấy ngà, hai đầu là trục gỗ có nắp đồng. Lòng giấy trơn, để đặt chữ mực | V-51 |
| 3 | `btn-ai.png` | 3 : 1 | `text\btn-ngoc-phu` | Nút AI: ngọc phù bích ngọc, hai đầu có mây cuộn chạm nổi. Lòng ngọc trơn, vân rất nhẹ | V-52 |
| 4 | `btn-danger.png` | 3 : 1 | `text\btn-an-son` | Nút xoá: khung sơn son đỏ, viền kim mảnh, lòng giấy ngà trơn | V-53 |
| 5 | `btn-primary-sm.png` | 25 : 9 | `text\btn-lenh-bai-sm` | Bản nhỏ gọn của ảnh 1, mây cuộn hai đầu nhỏ hơn | V-54 |
| 6 | `chip.png` | 25 : 9 | `group\chip-ngoc` | Thẻ ngọc bích, viền kim, hai đầu gắn hạt chu sa tròn. Lòng ngọc trơn | V-55 |
| 7 | `chip-on.png` | 25 : 9 | `group\chip-ngoc` | Như ảnh 6 nhưng lòng ngọc sáng hơn, viền kim đậm hơn (đang chọn). **Chồng khít** ảnh 6 | V-55 |
| 8 | `segment-rail.png` | 40 : 11 | `group\segment-rail` | Rãnh dài ngọc bích nhạt, viền kim, hai đầu bo có mây cuộn nhỏ. Thân trơn | V-56 |
| 9 | `round-lg.png` | 1 : 1 | `icon\icon-ngoc-boi` | Nút tròn lớn: ngọc bội tròn, vành ngọc có mây kim, lòng giấy ngà trơn để đặt icon. **Bỏ dây treo và tua đỏ**, ngọc bội nằm giữa ảnh | V-58 |
| 10 | `round-lg-on.png` | 1 : 1 | `icon\icon-ngoc-boi-on` | Như ảnh 9 nhưng lòng chu sa đỏ nhạt (đang bật). **Chồng khít** ảnh 9 | V-58 |
| 11 | `round-sm.png` | 1 : 1 | `icon\icon-hat-chau` | Nút tròn nhỏ: hạt ngọc bích tròn trong vành kim, lòng trơn. **Không có vết đen** như mẫu cũ | V-59 |

## Tiêu chí nhìn bằng mắt

- Đặt cạnh mẫu cũ thì nhận ra ngay là cùng vật, nhưng nét hơn, sạch hơn.
- Lòng nút trơn: đặt chữ hay icon lên giữa vẫn đọc rõ.
- Ảnh 9–11: lòng tròn nằm đúng giữa ảnh.
- Các ảnh "chồng khít" trùng khung với ảnh gốc, chỉ khác màu lòng.
