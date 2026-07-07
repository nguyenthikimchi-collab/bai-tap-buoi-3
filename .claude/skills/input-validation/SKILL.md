---
name: input-validation
description: Kỹ thuật validate & sanitize input, escape output chống XSS/injection, whitelist, giới hạn độ dài & định dạng cho web app. Dùng khi cần làm sạch/kiểm tra dữ liệu người dùng ở client hoặc server.
---

# Input Validation & Sanitization

Nguyên tắc gốc: **không bao giờ tin dữ liệu người dùng.** Validate khi nhận, escape khi hiển thị.

## 1. Validate khi nhận (client + server)
```js
const rules = {
  fullName: v => typeof v==='string' && v.trim().length>=2 && v.length<=80,
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length<=120,
  cvUrl:    v => v==='' || /^https?:\/\/.+/i.test(v) && v.length<=300,
  position: v => typeof v==='string' && v.length>=2 && v.length<=80,
  note:     v => (v||'').length<=500,
};
function validate(data){
  const errors={};
  for(const [k,ok] of Object.entries(rules)){ if(!ok(data[k])) errors[k]='không hợp lệ'; }
  return { valid:Object.keys(errors).length===0, errors };
}
```
Nguyên tắc: **whitelist** (chỉ chấp nhận định dạng biết trước), giới hạn độ dài, ép kiểu.

## 2. Chống XSS — escape khi render
```js
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]
  ));
}
```
- Ưu tiên `element.textContent = value` thay vì `innerHTML`.
- Nếu bắt buộc `innerHTML`, phải `escapeHtml()` trước.
- Với URL (cvUrl): chỉ cho `http/https`, chặn `javascript:` và `data:`.

## 3. Chuẩn hoá (normalize)
- `trim()` khoảng trắng thừa; hạ chữ email về lowercase.
- Loại ký tự điều khiển; gộp khoảng trắng liên tiếp.

## 4. Chống injection
- Không nối chuỗi vào truy vấn — dùng tham số hoá (parameterized).
- Không `eval`, không `new Function` với dữ liệu người dùng.

## 5. Thứ tự áp dụng
`normalize → validate → (lưu) → escape khi hiển thị`

## Checklist
- [ ] Validate ở CẢ client và server
- [ ] Whitelist + giới hạn độ dài mọi field
- [ ] Escape/textContent khi render dữ liệu người dùng
- [ ] Chặn `javascript:`/`data:` trong URL
