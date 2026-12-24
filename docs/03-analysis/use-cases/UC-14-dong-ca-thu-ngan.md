# UC-14 — Đóng ca thu ngân

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.1 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên đã mở ca |
| Actor tham gia | Quản lý (kiểm tra và chốt lệch két sau khi ca đã đóng — UC-15) · Chủ (nhận cảnh báo) |
| Chức năng | CSH-01 |
| Quy trình | QT-06 (DOC-09), bước K06 → K13 |
| Quy tắc | BR-07, BR-15, BR-20, BR-22, BR-40; ràng buộc C-01 → C-03 |

## 1. Mục tiêu

Kết thúc ca thu ngân: đếm tiền thực tế, so với tiền mặt dự kiến, ghi rõ chênh lệch và lý do, để **mọi chênh lệch gắn với một ca và một thu ngân** (PROJECT_CONTEXT mục 5) — mà **không tự động trừ lương** (BR-20, C-01).

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Hết giờ đứng két, đổi người đứng két, hoặc cuối ngày |
| Tiền điều kiện | P1. Là người đã mở ca này (UC-13). P2. Ca đang ở trạng thái **Đang mở** |
| Hậu điều kiện thành công | Ca chuyển **Đã đóng**; lưu tiền dự kiến, số đếm theo mệnh giá, chênh lệch, lý do; máy không bán được cho tới khi mở ca mới (BR-07) |
| Hậu điều kiện khi lệch (thiếu hoặc thừa) | Thêm hồ sơ lệch két trạng thái **Chờ kiểm tra**, Quản lý được báo |

## 3. Luồng chính (không chênh lệch)

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Từ màn chờ bấm Bán hàng, nhập PIN, chọn **Đóng ca thu ngân** (D-054, D-078) | Ngừng nhận giao dịch mới trên máy này |
| 2 | Xem việc còn dở: đơn chờ, đơn chuyển khoản chưa thấy tiền, phiếu tổng kết máy quẹt thẻ | Đơn chờ chuyển cho ca sau, vẫn giữ hàng (BR-43). Máy không bán cho tới khi đóng xong (D-069) |
| 3 | **Để tiền lại két**: đếm số tờ, tờ nhỏ trước, khoảng 1.000.000đ | Kiểm mức **950.000đ – 1.050.000đ** (BR-40) |
| 4 | **Đếm tiền nộp**: phần còn lại trong két | Tính số đếm = để lại + nộp; chưa hiện số máy ghi |
| 5 | | Tính **dự kiến = đầu ca + bán tiền mặt + thu khác − chi khác**; **chênh lệch = số đếm − dự kiến** |
| 6 | | Chênh lệch = 0 → hiện tóm tắt ca: số đơn, tiền mặt, thẻ, ví, chuyển khoản (để đối soát) |
| 7 | Xác nhận đóng | Lưu kết quả, chuyển ca **Đã đóng**. Kết thúc |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 6 | Chênh lệch **khác 0**, thiếu hay thừa, dù bao nhiêu | Bắt buộc nhập lý do (BR-15) → bước 7. **Không cần Quản lý xác nhận** (D-056) |
| A2 | 7 | \|Chênh lệch\| **> 200.000đ** (ngưỡng cài đặt) | Ca vẫn đóng; Quản lý nhận thông báo ngay thay vì thấy trong danh sách cuối ngày |
| A3 | 7 | Kết quả **thừa** tiền | Tạo hồ sơ **Chờ kiểm tra**. Chỉ ghi vào thu khác khi Quản lý chốt "Không rõ, ghi vào thu khác"; không trả cho nhân viên (BR-20) |
| A4 | 7 | Kết quả **thiếu** tiền (mọi số tiền — D-012) | Tạo hồ sơ **Chờ kiểm tra** → UC-15: Quản lý đối chiếu từng nguồn rồi chốt (mục 4.1). Cần bồi thường → xử lý có biên bản **ngoài phần mềm** (BR-22, C-03) |
| A5 | 7 | Đây là lần chênh lệch thứ **3** trong tháng của thu ngân | Gửi cảnh báo Chủ (BR-20) |
| A6 | 3 | Tiền trong két **dưới 950.000đ** dù đã đếm hết | Quản lý nhập PIN, chọn: bỏ thêm tiền cho đủ (ghi riêng, không tính doanh thu) hoặc để ít hơn kèm lý do (BR-40) |
| A7 | 3 | Để lại **trên 1.050.000đ** | Bớt tờ lớn ra, chuyển sang tiền nộp. Muốn để nhiều hơn thì gọi Quản lý |

