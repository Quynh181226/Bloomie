# DOC-25 — ERD + Data Dictionary (Từ điển dữ liệu)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-25 |
| Phiên bản | v1.3 |
| Ngày cập nhật | 23/12/2026 (D-061 → D-063) |
| Trạng thái | **Nháp chờ PO duyệt.** Mô hình **logic**; kiểu chi tiết, index hiệu năng, migration chốt ở DOC-28 / ADR khi kiến trúc được duyệt |
| File nguồn | [erd.dbml](erd.dbml) — dán vào dbdiagram.io để xem tương tác. Phần bảng dưới **tự sinh** từ file này, sửa dbml rồi sinh lại, không sửa tay |
| Nguồn nghiệp vụ | DOC-12 v1.4, DOC-15, DOC-16, module-catalog.md, D-043 (PostgreSQL) |

## 1. Đọc ERD thế nào

**ERD** (Entity Relationship Diagram) là bản vẽ các **bảng dữ liệu** và cách chúng nối với nhau. Mỗi bảng là một loại "thứ" cửa hàng cần nhớ (sản phẩm, đơn hàng, lượt chấm công…). Đường nối là **khóa ngoại**: ví dụ mỗi `sales_order_line` (dòng hàng trong đơn) trỏ về đúng một `sales_order` và một `product_variant`.

![ERD Bloomie](images/fig-40-erd.svg)

*Hình 40 — 48 bảng chia theo phân hệ. Bảng trung tâm: `employee` (ca, công, lương, doanh số đều quy về người), `product_variant` (SKU), `sales_order`, `app_user`; `store_terminal` là máy chấm công ở quầy (D-044).*

## 2. Quy ước chung

| Quy ước | Nội dung | Lý do |
|---|---|---|
| Khóa chính | `uuid` (trừ sổ ghi chỉ thêm dùng `bigserial`) | Sinh được ở app khi mất mạng ngắn; không lộ số lượng |
| Tiền | `bigint`, đơn vị **đồng**, không số lẻ | Tránh sai số số thực; VNĐ không có xu |
| Thời gian | `timestamptz` lưu UTC, hiển thị giờ Việt Nam | Đúng khi có chi nhánh / máy chủ khác múi giờ |
| Chi nhánh | Mọi bảng nghiệp vụ có `branch_id` | Sẵn đa chi nhánh (NFR-B6); bản đầu chỉ 1 |
| Không xóa cứng | Dữ liệu đã phát sinh giao dịch chỉ **ẩn / ngừng** | Giữ lịch sử công, lương, doanh số |
| Dấu vết | Sửa dữ liệu nhạy cảm ghi `audit_log` (cũ → mới, ai, lý do) | NFR-B4, chỉnh công, lương |
| Trạng thái | Cột `status` dạng chữ hoa, tập giá trị ghi ở cột Ghi chú | Khớp state machine DOC-26 (T019) |

## 3. Bất biến dữ liệu quan trọng

Đây là các điều **luôn phải đúng** trong cơ sở dữ liệu; code và test phải giữ chúng.

