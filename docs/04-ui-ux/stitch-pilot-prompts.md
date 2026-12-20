# Bloomie · Prompt Stitch cho 3 màn thử

Mỗi khối là một prompt hoàn chỉnh. Tạo mỗi màn thành một thiết kế desktop riêng trong cùng project Stitch. Dùng chung phong cách dưới đây cho cả ba màn. Tên người, cửa hàng, SKU, số tiền và giờ trong thiết kế là dữ liệu giả lập.

Nguồn nghiệp vụ: [Sitemap](sitemap.md), [User flow](user-flows.md), [D-044](../DECISION_LOG.md), [UC-19](../03-analysis/use-cases/UC-19-cham-cong.md), [UC-09](../03-analysis/use-cases/UC-09-ban-tai-quay.md).

## W-02 — Màn chờ máy quầy

```text
Thiết kế đúng một màn desktop cho Bloomie, tên thiết kế “W-02 · Máy quầy”. Bloomie là phần mềm nội bộ của cửa hàng thời trang và mỹ phẩm LAM Boutique. Màn chạy web toàn màn hình trên máy tính cảm ứng Windows tại quầy, canvas 1440 × 900, giữ thao tác chính nhìn thấy ở 1280 × 800. Giao diện tiếng Việt tự nhiên. Phong cách dùng chung: nền ngà #F7F6F2, thẻ trắng #FFFFFF, chữ xanh đen #202B26, xanh lá đậm #215B46 cho hành động chính, viền #E1E5DD, bo góc 12 px, font Be Vietnam Pro, icon nét đơn giản, hạn chế đổ bóng. Chạm tối thiểu 48 × 48 px, chữ nội dung từ 16 px, tương phản cao, trạng thái có chữ kèm icon. Không hero marketing, gradient, sidebar hay chrome trình duyệt.

Đây là màn trung lập trên máy quầy đã đăng ký, chưa có phiên người dùng cá nhân. Thanh trên có wordmark Bloomie bên trái, “LAM Boutique · Máy quầy 01” và đồng hồ “08:27” bên phải. Không hiện tên nhân viên vừa dùng, số tiền két, doanh số hoặc dữ liệu lương. Tiêu đề ngắn “Máy quầy” và lưới 2 × 2 gồm bốn nút cảm ứng lớn. “Chấm công” nổi bật màu xanh, mô tả “Vào ca hoặc ra ca”; dẫn thẳng tới W-03 để chọn tên rồi nhập PIN cá nhân. “Bán hàng”: xác thực thu ngân, đi tới màn mở ca thu ngân nếu chưa mở ca hợp lệ, nếu đã mở thì vào W-10. “Checklist ca”: mở danh sách việc theo ca sau khi xác thực. “Quản trị”: yêu cầu đăng nhập bằng mật khẩu và chỉ cấp quyền theo vai trò. Hiển thị mỗi đích dưới dạng tile, không vẽ toàn bộ các màn đích. Không tự thêm menu, đồng hồ đếm ngược hay nút chấm công trên điện thoại.
```

## W-03 — Chấm công

```text
Thiết kế đúng một màn desktop cho Bloomie, tên “W-03 · Chấm công”. Kế thừa màn máy quầy. Canvas 1440 × 900, giữ thao tác chính ở 1280 × 800. UI tiếng Việt, font Be Vietnam Pro, nền ngà #F7F6F2, thẻ trắng #FFFFFF, chữ xanh đen #202B26, xanh lá đậm #215B46, viền #E1E5DD, bo góc 12 px, icon nét đơn giản. Chạm tối thiểu 48 × 48 px, chữ từ 16 px, trạng thái có nhãn và icon. Web toàn màn hình trên thiết bị cửa hàng đã đăng ký. Không sidebar.

Vẽ trạng thái chính “đã chọn nhân viên, đang nhập PIN”. Đầu trang có nút lớn “Về máy quầy”, tiêu đề “Chấm công” và góc phải “LAM Boutique · Máy quầy 01”. Cột trái “Chọn tên của bạn”, có ô tìm nhanh và danh sách gọn ưu tiên người sắp vào ca. Dữ liệu giả lập: Phạm Thảo Vy được chọn, ca sáng 08:30–15:00. Cột phải có tên người đang chọn, “Nhập mã PIN cá nhân”, PIN che bằng chấm, bàn phím số 3 cột với nút xóa, nút “Xác nhận chấm công” rõ ràng. Một dòng dưới ô PIN cho biết máy tự chụp ảnh qua webcam khi chấm công. Không hiển thị ảnh chụp hoặc camera feed trên màn chung. Hệ thống xác định đây là lượt vào hay ra, không bắt người dùng chọn thủ công trong bản mẫu. Không GPS, Wi-Fi, quét QR hay chấm công trên app điện thoại.

Các trạng thái sau dùng để định hướng hành vi, không vẽ thêm artboard: “Đã vào ca lúc 08:27” hoặc “Đã ra ca lúc 15:00”, hiện phút đi muộn nếu có, tự về màn chờ sau khi báo kết quả. PIN sai, không được phân ca, vào sớm hơn 30 phút hoặc máy chưa đăng ký có thông báo riêng. Nếu webcam lỗi mà lượt hợp lệ, vẫn xác nhận đã ghi công, gắn cờ thiếu ảnh và báo Quản lý. Không yêu cầu chấm lại vì lỗi webcam.
```

