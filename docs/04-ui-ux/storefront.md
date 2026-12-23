# Website cho khách mua hàng

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | v0.2 |
| Ngày | 23/12/2026 |
| Trạng thái | **PO đã duyệt giao diện 23/12 (D-060)** và quy tắc đổi trả (D-063). Các con số còn lại ở mục 5 là mặc định BA đặt, chờ PO xác nhận |
| Phạm vi tài liệu | Thiết kế giao diện và quy tắc đi kèm. Chưa có code. Chưa xếp vào mốc giao nào |
| Bản Figma | [Page 7 · Website cho khách (máy tính)](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/?node-id=150-2) · [Page 8 · Website trên điện thoại](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/?node-id=150-3) · phần cửa hàng quản lý nằm cuối Page 4 |

Tên thương hiệu, sản phẩm, giá, khách và số điện thoại đều là dữ liệu giả lập. Hình sản phẩm là hình vẽ, thay cho ảnh chụp thật.

## 1. Khách mua hàng thế nào

![Khách mua hàng trên website](images/fig-63-storefront-journey.svg)

*Hình 63 — Từ lúc tìm hàng tới sau khi nhận. Mã S-xx là màn trên Figma.*

Khách không cần tài khoản để mua. Đăng nhập bằng số điện thoại và mã OTP thì xem lại được mọi đơn, kể cả hóa đơn mua tại cửa hàng có đọc số điện thoại.

## 2. Hàng hóa trên website

| Ngành (số sản phẩm mẫu) | Nhóm hàng | Thông tin riêng trên trang sản phẩm |
|---|---|---|
| Thời trang (29) | Áo và áo khoác, quần, váy và đầm | Màu, size, bảng size, chất liệu, dáng, cách giặt |
| Phụ kiện (44) | Túi và ví, giày dép, trang sức, mũ, kính, khăn | Kích thước hoặc size số, chất liệu, cách giữ |
| Mỹ phẩm (29) | Chăm sóc da, trang điểm, tóc và cơ thể, nước hoa | Màu hoặc dung tích, loại da, thành phần, cách dùng, hạn dùng, số công bố |

Dữ liệu mẫu có 102 sản phẩm của 10 thương hiệu. Khách tìm theo ngành, theo thương hiệu, theo loại da, theo hàng mới hoặc hàng giảm giá. Website và máy quầy bán chung một kho, số khách đặt được là tồn khả dụng (BR-06).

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
| S-20 | Giỏ hàng | Mã dùng được, mã không dùng được, món vừa hết, vượt số còn, giỏ trống |
| S-21 | Đặt hàng | Giao tận nơi, nhận tại cửa hàng, COD, chuyển khoản, chưa đăng nhập, thiếu thông tin, hết hàng đúng lúc đặt |
| S-22 | Chờ chuyển khoản | Mã QR còn giờ, quá giờ |
| S-23 | Đặt hàng xong | Theo từng cách trả tiền |
| S-24 | Tra cứu đơn | Không tìm thấy đơn |
| S-25 | Theo dõi đơn | Mới, đóng gói, đang giao, đã nhận, còn hạn đổi trả, sẵn sàng nhận, hủy, giao không thành công |
| S-30 | Đăng nhập bằng OTP, đăng ký tài khoản | Mã sai, số mới tạo tài khoản |
| S-31, S-33, S-34, S-37 | Đơn của tôi, địa chỉ, yêu thích, hồ sơ | Danh sách trống, xóa tài khoản |
| S-35 | Yêu cầu đổi trả | Chọn món và lý do, xem tiền hoàn, chờ duyệt, chờ bổ sung, chờ hàng về, đã hoàn tiền, bị từ chối |
| S-36 | Viết đánh giá | Đã gửi |
| S-40, S-41 | Dịch vụ, đặt lịch hẹn | Ngày kín lịch, hủy lịch |
| S-42 → S-48 | Chọn size, giao hàng, quy định đổi trả, câu hỏi, về cửa hàng, liên hệ, bảo mật | |
| S-49 | Trang lỗi | Không có trang này, mất kết nối, website tạm đóng |

Tổng cộng 32 màn: 116 khung cho máy tính, 117 khung cho điện thoại.

## 4. Cửa hàng xử lý phía sau

![Cửa hàng xử lý đơn từ website](images/fig-64-storefront-orders.svg)

*Hình 64 — Ba cách trả tiền và các màn cửa hàng dùng để vận hành website.*