| # | Bất biến | Quy tắc | Bảng |
|---|---|---|---|
| I-1 | `stock_balance.on_hand` = tổng `stock_movement.qty` của số dư đó, và ≥ 0 | BR-05, BR-06 | stock_balance, stock_movement |
| I-2 | Tồn khả dụng = `on_hand − reserved` (chỉ vị trí SALE, lô còn hạn) ≥ 0; giữ và trừ trong **một giao dịch** có khóa | BR-06, NFR-B3 | stock_balance |
| I-3 | Hàng ngành COSMETIC luôn có `lot_id`; lô `expiry_date` < hôm nay không bán được | BR-02, BR-03 | stock_lot, sales_order_line |
| I-4 | `goods_receipt` CONFIRMED không sửa; SL nhập kho = `received_qty − rejected_qty` | BR-25, BR-27 | goods_receipt(_line) |
| I-5 | Một máy (`register_code`) chỉ một `cash_shift` OPEN; ca thu ngân trỏ tới lượt chấm vào ca của thu ngân | BR-07, D-040 | cash_shift |
| I-6 | Đơn POS PAID có đúng một `payment` CONFIRMED, bằng `total` | US-POS-03, BR-39 | sales_order, payment |
| I-7 | `attendance_record` luôn gắn một `shift_assignment` thuộc lịch PUBLISHED, và lượt chấm luôn từ một `store_terminal` chưa thu hồi của đúng chi nhánh | BR-31, BR-09, D-044 | attendance_record, store_terminal |
| I-8 | Kỳ công CLOSED không nhận `attendance_adjustment` mới | BR-32 | timesheet_period |
| I-9 | `payroll_run` chỉ tạo khi kỳ công CLOSED; LOCKED thì `payslip`, `payslip_item` không sửa | BR-14 | payroll_run, payslip |
| I-10 | Không có `payslip_item.kind` = PENALTY; tổng COMPENSATION ≤ 30% lương thực trả, mỗi dòng có `doc_no` | C-01, C-02, BR-22 | payslip_item |
| I-11 | Hoa hồng kỳ ≥ 0; giảm do trả hàng tính vào kỳ `sales_return.returned_at` | BR-11 | sales_return, payslip_item |
| I-12 | Tổng `amount` các phiếu trả DONE của một đơn ≤ `total` của đơn; `refund_status` = REFUNDED chỉ khi hàng đã kiểm | BR-37, BR-38 | sales_return, sales_order |

## 4. Tổng hợp theo phân hệ

| Phân hệ | Bảng |
|---|---|
| M01 Nền tảng | store, branch, store_terminal, app_user, role, role_permission, user_role, setting, audit_log, notification |
| M02 Nhân sự | employee |
| M03 Hàng hóa | category, category_commission, brand, product, product_variant |
| M05 Kho | stock_lot, stock_balance, stock_movement |
| M04 Mua hàng | supplier, purchase_order, purchase_order_line, goods_receipt, goods_receipt_line |
| M06 Khách hàng | customer |
| M07 → M09 Bán hàng | cash_shift, cash_discrepancy_case, cash_discrepancy_check, sales_order, sales_order_line, payment, sales_return, sales_return_line |
| M10 → M11 Ca làm, chấm công | shift_template, weekly_schedule, shift_availability, shift_assignment, attendance_record, attendance_adjustment, timesheet_period |
| M12 Công việc | task_template, task |
| M13 Lương | salary_policy, advance_request, payroll_run, payslip, payslip_item, payslip_feedback |

