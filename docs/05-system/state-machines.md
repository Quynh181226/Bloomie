# DOC-26 — State Machine Diagrams (Sơ đồ trạng thái)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-26 |
| Phiên bản | v2.2 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 13 vòng đời (SM-01 → SM-13) cho mọi bảng có cột `status` trong ERD. Không còn câu hỏi mở |
| Nguồn | DOC-09 v1.4 (12 sơ đồ To-be), DOC-12 v1.9, DOC-15 (AC), DOC-25 `erd.dbml` (cột `status`), DOC-16 (Q1 → Q6) |
| Công cụ | Hình SVG + nguồn PlantUML [state-machines.puml](state-machines.puml) cùng một lần (cách làm D-036); mở `.puml` bằng plantuml.com, VS Code hoặc Visual Paradigm |
| Dùng cho | Code: enum trạng thái + hàm chuyển trạng thái (mỗi mũi tên là một API hoặc một sự kiện); test case DOC-40 (mỗi mũi tên ít nhất một test, mỗi mũi tên **không có** cũng phải bị chặn) |
| Người soạn | PO |

## 1. Đọc sơ đồ trạng thái thế nào

Một **state machine** trả lời: *một bản ghi (một đơn, một ca, một bảng lương) có thể ở những trạng thái nào, và đi từ trạng thái này sang trạng thái kia bằng cách nào*. BPMN (DOC-09) nhìn theo **người làm việc**; state machine nhìn theo **một bản ghi**.

| Ký hiệu | Nghĩa | Ví dụ |
|---|---|---|
| Chấm đen | Bản ghi bắt đầu tồn tại | Đơn website được tạo |
| Ô bo góc | Một trạng thái; dòng nhỏ là giá trị lưu trong cột `status` | Mới · `NEW` |
| `vào:` | Việc hệ thống tự làm khi bản ghi vừa vào trạng thái | vào Đang giao: trừ tồn thực |
| `trong:` | Việc làm được mà **không** đổi trạng thái | trong Nháp: điều chỉnh bảng lương |
| Mũi tên + nhãn `Sự kiện [điều kiện]` | Chuyển trạng thái chỉ xảy ra khi sự kiện tới **và** điều kiện đúng | Mở ca [đã chấm vào ca làm] |
| Vòng tròn có chấm | Kết thúc vòng đời — bản ghi chỉ còn để đọc | Đơn Hoàn thành |

**Quy tắc chung cho code (áp cho mọi SM):**

| Mã | Quy tắc | Căn cứ |
|---|---|---|
| ST-1 | Chuyển trạng thái chỉ qua API nghiệp vụ có tên (ví dụ `POST /cash-shifts/{id}/close`), **không** có API "sửa trường status" | Q5 |
| ST-2 | Mũi tên không có trên sơ đồ = chuyển không hợp lệ → server trả lỗi 409 và không ghi gì | Q1 |
| ST-3 | Mỗi lần chuyển ghi `audit_log`: ai, lúc nào, từ → tới, lý do (nếu có) | NFR-B4 |
| ST-4 | Hai người bấm cùng lúc (ví dụ hai Quản lý cùng duyệt) → chỉ một người thắng; dùng khóa lạc quan theo cột `version` | NFR-B3 |
| ST-5 | Trạng thái kết thúc chỉ đọc (Q6); sai sót sửa bằng chứng từ mới (phiếu điều chỉnh tồn, phiếu trả hàng). Bảng lương khóa thì không có đường sửa | BR-14, BR-27, BR-32 |

## 2. Danh sách vòng đời

