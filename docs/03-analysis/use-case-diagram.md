# DOC-13 — Use Case Diagram

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-13 |
| Phiên bản | v2.2 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 5 actor, 31 use case, phủ đủ 36 chức năng Must và đổi trả. Việc của khách trên website mô tả ở US-WEB-01 → 09 |
| Nguồn | DOC-09 v1.3 (8 quy trình To-be), DOC-12 v1.4, Module Catalog DOC-24 v1.0, danh sách chức năng Excel sheet *Tính năng* |
| Công cụ | Hình SVG + nguồn PlantUML [use-case-diagram.puml](use-case-diagram.puml) (theo cách làm D-036; VP mở PlantUML qua *Tools › Code › PlantUML* hoặc dùng plantuml.com) |
| Người soạn | PO |

## 1. Đọc sơ đồ use case thế nào

- **Actor** (hình người) là **vai trò** đăng nhập vào Bloomie, không phải một người cụ thể. Một người có thể giữ nhiều vai trò (SYS-02): anh Huy vừa là Quản lý vừa có ca làm như mọi Nhân viên.
- **Use case** (hình elip) là một việc actor làm **trọn vẹn và có kết quả** với hệ thống, ví dụ "Đóng ca thu ngân". Một use case thường gồm nhiều bước của quy trình BPMN.
- **«include»**: use case A *luôn* dùng B. **«extend»**: B *chỉ chen vào* A khi có điều kiện (ghi cạnh mũi tên).
- Nhà cung cấp, đơn vị vận chuyển **không** đăng nhập nên không là actor. Khách mua trên website có tài khoản riêng; việc của khách nằm ở [storefront.md](../04-ui-ux/storefront.md).

## 2. Actor

![Actor và quan hệ tổng quát hóa](images/fig-33-uc-actors.svg)

*Hình 33 — Ba vai trò (D-068). Mũi tên tam giác rỗng = tổng quát hóa: Quản lý **là** Nhân viên nên làm được mọi việc của Nhân viên, kể cả bán hàng và nhận hàng.*

| Actor | Persona (giả định) | Dùng ở đâu | Use case riêng |
|---|---|---|---|
| Người dùng (trừu tượng) | Mọi tài khoản | Web + app | UC-01, UC-30 |
| Nhân viên | Bạn Vy (cửa hàng), anh Tân (kho tổng) | Máy quầy + app nhân viên (D-044) | UC-07 → UC-09, UC-11 → UC-14, UC-18 → UC-20, UC-23, UC-24 (làm việc), UC-26 (xin), UC-28 (xem), UC-31 |
| Quản lý | Anh Huy | Web + app | Mọi việc của Nhân viên, thêm UC-04 → UC-06, UC-10, UC-15 → UC-17, UC-21, UC-22, UC-24, UC-27, UC-29 |
| Chủ cửa hàng | Chị Lan | Web + app | UC-02, UC-03, UC-25 → UC-29 |

## 3. Sơ đồ theo nhóm nghiệp vụ

Một sơ đồ chứa cả 31 use case có hơn 50 đường nối chéo nhau, rất khó đọc. Tài liệu chia thành 4 hình theo nhóm nghiệp vụ. Một use case có thể xuất hiện ở hai hình (UC-22 ở 33b và 33c) để thấy chỗ nối. File [use-case-diagram.puml](use-case-diagram.puml) chứa toàn bộ trong một sơ đồ.

![Bán hàng, kho, mua hàng](images/fig-33a-uc-sales-inventory.svg)

*Hình 33a — Bán hàng, đổi trả, đơn website, ca thu ngân, kho, mua hàng. Mở ca thu ngân (UC-13) là **điều kiện trước** của bán tại quầy (BR-07), không phải «include»: mở ca một lần, bán nhiều đơn.*

![Ca làm, chấm công, việc theo ca](images/fig-33b-uc-shift-attendance.svg)

*Hình 33b — Ca làm, chấm công, giao việc. Quản lý cũng là Nhân viên nên cũng chấm công, làm việc được giao.*

![Lương và báo cáo](images/fig-33c-uc-payroll-report.svg)

