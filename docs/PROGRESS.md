# PROGRESS — Bloomie

> Cập nhật cuối mỗi ngày. Mới nhất ở trên.
> Theo dõi giờ thực tế và trạng thái task chi tiết: `docs/00-day-logs/Bloomie - Kế hoạch dự án.xlsx`.

## Tổng quan

| Hạng mục | Trạng thái |
|---|---|
| Phase hiện tại | Phase 1–2 — Research & Business Discovery (Tuần 1: 14–20/12/2026) |
| Gate kế tiếp | Gate 1 — 10/01/2027 |
| Tài liệu xong / đang làm | DOC-01 ✅ (37 Must, D-031) · DOC-12 v1.2 ✅ · DOC-02, 03, 04, 05, 06, 07, 10 🟨 (nháp) · DOC-08 🟨 (đặc tả + hình tham chiếu; sơ đồ VP chờ PO vẽ tay, D-030) |
| Phỏng vấn | 0 / 1–2 (chưa liên hệ) — dời sang 18–19/12 |

---

## Day 03 — Thứ 4, 16/12/2026 · Requirement Elicitation & BPMN As-is

> Trạng thái: **Tài liệu xong, còn việc chuyển tiếp.** DOC-07, DOC-08 (đặc tả + hình), rà soát QT-03 và D-025 → D-031 đã chốt, commit 16/12. **Chưa xong và mang sang:** PO vẽ 6 sơ đồ VP + review + xuất file (D-030), phỏng vấn chủ shop (18–19/12), cập nhật Excel kế hoạch Day 01 → 03 (giờ thực tế do PO ghi). Không đánh dấu các việc này là xong khi chưa có file / biên bản thật.

### Đã làm (Claude review + hoàn thiện nháp GPT)

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| Đối chiếu Day 01–02 | Nháp GPT dùng mã mới AP-01→16, BN-01→15, Q01–Q30 trùng nghĩa PPH, GAP, O-/S- → giữ mã cũ, chỉ thêm PPH-25→29, V-05→V-15; thư mục đề xuất `03-analysis/bpmn/` lệch Register → dùng `02-discovery/bpmn/as-is/` | DOC-07 Phụ lục A, D-026 |
| DOC-07 | Tình trạng khảo sát (chưa phỏng vấn); đối chiếu 30 câu nháp → O/S/V; 18 pain point theo bước As-is (5 PPH mới); 5 Whys × 3 vấn đề; traceability đã kiểm mã chức năng với DOC-01 mục 6; BN → GAP; mẫu biên bản INT-01 | `02-discovery/interview-notes/pain-point-analysis.md`, `INT-01_chu-shop_TEMPLATE.md` |
| DOC-08 | Đặc tả 3 quy trình / 6 sơ đồ (01A, 01B, 02A, 02B, 02C, 03): mỗi bước một lane, pool khách/vận chuyển thu gọn, đủ nhánh ngoại lệ, bỏ ngưỡng To-be; 6 prompt Visual Paradigm AI + prompt kiểm tra R-01, sửa R-02; checklist 14 tiêu chí | `02-discovery/bpmn/as-is/` (README, process-specifications, visual-paradigm-prompts) |
| Hình minh họa | 7 SVG: bằng chứng → yêu cầu, 5 sơ đồ swimlane tham chiếu As-is, phụ thuộc 3 quy trình + mô phỏng lương | `02-discovery/images/fig-18 → fig-24` |
| Bổ trợ | V-05→V-15 và PPH-25→29 vào danh sách kiểm chứng | `validation-questions.md` v1.1 |
| Quản trị | D-025 (Visual Paradigm thay draw.io — PO yêu cầu); D-026 → D-029, PO-1 → PO-4 PO duyệt 16/12 (thêm GAP-13 vào DOC-03 v1.1, PPH-25 → 29 vào DOC-05 v1.1); Register DOC-07, 08, 09, 13; Master Plan v1.2 | `DECISION_LOG.md`, `master-plan.md`, `HANDOFF.md` |
| Review | Lỗi nháp GPT đã sửa + câu hỏi cho PO | `02-discovery/review-day03.md` |

### Chưa xong / cần PO làm

