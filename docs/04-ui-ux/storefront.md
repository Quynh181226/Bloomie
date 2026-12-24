# Website cho khách mua hàng

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | v1.1 |
| Ngày | 24/12/2026 |
| Trạng thái | **PO đã duyệt** giao diện (D-060), quy tắc đổi trả (D-063) và quy tắc website (D-073). Mức phí giao là số mẫu, Chủ sửa ở W-36 |
| Phạm vi tài liệu | Thiết kế giao diện và quy tắc đi kèm. Code trước 15/01/2027 (D-074). Bản Figma đã sửa theo tài liệu này ngày 24/12/2026 |
| Bản Figma | [Page 7 · Website cho khách (máy tính)](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/?node-id=150-2) · [Page 8 · Website trên điện thoại](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/?node-id=150-3) · phần cửa hàng quản lý nằm cuối Page 4 |

Tên thương hiệu, sản phẩm, giá, khách và số điện thoại đều là dữ liệu giả lập. Hình sản phẩm là hình vẽ, thay cho ảnh chụp thật.

## 1. Khách mua hàng thế nào

![Khách mua hàng trên website](images/fig-63-storefront-journey.svg)

*Hình 63 — Từ lúc tìm hàng tới sau khi nhận. Mã S-xx là màn trên Figma.*

Khách không cần tài khoản để mua. Có tài khoản (email và mật khẩu) thì xem lại được mọi đơn, kể cả hóa đơn mua tại cửa hàng có đọc cùng số điện thoại.

## 2. Hàng hóa trên website

| Ngành (số sản phẩm mẫu) | Nhóm hàng | Thông tin riêng trên trang sản phẩm |
|---|---|---|
| Thời trang (29) | Áo và áo khoác, quần, váy và đầm | Màu, size, bảng size, chất liệu, dáng, cách giặt |
| Phụ kiện (44) | Túi và ví, giày dép, trang sức, mũ, kính, khăn | Kích thước hoặc size số, chất liệu, cách giữ |
| Mỹ phẩm (29) | Chăm sóc da, trang điểm, tóc và cơ thể, nước hoa | Màu hoặc dung tích, loại da, thành phần, cách dùng, hạn dùng, số công bố |

Dữ liệu mẫu có 102 sản phẩm của 10 thương hiệu. Khách tìm theo ngành, theo thương hiệu, theo loại da, theo hàng mới hoặc hàng giảm giá. Website chỉ bán hàng của kho tổng, số khách đặt được là tồn khả dụng ở đó (BR-06, BR-42).

## 3. Danh sách màn

| Mã | Màn | Trạng thái đã vẽ |
|---|---|---|
| S-01 | Trang chủ, menu | Menu của từng ngành |
| S-02 | Danh mục, bộ lọc | Đang lọc, không có kết quả |
| S-03 | Tìm kiếm | Gợi ý khi gõ, kết quả, không tìm thấy |
| S-04, S-05 | Thương hiệu, trang một thương hiệu | |
| S-06 | Khuyến mãi | |
| S-10 | Sản phẩm thời trang, phụ kiện | Chưa chọn size, đã thêm vào giỏ, bảng size, ảnh lớn, hết hàng, báo khi có hàng |
| S-11 | Sản phẩm mỹ phẩm | Chọn màu, chọn dung tích |
| S-12 | Tất cả đánh giá | |
| S-20 | Giỏ hàng | Một mã giảm tiền và một mã freeship, mã không dùng được, món vừa hết, vượt số còn, giỏ trống |
| S-21 | Đặt hàng | Giao tận nơi, phí theo khu vực, COD, chuyển khoản, chưa đăng nhập, thiếu thông tin, hết hàng đúng lúc đặt |
| S-22 | Chờ chuyển khoản | Mã QR; báo rõ chưa trả tiền thì chưa giữ hàng; trả xong mà hết hàng |
| S-23 | Đặt hàng xong | Theo từng cách trả tiền |
| S-24 | Tra cứu đơn | Không tìm thấy đơn |
| S-25 | Theo dõi đơn | Mới, đóng gói, đang giao, đã nhận, còn hạn đổi trả, hủy, chờ hoàn tiền, giao không thành công |
| S-30 | Đăng nhập email và mật khẩu, đăng ký, quên mật khẩu | Sai mật khẩu, nhập mã 6 số, mã sai, email đã dùng |
| S-31, S-33, S-34, S-37 | Đơn của tôi, địa chỉ, yêu thích, hồ sơ | Danh sách trống, xóa tài khoản |
| S-35 | Yêu cầu đổi trả | Chọn món và lý do, xem tiền hoàn, chờ duyệt, chờ bổ sung, chờ hàng về, đã hoàn tiền, bị từ chối |
| S-36 | Viết đánh giá | Đã gửi, hiện ngay |
| S-40, S-41 | Tư vấn da, phối đồ; chọn cửa hàng, ngày, giờ | Giờ kín lịch, hủy lịch |
| S-42 → S-48 | Chọn size, giao hàng, quy định đổi trả, câu hỏi, về cửa hàng, liên hệ, bảo mật | |
| S-49 | Trang lỗi | Không có trang này, mất kết nối, website tạm đóng |

Tổng cộng 32 màn. Bản Figma hiện có 120 khung cho máy tính, 121 khung cho điện thoại.

## 4. Cửa hàng xử lý phía sau

![Cửa hàng xử lý đơn từ website](images/fig-64-storefront-orders.svg)

*Hình 64 — Hai cách trả tiền và các màn cửa hàng dùng để vận hành website.*

