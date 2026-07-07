---
name: responsive-layout
description: Hệ thống layout responsive mobile-first bằng CSS Flexbox/Grid — breakpoints, container, grid tự co giãn, ẩn/hiện theo màn hình. Dùng khi cần bố cục trang hiển thị tốt trên mobile, tablet, desktop.
---

# Responsive Layout

Hệ thống bố cục mobile-first: viết CSS cho mobile trước, mở rộng bằng `min-width`.

## 1. Nền tảng
```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```
```css
*{box-sizing:border-box;}
.container{width:min(100% - 32px, 1100px); margin-inline:auto;}
```

## 2. Breakpoints chuẩn (mobile-first)
```css
/* base = mobile */
@media (min-width:640px){ /* sm: tablet dọc */ }
@media (min-width:960px){ /* md: tablet ngang / desktop nhỏ */ }
@media (min-width:1200px){ /* lg: desktop */ }
```

## 3. Grid tự co giãn (không cần media query)
```css
.grid{
  display:grid;
  grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));
  gap:var(--gap,16px);
}
```
Dùng cho danh sách card ứng viên: tự xuống 1 cột trên mobile, nhiều cột trên desktop.

## 4. Flex cho thanh công cụ / header
```css
.toolbar{display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between;}
```

## 5. Bố cục 2 cột (form + danh sách)
- Mobile: xếp chồng (1 cột).
- Desktop: `grid-template-columns: 360px 1fr;` (form trái, danh sách phải).

## 6. Quy tắc vàng
- Không đặt chiều rộng cố định bằng `px` cho khối nội dung — dùng `%`, `fr`, `min()`, `clamp()`.
- Ảnh: `max-width:100%; height:auto;`.
- Chữ co giãn: `font-size:clamp(1rem, 2.5vw, 1.25rem);`.
- Chạm được: nút/tap target tối thiểu 44×44px trên mobile.

## Checklist
- [ ] Có meta viewport
- [ ] Không tràn ngang trên mobile (test 360px)
- [ ] Grid/flex thay vì float
- [ ] Tap target đủ lớn
