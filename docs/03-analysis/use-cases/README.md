# DOC-14 — Use Case Specifications (Đặc tả use case)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-14 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 8 use case lõi; 22 use case còn lại của DOC-13 mô tả đủ bằng user story DOC-15 |
| Nguồn | DOC-13 Use Case Diagram, DOC-09 v1.3 (bảng bước + kịch bản kiểm thử), DOC-12 v1.4, DOC-16 |
| Người soạn | PO |

## 1. Vì sao chỉ đặc tả 8 use case

Master Plan yêu cầu đặc tả các luồng lõi (T013, T014). 8 use case này là xương sống của **Mức 1** (D-043) và có nhiều nhánh, nhiều quy tắc nhất. Use case đơn giản (khai báo ca mẫu, nhóm hàng…) dùng user story + tiêu chí nghiệm thu trong DOC-15 là đủ.

![8 use case lõi](../images/fig-35-core-use-cases.svg)

*Hình 35 — Một ngày làm việc của Vy đi qua 8 use case lõi. Ca làm là trục nối (D-001): lịch → chấm công → mở két → bán → đóng két; cuối tháng → chốt công → lương.*

## 2. Danh sách

| UC | Tên | Actor chính | Quy trình | File | Task |
|---|---|---|---|---|---|
| UC-09 | Bán hàng tại quầy | Nhân viên | QT-01 | [UC-09-ban-tai-quay.md](UC-09-ban-tai-quay.md) | T013 |
| UC-12 | Xử lý đơn website | Nhân viên kho tổng | QT-02 | [UC-12-don-online.md](UC-12-don-online.md) | T013 |
| UC-07 | Nhận hàng theo đơn, nhập kho theo lô | Nhân viên | QT-03B | [UC-07-nhan-hang.md](UC-07-nhan-hang.md) | T013 |
| UC-17 | Xếp và công bố lịch tuần | Quản lý | QT-04 | [UC-17-xep-lich-tuan.md](UC-17-xep-lich-tuan.md) | T013 |
| UC-19 | Chấm công vào / ra ca | Nhân viên | QT-05A | [UC-19-cham-cong.md](UC-19-cham-cong.md) | T014 |
| UC-14 | Đóng ca thu ngân | Nhân viên mở ca | QT-06 | [UC-14-dong-ca-thu-ngan.md](UC-14-dong-ca-thu-ngan.md) | T014 |
| UC-27 | Tính, duyệt và khóa bảng lương | Chủ cửa hàng | QT-08A | [UC-27-tinh-luong.md](UC-27-tinh-luong.md) | T014 |
| UC-21 | Duyệt yêu cầu chỉnh công | Quản lý | QT-05B | [UC-21-duyet-chinh-cong.md](UC-21-duyet-chinh-cong.md) | T014 |

Excel ghi T013 là "Nhập hàng" — theo D-031 bước nhập hàng đã thành **nhận hàng theo đơn đặt** (UC-07); đặt hàng (UC-06) đơn giản nên để ở user story.

## 3. Khuôn mỗi đặc tả

| Mục | Nội dung |
|---|---|
| Bảng đầu | Actor, chức năng, quy trình, quy tắc |
| 1. Mục tiêu | Vì sao use case tồn tại; chỉ số liên quan (PROJECT_CONTEXT mục 5) |
| 2. Điều kiện | Kích hoạt, tiền điều kiện, hậu điều kiện thành công / thất bại |
| 3. Luồng chính | Bảng hai cột Actor ↔ Hệ thống |
| 4. Luồng thay thế (A) | Nhánh hợp lệ khác, ghi tại bước nào |
| 5. Ngoại lệ (E) | Lỗi, chặn, và phản hồi của hệ thống |
| Ví dụ | Số giả lập, **khớp kịch bản kiểm thử DOC-09** |
| Kiểm thử | Trỏ về kịch bản DOC-09 và user story DOC-15 |

**Use case khác sơ đồ BPMN thế nào?** BPMN (DOC-09) cho thấy **ai làm gì, theo thứ tự nào** giữa nhiều vai trò. Use case cho thấy **một người dùng tương tác với hệ thống ra sao** để đạt một mục tiêu, kể cả lỗi và màn hình phản hồi gì — gần với yêu cầu phần mềm hơn, dùng để viết SRS (DOC-17) và test case (DOC-40).

## 4. Các điểm từng để ngỏ

| UC | Điểm | Đã chốt |
|---|---|---|
| UC-09 E5 | Mất kết nối sau khi đã nhận tiền | Giữ giỏ, gửi lại bằng khóa chống gửi trùng, dùng 4G dự phòng (D-069) |
| UC-14 E1 | Quản lý đóng ca thay | Nhập PIN nhận bàn giao, có nhật ký (BR-36) |
| UC-17 E3 | Sửa lịch đã công bố | Sửa được ca chưa chấm, báo người bị đổi (D-070) |
| UC-21 E3 | Hai yêu cầu cho cùng một lượt chấm | Giữ yêu cầu mới nhất |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 8 use case lõi, hình 35 | PO |
| v1.1 | 16/12/2026 | D-044: UC-19 chấm công tại máy quầy (W-03) bằng PIN + ảnh webcam; UC-21 ảnh webcam thay selfie | PO |
| v1.2 | 24/12/2026 | Viết lại UC-07 (ai trong ca cũng nhận hàng) và UC-12 (đơn website ở kho tổng); sửa UC-09, 14, 17, 19, 21, 27 theo D-065 → D-074 | PO |
