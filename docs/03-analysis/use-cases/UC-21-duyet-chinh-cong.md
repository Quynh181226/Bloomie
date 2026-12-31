# UC-21 — Duyệt yêu cầu chỉnh công

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.1 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Quản lý |
| Actor tham gia | Nhân viên (người gửi yêu cầu — UC-20) · Chủ (duyệt yêu cầu của Quản lý, D-070) |
| Chức năng | ATT-03 |
| Quy trình | QT-05B (DOC-09), bước K01 → K07 |
| Quy tắc | BR-10, BR-32; quy tắc quyền Q4, Q5 (DOC-16) |

## 1. Mục tiêu

Sửa lượt chấm quên hoặc sai **có duyệt và có dấu vết** (giờ cũ, giờ mới, người duyệt, thời điểm), thay cho gạch sổ ghi đè không lưu vết (PPH-09).

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Có yêu cầu chỉnh công ở trạng thái **Chờ duyệt** (nhân viên gửi qua UC-20) |
| Tiền điều kiện | P1. Yêu cầu hợp lệ: ca thuộc người gửi, ca đã diễn ra, **kỳ công chưa chốt** (BR-32). P2. Người duyệt không phải người gửi (Q4) |
| Hậu điều kiện thành công | Duyệt: giờ cập nhật, muộn / giờ công tính lại, lưu lịch sử sửa; nhân viên được báo. Từ chối: công giữ nguyên, nhân viên thấy lý do |

## 3. Luồng chính (duyệt)

| # | Actor | Hệ thống |
|---|---|---|
| 1 | | Thông báo Quản lý có yêu cầu mới |
| 2 | Mở yêu cầu: ca, loại (vào / ra), giờ đề nghị, lý do | Hiện kèm lịch ca, các lượt chấm hiện có, ảnh webcam nếu có |
| 3 | Đối chiếu với thực tế (camera, người cùng ca), bấm **Duyệt** | Cập nhật giờ; tính lại muộn, giờ công theo BR-10; lưu giờ cũ → giờ mới, người duyệt, thời điểm |
| 4 | | Báo nhân viên "Đã duyệt" |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 3 | Không đồng ý | Bấm **Từ chối**, bắt buộc nhập lý do; công giữ nguyên; báo nhân viên |
| A2 | 1 | Người gửi chính là Quản lý | Yêu cầu chuyển cho Chủ duyệt (D-070) |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Gửi yêu cầu cho ca thuộc kỳ đã chốt | Không nhận yêu cầu (BR-32). Bảng lương chưa khóa → Quản lý hoặc Chủ (D-095) mở lại chốt công (ghi nhật ký) rồi xử lý; đã khóa → không sửa nữa (BR-14); vì vậy mỗi người phải xác nhận công trước khi chốt (BR-44) |
| E2 | Giờ đề nghị nằm ngoài khung ca quá xa (vd ra ca 22:45 cho ca Sáng kết thúc 14:45) | Hệ thống cảnh báo; phần ngoài ca chỉ tính khi có làm thêm đã duyệt (BR-10) |
| E3 | Hai yêu cầu cho cùng một lượt | Chỉ giữ yêu cầu Chờ duyệt mới nhất; yêu cầu cũ chuyển "Đã thay thế" |

## 6. Ví dụ (khớp T05-11, T05-12)

Vy quên Ra ca ngày 10/12 (ca Sáng 06:45–14:45, vào 06:45). Gửi yêu cầu giờ ra 14:45. Anh Huy duyệt → giờ ra 14:45, giờ công **480 phút**, lịch sử ghi "trống → 14:45, Huy, 10/12 21:05". Nếu từ chối → ca vẫn thiếu giờ ra, chưa có giờ công, Vy thấy lý do.

## 7. Liên quan tới chốt công

Cuối tháng, hệ thống liệt kê yêu cầu còn Chờ duyệt và ca thiếu giờ ra; **chưa xử lý xong thì chưa chốt công được** (QT-08A P01 → P02, T08-1).

## 8. Kiểm thử

T05-11 → T05-13, T08-1 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md). Tiêu chí nghiệm thu: DOC-15 US-ATT-03.