| SM | Bản ghi (bảng ERD) | Phân hệ | Mức | Hình | Quy trình |
|---|---|---|---|---|---|
| SM-01 | Đơn website (`sales_order`, kênh WEBSITE) | M08 | 2 | 41a | QT-02 |
| SM-02 | Đơn bán tại quầy + khoản thu (`sales_order`, `payment`) | M07 | **1** | 41a | QT-01 |
| SM-03 | Ca thu ngân (`cash_shift`) | M09 | **1** | 41b | QT-06 |
| SM-04 | Hồ sơ lệch két (`cash_discrepancy_case`) | M09 | **1** | 41b | QT-06 |
| SM-05 | Yêu cầu chỉnh công (`attendance_adjustment`) | M11 | **1** | 41c | QT-05B |
| SM-06 | Tạm ứng (`advance_request`) | M13 | 2 | 41c | — |
| SM-07 | Kỳ công (`timesheet_period`) | M11 | **1** | 41d | QT-08A |
| SM-08 | Bảng lương kỳ (`payroll_run`) | M13 | **1** | 41d | QT-08A |
| SM-09 | Phiếu lương (`payslip`) | M13 | **1** | 41d | QT-08B |
| SM-10 | Đơn đặt hàng NCC (`purchase_order`) | M04 | 2 | 41e | QT-03A, 03B |
| SM-11 | Phiếu nhận hàng (`goods_receipt`) | M05 | 2 | 41e | QT-03B |
| SM-12 | Lịch tuần (`weekly_schedule`) | M10 | **1** | 41e | QT-04 |
| SM-13 | Phiếu đổi trả (`sales_return`) | M07 | Nên có | 67 | POS-05 |

Không vẽ vòng đời cho bảng chỉ có hai trạng thái bật / tắt (`app_user` active / locked / disabled, `employee` working / left, `product` active / hidden, `task_template` active / hidden). `task` chỉ đi một chiều TODO → DONE / MISSED / CANCELLED (BR-33, QT-07A). Quy tắc đã đủ trong DOC-15 và data dictionary.

## 3. Bán hàng

![SM-01, SM-02](images/fig-41a-sm-orders.svg)

*Hình 41a — Đơn website và đơn bán tại quầy.*

### SM-01 Đơn website

Tồn luôn là tồn của kho tổng (BR-42).

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1a | — | Khách đặt, trả khi nhận [đủ khả dụng] | NEW | Giữ tồn ngay: giữ +SL | BR-06, BR-45 | US-WEB-02 AC1, T02-1 |
| 1b | — | Khách đặt, chọn chuyển khoản | NEW | Hiện QR; **chưa giữ tồn** | BR-45 | US-WEB-03 AC1 |
| 2a | NEW (chuyển khoản) | Kho tổng bấm Đã nhận tiền [đủ khả dụng] | PACKING | Giữ +SL | BR-45 | US-WEB-03 AC2 |
| 2b | NEW (chuyển khoản) | Kho tổng bấm Đã nhận tiền [hết hàng] | CANCELLED | Báo khách, hoàn đủ tiền | BR-45 | US-WEB-03 AC3 |
| 3 | NEW (COD) | Kho tổng bắt đầu đóng gói | PACKING | — | ORD-02 | — |
| 4 | NEW, PACKING | Khách tự hủy, hoặc cửa hàng hủy có lý do | CANCELLED | Trả tồn giữ; đã trả tiền thì hoàn đủ; trả lượt dùng mã | BR-06, BR-46 | US-ORD-02 AC1, T02-2 |
| 5 | PACKING | Bàn giao + nhập mã vận đơn | SHIPPING | Thực −SL và giữ −SL **trong một lần ghi** | BR-06 | US-ORD-02 AC2 |
| 6 | SHIPPING | Giao thành công, đã đối soát tiền | COMPLETED | Ghi doanh thu (không gồm ship) vào dòng Website; không có hoa hồng | BR-16, A-01 | US-ORD-02 AC3, T02-3 |
| 7 | SHIPPING | Giao thất bại | RETURNED | Chưa cộng tồn | ORD-02 | — |
| 8 | RETURNED | Hàng về kho tổng, nhập hoàn | RETURNED | Thực + phần còn bán được, về đúng đợt giá vốn; lưu thời điểm nhập hoàn | INV-02 | US-ORD-02 AC4 |

