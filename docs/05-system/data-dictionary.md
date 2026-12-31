# DOC-25 — ERD + Data Dictionary (Từ điển dữ liệu)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-25 |
| Phiên bản | v2.3 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** Mô hình **logic**; kiểu chi tiết, index hiệu năng, migration chốt ở DOC-28 / ADR khi kiến trúc được duyệt |
| File nguồn | [erd.dbml](erd.dbml) — dán vào dbdiagram.io để xem tương tác. Phần bảng dưới **tự sinh** từ file này, sửa dbml rồi sinh lại, không sửa tay |
| Nguồn nghiệp vụ | DOC-12 v1.9, DOC-15, DOC-16, module-catalog.md, D-043 (PostgreSQL) |

## 1. Đọc ERD thế nào

**ERD** (Entity Relationship Diagram) là bản vẽ các **bảng dữ liệu** và cách chúng nối với nhau. Mỗi bảng là một loại "thứ" cửa hàng cần nhớ (sản phẩm, đơn hàng, lượt chấm công…). Dòng có mũi tên là **khóa ngoại**: ví dụ mỗi `sales_order_line` (dòng hàng trong đơn) trỏ về đúng một `sales_order` và một `product_variant`.

![ERD Bloomie](images/fig-40-erd.svg)

*Hình 40 — 66 bảng chia theo 5 schema. Bảng trung tâm: `employee` (ca, công, lương, doanh số đều quy về người), `product_variant` (SKU), `sales_order`, `app_user`; `store_terminal` là máy chấm công ở quầy (D-044).*

## 2. Quy ước chung

| Quy ước | Nội dung | Lý do |
|---|---|---|
| Khóa chính | `uuid` (trừ sổ ghi chỉ thêm dùng `bigserial`) | Sinh được ở app khi mất mạng ngắn; không lộ số lượng |
| Tiền | `bigint`, đơn vị **đồng**, không số lẻ | Tránh sai số số thực; VNĐ không có xu |
| Thời gian | `timestamptz` lưu UTC, hiển thị giờ Việt Nam | Đúng khi có chi nhánh / máy chủ khác múi giờ |
| Chi nhánh | Mọi bảng nghiệp vụ có `branch_id` | 3 cửa hàng và 1 kho tổng, mỗi nơi một dòng trong `branch` (D-065) |
| Không xóa cứng | Dữ liệu đã phát sinh giao dịch chỉ **ẩn / ngừng** | Giữ lịch sử công, lương, doanh số |
| Dấu vết | Sửa dữ liệu nhạy cảm ghi `audit_log` (cũ → mới, ai, lý do) | NFR-B4, chỉnh công, lương |
| Khác schema | Chỉ lưu `uuid`, không có FOREIGN KEY; service tự kiểm khi ghi | ADR-004, DQ-6 |
| Trạng thái | Cột `status` dạng chữ hoa, tập giá trị ghi ở cột Ghi chú | Khớp state machine DOC-26 (T019) |

## 3. Bất biến dữ liệu quan trọng

Đây là các điều **luôn phải đúng** trong cơ sở dữ liệu; code và test phải giữ chúng.

| # | Bất biến | Quy tắc | Bảng |
|---|---|---|---|
| I-1 | `stock_balance.on_hand` = tổng `stock_movement.qty` của số dư đó, và ≥ 0 | BR-05, BR-06 | stock_balance, stock_movement |
| I-13 | Tổng `cost_layer.qty_left` của một nơi × SKU × lô = tổng `on_hand` tương ứng; bán trừ đợt cũ nhất trước | BR-41 | cost_layer, sales_line_cost |
| I-14 | `reserved` = tổng số lượng của đơn HELD và đơn website NEW, PACKING có `stock_held` | BR-43, BR-45 | stock_balance, sales_order |
| I-2 | Tồn khả dụng = `on_hand − reserved` (chỉ vị trí SALE, lô còn hạn) ≥ 0; giữ và trừ trong **một giao dịch** có khóa | BR-06, NFR-B3 | stock_balance |
| I-3 | Hàng ngành COSMETIC luôn có `lot_id`; lô `expiry_date` < hôm nay không bán được | BR-02, BR-03 | stock_lot, sales_line_cost |
| I-4 | `goods_receipt` CONFIRMED không sửa; SL nhập kho = `received_qty − rejected_qty` | BR-25, BR-27 | goods_receipt(_line) |
| I-5 | Một máy (`terminal_id`) chỉ một `cash_shift` chưa CLOSED; ca thu ngân trỏ tới lượt chấm vào ca của thu ngân | BR-07, D-040 | cash_shift |
| I-6 | Đơn POS PAID có đúng một `payment` CONFIRMED, bằng `total` | US-POS-03, BR-39 | sales_order, payment |
| I-7 | `attendance_record` luôn gắn một `shift_assignment` thuộc lịch PUBLISHED, và lượt chấm luôn từ một `store_terminal` chưa thu hồi của đúng chi nhánh | BR-31, BR-09, D-044 | attendance_record, store_terminal |
| I-8 | Kỳ công CLOSED không nhận `attendance_adjustment` mới | BR-32 | timesheet_period |
| I-15 | Kỳ công chỉ CLOSED khi mọi `timesheet_confirmation` của kỳ có `confirmed_at` | BR-44 | timesheet_period, timesheet_confirmation |
| I-9 | `payroll_run` chỉ tạo khi kỳ công của **mọi nơi** trong tháng đã CLOSED; LOCKED thì `payslip`, `payslip_item` không sửa | BR-14 | payroll_run, payslip |
| I-10 | Không có `payslip_item.kind` = PENALTY; tổng COMPENSATION ≤ 30% lương thực trả, mỗi dòng có `doc_no`; `compensation.deducted + self_pay = total` | C-01, C-02, BR-22 | payslip_item, compensation |
| I-11 | Hoa hồng kỳ ≥ 0; giảm do trả hàng tính vào kỳ `sales_return.returned_at` | BR-11 | sales_return, payslip_item |
| I-12 | Tổng `amount` các phiếu trả DONE của một đơn ≤ `total` của đơn; `refund_status` = REFUNDED chỉ khi hàng đã kiểm | BR-37, BR-38 | sales_return, sales_order |
| I-16 | Mỗi đơn tối đa một mã DISCOUNT và một mã FREESHIP; mỗi khách mỗi mã một lần (trừ lượt đã trả) | BR-46 | promo_use |
| I-17 | Đơn WEBSITE luôn thuộc nơi `kind = WAREHOUSE` và không có `sales_employee_id` | BR-42, BR-16 | sales_order |

## 4. Tổng hợp theo phân hệ

