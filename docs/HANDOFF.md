# HANDOFF — Bloomie

> Bàn giao ngữ cảnh giữa GPT, Claude, Codex và giữa các phiên làm việc.
> **Đầu mỗi phiên:** dán `PROJECT_CONTEXT.md` + mục "Bàn giao mới nhất" dưới đây + tài liệu liên quan trực tiếp.
> **Cuối mỗi phiên:** ghi đè mục "Bàn giao mới nhất", chuyển bản cũ xuống "Lịch sử".

## Phân vai

| AI | Vai trò | Không giao |
|---|---|---|
| GPT Business | Senior BA: soạn nháp phân tích, nghiên cứu đối thủ, persona, câu hỏi | Quyết định business rule |
| Claude Pro | Reviewer & Documentation: review chéo, phát hiện mâu thuẫn, chuẩn hóa tài liệu | Sửa code cùng file với Codex |
| Codex | Technical: cấu trúc repo, Markdown, Git; từ Tuần 5 code theo ticket | Tự đổi schema/business rule |
| Visual Paradigm | Mở / kiểm tra file BPMN, UML do Claude sinh (D-025, D-036) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Chốt phạm vi, business rule; duyệt mọi đầu ra; nghiệm thu sơ đồ Claude sinh (D-036), không vẽ tay; tự commit, push | — |

---

## Bàn giao mới nhất — 16/12/2026 (ngày thật, lịch D-043)

