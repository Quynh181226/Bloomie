# Bloomie · Kiến trúc tổng thể (High-Level Architecture)

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-29 |
| Phiên bản | v1.1 · 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** ADR-001 → ADR-005 đã duyệt |
| Quyết định đã có | D-022 microservices Java 21 + Spring Boot 3 · D-023 Expo một codebase · D-043 phân hệ · D-044 chấm công ở máy quầy |
| Nguồn | [SRS](../03-analysis/SRS.md) (NFR-01 → NFR-16, C-06 → C-08), [Module Catalog](../05-system/module-catalog.md), [ERD](../05-system/erd.dbml), [State machine](../05-system/state-machines.md), [Sequence](../05-system/sequence-diagrams.md), [Permission Matrix](../03-analysis/permission-matrix.md) |
| Đi kèm | [ADR](../adr/README.md) (DOC-31) · [openapi.yaml](openapi.yaml) (DOC-30, bản phác) · DOC-32 Security, DOC-33 Deployment làm sau |

## 1. Đọc nhanh

- **Client:** một codebase Expo chạy ba kiểu: web máy quầy (Edge toàn màn hình), web quản trị, app nhân viên iOS / Android.
- **Backend:** API Gateway + **5 service** Spring Boot: `identity`, `commerce`, `workforce`, `payroll`, `notification`.
- **Dữ liệu:** một cụm PostgreSQL, **mỗi service một schema** và một user DB riêng; ảnh chấm công ở kho đối tượng S3 / MinIO.
- **Giao tiếp:** REST đồng bộ khi cần câu trả lời ngay; sự kiện RabbitMQ qua **transactional outbox** khi chỉ cần báo cho bên khác biết.
- **Điểm quan trọng nhất:** bán hàng, trừ tồn và ghi tiền két nằm **cùng một service** để là một giao dịch DB. Không có saga ở luồng tiền.

![Hình 45 — Kiến trúc tổng thể Bloomie](images/fig-45-hla-containers.svg)

## 2. Mục tiêu kiến trúc

Thứ tự ưu tiên khi hai mục tiêu xung đột:

| # | Mục tiêu | Vì sao | NFR / ràng buộc |
|---|---|---|---|
| 1 | **Đúng tiền, đúng tồn** | Lỗi ở đây làm mất tiền thật và mất niềm tin của Chủ | NFR-03, NFR-04, SI-1 → SI-5 |
| 2 | **Một người làm kịp Mức 1 trước 12/01/2027** | Hạn cứng (D-043) | C-07 |
| 3 | **Thể hiện kiến trúc phân tán** | Mục tiêu học tập của PO (D-022) | C-06 |
| 4 | Nhanh ở quầy | Khách đứng chờ | NFR-01, NFR-02 |
| 5 | Riêng tư lương và ảnh | Dữ liệu cá nhân | NFR-07, NFR-08, C-08 |

Mục tiêu 1 và 2 thắng mục tiêu 3: vì vậy chọn 5 service theo nhóm dữ liệu chứ không 15 service theo phân hệ.

## 3. Thành phần

| Thành phần | Công nghệ (đề xuất) | Trách nhiệm | ADR |
|---|---|---|---|
| Client | Expo SDK + React Native + TypeScript, Expo Router; thư viện UI xem ADR-001 | Ba bộ màn hình theo vai trò và thiết bị (sitemap DOC-19) | ADR-001 |
| API Gateway | Spring Cloud Gateway | Một địa chỉ cho client; kiểm JWT / token thiết bị; giới hạn tần suất; gắn correlation id; định tuyến `/api/{service}/…` | ADR-002, ADR-005 |
| identity-service | Spring Boot 3, Java 21 | M01 Nền tảng (đăng nhập, vai trò, cửa hàng và kho tổng, máy quầy, mã qua email, cài đặt, nhật ký), M02 Nhân sự | ADR-002 |
| commerce-service | Spring Boot 3, Java 21 | M03 Hàng hóa, M04 Mua hàng, M05 Kho, M06 Khách hàng, M07 Bán tại quầy, M08 Đơn website, M09 Ca thu ngân, M16 Website cho khách, M14 dashboard Mức 1 | ADR-002 |
| workforce-service | Spring Boot 3, Java 21 | M10 Lịch ca, M11 Chấm công, M12 Việc theo ca, yêu cầu và duyệt | ADR-002 |
| payroll-service | Spring Boot 3, Java 21 | M13 Lương: chính sách, bảng lương, phiếu lương, tạm ứng, phản hồi | ADR-002 |
| notification-service | Spring Boot 3, Java 21 | M15: hộp thư trong app, gửi Expo Push; chỉ nghe sự kiện | ADR-002, ADR-003 |
| Message broker | RabbitMQ | Chuyển sự kiện nghiệp vụ | ADR-003 |
| Database | PostgreSQL 16, Flyway migration theo service | Lưu dữ liệu, mỗi service một schema | ADR-004 |
| Lưu ảnh | MinIO (demo) / S3-compatible | Ảnh webcam chấm công, URL ký hạn | NFR-08 |
| Push | Expo Push Service | Gửi thông báo tới app | SRS mục 6 |