**Không có:** SHIPPING → CANCELLED (khách không nhận thì đi Hoàn hàng); COMPLETED → bất kỳ (trả hàng sau Hoàn thành là phiếu đổi trả riêng, SM-13).

### SM-02 Đơn bán tại quầy

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1 | — | Mở màn bán [máy có ca thu ngân OPEN] | Giỏ (chưa lưu) | — | BR-07 | US-POS-01 AC1, T01-1 |
| 2 | Giỏ | Giữ đơn [< 5 đơn chờ trên máy] | HELD | Lưu giỏ và **giữ tồn** cho khách (BR-43) | POS-01 | US-POS-01 AC3 |
| 3a | HELD | Xóa đơn chờ, hoặc bỏ bớt món | Hủy / HELD | Trả tồn giữ, bán lại được ngay | BR-43 | — |
| 3b | HELD | Đóng ca khi còn đơn chờ | HELD | Chuyển cho ca sau, vẫn giữ tồn | BR-43 | — |
| 3 | HELD | Gọi lại đơn | Giỏ | Tính lại giá, tồn, ngưỡng giảm; phần đã giữ tính cho chính đơn này | BR-06, BR-08 | — |
| 4 | Giỏ | Đổi giỏ hoặc mức giảm | Giỏ | Phê duyệt giảm giá cũ mất hiệu lực | BR-08, D-034 | US-POS-02 AC3, T01-9 |
| 5 | Giỏ | Thanh toán [tồn đủ; phê duyệt còn hiệu lực nếu vượt ngưỡng] | Chờ thanh toán | Tạo khoản thu `PENDING` | POS-03 | — |
| 6 | Chờ thanh toán | Khách đổi ý / hủy | Giỏ | Hoàn khoản đã nhận; không ghi đơn | QT-01 E05 | T01-6 |
| 7 | Chờ thanh toán | Mọi khoản `CONFIRMED` | PAID | Một giao dịch: soát tồn, trừ theo lô FEFO và đợt giá vốn cũ trước, ghi người tư vấn + doanh thu thuần, gắn khoản thu vào ca | BR-03, BR-11, BR-07 | US-POS-03 AC1 → AC3, T01-3, T01-8 |

**Không có:** PAID → đổi người tư vấn (US-POS-04 AC3); PAID → hủy (sai thì lập phiếu đổi trả, SM-13).

### SM-13 Phiếu đổi trả

![Phiếu đổi trả](../03-analysis/images/fig-67-return-states.svg)

*Hình 67 — Chín trạng thái của phiếu. Tiền hoàn có trạng thái riêng, vì hàng về rồi chưa chắc tiền đã đi.*

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc |
|---|---|---|---|---|---|
| 1 | — | Quét hóa đơn hoặc mở đơn đã nhận [còn hạn, còn món chưa trả] | DRAFT | Tính sẵn tiền hoàn | BR-05, BR-37 |
| 2 | DRAFT | Gửi duyệt [quầy: hàng đã kiểm đạt, đủ lý do và tài khoản nhận; website: khách gửi yêu cầu] | PENDING | Báo Quản lý và Chủ. Ở quầy: cộng kho đúng nơi cất, in phiếu hẹn | BR-38 |
| 3 | DRAFT | Nhân viên đổi món ở quầy [hàng đạt, không phải hoàn tiền] | DONE | Cộng kho món cũ, xuất món mới; thu thêm nếu món mới đắt hơn | BR-38 |
| 4 | PENDING | Hỏi thêm ảnh, hoặc sửa thông tin tài khoản | NEED_INFO | Báo khách (website) hoặc nhân viên lập phiếu (quầy); gửi lại thì về PENDING | — |
| 5 | PENDING | Quản lý hoặc Chủ duyệt [khác người lập] | AWAITING_REFUND (quầy) hoặc AWAITING_GOODS (website) | Lưu người, giờ duyệt | BR-38 |
| 6 | PENDING, INSPECTING | Từ chối [chỉ phiếu website, có lý do] | REJECTED | Báo khách kèm lý do | BR-05 |
| 7 | AWAITING_GOODS | Hàng tới kho tổng | INSPECTING | Chưa cộng kho | BR-38 |
| 8 | DRAFT, PENDING, NEED_INFO, AWAITING_GOODS | Khách đổi ý, hoặc quá hạn mang hàng tới | CANCELLED | Mở khóa món trên hóa đơn gốc; phiếu quầy thì trả hàng lại cho khách và trừ kho | — |
| 9 | INSPECTING | Hàng đạt [phải hoàn tiền] | AWAITING_REFUND | Cộng kho đúng nơi cất; tiền sang Chờ hoàn | BR-38 |
| 10 | INSPECTING | Hàng đạt [không phải hoàn tiền] | DONE | Xuất món mới | BR-38 |
| 11 | AWAITING_REFUND | Đã chuyển khoản, nhập mã giao dịch | DONE | Trừ doanh thu vào ngày trả, giảm hoa hồng | BR-11, BR-37 |

