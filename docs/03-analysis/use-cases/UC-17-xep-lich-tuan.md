# UC-17 — Xếp và công bố lịch tuần

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.0 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Quản lý |
| Actor tham gia | Nhân viên (đăng ký ca rảnh, nhận lịch — UC-18) |
| Chức năng | SHF-02 (dùng SHF-01, SHF-03, SYS-04) |
| Quy trình | QT-04 (DOC-09), bước L01 → L09 |
| Quy tắc | BR-30; ca mẫu và định mức từ SHF-01 |

## 1. Mục tiêu

Lập lịch tuần sau trên một lưới **nhân viên × ngày**, thấy ngay ca thiếu người, công bố một lần và mọi người có ca nhận thông báo — thay cho nhắn nhóm Zalo (PPH-07, PPH-13).

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Đầu tuần (lập lịch tuần sau) |
| Tiền điều kiện | Có ca mẫu + định mức người (UC-16); có nhân viên đang làm (UC-04) |
| Hậu điều kiện thành công | Lịch tuần **Đã công bố**; mỗi nhân viên có ca nhận thông báo; lịch là căn cứ chấm công (BR-31) |
| Hậu điều kiện khác | Lịch **Nháp**: không ai nhận thông báo, chưa chấm công được theo lịch này |

## 3. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Kiểm tra ca mẫu (Sáng 8:30–15:00, Chiều 15:00–22:00, Full 9:00–21:00) và định mức | |
| 2 | Mở đăng ký ca rảnh cho tuần sau | Gửi thông báo cho nhân viên bán thời gian |
| 3 | | Hết hạn đăng ký (trước thứ Năm): tổng hợp ca rảnh lên lưới để tham khảo |
| 4 | Xếp người vào ca; có thể **sao chép tuần trước** rồi sửa | Lưu lịch Nháp |
| 5 | | So số người từng ca với định mức; không có ca thiếu |
| 6 | Bấm **Công bố** | Lưu lịch Đã công bố; gửi thông báo cho từng nhân viên có ca |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 5 | Có ca dưới định mức | Hiện cảnh báo trên ô ca. Quản lý chọn: bổ sung người → bước 4; giữ Nháp → kết thúc; công bố dù thiếu → **bắt buộc nhập lý do**, cảnh báo vẫn hiện trên lịch đã công bố (BR-30) |
| A2 | 4 | Xếp người vào ca họ không đăng ký rảnh | Được phép (đăng ký rảnh chỉ để tham khảo) |
| A3 | 4 | Nhân viên toàn thời gian | Không cần đăng ký rảnh; Quản lý xếp trực tiếp |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Một người bị xếp hai ca chồng giờ | Chặn lưu ô thứ hai (SHF-02 tiêu chí nghiệm thu) |
| E2 | Công bố dù thiếu nhưng bỏ trống lý do | Không công bố |
| E3 | Sửa lịch đã công bố | **Đặc tả sau (SRS):** gửi lại thông báo cho người bị ảnh hưởng; ca đã có lượt chấm không xóa được |

## 6. Ví dụ (khớp T04-1, T04-6)

Ca Chiều thứ Bảy định mức 2, lịch nháp có 1 người → cảnh báo "thiếu 1". Anh Huy chọn công bố, nhập lý do "Vy thi cuối kỳ, Chủ cửa hàng đứng quầy hỗ trợ" → lịch công bố, ô ca Chiều vẫn mang cảnh báo.

## 7. Kiểm thử

T04-1 → T04-6 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-04). Tiêu chí nghiệm thu: DOC-15 US-SHF-02.