Phía client, một app Expo chia bốn nhóm route theo kiểu dùng (ADR-001, D-089):

![Hình 49 — Một codebase Expo, bốn nhóm route](images/fig-49-expo-route-groups.svg)

## 4. Chia phân hệ vào service

![Hình 46 — Chia 16 phân hệ vào 5 service](images/fig-46-module-to-service.svg)

Quy tắc chia: **dữ liệu phải đổi cùng lúc thì ở cùng service.** Hai service chỉ cần đọc của nhau, hoặc chấp nhận trễ vài giây, thì tách được.

| Service | Bảng ERD sở hữu (DOC-25) | Lý do ghép |
|---|---|---|
| identity | store, branch, store_terminal, app_user, role, role_permission, user_role, setting, audit_log, email_code, employee | Ai được làm gì ở đâu. Hồ sơ nhân viên đi cùng tài khoản (một người, một danh tính) |
| commerce | category, category_commission, brand, product, product_media, product_variant, stock_lot, stock_balance, stock_movement, cost_layer, supplier, purchase_order(_line), goods_receipt(_line), customer, cash_shift, cash_discrepancy_case, cash_discrepancy_check, sales_order(_line), sales_line_cost, payment, sales_return(_line); website: web_account, web_code, customer_address, cart, cart_item, wishlist_item, restock_request, shipping_area, promo_code, promo_use, product_review, booking | Bán = trừ tồn theo lô FEFO + ghi tiền két + tích điểm khách. Nhận hàng = tăng tồn + tạo đợt giá vốn. Đơn website giữ và trừ tồn kho tổng. Tách ra là phải bù trừ (saga) cho từng đơn |
| workforce | shift_template, weekly_schedule, shift_availability, shift_assignment, attendance_record, attendance_adjustment, timesheet_period, timesheet_confirmation, task_template, task | Lịch, lượt chấm, chỉnh công và kỳ công cùng xoay quanh ca làm; chốt kỳ khóa cả ba |
| payroll | salary_policy, advance_request, payroll_run, payslip, payslip_item, payslip_feedback, compensation | Dữ liệu nhạy cảm nhất, quyền riêng (chỉ Chủ và chủ phiếu — DOC-16) |
| notification | notification | Không có nghiệp vụ; lỗi gửi không làm hỏng giao dịch nào |

**Ranh giới schema (DQ-6, đã áp vào ERD v2.0):** bảng `notification` chuyển từ nhóm *platform* sang schema `notification`; khóa ngoại giữa hai schema khác nhau (ví dụ `sales_order.sales_employee_id → employee`, `sales_order.branch_id → branch`, `cash_shift.attendance_id → attendance_record`) thành **tham chiếu theo ID, không có FOREIGN KEY** — mỗi service tự kiểm khi nhận dữ liệu. DOC-25 ghi rõ từng cột.

**Báo cáo (M14):** Mức 1 chỉ có dashboard đọc trong commerce-service (doanh thu, tồn, cảnh báo). Báo cáo chi phí lương Mức 2 cần dữ liệu của payroll → khi đó tách `report-service` nghe sự kiện và giữ bảng tổng hợp riêng.