| Mã | Màn | Việc | Vai trò |
|---|---|---|---|
| W-20 | Đơn website | Đơn tự vào danh sách; bấm Đã nhận tiền, đóng gói, giao, hủy có lý do; hoàn tiền khi món vừa hết hàng | Quản lý, Nhân viên kho tổng |
| W-22 | Yêu cầu đổi trả | Duyệt, hỏi thêm, từ chối có lý do, kiểm hàng, hoàn tiền | Chủ, Quản lý; Nhân viên kiểm hàng |
| W-23 | Đánh giá | Trả lời, ẩn bài viết bậy hoặc quảng cáo kèm lý do; không sửa lời khách | Chủ, Quản lý |
| W-24 | Lịch hẹn | Xem lịch của từng cửa hàng, chọn người phụ trách, khóa khung giờ | Chủ, Quản lý |
| W-33 | Hàng trên website | Ảnh, mô tả, hiện hoặc ẩn | Chủ, Quản lý |
| W-34 | Mã giảm giá | Thêm, sửa mã | Chủ |
| W-35 | Trang chủ website | Thứ tự khối, banner | Chủ, Quản lý |
| W-36 | Cài đặt website | Phí giao từng khu vực, mức miễn phí, cách trả tiền, tạm đóng | Chủ |

## 5. Quy tắc đi kèm

PO đã chốt tất cả (D-063, D-073). Số tiền ghi *mẫu* thì Chủ đổi được trong W-36.

| # | Quy tắc | Nội dung |
|---|---|---|
| 1 | Phí giao | Theo khu vực, Hà Nội rẻ hơn tỉnh khác; miễn phí khi đủ mức hoặc có mã freeship (BR-45). *Mẫu:* 20.000đ và 35.000đ, miễn phí từ 500.000đ |
| 2 | Chuyển khoản | Chưa trả tiền thì chưa giữ hàng. Trả xong mà hết hàng thì hoàn đủ tiền |
| 3 | Cách nhận | Chỉ giao tận nơi, hàng đi từ kho tổng |
| 4 | Khách tự hủy đơn | Được tới trước khi giao đi, kể cả đang đóng gói |
| 5 | Hoàn tiền đơn đã trả tiền mà bị hủy trước khi giao | Hoàn hết, gồm phí giao, chuyển khoản chậm nhất 3 ngày làm việc |
| 6 | Đổi trả | Hoàn tiền hoặc đổi món trong 7 ngày từ khi nhận, còn tem mác (BR-05). Tiền hoàn tính theo BR-37, chuyển khoản chậm nhất 3 ngày làm việc từ lúc kiểm hàng đạt. Mỹ phẩm đã mở nắp, bông tai đã đeo, đồ lót, hàng xả kho chỉ nhận khi lỗi. Hàng lỗi hoặc giao sai thì cửa hàng trả phí giao. Chi tiết: [returns-and-refunds.md](../03-analysis/returns-and-refunds.md) |
| 7 | Trả lời yêu cầu đổi trả | Trong 24 giờ, giữ sẵn món mới từ lúc khách gửi |
| 8 | Đánh giá | Chỉ khi đơn Hoàn thành; hiện ngay, cửa hàng ẩn bài viết bậy hoặc quảng cáo |
| 9 | Hoa hồng đơn website | Không có, vì khách tự đặt (BR-16) |
| 10 | Mã giảm giá | Mỗi đơn một mã giảm tiền và một mã freeship, mỗi khách dùng mỗi mã một lần (BR-46) |
| 11 | Dịch vụ | Chỉ đặt lịch tư vấn da (*mẫu* 30 phút) và phối đồ (*mẫu* 45 phút), miễn phí, chọn một trong 3 cửa hàng |
| 12 | Hoa hồng nhóm Phụ kiện | 3% (BR-11), chỉ đơn tại quầy |

## 6. Đã đưa vào tài liệu, còn lại khi code

| Phần | Tình trạng |
|---|---|
| Yêu cầu | 15 chức năng WEB-01 → WEB-15, 15 yêu cầu FR-WEB, 9 story US-WEB (24/12/2026) |
| Dữ liệu | 13 bảng cho website trong ERD v2.0; `sales_order.sales_employee_id` để trống được |
| Client | Thêm nhóm route cho khách trong app Expo; trang sản phẩm xuất HTML tĩnh để Google đọc được |
| Tài khoản khách | Tách khỏi tài khoản nhân viên; mã xác nhận gửi qua email |
| Pháp lý | Website bán hàng ở Việt Nam có thủ tục thông báo với Bộ Công Thương và quy định về dữ liệu cá nhân. Kiểm tra quy định hiện hành trước khi mở bán thật |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v0.1 | 23/12/2026 | Bản đầu theo D-057: 32 màn S-xx, 7 màn quản trị, quy tắc tạm, hình 63 và 64 | PO |
| v0.2 | 23/12/2026 | PO duyệt giao diện (D-060); đổi hàng thành đổi trả có hoàn tiền (D-063); quy tắc 5 → 7 đã chốt; số khung mới | PO |
| v1.0 | 24/12/2026 | D-073, D-074: chỉ giao tận nơi, phí theo khu vực, chưa trả tiền không giữ hàng, đánh giá hiện ngay, đăng nhập email; mục 5 đã chốt hết; hình 63, 64 | PO |
| v1.1 | 24/12/2026 | D-085: hoàn tiền bằng chuyển khoản, chậm nhất 3 ngày làm việc | PO |
