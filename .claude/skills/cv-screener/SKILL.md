---
name: cv-screener
description: Đọc nhiều CV ứng viên, chấm điểm theo tiêu chí của JD, và xuất bảng xếp hạng ứng viên ra file Excel (.xlsx) hoặc Markdown. Dùng khi cần sàng lọc/so sánh nhiều hồ sơ cho một vị trí tuyển dụng.
---

# CV Screener — Sàng lọc & chấm điểm CV

Skill này giúp chuyên viên tuyển dụng sàng lọc nhanh nhiều CV cho một vị trí, chấm điểm
khách quan theo rubric, và xuất ra bảng xếp hạng để dễ ra quyết định.

## Khi nào dùng
Khi người dùng có nhiều CV (file text/pdf/docx trong một thư mục) và muốn "sàng lọc",
"chấm điểm", "so sánh", "xếp hạng ứng viên" theo một JD.

## Quy trình thực hiện

1. **Xác định đầu vào:**
   - Thư mục chứa CV (mặc định gợi ý `sample-cvs/`)
   - JD hoặc bộ tiêu chí của vị trí. Nếu chưa có, hỏi người dùng các tiêu chí then chốt.

2. **Đọc rubric chấm điểm** trong `references/scoring-rubric.md` để biết các tiêu chí
   và trọng số. Cho phép người dùng điều chỉnh trọng số nếu muốn.

3. **Đọc từng CV** trong thư mục, trích xuất: Họ tên, năm kinh nghiệm, kỹ năng chính,
   học vấn, thông tin liên hệ.

4. **Chấm điểm mỗi CV** theo từng tiêu chí (thang 1–10), tính điểm tổng có trọng số.
   Ghi chú ngắn điểm mạnh / điểm cần lưu ý cho mỗi ứng viên.

5. **Xuất bảng xếp hạng** ra `outputs/cv-ranking.xlsx` (sắp xếp điểm cao → thấp).
   Cột gợi ý: Xếp hạng | Họ tên | Kinh nghiệm | Điểm kỹ năng | Điểm học vấn |
   Điểm phù hợp | **Tổng điểm** | Ghi chú | Đề xuất (Phỏng vấn / Cân nhắc / Loại).
   Nếu chưa cài thư viện Excel, xuất `outputs/cv-ranking.md` dạng bảng Markdown.

## Cách tạo file Excel
Ưu tiên dùng Python + `openpyxl`:
```bash
py -m pip install openpyxl    # trên Windows dùng py; máy khác có thể là pip/python -m pip
```
Sau đó viết script tạo file `.xlsx` từ dữ liệu đã chấm (đặt script trong `scripts/`, xuất file vào `outputs/`). Nếu không cài được, fallback về Markdown.

## Lưu ý
- Chấm điểm minh bạch, giải thích được — không loại ứng viên mà không có lý do.
- Đây là công cụ HỖ TRỢ; quyết định cuối cùng vẫn do chuyên viên tuyển dụng.
- Không suy đoán thông tin nhạy cảm (giới tính, tuổi, quê quán) vào tiêu chí chấm.
