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

## Bàn giao mới nhất — cuối Day 01 (14/12/2026)

**Trạng thái:** Day 01 xong phần tài liệu; BR v1.1 đã chốt; còn việc của PO: hẹn phỏng vấn.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.1** — thay thế mục 7 của DOC-01). Từ BR-16 tới BR-22 là mới.
- Thuật ngữ: `docs/02-discovery/glossary.md` — dùng đúng tên tiếng Anh ở đây cho code/DB/API.
- Quyết định: `docs/DECISION_LOG.md` — D-006 → D-013 **Đã chốt** (PO duyệt 14/12/2026).

**Quy tắc quan trọng mọi AI phải biết:**
0. **Không sửa, xóa hay di chuyển bất cứ file nào trong `docs/_legacy-do-not-touch/`** — chỉ đọc (D-014).
0b. **AI không commit, không push.** PO tự commit và push cuối mỗi ngày; AI chỉ đề xuất tên commit. Không thêm dòng `Co-Authored-By` của AI (D-015).
1. **Không có khoản "phạt" trong lương.** Đi muộn chỉ ảnh hưởng giờ công thực tế + thưởng chuyên cần (mặc định tắt); lệch két không tự động trừ lương, mọi khoản thiếu (không có ngưỡng) đều mở hồ sơ cho Quản lý kết luận; khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (≤ 30%). (BR-10, 12, 18–22; C-01, C-02)
2. Hoa hồng: tại quầy 100% cho người tư vấn; online 100% cho người chốt đơn, chỉ khi đơn Hoàn thành. (BR-11, BR-16)
3. Tester là tồn riêng, không bán, không tính vào tồn khả dụng. (BR-21; chức năng mới INV-07 Should)
4. Mọi số liệu về shop là **giả định**; chưa có phỏng vấn thật. Không bịa kết quả phỏng vấn.

**Việc tiếp theo (Day 02):** DOC-05 Persona → DOC-02 Feature Matrix → DOC-03 Gap Analysis.

**Prompt gợi ý cho GPT (Day 02 — Persona):**
```
Đóng vai Senior BA cho Bloomie (PROJECT_CONTEXT đính kèm). Soạn DOC-05: 4 persona cho
Chủ cửa hàng, Quản lý, Thu ngân/Bán hàng, Nhân viên kho. Mỗi persona: thông tin cơ bản,
mục tiêu, nỗi đau, thói quen thiết bị, một ngày làm việc, câu nói đặc trưng, chức năng
Bloomie liên quan, liên kết stakeholder SH-01→SH-04 (DOC-04 đính kèm).
Ghi rõ toàn bộ là GIẢ ĐỊNH, chưa qua phỏng vấn. Dùng thuật ngữ theo Glossary DOC-10.
Không đặt business rule mới; điểm cần xác nhận ghi thành "Câu hỏi cho PO".
```

**Prompt gợi ý cho Claude (review):** dùng Master Plan mục 12.3, đính kèm DOC-12 v1.1 để kiểm tra persona không mâu thuẫn quy tắc.

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
