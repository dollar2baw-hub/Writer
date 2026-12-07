# Bàn giao 09 cho Codex — Chủ đề Giáng sinh (chỉ tạo ảnh)

- **Người giao:** Claude · **Người nhận:** Codex
- **Việc của Codex chỉ là tạo ảnh** theo [PHAN-CONG.md mục 4](../PHAN-CONG.md):
  - dùng công cụ tạo ảnh AI;
  - nền trong suốt (trừ ảnh nền, texture);
  - căn bố cục ngay khi tạo;
  - chưa đạt thì tự tạo lại.
- **Không** đo, cắt, làm trạng thái hover/pressed, mockup hay preview. Claude làm hết.
- Lưu PNG vào `D:\App\Write\public\assets\theme\raw\09-xmas\` đúng tên dưới đây, kèm `PROMPTS.md`. Không commit.
- Mỗi ảnh thay đúng một vị trí trong khuôn [KHUON-GIAO-DIEN.md](../KHUON-GIAO-DIEN.md). Mã `V-xx` trong bảng là vị trí tương ứng.

## Phong cách

> **Cập nhật:** người dùng muốn phong cách **anime / manhwa Hàn Quốc**, không chân thực. Ảnh nào đã tạo theo kiểu chân thực, nhiều chi tiết thì **tạo lại**.

- **Nét vẽ:** minh hoạ 2D kiểu anime / manhwa (webtoon Hàn):
  - đường viền (lineart) rõ, mảnh, đều;
  - tô màu cel-shading 2–3 tầng sáng tối;
  - highlight trắng gọn trên vật bóng (quả châu, nơ, kim nhũ).
- **Ít chi tiết:**
  - hình khối đơn giản, mảng màu sạch;
  - không vân gỗ/vân nhung chân thực, không nhiễu hạt;
  - chất liệu chỉ gợi bằng vài nét.
- **Màu:** tươi, sáng, hơi pastel. Mảng màu phẳng có chuyển sắc nhẹ, ánh sáng mềm kiểu ảnh bìa webtoon.

  | Màu | Mã |
  |---|---|
  | Đỏ | #D7263D |
  | Xanh thông | #2E8B57 |
  | Kim | #F2C14E |
  | Trắng tuyết | #FFF8F0 |
  | Đêm xanh tím | #1B1F3B |

- **Không khí:** Giáng sinh ấm, dễ thương, gọn gàng:
  - tuyết rơi thành chấm tròn;
  - ánh đèn là đốm sáng bokeh tròn;
  - sao 4–5 cánh đơn giản.
- Ảnh nền (1–4) như tranh nền anime: phong cảnh vẽ tay, chiều sâu bằng các lớp màu, không giống ảnh chụp.
- **Không chữ.** Không nhân vật người (riêng ảnh 15 chỉ là bóng xe tuần lộc xa).
- Khung, nút, ô: hoạ tiết chỉ ở **góc hoặc hai đầu**, phần cạnh và lòng **trơn đều** (một mảng màu) để kéo dài được.
- Nhìn chính diện, không phối cảnh, không bóng đổ ra ngoài vật. Vật nằm giữa ảnh, lề trong suốt 2–4%.
- Cạnh dài ≥ 1024 px, đúng tỉ lệ ghi ở từng ảnh.
- Các mô tả bên dưới ("gỗ thông", "nhung"…) chỉ để biết **là vật gì**. Vẽ chúng theo phong cách anime ở trên, không vẽ chân thực.

## A. Nền và thương hiệu

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 1 | `bg-desktop-night.png` | 16 : 9 | Làng tuyết đêm Giáng sinh: đồi tuyết, rừng thông, vài mái nhà sáng đèn ấm, trời đêm xanh có sao và trăng. Chi tiết dồn về hai mép và đáy, **vùng giữa tối dịu, gần trống** | V-01 |
| 2 | `bg-desktop-day.png` | 16 : 9 | Cùng cảnh lúc ban ngày tuyết trắng, trời xám bạc. Cùng địa hình với ảnh 1 | V-01 |
| 3 | `bg-mobile-night.png` | 9 : 16 | Cảnh ảnh 1 bố cục dọc: chi tiết ở 1/4 dưới và mép trên, giữa gần trống | V-02 |
| 4 | `bg-mobile-day.png` | 9 : 16 | Bản ban ngày của ảnh 3 | V-02 |
| 5 | `tex-dark.png` | 1 : 1, **lặp liền mạch** | Vân nhung xanh đêm rất mờ (#0E1A2B–#14233A) | V-03 |
| 6 | `tex-light.png` | 1 : 1, **lặp liền mạch** | Vân giấy kem có đốm tuyết li ti rất mờ (#F8F4EC) | V-03 |
| 7 | `logo.png` | 1 : 1 | Biểu tượng vuông: ngôi sao kim nhũ trên nền đỏ nhung bo góc nhẹ. Rõ khi thu còn 24 px | V-04 |

## B. Thanh công cụ và trang trí khung viết

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 8 | `tb-band.png` | 16 : 1 | Dải gỗ thông sơn đỏ nhung, **góc vuông**, một chỉ kim mảnh sát mép trên và dưới, thân trơn. Không hoạ tiết hai đầu | V-13 |
| 9 | `tb-band-light.png` | 16 : 1 | Như ảnh 8 nhưng gỗ thông màu kem tuyết | V-13 |
| 10 | `well.png` | 3 : 1 | Ô **lõm chìm** vào mặt gỗ: lòng tối hơn, bóng đổ vào trong ở mép trên, viền kim rất mảnh, góc vuông | V-30 |
| 11 | `well-on.png` | 3 : 1 | Như ảnh 10, lòng đỏ nhung bóng (đang bật). Chồng khít ảnh 10 | V-32 |
| 12 | `well-sq.png` | 1 : 1 | Như ảnh 10, vuông | V-31 |
| 13 | `well-sq-on.png` | 1 : 1 | Như ảnh 11, vuông. Chồng khít ảnh 12 | V-33 |
| 14 | `deco-bottom.png` | 4 : 1 | Đồi tuyết và hàng thông xa, mờ trong sương tuyết. Chỉ ở **nửa dưới**, mép trái/phải tan dần | V-14 |
| 15 | `deco-sleigh.png` | 3 : 1 | Bóng xe tuần lộc bay xa trên trời, nhỏ, chiếm ~30% giữa ảnh | V-15 |
| 16 | `deco-corner.png` | 1 : 1 | Cành thông có 2–3 quả châu đỏ/kim và nơ nhỏ, mọc từ **góc trên phải**, ¾ ảnh trống | V-16 |
| 17 | `deco-divider.png` | 12 : 1 | Đường kim **thẳng**, giữa có ngôi sao nhỏ, hai đầu mờ dần | V-17 |
| 18 | `deco-seal.png` | 1 : 1 | Dấu sáp đỏ nhỏ in hình bông tuyết | V-18 |
| 19 | `deco-empty.png` | 4 : 3 | Minh hoạ màn trống: lò sưởi nhỏ, bàn gỗ có cuốn sổ mở, bút lông ngỗng, tách ca cao, cành thông | V-19 |
| 20 | `row-mark.png` | 1 : 6 | Vạch dọc sọc kẹo gậy đỏ trắng, mảnh | V-20 |

## C. Thẻ cột phải

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 21 | `card-board.png` | 1 : 1 | Khung thẻ gỗ thông đỏ, viền kim, **cạnh trên dày hơn** các cạnh khác. 4 góc có lá holly nhỏ. Lòng nhung tối trơn | V-40 |
| 22 | `card-title-band.png` | 20 : 3 | Dải ruy băng đỏ nhung nằm ngang, hai đầu cắt đuôi én có viền kim, thân trơn | V-41 |
| 23 | `progress-track.png` | 12 : 1 | Rãnh lõm gỗ tối, hai đầu bo tròn, thân trơn | V-43 |
| 24 | `progress-fill.png` | 12 : 1, **lặp ngang liền mạch** | Sọc kẹo gậy đỏ trắng hoặc dây đèn vàng ấm, không đầu không đuôi | V-44 |

## D. Nút bấm

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 25 | `btn-primary.png` | 3 : 1 | Nút chính: tấm nhung đỏ có viền kim, hai đầu buộc nơ ruy băng kim nhỏ. Thân trơn để đặt chữ trắng | V-50 |
| 26 | `btn-secondary.png` | 10 : 3 | Nút phụ: tấm gỗ kem phủ chút tuyết ở mép trên, hai đầu có quả thông nhỏ. Thân trơn để đặt chữ tối | V-51 |
| 27 | `btn-ai.png` | 3 : 1 | Nút AI: tấm xanh thông có viền kim, hai đầu có ngôi sao nhỏ. Thân trơn | V-52 |
| 28 | `btn-danger.png` | 3 : 1 | Nút xoá: tấm đỏ sẫm hơn ảnh 25, viền bạc. Thân trơn | V-53 |
| 29 | `btn-primary-sm.png` | 25 : 9 | Bản nhỏ gọn của ảnh 25, đầu nơ nhỏ hơn | V-54 |
| 30 | `chip.png` | 25 : 9 | Thẻ tên dạng nhãn quà bằng giấy kem, có lỗ xỏ dây đỏ ở đầu trái | V-55 |
| 31 | `segment-rail.png` | 40 : 11 | Rãnh dài gỗ thông tối, hai đầu bo, thân trơn (chứa các ô chọn) | V-56 |
| 32 | `round-lg.png` | 1 : 1 | Nút tròn lớn: quả châu Giáng sinh đỏ bóng có móc kim ở trên, lòng trơn để đặt icon | V-58 |
| 33 | `round-lg-on.png` | 1 : 1 | Như ảnh 32 nhưng quả châu màu kim sáng (đang bật). Chồng khít ảnh 32 | V-58 |
| 34 | `round-sm.png` | 1 : 1 | Nút tròn nhỏ: quả châu xanh thông nhỏ, lòng trơn | V-59 |

## E. Ô nhập

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 35 | `field-area-dark.png` | 8 : 5 | Ô nhiều dòng: khung gỗ thông mảnh viền kim, 4 góc có bông tuyết nhỏ. Lòng nhung đêm (#0E1A2B) trơn, chiếm gần hết ảnh | V-60 |
| 36 | `field-area-light.png` | 8 : 5 | Như ảnh 35, lòng giấy kem trơn | V-60 |
| 37 | `field-line-dark.png` | 7 : 2 | Ô một dòng cùng kiểu ảnh 35, khung và góc nhỏ hơn | V-61 |
| 38 | `field-line-light.png` | 7 : 2 | Như ảnh 37, lòng kem | V-61 |
| 39 | `select-arrow.png` | 1 : 1 | Mũi tên chỉ xuống nhỏ bằng kim nhũ | V-62 |

## F. Hộp thoại và điện thoại

| # | Tên file | Tỉ lệ | Mô tả | V |
|---|---|---|---|---|
| 40 | `frame-modal.png` | 1 : 1 | Khung hộp thoại: viền gỗ thông đỏ có chỉ kim, 4 góc có cụm holly + quả đỏ nhỏ. Lòng nhung tối trơn, chiếm ~80% ảnh | V-70 |
| 41 | `frame-confirm.png` | 3 : 2 | Khung hộp xác nhận nhỏ, cùng kiểu ảnh 40, góc gọn hơn | V-71 |
| 42 | `frame-card.png` | 1 : 1 | Khung nhóm trong hộp thoại: chỉ kim mảnh, góc có bông tuyết nhỏ, lòng trong suốt | V-74 |
| 43 | `frame-toast.png` | 10 : 3 | Khung thông báo nhỏ: tấm kem viền đỏ, hai đầu có lá holly | V-75 |
| 44 | `dialog-corner.png` | 3 : 2 | Cành thông có chuông vàng nhỏ và nơ đỏ, mọc từ **góc trên phải** (trang trí đầu hộp thoại) | V-72 |
| 45 | `m-topbar.png` (+ `-light`) | 8 : 1 | Thanh trên điện thoại: dải gỗ thông đỏ góc vuông như ảnh 8, chỉ kim mép dưới. Bản `-light` màu kem | V-80 |
| 46 | `m-sheet.png` (+ `-light`) | 3 : 4 | Bảng trượt từ dưới lên: nhung đêm (tối) / giấy kem (sáng), viền kim mảnh, mép trên giữa có tay nắm nhỏ hình nơ đỏ | V-76 |
| 47 | `m-drawer.png` (+ `-light`) | 1 : 3 | Ngăn kéo thư viện: tấm nhung/giấy dọc, mép phải có nẹp gỗ thông đỏ có chỉ kim | V-81 |

Icon: dùng lại bộ 60 icon nét mực hiện có (code tự tô màu), **không cần vẽ**.

## Tự kiểm trước khi báo xong (chỉ nhìn bằng mắt)

- [ ] Đủ 47 mục (ảnh 45–47 mỗi mục 2 file), đúng tên, đúng tỉ lệ.
- [ ] Ảnh 1–6 đục. Mọi ảnh khác nền trong suốt.
- [ ] Khung, nút, ô: hoạ tiết chỉ ở góc/hai đầu, cạnh và lòng trơn.
- [ ] Các cặp chồng khít: 10–11, 12–13, 32–33.
- [ ] Ảnh 17 thẳng, ảnh 24 nối đầu với đuôi không thấy vết.
- [ ] Đúng kiểu anime/manhwa: lineart rõ, mảng màu sạch, không chân thực, không nhiều chi tiết.
- [ ] Không chữ, không ảnh nào trông phẳng như vẽ bằng code.
