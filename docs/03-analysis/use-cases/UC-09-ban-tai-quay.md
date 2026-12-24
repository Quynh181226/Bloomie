# UC-09 — Bán hàng tại quầy

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.2 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên đứng quầy (hoặc Quản lý) |
| Actor tham gia | Quản lý (duyệt giảm giá — UC-10) · Khách hàng (bên ngoài, không đăng nhập) |
| Chức năng | POS-01, POS-03, POS-04 (+ POS-02 qua UC-10, CUS-01 qua UC-11) |
| Quy trình | QT-01 (DOC-09), bước S01 → S13 |
| Quy tắc | BR-01, BR-03, BR-06, BR-07, BR-08, BR-11, BR-21 |

## 1. Mục tiêu

Nhân viên bán hàng cho khách tại quầy trong **dưới 60 giây** (PROJECT_CONTEXT mục 5), không bán vượt tồn khả dụng, ghi đúng doanh số cho người tư vấn và gắn tiền vào đúng ca thu ngân.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Khách mang hàng tới quầy |
| Tiền điều kiện | P1. Nhân viên đã nhập PIN (UC-01, D-078). P2. Máy bán hàng có **ca thu ngân đang mở** (UC-13, BR-07) |
| Hậu điều kiện thành công | Đơn bán được ghi; tồn thực giảm đúng SKU / lô; doanh số ghi cho người tư vấn; từng khoản thu gắn với ca thu ngân; hóa đơn được in |
| Hậu điều kiện thất bại | Không ghi đơn, không trừ tồn, không ghi doanh số; khoản đã nhận một phần được hoàn lại (A5) |

## 3. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Mở màn bán hàng | Kiểm tra máy có ca thu ngân đang mở (BR-07). Hiện giỏ trống |
| 2 | Quét mã vạch hoặc gõ tên, chọn SKU (size, màu hoặc dung tích) và số lượng | Tìm kết quả < 300 ms; thêm dòng vào giỏ |
| 3 | | Tính **tồn khả dụng** = tồn thực − tồn giữ, không tính tester (BR-06, BR-21). Với mỹ phẩm: bỏ lô hết hạn, chọn lô theo **FEFO**; lô đầu thiếu thì lấy tiếp lô hợp lệ kế (BR-03) |
| 4 | Nhập SĐT khách nếu khách đồng ý (UC-11, «extend») | Tìm hoặc tạo khách |
| 5 | Kiểm tra người tư vấn (mặc định là mình), đổi nếu cần | Ghi người tư vấn trên đơn (BR-11) |
| 6 | Nhập giảm giá theo dòng hoặc cả đơn (% hoặc số tiền), nếu có | Tính tổng giảm; tổng giảm **≤ 10%** giá trị đơn → sang bước 7 |
| 7 | | Tính tổng tiền; **soát lại** tồn khả dụng (đơn chờ ở máy khác có thể vừa giữ hàng) |
| 8 | Chọn một cách trả: tiền mặt, chuyển khoản, thẻ hoặc ví; nhận tiền (BR-39) | Tiền mặt: tính tiền thừa. QR: hiện đúng số tiền. Thẻ: gửi số tiền sang máy quẹt, kết quả tự về |
| 9 | Xác nhận đã nhận đủ tiền | Ghi đơn; trừ tồn đúng SKU / lô; ghi doanh số cho người tư vấn; gắn từng khoản thu vào ca (tiền mặt cộng vào tiền két dự kiến, chuyển khoản, thẻ, ví để đối soát) |
| 10 | In hóa đơn K80, giao hàng | Kết thúc; màn bán hàng trở về giỏ trống |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 3 | Số lượng khách muốn > tồn bán hợp lệ | Hiện số còn bán được. Nhân viên sửa giỏ (bớt số lượng / đổi SKU) → lại bước 3; khách không mua → hủy giỏ (E3) |
| A2 | 6 | Tổng giảm **> 10%** (ngưỡng cài đặt) | Gọi UC-10: Quản lý nhập PIN duyệt. Duyệt → bước 7. Từ chối → nhân viên sửa / bỏ giảm giá, kiểm tra lại ngưỡng |
| A3 | 7 | Tồn không còn đủ khi soát lại | Báo dòng thiếu, sửa giỏ → **lại bước 3** và kiểm tra lại ngưỡng giảm giá; phê duyệt cũ mất hiệu lực nếu giỏ đổi (BR-08, D-034) |
| A4 | 8 | Thẻ bị từ chối, hết giờ chờ, hoặc khách muốn đổi cách trả | Chưa hoàn tất đơn. Thử lại hoặc chọn cách khác cho **cả đơn**; không chia đơn ra nhiều cách (D-061) |
| A5 | 8 | Tiền chưa đủ (QR chưa báo có, khách thiếu tiền) | Khách thanh toán lại → bước 8. Khách bỏ → hoàn khoản đã nhận một phần, hủy giao dịch (E4) |
| A6 | 2 | Giữ đơn chờ (khách đi chọn thêm) | Lưu giỏ vào danh sách chờ, tối đa **5 đơn chờ** (POS-01), **giữ hàng** cho khách; bỏ món hoặc xóa đơn chờ thì bán lại được ngay (BR-43); mở lại thì chạy lại bước 3 |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Máy chưa có ca thu ngân đang mở | Chặn bán, thông báo "Mở ca thu ngân trước" và nút sang UC-13 |
| E2 | Mã vạch không tìm thấy | Báo "Không có SKU"; giỏ không đổi |
| E3 | Khách không mua (A1, A2, A3) | Hủy giỏ; không ghi đơn, không đổi tồn |
| E4 | Hủy giao dịch sau khi đã nhận một phần tiền | Ghi khoản hoàn; không ghi doanh số |
| E5 | Mất kết nối khi ghi đơn sau khi đã nhận tiền | **Đặc tả trong SRS (DOC-17):** phải truy vết được khoản tiền đã nhận; không trừ tồn hai lần khi gửi lại |
| E6 | Máy in lỗi | Đơn đã ghi vẫn hợp lệ; cho in lại hóa đơn từ lịch sử đơn |

## 6. Dữ liệu

| Dữ liệu | Đọc / Ghi | Phân hệ sở hữu |
|---|---|---|
| Ca thu ngân đang mở | Đọc | M09 |
| SKU, giá bán | Đọc | M03 |
| Tồn theo SKU / lô, tồn giữ | Đọc, ghi (trừ tồn) | M05 |
| Khách hàng | Đọc, ghi | M06 |
| Đơn quầy, dòng đơn, thanh toán, lượt duyệt giảm giá | Ghi | M07 |

## 7. Ví dụ (số giả lập)

Áo sơ mi trắng size M: tồn thực 5, đang giữ trong đơn chờ 3 → tồn khả dụng 2. Khách muốn 3 → A1, chỉ bán được 2. Đơn 1.000.000đ giảm 120.000đ = 12% > 10% → A2, cần PIN Quản lý. Khách trả 880.000đ bằng tiền mặt → 880.000đ cộng vào tiền két dự kiến của ca; nếu trả bằng thẻ thì két dự kiến không đổi.

## 8. Kiểm thử

Kịch bản T01-1 → T01-10 trong [DOC-09 process-specifications.md](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-01). Tiêu chí nghiệm thu Given/When/Then: DOC-15 US-POS-01 → US-POS-04.

## 9. Yêu cầu phi chức năng liên quan

Tìm SKU < 300 ms; một đơn hoàn tất < 60 giây với thu ngân đã quen; chặn bán vượt tồn ở **server**, không chỉ ở giao diện.