**Không có:** phiếu quầy → REJECTED (hàng không đạt thì từ chối ngay, không lập phiếu); DONE → bất kỳ (trả tiếp thì lập phiếu mới); AWAITING_REFUND → CANCELLED (hàng đã nhận thì phải hoàn tiền).

## 4. Ca thu ngân

![SM-03, SM-04](images/fig-41b-sm-cash-shift.svg)

*Hình 41b — Ca thu ngân và hồ sơ lệch két.*

### SM-03 Ca thu ngân

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1 | — | Mở ca [đã chấm vào ca làm hôm nay; máy chưa có ca OPEN] | OPEN | Lưu máy, thu ngân, giờ mở, tiền đầu ca | BR-07, D-040 | US-CSH-01 AC1, AC2, T06-6, T06-11 |
| 2 | OPEN | Đơn PAID / phiếu thu chi | OPEN | Gắn khoản thu: tiền mặt vào dự kiến, chuyển khoản, thẻ, ví để đối soát | POS-03, CSH-02 | T06-8 |
| 3 | OPEN | Bấm Đóng ca | CLOSING | Ngừng nhận giao dịch; ghi tiền để lại két [950.000đ – 1.050.000đ, hoặc Quản lý quyết định]; tính dự kiến | BR-07, BR-40 | — |
| 4 | CLOSING | Hủy đóng ca [chưa gửi số đếm] | OPEN | — | — | — |
| 5 | CLOSING | Gửi số đếm [lệch = 0] | CLOSED | Lưu kết quả | BR-15 | T06-1 |
| 6 | CLOSING | Gửi số đếm [lệch ≠ 0, có lý do] | CLOSED | Lưu; mở hồ sơ SM-04 (thiếu hay thừa); \|lệch\| > 200.000đ → báo Quản lý ngay. Không cần PIN Quản lý (D-056) | BR-15, BR-20 | US-CSH-01 AC3 → AC5, T06-2 → T06-5 |

Khi vào CLOSED, nếu đây là lần lệch thứ 3 của thu ngân trong tháng → cảnh báo Chủ (T06-9). **Không có** mũi tên nào từ ca thu ngân sang bảng lương (BR-20, C-01).

### SM-04 Hồ sơ lệch két

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1 | — | Ca CLOSED với lệch ≠ 0 (thiếu hay thừa, mọi số tiền) | PENDING | Báo Quản lý; đếm vào dashboard Chủ | BR-20, D-012 | T06-2 → T06-5 |
| 2 | PENDING | Quản lý lưu kết quả đối chiếu | CHECKING | Lưu từng nguồn, người xem, thời điểm | BR-20, D-056 | US-CSH-01 AC6, AC7 |
| 3 | PENDING, CHECKING | Chốt [đã chọn kết luận; người chốt ≠ thu ngân của ca] | CLOSED | Lưu kết luận, người, thời điểm; "Không rõ, ghi vào thu khác" → tạo thu khác | BR-20, Q4 | T06-10, T06-12, T06-13 |
| 4 | CLOSED | Mở lại [có lý do] | CHECKING | Nhật ký giữ lần chốt cũ; gỡ thu khác đã ghi (nếu có) | BR-20 | T06-14 |

