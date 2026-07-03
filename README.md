# SEONGON Recruitment Assistant 🧑‍💼

Không gian làm việc cá nhân cho **chuyên viên tuyển dụng SEONGON**, xây bằng [Claude Code](https://claude.com/claude-code).

Repo này chứa 3 skill hỗ trợ toàn bộ quy trình tuyển dụng: viết JD → sàng lọc CV → lưu & theo dõi ứng viên.

## 🎯 Các skill

| Skill | Chức năng | Đặc điểm |
|-------|-----------|----------|
| [`jd-generator`](.claude/skills/jd-generator/) | Tạo bản mô tả công việc (JD) chuẩn SEONGON từ template | Có **files & folder** (templates/, references/) |
| [`cv-screener`](.claude/skills/cv-screener/) | Đọc nhiều CV, chấm điểm theo JD, xuất bảng xếp hạng | Xuất **output** (.xlsx / .md) |
| [`candidate-tracker`](.claude/skills/candidate-tracker/) | Ghi ứng viên vào **Google Sheets**, gửi trạng thái tuyển dụng | **Kết nối nền tảng ngoài** (Google Sheets MCP) |

## 📁 Cấu trúc

```
seongon-recruitment/
├── .claude/skills/
│   ├── jd-generator/       # Skill 1 — có thư mục con
│   ├── cv-screener/        # Skill 2 — xuất file kết quả
│   └── candidate-tracker/  # Skill 3 — kết nối Google Sheets
├── outputs/                # File kết quả khi chạy skill
├── chat-history.txt        # Lịch sử chat (/export)
└── README.md
```

## 🚀 Cách dùng

Mở Claude Code tại thư mục repo này, rồi thử:

- *"Tạo JD cho vị trí Chuyên viên SEO"* → chạy `jd-generator`
- *"Sàng lọc các CV trong thư mục X theo JD này"* → chạy `cv-screener`
- *"Lưu danh sách ứng viên vào Google Sheet"* → chạy `candidate-tracker`

## 👤 Tác giả

Chuyên viên tuyển dụng — SEONGON. Bài tập lớp Claude Code K2.