*Hình 33c — Lương, báo cáo. Tính lương luôn dùng bảng công đã chốt (UC-27 «include» UC-22).*

![Nền tảng](images/fig-33d-uc-platform.svg)

*Hình 33d — Nền tảng, nhân sự, thông báo.*

## 4. Danh mục use case

★ = use case lõi, có đặc tả đầy đủ trong DOC-14 (T013, T014).

| UC | Tên | Actor chính | Actor tham gia | Chức năng | Quy trình | Quy tắc chính |
|---|---|---|---|---|---|---|
| UC-01 | Đăng nhập, đổi / quên mật khẩu | Người dùng | | SYS-01 | — | |
| UC-02 | Quản lý tài khoản, vai trò theo từng nơi | Chủ | | SYS-02 | — | DOC-16 |
| UC-03 | Cài đặt cửa hàng, kho tổng, ngưỡng | Chủ | | SYS-03 | — | BR-04, BR-08, BR-09, BR-15, BR-26 |
| UC-04 | Quản lý hồ sơ nhân viên | Quản lý | Chủ | HR-01 | — | |
| UC-05 | Quản lý nhóm hàng, sản phẩm, biến thể | Quản lý | | PRD-01 → 03 | QT-03A D01 | BR-01, BR-02 |
| UC-06 | Đặt hàng nhà cung cấp | Quản lý | | PUR-01 | QT-03A | BR-23 |
| ★ UC-07 | Nhận hàng theo đơn, nhập kho theo lô | Nhân viên | | PUR-02, INV-01, PRD-03 | QT-03B | BR-02, BR-23 → BR-29, BR-41 |
| UC-08 | Xem tồn kho, cảnh báo hết hàng / cận hạn | Quản lý | Nhân viên, Chủ | INV-02, INV-03 | — | BR-04, BR-06, BR-21 |
| ★ UC-09 | Bán hàng tại quầy | Nhân viên | | POS-01, 03, 04 | QT-01 | BR-03, BR-06, BR-07, BR-11, BR-41, BR-43 |
| UC-10 | Duyệt giảm giá vượt ngưỡng (PIN) | Quản lý | | POS-02 | QT-01 S06 | BR-08 |
| UC-11 | Tra cứu, lưu khách hàng | Nhân viên | Quản lý | CUS-01 | QT-01 S05 | |
| ★ UC-12 | Xử lý đơn website | Nhân viên (kho tổng) | Khách | ORD-02 | QT-02 | BR-06, BR-16, BR-21, BR-45 |
| UC-13 | Mở ca thu ngân | Nhân viên | | CSH-01 | QT-06 K01 → K04 | BR-07 |
| ★ UC-14 | Đóng ca thu ngân | Nhân viên | | CSH-01 | QT-06 K06 → K12 | BR-15, BR-20 |
| UC-15 | Kiểm tra và chốt lệch két | Quản lý | | CSH-01 | QT-06 K13 | BR-20, BR-22 |
| UC-16 | Khai báo ca mẫu, định mức người | Quản lý | | SHF-01 | QT-04 L01 | BR-30 |
| ★ UC-17 | Xếp và công bố lịch tuần | Quản lý | | SHF-02 | QT-04 | BR-30 |
| UC-18 | Đăng ký ca rảnh, xem lịch của mình | Nhân viên | | SHF-03 | QT-04 L03, L09 | |
| ★ UC-19 | Chấm công vào / ra ca | Nhân viên | | ATT-01, ATT-02 | QT-05A | BR-09, BR-10, BR-18, BR-31 |
| UC-20 | Gửi yêu cầu chỉnh công | Nhân viên | | ATT-03 | QT-05B K01 | BR-32 |
| ★ UC-21 | Duyệt yêu cầu chỉnh công | Quản lý | | ATT-03 | QT-05B K04 → K07 | BR-10, BR-32 |
| UC-22 | Xác nhận công, chốt bảng công tháng | Quản lý | Nhân viên | ATT-05 | QT-08A P01 → P03 | BR-32, BR-44 |
| UC-23 | Làm việc được giao | Nhân viên | | TSK-01 | QT-07A | BR-33 |
| UC-24 | Giao và theo dõi việc của từng người | Quản lý | Nhân viên | TSK-01, TSK-02 | QT-07A, QT-07B | BR-33 |
| UC-25 | Cài chính sách lương, % hoa hồng | Chủ | | PAY-01 | — | BR-11, BR-17, BR-19 |
| UC-26 | Xin và duyệt tạm ứng | Nhân viên | Chủ | PAY-02 | — | BR-13 |
| ★ UC-27 | Tính, duyệt và khóa bảng lương | Chủ | Quản lý | PAY-03 | QT-08A | BR-10 → BR-14, BR-17, BR-19, BR-22 |
| UC-28 | Xem, xác nhận, hỏi về phiếu lương | Nhân viên | Chủ | PAY-04 | QT-08B | BR-14 |
| UC-29 | Xem dashboard, báo cáo doanh số – lương | Chủ | Quản lý | RPT-01, 02, 04 | — | |
| UC-30 | Nhận thông báo đẩy | Người dùng | | SYS-04 | Nhiều quy trình | |
| UC-31 | Đổi trả, hoàn tiền tại quầy | Nhân viên | Quản lý, Chủ (duyệt, chuyển khoản) | POS-05 | — | BR-05, BR-37, BR-38 |

