# Build APK trên GitHub và cài đè không mất dữ liệu

Mỗi lần push, GitHub Actions (`.github/workflows/android.yml`) build một file APK. Tải ở tab
**Actions** → chọn lần chạy mới nhất → mục **Artifacts** → `Writree-v1.0.N` (file .zip, giải nén ra .apk).

Để cài bản mới **đè lên** bản cũ mà không phải gỡ (không mất truyện), Android cần đủ 3 điều:

| Điều kiện | Đã lo sẵn trong code |
|---|---|
| Cùng mã ứng dụng (`com.inkbound.studio`) | Có, không đổi |
| Số phiên bản (versionCode) lớn hơn bản đang cài | Có, lấy theo số lần chạy của Actions (1.0.N, N tăng dần) |
| Ký bằng **cùng một khoá (keystore)** | Bạn tạo 1 lần và cất vào GitHub Secrets (bên dưới) |

Chưa có khoá thì Actions vẫn build, nhưng ra bản `-debug` ký bằng khoá ngẫu nhiên: bản đó **không cài đè được**.

## 1. Tạo keystore (làm 1 lần, trên máy tính)

Cần `keytool` (có sẵn trong Java hoặc Android Studio, ví dụ
`C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe`). Mở PowerShell trong một thư mục
**ngoài** repo rồi chạy:

```powershell
keytool -genkeypair -v -keystore writree.keystore -alias writree -keyalg RSA -keysize 2048 -validity 36500
```

Nó hỏi mật khẩu (nhập 2 lần) và vài thông tin tên/tổ chức (điền gì cũng được). Ghi nhớ mật khẩu.

**Cất kỹ file `writree.keystore` và mật khẩu** (USB, Google Drive riêng…). Mất khoá là không bao giờ
cài đè được nữa, phải gỡ app. **Không** đưa file này vào repo.

## 2. Thêm vào GitHub Secrets

Đổi file thành chuỗi base64 và chép vào clipboard:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("writree.keystore")) | Set-Clipboard
```

Vào repo trên GitHub → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**,
tạo 3 secret:

| Tên | Giá trị |
|---|---|
| `WRITREE_KEYSTORE_BASE64` | dán chuỗi vừa chép |
| `WRITREE_KEYSTORE_PASSWORD` | mật khẩu keystore |
| `WRITREE_KEY_ALIAS` | `writree` |

(Chỉ khi bạn đặt mật khẩu khoá khác mật khẩu keystore thì thêm `WRITREE_KEY_PASSWORD`.)

Sau đó vào tab **Actions** → **Android APK** → **Run workflow** (hoặc push bất kỳ). Bản ra tên
`Writree-v1.0.N` (không có chữ `-debug`) là bản đã ký khoá cố định.

## 3. Lần chuyển đầu tiên (chỉ 1 lần)

Bản đang cài trên điện thoại được ký bằng khoá khác (khoá debug ngẫu nhiên của mỗi lần build), nên
Android sẽ báo "xung đột gói" với bản ký khoá mới. Lần này phải gỡ, nên **lưu truyện trước**:

1. Trong app cũ: menu trái → **Xuất truyện** → xuất từng truyện ra .txt hoặc .docx (lưu ở Documents/Writree).
2. Gỡ app cũ, cài bản `Writree-v1.0.N.apk` mới.
3. Trong app mới: **Cài đặt** → **Dữ liệu** → **Sao lưu** để từ nay luôn có file sao lưu toàn bộ.

Từ lần sau: chỉ cần tải APK mới và cài, không phải gỡ, truyện còn nguyên.

## Sao lưu / khôi phục

**Cài đặt → Dữ liệu**:
- **Sao lưu**: lưu toàn bộ truyện và tuỳ chọn vào `Documents/Writree/Writree-sao-luu-<ngày>.json`.
  Khoá API không nằm trong file (nhập lại khi cần).
- **Khôi phục**: chọn file sao lưu, app thay dữ liệu hiện tại bằng dữ liệu trong file.

Nên sao lưu trước khi đổi máy, cài lại, hoặc thử bản lạ.
