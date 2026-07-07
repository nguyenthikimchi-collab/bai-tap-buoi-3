---
name: security-checklist
description: Checklist rà soát bảo mật web app kiểu OWASP — XSS, injection, chống spam/bot, kiểm soát dữ liệu nhạy cảm, rate-limit, phân mức nghiêm trọng và cách khắc phục. Dùng khi audit bảo mật một ứng dụng web.
---

# Security Review Checklist (OWASP-lite)

Rà soát có hệ thống, phân mức nghiêm trọng, đề xuất cách sửa.

## Cách phân mức
- **Critical** — khai thác được ngay, ảnh hưởng lớn (RCE, rò rỉ dữ liệu hàng loạt).
- **High** — XSS lưu trữ, bypass auth, injection.
- **Medium** — thiếu rate-limit, lộ thông tin nhẹ, validate yếu.
- **Low** — thiếu header, thông báo lỗi lộ chi tiết.

## Checklist theo hạng mục

### 1. Injection & XSS
- [ ] Mọi output dữ liệu người dùng được escape/`textContent`?
- [ ] URL người dùng nhập bị chặn `javascript:`/`data:`?
- [ ] Không `eval`/`innerHTML` với dữ liệu chưa escape?
- [ ] Truy vấn dữ liệu tham số hoá, không nối chuỗi?

### 2. Validation
- [ ] Validate ở server (không chỉ client)?
- [ ] Whitelist + giới hạn độ dài mọi field?
- [ ] Kiểm tra kiểu & định dạng (email, url)?

### 3. Chống spam / lạm dụng (quan trọng với form công khai)
- [ ] Có honeypot field ẩn (bot điền → loại)?
- [ ] Rate-limit theo IP/session (vd: tối đa N lần/phút)?
- [ ] Chặn gửi trùng (double submit, cùng email)?
- [ ] (Tuỳ) captcha khi lưu lượng cao?

### 4. Dữ liệu nhạy cảm
- [ ] Không log/hiển thị dữ liệu nhạy cảm?
- [ ] Không lưu bí mật ở localStorage/client?
- [ ] HTTPS khi truyền dữ liệu?

### 5. Cấu hình & lỗi
- [ ] Thông báo lỗi không lộ stack trace/đường dẫn nội bộ?
- [ ] Header bảo mật cơ bản (CSP, X-Content-Type-Options) khi có server?

## Mẫu báo cáo phát hiện
```
[HIGH] Stored XSS ở danh sách ứng viên
- Vị trí: renderList() dùng innerHTML với note chưa escape
- Kịch bản: ứng viên nhập <img src=x onerror=alert(1)> vào note → chạy khi admin xem
- Sửa: dùng textContent hoặc escapeHtml(note) trước khi render
```

## Nguyên tắc cuối
Chỉ báo lỗi THỰC TẾ áp dụng được; mỗi phát hiện phải kèm vị trí + cách sửa cụ thể.
