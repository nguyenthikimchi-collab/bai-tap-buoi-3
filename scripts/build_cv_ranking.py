# -*- coding: utf-8 -*-
"""Script phụ trợ cho skill cv-screener: xuất bảng xếp hạng CV ra Excel.
Điểm từng ứng viên do Claude Code chấm theo references/scoring-rubric.md
(vị trí Chuyên viên SEO -> trọng số Kỹ năng chuyên môn tăng lên 45%)."""

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

# Trọng số áp dụng cho vị trí SEO (tổng = 100%)
W = {"ky_nang": 0.45, "kinh_nghiem": 0.28, "hoc_van": 0.12, "phu_hop": 0.15}

# Điểm thô (thang 1-10) do skill chấm cho từng CV
candidates = [
    {
        "ho_ten": "Lê Văn C", "kinh_nghiem_nam": "4 năm (2 năm Team Lead)",
        "ky_nang": 9, "kinh_nghiem": 9, "hoc_van": 9, "phu_hop": 8,
        "ghi_chu": "Technical SEO mạnh, có kinh nghiệm quản lý team, nhiều chứng chỉ.",
        "email": "levanc@email.com",
    },
    {
        "ho_ten": "Nguyễn Văn A", "kinh_nghiem_nam": "2 năm (agency)",
        "ky_nang": 8, "kinh_nghiem": 7, "hoc_van": 7, "phu_hop": 8,
        "ghi_chu": "Nền tảng SEO tốt, có kết quả đo lường (traffic +40%).",
        "email": "nguyenvana@email.com",
    },
    {
        "ho_ten": "Trần Thị B", "kinh_nghiem_nam": "6 tháng thực tập",
        "ky_nang": 5, "kinh_nghiem": 3, "hoc_van": 6, "phu_hop": 8,
        "ghi_chu": "Fresher, mạnh content, tinh thần học hỏi tốt; kỹ năng SEO còn cơ bản.",
        "email": "tranthib@email.com",
    },
]

def tong_diem(c):
    return round(
        c["ky_nang"] * W["ky_nang"] + c["kinh_nghiem"] * W["kinh_nghiem"]
        + c["hoc_van"] * W["hoc_van"] + c["phu_hop"] * W["phu_hop"], 2)

def de_xuat(t):
    if t >= 7.5:
        return "Mời phỏng vấn"
    if t >= 6.0:
        return "Cân nhắc"
    return "Loại (lưu hồ sơ)"

for c in candidates:
    c["tong"] = tong_diem(c)
candidates.sort(key=lambda c: c["tong"], reverse=True)

wb = Workbook()
ws = wb.active
ws.title = "Xếp hạng CV - SEO"

title = "BẢNG XẾP HẠNG ỨNG VIÊN — Vị trí: Chuyên viên SEO"
ws.merge_cells("A1:I1")
ws["A1"] = title
ws["A1"].font = Font(size=14, bold=True, color="FFFFFF")
ws["A1"].fill = PatternFill("solid", fgColor="2E7D32")
ws["A1"].alignment = Alignment(horizontal="center", vertical="center")
ws.row_dimensions[1].height = 28

headers = ["Xếp hạng", "Họ tên", "Kinh nghiệm", "Kỹ năng (45%)",
           "K.nghiệm (28%)", "Học vấn (12%)", "Phù hợp (15%)",
           "TỔNG ĐIỂM", "Đề xuất", "Ghi chú", "Email"]
for col, h in enumerate(headers, start=1):
    cell = ws.cell(row=2, column=col, value=h)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = PatternFill("solid", fgColor="43A047")
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

thin = Side(style="thin", color="BBBBBB")
border = Border(left=thin, right=thin, top=thin, bottom=thin)

for i, c in enumerate(candidates, start=1):
    row = i + 2
    vals = [i, c["ho_ten"], c["kinh_nghiem_nam"], c["ky_nang"], c["kinh_nghiem"],
            c["hoc_van"], c["phu_hop"], c["tong"], de_xuat(c["tong"]),
            c["ghi_chu"], c["email"]]
    for col, v in enumerate(vals, start=1):
        cell = ws.cell(row=row, column=col, value=v)
        cell.border = border
        cell.alignment = Alignment(vertical="center",
                                   wrap_text=(col in (10,)),
                                   horizontal="center" if col not in (2,10,11) else "left")
    # Tô màu cột đề xuất
    dx = ws.cell(row=row, column=9)
    if c["tong"] >= 7.5:
        dx.fill = PatternFill("solid", fgColor="C8E6C9")
    elif c["tong"] >= 6.0:
        dx.fill = PatternFill("solid", fgColor="FFF9C4")
    else:
        dx.fill = PatternFill("solid", fgColor="FFCDD2")
    ws.cell(row=row, column=8).font = Font(bold=True)

widths = [9, 16, 20, 12, 12, 12, 12, 12, 18, 40, 24]
for col, w in enumerate(widths, start=1):
    ws.column_dimensions[chr(64 + col)].width = w

# Ghi chú trọng số phía dưới
note_row = len(candidates) + 4
ws.cell(row=note_row, column=1,
        value="Trọng số (SEO): Kỹ năng 45% | Kinh nghiệm 28% | Học vấn 12% | Phù hợp 15%. "
              "Quy đổi: ≥7.5 Mời PV | 6.0–7.4 Cân nhắc | <6.0 Loại.").font = Font(italic=True, size=9)

import os
os.makedirs("outputs", exist_ok=True)
out = os.path.join("outputs", "cv-ranking.xlsx")
wb.save(out)
print("Đã lưu:", out)
for c in candidates:
    print(f"  {c['ho_ten']:<14} {c['tong']:>5}  -> {de_xuat(c['tong'])}")
