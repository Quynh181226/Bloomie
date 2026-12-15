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
| Visual Paradigm | Công cụ vẽ và kiểm tra BPMN / UML; PO vẽ tay theo đặc tả và hình tham chiếu (D-025, D-030) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Chốt phạm vi, business rule; duyệt mọi đầu ra; vẽ tay sơ đồ trong Visual Paradigm và nghiệm thu (D-030); tự commit, push | — |

---

## Bàn giao mới nhất — Day 03 (16/12/2026)

**Trạng thái:** Day 03 xong bản nháp DOC-07 (pain point As-is, chưa phỏng vấn) và DOC-08 (đặc tả 6 sơ đồ + 6 prompt tham khảo + hình tham chiếu). **Sơ đồ Visual Paradigm chưa vẽ — PO vẽ tay theo hình tham chiếu (D-030).** D-025 → D-031 đã chốt (16/12/2026); phạm vi hiện là 37 Must, thêm nghiệp vụ đặt hàng và nhận hàng theo đơn. Chưa phỏng vấn người thật (dời 18–19/12).

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.2** — thay thế mục 7 của DOC-01). BR-23 → BR-28 bổ sung theo D-031.
- Thuật ngữ: `docs/02-discovery/glossary.md` — dùng đúng tên tiếng Anh ở đây cho code/DB/API.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-031 **Đã chốt**. D-030: PO vẽ tay sơ đồ trong VP theo hình tham chiếu, không dùng VP AI. D-031: thêm PUR-01, PUR-02 (Must), INV-08 (Should) → MVP 37 Must.
- Persona: `docs/02-discovery/personas.md` v1.2 (PS-01 → PS-04, PPH-01 → PPH-31, PA-01 → PA-10).
- Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` (FM-01 → FM-45, nguồn EV-01 → EV-22).
- Gap & giá trị: `docs/01-research/gap-analysis.md` (GAP-01 → GAP-14, VP-01 → VP-03, TC-01 → TC-10, R10 → R15).
- Giả định cần kiểm chứng: `docs/02-discovery/validation-questions.md` (thêm V-05 → V-20, PPH-25 → PPH-31).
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
10. **Mô hình hóa bằng Visual Paradigm, không dùng draw.io** (D-025). Theo D-030, PO vẽ tay BPMN As-is dựa trên đặc tả và hình tham chiếu; prompt AI chỉ giữ làm tài liệu tham khảo.
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, GPS/selfie, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.

**Việc tiếp theo:**
1. ~~PO duyệt D-026 → D-029 và 4 câu hỏi DOC-07 mục 10~~ → xong 16/12/2026.
1b. ~~PO quyết D-031~~ → duyệt mô hình B 16/12/2026, đã cập nhật tài liệu Day 01–03 (`docs/02-discovery/review-qt03-receiving.md` mục 6.3). Benchmark nhóm Mua hàng đã thêm (DOC-02 v1.1, FM-41 → FM-45, EV-14 → EV-22). To-be QT-03 vẽ theo fig-26 + ngoại lệ E-01 → E-11.
2. PO vẽ tay 6 sơ đồ trong Visual Paradigm Online (Business Process Diagram) theo hình `docs/02-discovery/images/fig-19 → fig-23` + bảng bước trong `process-specifications.md` (D-030); lưu ảnh + nguồn theo DOC-08 README mục 4.3.
3. Review sơ đồ (GPT hoặc Claude) theo checklist DOC-08 README mục 5.
4. Day 04 (17/12): BPMN To-be QT-01 → QT-04 — PO vẽ tay trong Visual Paradigm (D-030), Claude làm đặc tả + hình tham chiếu; dùng bảng "Liên kết As-is → To-be" cuối `process-specifications.md`, DOC-12 v1.2. QT-03 = đặt hàng + nhận hàng theo đơn (D-031): fig-26 + ngoại lệ E-01 → E-11.
5. Phỏng vấn 18–19/12 → điền INT-01, cập nhật PPH, sửa As-is nếu khác.

**Prompt gợi ý — review sơ đồ Visual Paradigm (GPT/Claude, đính kèm ảnh 6 sơ đồ + process-specifications.md):**
```
Review 6 sơ đồ BPMN As-is của Bloomie (ASIS-01A, 01B, 02A, 02B, 02C, 03) so với process-specifications.md.
Kiểm tra theo 14 tiêu chí trong DOC-08 README mục 5: đủ bước, đúng lane, gateway có nhãn và đủ nhánh,
message flow với pool thu gọn, data object, annotation PPH đỏ, không có tự động hóa To-be.
Liệt kê lỗi theo mã bước và cách sửa cụ thể để PO sửa tay trong Visual Paradigm. Không mở rộng phạm vi.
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
| 16/12/2026 | Day 03 — Claude | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, prompt tham khảo, checklist; hình fig-18 → fig-26; D-025 → D-031 (D-030 vẽ tay VP; D-031 đặt hàng + nhận theo đơn → 37 Must, BR-23 → BR-28, GAP-14, PPH-30/31); benchmark Mua hàng FM-41 → FM-45; review Day 03 + review QT-03. Commit: Day 1 v1.2, Day 2 v2.1, Day 3 v3.1 |
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
