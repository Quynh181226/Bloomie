# UC-17 — Xếp và công bố lịch tuần

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.2 — xem [README.md](README.md) |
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
| 1 | Kiểm tra ca mẫu (Sáng 6:45–14:45, Chiều 14:45–22:45), các ca ngắn 4–8 tiếng và định mức | |
| 2 | Mở đăng ký ca rảnh cho tuần sau | Gửi thông báo cho mọi người có ca (D-081) |
| 3 | | Nhận đăng ký từ thứ Hai đến hết thứ Bảy (BR-34); giờ rảnh hiện dần trên lưới, hết hạn thì khóa sửa |
| 4 | Xếp người toàn thời gian vào ca chính, rồi xếp người bán thời gian vào khung giờ còn thiếu; có thể **sao chép tuần trước** rồi sửa | Lưu lịch Nháp |
| 5 | | So số người với định mức theo từng khung giờ (BR-35); không có khung giờ thiếu |
| 6 | Chủ nhật: bấm **Công bố** (D-053) | Lưu lịch Đã công bố; gửi thông báo cho từng nhân viên có ca |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 5 | Có ca dưới định mức | Hiện cảnh báo trên ô ca, ghi rõ thiếu mấy người và từ giờ nào. Quản lý chọn: bổ sung người → bước 4; giữ Nháp → kết thúc; công bố dù thiếu → **bắt buộc nhập lý do**, cảnh báo vẫn hiện trên lịch đã công bố (BR-30) |
| A2 | 4 | Xếp người ngoài giờ rảnh đã đăng ký, hoặc người chưa đăng ký | Cảnh báo, Quản lý xác nhận thì lưu (BR-34) |
| A3 | 4 | Nhân viên toàn thời gian | Không cần đăng ký rảnh; Quản lý xếp trực tiếp |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Một người bị xếp hai ca chồng giờ | Chặn lưu ô thứ hai (SHF-02 tiêu chí nghiệm thu) |
| E1b | Xếp nhân viên bán thời gian dưới 4 hoặc trên 8 tiếng một ngày | Không lưu (BR-34) |
| E2 | Công bố dù thiếu nhưng bỏ trống lý do | Không công bố |
| E3 | Sửa lịch đã công bố | Sửa được ca chưa có lượt chấm, ghi nhật ký, gửi thông báo cho người bị đổi (D-070); ca đã có lượt chấm không sửa, không xóa. Quản lý hỏi người đó trước khi đổi; đổi xong mà người đó lại bận thì báo lại trên app, lịch giữ nguyên tới khi Quản lý sửa (D-092) |

## 6. Ví dụ (khớp T04-1, T04-6)

Ca Chiều thứ Bảy định mức 2, lịch nháp có 1 người → cảnh báo "thiếu 1". Anh Huy chọn công bố, nhập lý do "Vy thi cuối kỳ, Chủ cửa hàng đứng quầy hỗ trợ" → lịch công bố, ô ca Chiều vẫn mang cảnh báo.

## 7. Kiểm thử

T04-1 → T04-9 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-04). Tiêu chí nghiệm thu: DOC-15 US-SHF-02.