**Trạng thái:** Từ 16/12 lịch theo **ngày thật** (D-043, hạn chốt 15/01/2027). Ngày 16/12 Claude làm trước **toàn bộ task hạn 17 → 20/12** (T009, T012 → T018, T098, T099). Tất cả là **nháp chờ PO duyệt**. PO chốt thêm **D-044**: máy tính cảm ứng ở quầy (web toàn màn hình) làm bán hàng + **chấm công bằng PIN + ảnh webcam** + quản trị; app điện thoại không có thu ngân, không chấm công; BR-09 → v1.5. DOC-09 To-be ✅ v1.3 (12 sơ đồ). DOC-08 As-is nay có 6 sơ đồ `.bpmn` + `.svg` (D-036). Chưa phỏng vấn người thật.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.5**, BR-01 → BR-33; v1.5 sửa BR-09 theo D-044).
- Thuật ngữ: `docs/02-discovery/glossary.md`.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-044 **Đã chốt** (D-030 thay bởi D-036; có hai dòng mang mã D-043 — phân hệ và hạn chốt).
- BPMN As-is: `docs/02-discovery/bpmn/as-is/` (DOC-08 v1.2) — 6 sơ đồ `ASIS-*.bpmn` + `.svg`, `review.md`.
- BPMN To-be: `docs/02-discovery/bpmn/to-be/` (DOC-09 v1.4, QT-05A sửa theo D-044) — `process-specifications.md` là nguồn nghiệp vụ và **kịch bản kiểm thử T01 → T08**; `review.md` là kết quả review.
- Phân hệ: `docs/05-system/module-catalog.md` (15 phân hệ M01 → M15, D-043).
- **Mới (nháp):** BRD `03-analysis/BRD.md` (DOC-11) · Use case `03-analysis/use-case-diagram.md` (DOC-13, UC-01 → UC-30) + `use-cases/` (DOC-14, 8 UC lõi) · User story `03-analysis/user-stories.md` (DOC-15, US-xxx, 122 AC) · Quyền `03-analysis/permission-matrix.md/.xlsx` (DOC-16) · `04-ui-ux/sitemap.md` (màn W-xx web, M-xx app) + `user-flows.md` (UF-01 → UF-06) (DOC-19) · `05-system/erd.dbml` + `data-dictionary.md` (DOC-25, 49 bảng).
- Hình: dùng tới fig-40 (`03-analysis/images/fig-33 → 39b`, `05-system/images/fig-40`). Số kế tiếp: **fig-41**.
- QT-03 đặt + nhận hàng: `docs/02-discovery/review-qt03-receiving.md` (D-031, E-01 → E-11).
- Persona: `docs/02-discovery/personas.md` v1.2 · Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` · Gap: `docs/01-research/gap-analysis.md` · Pain point As-is: `docs/02-discovery/interview-notes/pain-point-analysis.md` (DOC-07).

**Quy tắc quan trọng mọi AI phải biết:**
0. **Không sửa, xóa hay di chuyển bất cứ file nào trong `docs/_legacy-do-not-touch/`** — chỉ đọc (D-014).
0b. **AI không commit, không push.** PO tự commit và push cuối mỗi ngày; AI chỉ đề xuất tên commit theo mẫu `Day N - <Chủ đề> [Docs] vN.M` (vd `Day 2 - Persona & Competitor Research Docs v2.0`; sửa lại ngày cũ thì tăng số phụ, vd `Day 1 - Project Overview Docs v1.1`). Không thêm dòng `Co-Authored-By` của AI (D-015).
1. **Không có khoản "phạt" trong lương.** Đi muộn chỉ ảnh hưởng giờ công thực tế + thưởng chuyên cần (mặc định tắt); lệch két không tự động trừ lương, mọi khoản thiếu (không có ngưỡng) đều mở hồ sơ cho Quản lý kết luận; khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (≤ 30%). (BR-10, 12, 18–22; C-01, C-02)
2. Hoa hồng: tại quầy 100% cho người tư vấn; online 100% cho người chốt đơn, chỉ khi đơn Hoàn thành. (BR-11, BR-16)
3. Tester là tồn riêng, không bán, không tính vào tồn khả dụng. (BR-21; chức năng mới INV-07 Should)
4. Mọi số liệu về shop là **giả định**; chưa có phỏng vấn thật. Không bịa kết quả phỏng vấn.
5. **Nhận định về đối thủ phải có mã nguồn EV-xx.** Không đánh ✗ khi chỉ vì chưa tìm thấy. Không tuyên bố FEFO, công–lương, hoa hồng, ca thu ngân là tính năng độc quyền (D-017, D-018).
6. Ca làm (Shift) ≠ Ca thu ngân (Cashier Shift). **Chấm công chỉ tại máy chấm công đã đăng ký ở quầy** (PIN + ảnh webcam), không chấm trên điện thoại, không dùng Wi-Fi / GPS (D-044, BR-09 v1.5).
7. **Công nghệ đã chốt hướng:** backend Java/Spring Boot **microservices** (D-022); frontend **Expo** một codebase cho web + iOS + Android (D-023, không dùng Ant Design); giao diện **Stitch → Figma → code** (D-024).
8. **API key, token không bao giờ ghi vào repo hay tài liệu** — chỉ để trong `.env` (đã có trong `.gitignore`) hoặc cấu hình MCP trên máy.
9. Tài liệu ưu tiên có hình minh họa tự vẽ (SVG trong thư mục `images/` cạnh tài liệu); không dùng ảnh lấy từ web/AI làm minh chứng.
10. **Sơ đồ BPMN do Claude sinh thành file BPMN 2.0 (`.bpmn` + `.svg`) từ đặc tả; PO không vẽ tay** (D-036, thay D-030). Sửa đặc tả trước rồi sinh lại; không dùng draw.io (D-025).
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, chấm công máy quầy / ảnh webcam, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.

**Việc tiếp theo:**
0. **Lịch (D-043):** hạn chốt 15/01/2027, Gate 1 24/12, CP2 31/12, Gate 2 (Mức 1) 12/01 — `docs/00-initiation/replan-deadline-2027-01-15.md` + Excel.
1. **PO trả lời PO-14 → PO-16** (DOC-16): Quản lý không xem lương; Kho không tự xác nhận phiếu nhận; Chủ duyệt dự phòng khi người gửi là Quản lý.
2. PO duyệt nháp DOC-11, 13, 14, 15, 16, 19, 25 và nghiệm thu 6 sơ đồ As-is; quyết các điểm *đề xuất* (25 story Mức 1; PIN Quản lý trên máy quầy; ẩn số dự kiến khi đếm két; DQ-1 → DQ-3).
3. 21/12: T019 state machine + sequence (DOC-26, 27), T027 SRS (DOC-17) — dùng UC, US, sitemap, ERD vừa làm.
4. 22/12: T028 RTM, T029 kiến trúc + ADR, T030 backlog (mỗi US một issue). 23 → 24/12: wireframe, design system, Stitch, prototype.
5. **T006 phỏng vấn trước 23/12** → điền INT-01, cập nhật PPH, sửa As-is / To-be nếu khác.

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 16/12/2026 | Ngày thật — Claude | Làm trước task 17 → 20/12: As-is 6 `.bpmn` (T009); DOC-13 (T012); DOC-16 + PO-14 → PO-16 (T098); DOC-14 8 UC (T013, T014); DOC-15 37 US / 122 AC (T015); DOC-11 BRD (T099); DOC-19 sitemap + user flow (T016, T017); DOC-25 ERD 49 bảng (T018); hình fig-33 → fig-40; Excel cập nhật, bỏ "phạt" ở PAY-01/03; PO chốt D-044 (chấm công máy quầy), sửa đồng bộ BR-09 v1.5, QT-05A, UC-19, sitemap, UF-01, ERD |
| 18/12/2026 | Day 05 — Claude | D-036: Claude sinh sơ đồ BPMN 2.0 thay PO vẽ tay (D-030 hết hiệu lực); 5 sơ đồ Day 04 + 7 sơ đồ Day 05 (QT-05A/B, QT-06, QT-07A/B, QT-08A/B, D-037 đề xuất); review 12 sơ đồ; đối chiếu nháp GPT Day 05 (bỏ "phạt", áp BR-10/16/17/19/20); PO-9 → PO-13; DOC-24 nháp Module Catalog + fig-31; PO chốt PO-9 → PO-13 → D-038 → D-042, DOC-12 v1.4, DOC-09 v1.3 |
| 17/12/2026 | Day 04 — Claude | Review nháp GPT Day 04 (10 điểm lệch: QT-03 trái D-031, draw.io trái D-025/D-030…); DOC-09 đặc tả QT-01 → QT-04 (QT-03 tách 03A/03B), hình fig-27 → fig-30, checklist 15 tiêu chí, câu hỏi PO-5 → PO-8 → PO chốt D-032 → D-035, DOC-12 v1.3 |
| 16/12/2026 | Day 03 — Claude | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, prompt tham khảo, checklist; hình fig-18 → fig-26; D-025 → D-031 (D-030 vẽ tay VP; D-031 đặt hàng + nhận theo đơn → 37 Must, BR-23 → BR-28, GAP-14, PPH-30/31); benchmark Mua hàng FM-41 → FM-45; review Day 03 + review QT-03. Commit: Day 1 v1.2, Day 2 v2.1, Day 3 v3.1 |
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