## W-10 — Bán hàng tại quầy

```text
Thiết kế đúng một màn desktop cho Bloomie, tên “W-10 · Bán tại quầy”. Cùng hệ giao diện với W-02 và W-03: 1440 × 900, bố cục gọn tới 1280 × 800, tiếng Việt, Be Vietnam Pro, nền ngà #F7F6F2, thẻ trắng #FFFFFF, chữ xanh đen #202B26, xanh lá đậm #215B46, viền #E1E5DD, bo góc 12 px. Nút chạm tối thiểu 48 × 48 px, số tiền rõ và thẳng hàng. Đây là web POS toàn màn trên máy quầy cảm ứng. Không sidebar, chỉ có nút “Về máy quầy”, không tự đóng ca thu ngân khi thoát.

Ảnh chính là ca thu ngân đang mở và giỏ có hai dòng. Header “Bán tại quầy”, thông tin “Quầy 01”, “Ca thu ngân đang mở”, thu ngân “Phạm Thảo Vy”, và nút “Đơn chờ (1/5)”. Cột trái khoảng 58% có ô tìm theo tên, SKU hoặc mã vạch ở vị trí nổi bật. Nhóm hàng “Tất cả”, “Thời trang”, “Mỹ phẩm”. Thẻ hàng gọn có ảnh sản phẩm giả lập (áo sơ mi, kem chống nắng), tên, giá, SKU hoặc biến thể, tồn khả dụng và vùng chạm để thêm. Nếu sản phẩm có nhiều biến thể thì chọn size, màu hoặc dung tích trước khi thêm. Mỹ phẩm hết hạn không bán, dùng lô còn hạn gần nhất theo nghiệp vụ, không làm thu ngân chọn lô thủ công.

Cột phải khoảng 42% có “Giỏ hàng”, khách hàng tùy chọn qua SĐT, trường “Người tư vấn” mặc định là Vy và có thể đổi. Hai dòng giả lập để số tiền khớp: “Áo sơ mi Linen · Trắng / M” 1 × 349.000 ₫ và “Kem chống nắng · 50 ml” 1 × 289.000 ₫. Mỗi dòng có nút tăng, giảm, xóa và giảm giá theo dòng. Khu tổng kê có “Tạm tính 638.000 ₫”, “Giảm giá 0 ₫”, “Cần thanh toán 638.000 ₫”. Có nút phụ “Lưu đơn chờ” và nút xanh “Thanh toán 638.000 ₫” ghim cuối cột phải.

Sau khi bấm thanh toán mới mở bước chọn Tiền mặt, QR chuyển khoản hoặc Kết hợp. Dùng các trạng thái này để hiểu bố cục, không sinh artboard phụ: tiền mặt tính tiền thừa; QR chỉ hoàn tất sau khi nhận đủ tiền; kết hợp yêu cầu hai khoản cộng đúng số phải trả; giảm vượt ngưỡng cần Quản lý duyệt theo thiết lập; vượt tồn khả dụng thì chỉ rõ dòng thiếu và số còn bán được; chưa mở ca thu ngân thì đưa người dùng tới bước mở ca. Giữ phần thanh toán và duyệt giảm giá ở dạng tương tác tiếp theo, không trộn tất cả trạng thái vào ảnh chính.
```