## 5. Giao tiếp giữa service

### 5.1 REST đồng bộ — chỉ ba chỗ

| Gọi | Được gọi | Khi nào | Nếu bên kia lỗi |
|---|---|---|---|
| commerce | workforce | Mở ca thu ngân: hỏi người này đã vào ca làm chưa (SD-03 bước 3) | Báo "không kiểm tra được giờ vào ca", không cho mở ca; Quản lý mở thay bằng PIN (*đề xuất*) |
| payroll | workforce | Tính lương: lấy kỳ công đã chốt (SD-04) | Không tính; bảng lương giữ trạng thái trước đó |
| payroll | commerce | Tính lương: lấy doanh số theo người tư vấn trong kỳ (SD-04) | Như trên |

Payroll **kéo** dữ liệu khi tính và lưu bản chụp vào dòng lương. Không nghe sự kiện bán hàng, nên sửa / trả hàng sau khi khóa lương không làm lệch phiếu đã phát (BR-14).

Mọi lời gọi giữa service có timeout 3 giây, thử lại tối đa 2 lần cho GET, gắn correlation id và token dịch vụ (ADR-005).

### 5.2 Sự kiện — báo cho bên khác biết

![Hình 47 — Transactional outbox](images/fig-47-outbox-events.svg)

| Sự kiện | Phát từ | Ai nghe (Mức 1) | Dùng để |
|---|---|---|---|
| `SalesOrderPaid` | commerce | notification (nếu tồn xuống dưới ngưỡng → `LowStockDetected`) | Cảnh báo, dashboard |
| `LowStockDetected`, `NearExpiryDetected` | commerce | notification | Báo Quản lý nơi đó |
| `CashShiftClosed` (có chênh lệch) | commerce | notification | Báo Quản lý kiểm tra lệch két (BR-20) |
| `SchedulePublished`, `ScheduleChanged` | workforce | notification | Báo nhân viên lịch tuần (BR-30) |
| `AttendancePhotoMissing`, `LateRepeated` | workforce | notification | Báo Quản lý thiếu ảnh (D-044), đi muộn đủ số lần trong tháng (BR-18) |
| `RequestSubmitted`, `RequestDecided` | workforce, payroll | notification | Duyệt chỉnh công, đổi ca, tạm ứng |
| `TimesheetPeriodClosed` | workforce | notification | Báo Chủ có thể tính lương |
| `PayrollApproved`, `PayslipPublished` | payroll | notification | Nhân viên xem phiếu lương |
| `EmployeeDeactivated` | identity | workforce, commerce | Bỏ khỏi lịch tương lai, không cho chọn ở máy quầy |
| `AuditRecorded` | mọi service | identity | Gom nhật ký FR-SYS-13 vào một chỗ (chỉ thêm, không sửa) |

Quy tắc chi tiết: ADR-003.

## 6. Dữ liệu

- Một cụm PostgreSQL 16; schema `identity`, `commerce`, `workforce`, `payroll`, `notification`. Mỗi service có user DB chỉ được quyền trên schema của mình (ADR-004).
- Không truy vấn chéo schema. Cần dữ liệu của service khác thì gọi API hoặc giữ bản sao nhỏ nhận qua sự kiện (ví dụ tên nhân viên để in hóa đơn).
- Tiền là `bigint` VND; thời gian lưu `timestamptz`, tính ca theo Asia/Ho_Chi_Minh (NFR-03, NFR-12).
- Ràng buộc chống sai: SI-1 → SI-5 trong [state-machines.md](../05-system/state-machines.md) mục 8; khóa lạc quan bằng cột `version` cho đơn, ca, phiếu (ST-4).
- Sao lưu: `pg_dump` hằng ngày, giữ 7 bản (NFR-05). Một cụm nên một lần sao lưu đủ cả 5 schema.

## 7. Bảo mật (tóm tắt — chi tiết DOC-32)

![Hình 48 — Xác thực](images/fig-48-auth.svg)