| Mã | Màn | Việc | Vai trò (đề xuất) |
|---|---|---|---|
| W-20, W-21 | Đơn online | Đơn website tự vào danh sách; đóng gói, xác nhận tiền, hủy có lý do | Quản lý, Thu ngân, Kho theo quyền sẵn có |
| W-10 | Bán tại quầy | Tìm đơn theo mã, thu tiền, giao cho khách tới nhận | Thu ngân |
| W-22 | Yêu cầu đổi trả | Duyệt, hỏi thêm, từ chối có lý do, kiểm hàng, hoàn tiền | Chủ, Quản lý |
| W-23 | Đánh giá | Duyệt, trả lời, ẩn có lý do; không sửa lời khách | Chủ, Quản lý |
| W-24 | Lịch hẹn | Chọn người phụ trách, khóa khung giờ | Chủ, Quản lý |
| W-33 | Hàng trên website | Ảnh, mô tả, hiện hoặc ẩn | Chủ, Quản lý |
| W-34 | Mã giảm giá | Thêm, sửa mã | Chủ |
| W-35 | Trang chủ website | Thứ tự khối, banner | Chủ, Quản lý |
| W-36 | Cài đặt website | Phí giao, cách trả tiền, thời gian giữ hàng, tạm đóng | Chủ |

## 5. Quy tắc đi kèm

Quy tắc 5, 6, 7 PO đã chốt (D-063). Các quy tắc khác là mặc định BA đặt, chờ PO xác nhận.

| # | Quy tắc | Mặc định trên bản vẽ |
|---|---|---|
| 1 | Phí giao | 30.000đ, miễn phí cho đơn từ 500.000đ |
| 2 | Giữ hàng chờ chuyển khoản | 30 phút, quá giờ đơn tự hủy |
| 3 | Nhận tại cửa hàng | Sẵn sàng sau 2 giờ, giữ 24 giờ, trả tiền ở máy quầy |
| 4 | Khách tự hủy đơn | Khi đơn còn Mới. Đang đóng gói thì gọi cửa hàng |
| 5 | ✅ Hoàn tiền đơn đã trả tiền mà bị hủy trước khi giao | Hoàn hết, gồm phí giao, trong 1–3 ngày làm việc |
| 6 | ✅ Đổi trả | Hoàn tiền hoặc đổi món trong 7 ngày từ khi nhận, còn tem mác (BR-05). Tiền hoàn tính theo BR-37. Mỹ phẩm đã mở nắp, bông tai đã đeo, đồ lót, hàng xả kho chỉ nhận khi lỗi. Hàng lỗi hoặc giao sai thì cửa hàng trả phí giao. Chi tiết: [returns-and-refunds.md](../03-analysis/returns-and-refunds.md) |
| 7 | ✅ Trả lời yêu cầu đổi trả | Trong 24 giờ, giữ sẵn món mới từ lúc khách gửi |
| 8 | Đánh giá | Chỉ khi đơn Hoàn thành, cửa hàng duyệt trước khi hiện |
| 9 | Hoa hồng đơn website | Không có, vì khách tự đặt, không có người chốt đơn (liên quan BR-16) |
| 10 | Mã giảm giá | Mỗi đơn một mã, mỗi số điện thoại dùng một lần |
| 11 | Dịch vụ | Tư vấn da 30 phút và phối đồ 45 phút miễn phí; lên gấu 30.000đ; gói quà 20.000đ; hủy hẹn trước 2 tiếng |
| 12 | Hoa hồng nhóm Phụ kiện | 3%, số mẫu (BR-11 mới có thời trang và mỹ phẩm) |

## 6. Việc cần làm nếu PO cho code

Đây là đề xuất, chưa sửa vào SRS, ERD, API hay ADR.

- **Yêu cầu:** viết story và tiêu chí chấp nhận cho 16 chức năng WEB-01 → WEB-16, rồi sinh lại RTM.
- **Dữ liệu:** `sales_order.sales_employee_id` đang bắt buộc, đơn website cần cho phép để trống. Thêm bảng cho ảnh và mô tả sản phẩm, giỏ hàng, địa chỉ, yêu thích, mã giảm giá, đánh giá, lịch hẹn.
- **Client:** thêm nhóm route thứ tư cho khách trong app Expo; trang sản phẩm cần hiện được trên Google nên phải xuất HTML tĩnh hoặc dựng phía máy chủ.
- **Tài khoản khách:** đăng nhập OTP cần dịch vụ gửi tin nhắn có phí; tách khỏi tài khoản nhân viên.
- **Pháp lý:** website bán hàng ở Việt Nam có thủ tục thông báo với Bộ Công Thương và quy định về dữ liệu cá nhân. Cần kiểm tra quy định hiện hành trước khi mở thật.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v0.1 | 23/12/2026 | Bản đầu theo D-057: 32 màn S-xx, 7 màn quản trị, quy tắc tạm, hình 63 và 64 | BA (Claude) |
| v0.2 | 23/12/2026 | PO duyệt giao diện (D-060); đổi hàng thành đổi trả có hoàn tiền (D-063); quy tắc 5 → 7 đã chốt; số khung mới | BA (Claude) |
