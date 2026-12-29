# ADR-003 · Sự kiện RabbitMQ qua transactional outbox

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045 |
| Liên quan | ADR-002, API-5 (sequence-diagrams.md), hình 47, hla.md mục 5.2 |

## Bối cảnh

Sau ADR-002, nhiều việc chỉ cần **báo cho service khác biết**: tồn thấp → báo Quản lý; lịch công bố → báo nhân viên; phiếu lương phát → báo chủ phiếu. Nếu service ghi DB xong rồi mới gửi lên hàng đợi, khi hàng đợi lỗi sự kiện mất; nếu gửi trước rồi ghi DB lỗi, bên kia nhận sự kiện "ma".

## Quyết định (đề xuất)

![Hình 47 — Transactional outbox](../06-architecture/images/fig-47-outbox-events.svg)

1. Broker: **RabbitMQ**, một topic exchange `bloomie.events`, routing key = tên sự kiện (`commerce.SalesOrderPaid`).
2. **Transactional outbox:** service ghi sự kiện vào bảng `outbox` **trong cùng giao dịch** với dữ liệu nghiệp vụ. Tiến trình relay trong service đọc dòng chưa gửi (mỗi 1 giây), publish, đánh dấu đã gửi.
3. **Bên nhận idempotent:** lưu `event_id` đã xử lý vào bảng `processed_event`; nhận trùng thì bỏ qua.
4. Phong bì sự kiện: `event_id` (UUID), `type`, `version`, `occurred_at`, `branch_id`, `correlation_id`, `payload`. Tên ở thì quá khứ.
5. Không dùng sự kiện cho việc phải đúng ngay (tiền, tồn, chốt công): những việc đó nằm trong một giao dịch của một service.
6. Thử lại 5 lần, sau đó vào hàng đợi lỗi (dead-letter). Mức 1: log + cảnh báo; Mức 2: màn xem và gửi lại.
7. Đổi hợp đồng: thêm trường tự do; đổi / xóa trường phải tăng `version` và chạy song song hai phiên bản tới khi bên nhận đổi xong.

## Chi tiết khi code (24/12/2026, T041)

- commerce-service đã có bảng `outbox` và ghi `AuditRecorded` khi đổi giá, đổi hoa hồng, trong cùng giao dịch. **Chưa làm** tiến trình gửi, RabbitMQ và bên nhận ở identity-service, nên các dòng này đang nằm chờ với `sent_at` trống.
- 25/12/2026 (T061): workforce-service cũng có `outbox`, ghi `SchedulePublished`, `ScheduleChanged` và `AuditRecorded` khi sửa lịch đã công bố. `EmployeeDeactivated` chưa có, nên app gọi thẳng workforce-service để gỡ ca của người nghỉ việc.
- 25/12/2026 (T063): đã có tiến trình gửi ở module `backend/common-events` (thay tên dự kiến `libs/common-events`), workforce-service gửi, notification-service nhận. Hàng đợi `notification.events`, lỗi 5 lần thì vào `notification.events.dead`. `AuditRecorded` chưa gửi vì identity-service chưa có chỗ nhận. commerce-service chưa gửi gì.
- 25/12/2026 (T064): workforce-service gửi thêm `AttendancePhotoMissing` (lượt chấm thiếu ảnh) và `LateRepeated` (đi muộn đủ số lần trong tháng) cho Quản lý nơi đó.

## Phương án đã cân nhắc

| Phương án | Vì sao không chọn |
|---|---|
| Gửi thẳng lên RabbitMQ sau khi commit | Mất sự kiện khi broker lỗi giữa chừng |
| Kafka | Mạnh hơn nhu cầu; nặng khi chạy trên một máy demo |
| Debezium đọc WAL (CDC) | Thêm một hệ thống phải vận hành |
| Chỉ dùng REST, không sự kiện | Service phát phải biết mọi bên nghe; lỗi notification làm hỏng bán hàng |

## Hệ quả

- Tốt: không mất sự kiện; notification lỗi không ảnh hưởng bán hàng, chấm công.
- Trả giá: thông báo trễ tới khoảng 1–2 giây; mỗi service thêm 2 bảng (`outbox`, `processed_event`) và một tiến trình relay — làm một lần trong thư viện chung `libs/common-events`.

## Kiểm chứng

- Tắt RabbitMQ, bán 3 đơn, bật lại → đủ 3 sự kiện tới notification, không trùng.
- Gửi lại cùng một sự kiện 2 lần → chỉ một thông báo.
