# Review Day 03 — Bản nháp GPT → Bộ tài liệu DOC-07 / DOC-08

> **Phiên bản:** 1.0 · **Ngày:** 16/12/2026 · **Người review:** Claude (Senior BA / BPMN) · **Duyệt:** PO đã duyệt toàn bộ mục 4 ngày 16/12/2026
> **Phạm vi:** bản phân tích Day 03 của GPT (Requirement Elicitation & AS-IS BPMN) so với tài liệu Day 01–02 đã chốt.

![Chuỗi bằng chứng → yêu cầu](images/fig-18-evidence-to-requirement.svg)

*Hình 18 — Chuỗi truy vết dùng làm chuẩn khi review: câu hỏi → pain point → bước As-is → GAP → chức năng → BR → QT To-be.*

## 1. Kết luận nhanh

| Hạng mục | Kết quả |
|---|---|
| Hướng tiếp cận của GPT (3 quy trình As-is, pain point, truy vết) | ✅ Đúng hướng, giữ lại |
| Hệ thống mã | ❌ Tạo mã song song (AP/BN/Q) → thay bằng PPH / GAP / O-S-V (D-026) |
| Cấu trúc sơ đồ | ⚠️ 3 sơ đồ quá tải → tách 6 sơ đồ (D-027) |
| Tính đúng BPMN 2.0 | ⚠️ 7 lỗi ký hiệu → đã sửa trong đặc tả + prompt |
| Ranh giới As-is / To-be | ❌ Lẫn quy tắc To-be vào As-is → đã loại |
| Kết quả phỏng vấn | ✅ GPT không bịa; tài liệu giữ trạng thái *chưa phỏng vấn* |

## 2. Lỗi đã sửa

| # | Lỗi trong bản nháp GPT | Mức | Đã sửa thành | Nơi sửa |
|---|---|---|---|---|
| R-01 | Pain point mã **AP-xx**, trùng nghĩa PPH-xx (DOC-05) | Cao | Dùng PPH-01 → PPH-24 có sẵn, thêm PPH-25 → PPH-29; bảng đối chiếu AP→PPH ở Phụ lục A | DOC-07 |
| R-02 | Nhu cầu mã **BN-xx**, trùng GAP-xx (DOC-03) | Cao | Ánh xạ BN→GAP; BN-03 không có GAP → câu hỏi PO-2 (GAP-13?) | DOC-07 mục 8 |
| R-03 | Câu hỏi phỏng vấn **Q01–Q30** song song O-/S-xx | Trung bình | Ánh xạ Q→O/S/V; câu mới thành V-05 → V-15 | DOC-07, validation-questions v1.1 |
| R-04 | Thư mục `bpmn-asis/`, `interviews/` khác Register | Trung bình | Theo Register: `02-discovery/bpmn/as-is/`, `02-discovery/interview-notes/` (D-028) | master-plan v1.2 |
| R-05 | Mã chức năng dạng "Phân hệ công việc / báo cáo", MoSCoW tự gán | Cao | Đối chiếu DOC-01 mục 6: SHF-04, ATT-04, CSH-02, SYS-05, INV-04/05, POS-05 là Should; TSK-01/02, RPT-01/02 Must; RPT-04 Must (D-020) | Ma trận truy vết DOC-07 |
| R-06 | Gateway G08 vẽ thành task ("Kiểm tra…") | Trung bình | Tách task kiểm tra + exclusive gateway có nhãn câu hỏi, đủ nhánh | DOC-08 đặc tả |
| R-07 | Task 2 vai trò (O03, O12: "NV/chủ…") trong 1 lane | Trung bình | Tách theo lane thực hiện; nếu chưa rõ ai làm → ghi giả định + câu V-xx | DOC-08 01B |
| R-08 | ASIS-02 "lặp đến cuối kỳ" gộp xếp ca + chấm công nhiều ngày | Cao | Tách 02A (xếp ca tuần), 02B (chấm công 1 ca), 02C (đổi ca) — mỗi sơ đồ 1 instance | DOC-08 |
| R-09 | Ngưỡng / quy tắc To-be trong As-is (giữ tồn, FEFO, PIN, chênh lệch 10%, GPS/selfie, khóa bảng lương) | Cao | Loại khỏi As-is; chuyển sang bảng "Liên kết As-is → To-be" (BR DOC-12 v1.1) | DOC-08 đặc tả |
| R-10 | Mermaid có CSS/`classDef` gây nhiễu, không phải BPMN 2.0 | Thấp | Bỏ Mermaid; hình tham chiếu SVG fig-19 → fig-24 + prompt Visual Paradigm (D-025) | DOC-08 |
| R-11 | Gateway thiếu nhánh (không có nhánh "Không"/"Hết hàng"/"Khách hủy") | Trung bình | Bổ sung đủ nhánh + bảng ngoại lệ mỗi quy trình | DOC-08 đặc tả |
| R-12 | Prompt VP AI dạng mô tả chung, không khóa nhãn/lane | Trung bình | Prompt tiếng Anh + nhãn tiếng Việt chính xác, khối STRICT RULES, DO NOT list, prompt review R-01 / sửa R-02 | visual-paradigm-prompts.md |

