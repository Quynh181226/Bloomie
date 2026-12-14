# Review Day 01 — DOC-04, DOC-06, DOC-10, DOC-12

| Thuộc tính | Giá trị |
|---|---|
| Ngày | 14/12/2026 |
| Reviewer | Claude (vai Senior BA + QA Lead, theo prompt Master Plan 12.3) |
| Phạm vi | Business Rules v1.1, Glossary v1.0, Stakeholder Register v1.0, Interview Plan v1.0 |
| Kết luận | **0 Critical · 3 Major · 4 Minor** — các lỗi đã sửa ngay được đánh dấu ✅; còn lại chờ PO quyết |

## Major

| # | Vị trí | Vấn đề | Đề xuất | TT |
|---|---|---|---|---|
| M-1 | DOC-01 (docx) mục 5 QT-08, mục 6 PAY-01 | DOC-01 vẫn ghi "− phạt đi muộn" và "mức phạt muộn", mâu thuẫn với DOC-12 v1.1 (không phạt tiền). | Coi DOC-12 v1.1 là nguồn đúng; khi viết BRD (Tuần 2) và BPMN To-be QT-08 dùng công thức BR-12 mới. Ghi chú ở đầu DOC-01 bản Claude Doc: "BR đã thay bằng DOC-12 v1.1". | ⬜ PO cập nhật Claude Doc |
| M-2 | DOC-12 BR-20 | Mọi khoản **thiếu** tiền đều tạo hồ sơ "Chờ xử lý" → quản lý phải xử lý cả khoản lệch 2.000đ, gây quá tải. | Thêm ngưỡng "lệch nhỏ tự đóng" (ví dụ ≤ 20.000đ: chỉ cần ghi lý do, không mở hồ sơ). PO quyết mức. | ✅ PO quyết **không có ngưỡng** — mọi khoản thiếu đều mở hồ sơ (D-012) |
| M-3 | DOC-12 BR-21, Master Plan mục 7 / DOC-01 mục 6 | Chức năng mới INV-07 (tester) chưa có trong danh sách chức năng và Excel → RTM sẽ thiếu. | Thêm INV-07 (Should, Giai đoạn 1, W) vào danh sách chức năng khi viết BRD; cập nhật Excel sheet tính năng. | ⬜ Tuần 2 |

## Minor

| # | Vị trí | Vấn đề | Đề xuất | TT |
|---|---|---|---|---|
| m-1 | DOC-12 BR-22 | Mức 30% tính trên "lương thực trả sau BHXH, thuế TNCN", nhưng bản đầu không tính BHXH/TNCN (A-03). | Ghi rõ: bản đầu tính 30% trên lương thực nhận trước khấu trừ bồi thường; khi có PAY-05 thì trừ BHXH/TNCN trước. | ⬜ Khi viết UC PAY |
| m-2 | DOC-12 BR-11 | Trả hàng ở kỳ sau khi bảng lương kỳ gốc đã khóa — đã xử lý (giảm ở kỳ phát sinh), nhưng chưa có ví dụ số. | Thêm 1 ví dụ tính tay vào UC tính lương (Tuần 2), dùng cho unit test (rủi ro R03). | ⬜ Tuần 2 |
| m-3 | DOC-12 mục 7 OQ-03 | Từ ngữ "đổi hoa hồng" dễ hiểu nhầm. | Sửa thành "chia hoa hồng". | ✅ Đã sửa |
| m-4 | DOC-04 | Persona (DOC-05) chưa có nên cột "persona" chỉ là tên giả định. | Liên kết lại khi xong DOC-05 (Day 02). | ⬜ Day 02 |

## Kiểm tra nhất quán đã đạt

- Định nghĩa Glossary khớp DOC-12: Giờ công (C-06 ↔ BR-10), Hoa hồng (L-02 ↔ BR-11, BR-16), Lệch két (T-03 ↔ BR-15, BR-20), Tester (G-08 ↔ BR-21), Khấu trừ (L-05 ↔ BR-22).
- Mọi giả định A-01 → A-07 và OQ-01 → OQ-03 trong DOC-12 đều có câu hỏi kiểm chứng tương ứng trong DOC-06.
- Câu hỏi xác nhận trong DOC-04 mục 6 trỏ đúng mã câu trong DOC-06 (S-07, O-14, O-03).
- DOC-06 không còn câu hỏi dẫn dắt; có ghi rõ trạng thái "chưa phỏng vấn".

## Câu hỏi cần PO xác nhận

1. ~~Duyệt 6 quyết định D-006 → D-011~~ → ✅ PO đã duyệt 14/12/2026.
2. ~~Ngưỡng "lệch nhỏ tự đóng" cho BR-20 (M-2)~~ → ✅ Không có ngưỡng (D-012).
3. ~~Mức thưởng chuyên cần mặc định (BR-19)~~ → ✅ Tắt, 0đ (D-013).
