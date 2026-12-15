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
| Visual Paradigm AI | Sinh sơ đồ BPMN / UML từ prompt đã duyệt (D-025) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Chốt phạm vi, business rule; duyệt mọi đầu ra; chạy Visual Paradigm AI và nghiệm thu sơ đồ | — |

---

## Bàn giao mới nhất — Day 03 (16/12/2026)

**Trạng thái:** Day 03 xong bản nháp DOC-07 (pain point As-is, chưa phỏng vấn) và DOC-08 (đặc tả 6 sơ đồ + 6 prompt Visual Paradigm AI + 5 hình tham chiếu). **Sơ đồ Visual Paradigm chưa vẽ — PO vẽ tay theo hình tham chiếu (D-030).** D-025 → D-030 và PO-1 → PO-4 đã chốt (16/12/2026); thêm GAP-13 (DOC-03 v1.1), PPH-25 → 29 (DOC-05 v1.1). Chưa phỏng vấn người thật (dời 18–19/12).

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.1** — thay thế mục 7 của DOC-01). Từ BR-16 tới BR-22 là mới.
- Thuật ngữ: `docs/02-discovery/glossary.md` — dùng đúng tên tiếng Anh ở đây cho code/DB/API.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-030 **Đã chốt** (D-025 → D-030 PO duyệt 16/12/2026; D-030: PO vẽ tay sơ đồ trong VP theo hình tham chiếu, không dùng VP AI). D-020: RPT-04 app cho chủ lên Must → MVP 35 Must.
- Persona: `docs/02-discovery/personas.md` v1.1 (PS-01 → PS-04, PPH-01 → PPH-29, PA-01 → PA-10).
- Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` (FM-01 → FM-40, nguồn EV-01 → EV-13).
- Gap & giá trị: `docs/01-research/gap-analysis.md` (GAP-01 → GAP-13 — v1.1, VP-01 → VP-03, TC-01 → TC-10, R10 → R15).
- Giả định cần kiểm chứng: `docs/02-discovery/validation-questions.md` (**v1.1** — thêm V-05 → V-15, PPH-25 → PPH-29).
- Pain point As-is: `docs/02-discovery/interview-notes/pain-point-analysis.md` (DOC-07). Mẫu biên bản: `INT-01_chu-shop_TEMPLATE.md`.
- BPMN As-is: `docs/02-discovery/bpmn/as-is/` (DOC-08) — `process-specifications.md` là nguồn nghiệp vụ; `visual-paradigm-prompts.md` là prompt; hình tham chiếu `docs/02-discovery/images/fig-18 → fig-24`.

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
10. **Mô hình hóa bằng Visual Paradigm + Visual Paradigm AI, không dùng draw.io** (D-025). Sơ đồ AI sinh phải khớp đặc tả; không tự thêm bước, chính sách.
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, GPS/selfie, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.

**Việc tiếp theo:**
1. ~~PO duyệt D-026 → D-029 và 4 câu hỏi DOC-07 mục 10~~ → xong 16/12/2026.
1b. ~~PO quyết D-031~~ → duyệt mô hình B 16/12/2026, đã cập nhật tài liệu Day 01–03 (`docs/02-discovery/review-qt03-receiving.md` mục 6.3). Benchmark nhóm Mua hàng đã thêm (DOC-02 v1.1, FM-41 → FM-45, EV-14 → EV-22). To-be QT-03 vẽ theo fig-26 + ngoại lệ E-01 → E-11.
2. PO vẽ tay 6 sơ đồ trong Visual Paradigm Online (Business Process Diagram) theo hình `docs/02-discovery/images/fig-19 → fig-23` + bảng bước trong `process-specifications.md` (D-030); lưu ảnh + nguồn theo DOC-08 README mục 4.3.
3. Review sơ đồ (GPT hoặc Claude) theo checklist DOC-08 README mục 5.
4. Day 04 (17/12): BPMN To-be QT-01 → QT-04 bằng Visual Paradigm AI, dùng bảng "Liên kết As-is → To-be" cuối `process-specifications.md` và DOC-12 v1.1.
5. Phỏng vấn 18–19/12 → điền INT-01, cập nhật PPH, sửa As-is nếu khác.

**Prompt gợi ý — review sơ đồ Visual Paradigm (GPT/Claude, đính kèm ảnh 6 sơ đồ + process-specifications.md):**
```
Review 6 sơ đồ BPMN As-is của Bloomie (ASIS-01A, 01B, 02A, 02B, 02C, 03) so với process-specifications.md.
Kiểm tra theo 14 tiêu chí trong DOC-08 README mục 5: đủ bước, đúng lane, gateway có nhãn và đủ nhánh,
message flow với pool thu gọn, data object, annotation PPH đỏ, không có tự động hóa To-be.
Liệt kê lỗi theo mã bước và viết prompt R-02 để Visual Paradigm AI sửa. Không mở rộng phạm vi.
```

**Prompt gợi ý — Codex (sau khi có file sơ đồ):**
```
Đọc docs/02-discovery/bpmn/as-is/README.md. Đổi tên ảnh/nguồn Visual Paradigm theo mục 4.3, đặt vào docs/02-discovery/bpmn/as-is/,
cập nhật cột "Sơ đồ VP" ở mục 2 và checklist mục 5 theo kết quả PO đã nghiệm thu. Kiểm tra link tương đối trong DOC-07, DOC-08.
Không sửa docs/_legacy-do-not-touch/, không đổi nội dung nghiệp vụ, không commit/push. Báo danh sách file thay đổi.
```

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 16/12/2026 | Day 03 — Claude | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, 6 prompt Visual Paradigm AI, checklist; 7 hình fig-18 → fig-24; D-025 → D-029; review Day 03 |
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