| Phân hệ | Schema | Bảng |
|---|---|---|
| M01 Nền tảng | identity | store, branch, store_terminal, app_user, role, role_permission, user_role, setting, audit_log, email_code |
| M15 Thông báo | notification | notification |
| M02 Nhân sự | identity | employee |
| M03 Hàng hóa | commerce | category, category_commission, brand, product, product_media, product_variant |
| M05 Kho | commerce | stock_lot, stock_balance, stock_movement, cost_layer |
| M04 Mua hàng | commerce | supplier, purchase_order, purchase_order_line, goods_receipt, goods_receipt_line |
| M06 Khách hàng | commerce | customer |
| M07 → M09 Bán hàng, đơn website, ca thu ngân | commerce | cash_shift, cash_discrepancy_case, cash_discrepancy_check, sales_order, sales_order_line, sales_line_cost, payment, sales_return, sales_return_line |
| M10 → M11 Ca làm, chấm công | workforce | shift_template, weekly_schedule, shift_availability, shift_assignment, attendance_record, attendance_adjustment, timesheet_period, timesheet_confirmation |
| M12 Công việc | workforce | task_template, task |
| M13 Lương | payroll | salary_policy, advance_request, payroll_run, payslip, payslip_item, payslip_feedback, compensation |
| M16 Website cho khách | commerce | web_account, web_code, customer_address, cart, cart_item, wishlist_item, restock_request, shipping_area, promo_code, promo_use, product_review, booking |

