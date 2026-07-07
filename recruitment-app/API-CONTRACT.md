# API Contract — SEONGON Quản lý ứng viên tuyển dụng

Tài liệu hợp đồng API cho **frontend** code song song.

App chạy hoàn toàn trên trình duyệt, không có server thật. Lớp `store.js`
(biến toàn cục `window.CandidateStore`) mô phỏng một REST API và lưu dữ liệu
bằng `localStorage`. Tài liệu này mô tả **cả** cách gọi hàm store (thực dùng)
**lẫn** endpoint REST tương đương (để sau dễ chuyển sang server thật).

---

## 1. Quy ước chung

### Khuôn response nhất quán
Mọi hàm store trả về đồng bộ (synchronous) một object:

```json
// Thành công
{ "success": true, "data": { } }

// Lỗi
{ "success": false, "error": { "code": "VALIDATION", "message": "…", "fields": { } } }
```

### Bảng mã lỗi ↔ HTTP status
| error.code  | HTTP | Ý nghĩa                               |
|-------------|------|---------------------------------------|
| —           | 200  | Đọc / cập nhật / xoá thành công        |
| —           | 201  | Tạo mới thành công                     |
| `VALIDATION`| 400  | Dữ liệu gửi lên sai hoặc thiếu         |
| `NOT_FOUND` | 404  | Không tìm thấy ứng viên theo id        |
| `CONFLICT`  | 409  | Email đã ứng tuyển trước đó            |
| `RATE_LIMIT`| 429  | Gửi quá nhanh (chống spam) — thử lại sau |
| `STORAGE`   | 500  | Lỗi đọc/ghi localStorage (đầy/hỏng)    |

### Schema bản ghi ứng viên (Candidate)
```jsonc
{
  "id": "c_ab12cd34",          // string, sinh tự động, không đổi
  "fullName": "Nguyễn Văn A",   // string, bắt buộc, ≤ 120 ký tự
  "position": "SEO Executive",  // string, bắt buộc, ≤ 120 ký tự
  "email": "a@mail.com",        // string, bắt buộc, đúng định dạng email, DUY NHẤT
  "cvUrl": "https://…",         // string, tuỳ chọn, nếu có phải http(s)://
  "note": "…",                  // string, tuỳ chọn, ≤ 1000 ký tự
  "status": "new",              // enum: new | reviewing | accepted | rejected
  "createdAt": "2026-07-07T09:00:00.000Z", // ISO-8601
  "updatedAt": "2026-07-07T09:00:00.000Z"  // ISO-8601
}
```

---

## 2. Danh sách hàm store ↔ endpoint REST

| Hàm store                     | REST tương đương                         |
|-------------------------------|------------------------------------------|
| `list({status, q})`           | `GET /api/candidates?status=&q=`         |
| `get(id)`                     | `GET /api/candidates/:id`                |
| `create(rec)`                 | `POST /api/candidates`                   |
| `updateStatus(id, status)`    | `PATCH /api/candidates/:id`              |
| `remove(id)`                  | `DELETE /api/candidates/:id`             |
| `stats()`                     | `GET /api/candidates/stats`              |

---

## 3. Chi tiết từng endpoint

### 3.1 Liệt kê ứng viên — `list({status, q})`
`GET /api/candidates?status=new&q=seo`

**Tham số** (đều tuỳ chọn):
- `status` — lọc theo trạng thái. Giá trị ngoài enum bị bỏ qua (không lọc).
- `q` — từ khoá, tìm không phân biệt hoa/thường trong `fullName`, `position`, `email`, `note`.

Kết quả sắp xếp **mới nhất trước** (`createdAt` giảm dần).

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "c_ab12cd34", "fullName": "Nguyễn Văn A", "position": "SEO Executive",
      "email": "a@mail.com", "cvUrl": "https://cv/a.pdf", "note": "",
      "status": "new", "createdAt": "2026-07-07T09:00:00.000Z",
      "updatedAt": "2026-07-07T09:00:00.000Z"
    }
  ]
}
```
> Luôn `success: true` kể cả khi mảng rỗng (`data: []`). Không có lỗi cho list.

---

### 3.2 Chi tiết 1 ứng viên — `get(id)`
`GET /api/candidates/:id`

**Response `200`:** `{ "success": true, "data": { …Candidate } }`

**Response `404`:**
```json
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Không tìm thấy ứng viên" } }
```

---

### 3.3 Tạo ứng viên — `create(rec)`
`POST /api/candidates`

**Request body:**
```json
{
  "fullName": "Nguyễn Văn A",
  "position": "SEO Executive",
  "email": "a@mail.com",
  "cvUrl": "https://cv/a.pdf",
  "note": "Có 2 năm kinh nghiệm"
}
```
> `id`, `status`, `createdAt`, `updatedAt` do store tự sinh — client **không** gửi.
> `status` mới tạo luôn là `"new"`.

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "id": "c_ab12cd34", "fullName": "Nguyễn Văn A", "position": "SEO Executive",
    "email": "a@mail.com", "cvUrl": "https://cv/a.pdf", "note": "Có 2 năm kinh nghiệm",
    "status": "new", "createdAt": "2026-07-07T09:00:00.000Z",
    "updatedAt": "2026-07-07T09:00:00.000Z"
  }
}
```