## 3. Giữ nguyên, không tự đổi

- **Business Rules** BR-01 → BR-22 (DOC-12 v1.1) — chỉ trích dẫn, không sửa.
- **Phạm vi MVP** 35 Must (D-020) — không thêm/bớt chức năng.
- **Không phạt / trừ lương tự động** (BLLĐ 2019) — As-is chỉ ghi nhận hiện trạng chủ tự trừ là pain point, không chuẩn hóa.
- **Kết quả phỏng vấn** — chưa có; mọi số liệu là giả định, đánh dấu cần kiểm chứng.

## 4. Vấn đề PO cần quyết định

| Mã | Câu hỏi | Đề xuất của Claude (✅ PO duyệt 16/12) | Ảnh hưởng nếu chưa chốt |
|---|---|---|---|
| D-026 | Chuẩn hóa mã (PPH/PP, GAP, O-S-V, ASIS-xx); bỏ AP/BN/Q | Duyệt | Day 04+ dễ phát sinh mã trùng |
| D-027 | Tách As-is thành 6 sơ đồ (01A, 01B, 02A, 02B, 02C, 03) | Duyệt | Sơ đồ VP AI quá tải, khó đúng |
| D-028 | Lưu trữ `bpmn/as-is/` + tên file ảnh/nguồn VP | Duyệt | Codex không biết đặt file |
| D-029 | Không vẽ As-is cho QT-06 (chưa có quy trình hiện trạng rõ) | Duyệt, xem lại sau phỏng vấn | Thiếu As-is đối chiếu QT-06 |
| PO-1 | Dùng mã nào cho pain point và nhu cầu (gắn D-026) | Giữ PPH/PP/GAP; thêm PPH-25 → PPH-29, V-05 → V-15 | Câu hỏi V-xx thiếu căn cứ |
| PO-2 | Thêm GAP-13 "Nhầm biến thể size/màu" (BN-03 hiện không có GAP)? | Thêm GAP-13 → đã thêm vào DOC-03 v1.1 | Truy vết có 1 nhu cầu mồ côi |
| PO-3 | Lịch phỏng vấn dời 18–19/12 | Chấp nhận; Day 04 làm To-be theo giả định | Pain point chưa có bằng chứng |
| PO-4 | QT-06 đối chiếu tiền cuối ngày không có As-is riêng (gắn D-029) | Giữ PPH-04 trong ASIS-01A, vẽ To-be QT-06 ở Day 05 | Thiếu As-is đối chiếu QT-06 |
| — | Ai chạy Visual Paradigm AI và nghiệm thu sơ đồ | PO chạy, Claude/GPT review theo checklist DOC-08 mục 5 | Sơ đồ chưa sinh |

## 5. Chưa kiểm chứng

- Giới hạn thực tế của Visual Paradigm AI (số phần tử, pool thu gọn, data object, xuất `.vpp`/PNG) — prompt viết theo BPMN 2.0 chuẩn, cần chạy thử.
- Toàn bộ pain point và số liệu mô phỏng lương (chênh 150.000đ) là giả định minh họa.
- Kế hoạch Excel (nếu có) chưa cập nhật theo việc dời phỏng vấn.

## 6. Tài liệu liên quan

- [DOC-07 — Pain point analysis](interview-notes/pain-point-analysis.md)
- [DOC-08 — BPMN As-is](bpmn/as-is/README.md) · [Đặc tả](bpmn/as-is/process-specifications.md) · [Prompt VP](bpmn/as-is/visual-paradigm-prompts.md)
- [Câu hỏi kiểm chứng v1.1](validation-questions.md) · [Decision Log](../DECISION_LOG.md)