## 5. Yêu cầu của nhân viên

![SM-05, SM-06](images/fig-41c-sm-requests.svg)

*Hình 41c — Yêu cầu chỉnh công và tạm ứng.*

### SM-05 Yêu cầu chỉnh công

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1 | — | Gửi [ca của mình, đã diễn ra, kỳ công OPEN] | PENDING | Báo Quản lý; người gửi là Quản lý thì báo Chủ (D-070) | BR-32, ATT-03 | US-ATT-03 AC3, T05-13 |
| 2 | PENDING | Duyệt [người duyệt ≠ người gửi] | APPROVED | Cập nhật giờ, tính lại muộn / giờ công, lưu cũ → mới, người duyệt; báo nhân viên | BR-10, Q4 | US-ATT-03 AC1, AC4, T05-11 |
| 3 | PENDING | Từ chối [có lý do] | REJECTED | Báo nhân viên kèm lý do | ATT-03 | US-ATT-03 AC2, T05-12 |

Còn bản ghi PENDING thì SM-07 không cho chốt kỳ công (T08-1).

### SM-06 Tạm ứng (Mức 2)

| # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|
| 1 | — | Xin [số tiền ≤ trần còn lại, cộng dồn] | PENDING | Báo Chủ | BR-13, D-042 | US-PAY-02 AC1, AC2 |
| 2 | PENDING | Chủ duyệt [kiểm lại trần tại thời điểm duyệt] | APPROVED | — | BR-13 | US-PAY-02 AC3 |
| 3 | PENDING | Chủ từ chối, hoặc vượt trần lúc duyệt | REJECTED | Báo nhân viên | — | — |
| 4 | APPROVED | Chủ đánh dấu đã chi | PAID | Thành khoản khấu trừ tạm ứng ở kỳ lương đang mở | BR-12, BR-22 | T08-2 (dòng tạm ứng) |

## 6. Công và lương

![SM-07, SM-08, SM-09](images/fig-41d-sm-payroll.svg)

*Hình 41d — Kỳ công, bảng lương, phiếu lương.*

