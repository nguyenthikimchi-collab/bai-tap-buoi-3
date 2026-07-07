---
name: ui-component-builder
description: Hướng dẫn dựng các component UI sạch, tái sử dụng cho web app bằng HTML/CSS/JS thuần — form, card, danh sách, badge trạng thái, modal, toast. Dùng khi cần tạo hoặc chuẩn hoá thành phần giao diện.
---

# UI Component Builder

Bộ nguyên tắc dựng component giao diện nhất quán, dễ bảo trì.

## 1. Cấu trúc chung
- Mỗi component = 1 khối HTML ngữ nghĩa + class gốc theo BEM-lite: `.card`, `.card__title`, `.card--active`.
- Trạng thái dùng class modifier hoặc thuộc tính `data-*` (`data-status="new"`), KHÔNG style inline.
- Dùng biến CSS trong `:root` cho màu, khoảng cách, bo góc, shadow → dễ đổi theme.

```css
:root{
  --color-primary:#e11d2a; --color-bg:#f7f7f9; --color-text:#1a1a1a;
  --radius:12px; --gap:16px; --shadow:0 2px 12px rgba(0,0,0,.08);
}
```

## 2. Form (quan trọng nhất cho app tuyển dụng)
- Luôn `<label for>` gắn với `<input id>`; thêm `required`, `type` đúng (`email`, `url`, `tel`), `maxlength`.
- Hiển thị lỗi cạnh field: `<small class="field-error" role="alert">`.
- Nút submit có trạng thái loading/disabled khi đang gửi.
- Nhóm field bằng `<fieldset>`/`<legend>` khi phù hợp.

## 3. Danh sách + Badge trạng thái
- Render list bằng JS từ mảng dữ liệu; mỗi item là card.
- Badge trạng thái map từ giá trị → class: `new→xám`, `reviewing→vàng`, `accepted→xanh`, `rejected→đỏ`.

## 4. Modal & Toast
- Modal: overlay `position:fixed`, đóng bằng nút X + phím Esc + click nền.
- Toast: thông báo góc màn hình, tự ẩn sau ~3s, có màu theo loại (success/error).

## 5. Render an toàn (phối hợp với security)
- Khi chèn dữ liệu người dùng vào DOM, dùng `textContent` thay vì `innerHTML`.
- Nếu buộc dùng `innerHTML`, phải escape trước (nhờ skill input-validation).

## 6. Checklist bàn giao
- [ ] HTML ngữ nghĩa, có label cho mọi input
- [ ] Không style inline; dùng biến CSS
- [ ] Trạng thái loading/lỗi/empty đều có UI
- [ ] Render dữ liệu người dùng an toàn (textContent/escape)
