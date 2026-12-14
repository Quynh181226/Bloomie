# Validation Questions — Danh sách giả định cần kiểm chứng

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-05 / DOC-03 (tài liệu bổ trợ) |
| Phiên bản | v1.0 |
| Ngày cập nhật | 15/12/2026 |
| Trạng thái | Đang mở — cập nhật sau mỗi buổi phỏng vấn (DOC-07) |

**Mục đích:** gom mọi giả định của Day 01–02 vào một chỗ, mỗi giả định có cách kiểm chứng và câu hỏi tương ứng, để Day 03 phỏng vấn đúng trọng tâm.

Trạng thái: ⬜ Chưa kiểm chứng · ✅ Xác nhận · ❌ Bác bỏ · ⚠️ Xác nhận một phần.

## 1. Giả định nghiệp vụ (DOC-12 mục 6)

| ID | Giả định | Câu hỏi DOC-06 | TT |
|---|---|---|---|
| A-01 | Giá giống nhau mọi kênh; phí ship khách trả, không tính doanh thu | O-07 | ⬜ |
| A-02 | Toàn thời gian lương tháng theo ngày công; bán thời gian lương theo giờ | O-12 | ⬜ |
| A-03 | Không tính BHXH, TNCN ở bản đầu | O-13 | ⬜ |
| A-04 | 1 máy bán hàng, 1 kho mỗi cửa hàng | O-02 | ⬜ |
| A-05 | Mỗi đơn tại quầy có 1 người tư vấn | O-10, S-04 | ⬜ |
| A-06 | Không làm ca qua 22:00 | O-11 | ⬜ |
| A-07 | Shop có dùng tester, chưa theo dõi chi phí | O-06 | ⬜ |

## 2. Giả định persona (DOC-05 mục 5)

| ID | Giả định | Câu hỏi | TT |
|---|---|---|---|
| PA-01 | Chủ shop thường xem báo cáo từ xa | O-19 | ⬜ |
| PA-02 | Quản lý xếp ca qua Zalo | O-09 | ⬜ |
| PA-03 | Nhân viên đều có smartphone | S-09 | ⬜ |
| PA-04 | Nhân viên chấp nhận chấm công bằng app + selfie | S-03, S-09, **V-03** | ⬜ |
| PA-05 | Nhân viên muốn theo dõi hoa hồng | S-07 | ⬜ |
| PA-06 | Kho gặp khó với hạn sử dụng | O-06, O-08 | ⬜ |
| PA-07 | Cửa hàng có máy quét mã vạch | **V-01** | ⬜ |
| PA-08 | Mạng tại cửa hàng ổn định | **V-02** | ⬜ |
| PA-09 | Chủ shop sẵn sàng chuyển khỏi Excel/phần mềm cũ | O-17 | ⬜ |
| PA-10 | Thao tác POS < 60 giây | S-05 + usability test Tuần 4 | ⬜ |

## 3. Giả thuyết khoảng trống (DOC-03 mục 2)

| ID | Giả thuyết | Kiểm chứng bằng | TT |
|---|---|---|---|
| H-01 | Bán hàng và nhân sự đang được quản lý rời rạc (nhiều công cụ) | O-04, O-09, O-17 | ⬜ |
| H-02 | Tính lương + hoa hồng thủ công tốn 1–2 ngày/tháng | O-16 | ⬜ |
| H-03 | Đơn online gây bán vượt tồn | O-05 | ⬜ |
| H-04 | Mỹ phẩm hết hạn bị phát hiện muộn | O-06 | ⬜ |
| H-05 | Lệch két không truy được ca/người | O-15, S-06 | ⬜ |
| H-06 | Shop **đang dùng** KiotViet/Sapo/Haravan nhưng vẫn tính lương ngoài phần mềm | O-17, **V-04** | ⬜ |

## 4. Câu hỏi bổ sung (chưa có trong DOC-06)

| Mã | Câu hỏi | Loại | Dành cho | Kiểm chứng |
|---|---|---|---|---|
| V-01 | Ở quầy và kho hiện có máy quét mã vạch, máy in hóa đơn không? Loại gì? | Đóng | Chủ shop / quản lý | PA-07, NFR-09 |
| V-02 | Wifi/mạng ở cửa hàng có hay bị chập chờn không? Lần gần nhất mất mạng thì bán hàng thế nào? | Mở | Chủ shop, nhân viên | PA-08, NFR-02 |
| V-03 | Nếu phải chụp ảnh khi vào ca, bạn thấy thế nào? Vì sao? | Mở | Nhân viên | PA-04, NFR-04 (quyền riêng tư) |
| V-04 | Nếu shop đang dùng một phần mềm bán hàng, việc gì anh/chị vẫn phải làm ngoài phần mềm đó (Excel, sổ, Zalo)? | Mở | Chủ shop | H-06, DOC-03 Market Gap |

> V-01 → V-04 sẽ được đưa vào DOC-06 v1.1 khi PO duyệt.

## 5. Xác minh đối thủ còn thiếu (DOC-02)

15/40 tiêu chí chưa có trang nguồn nào nói rõ (FM-01, 04, 06, 17, 18, 20, 22, 23, 27, 28, 30, 32, 33, 36, 40). Cách xác minh: dùng thử tài khoản (nếu có) hoặc đọc tài liệu hướng dẫn chính thức, chụp ảnh lưu `docs/01-research/evidence/`. Chi tiết: [competitors.md](../01-research/competitors.md) mục 5.
