# Bloomie

> Phần mềm quản lý **bán hàng · kho · ca làm · chấm công · lương · công việc** cho cửa hàng **thời trang + mỹ phẩm** quy mô nhỏ (1–3 cửa hàng, 5–30 nhân viên).
> Web quản lý + máy bán hàng tại quầy (POS) + app điện thoại cho nhân viên.

![Tổng quan Bloomie](docs/00-initiation/images/fig-00-project-overview.svg)

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái | Phase 1–2 — Research & Business Discovery (Tuần 1) · MVP 37 chức năng Must (D-031) |
| Ngày bắt đầu | 14/12/2026 (Day 01) |
| Mục tiêu | Portfolio Business Analyst (trọng tâm), có thêm góc SA, Developer, QA, DA, DevOps |
| Kế hoạch | [Master Plan 16 tuần](docs/00-initiation/master-plan.md) |

## Bài toán

Shop thời trang + mỹ phẩm nhỏ đang quản lý rời rạc bằng sổ, Excel và nhóm Zalo:

- Sót đơn online, bán trùng hàng đã hết.
- Mỹ phẩm hết hạn nằm trong kho mà không ai biết.
- Tính công + hoa hồng + lương mất 1–2 ngày mỗi tháng, hay sai.
- Tiền két lệch nhưng không truy được ca nào, ai phụ trách.

## Điểm khác biệt

**"Ca làm việc" là trục nối mọi phân hệ:**

```
Vào ca (chấm công) → Mở ca thu ngân → Bán hàng (doanh số ghi theo người)
→ Đóng ca đối chiếu tiền → Giờ công + doanh số → Bảng lương + hoa hồng cuối tháng
```

## Người dùng

| Vai trò | Nền tảng |
|---|---|
| Chủ cửa hàng (Owner) | Web, app (xem báo cáo) |
| Quản lý cửa hàng (Manager) | Web |
| Thu ngân / Nhân viên bán hàng (Staff) | Web (POS), app |
| Nhân viên kho (Warehouse) | Web, app |

## Công nghệ (đã chốt hướng: D-022 → D-024; chi tiết chốt bằng ADR ở Tuần 4)

Expo — React Native + TypeScript, một codebase cho web, iOS, Android · Java 21 + Spring Boot 3 microservices · PostgreSQL · Giao diện: Google Stitch → Figma · Docker · GitHub Actions.

## Cấu trúc repository

```
bloomie/
├── README.md
└── docs/
    ├── PROJECT_CONTEXT.md   # Bối cảnh dự án — đưa cho mọi AI đầu phiên
    ├── DECISION_LOG.md      # Quyết định + lý do + ngày
    ├── PROGRESS.md          # Tiến độ, việc đã làm, việc tiếp theo
    ├── HANDOFF.md           # Bàn giao ngữ cảnh giữa GPT / Claude / Codex
    ├── 00-day-logs/         # File Excel theo dõi kế hoạch
    ├── 00-initiation/       # DOC-01, Master Plan
    ├── 01-research/         # DOC-02, 03 (benchmark, gap analysis)
    ├── 02-discovery/        # DOC-04 → 10 (stakeholder, persona, phỏng vấn, BPMN, glossary)
    ├── 03-analysis/         # DOC-11 → 18 (BRD, Business Rules, use case, SRS, RTM)
    ├── 04-ui-ux/            # DOC-19 → 23
    ├── 05-system/           # DOC-24 → 28
    ├── 06-architecture/     # DOC-29 → 33
    ├── 07-planning/         # DOC-34 → 37
    ├── 10-testing/          # DOC-39 → 43
    ├── 11-devops/           # DOC-44
    ├── 12-portfolio/        # DOC-46 → 49
    ├── adr/                 # Architecture Decision Records
    └── _legacy-do-not-touch/ # Tài liệu gốc của PO — chỉ đọc, không sửa/xóa
```

Các thư mục code (`frontend/`, `backend/`, `database/`, …) hiện chỉ là khung trống; code bắt đầu từ Tuần 5.

## Tài liệu chính

| Mã | Tài liệu | Trạng thái |
|---|---|---|
| DOC-01 | [Phân tích nghiệp vụ giai đoạn 0–2](<docs/_legacy-do-not-touch/Bloomie – Phân tích nghiệp vụ (giai đoạn 0–2).docx>) | Đã chốt v1 |
| DOC-02 | [Competitor Analysis](docs/01-research/competitors.md) + [Feature Matrix](docs/01-research/feature-matrix.xlsx) | Nháp v1.1 (45 tiêu chí) |
| DOC-03 | [Gap Analysis & Value Proposition](docs/01-research/gap-analysis.md) | Nháp |
| DOC-04 | [Stakeholder Register](docs/02-discovery/stakeholders.md) + [Power/Interest Matrix](docs/02-discovery/stakeholder-matrix.drawio) | Nháp |
| DOC-05 | [User Personas](docs/02-discovery/personas.md) | Nháp |
| DOC-06 | [Interview Plan & Questionnaire](docs/02-discovery/interview-plan.md) | Nháp |
| DOC-07 | [Interview Notes & Pain Point Analysis](docs/02-discovery/interview-notes/pain-point-analysis.md) | Nháp — chưa phỏng vấn |
| DOC-08 | [BPMN As-is](docs/02-discovery/bpmn/as-is/README.md) — đặc tả + hình tham chiếu | Nháp — sơ đồ Visual Paradigm chờ PO vẽ (D-030) |
| DOC-10 | [Business Glossary](docs/02-discovery/glossary.md) | Nháp v1.1 |
| DOC-12 | [Business Rules v1.2](docs/03-analysis/business-rules.md) | Đã chốt (BR-23 → BR-28 theo D-031) |

Danh mục đầy đủ: [Master Plan, mục 7](docs/00-initiation/master-plan.md#7-danh-mục-tài-liệu-document-register).

## Lưu ý

Bối cảnh "LAM Boutique" là **giả lập**. Mọi số liệu và giả định được đánh dấu rõ; không trình bày dữ liệu giả lập như dữ liệu khảo sát thật.