**Chưa có bảng (ngoài Must hoặc chờ quyết):** kiểm kê, điều chỉnh tồn, trả NCC (INV-04 → INV-08, Should); M14 Báo cáo đọc từ bảng giao dịch, chưa cần bảng tổng hợp riêng; M15 Tích hợp (Won't bản đầu). Đơn online dùng chung `sales_order` với POS, phân biệt bằng `channel` — **đề xuất thiết kế**, chốt ở ADR.

## 5. Câu hỏi mở (chờ PO / kiến trúc)

| # | Câu hỏi | Đề xuất |
|---|---|---|
| DQ-1 | Đơn online và POS chung một bảng hay hai bảng? | Chung `sales_order` (doanh số, hoa hồng, báo cáo đọc một chỗ) |
| DQ-2 | Ảnh webcam chấm công lưu ở đâu, giữ bao lâu? | Object storage, URL ký hạn ngắn; giữ 90 ngày rồi xóa — cần PO chốt vì là dữ liệu cá nhân |
| DQ-3 | Giá vốn bình quân theo cửa hàng hay theo chi nhánh? | Bản đầu một chi nhánh nên để ở `product_variant`; khi có chi nhánh 2 chuyển sang theo chi nhánh |

## 6. Từ điển dữ liệu theo bảng

*Tự sinh từ erd.dbml ngày 16/12/2026.*

### M01 Nền tảng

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
| name | varchar(120) | bắt buộc |  |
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
| email | varchar(120) | duy nhất |  |
| password_hash | text | bắt buộc | Băm, không lưu bản rõ (US-SYS-01) |
| failed_login_count | smallint | bắt buộc, mặc định 0 |  |
| locked_until | timestamptz |  | Khóa tạm 15 phút sau 5 lần sai |
| status | varchar(20) | bắt buộc | active \| locked \| disabled |

*Chỉ mục:* (120) duy nhất

#### `role`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| code | varchar(30) | bắt buộc | OWNER \| MANAGER \| CASHIER \| WAREHOUSE \| custom |
| name | varchar(60) | bắt buộc |  |
| is_system | boolean | bắt buộc, mặc định false |  |

*Chỉ mục:* (store_id, code) duy nhất

#### `role_permission`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| role_id | uuid | FK → `role` |  |
| permission_code | varchar(60) |  | Mã dòng DOC-16, vd POS.SELL, PAY.APPROVE |
| scope | varchar(10) | bắt buộc | ALL \| OWN (Q2) |

*Chỉ mục:* (role_id, permission_code) khóa chính ghép

#### `user_role`

Một người nhiều vai trò: quyền là hợp (Q3)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| user_id | uuid | FK → `app_user` |  |
| role_id | uuid | FK → `role` |  |
| branch_id | uuid | FK → `branch` |  |

*Chỉ mục:* (user_id, role_id, branch_id) khóa chính ghép

#### `setting`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| branch_id | uuid | FK → `branch` |  |
| key | varchar(60) |  | discount_threshold_pct, near_expiry_days, receiving_min_days, cash_diff_threshold, late_grace_min, late_alert_count, early_checkin_min, advance_cap_pct, ot_weekday_pct … |
| value | jsonb | bắt buộc |  |
| updated_by | uuid | FK → `app_user` |  |
| updated_at | timestamptz | bắt buộc |  |

*Chỉ mục:* (branch_id, key) khóa chính ghép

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

#### `notification`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| user_id | uuid | bắt buộc, FK → `app_user` |  |
| type | varchar(40) | bắt buộc |  |
| title | varchar(160) | bắt buộc |  |
| deep_link | varchar(200) |  | Màn mở khi bấm (sitemap N3) |
| read_at | timestamptz |  |  |
| created_at | timestamptz | bắt buộc |  |


### M02 Nhân sự

#### `employee`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| user_id | uuid | duy nhất, FK → `app_user` (1-1) |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| full_name | varchar(120) | bắt buộc |  |
| employment_type | varchar(10) | bắt buộc | FULL_TIME \| PART_TIME (A-02) |
| start_date | date | bắt buộc |  |
| status | varchar(15) | bắt buộc | working \| left |
| pin_hash | text |  | Mã PIN chấm công / vào nhanh máy quầy, lưu băm (D-044) |
| pin_failed_count | smallint | bắt buộc, mặc định 0 |  |
| pin_locked_until | timestamptz |  | Sai 5 lần liên tiếp khóa 15 phút |


### M03 Hàng hóa

#### `category`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| industry | varchar(10) | bắt buộc | FASHION \| COSMETIC — COSMETIC bắt buộc lô / HSD (BR-02) |
| name | varchar(80) | bắt buộc |  |
| is_hidden | boolean | bắt buộc, mặc định false | Không xóa cứng khi đã có sản phẩm |

#### `category_commission`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| category_id | uuid | FK → `category` |  |
| effective_from | date |  |  |
| rate_pct | numeric(5,2) | bắt buộc | BR-11 |

*Chỉ mục:* (category_id, effective_from) khóa chính ghép

#### `brand`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| name | varchar(80) | bắt buộc |  |

#### `product`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| category_id | uuid | bắt buộc, FK → `category` |  |
| brand_id | uuid | FK → `brand` |  |
| name | varchar(160) | bắt buộc |  |
| status | varchar(15) | bắt buộc | active \| hidden |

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
| avg_cost | bigint | bắt buộc, mặc định 0 | Giá vốn bình quân gia quyền (T03-5) |
| min_stock | int | mặc định 0 | Ngưỡng sắp hết (INV-03) |

*Chỉ mục:* (40) duy nhất


### M05 Kho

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
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_id | uuid | FK → `stock_lot` |  |
| location | varchar(10) | bắt buộc | SALE \| TESTER (BR-21: tester không cộng vào khả dụng) |
| on_hand | int | bắt buộc, mặc định 0 | Tồn thực, ≥ 0 |
| reserved | int | bắt buộc, mặc định 0 | Giữ cho đơn online (BR-06) |
| version | int | bắt buộc, mặc định 0 | Khóa lạc quan chống bán trùng (NFR-B3) |

*Chỉ mục:* (branch_id, variant_id, lot_id, location) duy nhất

#### `stock_movement`

Sổ cái tồn: chỉ thêm; on_hand luôn bằng tổng qty

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigserial | PK |  |
| balance_id | uuid | bắt buộc, FK → `stock_balance` |  |
| type | varchar(20) | bắt buộc | RECEIVE \| SALE \| ONLINE_SHIP \| RETURN \| ADJUST \| TO_TESTER |
| qty | int | bắt buộc | + nhập, − xuất |
| ref_type | varchar(30) |  |  |
| ref_id | uuid |  |  |
| at | timestamptz | bắt buộc |  |


### M04 Mua hàng

#### `supplier`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| name | varchar(160) | bắt buộc |  |
| phone | varchar(15) |  |  |

#### `purchase_order`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| supplier_id | uuid | bắt buộc, FK → `supplier` |  |
| code | varchar(20) | bắt buộc, duy nhất |  |
| status | varchar(20) | bắt buộc | DRAFT \| SENT \| PARTIAL \| RECEIVED \| CLOSED (BR-23) |
| close_reason | text |  |  |

#### `purchase_order_line`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| po_id | uuid | bắt buộc, FK → `purchase_order` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| ordered_qty | int | bắt buộc | Không sửa khi nhận (BR-23) |
| received_qty | int | bắt buộc, mặc định 0 |  |
| unit_price | bigint | bắt buộc |  |

#### `goods_receipt`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| po_id | uuid | FK → `purchase_order` | NULL = nhận không có đơn, cần duyệt (BR-28) |
| supplier_id | uuid | bắt buộc, FK → `supplier` |  |
| status | varchar(15) | bắt buộc | DRAFT \| CONFIRMED (khóa, BR-27) |
| no_po_reason | text |  |  |
| counted_by | uuid | FK → `employee` |  |
| confirmed_by | uuid | FK → `employee` |  |
| confirmed_at | timestamptz |  |  |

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
| decision | varchar(10) |  | ACCEPT \| REJECT cho điểm cần Quản lý quyết (BR-24, BR-26) |


### M06 Khách hàng

#### `customer`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| store_id | uuid | bắt buộc, FK → `store` |  |
| phone | varchar(15) | duy nhất |  |
| name | varchar(120) |  |  |

*Chỉ mục:* (15) duy nhất


### M07 · M08 · M09 Bán hàng, đơn online, ca thu ngân

#### `cash_shift`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| register_code | varchar(20) | bắt buộc | 1 máy / 1 ca mở (A-04) |
| cashier_id | uuid | bắt buộc, FK → `employee` |  |
| attendance_id | uuid | bắt buộc, FK → `attendance_record` | Phải đã vào ca làm (BR-07, D-040) |
| opened_at | timestamptz | bắt buộc |  |
| opening_cash | bigint | bắt buộc |  |
| closed_at | timestamptz |  |  |
| expected_cash | bigint |  |  |
| counted_cash | bigint |  |  |
| difference | bigint |  | counted − expected |
| cash_left | bigint |  | Tiền để lại két cho ca sau, 950.000đ – 1.050.000đ (BR-40) |
| cash_deposited | bigint |  | Tiền nộp; counted_cash = cash_left + cash_deposited |
| float_approved_by | uuid | FK → `employee` | Quản lý quyết định khi để lại ngoài mức (BR-40) |
| diff_reason | text |  | Bắt buộc khi ≠ 0 (BR-15) |
| handover_to | uuid | FK → `employee` | Quản lý nhận bàn giao và đóng thay (BR-36) |
| status | varchar(10) | bắt buộc | OPEN \| CLOSED |

#### `cash_discrepancy_case`

Mỗi ca lệch két một hồ sơ, thiếu hay thừa (BR-20, D-056). Mở lại hồ sơ đã chốt thì `audit_log` giữ lần chốt cũ và lý do.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| cash_shift_id | uuid | bắt buộc, duy nhất, FK → `cash_shift` (1-1) |  |
| amount | bigint | bắt buộc | Âm = thiếu, dương = thừa |
| status | varchar(10) | bắt buộc | PENDING \| CHECKING \| CLOSED — không tự trừ lương |
| conclusion | varchar(20) |  | Thiếu: STORE_BEARS \| FOUND \| COMPENSATE · Thừa: OTHER_INCOME \| MISSING_SALE \| RETURNED |
| conclusion_note | text |  |  |
| concluded_by | uuid | FK → `employee` | Khác `cash_shift.cashier_id` |
| concluded_at | timestamptz |  |  |

#### `cash_discrepancy_check`

Kết quả đối chiếu từng nguồn của một hồ sơ

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| case_id | uuid | bắt buộc, FK → `cash_discrepancy_case` |  |
| source | varchar(20) | bắt buộc | OPENING_CASH \| CASH_SALES \| TRANSFER \| RETURN_VOID \| OTHER_CASH \| RECOUNT \| CAMERA \| OTHER |
| recorded_amount | bigint |  | Bloomie điền sẵn; trống với RECOUNT, CAMERA, OTHER |
| checked_amount | bigint |  | Quản lý ghi sau khi xem |
| note | text |  |  |
| checked_by | uuid | FK → `employee` |  |
| checked_at | timestamptz |  |  |

#### `sales_order`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| code | varchar(20) | bắt buộc, duy nhất |  |
| channel | varchar(10) | bắt buộc | POS \| FACEBOOK \| ZALO \| OTHER |
| status | varchar(15) | bắt buộc | POS: HELD \| PAID · Online: NEW \| PACKING \| SHIPPING \| COMPLETED \| CANCELLED \| RETURNED |
| customer_id | uuid | FK → `customer` |  |
| cash_shift_id | uuid | FK → `cash_shift` | Bắt buộc với POS |
| sales_employee_id | uuid | bắt buộc, FK → `employee` | Người tư vấn (POS) / chốt đơn (online) — BR-11, BR-16 |
| subtotal | bigint | bắt buộc |  |
| discount | bigint | bắt buộc, mặc định 0 |  |
| discount_approved_by | uuid | FK → `employee` | Khi > ngưỡng (BR-08); mất hiệu lực khi giỏ đổi (D-034) |
| shipping_fee | bigint | mặc định 0 | Không tính doanh thu (A-01) |
| total | bigint | bắt buộc |  |
| ship_address | text |  |  |
| tracking_no | varchar(40) |  |  |
| completed_at | timestamptz |  | Mốc ghi doanh thu / hoa hồng |

#### `sales_order_line`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| order_id | uuid | bắt buộc, FK → `sales_order` |  |
| variant_id | uuid | bắt buộc, FK → `product_variant` |  |
| lot_id | uuid | FK → `stock_lot` | Lô FEFO đã xuất |
| qty | int | bắt buộc |  |
| unit_price | bigint | bắt buộc |  |
| line_discount | bigint | bắt buộc, mặc định 0 |  |
| order_discount_share | bigint | bắt buộc, mặc định 0 | Phần giảm cả đơn chia cho dòng này, ghi lúc bán; dùng khi hoàn tiền (BR-37) |
| unit_cost | bigint | bắt buộc | Giá vốn tại thời điểm bán |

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
| refund_method | varchar(10) |  | Đúng cách khách đã trả (BR-37) |
| refund_status | varchar(12) | bắt buộc | NOT_DUE \| WAITING \| PROCESSING \| REFUNDED \| FAILED |
| refund_reference | varchar(40) |  | Mã giao dịch hoàn |
| cash_shift_id | uuid | FK → `cash_shift` | Ca đang mở lúc hoàn tiền mặt (BR-38) |
| created_by | uuid | FK → `employee` | Trống khi khách tự gửi trên website |
| approved_by | uuid | FK → `employee` | Khác created_by; trên 500.000đ là Chủ (BR-38) |
| decision_note | text |  | Bắt buộc khi từ chối |
| returned_at | timestamptz |  | Lúc hoàn tất; ngày trừ doanh thu và kỳ giảm hoa hồng (BR-11) |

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


### M10 · M11 Ca làm, chấm công

#### `shift_template`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| name | varchar(30) | bắt buộc | Sáng \| Chiều \| tên ca ngắn |
| kind | varchar(5) | bắt buộc | MAIN \| SHORT (D-053) |
| start_time | time | bắt buộc |  |
| end_time | time | bắt buộc | > start_time, cùng ngày (D-050) |
| headcount_weekday | smallint |  | ≥ 1, chỉ ca MAIN (BR-35) |
| headcount_weekend | smallint |  | ≥ 1, chỉ ca MAIN (BR-35) |

#### `weekly_schedule`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| week_start | date | bắt buộc |  |
| status | varchar(12) | bắt buộc | DRAFT \| PUBLISHED |
| understaff_reason | text |  | Bắt buộc khi công bố còn ca thiếu (BR-30) |
| published_at | timestamptz |  |  |

*Chỉ mục:* (branch_id, week_start) duy nhất

#### `shift_availability`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, FK → `employee` |  |
| work_date | date | bắt buộc |  |
| start_time | time | bắt buộc | Đầu khung giờ rảnh |
| end_time | time | bắt buộc | Cách start_time ít nhất 4 tiếng (BR-34) |

*Chỉ mục:* (employee_id, work_date) duy nhất

#### `shift_assignment`

Không chồng giờ cho cùng nhân viên (US-SHF-02 AC3)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| schedule_id | uuid | bắt buộc, FK → `weekly_schedule` |  |
| employee_id | uuid | bắt buộc, FK → `employee` |  |
| work_date | date | bắt buộc |  |
| template_id | uuid | FK → `shift_template` | Trống khi nhập giờ riêng |
| start_time | time | bắt buộc | Giờ được xếp, dùng để chấm công (BR-10) |
| end_time | time | bắt buộc | Bán thời gian: dài 4–8 tiếng (BR-34) |

#### `attendance_record`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| assignment_id | uuid | bắt buộc, duy nhất, FK → `shift_assignment` (1-1) | Phải có ca đã công bố (BR-31) |
| check_in_at | timestamptz |  |  |
| check_in_terminal_id | uuid | FK → `store_terminal` | Máy chấm công đã đăng ký (BR-09) |
| check_in_photo_url | text |  | Ảnh webcam; NULL = thiếu ảnh |
| check_out_at | timestamptz |  |  |
| check_out_terminal_id | uuid | FK → `store_terminal` |  |
| check_out_photo_url | text |  |  |
| photo_missing | boolean | bắt buộc, mặc định false | Webcam lỗi → gắn cờ, báo Quản lý (D-044) |
| late_min | int | mặc định 0 |  |
| early_leave_min | int | mặc định 0 |  |
| worked_min | int |  | BR-10, theo phút |
| approved_ot_min | int | mặc định 0 | Làm thêm đã duyệt (BR-17) |

#### `attendance_adjustment`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| attendance_id | uuid | bắt buộc, FK → `attendance_record` |  |
| requested_by | uuid | bắt buộc, FK → `employee` |  |
| field | varchar(10) | bắt buộc | CHECK_IN \| CHECK_OUT |
| old_value | timestamptz |  |  |
| new_value | timestamptz | bắt buộc |  |
| reason | text | bắt buộc |  |
| status | varchar(12) | bắt buộc | PENDING \| APPROVED \| REJECTED |
| reviewed_by | uuid | FK → `employee` | ≠ requested_by (Q4) |
| review_note | text |  |  |
| reviewed_at | timestamptz |  |  |

#### `timesheet_period`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| month | date | bắt buộc | Ngày 1 của tháng |
| status | varchar(10) | bắt buộc | OPEN \| CLOSED (BR-32) |
| closed_by | uuid | FK → `employee` |  |
| closed_at | timestamptz |  |  |

*Chỉ mục:* (branch_id, month) duy nhất


### M12 Công việc

#### `task_template`

Việc mẫu để giao nhanh; hệ thống không tự giao (BR-33)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| content | varchar(160) | bắt buộc |  |
| suggested_part | varchar(10) |  | START \| DURING \| END — nên làm đầu / trong / cuối ca |
| photo_required | boolean | bắt buộc, mặc định false |  |
| active | boolean | bắt buộc, mặc định true |  |

#### `task`

Một việc của một người trong một ngày (BR-33, D-055)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| assignee_id | uuid | FK → `employee` | Trống = chưa có người làm |
| shift_assignment_id | uuid | FK → `shift_assignment` | Ca của người làm; trống khi lịch đổi |
| work_date | date | bắt buộc |  |
| title | varchar(160) | bắt buộc |  |
| due_at | timestamptz | bắt buộc |  |
| photo_required | boolean | bắt buộc, mặc định false |  |
| repeat_group | uuid |  | Các việc tạo từ một lần giao lặp lại |
| status | varchar(10) | bắt buộc | TODO \| DONE \| MISSED \| CANCELLED |
| done_at | timestamptz |  |  |
| photo_url | text |  |  |
| return_note | text |  | Lý do khi Quản lý trả lại việc |


### M13 Lương

#### `salary_policy`

Không có cột phạt (C-01)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| employee_id | uuid | bắt buộc, FK → `employee` |  |
| effective_from | date | bắt buộc |  |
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
| employee_id | uuid | bắt buộc, FK → `employee` |  |
| month | date | bắt buộc |  |
| amount | bigint | bắt buộc | Cộng dồn ≤ trần % công đã làm (BR-13, D-042) |
| status | varchar(10) | bắt buộc | PENDING \| APPROVED \| REJECTED \| PAID |
| approved_by | uuid | FK → `employee` |  |

#### `payroll_run`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| branch_id | uuid | bắt buộc, FK → `branch` |  |
| timesheet_period_id | uuid | bắt buộc, duy nhất, FK → `timesheet_period` (1-1) | Chỉ tạo khi kỳ công CLOSED |
| status | varchar(10) | bắt buộc | DRAFT \| LOCKED \| PAID (BR-14) |
| locked_by | uuid | FK → `employee` |  |
| locked_at | timestamptz |  |  |
| paid_at | timestamptz |  |  |

#### `payslip`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK |  |
| payroll_run_id | uuid | bắt buộc, FK → `payroll_run` |  |
| employee_id | uuid | bắt buộc, FK → `employee` |  |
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
| replied_by | uuid | FK → `employee` |  |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 49 bảng, 11 bất biến, câu hỏi DQ-1 → DQ-3, hình 40 | BA (Claude) |
| v1.1 | 16/12/2026 | D-044: thêm `store_terminal` (máy chấm công ở quầy), PIN trong `employee`; `attendance_record` bỏ tọa độ / Wi-Fi, thêm máy chấm công + ảnh webcam + cờ thiếu ảnh; `branch` bỏ Wi-Fi / tọa độ; I-7 mở rộng; 50 bảng | BA (Claude) |
| v1.2 | 22/12/2026 | D-056: `cash_shift` bỏ `confirmed_by`; `cash_shortage_case` → `cash_discrepancy_case` (thiếu và thừa), thêm `cash_discrepancy_check`. D-055: bỏ 4 bảng checklist, thêm `task_template`, `task` gắn từng người và ca. 48 bảng | BA (Claude) |
| v1.3 | 23/12/2026 | D-061: `payment` thêm thẻ, ví, mã giao dịch. D-062: `cash_shift` thêm tiền để lại két, tiền nộp. D-063: `sales_return`, `sales_return_line` thêm trạng thái phiếu, trạng thái tiền, nơi cất hàng; `sales_order_line` ghi phần giảm chia cho dòng; thêm I-12. Vẫn 48 bảng | BA (Claude) |