- Ba loại danh tính: **người dùng** (mật khẩu → JWT), **máy quầy** (token thiết bị cấp khi Chủ đăng ký máy ở W-98), **người đứng ở quầy** (PIN trên máy đã đăng ký).
- Gateway kiểm chữ ký và hạn token; service kiểm vai trò + chi nhánh theo Permission Matrix DOC-16 ở từng API.
- Khóa ký JWT, mật khẩu DB, khóa MinIO chỉ ở biến môi trường / secret store; **không nằm trong repo** (AGENTS.md).
- Chi tiết: ADR-005.

## 8. Triển khai (tóm tắt — chi tiết DOC-33)

| Môi trường | Cách chạy | Ghi chú |
|---|---|---|
| Máy dev | `docker compose up`: PostgreSQL, RabbitMQ, MinIO; service chạy trong IDE; Expo `npx expo start` | Seed dữ liệu giả lập DOC-38 |
| Demo / Gate 2 | Docker Compose trên một máy chủ ảo (VPS) + HTTPS | Nơi thuê và chi phí: PO chọn ở DOC-33 |
| App | Expo Go khi demo; EAS Build khi cần file cài | Không đưa lên store ở Mức 1 |

Cấu trúc repo dự kiến (khi PO cho phép tạo code): `frontend` (Expo, đã có từ 24/12/2026), `services/{gateway,identity,commerce,workforce,payroll,notification}`, `libs/common-events` (định nghĩa sự kiện dùng chung), `deploy/compose`.

## 9. NFR được đáp ứng ở đâu

| NFR | Cách kiến trúc đáp ứng |
|---|---|
| NFR-01 hiệu năng | Tìm hàng trong commerce, có chỉ mục `sku`, `barcode`, tên không dấu; 600 SKU nằm gọn trong bộ nhớ đệm phía client của W-10 |
| NFR-03, NFR-04 đúng / đồng thời | Một giao dịch trong commerce; `SELECT … FOR UPDATE` trên `stock_balance`; khóa lạc quan; Idempotency-Key (API-2) |
| NFR-05 sẵn sàng | Một cụm DB, sao lưu hằng ngày; service khởi động lại tự động (Compose `restart: always`) |
| NFR-06 mất mạng | Client giữ giỏ, gửi lại với cùng Idempotency-Key |
| NFR-07, NFR-08 bảo mật / riêng tư | ADR-005; ảnh ở MinIO với URL ký hạn; payroll schema riêng |
| NFR-14 bảo trì | Mỗi service có OpenAPI riêng, gộp ở gateway; CI chạy test mỗi pull request |
| NFR-15 quan sát | Correlation id từ gateway; log JSON; `/actuator/health` |

## 10. Rủi ro kiến trúc

| Mã | Rủi ro | Giảm thiểu |
|---|---|---|
| AR-1 | 5 service + gateway + broker là nhiều phần phải dựng cho một người | Dựng khung (skeleton) chung một lần ở Sprint 1; mỗi service cùng cấu trúc thư mục; Compose một lệnh |
| AR-2 | Lỗi mạng giữa commerce và workforce chặn mở ca thu ngân | Chỉ một lời gọi; Quản lý mở thay bằng PIN (*đề xuất*, cần PO duyệt cùng ADR-002) |
| AR-3 | Sự kiện bị xử lý hai lần → gửi thông báo trùng | Bảng `processed_event` ở bên nhận (ADR-003) |
| AR-4 | Không kịp CP2 31/12 | Thứ tự code: identity → commerce (bán quầy) → workforce (chấm công) → payroll → notification; CP2 đo tốc độ, nếu chậm thì gộp notification vào workforce (phương án lùi, giữ ranh giới package để tách lại sau) |

## 11. Đã chốt

| Mã | Câu hỏi | Chốt |
|---|---|---|
| ADR-001 → 005 | Duyệt 5 ADR (xem [docs/adr](../adr/README.md)) | Đã duyệt cả bộ |
| DQ-6 | Sửa ERD theo ranh giới schema (mục 4) | Đã sửa ở DOC-25 v2.0 ngày 24/12/2026 |
| AR-2 | Khi workforce lỗi, Quản lý được mở ca thu ngân bằng PIN? | Có, ghi nhật ký và đánh dấu "mở không kiểm giờ vào ca" |
