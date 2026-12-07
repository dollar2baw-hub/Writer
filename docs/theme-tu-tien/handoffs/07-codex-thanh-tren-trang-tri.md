# Bàn giao 07 cho Codex — Thanh trên góc vuông, nút chìm, và bộ trang trí (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4](../PHAN-CONG.md): công cụ tạo ảnh AI, nền trong suốt, căn bố cục ngay khi tạo, chưa đạt thì tự tạo lại.
- **Không** đo, cắt 9-slice, làm hover/pressed, bản sáng/tối, mockup, preview hay MANIFEST. Claude làm hết.
- Lưu PNG vào `D:\App\Write\public\assets\theme\raw\07\` đúng tên dưới đây, kèm `PROMPTS.md` (tên ảnh → prompt). Không commit.

## Vì sao làm lại

Người dùng chê thanh trên: góc có hoạ tiết nên trông như "bừa lên" ô viết chứ không như mở ra ô viết bên dưới. Thanh mới phải **góc vuông nhọn**, phẳng, đúng bằng chiều rộng cột chữ. Các nút trên thanh làm kiểu **chìm (lõm vào)** giống ô hiển thị dung lượng; bật thì chuyển sang son đỏ. Đường cong xanh vàng ngoằn ngoèo đã bị bỏ vì rối mắt — **bộ trang trí mới phải tĩnh, thưa, nhạt**.

## Yêu cầu chung

- Nhìn chính diện, không phối cảnh, không bóng đổ ra ngoài vật, **không chữ**.
- Chất liệu thật (sơn mài, vân gỗ, kim nhũ, giấy lụa, mực loang), không phẳng như vẽ bằng code.
- Bảng màu: sơn mài đỏ sẫm #2A0F0B–#3A1610, kim nhũ #C49A45–#D8B25A, chu sa #A8341F–#B8432F, ngọc #6FC2B0, mực lam #141B24, thanh lục sơn thuỷ (lam ngọc, lục đá).
- **Không** dây leo, mây cuộn xoắn, đường lượn sóng hay chỉ kim chạy ngoằn ngoèo.
- Cạnh dài ≥ 1024 px, đúng tỉ lệ khung ghi ở mỗi ảnh.

## A. Tạo lại (thanh trên)

| # | Tên file | Tỉ lệ | Mô tả | Căn chỉnh khi tạo |
|---|---|---|---|---|
| 1 | `tb-band.png` | 16 : 1 | Tấm sơn mài đỏ sẫm hình chữ nhật, **4 góc vuông nhọn**, một chỉ kim mảnh chạy thẳng sát mép trên và mép dưới. | **Không có hoạ tiết ở góc hay hai đầu.** Thân trơn đều, có vân sơn mài và ánh bóng rất nhẹ. Tấm phủ kín ảnh, lề trong suốt ≤ 1%. |
| 2 | `tb-band-light.png` | 16 : 1 | Như ảnh 1 nhưng sơn son nâu đỏ sáng hơn (#5A2418–#47190F) cho giao diện sáng. | Cùng bố cục ảnh 1. |
| 3 | `well.png` | 3 : 1 | Ô **lõm chìm** vào mặt sơn mài: lòng tối hơn mặt xung quanh, mép trên có bóng đổ vào trong, mép dưới bắt sáng mảnh, viền kim rất mảnh. Góc vuông (bo tối đa 2 px). | Lòng ô trơn đều để đặt chữ/icon. Ô phủ gần kín ảnh, lề 2%. |
| 4 | `well-on.png` | 3 : 1 | Cùng ô như ảnh 3 nhưng lòng là **son chu sa** bóng, viền kim sáng hơn (đang bật). | Chồng khít ảnh 3. |
| 5 | `well-sq.png` | 1 : 1 | Ô lõm vuông cho nút icon (+, −, hoàn tác, toàn màn hình), cùng chất liệu ảnh 3. | Ô phủ gần kín ảnh, lề 2%. |
| 6 | `well-sq-on.png` | 1 : 1 | Như ảnh 5, lòng son chu sa. | Chồng khít ảnh 5. |

## B. Bộ trang trí (bắt đầu)

Trang trí đặt ở **nền và rìa**, nằm dưới chữ, nên phải nhạt, thưa, chừa nhiều khoảng trống.

| # | Tên file | Tỉ lệ | Mô tả | Căn chỉnh khi tạo |
|---|---|---|---|---|
| 7 | `deco-mountains.png` | 4 : 1 | Dãy núi xa thanh lục sơn thuỷ, lam ngọc nhạt dần vào sương, chân núi tan vào trong suốt. | Núi chỉ ở **nửa dưới** ảnh, nửa trên trong suốt. Mép trái/phải mờ dần (để đặt dưới đáy trang). |
| 8 | `deco-branch-corner.png` | 1 : 1 | Một cành đào thưa (5–7 bông, vài nụ) mọc từ **góc trên phải** chìa vào trong. Nét mực thanh, cánh hồng phấn. | Gốc cành chạm đúng mép trên và mép phải; ¾ ảnh còn lại trống. |
| 9 | `deco-cranes.png` | 3 : 1 | Ba con hạc bay thành hàng xa, nét mực nhỏ, có chút đỏ trên đầu. | Hạc chiếm khoảng 30% giữa ảnh, xung quanh trong suốt. |
| 10 | `deco-divider.png` | 12 : 1 | Đường phân cách **thẳng**: một chỉ kim mảnh, giữa có một viên ngọc nhỏ hoặc hình thoi kim. | Đường thẳng tuyệt đối, đối xứng trái phải, hai đầu mờ dần. Không cong, không lượn. |
| 11 | `deco-seal-corner.png` | 1 : 1 | Dấu triện son nhỏ hình vuông, mép loang như dấu đóng thật, lòng khắc hoa văn trừu tượng (**không chữ**). | Dấu chiếm ~70% ảnh, ở giữa. |
| 12 | `deco-empty.png` | 4 : 3 | Minh hoạ màn trống: nghiên mực, bút lông gác trên giá bút, cuộn giấy mở, một nhành đào nhỏ — tĩnh vật thuỷ mặc có màu. | Cụm vật ở giữa, chiếm ~60% ảnh, xung quanh trong suốt. |

## Tự kiểm trước khi báo xong (chỉ nhìn bằng mắt)

- [ ] Đủ 12 ảnh, đúng tên, nền trong suốt sạch (không viền trắng quanh vật).
- [ ] Ảnh 1–2: góc vuông nhọn, **không** hoạ tiết ở góc hay hai đầu.
- [ ] Ảnh 3–6: nhìn rõ là ô **lõm vào**, không phải nút nổi lên.
- [ ] Ảnh 3–4 và 5–6 chồng lên nhau khít.
- [ ] Ảnh 7–12: thưa, nhạt, không có đường lượn ngoằn ngoèo.
- [ ] Không ảnh nào trông phẳng như vẽ bằng code.
