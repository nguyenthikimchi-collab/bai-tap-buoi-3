---
name: data-persistence
description: Chiến lược lưu trữ dữ liệu cho web app — file JSON phía server, localStorage schema phía client, tính toàn vẹn dữ liệu, sinh ID, timestamp, migration. Dùng khi cần lưu/đọc dữ liệu bền vững.
---

# Data Persistence

Chọn và triển khai lớp lưu trữ phù hợp, đảm bảo dữ liệu toàn vẹn.

## 1. Chọn kho lưu trữ
| Nhu cầu | Giải pháp |
|---|---|
| App tĩnh, không server | `localStorage` (JSON string) |
| Node.js đơn giản | File `data/candidates.json` (đọc/ghi fs) |
| Nhiều người dùng, truy vấn phức tạp | SQLite / Postgres |

Cho app demo chạy được ngay trên trình duyệt: dùng **localStorage** làm kho chính, đóng gói sau một lớp `store` mô phỏng API để dễ đổi sang server thật.

## 2. Schema bản ghi (record)
Mỗi ứng viên là một object có khoá ổn định:
```js
{
  id: "c_ab12cd",           // sinh 1 lần, không đổi
  fullName: "…",
  position: "…",
  email: "…",
  cvUrl: "…",
  note: "…",
  status: "new",            // new | reviewing | accepted | rejected
  createdAt: "ISO-8601",
  updatedAt: "ISO-8601"
}
```

## 3. Sinh ID an toàn
```js
const genId = () => 'c_' + (crypto?.randomUUID?.().slice(0,8) || Math.random().toString(36).slice(2,10));
```

## 4. Lớp store (đóng gói localStorage như một "API")
```js
const KEY = 'seongon_candidates_v1';
const store = {
  all(){ try{ return JSON.parse(localStorage.getItem(KEY)) || [] }catch{ return [] } },
  _save(list){ localStorage.setItem(KEY, JSON.stringify(list)); },
  create(rec){ const list=this.all(); list.unshift(rec); this._save(list); return rec; },
  update(id, patch){ const list=this.all().map(r=>r.id===id?{...r,...patch,updatedAt:new Date().toISOString()}:r); this._save(list); },
  remove(id){ this._save(this.all().filter(r=>r.id!==id)); },
  find(id){ return this.all().find(r=>r.id===id); }
};
```

## 5. Toàn vẹn & phiên bản
- Gắn hậu tố phiên bản vào key (`_v1`) để migration sau này an toàn.
- Luôn `try/catch` khi parse JSON (dữ liệu có thể hỏng).
- Chống trùng: kiểm tra email tồn tại trước khi `create` → trả lỗi 409/Conflict.
- Không lưu dữ liệu nhạy cảm (mật khẩu thô, token) ở localStorage.

## Checklist
- [ ] Có schema rõ ràng, id + timestamp
- [ ] try/catch khi đọc dữ liệu
- [ ] Chống trùng bản ghi
- [ ] Key có version để migrate