**Chưa có bảng (ngoài Must hoặc chờ quyết):** kiểm kê, điều chỉnh tồn, trả NCC (INV-04 → INV-08, Should); M14 Báo cáo đọc từ bảng giao dịch, chưa cần bảng tổng hợp riêng; M15 Tích hợp (Won't bản đầu). Đơn website dùng chung `sales_order` với đơn quầy, phân biệt bằng `channel` (D-066).

## 5. Câu hỏi đã chốt

| # | Câu hỏi | Chốt 24/12/2026 |
|---|---|---|
| DQ-1 | Đơn website và đơn quầy chung một bảng hay hai bảng? | Chung `sales_order` (D-066) |
| DQ-2 | Ảnh webcam chấm công lưu ở đâu, giữ bao lâu? | Object storage, URL ký hạn ngắn; tự xóa sau **60 ngày** (D-070) |
| DQ-3 | Giá vốn tính thế nào? | Theo từng đợt nhập ở từng nơi, bảng `cost_layer`; giá nhập một món là giá chung cho mọi nơi (D-067) |
| DQ-4 | Ca thu ngân có trạng thái đang đếm két không? | Có, `CLOSING`; ca gắn `terminal_id` (D-069) |
| DQ-5 | Phiếu nhận có trạng thái chờ Quản lý không? | Không. Người nhận xác nhận là xong (D-068) |
| DQ-6 | Quan hệ giữa hai schema? | Chỉ lưu mã, không khóa ngoại |

## 6. Từ điển dữ liệu theo bảng

*Tự sinh từ erd.dbml ngày 24/12/2026.*

### M01 Nền tảng

Schema `identity`.

#### `store`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| name | varchar(120) | bắt buộc |  |
| created_at | timestamptz | bắt buộc |  |

#### `branch`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| name | varchar(120) | bắt buộc | Cửa hàng 1, 2, 3 hoặc Kho tổng |
| kind | varchar(10) | bắt buộc | STORE \| WAREHOUSE — kho tổng chỉ bán qua website, không có quầy (BR-42) |
| address | text |  |  |
| is_active | boolean | bắt buộc, mặc định true |  |

#### `store_terminal`

Máy tính cảm ứng ở quầy chạy bản web toàn màn hình (D-044). Chỉ máy đã đăng ký mới chấm công được

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| name | varchar(60) | bắt buộc | Vd: Máy quầy 1 |
| device_token_hash | text | bắt buộc, duy nhất | Mã thiết bị cấp khi Chủ / Quản lý đăng ký máy |
| can_clock_in | boolean | bắt buộc, mặc định true | Máy chấm công (BR-09, D-044) |
| registered_by | uuid | bắt buộc, FK → `app_user` |  |
| registered_at | timestamptz | bắt buộc |  |
| revoked_at | timestamptz |  | Thu hồi khi máy hỏng / mất |

#### `app_user`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| phone | varchar(15) | bắt buộc, duy nhất |  |
| email | varchar(120) | bắt buộc, duy nhất | Bắt buộc, nhận mã lấy lại mật khẩu (D-072) |
| password_hash | text | bắt buộc | Băm, không lưu bản rõ (US-SYS-01) |
| failed_login_count | smallint | bắt buộc, mặc định 0 |  |
| locked_until | timestamptz |  | Khóa tạm 15 phút sau 5 lần sai |
| status | varchar(20) | bắt buộc | active \| locked \| disabled |
| must_set_password | boolean | bắt buộc, mặc định `false` | Đang dùng mật khẩu tạm, phải tự đặt mật khẩu khi đăng nhập (D-080) |

#### `role`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| code | varchar(30) | bắt buộc | OWNER \| MANAGER \| STAFF (D-068) |
| name | varchar(60) | bắt buộc |  |
| is_system | boolean | bắt buộc, mặc định false |  |

*Chỉ mục:* (store_id, code) duy nhất

#### `role_permission`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| role_id | uuid | FK → `role` |  |
| permission_code | varchar(60) |  | Mã dòng DOC-16, vd POS.SELL, PAY.APPROVE |
| scope | varchar(10) | bắt buộc | ALL \| OWN (Q2) |

*Chỉ mục:* (role_id, permission_code) khóa chính

#### `user_role`

Một người có thể là Quản lý ở nơi này và Nhân viên ở nơi khác

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| user_id | uuid | FK → `app_user` |  |
| role_id | uuid | FK → `role` |  |
| branch_id | uuid | FK → `branch` |  |

*Chỉ mục:* (user_id, role_id, branch_id) khóa chính

#### `setting`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| store_id | uuid | FK → `store` | Mỗi mức dùng chung cho cả Bloomie |
| key | varchar(60) |  | discount_threshold_pct, near_expiry_days, receiving_min_days, cash_diff_threshold, late_grace_min, late_alert_count, early_checkin_min, advance_cap_pct, ot_weekday_pct … |
| value | jsonb | bắt buộc |  |
| updated_by | uuid | FK → `app_user` |  |
| updated_at | timestamptz | bắt buộc |  |

*Chỉ mục:* (store_id, key) khóa chính

#### `audit_log`

Chỉ thêm, không sửa / xóa (NFR-B4)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigserial | PK |  |
| branch_id | uuid | FK → `branch` |  |
| actor_id | uuid | FK → `app_user` |  |
| entity | varchar(40) | bắt buộc |  |
| entity_id | uuid | bắt buộc |  |
| action | varchar(30) | bắt buộc |  |
| old_value | jsonb |  |  |
| new_value | jsonb |  |  |
| reason | text |  |  |
| at | timestamptz | bắt buộc |  |

#### `email_code`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| user_id | uuid | bắt buộc, FK → `app_user` |  |
| code_hash | text | bắt buộc | Mã 6 số, lưu băm (D-072) |
| expires_at | timestamptz | bắt buộc |  |
| attempts | smallint | bắt buộc, mặc định 0 |  |
| used_at | timestamptz |  |  |

### M15 Thông báo

Schema `notification`.

#### `notification`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| user_id | uuid | bắt buộc, ID của `app_user` (khác schema, không FK) |  |
| type | varchar(40) | bắt buộc |  |
| title | varchar(160) | bắt buộc |  |
| deep_link | varchar(200) |  | Màn mở khi bấm (sitemap N3) |
| read_at | timestamptz |  |  |
| created_at | timestamptz | bắt buộc |  |

Bảng kỹ thuật `processed_event` (không tính trong 66 bảng) giữ mã các sự kiện đã nhận, nhận trùng thì bỏ qua (ADR-003).

### M02 Nhân sự

Schema `identity`.

#### `employee`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| user_id | uuid | duy nhất, FK → `app_user` |  |
| branch_id | uuid | bắt buộc, FK → `branch` | Nơi làm chính; vẫn được xếp ca ở nơi khác (D-065) |
| code | varchar(10) | bắt buộc, duy nhất | Mã nhân viên NV001, NV002… hiện trên thẻ và danh sách (D-079) |
| full_name | varchar(120) | bắt buộc |  |
| employment_type | varchar(10) | bắt buộc | FULL_TIME \| PART_TIME (A-02) |
| start_date | date | bắt buộc |  |
| end_date | date | không trước `start_date` | Ngày nghỉ việc (FR-HR-02) |
| status | varchar(15) | bắt buộc | working \| left |
| pin_hmac | char(64) | duy nhất | Mã PIN 6 số ở máy quầy, lưu HMAC-SHA256 với khóa bí mật của server để tìm được người theo mã và không ai trùng ai (D-078) |

### M03 Hàng hóa

Schema `commerce`.

#### `category`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) |  |
| industry | varchar(10) | bắt buộc | FASHION \| COSMETIC \| ACCESSORY — COSMETIC bắt buộc lô / HSD (BR-02) |
| name | varchar(80) | bắt buộc |  |
| is_hidden | boolean | bắt buộc, mặc định false | Không xóa cứng khi đã có sản phẩm |

#### `category_commission`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| category_id | uuid | FK → `category` |  |
| effective_from | date |  |  |
| rate_pct | numeric(5,2) | bắt buộc | BR-11 |

*Chỉ mục:* (category_id, effective_from) khóa chính

#### `brand`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) |  |
| name | varchar(80) | bắt buộc |  |

#### `product`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| category_id | uuid | bắt buộc, FK → `category` |  |
| brand_id | uuid | FK → `brand` |  |
| name | varchar(160) | bắt buộc |  |
| status | varchar(15) | bắt buộc | active \| hidden |
| web_enabled | boolean | bắt buộc, mặc định false | Đang bán trên website; bật được khi có ảnh (WEB-13) |
| web_slug | varchar(180) | duy nhất |  |
| web_description | text |  |  |
| web_name | varchar(160) |  | Tên hiện trên website, trống thì dùng `name` |
| web_is_new | boolean | bắt buộc, mặc định false | Gắn nhãn Mới |
| web_reviews_on | boolean | bắt buộc, mặc định true | Cho khách đánh giá |
| was_price | bigint |  | Giá gạch ngang, chỉ để hiện |
| web_details | jsonb | bắt buộc, mặc định trống | Nhóm trên website và các dòng thông tin sản phẩm |

#### `product_media`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| product_id | uuid | bắt buộc, FK → `product` |  |
| color | varchar(30) |  | Ảnh theo màu, trống = ảnh chung |
| url | text | bắt buộc |  |
| sort | smallint | bắt buộc, mặc định 0 |  |

#### `product_variant`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| product_id | uuid | bắt buộc, FK → `product` |  |
| sku | varchar(40) | bắt buộc, duy nhất | BR-01 |
| barcode | varchar(40) | duy nhất |  |
| size | varchar(10) |  |  |
| color | varchar(30) |  |  |
| volume | varchar(20) |  | Mỹ phẩm: 30 ml, 50 ml |
| sale_price | bigint | bắt buộc | > 0 |
| min_stock | int | mặc định 0 | Ngưỡng sắp hết (INV-03) |

### M05 Kho

Schema `commerce`.

#### `stock_lot`

Chỉ cho hàng COSMETIC (BR-02). FEFO chọn lô expiry_date nhỏ nhất còn hạn (BR-03)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_no | varchar(40) | bắt buộc |  |
| expiry_date | date | bắt buộc |  |

*Chỉ mục:* (variant_id, lot_no) duy nhất

#### `stock_balance`

Khả dụng = on_hand − reserved (chỉ location SALE, lô còn hạn)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_id | uuid | FK → `stock_lot` |  |
| location | varchar(10) | bắt buộc | SALE \| TESTER (BR-21: tester không cộng vào khả dụng) |
| on_hand | int | bắt buộc, mặc định 0 | Tồn thực, ≥ 0 |
| reserved | int | bắt buộc, mặc định 0 | Giữ cho đơn chờ tại quầy và đơn website (BR-06, BR-43, BR-45) |
| version | int | bắt buộc, mặc định 0 | Khóa lạc quan chống bán trùng (NFR-B3) |

*Chỉ mục:* (branch_id, variant_id, lot_id, location) duy nhất

#### `stock_movement`

Sổ cái tồn: chỉ thêm; on_hand luôn bằng tổng qty

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigserial | PK |  |
| balance_id | uuid | bắt buộc, FK → `stock_balance` |  |
| type | varchar(20) | bắt buộc | RECEIVE \| SALE \| WEB_SHIP \| RETURN \| ADJUST \| TO_TESTER |
| qty | int | bắt buộc | + nhập, − xuất |
| ref_type | varchar(30) |  |  |
| ref_id | uuid |  |  |
| at | timestamptz | bắt buộc |  |

#### `cost_layer`

Đợt giá vốn (BR-41, D-067): áo nào tính lãi áo đó

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_id | uuid | FK → `stock_lot` | Chỉ mỹ phẩm |
| receipt_line_id | uuid | FK → `goods_receipt_line` | Trống = tồn đầu kỳ |
| unit_cost | bigint | bắt buộc | Giá nhập của đợt này. Quản lý sửa giá trên phiếu thì số này đổi theo (D-091) |
| qty_in | int | bắt buộc |  |
| qty_left | int | bắt buộc | ≥ 0; bán thì trừ đợt received_at cũ nhất trước |
| received_at | timestamptz | bắt buộc |  |

### M04 Mua hàng

Schema `commerce`.

#### `supplier`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) |  |
| name | varchar(160) | bắt buộc |  |
| phone | varchar(15) |  |  |
| contact | varchar(80) |  | Người liên hệ |
| industry | varchar(20) |  | FASHION \| COSMETIC \| ACCESSORY. API bắt buộc |
| address | varchar(200) |  |  |
| active | boolean | bắt buộc, mặc định true | Ngừng dùng thì không chọn được cho đơn mới, đơn cũ vẫn còn |

#### `purchase_order`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| supplier_id | uuid | bắt buộc, FK → `supplier` |  |
| code | varchar(20) | bắt buộc, duy nhất |  |
| status | varchar(20) | bắt buộc | DRAFT \| SENT \| RECEIVED \| CANCELLED (BR-23) |
| cancel_reason | text |  |  |
| reorder_of | uuid | FK → `purchase_order` | Đơn đặt lại phần thiếu của đơn cũ |
| ordered_on | date | bắt buộc | Ngày đặt |
| expected_on | date |  | Dự kiến về |
| note | varchar(300) |  | Ghi chú cho nhà cung cấp |

#### `purchase_order_line`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| po_id | uuid | bắt buộc, FK → `purchase_order` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| ordered_qty | int | bắt buộc | Không sửa khi nhận (BR-23) |
| received_qty | int | bắt buộc, mặc định 0 | Lấy từ phiếu nhận; khác ordered_qty vẫn là xong đơn (D-068) |
| unit_price | bigint | bắt buộc |  |

#### `goods_receipt`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| code | varchar(20) | bắt buộc, duy nhất | PN-0001, máy tự đánh số |
| po_id | uuid | duy nhất, FK → `purchase_order` | NULL = nhận không có đơn, phải ghi lý do (BR-28) |
| supplier_id | uuid | bắt buộc, FK → `supplier` |  |
| status | varchar(15) | bắt buộc | DRAFT \| CONFIRMED (khóa, BR-27) |
| no_po_reason | text |  |  |
| received_by | uuid | bắt buộc, ID của `app_user` (khác schema, không FK) | Ai trong ca cũng nhận được (BR-24) |
| deliverer_name | varchar(80) |  | Người giao đã đồng ý số lượng |
| received_at | timestamptz |  |  |

#### `goods_receipt_line`

SL nhập kho = received_qty − rejected_qty (BR-25). Lô hết hạn: rejected tự động (BR-29)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| receipt_id | uuid | bắt buộc, FK → `goods_receipt` |  |
| po_line_id | uuid | FK → `purchase_order_line` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_no | varchar(40) |  |  |
| expiry_date | date |  |  |
| received_qty | int | bắt buộc |  |
| rejected_qty | int | bắt buộc, mặc định 0 | ≤ received_qty |
| reject_reason | varchar(20) |  | DAMAGED \| WRONG_ITEM \| EXPIRED \| NEAR_EXPIRY \| OVER_ORDER |
| unit_cost | bigint | bắt buộc |  |
| price_diff | boolean | bắt buộc, mặc định false | BR-27: đánh dấu, không chặn |
| decision | varchar(10) |  | ACCEPT \| REJECT: người nhận chọn khi thừa, ngoài đơn, hạn dùng ngắn (BR-24, BR-26) |

### M06 Khách hàng

Schema `commerce`.

#### `customer`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) |  |
| phone | varchar(15) | duy nhất |  |
| name | varchar(120) |  |  |
| email | varchar(120) |  |  |

### M07 → M09 Bán hàng, đơn website, ca thu ngân

Schema `commerce`.

#### `cash_shift`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| terminal_id | uuid | bắt buộc, ID của `store_terminal` (khác schema, không FK) | Mỗi máy một ca chưa đóng (DQ-4, SI-1) |
| cashier_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| attendance_id | uuid | bắt buộc, ID của `attendance_record` (khác schema, không FK) | Phải đã vào ca làm (BR-07, D-040) |
| opened_at | timestamptz | bắt buộc |  |
| opening_cash | bigint | bắt buộc |  |
| closed_at | timestamptz |  |  |
| expected_cash | bigint |  |  |
| counted_cash | bigint |  |  |
| difference | bigint |  | counted − expected |
| cash_left | bigint |  | Tiền để lại két cho ca sau, 950.000đ – 1.050.000đ (BR-40) |
| cash_deposited | bigint |  | Tiền nộp; counted_cash = cash_left + cash_deposited |
| float_approved_by | uuid | ID của `employee` (khác schema, không FK) | Quản lý quyết định khi để lại ngoài mức (BR-40) |
| diff_reason | text |  | Bắt buộc khi ≠ 0 (BR-15) |
| handover_to | uuid | ID của `employee` (khác schema, không FK) | Quản lý nhận bàn giao và đóng thay (BR-36) |
| status | varchar(10) | bắt buộc | OPEN \| CLOSING \| CLOSED — CLOSING: đang đếm két, không bán (D-069) |

#### `cash_discrepancy_case`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| cash_shift_id | uuid | bắt buộc, duy nhất, FK → `cash_shift` |  |
| amount | bigint | bắt buộc | Âm = thiếu, dương = thừa; tạo khi difference ≠ 0 (D-012, D-056) |
| status | varchar(10) | bắt buộc | PENDING \| CHECKING \| CLOSED — không tự trừ lương (BR-20) |
| conclusion | varchar(20) |  | Thiếu: STORE_BEARS \| FOUND \| COMPENSATE · Thừa: OTHER_INCOME \| MISSING_SALE \| RETURNED |
| conclusion_note | text |  |  |
| concluded_by | uuid | ID của `employee` (khác schema, không FK) | Khác cash_shift.cashier_id |
| concluded_at | timestamptz |  |  |

#### `cash_discrepancy_check`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| case_id | uuid | bắt buộc, FK → `cash_discrepancy_case` |  |
| source | varchar(20) | bắt buộc | OPENING_CASH \| CASH_SALES \| TRANSFER \| RETURN_VOID \| OTHER_CASH \| RECOUNT \| CAMERA \| OTHER |
| recorded_amount | bigint |  | Bloomie điền sẵn; trống với RECOUNT, CAMERA, OTHER |
| checked_amount | bigint |  | Quản lý ghi sau khi xem |
| note | text |  |  |
| checked_by | uuid | ID của `employee` (khác schema, không FK) |  |
| checked_at | timestamptz |  |  |

#### `sales_order`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| code | varchar(20) | bắt buộc, duy nhất |  |
| channel | varchar(10) | bắt buộc | POS \| WEBSITE (D-066) |
| status | varchar(15) | bắt buộc | POS: HELD \| PAID · Website: NEW \| PACKING \| SHIPPING \| COMPLETED \| CANCELLED \| RETURNED |
| customer_id | uuid | FK → `customer` |  |
| cash_shift_id | uuid | FK → `cash_shift` | Bắt buộc với POS |
| sales_employee_id | uuid | ID của `employee` (khác schema, không FK) | Người tư vấn; bắt buộc với POS, trống với WEBSITE (BR-11, BR-16) |
| subtotal | bigint | bắt buộc |  |
| discount | bigint | bắt buộc, mặc định 0 |  |
| discount_approved_by | uuid | ID của `employee` (khác schema, không FK) | Khi > ngưỡng (BR-08); mất hiệu lực khi giỏ đổi (D-034) |
| shipping_fee | bigint | mặc định 0 | Không tính doanh thu (A-01) |
| shipping_discount | bigint | mặc định 0 | Phần freeship |
| total | bigint | bắt buộc |  |
| ship_name | varchar(120) |  |  |
| ship_phone | varchar(15) |  |  |
| contact_email | varchar(120) |  |  |
| ship_address | text |  |  |
| area_id | uuid | FK → `shipping_area` |  |
| tracking_no | varchar(40) |  |  |
| stock_held | boolean | bắt buộc, mặc định false | Đơn chuyển khoản chưa trả thì chưa giữ hàng (BR-45) |
| cancel_reason | text |  |  |
| completed_at | timestamptz |  | Mốc ghi doanh thu / hoa hồng |
| created_at | timestamptz |  | Lúc khách đặt trên website |
| account_id | uuid | FK → `web_account` | Khách đăng nhập lúc đặt, hoặc tra đúng mã đơn kèm SĐT |
| request_id | uuid | duy nhất | Khách bấm hai lần vẫn chỉ một đơn |
| note | varchar(300) |  | Khách dặn khi giao |
| ship_province | varchar(40) |  |  |
| ship_ward | varchar(80) |  |  |
| carrier | varchar(60) |  | Đơn vị vận chuyển |
| paid_at | timestamptz |  | Lúc nhận được tiền |
| promo_min | bigint |  | Mức đơn tối thiểu của mã đã dùng, để tính tiền hoàn (BR-37) |
| sold_out | varchar(200) |  | Món hết hàng lúc tiền về |
| restocked_at | timestamptz |  | Lúc đếm xong hàng giao hụt |
| restock_note | varchar(300) |  |  |
| refund_reference | varchar(40) |  | Mã giao dịch trả tiền khi hủy đơn đã trả |
| refunded_at | timestamptz |  |  |
| refunded_by | uuid | ID của `app_user` (khác schema, không FK) |  |

#### `sales_order_line`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| order_id | uuid | bắt buộc, FK → `sales_order` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| qty | int | bắt buộc |  |
| unit_price | bigint | bắt buộc |  |
| line_discount | bigint | bắt buộc, mặc định 0 |  |
| order_discount_share | bigint | bắt buộc, mặc định 0 | Phần giảm cả đơn chia cho dòng này, ghi lúc bán; dùng khi hoàn tiền (BR-37) |
| cost_total | bigint |  | Tổng giá vốn của dòng, cộng từ sales_line_cost lúc xuất hàng |
| position | smallint | bắt buộc, mặc định 0 | Thứ tự món trong đơn |

#### `sales_line_cost`

Một dòng bán có thể lấy từ nhiều đợt hoặc nhiều lô (BR-41, BR-03)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| order_line_id | uuid | bắt buộc, FK → `sales_order_line` |  |
| layer_id | uuid | bắt buộc, FK → `cost_layer` | Đợt đã xuất; hàng trả về lại đúng đợt này |
| qty | int | bắt buộc |  |
| unit_cost | bigint | bắt buộc |  |
| returned_qty | int | bắt buộc, mặc định 0 | Đã nhập lại kho; ≤ `qty` |

#### `payment`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| order_id | uuid | bắt buộc, FK → `sales_order` |  |
| cash_shift_id | uuid | FK → `cash_shift` |  |
| method | varchar(10) | bắt buộc | CASH \| QR \| CARD \| EWALLET \| COD — mỗi đơn quầy một cách (BR-39) |
| amount | bigint | bắt buộc |  |
| status | varchar(10) | bắt buộc | PENDING \| CONFIRMED \| FAILED — chưa CONFIRMED thì không hoàn tất đơn |
| reference | varchar(40) |  | Mã giao dịch của máy quẹt thẻ, ví, ngân hàng |
| confirmed_by | uuid | ID của `employee` (khác schema, không FK) | Người bấm Đã nhận tiền với chuyển khoản (D-069) |

#### `sales_return`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| code | varchar(20) | bắt buộc, duy nhất | Ví dụ TH-0039 |
| order_id | uuid | bắt buộc, FK → `sales_order` | Hóa đơn gốc |
| place | varchar(10) | bắt buộc | COUNTER \| ONLINE — nơi lập phiếu |
| kind | varchar(10) | bắt buộc | REFUND \| EXCHANGE |
| reason | varchar(20) | bắt buộc | CHANGE_MIND \| NOT_FIT \| DEFECT \| WRONG_ITEM |
| status | varchar(20) | bắt buộc | DRAFT \| PENDING \| NEED_INFO \| AWAITING_GOODS \| INSPECTING \| AWAITING_REFUND \| DONE \| REJECTED \| CANCELLED |
| amount | bigint | bắt buộc | Tiền hoàn theo BR-37; âm = khách trả thêm khi đổi món đắt hơn |
| refund_method | varchar(10) |  | Cách khách trả phần chênh khi đổi món đắt hơn. Tiền hoàn luôn chuyển khoản (BR-38) |
| refund_bank | varchar(80) |  | Ngân hàng của khách; bắt buộc khi amount > 0 |
| refund_account_no | varchar(20) |  | Số tài khoản của khách. Dữ liệu cá nhân: chỉ Quản lý, Chủ xem đủ; nhân viên thấy 4 số cuối |
| refund_account_name | varchar(120) |  | Tên chủ tài khoản |
| refund_status | varchar(12) | bắt buộc | NOT_DUE \| WAITING \| PROCESSING \| REFUNDED \| FAILED |
| refund_reference | varchar(40) |  | Mã giao dịch hoàn |
| cash_shift_id | uuid | FK → `cash_shift` | Ca đang mở lúc thu thêm phần chênh bằng tiền mặt |
| created_by | uuid | ID của `employee` (khác schema, không FK) | Trống khi khách tự gửi trên website |
| approved_by | uuid | ID của `employee` (khác schema, không FK) | Quản lý hoặc Chủ, khác created_by (BR-38, D-085) |
| decision_note | text |  | Bắt buộc khi từ chối |
| returned_at | timestamptz |  | Lúc hoàn tất; ngày trừ doanh thu và kỳ giảm hoa hồng (BR-11) |
| created_at | timestamptz |  |  |
| way | varchar(10) |  | STORE \| CARRIER — khách mang tới hay gửi về |
| photos | uuid[] | bắt buộc, mặc định trống | Mã ảnh khách gửi, tối đa 3 |
| receive_branch_id | uuid | ID của `branch` (khác schema, không FK) | Nơi nhận hàng trả |
| refunded_by | uuid | ID của `app_user` (khác schema, không FK) | Người bấm Đã chuyển |

#### `sales_return_line`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| return_id | uuid | bắt buộc, FK → `sales_return` |  |
| order_line_id | uuid | bắt buộc, FK → `sales_order_line` |  |
| qty | int | bắt buộc | Cộng dồn các phiếu ≤ số đã mua |
| refund_amount | bigint | bắt buộc | Phần tiền hoàn của dòng này, cơ sở giảm hoa hồng |
| exchange_variant_id | uuid | FK → `product_variant` | Món đổi sang, khi kind = EXCHANGE |
| stock_destination | varchar(20) |  | SALEABLE \| RETURN_SUPPLIER \| HOLD \| DISPOSE — chọn lúc kiểm hàng |

### M10 → M11 Ca làm, chấm công

Schema `workforce`.

#### `shift_template`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| name | varchar(30) | bắt buộc | Sáng \| Chiều \| tên ca ngắn |
| kind | varchar(5) | bắt buộc | MAIN \| SHORT (D-053) |
| start_time | time | bắt buộc |  |
| end_time | time | bắt buộc | > start_time, cùng ngày (D-050) |
| headcount_weekday | smallint |  | ≥ 1, chỉ ca MAIN (BR-35) |
| headcount_weekend | smallint |  | ≥ 1, chỉ ca MAIN (BR-35) |
| active | boolean | bắt buộc, mặc định true | Bỏ ca mẫu thì ẩn, lịch cũ vẫn giữ tên ca |

*Chỉ mục:* (branch_id, tên không phân biệt hoa thường) duy nhất trong các ca đang dùng

#### `weekly_schedule`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| week_start | date | bắt buộc |  |
| status | varchar(12) | bắt buộc | DRAFT \| PUBLISHED |
| understaff_reason | text |  | Bắt buộc khi công bố còn ca thiếu (BR-30) |
| published_at | timestamptz |  |  |

*Chỉ mục:* (branch_id, week_start) duy nhất

#### `shift_availability`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| work_date | date | bắt buộc |  |
| start_time | time | bắt buộc |  |
| end_time | time | bắt buộc | Cách start_time ít nhất 4 tiếng (BR-34) |

*Chỉ mục:* (employee_id, work_date) duy nhất

#### `shift_assignment`

Không chồng giờ cho cùng nhân viên (US-SHF-02 AC3)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| schedule_id | uuid | bắt buộc, FK → `weekly_schedule` |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| work_date | date | bắt buộc |  |
| template_id | uuid | FK → `shift_template` | Trống khi nhập giờ riêng |
| start_time | time | bắt buộc | Giờ được xếp, dùng để chấm công (BR-10) |
| end_time | time | bắt buộc | Bán thời gian: dài 4–8 tiếng (BR-34) |

Bảng kỹ thuật `shift_change` (không tính trong 66 bảng) giữ ca trước khi đổi của lịch đã công bố, ai đổi, lúc nào, người bị đổi đã xem hay đã báo bận chưa (D-092). M-10 đọc từ đây để hiện dòng "Vừa đổi".

#### `attendance_record`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| assignment_id | uuid | bắt buộc, duy nhất, FK → `shift_assignment` | Phải có ca đã công bố (BR-31) |
| check_in_at | timestamptz |  |  |
| check_in_terminal_id | uuid | ID của `store_terminal` (khác schema, không FK) | Máy chấm công đã đăng ký (BR-09) |
| check_in_photo_url | text |  | Ảnh webcam, tự xóa sau 60 ngày (D-070); NULL = thiếu ảnh hoặc đã xóa |
| check_out_at | timestamptz |  |  |
| check_out_terminal_id | uuid | ID của `store_terminal` (khác schema, không FK) |  |
| check_out_photo_url | text |  |  |
| photo_missing | boolean | bắt buộc, mặc định false | Webcam lỗi → gắn cờ, báo Quản lý (D-044) |
| late_min | int | mặc định 0 |  |
| early_leave_min | int | mặc định 0 |  |
| worked_min | int |  | BR-10, theo phút |
| approved_ot_min | int | mặc định 0 | Làm thêm đã duyệt (BR-17) |
| overtime_status | varchar(10) |  | APPROVED \| REJECTED. NULL = chưa ai quyết. Ở lại từ 15 phút mới cần quyết (D-094) |
| overtime_by | uuid | ID của `employee` (khác schema, không FK) | Quản lý, hoặc Chủ với giờ của Quản lý |
| overtime_at | timestamptz |  |  |
| overtime_note | text |  | Bắt buộc khi từ chối |

Ảnh chấm công đang nằm ở bảng kỹ thuật `attendance_photo` (không tính trong 66 bảng), tự xóa theo số ngày trong Cài đặt. Hai cột `photo_url` ghi đường dẫn tới ảnh, xóa ảnh thì về trống. Có chỗ chứa ảnh riêng thì chuyển sang đó.

#### `attendance_adjustment`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| attendance_id | uuid | bắt buộc, FK → `attendance_record` |  |
| requested_by | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| field | varchar(10) | bắt buộc | CHECK_IN \| CHECK_OUT |
| old_value | timestamptz |  |  |
| new_value | timestamptz | bắt buộc |  |
| reason | text | bắt buộc |  |
| requested_at | timestamptz | bắt buộc | Giờ gửi |
| status | varchar(12) | bắt buộc | PENDING \| APPROVED \| REJECTED \| REPLACED. REPLACED: đã gửi yêu cầu khác cho cùng lượt chấm |
| reviewed_by | uuid | ID của `employee` (khác schema, không FK) | ≠ requested_by (Q4); yêu cầu của Quản lý do Chủ duyệt (D-070) |
| review_note | text |  |  |
| reviewed_at | timestamptz |  |  |

#### `timesheet_period`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| month | date | bắt buộc | Ngày 1 của tháng |
| status | varchar(10) | bắt buộc | OPEN \| CLOSED (BR-32) |
| closed_by | uuid | ID của `employee` (khác schema, không FK) |  |
| closed_at | timestamptz |  |  |

*Chỉ mục:* (branch_id, month) duy nhất

#### `timesheet_confirmation`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| period_id | uuid | bắt buộc, FK → `timesheet_period` |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| worked_min | int | bắt buộc | Dòng được tạo khi Quản lý gửi bảng công (D-076). Giờ công lúc gửi, lúc xác nhận; đổi thì phải xác nhận lại |
| overtime_min | int | bắt buộc, mặc định 0 | Giờ làm thêm lúc gửi, lúc xác nhận; đổi thì phải xác nhận lại |
| sent_at | timestamptz | bắt buộc | Quản lý xác nhận thay được sau 2 ngày kể từ lúc này |
| confirmed_at | timestamptz |  | NULL = chưa xác nhận, chưa chốt được kỳ (BR-44) |
| confirmed_by | uuid | ID của `employee` (khác schema, không FK) | Khác employee_id khi Quản lý xác nhận thay |
| substitute_reason | text |  | Bắt buộc khi Quản lý xác nhận thay |

*Chỉ mục:* (period_id, employee_id) duy nhất

### M12 Công việc

Schema `workforce`.

#### `task_template`

Việc mẫu để giao nhanh; hệ thống không tự giao (BR-33)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| content | varchar(160) | bắt buộc |  |
| suggested_part | varchar(10) |  | START \| DURING \| END — nên làm đầu / trong / cuối ca |
| photo_required | boolean | bắt buộc, mặc định false |  |
| active | boolean | bắt buộc, mặc định true |  |

#### `task`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) |  |
| assignee_id | uuid | ID của `employee` (khác schema, không FK) | Một việc một người; trống = chưa có người làm (BR-33) |
| shift_assignment_id | uuid | FK → `shift_assignment` | Ca của người làm; trống khi lịch đổi |
| work_date | date | bắt buộc |  |
| title | varchar(160) | bắt buộc |  |
| note | varchar(300) | bắt buộc, mặc định trống | Người giao dặn thêm |
| due_at | timestamptz | bắt buộc |  |
| photo_required | boolean | bắt buộc, mặc định false |  |
| repeat_group | uuid |  | Các việc tạo từ một lần giao lặp lại |
| status | varchar(10) | bắt buộc | TODO \| DONE \| MISSED \| CANCELLED |
| done_at | timestamptz |  |  |
| photo_url | text |  |  |
| return_note | text |  | Lý do khi Quản lý trả lại việc |
| created_by | uuid | bắt buộc, ID của `app_user` (khác schema, không FK) | Người giao |

Ảnh xác nhận đang nằm ở bảng kỹ thuật `task_photo` (không tính trong 66 bảng), `photo_url` chưa dùng. Có chỗ chứa ảnh riêng thì chuyển sang đó.

### M13 Lương

Schema `payroll`.

#### `salary_policy`

Không có cột phạt (C-01)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| effective_from | date | bắt buộc | Ngày 1 của tháng sau; dòng đầu tiên của người mới là ngày vào làm (BR-12, D-082) |
| pay_type | varchar(10) | bắt buộc | HOURLY \| DAILY \| MONTHLY (A-02) |
| rate | bigint | bắt buộc |  |
| allowance | bigint | bắt buộc, mặc định 0 |  |
| ot_weekday_pct | smallint | bắt buộc, mặc định 150 | ≥ 150 (BR-17) |
| ot_weekend_pct | smallint | bắt buộc, mặc định 200 |  |
| ot_holiday_pct | smallint | bắt buộc, mặc định 300 |  |
| attendance_bonus | bigint | bắt buộc, mặc định 0 | Mặc định tắt (BR-19) |

#### `advance_request`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| month | date | bắt buộc |  |
| amount | bigint | bắt buộc | Cộng dồn ≤ trần % công đã làm (BR-13, D-042) |
| status | varchar(10) | bắt buộc | PENDING \| APPROVED \| REJECTED \| PAID |
| approved_by | uuid | ID của `employee` (khác schema, không FK) |  |

#### `payroll_run`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) |  |
| month | date | bắt buộc | Một bảng cho cả cửa hàng; chỉ tạo khi kỳ công của mọi nơi đã CLOSED (D-065) |
| status | varchar(10) | bắt buộc | DRAFT \| LOCKED \| PAID (BR-14) |
| locked_by | uuid | ID của `employee` (khác schema, không FK) |  |
| locked_at | timestamptz |  | Khóa là chốt hẳn, không mở lại (BR-14) |
| paid_at | timestamptz |  |  |

*Chỉ mục:* (store_id, month) duy nhất

#### `payslip`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| payroll_run_id | uuid | bắt buộc, FK → `payroll_run` |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| worked_min | int | bắt buộc |  |
| net_pay | bigint | bắt buộc | BR-12 |
| status | varchar(12) | bắt buộc | ISSUED \| CONFIRMED \| DISPUTED |

*Chỉ mục:* (payroll_run_id, employee_id) duy nhất

#### `payslip_item`

Tổng COMPENSATION ≤ 30% lương thực trả (C-02)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| payslip_id | uuid | bắt buộc, FK → `payslip` |  |
| kind | varchar(15) | bắt buộc | BASE \| OVERTIME \| ALLOWANCE \| COMMISSION \| BONUS \| ADVANCE \| COMPENSATION \| ADJUSTMENT — không có PENALTY (C-01) |
| amount | bigint | bắt buộc | Khấu trừ là số âm |
| doc_no | varchar(40) |  | Bắt buộc với COMPENSATION (BR-22) |
| note | text |  |  |

#### `payslip_feedback`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| payslip_id | uuid | bắt buộc, FK → `payslip` |  |
| message | text | bắt buộc |  |
| reply | text |  |  |
| replied_by | uuid | ID của `employee` (khác schema, không FK) |  |

#### `compensation`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, ID của `employee` (khác schema, không FK) |  |
| doc_no | varchar(40) | bắt buộc, duy nhất | Số biên bản có chữ ký nhân viên (BR-22) |
| month | date | bắt buộc |  |
| total | bigint | bắt buộc |  |
| deducted | bigint | bắt buộc | ≤ 30% lương thực trả của tháng |
| self_pay | bigint | bắt buộc, mặc định 0 | total − deducted, nhân viên tự nộp (D-071) |
| self_pay_due | date |  | Chậm nhất ngày nhận lương |
| self_paid_at | timestamptz |  |  |

### M16 Website cho khách

Schema `commerce`.

#### `web_account`

Tách khỏi app_user: khách không bao giờ vào được trang quản trị (WEB-08)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| customer_id | uuid | bắt buộc, duy nhất, FK → `customer` |  |
| email | varchar(120) | bắt buộc, duy nhất |  |
| password_hash | text | bắt buộc |  |
| email_verified_at | timestamptz |  |  |
| deleted_at | timestamptz |  | Khách xóa tài khoản: ẩn thông tin cá nhân, giữ đơn hàng |
| phone | varchar(15) |  | Để điền sẵn khi đặt hàng, chưa xác thực |
| size | varchar(10) |  |  |
| shoe | varchar(10) |  |  |
| skin | varchar(40) |  | Loại da |
| news | boolean | bắt buộc, mặc định false | Đồng ý nhận tin khuyến mãi |
| created_at | timestamptz |  |  |

#### `web_code`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| account_id | uuid | bắt buộc, FK → `web_account` |  |
| purpose | varchar(10) | bắt buộc | VERIFY \| RESET |
| code_hash | text | bắt buộc |  |
| expires_at | timestamptz | bắt buộc |  |
| used_at | timestamptz |  |  |

#### `customer_address`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| customer_id | uuid | bắt buộc, FK → `customer` |  |
| receiver_name | varchar(120) | bắt buộc |  |
| phone | varchar(15) | bắt buộc |  |
| area_id | uuid | FK → `shipping_area` | Chưa dùng, phí giao tính theo tỉnh |
| detail | text | bắt buộc |  |
| is_default | boolean | bắt buộc, mặc định false |  |
| province | varchar(40) | bắt buộc |  |
| ward | varchar(80) | bắt buộc |  |

#### `cart`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| account_id | uuid | FK → `web_account` | Trống khi khách chưa đăng nhập |
| guest_token | varchar(64) | duy nhất |  |
| updated_at | timestamptz | bắt buộc |  |

#### `cart_item`

Giỏ website không giữ hàng

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| cart_id | uuid | FK → `cart` |  |
| variant_id | uuid | FK → `product_variant` |  |
| qty | int | bắt buộc |  |

*Chỉ mục:* (cart_id, variant_id) khóa chính

#### `wishlist_item`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| account_id | uuid | FK → `web_account` |  |
| product_id | uuid | FK → `product` |  |
| created_at | timestamptz | bắt buộc |  |

*Chỉ mục:* (account_id, product_id) khóa chính

#### `restock_request`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| email | varchar(120) | bắt buộc |  |
| notified_at | timestamptz |  |  |

#### `shipping_area`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| name | varchar(80) | bắt buộc | Vd: Hà Nội, Tỉnh khác |
| fee | bigint | bắt buộc |  |
| is_active | boolean | bắt buộc, mặc định true |  |

#### `promo_code`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| code | varchar(30) | bắt buộc |  |
| kind | varchar(10) | bắt buộc | DISCOUNT \| FREESHIP — mỗi đơn tối đa một mã mỗi loại (BR-46) |
| percent | numeric(5,2) |  |  |
| amount | bigint |  | Có percent thì đây là mức giảm tối đa |
| min_order | bigint | bắt buộc, mặc định 0 |  |
| starts_at | timestamptz | bắt buộc |  |
| ends_at | timestamptz | bắt buộc |  |
| max_uses | int |  |  |
| is_active | boolean | bắt buộc, mặc định true |  |
| store_id | uuid | bắt buộc, ID của `store` (khác schema, không FK) | Mã chỉ cần khác nhau trong một cửa hàng |
| industries | varchar(10)[] | bắt buộc, mặc định trống | Trống là mọi ngành |

*Chỉ mục:* (store_id, code) duy nhất

#### `promo_use`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| promo_id | uuid | bắt buộc, FK → `promo_code` |  |
| order_id | uuid | bắt buộc, FK → `sales_order` |  |
| customer_id | uuid | bắt buộc, FK → `customer` |  |
| released_at | timestamptz |  | Đơn hủy trước khi giao thì trả lượt (BR-46, giả định) |

#### `product_review`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| product_id | uuid | bắt buộc, FK → `product` |  |
| order_line_id | uuid | duy nhất, FK → `sales_order_line` | Chỉ khách đã nhận món mới viết được. Trống ở bài mẫu |
| rating | smallint | bắt buộc | 1 → 5 |
| content | text |  |  |
| status | varchar(10) | bắt buộc | VISIBLE \| HIDDEN — hiện ngay khi gửi (D-073) |
| hidden_reason | text |  |  |
| reply | text |  |  |
| replied_by | uuid | ID của `employee` (khác schema, không FK) |  |
| created_at | timestamptz | bắt buộc |  |
| author | varchar(120) | bắt buộc | Tên hiện công khai |
| variant_name | varchar(80) | bắt buộc, mặc định trống |  |
| photos | uuid[] | bắt buộc, mặc định trống | Tối đa 3 ảnh |

#### `booking`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, ID của `branch` (khác schema, không FK) | Một trong 3 cửa hàng, không có kho tổng |
| service | varchar(10) | bắt buộc | SKIN \| STYLING |
| customer_name | varchar(120) | bắt buộc |  |
| phone | varchar(15) | bắt buộc |  |
| email | varchar(120) |  |  |
| starts_at | timestamptz | bắt buộc |  |
| status | varchar(10) | bắt buộc | BOOKED \| DONE \| CANCELLED \| NO_SHOW |
| note | text |  |  |
| account_id | uuid | FK → `web_account` | Có đăng nhập thì tự đổi, hủy lịch được |
| assignee_id | uuid | ID của `app_user` (khác schema, không FK) | Người đón khách |
| assignee_name | varchar(120) |  |  |
| created_at | timestamptz |  |  |

#### Bảng kỹ thuật của website

Các bảng này chỉ để hệ thống chạy, không tính trong 66 bảng:

| Bảng | Giữ gì |
|---|---|
| `stock_hold` | Hàng đang giữ cho từng dòng đơn hoặc dòng đổi món, theo đúng lô sẽ xuất |
| `web_event` | Các mốc của đơn website và phiếu đổi trả: ai làm, lúc nào, ghi chú |
| `web_session` | Phiên đăng nhập của khách, chỉ lưu bản băm của mã phiên |
| `web_attempt` | Đếm lượt thử để chặn dò mật khẩu, mã email và mã đơn; quá một ngày thì xóa |
| `web_photo` | Ảnh hàng, ảnh đánh giá, ảnh phiếu trả. Có chỗ chứa ảnh riêng thì chuyển sang đó |
| `web_message` | Lời nhắn của khách, đồng thời gửi vào hộp thư cửa hàng |
| `web_settings` | Cài đặt website (W-36) và trang chủ (W-35). Phí giao nằm ở đây, chưa dùng `shipping_area` |
| `booking_slot` | Số khách đón được ở mỗi giờ của từng cửa hàng, chưa đặt là 1 |
| `booking_block` | Khung giờ đang khóa và lý do |

Giỏ hàng đang nằm trên máy của khách, nên `cart` và `cart_item` chưa dùng.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 49 bảng, 11 bất biến, câu hỏi DQ-1 → DQ-3, hình 40 | PO |
| v1.1 | 16/12/2026 | D-044: thêm `store_terminal` (máy chấm công ở quầy), PIN trong `employee`; `attendance_record` bỏ tọa độ / Wi-Fi, thêm máy chấm công + ảnh webcam + cờ thiếu ảnh; `branch` bỏ Wi-Fi / tọa độ; I-7 mở rộng; 50 bảng | PO |
| v1.2 | 22/12/2026 | D-056: `cash_shift` bỏ `confirmed_by`; `cash_shortage_case` → `cash_discrepancy_case` (thiếu và thừa), thêm `cash_discrepancy_check`. D-055: bỏ 4 bảng checklist, thêm `task_template`, `task` gắn từng người và ca. 48 bảng | PO |
| v1.3 | 23/12/2026 | D-061: `payment` thêm thẻ, ví, mã giao dịch. D-062: `cash_shift` thêm tiền để lại két, tiền nộp. D-063: `sales_return`, `sales_return_line` thêm trạng thái phiếu, trạng thái tiền, nơi cất hàng; `sales_order_line` ghi phần giảm chia cho dòng; thêm I-12. Vẫn 48 bảng | PO |
| v2.0 | 24/12/2026 | D-065 → D-075: giá vốn theo đợt (`cost_layer`, `sales_line_cost`), kho tổng, xác nhận công, bồi thường tự nộp, mã email, 13 bảng website; schema theo service, bỏ khóa ngoại khác schema (66 bảng) | PO |
| v2.1 | 24/12/2026 | D-082: ghi rõ `salary_policy.effective_from`; không đổi cột | PO |
| v2.2 | 24/12/2026 | D-084: ghi rõ `sales_return.approved_by`; không đổi cột | PO |
| v2.3 | 24/12/2026 | D-085: `sales_return` thêm 3 cột tài khoản nhận tiền, đổi nghĩa `refund_method`, `cash_shift_id`, `approved_by` | PO |
| v2.4 | 25/12/2026 | T034, T036: `setting` theo cửa hàng (`store_id`) thay cho từng nơi. T067: `task` thêm `note`, `created_by` | PO |
| v2.5 | 25/12/2026 | T103 → T108: cột của website ở 10 bảng, 9 bảng kỹ thuật, mã giảm giá theo cửa hàng. Vẫn 66 bảng | PO |