**Kiểm tra phủ:** đã đối chiếu tự động mã chức năng trong bảng với danh sách 36 Must — **không thiếu mã nào**. Chức năng Should khác (SHF-04, ATT-04, CSH-02, INV-04 → INV-08, SYS-05) chưa có use case; thêm khi đưa vào phạm vi.

## 5. Quan hệ «include» / «extend»

| Từ | Đến | Loại | Điều kiện / lý do |
|---|---|---|---|
| UC-10 Duyệt giảm giá | UC-09 Bán tại quầy | «extend» | Tổng giảm > 10% giá trị đơn (BR-08) |
| UC-11 Khách hàng | UC-09 | «extend» | Khách cho SĐT (không bắt buộc tại quầy) |
| UC-15 Kiểm tra lệch két | UC-14 Đóng ca | «extend» | Số đếm khác dự kiến, thiếu hoặc thừa (BR-20) |
| UC-07 Nhận hàng | UC-08 Tồn kho | «include» | Xác nhận phiếu luôn cập nhật tồn, giá vốn, cảnh báo |
| UC-17 Xếp lịch | UC-30 Thông báo | «include» | Công bố luôn gửi thông báo |
| UC-27 Tính lương | UC-22 Chốt công | «include» | Không tính lương khi chưa chốt công |

**Điều kiện trước, không vẽ «include»:** UC-13 Mở ca thu ngân trước UC-09 (BR-07); UC-19 Chấm vào ca trước UC-13 (D-040) và UC-23 (QT-07A); UC-06 Đặt hàng trước UC-07 (trừ phiếu không có đơn, BR-28).

## 6. Câu hỏi cho PO

Không có câu hỏi mở. Quyền chi tiết của từng vai trò: [DOC-16 Permission Matrix](permission-matrix.md).

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: 6 actor, 30 use case phủ 37 Must, 5 hình SVG, nguồn PlantUML | PO |
| v1.1 | 16/12/2026 | D-044: Nhân viên chấm công (UC-19) và làm checklist (UC-23) tại máy quầy | PO |
| v1.2 | 22/12/2026 | D-055: UC-23, UC-24 thành giao việc cho từng người; D-056: UC-14 không cần Quản lý, UC-15 thành kiểm tra và chốt lệch két | PO |
| v2.0 | 24/12/2026 | D-065 → D-074: 3 vai trò, UC-12 thành xử lý đơn website, thêm UC-31 đổi trả; vẽ lại hình 33, 33a | PO |
| v2.1 | 24/12/2026 | D-084: UC-31 không cần duyệt; sửa hình 33a | PO |
| v2.2 | 24/12/2026 | D-085: UC-31 có duyệt, hoàn bằng chuyển khoản; sửa hình 33a | PO |