**Response `400` (validation):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION",
    "message": "Dữ liệu chưa hợp lệ",
    "fields": { "email": "Email không hợp lệ", "fullName": "Bắt buộc nhập họ tên" }
  }
}
```
Quy tắc validate: `fullName` bắt buộc ≤120; `position` bắt buộc ≤120;
`email` bắt buộc + đúng định dạng; `cvUrl` nếu có phải `http(s)://`; `note` ≤1000.

**Response `409` (email trùng):**
```json
{
  "success": false,
  "error": { "code": "CONFLICT", "message": "Email này đã ứng tuyển trước đó", "fields": { "email": "Đã tồn tại" } }
}
```

**Response `429` (chống spam / rate-limit):**
```json
{
  "success": false,
  "error": { "code": "RATE_LIMIT", "message": "Bạn gửi hồ sơ quá nhanh. Vui lòng thử lại sau 42 giây.", "fields": { "retryAfter": 42 } }
}
```
> Giới hạn hiện tại: tối đa **5 lần tạo / 60 giây** (best-effort phía client, lưu ở
> `localStorage['seongon_ratelimit_v1']`). Ngoài ra form có **honeypot** (ô ẩn
> `company_website`): nếu bị điền, submit bị âm thầm loại bỏ.

---

### 3.4 Đổi trạng thái — `updateStatus(id, status)`
`PATCH /api/candidates/:id`

**Request body:** `{ "status": "reviewing" }`
Giá trị hợp lệ: `new` | `reviewing` | `accepted` | `rejected`.

**Response `200`:** `{ "success": true, "data": { …Candidate (đã cập nhật, updatedAt mới) } }`

**Response `400`:**
```json
{ "success": false, "error": { "code": "VALIDATION", "message": "Trạng thái không hợp lệ", "fields": { "status": "Chỉ nhận: new, reviewing, accepted, rejected" } } }
```

**Response `404`:** `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Không tìm thấy ứng viên" } }`

---

### 3.5 Xoá ứng viên — `remove(id)`
`DELETE /api/candidates/:id`

**Response `200`:** `{ "success": true, "data": { "id": "c_ab12cd34" } }`

**Response `404`:** `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Không tìm thấy ứng viên" } }`

---

### 3.6 Thống kê — `stats()`
`GET /api/candidates/stats`

**Response `200`:**
```json
{
  "success": true,
  "data": { "total": 12, "new": 5, "reviewing": 3, "accepted": 2, "rejected": 2 }
}
```

---

## 4. Cách frontend gọi store

Nhúng script trước file UI:
```html
<script src="store.js"></script>
<script src="app.js"></script>
```

Ví dụ dùng:
```js
// Tạo mới
var res = CandidateStore.create({
  fullName: form.fullName.value,
  position: form.position.value,
  email: form.email.value,
  cvUrl: form.cvUrl.value,
  note: form.note.value
});
if (!res.success) {
  // res.error.code === 'VALIDATION' -> hiển thị res.error.fields lên từng ô input
  // res.error.code === 'CONFLICT'   -> báo email đã tồn tại
  showError(res.error);
} else {
  renderRow(res.data); // res.data là Candidate vừa tạo
}

// Danh sách + lọc + tìm
var list = CandidateStore.list({ status: currentFilter, q: searchBox.value }).data;

// Đổi trạng thái
CandidateStore.updateStatus(id, 'accepted');

// Xoá
CandidateStore.remove(id);

// Thống kê (vẽ badge đếm)
var s = CandidateStore.stats().data; // { total, new, reviewing, accepted, rejected }
```

Danh sách trạng thái để render dropdown: `CandidateStore.STATUSES` → `['new','reviewing','accepted','rejected']`.

---

## 5. Gia cố bảo mật (đã hoàn tất — vòng security-auditor)
- **XSS**: toàn bộ render dùng `textContent` (helper `el()` trong app.js), không `innerHTML`.
  Store còn loại ký tự điều khiển (`stripControl`) trước khi lưu.
- **cvUrl**: `safeUrl()` (app.js) + `isSafeUrl()` (store.js) chỉ cho `http(s)://`,
  chặn tường minh `javascript:/data:/vbscript:/file:/blob:`, loại khoảng trắng/điều khiển
  lách scheme; link render có `rel="noopener noreferrer"` và `target="_blank"`.
- **Chống spam**: rate-limit `create` (5 lần / 60 giây → `RATE_LIMIT`/429) + honeypot
  field ẩn `company_website` (bot điền → âm thầm loại).
- **Email**: validate chặt hơn (khuôn `local@domain.tld`, tld ≥2, chặn `..`, giới hạn 160 ký tự).
- **Giới hạn độ dài** mọi field ở CẢ client và store (`LIMITS`).
- **Không tin localStorage**: dữ liệu đọc lên luôn coi là chưa tin, render bằng `textContent`;
  mọi `create` được validate lại ở store (không chỉ ở client).

### Khuyến nghị khi lên server thật
- Lặp lại toàn bộ validate + rate-limit ở **server** (client chỉ là lớp UX, có thể bị bỏ qua).
- Thêm CSP, `X-Content-Type-Options: nosniff`, phục vụ qua HTTPS.
- Cân nhắc captcha khi lưu lượng cao; rate-limit theo IP thay vì localStorage.
