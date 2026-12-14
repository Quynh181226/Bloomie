# PROGRESS — Bloomie

> Cập nhật cuối mỗi ngày. Mới nhất ở trên.
> Theo dõi giờ thực tế và trạng thái task chi tiết: `docs/00-day-logs/Bloomie - Kế hoạch dự án.xlsx`.

## Tổng quan

| Hạng mục | Trạng thái |
|---|---|
| Phase hiện tại | Phase 1–2 — Research & Business Discovery (Tuần 1: 14–20/12/2026) |
| Gate kế tiếp | Gate 1 — 10/01/2027 |
| Tài liệu xong / đang làm | DOC-01 ✅ · DOC-12 v1.1 ✅ · DOC-04, 06, 10 🟨 (nháp) |
| Phỏng vấn | 0 / 1–2 (chưa liên hệ) |

---

## Day 01 — Thứ 2, 14/12/2026 · Project Kickoff & Business Discovery

### Đã làm

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| 01. Khởi tạo dự án | Đổi remote sang repo `Bloomie`; tạo khung `docs/` theo Master Plan mục 11; giữ nguyên tài liệu gốc trong `_legacy-do-not-touch/` (D-014) | `README.md`, `PROJECT_CONTEXT.md`, `DECISION_LOG.md`, `PROGRESS.md`, `HANDOFF.md`, `.gitignore` |
| 02. Business Rules | Chốt 6 câu hỏi mở (PO duyệt) (có kiểm tra ràng buộc BLLĐ 2019: không phạt tiền, không tự trừ lương); sửa BR-07, 10, 11, 12, 15; thêm BR-16 → BR-22; thêm Constraints C-01 → C-05, Assumptions A-01 → A-07 | DOC-12 v1.1 · D-006 → D-011 |
| 03. Glossary | 42 thuật ngữ (30 bắt buộc + 12 bổ sung), 6 nhóm, có ví dụ, bảng thuật ngữ dễ nhầm | DOC-10 v1.0 |
| 04. Stakeholder | 9 stakeholder (4 trực tiếp, 3 gián tiếp, 2 nội bộ), register đủ cột, ma trận Power/Interest, chiến lược tương tác | DOC-04 v1.0 + `stakeholder-matrix.drawio` |
| 05. Elicitation | Mục tiêu, kịch bản 60 phút, 20 câu chủ shop + 10 câu nhân viên (gắn với giả định/BR), mẫu biên bản, cách tổng hợp pain point, tin nhắn mẫu | DOC-06 v1.0 |
| Review | Tự review chéo 4 tài liệu: 0 Critical, 3 Major, 4 Minor | `docs/02-discovery/review-day01.md` |
| Register | Cập nhật trạng thái Document Register trong Master Plan (v1.1) | `00-initiation/master-plan.md` |

### Chưa xong / cần PO làm

- [x] **Duyệt 6 quyết định D-006 → D-011** — PO duyệt cả 6 ngày 14/12/2026.
- [x] Quyết 3 câu hỏi trong `review-day01.md` — D-006→D-011 duyệt; ngưỡng lệch két = không có (D-012); thưởng chuyên cần mặc định tắt (D-013).
- [ ] **Liên hệ 1–2 người để hẹn phỏng vấn** (dùng tin nhắn mẫu DOC-06 mục 9) — chưa làm.
- [ ] Mở `stakeholder-matrix.drawio` bằng draw.io kiểm tra bố cục, export PNG nếu cần đưa vào slide.
- [ ] Cập nhật file Excel: trạng thái task Day 01 + giờ thực tế + 1 dòng nhật ký.
- [ ] Đối chiếu văn bản pháp luật gốc cho BR-17, BR-22 trước Tuần 2.
- [ ] Ghi chú ở đầu Claude Doc DOC-01 rằng BR đã được thay bằng DOC-12 v1.1 (review M-1).

### Rủi ro / vướng mắc

- R04 (nghiệp vụ dựa trên giả định): chưa có lịch phỏng vấn → nếu đến 16/12 chưa hẹn được, dời phỏng vấn sang 18–19/12 và làm BPMN As-is trước.

### Day 02 — Thứ 3, 15/12/2026 (theo Master Plan mục 9)

1. DOC-05 — 4 Persona (2 giờ), liên kết với SH-01 → SH-04.
2. DOC-02 — Feature Matrix: MISA, KiotViet, Sapo, Base HRM, Haravan × ~40 chức năng (2,5 giờ).
3. DOC-03 — Gap Analysis + Value Proposition (1,5 giờ).
4. Việc treo từ Day 01: nhắn hẹn phỏng vấn.
