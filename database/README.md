# PostgreSQL 16 cho Bloomie

[ERD v2.0](../docs/05-system/erd.dbml) và [từ điển dữ liệu](../docs/05-system/data-dictionary.md) mô tả 66 bảng nghiệp vụ. [ADR-004](../docs/adr/ADR-004-postgres-schema-per-service.md) quy định mỗi service chỉ được truy cập schema của mình.

| Role và schema | Bảng | Cột | Khóa ngoại nội bộ |
|---|---:|---:|---:|
| identity | 12 | 75 | 17 |
| commerce | 48 | 391 | 57 |
| workforce | 14 | 115 | 8 |
| payroll | 7 | 49 | 3 |
| notification | 2 | 9 | 0 |

## Khởi tạo

1. Dùng PostgreSQL 16 mới, tài khoản quản trị có tên khác năm role trên. Cấp mật khẩu riêng qua biến môi trường `IDENTITY_DB_PASSWORD`, `COMMERCE_DB_PASSWORD`, `WORKFORCE_DB_PASSWORD`, `PAYROLL_DB_PASSWORD`, `NOTIFICATION_DB_PASSWORD`.
2. Chạy `01-bootstrap.sql` **một lần** bằng psql với quyền quản trị trên database đích. Image Docker chính thức tự chạy file này khi gắn vào `/docker-entrypoint-initdb.d/` và khởi tạo volume mới. Đổi biến môi trường sau đó không thay mật khẩu đã lưu trong PostgreSQL.
3. Khởi động từng service. Flyway chạy migration trong `backend/<service>-service/src/main/resources/db/migration/` bằng role tương ứng. Khi nâng cấp, thêm migration phiên bản tiếp theo và giữ nguyên các file đã chạy.
4. Sau khi cả năm service khởi động, chạy `psql -X -d <database> -U <admin> -f database/tests/verify.sql` từ gốc dự án. File kiểm tra số bảng, cột, khóa ngoại và quyền schema, bỏ qua bảng lịch sử Flyway.

## Phạm vi

V1 không nạp dữ liệu mẫu. V3 của identity thêm `refresh_token` để thu hồi phiên đăng nhập (ADR-005). Đây là bảng kỹ thuật, không tính trong 66 bảng nghiệp vụ. V2 của identity đổi `employee`: thêm mã nhân viên và `pin_hmac` không trùng, bỏ hai cột khóa PIN (D-078, D-079). V2 của commerce thêm `outbox`, cũng là bảng kỹ thuật, chứa sự kiện chờ gửi (ADR-003). V3 của commerce thêm cột cho nhà cung cấp, đơn đặt và mã phiếu nhận. V4 của commerce thêm cột cho website và 9 bảng kỹ thuật: hàng đang giữ, mốc của đơn, phiên khách, lượt thử, ảnh, lời nhắn, cài đặt website, số chỗ và giờ khóa của lịch hẹn. V4 của identity thêm ngày nghỉ việc và dấu “phải đặt mật khẩu”. V5 của identity đổi `setting` sang theo cửa hàng. V2 của workforce thêm ghi chú, người giao của `task` và `task_photo`, bảng kỹ thuật chứa tạm ảnh việc. V3 của workforce thêm cột ẩn ca mẫu và `outbox` giống commerce. V4 của workforce thêm `shift_change`, bảng kỹ thuật giữ ca cũ của người vừa bị đổi ca và câu trả lời của họ (D-092). V5 của workforce thêm `attendance_photo`, bảng kỹ thuật chứa tạm ảnh chấm công. V2 của notification thêm `processed_event`, bảng kỹ thuật để bỏ qua sự kiện đã nhận (ADR-003). Khóa ngoại trong cùng schema được tạo sau khi tạo bảng. Các liên kết khác schema chỉ lưu UUID và cần được kiểm tra khi ghi qua service. Các điều kiện liên quan nhiều dòng hoặc nhiều service như tổng tồn bằng tổng biến động, kiểm tra trạng thái chấm công trước mở ca và khóa lương cần được triển khai trong các task nghiệp vụ.

Chỉ mục duy nhất trên số dư tồn dùng `NULLS NOT DISTINCT` để hàng không theo lô không sinh nhiều số dư cho cùng nơi, biến thể và vị trí. Mỗi máy chỉ có tối đa một ca chưa đóng. Nhật ký và sổ biến động tồn từ chối sửa, xóa và TRUNCATE bằng trigger.