![Đóng ca bốn bước](../images/fig-68-close-shift-steps.svg)

*Hình 68 — Bốn bước đóng ca và mức tiền để lại két. Số tiền là dữ liệu giả lập.*

### 4.1 Sau khi đóng: Quản lý kiểm tra và chốt (UC-15, W-14)

![Két lệch: đóng ca trước, kiểm tra sau](../images/fig-16-cash-discrepancy.svg)

*Hình 16 — Người đứng ca đóng ca ngay sau khi ghi lý do; Quản lý đối chiếu nhiều nguồn rồi mới chốt.*

| Nguồn | Lấy từ đâu |
|---|---|
| Tiền đầu ca, hóa đơn tiền mặt, trả hàng và hủy hóa đơn, thu chi khác | Bloomie điền sẵn |
| Chuyển khoản | Bloomie ghi số tiền; Quản lý so với sao kê ngân hàng |
| Đếm lại két, camera, nguồn khác | Quản lý xem ngoài phần mềm rồi ghi kết quả |
| Lý do | Người đứng ca đã ghi khi đóng ca |

Chưa đủ thông tin thì **Lưu tạm** (Đang kiểm tra). Đủ căn cứ thì chọn kết luận và **Chốt**. Người chốt phải khác người đứng ca. Mở lại phải ghi lý do.

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Người bấm đóng không phải người mở ca | Chặn; chỉ người mở ca hoặc Quản lý nhập PIN nhận bàn giao rồi đóng thay, có ghi nhật ký (BR-36, D-054) |
| E2 | Bỏ trống lý do khi chênh lệch ≠ 0 | Không cho xác nhận |
| E3 | Quản lý không có mặt khi chênh lệch lớn | Không ảnh hưởng: ca đóng bình thường, Quản lý kiểm tra sau (D-056) |
| E4 | Mất kết nối giữa chừng | Bảng đếm đã nhập được giữ nháp trên máy; gửi lại khi có mạng |

## 6. Dữ liệu

| Dữ liệu | Đọc / Ghi | Phân hệ |
|---|---|---|
| Ca thu ngân, bảng đếm theo mệnh giá, hồ sơ lệch két | Ghi | M09 |
| Khoản thu tiền mặt / chuyển khoản trong ca | Đọc | M07 |
| Phiếu thu / chi tiền mặt (CSH-02, Should) | Đọc | M09 |
| Thông báo | Ghi | M15 |

## 7. Ví dụ (số giả lập, khớp kịch bản T06-4 của DOC-09)

Tiền đầu ca 1.000.000đ; bán tiền mặt 900.000đ; chuyển khoản 800.000đ (không vào két); phiếu chi tiền mặt 100.000đ → dự kiến **1.800.000đ**. Để lại két 1.000.000đ, nộp 590.000đ, tổng đếm 1.590.000đ → chênh lệch **−210.000đ** (thiếu > 200.000đ): Vy ghi lý do và đóng ca; anh Huy nhận thông báo ngay, đối chiếu hóa đơn, sao kê, đếm lại két rồi chốt. **Lương của Vy không bị trừ tự động.**

## 8. Kiểm thử

Kịch bản QT-06 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-06-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-CSH-01.
