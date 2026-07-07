---
name: rest-api-designer
description: Nguyên tắc thiết kế REST API — đặt tên endpoint theo resource, chọn đúng HTTP method & status code, cấu trúc request/response JSON nhất quán, phân trang & lọc. Dùng khi thiết kế hoặc review API backend.
---

# REST API Designer

Thiết kế API rõ ràng, nhất quán, dễ cho frontend dùng.

## 1. Đặt tên endpoint theo resource (danh từ số nhiều)
```
GET    /api/candidates          # danh sách ứng viên
POST   /api/candidates          # tạo ứng viên mới
GET    /api/candidates/:id      # chi tiết 1 ứng viên
PATCH  /api/candidates/:id      # cập nhật một phần (vd: trạng thái)
DELETE /api/candidates/:id      # xoá
```
Không nhét động từ vào URL (`/getCandidates` ❌). Hành động = HTTP method.

## 2. HTTP status code đúng ngữ cảnh
- `200 OK` — đọc/cập nhật thành công
- `201 Created` — tạo mới thành công (kèm resource vừa tạo)
- `400 Bad Request` — dữ liệu gửi lên sai/thiếu (validation fail)
- `404 Not Found` — không thấy resource
- `409 Conflict` — trùng (vd: email đã ứng tuyển)
- `429 Too Many Requests` — bị rate-limit (chống spam)
- `500 Internal Server Error` — lỗi server

## 3. Cấu trúc JSON nhất quán
Mọi response theo một khuôn:
```json
// thành công
{ "success": true, "data": { ... } }
// lỗi
{ "success": false, "error": { "code": "VALIDATION", "message": "Email không hợp lệ", "fields": {"email":"sai định dạng"} } }
```

## 4. Request mẫu — tạo ứng viên
```
POST /api/candidates
Content-Type: application/json
{ "fullName":"Nguyễn Văn A", "position":"SEO Executive", "email":"a@mail.com", "cvUrl":"https://...", "note":"..." }
```
Response `201`:
```json
{ "success": true, "data": { "id":"c_ab12", "status":"new", "createdAt":"2026-07-07T..." } }
```

## 5. Lọc, tìm, phân trang (query string)
```
GET /api/candidates?status=new&q=seo&page=1&limit=20
```

## 6. Nguyên tắc
- Không tin client: luôn validate lại phía server (phối hợp security).
- Idempotent: GET/PUT/DELETE gọi lại nhiều lần cho kết quả ổn định.
- Trả về id + timestamp cho resource mới tạo.
- Ghi rõ API contract để frontend code song song.
