---
name: candidate-tracker
description: Lưu và theo dõi danh sách ứng viên trên Google Sheets. Ghi thông tin ứng viên, cập nhật trạng thái tuyển dụng (Mới / Phỏng vấn / Offer / Loại) vào một sheet online. Dùng khi cần quản lý pipeline ứng viên tập trung. KẾT NỐI NỀN TẢNG NGOÀI qua Google Sheets (MCP).
---

# Candidate Tracker — Theo dõi ứng viên trên Google Sheets

Skill này kết nối với **Google Sheets** để lưu và cập nhật pipeline ứng viên, giúp
chuyên viên tuyển dụng quản lý tập trung thay vì dùng file rời rạc.

## Yêu cầu kết nối (làm 1 lần)
Skill dùng Google Sheets qua **MCP** (Model Context Protocol). Trước khi chạy, cần kết nối
một MCP server có khả năng thao tác Google Sheets. Ví dụ với Claude Code:

```bash
# Ví dụ (tuỳ MCP server bạn chọn — xem tài liệu của server đó):
claude mcp add google-sheets -- npx -y @some/google-sheets-mcp-server
```

Kiểm tra đã kết nối: chạy `/mcp` trong Claude Code và thấy server Google Sheets ở trạng thái connected.

> Nếu chưa cấu hình được MCP, skill fallback: xuất `outputs/candidates.csv` để bạn tự
> import vào Google Sheets thủ công (File → Import).

## Cấu trúc sheet đề xuất
Tạo (hoặc trỏ tới) một Google Sheet tên **"SEONGON - Pipeline Ứng viên"** với các cột:

| Ngày | Họ tên | Vị trí | Nguồn CV | Điểm (từ cv-screener) | Trạng thái | Ghi chú | Email/SĐT |
|------|--------|--------|----------|------------------------|------------|---------|-----------|

Trạng thái chuẩn: `Mới` → `Đang xem CV` → `Hẹn phỏng vấn` → `Phỏng vấn` → `Offer` → `Nhận việc` / `Loại`.

## Quy trình thực hiện

1. **Xác định nguồn dữ liệu ứng viên:** thường lấy từ kết quả của skill `cv-screener`
   (`outputs/cv-ranking.xlsx`) hoặc do người dùng cung cấp.

2. **Kết nối Google Sheet** qua MCP (dùng đúng ID/URL sheet người dùng cung cấp; nếu chưa
   có, hỏi hoặc đề nghị tạo sheet mới).

3. **Ghi/cập nhật dòng ứng viên:**
   - Thêm ứng viên mới → ghi dòng mới với trạng thái `Mới`.
   - Cập nhật trạng thái → tìm đúng dòng theo Họ tên + Vị trí và sửa cột Trạng thái.

4. **Xác nhận với người dùng** số dòng đã ghi/cập nhật và gửi lại link sheet.

## Lưu ý
- Luôn xác nhận trước khi ghi đè dữ liệu đã có.
- Không ghi thông tin nhạy cảm ngoài mục đích tuyển dụng.
- Nếu MCP lỗi, dùng fallback CSV và báo rõ cho người dùng.