- [x] Duyệt D-026 → D-029 và 4 câu hỏi trong DOC-07 mục 10 (16/12/2026).
- [x] **D-031** PO duyệt mô hình B (16/12): PUR-01, PUR-02 (Must) → 37 Must; INV-08 (Should); BR-23 → BR-28 (DOC-12 v1.2); GAP-14; PPH-30, PPH-31; glossary K-06 sửa, K-08 → K-13; vision-and-scope, PROJECT_CONTEXT, master-plan tuần 6 cập nhật.
- [x] Benchmark nhóm Mua hàng (16/12): DOC-02 v1.1 + feature-matrix — FM-41 → FM-45, EV-14 → EV-22; KiotViet, Sapo có đủ đặt hàng nhập / nhận theo đơn / trả hàng nhập (F-08).
- [x] Rà soát QT-03 so với nghiệp vụ nhận hàng theo PO: ghi OBS-01 (DOC-07), V-16 → V-20, hình fig-25, fig-26; sửa cột công cụ Master Plan (draw.io → Visual Paradigm).
- [x] Kiểm tra Visual Paradigm (16/12): CE và gói Online hiện tại không có AI sinh BPMN → D-030: PO vẽ tay theo hình tham chiếu fig-19 → fig-23.
- [ ] PO vẽ tay 6 sơ đồ trong Visual Paradigm theo đặc tả và hình tham chiếu (D-030); kiểm tra theo checklist DOC-08 README mục 5.
- [ ] Gửi ảnh sơ đồ cho GPT/Claude review; sửa trực tiếp trong Visual Paradigm (prompt R-02 chỉ là tài liệu tham khảo).
- [ ] Xuất ảnh + nguồn vào `docs/02-discovery/bpmn/as-is/` (Codex sắp xếp nếu cần).
- [ ] Hẹn phỏng vấn chủ shop 18–19/12 (treo từ Day 01).
- [ ] Cập nhật file Excel kế hoạch (Day 01 → Day 03).

### Rủi ro

- R04 (nghiệp vụ dựa trên giả định) tăng: 3 ngày chưa có phỏng vấn. Day 04–05 vẫn làm To-be theo giả định; sau INT-01 phải quay lại sửa As-is.
- Visual Paradigm CE/Online hiện không đáp ứng luồng AI đã dự kiến; theo D-030, PO vẽ tay trong BPMN editor dựa trên hình tham chiếu fig-19 → fig-23.

### Day 04 — Thứ 5, 17/12/2026

BPMN To-be QT-01 Bán tại quầy, QT-02 Đơn online, QT-03 Nhập hàng, QT-04 Xếp ca (Visual Paradigm, PO vẽ theo hình tham chiếu — D-025, D-030). **QT-03 Đặt hàng & nhận hàng theo đơn (D-031 đã duyệt)** — vẽ theo hình fig-26 + 11 ngoại lệ E-01 → E-11 ở `02-discovery/review-qt03-receiving.md` mục 5, có nhánh ngoại lệ: hết tồn, lô hết hạn, giảm giá vượt ngưỡng, hủy đơn. Dùng bảng "Liên kết As-is → To-be" cuối `process-specifications.md`.

---

## Day 02 — Thứ 3, 15/12/2026 · Persona & Competitor Research

