# Review Day 02 — DOC-05, DOC-02, DOC-03

| Thuộc tính | Giá trị |
|---|---|
| Ngày | 15/12/2026 |
| Reviewer | Claude (vai Senior BA + Product Manager, theo prompt review Day 02) |
| Phạm vi | personas.md, validation-questions.md, competitors.md, feature-matrix.xlsx, gap-analysis.md |
| Kết luận | **0 Critical · 4 Major · 4 Minor** — Critical phát hiện trong bản nháp GPT đã sửa trước khi lưu (mục 1) |

## 1. Lỗi trong bản nháp GPT đã sửa khi đưa vào repo

| # | Mức | Vấn đề trong nháp | Đã xử lý |
|---|---|---|---|
| C-1 | Critical | Một số ô Feature Matrix đánh ✓ dựa trên trang bị cắt hoặc không có câu nào nói rõ (vd KiotViet FM-28, FM-33; Sapo FM-02, FM-23) | Đối chiếu lại 13 nguồn; chỉ giữ ✓ khi có trích dẫn; ghi bảng điều chỉnh ở competitors.md mục 6 |
| C-2 | Critical | Nháp đánh KiotViet FM-39 hoa hồng là "?" và FM-38 "△" trong khi trang chủ KiotViet nói rõ → làm Bloomie trông khác biệt hơn thực tế | Sửa thành ✓ (EV-12); thêm F-02 và Market Gap mục 4 |
| M-a | Major | Mã pain point PP-01 → PP-24 trùng mã PP-xx dùng cho biên bản phỏng vấn (DOC-06 mục 7) | Đổi thành **PPH-xx** (Pain Point Hypothesis) |
| M-b | Major | Mã rủi ro R-01 → R-10 trùng/khác nghĩa với R01 → R09 của Master Plan | Giữ R01 → R09 theo Master Plan, rủi ro mới đánh R10 → R15 |
| M-c | Major | Nháp ghi "chưa đối chiếu được 6 quyết định Day 01" | Đã đối chiếu: không phạt tiền (BR-18 → BR-22), D-012, D-013, tester (BR-21) có mặt trong persona, VP-02, ví dụ lương |
| m-a | Minor | Ảnh minh họa trong nháp lấy từ công cụ tìm kiếm/AI, không phải minh chứng | Không đưa vào repo; quy ước ảnh ở `evidence/README.md` |

## 2. Vấn đề còn lại

| ID | Tài liệu | Vị trí | Mức | Vấn đề | Ảnh hưởng | Đề xuất | TT |
|---|---|---|---|---|---|---|---|
| R2-01 | DOC-02 | Feature Matrix | Major | 15/40 tiêu chí chưa có nguồn nói rõ ở đối thủ nào; KiotViet 31/40 ô "?" | Kết luận khác biệt (F-05, F-06) chưa đủ căn cứ | Dùng thử KiotViet/Haravan 1–2 giờ, chụp ảnh vào `evidence/` | ✅ Chấp nhận giới hạn (D-021): không dùng thử; giữ "?" và nhãn giả thuyết |
| R2-02 | DOC-03 | Mục 4–6 | Major | VP-01 (liên kết theo ca) dựa trên "chưa tìm thấy nguồn" — không phải bằng chứng đối thủ thiếu | Định vị có thể sai | Giữ nhãn "giả thuyết"; kiểm chứng V-04, H-06 ở Day 03 | ⬜ Day 03 |
| R2-03 | DOC-05 | PS-01 | Major | DOC-01 ghi Owner dùng "app (xem báo cáo)" nhưng RPT-04 (dashboard trên app) là *Could* → Owner không có app trong MVP | Mâu thuẫn phạm vi nền tảng | PO chốt: Owner xem báo cáo trên web responsive ở MVP; app Owner để giai đoạn 2 | ✅ D-020: RPT-04 lên Must, Owner dùng web + app |
| R2-04 | DOC-03 | Mục 9 Legal | Major | Ảnh selfie + GPS là dữ liệu cá nhân; chưa có yêu cầu về đồng ý, thời gian lưu, người được xem | Rủi ro pháp lý R14 | Bổ sung NFR về dữ liệu cá nhân khi viết SRS (Tuần 3) | ⬜ Tuần 3 |
| R2-05 | DOC-05 | Mục 5 | Minor | PA-07, PA-08 chưa có câu hỏi trong DOC-06 | Thiếu kiểm chứng | Đã thêm V-01 → V-04 ở validation-questions.md; cập nhật DOC-06 v1.1 khi PO duyệt | ⬜ PO |
| R2-06 | DOC-02 | Evidence | Minor | Chưa có ảnh chụp minh chứng | Người review không tự kiểm được | Chụp khi xác minh R2-01 | ⬜ Tùy chọn — chụp trang công khai nếu có thời gian (D-021) |
| R2-07 | DOC-02 | EV-01 | Minor | Nhận định "eShop gần như không dùng chung dữ liệu với HR" là ý kiến người khảo sát | Có thể bị hiểu là sự thật về MISA | Đã ghi rõ là nhận định ở competitors.md 3.1 | ✅ |
| R2-08 | Excel kế hoạch | — | Minor | File `Bloomie - Kế hoạch dự án.xlsx` chưa cập nhật Day 01–02 | Lệch tiến độ | PO tự cập nhật | ⬜ PO |

## 3. Kiểm tra theo câu hỏi bắt buộc

| Câu hỏi | Kết quả |
|---|---|
| Ca làm và ca thu ngân có bị đồng nhất sai? | Không — ghi rõ ở DOC-05 mục 4 và VP-01 |
| FEFO có bị mô tả là lợi thế độc quyền? | Không — F-03, VP-03, D-018 |
| Có kết luận nào về đối thủ thiếu bằng chứng? | Đã loại; mọi ✓/△ có mã EV; không ô ✗ nào |
| Có tự thêm chức năng ngoài 34 Must? | Không — DOC-03 mục 11, D-019 |
| Có mâu thuẫn 6 quyết định Day 01? | Không phát hiện (xem M-c) |
| Có giả định nào trình bày như dữ liệu thật? | Không — mọi persona/pain point gắn nhãn Giả định, Validation Status |

## 4. Câu hỏi cần PO xác nhận

1. ~~Duyệt D-016 → D-019~~ → ✅ PO duyệt 15/12/2026.
2. ~~R2-03: Owner xem báo cáo bằng web hay app?~~ → ✅ Web + app (D-020).
3. ~~R2-01: có dùng thử KiotViet/Haravan không?~~ → ✅ Không (D-021).