| SM | # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|---|
| SM-07 | 0a | OPEN | Quản lý bấm Gửi cho nhân viên [0 yêu cầu chờ duyệt, 0 ca thiếu giờ ra] | OPEN | Tạo dòng chờ xác nhận cho từng người, báo trên app | BR-44 (D-076) | US-ATT-05 AC5, AC6 |
| SM-07 | 0b | OPEN | Nhân viên bấm Xác nhận công, hoặc Quản lý xác nhận thay [có lý do] | OPEN | Ghi giờ công đã xác nhận; công đổi thì phải xác nhận lại | BR-44 | US-ATT-05 AC4, AC5 |
| SM-07 | 1 | OPEN | Chốt [0 yêu cầu chờ duyệt, 0 ca thiếu giờ ra, **0 người chưa xác nhận**] | CLOSED | Khóa dữ liệu công | BR-32 | US-ATT-05 AC1, AC2, T08-1 |
| SM-07 | 2 | CLOSED | Mở lại [bảng lương kỳ chưa LOCKED] | OPEN | Ghi nhật ký; bảng lương Nháp bị hủy; người có công thay đổi xác nhận lại | BR-32 | US-ATT-05 AC3 |
| SM-08 | 1 | — | Tính [kỳ công của mọi nơi đã CLOSED] | DRAFT | Tính từng dòng theo BR-12 | BR-10 → BR-13, BR-16, BR-17, BR-19 | US-PAY-03 AC1, AC3, T08-2, T08-5 |
| SM-08 | 2 | DRAFT | Điều chỉnh [bồi thường có số biên bản, tổng ≤ 30%] | DRAFT | Tính lại; phần vượt 30% ghi nhân viên tự nộp (D-071) | BR-22 | US-PAY-03 AC2, T08-3, T08-4 |
| SM-08 | 3 | DRAFT | Chủ duyệt khóa | LOCKED | Phát hành phiếu, thông báo; chốt hẳn, không mở lại | BR-14 | US-PAY-03 AC4 |
| SM-08 | 4 | LOCKED | Đánh dấu Đã trả | PAID | — | PAY-03 | T08-9 |
| SM-09 | 1 | — | Bảng lương LOCKED | ISSUED | Chỉ chủ phiếu và Chủ xem | Q1 | US-PAY-04 AC1, AC2, T08-10 |
| SM-09 | 2 | ISSUED | Nhân viên xác nhận | CONFIRMED | — | PAY-04 | T08-8 |
| SM-09 | 3 | ISSUED | Gửi câu hỏi về một khoản | DISPUTED | Báo Chủ | PAY-04 | US-PAY-04 AC3 |
| SM-09 | 4 | DISPUTED | Đã được Chủ trả lời, nhân viên xác nhận | CONFIRMED | Bảng lương không đổi | D-071 | — |

SM-08 và SM-09 **độc lập**: phiếu CONFIRMED không có nghĩa đã nhận tiền; bảng PAID không chờ nhân viên xác nhận (T08-8, T08-9).

## 7. Mua hàng, nhận hàng, lịch tuần

![SM-10, SM-11, SM-12](images/fig-41e-sm-purchasing-schedule.svg)

*Hình 41e — Đơn đặt NCC, phiếu nhận, lịch tuần.*

| SM | # | Từ | Sự kiện [điều kiện] | Tới | Hệ thống làm | Quy tắc | Kiểm thử |
|---|---|---|---|---|---|---|---|
| SM-10 | 1 | DRAFT | Gửi NCC | SENT | Tồn **không** tăng | BR-23 | US-PUR-01 AC1 |
| SM-10 | 2 | SENT | Phiếu nhận CONFIRMED, đủ hay thiếu | RECEIVED | Lưu số nhận được; SL đặt giữ nguyên | BR-23 | US-PUR-02 AC1, T03-1 |
| SM-10 | 3 | SENT | Nhà cung cấp không giao nữa [lý do] | CANCELLED | Lưu lý do, người hủy | BR-23 | — |
| SM-10 | 4 | RECEIVED | Đặt lại phần thiếu | RECEIVED | Tạo **đơn mới** ở Nháp với số còn thiếu | BR-23 | — |
| SM-11 | 1 | — | Người trong ca tạo phiếu (theo đơn, hoặc không có đơn kèm lý do) | DRAFT | Lô đã hết hạn tự vào SL từ chối | BR-28, BR-29 | US-PUR-02 AC2 |
| SM-11 | 2 | DRAFT | Sửa số lượng, chọn nhận hay trả dòng thừa, ngoài đơn, hạn ngắn | DRAFT | Ghi lý do từng dòng | BR-24, BR-26, BR-28 | US-PUR-02 AC3, US-INV-01 AC3 |
| SM-11 | 3 | DRAFT | Người giao đồng ý, người nhận xác nhận [mọi dòng đã chọn] | CONFIRMED | Tồn + SL nhập kho, tạo đợt giá vốn; khóa phiếu, ghi người nhận | BR-25, BR-27, BR-41 | US-INV-01 AC1, AC2, US-PUR-02 AC4, T03-5 |
| SM-12 | 1 | — | Tạo / sao chép lịch tuần | DRAFT | — | SHF-02 | US-SHF-02 AC4 |
| SM-12 | 2 | DRAFT | Công bố [đủ định mức, hoặc có lý do] | PUBLISHED | Thông báo từng nhân viên; cảnh báo thiếu vẫn hiện | BR-30 | US-SHF-02 AC2, US-SYS-04 AC1 |
| SM-12 | 3 | PUBLISHED | Sửa ca [ca chưa có lượt chấm] | PUBLISHED | Ghi nhật ký, thông báo lại người bị ảnh hưởng | D-070 | — |

