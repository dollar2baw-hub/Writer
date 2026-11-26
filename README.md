# Writree — Studio viết truyện (Android)

Ứng dụng Android thuần (Capacitor + React). Không có máy chủ: mọi thứ chạy ngay trên máy,
truyện lưu trong bộ nhớ của app, các tính năng AI gọi thẳng Gemini bằng khóa API của chính bạn
(nhập trong **Cài đặt → API cá nhân**).

## Lấy file APK

**Cách nhanh nhất:** mỗi lần push, GitHub Actions (workflow *Android APK*) tự build và đính kèm
`Writree-debug-apk` ở trang của lần chạy đó. Tải về, giải nén, cài `app-debug.apk` lên máy.

**Tự build trên máy tính** (cần Android Studio hoặc Android SDK + JDK 21):

```bash
npm install
npm run android:apk        # → android/app/build/outputs/apk/debug/app-debug.apk
npm run android:open       # hoặc mở dự án trong Android Studio rồi bấm Run
```

Bản phát hành lên Google Play cần ký bằng keystore riêng của bạn
(Android Studio → Build → Generate Signed App Bundle / APK).

## App máy tính (Windows)

Cùng mã nguồn, bọc bằng Electron, với giao diện riêng cho màn hình lớn: cột trái là thư viện
truyện + danh sách chương, giữa là trang viết/đọc, cột phải là trợ lý AI.

```bash
npm install
npm run desktop        # build rồi mở app máy tính
npm run desktop:dist   # tạo release/Writree-Setup-v1.0.CG.exe và Writree-Portable-v1.0.CG.exe
```

- Nếu `npm install` không tự tải Electron, chạy thêm `node node_modules/electron/install.js`.
- Xem giao diện máy tính ngay trong trình duyệt: `npm run dev` rồi mở `http://localhost:5173/?desktop`.
- Truyện lưu trong dữ liệu của app, không dùng chung với bản Android. Thư mục vẫn là `%APPDATA%/InkBound` (tên cũ của app) để truyện đã viết không bị mất sau khi đổi tên.
- Phiên bản hiển thị (`v1.0.CG`) đặt trong `src/appInfo.ts`; `version` trong `package.json` phải giữ dạng số `x.y.z` cho công cụ build.
- File cài đặt chưa được ký số nên Windows SmartScreen sẽ hỏi lại ở lần chạy đầu.

| Đường dẫn | Nội dung |
| --- | --- |
| `electron/` | Vỏ máy tính: mở cửa sổ, phục vụ `dist/` qua `app://inkbound` |
| `src/desktop/` | Khung 3 cột (`DesktopShell.tsx`) và bộ màu/font riêng cho máy tính (`desktop.css`) |

## Phát triển

```bash
npm run dev            # chạy giao diện trong trình duyệt
npm run lint           # kiểm tra kiểu TypeScript
npm run android:sync   # build web + chép vào dự án Android sau khi sửa code
```

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `src/components` | Giao diện (soạn thảo, đọc, các bảng trượt) |
| `src/api` | Lớp AI chạy trên máy: `handlers.ts` (prompt + gọi Gemini), `router.ts` (thay cho Express) |
| `src/native` | Cầu nối Android: nút Back, lưu/chia sẻ file, thanh trạng thái |
| `src/index.css` | Font đóng gói sẵn và các lớp vùng an toàn (`--sat/--sab/--sal/--sar`) |
| `android/` | Dự án Android (Gradle) |
| `assets/` | Ảnh gốc của icon và màn hình chờ (`npx capacitor-assets generate --android`) |

## Ghi chú

- Bố cục tự co giãn theo điện thoại, máy tính bảng, máy gập, xoay ngang và chia đôi màn hình; chỉnh thêm ở **Cài đặt → Cỡ giao diện** (80–140%).
- Xuất truyện (TXT/DOCX) lưu vào `Documents/Writree` rồi mở bảng chia sẻ của Android.
- Soạn thảo và đọc hoạt động không cần mạng; chỉ các tính năng AI cần Internet.
- Khóa API chỉ nằm trên thiết bị và chỉ được gửi tới Google Gemini.
- **Bộ nhớ truyện**: trước khi Tạo cảnh hoặc Viết tiếp, AI quét các chương trước và ghi lại diễn biến, trạng thái cuối của từng nhân vật, quan hệ thay đổi, tình tiết còn bỏ ngỏ; bản ghi được lưu theo chương và chỉ quét lại khi nội dung chương đổi (`src/utils/storyMemory.ts`).
- **AI thêm thông tin / Thiết lập chương**: AI quét chương đang mở, đề xuất các nhân vật mới chưa được thiết lập (đặc điểm, vai trò); nhân vật được chọn thêm vào chương và sửa được trong Thiết lập chương.
- **Mối quan hệ**: sơ đồ nối các nhân vật (cấp bậc, mối quan hệ, xưng hô, thông tin thêm). Bấm "Thêm vào truyện" để lưu; AI dùng sơ đồ này làm dữ kiện khi viết tiếp và tạo cảnh, và danh sách hiện trong Thiết lập truyện.
- Tạo cảnh (viết cảnh và Bước 2) có thể dùng Claude (Sonnet 5.5 / Haiku 5.5) nếu bạn nhập thêm khóa API Claude trong **Cài đặt → API cá nhân**; khóa này chỉ được gửi tới Anthropic.
