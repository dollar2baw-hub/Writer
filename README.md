# InkBound — Studio viết truyện (Android)

Ứng dụng Android thuần (Capacitor + React). Không có máy chủ: mọi thứ chạy ngay trên máy,
truyện lưu trong bộ nhớ của app, các tính năng AI gọi thẳng Gemini bằng khóa API của chính bạn
(nhập trong **Cài đặt → API cá nhân**).

## Lấy file APK

**Cách nhanh nhất:** mỗi lần push, GitHub Actions (workflow *Android APK*) tự build và đính kèm
`InkBound-debug-apk` ở trang của lần chạy đó. Tải về, giải nén, cài `app-debug.apk` lên máy.

**Tự build trên máy tính** (cần Android Studio hoặc Android SDK + JDK 21):

```bash
bun install
bun run android:apk        # → android/app/build/outputs/apk/debug/app-debug.apk
bun run android:open       # hoặc mở dự án trong Android Studio rồi bấm Run
```

Bản phát hành lên Google Play cần ký bằng keystore riêng của bạn
(Android Studio → Build → Generate Signed App Bundle / APK).

## App máy tính (Windows)

Cùng mã nguồn, bọc bằng Electron, với giao diện riêng cho màn hình lớn: cột trái là thư viện
truyện + danh sách chương, giữa là trang viết/đọc, cột phải là trợ lý AI.

```bash
npm install
npm run desktop        # build rồi mở app máy tính
npm run desktop:dist   # tạo release/InkBound-Setup-x.y.z.exe và InkBound-Portable-x.y.z.exe
```

- Nếu `npm install` không tự tải Electron, chạy thêm `node node_modules/electron/install.js`.
- Xem giao diện máy tính ngay trong trình duyệt: `npm run dev` rồi mở `http://localhost:5173/?desktop`.
- Truyện lưu trong dữ liệu của app (`%APPDATA%/InkBound`), không dùng chung với bản Android.
- File cài đặt chưa được ký số nên Windows SmartScreen sẽ hỏi lại ở lần chạy đầu.

| Đường dẫn | Nội dung |
| --- | --- |
| `electron/` | Vỏ máy tính: mở cửa sổ, phục vụ `dist/` qua `app://inkbound` |
| `src/desktop/` | Khung 3 cột (`DesktopShell.tsx`) và bộ màu/font riêng cho máy tính (`desktop.css`) |

## Phát triển

```bash
bun run dev            # chạy giao diện trong trình duyệt
bun run lint           # kiểm tra kiểu TypeScript
bun run android:sync   # build web + chép vào dự án Android sau khi sửa code
```

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `src/components` | Giao diện (soạn thảo, đọc, các bảng trượt) |
| `src/api` | Lớp AI chạy trên máy: `handlers.ts` (prompt + gọi Gemini), `router.ts` (thay cho Express) |
| `src/native` | Cầu nối Android: nút Back, lưu/chia sẻ file, thanh trạng thái |
| `src/index.css` | Font đóng gói sẵn và các lớp vùng an toàn (`--sat/--sab/--sal/--sar`) |
| `android/` | Dự án Android (Gradle) |
| `assets/` | Ảnh gốc của icon và màn hình chờ (`bunx capacitor-assets generate --android`) |

## Ghi chú

- Bố cục tự co giãn theo điện thoại, máy tính bảng, máy gập, xoay ngang và chia đôi màn hình; chỉnh thêm ở **Cài đặt → Cỡ giao diện** (80–140%).
- Xuất truyện (TXT/DOCX) lưu vào `Documents/InkBound` rồi mở bảng chia sẻ của Android.
- Soạn thảo và đọc hoạt động không cần mạng; chỉ các tính năng AI cần Internet.
- Khóa API chỉ nằm trên thiết bị và chỉ được gửi tới Google Gemini.