### Đã làm

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| 01. Kiểm tra đầu vào | Đối chiếu nháp GPT với DOC-12 v1.1, D-006 → D-015; tạo bản Markdown của Vision & Scope | `00-initiation/vision-and-scope.md` |
| 02. Persona | 4 persona đủ 17 trường + JTBD + empathy map; 24 pain point giả thuyết (PPH); ma trận persona × phân hệ; 10 giả định PA | DOC-05 `02-discovery/personas.md`, `validation-questions.md` |
| 03. Competitor Research | 5 hệ thống × 7 góc nhìn; đọc lại 12 trang công khai + khảo sát MISA của PO → 13 nguồn EV | DOC-02 `01-research/competitors.md`, `evidence/` |
| 04. Feature Matrix | 40 tiêu chí × 5 đối thủ, 6 sheet; 25/40 tiêu chí có ít nhất 1 nguồn nói rõ; 0 ô ✗ | DOC-02 `01-research/feature-matrix.xlsx` |
| 05. Gap & Value | 12 Business Gap, Market Gap theo nguồn, root cause, 3 VP, định vị, canvas, 5 KPI, feasibility 6 mặt, 10 vấn đề kỹ thuật, 6 rủi ro mới (R10 → R15) | DOC-03 `01-research/gap-analysis.md` |
| Review | 0 Critical (2 Critical trong nháp GPT đã sửa), 4 Major, 4 Minor | `01-research/review-day02.md` |
| Hình minh họa | 10 hình SVG tự vẽ theo màu design system: persona, ma trận persona × phân hệ, heatmap Feature Matrix, bản đồ định vị, luồng lấy ca làm trục, AS-IS → TO-BE, nguyên nhân gốc, VPC, FEFO, ma trận rủi ro | `02-discovery/images/`, `01-research/images/` |
| Bổ sung Day 01 (v1.1) | 8 hình: tổng quan dự án (README), Power/Interest, quy trình phỏng vấn, ca làm ≠ ca thu ngân, các loại tồn kho, giờ công BR-10, lệch két BR-20, thành phần lương — nội dung tài liệu không đổi | `00-initiation/images/`, `02-discovery/images/fig-11 → 14`, `03-analysis/images/` |
| Công nghệ | D-022 microservices, D-023 Expo (web + iOS + Android), D-024 Stitch → Figma; thêm rủi ro R16 | `master-plan.md` 5.3, `PROJECT_CONTEXT.md`, `README.md` |
| Quản trị | D-016 → D-024 (PO duyệt 15/12); Document Register; HANDOFF | `DECISION_LOG.md`, `master-plan.md`, `HANDOFF.md` |

### Phát hiện chính

- KiotViet đã công bố xếp ca, tính lương từ công, hoa hồng theo doanh số; Sapo có FEFO tự động; Haravan có ca bán hàng → các chức năng riêng lẻ của Bloomie **không mới**.
- Khác biệt khả dĩ: luồng nối *ca làm → ca thu ngân → doanh số theo người → lương* và một số chức năng chưa thấy nguồn (duyệt giảm giá, giữ tồn online, checklist theo ca) — **chưa kết luận**.

### Chưa xong / cần PO làm

- [x] Duyệt D-016 → D-019 — PO duyệt 15/12/2026.
- [x] Owner dùng web + app → D-020: RPT-04 lên Must, MVP 35 Must.
- [x] Không dùng thử đối thủ (D-021); F-05, F-06 kiểm chứng qua phỏng vấn.
- [ ] (Tùy chọn) Đọc thêm tài liệu công khai cho 15 tiêu chí chưa có nguồn; chụp ảnh trang công khai vào `evidence/`.
- [ ] Hẹn phỏng vấn (treo từ Day 01).
- [ ] Cập nhật file Excel kế hoạch (Day 01 + Day 02).

### Chuẩn bị môi trường code (khi tới Tuần 5 — không làm bây giờ)

- [ ] **Expo MCP:** đã có trong cấu hình nhưng **chưa đăng nhập** → khi cần, chạy `/mcp` trong Claude Code để xác thực.
- [ ] **Stitch MCP:** đã kết nối, dùng được ngay ở Tuần 4 (sinh màn hình → xuất Figma).
- [ ] Figma: cài Figma MCP (Dev Mode) nếu muốn AI đọc thiết kế khi code.
- [ ] API key (Expo/EAS token, Stitch, LLM…): để trong `.env` hoặc cấu hình MCP của máy, **không commit**.
- [ ] Tạo `CLAUDE.md` / `AGENTS.md` ở gốc repo trỏ tới tài liệu chính thức Expo (docs.expo.dev, Expo Router, EAS) và quy ước Stitch → Figma, để agent code đọc sẵn.

### Day 03 — Thứ 4, 16/12/2026

1. Phỏng vấn chủ shop #1 nếu hẹn được → DOC-07; nếu không, ghi "chưa phỏng vấn".
2. DOC-08 BPMN As-is: bán tại quầy + đơn Facebook; xếp ca + chấm công sổ; tính lương Excel.
3. Dùng `validation-questions.md` làm kịch bản ưu tiên.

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
