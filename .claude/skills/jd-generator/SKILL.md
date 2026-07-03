---
name: jd-generator
description: Tạo bản mô tả công việc (JD) chuẩn SEONGON từ template có sẵn. Dùng khi cần viết JD tuyển dụng cho các vị trí Marketing/SEO, Sale/Account, hoặc Back-office/HR. Xuất ra file .md hoặc .docx.
---

# JD Generator — Tạo mô tả công việc chuẩn SEONGON

Skill này giúp chuyên viên tuyển dụng tạo nhanh một bản JD (Job Description) chuyên nghiệp, đúng văn hoá và giọng văn của SEONGON.

## Khi nào dùng
Khi người dùng yêu cầu "viết JD", "tạo mô tả công việc", "đăng tuyển vị trí ..." cho một vị trí nào đó.

## Quy trình thực hiện

1. **Đọc thông tin công ty** trong `references/seongon-company-profile.md` để lấy đúng giới thiệu, phúc lợi, giọng văn.

2. **Xác định nhóm vị trí** và chọn template tương ứng trong thư mục `templates/`:
   - Marketing / SEO / Content / Ads → `templates/jd-marketing.md`
   - Sale / Kinh doanh / Account → `templates/jd-sale.md`
   - Nhân sự / Kế toán / Hành chính → `templates/jd-backoffice.md`

3. **Hỏi người dùng các thông tin còn thiếu** (nếu chưa cung cấp):
   - Tên vị trí chính xác
   - Cấp bậc (Intern / Junior / Senior / Lead / Manager)
   - Mức lương (khoảng)
   - 2–4 yêu cầu quan trọng nhất
   - Số lượng cần tuyển

4. **Điền vào template**, giữ nguyên cấu trúc, thay các phần `[...]` bằng nội dung thực tế. Bổ sung phần "Mô tả công việc" và "Yêu cầu" cho phù hợp vị trí.

5. **Xuất kết quả** ra thư mục `outputs/` với tên `jd-<ten-vi-tri>.md` (tên file không dấu, dùng gạch nối). Nếu người dùng muốn file Word, tạo thêm `.docx` bằng thư viện `python-docx`:
   ```bash
   py -m pip install python-docx    # trên Windows dùng py; máy khác có thể là pip
   ```
   Sau đó viết script đọc nội dung Markdown và ghi ra file `.docx` trong `outputs/`.

## Lưu ý
- Luôn dùng giọng văn chuyên nghiệp nhưng thân thiện, đúng "chất" agency của SEONGON.
- Không bịa phúc lợi — chỉ dùng thông tin trong `references/seongon-company-profile.md`.
- Nhắc người dùng rà soát lại mức lương & phúc lợi trước khi đăng tuyển.
