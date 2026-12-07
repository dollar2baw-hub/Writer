# Bàn giao 05 cho Codex — Thanh công cụ trang viết, ô nhập và thẻ

- **Người giao:** Claude (giám sát) · **Người nhận:** Codex (hình ảnh)
- **Nơi làm việc:** `D:\App\Write`. Chỉ lưu file, **không** commit, không đổi nhánh, không sửa file ngoài `public/assets/theme/toolbar/` và `public/assets/theme/fields/`.
- **Đọc trước:** [`04-codex-nut-bam.md`](04-codex-nut-bam.md) **mục 2A (quy trình làm hình) áp dụng y nguyên**: công cụ tạo ảnh AI, PNG, không SVG, không dựng bằng code, căn chỉnh 9-slice, trạng thái tạo từ cùng ảnh gốc, file < 5 KB bị trả lại, kèm `_source/` và prompt.
- **Thay cho một phần brief 03:** `input-ornate`, `select-arrow-ornate`, `frame-card-ornate` của 03 chuyển sang đây (nhóm B). Bỏ qua chúng ở 03.

> **Cập nhật 2026-12-07 — phân công mới:** Codex **chỉ tạo ảnh** (công cụ tạo ảnh AI, nền trong suốt, căn bố cục khi tạo, chưa đạt thì tạo lại). Mọi yêu cầu trong file này về số cắt 9-slice, trạng thái, bản sáng/tối chỉ khác độ sáng, `_preview`, `_stretch-test`, `_mock`, `MANIFEST` là **việc của Claude, Codex bỏ qua**. Xem [PHAN-CONG.md mục 4](../PHAN-CONG.md).

## 1. Người dùng góp ý gì

Sau khi chạy bộ nút 04 trong app:
- **"Phần thanh trên cần bộ nút mới, không tái sử dụng, vẽ thêm."** Thanh công cụ phía trên trang viết (Tạo cảnh · cỡ chữ + 18 − · Serif / Sans / Mono · hoàn tác / làm lại · Lưu · toàn màn hình) đang mượn lệnh bài và khung trơn. Cần bộ riêng.
- **"Mấy cái ô này cũng cần thay đổi gì đó."** Ô nhập trợ lý AI, khung thẻ ở cột phải (Trợ lý AI, Chương này, Truyện), ô thống kê (từ / kí tự / phút đọc) và thanh tiến độ vẫn là viền mảnh đơn giản.

## 2. Chủ đề: "Văn phòng tứ bảo"

Bộ nút 04 là vật phẩm tu tiên (lệnh bài, ngọc bội). Thanh công cụ là **dụng cụ của người viết** trên án thư: **thẻ trúc, nghiên mực, ống bút, chặn giấy, ấn triện, giấy tuyên**. Gỗ tử đàn sẫm, ngà, trúc vàng, khảm kim mảnh, điểm son. Như vậy thanh trên nhìn khác hẳn các nút khác mà vẫn cùng thế giới.

Ô nhập và thẻ: **giấy tuyên dán trên khung gỗ, góc bọc đồng/kim**, thẻ như **tấm bảng gỗ treo** có dải tiêu đề.

## 3. Danh sách asset

