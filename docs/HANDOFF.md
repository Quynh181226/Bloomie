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
| PO (bạn) | Chốt phạm vi, business rule; duyệt mọi đầu ra | — |

---

## Bàn giao mới nhất — cuối Day 02 (15/12/2026)

**Trạng thái:** Day 02 xong bản nháp DOC-05, DOC-02, DOC-03 (D-016 → D-019 đã duyệt). Chưa phỏng vấn người thật; 15/40 tiêu chí đối thủ chưa có nguồn.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.1** — thay thế mục 7 của DOC-01). Từ BR-16 tới BR-22 là mới.
- Thuật ngữ: `docs/02-discovery/glossary.md` — dùng đúng tên tiếng Anh ở đây cho code/DB/API.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-024 **Đã chốt** (D-016 → D-024 PO duyệt 15/12/2026). D-020: RPT-04 app cho chủ lên Must → MVP 35 Must.
- Persona: `docs/02-discovery/personas.md` (PS-01 → PS-04, PPH-01 → PPH-24, PA-01 → PA-10).
- Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` (FM-01 → FM-40, nguồn EV-01 → EV-13).
- Gap & giá trị: `docs/01-research/gap-analysis.md` (GAP-01 → GAP-12, VP-01 → VP-03, TC-01 → TC-10, R10 → R15).
- Giả định cần kiểm chứng: `docs/02-discovery/validation-questions.md`.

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

**Việc tiếp theo (Day 03 — 16/12):** phỏng vấn (nếu hẹn được) hoặc làm BPMN As-is trước; dùng `validation-questions.md` làm kịch bản ưu tiên; ghi biên bản vào `docs/02-discovery/interview-notes/`. Không dùng thử đối thủ (D-021): điểm khác biệt kiểm chứng qua câu V-04, H-06 khi phỏng vấn.

**Prompt gợi ý cho GPT (Day 03 — BPMN As-is):**
```
Đóng vai Senior BA cho Bloomie (PROJECT_CONTEXT + DOC-05 personas + DOC-03 gap-analysis đính kèm).
Mô tả 3 quy trình AS-IS dạng bảng swimlane (vai trò, bước, công cụ đang dùng, điểm đau PPH-xx):
(1) bán tại quầy + đơn Facebook, (2) xếp ca + chấm công bằng sổ, (3) tính lương cuối tháng bằng Excel.
Ghi rõ đây là GIẢ ĐỊNH nếu chưa có biên bản phỏng vấn. Không đặt business rule mới.
```

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
