# Hướng dẫn kết nối Google Sheets MCP (làm 1 lần, ~7 phút)

Server MCP đã được cài & đăng ký sẵn vào Claude Code. Việc còn lại là tạo **credential**
(khoá truy cập) từ tài khoản Google của bạn. Làm theo đúng các bước dưới.

> Server đăng ký sẵn đang tìm file khoá tại:
> `C:\Users\aDMIN\.config\google-sheets-mcp\service_account.json`
> Chỉ cần đặt file JSON đúng vào đây là kết nối chạy.

## Bước 1 — Tạo project trên Google Cloud
1. Vào https://console.cloud.google.com/
2. Bấm chọn project (góc trên) → **New Project** → đặt tên `seongon-recruitment` → **Create**.

## Bước 2 — Bật 2 API cần thiết
Bật lần lượt (nhớ chọn đúng project vừa tạo):
- Google Sheets API: https://console.cloud.google.com/apis/library/sheets.googleapis.com → **Enable**
- Google Drive API: https://console.cloud.google.com/apis/library/drive.googleapis.com → **Enable**

## Bước 3 — Tạo Service Account
1. Vào **APIs & Services → Credentials**: https://console.cloud.google.com/apis/credentials
2. **Create Credentials → Service account**
3. Đặt tên (vd `recruitment-bot`) → **Create and Continue** → **Done**.

## Bước 4 — Tạo & tải file khoá JSON
1. Bấm vào service account vừa tạo → tab **Keys**
2. **Add Key → Create new key → JSON → Create** → file `.json` sẽ tự tải về.
3. Đổi tên file thành `service_account.json` và **chuyển vào thư mục**:
   `C:\Users\aDMIN\.config\google-sheets-mcp\`

## Bước 5 — Chia sẻ Google Sheet cho service account
1. Mở file JSON, tìm dòng `"client_email": "....@....iam.gserviceaccount.com"` → **copy email này**.
2. Tạo 1 Google Sheet mới tên **"SEONGON - Pipeline Ứng viên"**.
3. Bấm **Share** → dán email service account → chọn quyền **Editor** → **Send**.
   (Không có bước này thì bot không ghi được vào sheet.)

## Bước 6 — Kết nối lại
- Khởi động lại Claude Code (đóng/mở lại), hoặc gõ `/mcp` rồi reconnect.
- Kiểm tra: gõ `/mcp` → server `google-sheets` phải hiện **connected**.

## Kiểm thử nhanh
Trong Claude Code thử: *"Liệt kê các sheet trong Google Sheet SEONGON - Pipeline Ứng viên"*
hoặc chạy skill `candidate-tracker` để ghi danh sách ứng viên.

---
### Nếu chưa kịp làm bước Google Cloud
Skill `candidate-tracker` vẫn dùng được ở chế độ dự phòng: xuất `outputs/candidates.csv`
để bạn import thủ công vào Google Sheets (File → Import). Vẫn tính là "kết nối nền tảng ngoài".
