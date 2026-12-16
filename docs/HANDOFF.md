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

## Bàn giao mới nhất — Day 05 (18/12/2026)

**Trạng thái:** **DOC-09 BPMN To-be xong 8/8 quy trình — 12 sơ đồ BPMN 2.0** (`.bpmn` + `.svg`) trong `docs/02-discovery/bpmn/to-be/`. Từ 17/12 **PO không vẽ tay**: Claude sinh sơ đồ từ đặc tả, kiểm tra tự động bằng `bpmn-moddle`, review 15 tiêu chí (D-036, thay D-030). Review không còn lỗi Critical / Major (`review.md`). Day 05 thêm QT-05A/B, QT-06, QT-07A/B, QT-08A/B (D-037 chờ PO duyệt) và **DOC-24 nháp** (`docs/05-system/module-catalog.md`, fig-31). PO đã chốt **PO-9 → PO-13** theo đề xuất (D-038 → D-042, **DOC-12 v1.4**: BR-31 → BR-33, làm rõ BR-07, BR-13); sơ đồ đã sinh lại. Sơ đồ As-is (DOC-08) chưa có file `.bpmn`. Chưa phỏng vấn người thật.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.4**, BR-01 → BR-33; v1.3 thêm BR-29, BR-30, làm rõ BR-08; v1.4 thêm BR-31 → BR-33, làm rõ BR-07, BR-13).
- Thuật ngữ: `docs/02-discovery/glossary.md`.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-043 **Đã chốt** (D-030 thay bởi D-036), trừ D-037 đề xuất.
- BPMN As-is: `docs/02-discovery/bpmn/as-is/` (DOC-08), hình fig-19 → fig-24.
- **BPMN To-be: `docs/02-discovery/bpmn/to-be/` (DOC-09 v1.3)** — `process-specifications.md` là nguồn nghiệp vụ; 12 sơ đồ `QT-xx-*.bpmn` + `.svg`; `review.md`. Hình fig-27 → fig-30 chỉ còn để đọc tài liệu.
- Phân hệ: `docs/05-system/module-catalog.md` (DOC-24 Module Catalog v1.0, **15 phân hệ đã chốt — D-043**, luồng F01 → F16, fig-31).
- QT-03 đặt + nhận hàng: `docs/02-discovery/review-qt03-receiving.md` (D-031, E-01 → E-11).
- Persona: `docs/02-discovery/personas.md` v1.2 · Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` · Gap: `docs/01-research/gap-analysis.md` · Kiểm chứng: `docs/02-discovery/validation-questions.md` · Pain point As-is: `docs/02-discovery/interview-notes/pain-point-analysis.md` (DOC-07).

**Quy tắc quan trọng mọi AI phải biết:**
0. **Không sửa, xóa hay di chuyển bất cứ file nào trong `docs/_legacy-do-not-touch/`** — chỉ đọc (D-014).
0b. **AI không commit, không push.** PO tự commit và push cuối mỗi ngày; AI chỉ đề xuất tên commit theo mẫu `Day N - <Chủ đề> [Docs] vN.M` (vd `Day 2 - Persona & Competitor Research Docs v2.0`; sửa lại ngày cũ thì tăng số phụ, vd `Day 1 - Project Overview Docs v1.1`). Không thêm dòng `Co-Authored-By` của AI (D-015).
1. **Không có khoản "phạt" trong lương.** Đi muộn chỉ ảnh hưởng giờ công thực tế + thưởng chuyên cần (mặc định tắt); lệch két không tự động trừ lương, mọi khoản thiếu (không có ngưỡng) đều mở hồ sơ cho Quản lý kết luận; khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (≤ 30%). (BR-10, 12, 18–22; C-01, C-02)
2. Hoa hồng: tại quầy 100% cho người tư vấn; online 100% cho người chốt đơn, chỉ khi đơn Hoàn thành. (BR-11, BR-16)
3. Tester là tồn riêng, không bán, không tính vào tồn khả dụng. (BR-21; chức năng mới INV-07 Should)
4. Mọi số liệu về shop là **giả định**; chưa có phỏng vấn thật. Không bịa kết quả phỏng vấn.
5. **Nhận định về đối thủ phải có mã nguồn EV-xx.** Không đánh ✗ khi chỉ vì chưa tìm thấy. Không tuyên bố FEFO, công–lương, hoa hồng, ca thu ngân là tính năng độc quyền (D-017, D-018).
6. Ca làm (Shift) ≠ Ca thu ngân (Cashier Shift).
7. **Công nghệ đã chốt hướng:** backend Java/Spring Boot **microservices** (D-022); frontend **Expo** một codebase cho web + iOS + Android (D-023, không dùng Ant Design); giao diện **Stitch → Figma → code** (D-024).
8. **API key, token không bao giờ ghi vào repo hay tài liệu** — chỉ để trong `.env` (đã có trong `.gitignore`) hoặc cấu hình MCP trên máy.
9. Tài liệu ưu tiên có hình minh họa tự vẽ (SVG trong thư mục `images/` cạnh tài liệu); không dùng ảnh lấy từ web/AI làm minh chứng.
10. **Sơ đồ BPMN do Claude sinh thành file BPMN 2.0 (`.bpmn` + `.svg`) từ đặc tả; PO không vẽ tay** (D-036, thay D-030). Sửa đặc tả trước rồi sinh lại; không dùng draw.io (D-025).
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, GPS/selfie, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.

**Việc tiếp theo:**
0. **Lịch mới (D-043, 16/12):** hạn chốt **15/01/2027**, làm theo ngày thật, nhiều task mỗi ngày — `docs/00-initiation/replan-deadline-2027-01-15.md` + Excel (đã dời hạn mọi task). Gate 1 24/12, CP2 31/12, Gate 2 (Mức 1) 12/01. Database: PostgreSQL. Ngày 17/12: As-is `.bpmn`, Use Case Diagram, Permission Matrix (T009, T012, T098).
1. ~~PO trả lời PO-9 → PO-13~~ → xong 18/12 (D-038 → D-042). Còn: PO duyệt D-037 (QT-05, 07, 08 mỗi quy trình 2 sơ đồ).
2. ~~PO chốt cách chia 15 phân hệ~~ → xong 18/12 (D-043).
3. Sinh file `.bpmn` cho 6 sơ đồ As-is (DOC-08) theo D-036.
4. Day 06 (19/12): Use Case DOC-13 từ 8 quy trình; quyền theo vai trò DOC-16; use case mẫu DOC-14 (Bán tại quầy, Đóng ca thu ngân).
5. Phỏng vấn → điền INT-01, cập nhật PPH, sửa As-is / To-be nếu khác.

**Kết quả review sơ đồ To-be:** `docs/02-discovery/bpmn/to-be/review.md`.

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 18/12/2026 | Day 05 — Claude | D-036: Claude sinh sơ đồ BPMN 2.0 thay PO vẽ tay (D-030 hết hiệu lực); 5 sơ đồ Day 04 + 7 sơ đồ Day 05 (QT-05A/B, QT-06, QT-07A/B, QT-08A/B, D-037 đề xuất); review 12 sơ đồ; đối chiếu nháp GPT Day 05 (bỏ "phạt", áp BR-10/16/17/19/20); PO-9 → PO-13; DOC-24 nháp Module Catalog + fig-31; PO chốt PO-9 → PO-13 → D-038 → D-042, DOC-12 v1.4, DOC-09 v1.3 |
| 17/12/2026 | Day 04 — Claude | Review nháp GPT Day 04 (10 điểm lệch: QT-03 trái D-031, draw.io trái D-025/D-030…); DOC-09 đặc tả QT-01 → QT-04 (QT-03 tách 03A/03B), hình fig-27 → fig-30, checklist 15 tiêu chí, câu hỏi PO-5 → PO-8 → PO chốt D-032 → D-035, DOC-12 v1.3 |
| 16/12/2026 | Day 03 — Claude | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, prompt tham khảo, checklist; hình fig-18 → fig-26; D-025 → D-031 (D-030 vẽ tay VP; D-031 đặt hàng + nhận theo đơn → 37 Must, BR-23 → BR-28, GAP-14, PPH-30/31); benchmark Mua hàng FM-41 → FM-45; review Day 03 + review QT-03. Commit: Day 1 v1.2, Day 2 v2.1, Day 3 v3.1 |
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