Kích thước @2x. Số cắt T-P-D-T. Mỗi file có `-light` và `-dark` (bản tối: gỗ sẫm hơn, kim sáng hơn để nổi trên #0F1319; bản sáng: gỗ ấm, không quá tối trên #F4EFE3).

### A. Thanh công cụ — `toolbar/`

| Tên | Vật thể | Kích thước | Cắt | Trạng thái | Dùng cho |
|---|---|---|---|---|---|
| `tb-bar` | **Mép án thư**: thanh gỗ tử đàn dài, mép trên chỉ kim, hai đầu bọc đồng chạm mây. Lòng trơn để đặt các nhóm nút. | 1200 × 112 | 0-160-0-160 (kéo ngang) | normal | Nền cả thanh công cụ trên trang viết |
| `tb-tray` | **Khay gỗ khảm** lõm nhẹ, viền kim mảnh, đựng một nhóm nút | 240 × 88 | 28-40-28-40 | normal | Nền từng nhóm (cỡ chữ, font, hoàn tác/làm lại) |
| `tb-key` | **Phím ngà vuông** bo góc nhẹ, mặt lõm, viền đồng | 80 × 80 | không cắt | normal, hover, pressed, on, disabled | Nút chỉ có icon: hoàn tác, làm lại, toàn màn hình, + / − cỡ chữ |
| `tb-slip` | **Thẻ trúc** nằm ngang (vân trúc, hai đầu cắt vát, dây buộc son nhỏ ở đầu trái) | 240 × 80 | 24-56-24-56 | normal, hover, pressed, on, disabled | Nút có chữ: "Tạo cảnh"; và 3 mục Serif / Sans / Mono (`on` = thẻ trúc sơn son, chữ ngà) |
| `tb-counter` | **Ô số trên nghiên mực**: mặt đá mực tròn dẹt, lòng phẳng để đặt số | 96 × 80 | không cắt | normal | Ô số cỡ chữ (18) giữa hai phím + / − |
| `tb-seal-save` | **Ấn triện Lưu** khối vuông, mặt son | 96 × 96 | không cắt | normal, hover, pressed, dirty, saved, disabled | Nút Lưu. `dirty` = còn thay đổi chưa lưu (son đậm, ánh kim chớp nhẹ ở viền); `saved` = đã lưu (son nhạt, có vòng kim) |
| `tb-divider` | Vạch ngăn dọc như **cán bút lông** nhỏ | 16 × 80 | không cắt | normal | Ngăn giữa các nhóm |

### B. Ô nhập, thẻ, thống kê — `fields/`

| Tên | Vật thể | Kích thước | Cắt | Trạng thái | Dùng cho |
|---|---|---|---|---|---|
| `field-area` | **Giấy tuyên trên khung gỗ**: khung gỗ mảnh viền kim, 4 góc bọc đồng chạm mây, lòng giấy ngà (bản tối: lụa xanh mực) có vân giấy nhẹ | 320 × 200 | 40-40-40-40 | normal, hover, focus, disabled | Ô nhập nhiều dòng: "Gợi ý hướng đi…", Mô tả, Ghi chú. `focus`: góc đồng sáng + viền ngọc |
| `field-line` | Như trên nhưng một dòng | 280 × 88 | 28-40-28-40 | normal, hover, focus, error, disabled | Ô nhập một dòng: Tên truyện, Nhập thông tin khác |
| `field-select-arrow` | Nút xổ xuống: **hạt đồng hình mây** | 48 × 48 | không cắt | normal, disabled | Ô chọn (model AI…) |
| `card-board` | **Bảng gỗ treo**: tấm gỗ có khung kép (gỗ + chỉ kim), 4 góc khảm mây kim, đỉnh có 2 móc treo nhỏ bằng đồng | 400 × 400 | 72-56-56-56 | normal | Thẻ ở cột phải: Trợ lý AI, Chương này, Truyện |
| `card-title-band` | **Dải tiêu đề**: dải lụa son/lam thẫm nằm ngang ở đầu thẻ, hai đầu cuộn | 480 × 72 | 0-120-0-120 | normal | Nền cho tiêu đề thẻ ("Chương này") |
| `stat-tile` | **Thẻ ngọc bài đứng** nhỏ: ngọc nhạt, viền kim, đỉnh có nút mây | 160 × 176 | 48-36-36-36 | normal | 3 ô thống kê: số từ, kí tự, phút đọc |
| `progress-track` | **Rãnh trúc**: ống trúc nằm ngang bổ đôi, lòng tối | 480 × 40 | 0-48-0-48 | normal | Thanh tiến độ mục tiêu chữ |
| `progress-fill` | **Dòng mực ngọc** phát sáng nhẹ chảy trong rãnh (lặp ngang liền mạch) | 480 × 40 | 0-24-0-24 | normal | Phần đã đạt |
| `progress-cap` | **Hạt châu** sáng ở đầu phần đã đạt | 48 × 48 | không cắt | normal | Đặt ở mép phải của `progress-fill` |

## 4. Bằng chứng

- `toolbar/_mock.png`: thanh công cụ ghép đủ: tb-bar + [Tạo cảnh] + [− 18 +] + [Serif(on) Sans Mono] + [↶ ↷] + [Lưu dirty] + [⛶], bản sáng và tối, rộng 820 px @1x.
- `fields/_mock.png`: một thẻ "Chương này" ghép đủ (card-board + card-title-band + 3 stat-tile + progress 40% + 2 nút cuộn thư của bộ 04) và một thẻ "Trợ lý AI" có field-area, bản sáng và tối.
- `toolbar/_stretch-test.png`, `fields/_stretch-test.png`: mỗi file 9-slice ở 3 kích thước.
- `toolbar/_preview.png`, `fields/_preview.png`: mọi file, mọi trạng thái.

## 5. Nộp bài

1. Lưu vào `public/assets/theme/toolbar/` và `public/assets/theme/fields/`.
2. Mỗi thư mục có `MANIFEST.md` (bảng file, số cắt, trạng thái, màu chữ gợi ý, mục "Lệch khỏi brief", mục "Prompt").
3. Ảnh gốc AI vào `_source/` của từng thư mục.
4. Báo người dùng để Claude kiểm tra.

## 6. Tiêu chí nghiệm thu

- [ ] Đủ file A–B, đủ trạng thái, đủ sáng/tối, đúng tên.
- [ ] Vẽ bằng công cụ tạo ảnh AI; không file PNG nào < 5 KB; không SVG.
- [ ] Thanh công cụ **khác hẳn** bộ nút 04 (không dùng lại lệnh bài, cuộn thư, ngọc bội) nhưng cùng bảng màu.
- [ ] Trạng thái `on` của Serif/Sans/Mono và `dirty`/`saved` của nút Lưu nhìn ra ngay.
- [ ] Lòng ô nhập/thẻ yên, chữ đặt lên đọc rõ ở cả 2 nền; ghi màu chữ gợi ý.
- [ ] Cạnh 9-slice lặp liền mạch, góc không méo ở 3 kích thước thử.
- [ ] Phím/nút cao ≥ 80 px @2x (40 px thật).
- [ ] Mỗi PNG ≤ 120 KB; tổng mỗi thư mục ≤ 4 MB (không tính `_source/`).