## 8. Bất biến kiểm bằng database

Bổ sung cho 11 bất biến trong data dictionary; mỗi dòng là một ràng buộc hoặc chỉ mục duy nhất có điều kiện (PostgreSQL *partial unique index*).

| Mã | Bất biến | Cách ép |
|---|---|---|
| SI-1 | Mỗi máy bán hàng có tối đa một ca thu ngân chưa CLOSED | `UNIQUE (terminal_id) WHERE status <> 'CLOSED'` trên `cash_shift` (BR-07) |
| SI-2 | Mỗi tháng có tối đa một bảng lương cho cả cửa hàng | `payroll_run (store_id, month)` unique |
| SI-3 | Mỗi ca thu ngân có tối đa một hồ sơ lệch két | Đã có trong ERD: `cash_discrepancy_case.cash_shift_id` unique (BR-20) |
| SI-4 | Bảng lương LOCKED / PAID và phiếu của nó không bị UPDATE | Trigger chặn UPDATE khi `status IN ('LOCKED','PAID')` (BR-14) |
| SI-5 | Phiếu nhận CONFIRMED không bị UPDATE | Trigger như SI-4 (BR-27) |

## 9. Câu hỏi đã chốt (24/12/2026)

| Mã | Chốt | Ghi ở |
|---|---|---|
| PO-17 | Đơn chờ **giữ hàng** cho khách tới trước; giỏ đang bán thì chưa | SM-02, BR-43 |
| PO-18 | Lịch đã công bố sửa được với ca chưa có lượt chấm, có báo người bị đổi | SM-12, D-070 |
| PO-19 | Phiếu lương đã hỏi, được trả lời thì xác nhận được; bảng lương không đổi | SM-09, D-071 |
| PO-20 | Mở lại kỳ công thì hủy bảng nháp, xác nhận công lại rồi tính lại | SM-07, SM-08 |
| DQ-4 | Có trạng thái CLOSING, ca gắn `terminal_id` | SM-03, D-069 |
| DQ-5 | Không có trạng thái chờ Quản lý khi nhận hàng | SM-11, D-068 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 18/12/2026 | 12 vòng đời, 5 hình (fig-41a → 41e), nguồn PlantUML, 5 bất biến DB, PO-17 → PO-20, DQ-4, DQ-5 | PO |
| v1.1 | 22/12/2026 | D-056: SM-03 bỏ điều kiện PIN Quản lý; SM-04 thành hồ sơ lệch két ba trạng thái, có mở lại; SI-3 đổi (D-055 bỏ checklist chung) | PO |
| v1.2 | 23/12/2026 | D-063: thêm SM-13 phiếu đổi trả (hình 67). D-062: SM-03 qua bước để tiền lại két | PO |
| v2.0 | 24/12/2026 | D-065 → D-073: SM-01 thành đơn website, SM-02 đơn chờ giữ hàng, SM-07 thêm xác nhận công, SM-08 khóa là chốt, SM-10 và SM-11 bỏ nhận một phần và chờ Quản lý; vẽ lại hình 41e | PO |
| v2.1 | 24/12/2026 | D-084: SM-13 ở quầy bỏ qua PENDING; sửa hình 67 | PO |
| v2.2 | 24/12/2026 | D-085: SM-13 phiếu quầy qua PENDING rồi AWAITING_REFUND; đổi món không hoàn tiền thì DONE ngay; vẽ lại hình 67 | PO |
