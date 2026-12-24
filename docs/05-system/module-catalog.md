# DOC-24 — Module Catalog và sơ đồ liên kết phân hệ

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-24, bản nháp Day 05 (bản chính System Context Diagram làm ở Tuần 3) |
| Phiên bản | v2.0 |
| Ngày cập nhật | 24/12/2026 |
| Trạng thái | **Đã chốt 16 phân hệ** (D-043 ngày 18/12/2026; thêm M16 Website ngày 24/12/2026). Là danh mục **nghiệp vụ**: chưa phải danh sách microservice (DOC-29, Tuần 4, D-022), chưa phải bảng database (DOC-25) |
| Nguồn | DOC-09 v1.3 (12 sơ đồ To-be), DOC-12 v1.9, danh sách chức năng DOC-01 mục 6 + D-031, Master Plan mục 5.3 và Phase 5 |
| Vai trò | PO soạn · PO duyệt 18/12/2026 |

## 1. Đọc tài liệu này thế nào

- **Phân hệ (module)** = một nhóm chức năng chịu trách nhiệm về một phần nghiệp vụ và **sở hữu** dữ liệu của phần đó: chỉ phân hệ sở hữu mới được tạo, sửa dữ liệu ấy.
- Phân hệ khác cần dữ liệu thì **dùng** (đọc, hoặc nhận sự kiện), không ghi đè. Mỗi mũi tên trong hình là một luồng dữ liệu F-xx (mục 4).
- Mã M01 → M16 để tham chiếu trong tài liệu, không phải tên service.

![Sơ đồ liên kết phân hệ](images/fig-31-module-map.svg)

*Hình 31 — 16 phân hệ của Bloomie. Dải vàng ở giữa là trục ca làm (điểm khác biệt của sản phẩm, D-001): lịch ca → chấm công → việc theo ca, ca thu ngân → lương.*

## 2. Hai loại "ca" — không được lẫn

| | Ca làm (Shift) | Ca thu ngân (Cashier Shift) |
|---|---|---|
| Phân hệ | M10 Ca làm, M11 Chấm công | M09 Ca thu ngân |
| Gắn với | Một nhân viên, một khung giờ trong lịch tuần | Một máy bán hàng, một két tiền, một người phụ trách |
| Bắt đầu / kết thúc | Theo lịch đã công bố; vào / ra bằng chấm công | Người đứng quầy bấm Mở ca / Đóng ca |
| Quy tắc | BR-09, BR-10, BR-17, BR-18, BR-30 | BR-07, BR-15, BR-20 |
| Quy trình | QT-04, QT-05A, QT-05B, QT-07A | QT-06, QT-01 |
| Nối với nhau | D-040 (BR-07): chỉ mở ca thu ngân khi người đó đã vào ca làm (luồng F04) | |

## 3. Danh mục phân hệ

| Mã | Phân hệ | Trách nhiệm | Chức năng | Dữ liệu sở hữu | Dùng dữ liệu từ |
|---|---|---|---|---|---|
| M01 | Nền tảng | Đăng nhập, vai trò, quyền theo từng nơi, thông tin 3 cửa hàng và kho tổng, cửa hàng, cài đặt chung (ngưỡng 10%, 60 ngày, 200.000đ…), nhật ký thao tác | SYS-01, SYS-02, SYS-03 | Người dùng, Vai trò, Quyền, Cửa hàng / kho tổng, Cài đặt, Nhật ký | — |
| M02 | Nhân sự | Hồ sơ nhân viên, loại hình toàn / bán thời gian, mức lương cơ bản | HR-01 | Nhân viên, Hợp đồng / loại hình, Mức lương | M01 (tài khoản gắn nhân viên) |
| M03 | Hàng hóa | Sản phẩm, SKU theo biến thể size/màu, mã vạch, nhóm hàng, giá bán | PRD | Sản phẩm, SKU, Nhóm hàng, Giá | — |
| M04 | Mua hàng | Danh mục nhà cung cấp, đơn đặt hàng NCC, theo dõi SL đặt / đã nhận; nhận xong là xong đơn | PUR-01, PUR-02 | Nhà cung cấp, Đơn đặt hàng, Dòng đặt | M03 (SKU) ; M05 (SL đã nhận) |
| M05 | Kho | Phiếu nhận hàng, tồn thực / tồn giữ / tồn khả dụng, lô–HSD, FEFO, điều chỉnh, tester, trả NCC, giá vốn theo từng đợt nhập (BR-41) | INV-01 → INV-08 | Phiếu nhận, Tồn theo SKU/lô, Lô, Phiếu điều chỉnh, Phiếu tester, Đợt giá vốn | M03 (SKU), M04 (đơn đặt), M07 / M08 (bán, giữ, hoàn) |
| M06 | Khách hàng | Thông tin khách, lịch sử mua | CUS-01 | Khách hàng | M07, M08 (đơn của khách) |
| M07 | Bán tại quầy | Giỏ hàng, giảm giá + duyệt PIN, thanh toán tiền mặt / chuyển khoản / thẻ / ví, hóa đơn, người tư vấn, đơn chờ giữ hàng, đổi trả và hoàn tiền | POS-01 → POS-05 | Đơn quầy, Dòng đơn, Duyệt giảm giá, Thanh toán | M09 (ca đang mở), M05 (tồn khả dụng, lô), M03 (SKU, giá), M06, M02 (người tư vấn) |
| M08 | Đơn website | Xử lý đơn khách đặt trên website ở kho tổng: trạng thái Mới → Hoàn thành / Hủy / Hoàn hàng, giao vận | ORD-02 → ORD-04 | Đơn website, Dòng đơn, Vận đơn | M16 (đơn khách đặt), M05 (giữ / xuất / nhập hoàn), M03, M06 |
| M09 | Ca thu ngân | Mở / đóng ca theo máy, tiền đầu ca, để tiền lại két, đếm theo mệnh giá, chênh lệch, kiểm tra và chốt lệch két từ nhiều nguồn, phiếu thu / chi | CSH-01, CSH-02 | Ca thu ngân, Bảng đếm, Hồ sơ lệch két, Kết quả đối chiếu, Phiếu thu chi | M07 (thanh toán), M11 (đã vào ca — D-040) |
| M10 | Ca làm | Ca mẫu (ca chính, ca ngắn), định mức theo khung giờ, đăng ký giờ rảnh, lịch tuần, công bố, đổi ca (Should) | SHF-01 → SHF-04 | Ca mẫu, Định mức, Đăng ký rảnh, Lịch tuần / phân công | M02 (nhân viên) |
| M11 | Chấm công | Lượt vào / ra (máy chấm công ở quầy, PIN + ảnh webcam — D-044), muộn, về sớm, giờ công, yêu cầu chỉnh công, công tạm tính của từng người, bảng công tháng, Quản lý rà rồi mỗi người xác nhận, chốt công | ATT-01 → ATT-05 | Lượt chấm, Yêu cầu chỉnh công, Bảng công, Kỳ công | M10 (ca được phân), M01 (cài đặt giờ mở chấm công, ân hạn) |
| M12 | Công việc | Giao việc cho từng người theo tuần, ngày, ca; việc mẫu; sửa, đổi người, xử lý việc dở; ảnh xác nhận | TSK-01, TSK-02 | Việc của từng người, Việc mẫu, Ảnh | M10 (lịch đã công bố, ai làm ca nào) |
| M13 | Lương | Chính sách lương, % hoa hồng, tạm ứng, bảng lương, khấu trừ hợp lệ, phiếu lương, phản hồi, trạng thái Đã trả | PAY-01 → PAY-04 | Chính sách lương, Tạm ứng, Bảng lương, Dòng lương, Phiếu lương, Phản hồi | M11 (bảng công đã chốt), M02 (mức lương, loại hình), M07 (doanh thu thuần theo người) |
| M14 | Báo cáo | Dashboard doanh thu, doanh số theo NV, chi phí lương / doanh thu, lợi nhuận gộp, dashboard rút gọn cho chủ | RPT-01 → RPT-04 | Định nghĩa chỉ số, cấu hình báo cáo (không sở hữu dữ liệu nghiệp vụ) | M07, M08, M05, M09, M13 |
| M15 | Thông báo | Gửi thông báo đẩy: lịch ca, duyệt, cảnh báo, phiếu lương | SYS-04 | Thông báo, Trạng thái gửi | Mọi phân hệ gửi yêu cầu |
| M16 | Website cho khách | Xem và tìm hàng, giỏ, đặt hàng, tài khoản khách, mã giảm giá, đánh giá, lịch hẹn tư vấn, cài đặt website | WEB-01 → WEB-15 | Tài khoản khách, Giỏ, Mã giảm giá, Đánh giá, Lịch hẹn, Khu vực giao | M03 (sản phẩm bật bán trên website), M05 (tồn kho tổng), M08 (trạng thái đơn), M07 (đổi trả) |

**Ai sở hữu hoa hồng?** M07 sở hữu *ai là người tư vấn* và *doanh thu thuần của đơn*. M13 sở hữu *% hoa hồng* và *số tiền hoa hồng* đã tính. Đơn website không có hoa hồng (BR-16). Như vậy đổi tỷ lệ hoa hồng không phải sửa đơn bán, và sửa đơn không tự đổi bảng lương đã khóa (BR-14).

## 4. Luồng dữ liệu giữa phân hệ

| Mã | Từ | Sang | Dữ liệu | Khi nào | Quy trình / quy tắc |
|---|---|---|---|---|---|
| F01 | M02 Nhân sự | M10 Ca làm | Nhân viên đang làm, loại hình | Khi xếp lịch | QT-04 |
| F02 | M10 Ca làm | M11 Chấm công | Ca được phân đã công bố | Mỗi lượt chấm | QT-05A C02 |
| F03 | M10 Ca làm | M12 Công việc | Lịch đã công bố; lịch thay đổi | Khi giao việc; khi sửa lịch | QT-04 → QT-07A, BR-33 (D-055) |
| F04 | M11 Chấm công | M09 Ca thu ngân | Người mở ca đã vào ca làm hôm nay | Khi mở ca thu ngân | QT-06 K02, BR-07 (D-040) |
| F05 | M09 Ca thu ngân | M07 Bán tại quầy | Ca thu ngân đang mở của máy | Mỗi lần bán | QT-01 S01, BR-07 |
| F06 | M07 Bán tại quầy | M09 Ca thu ngân | Thanh toán theo phương thức (tiền mặt, chuyển khoản, thẻ, ví) | Khi đơn hoàn tất | QT-01 S12 → QT-06 K05 |
| F07 | M11 Chấm công | M13 Lương | Bảng công đã chốt (giờ công, muộn, về sớm, làm thêm đã duyệt) | Cuối kỳ | QT-08A P03 → P04 |
| F08 | M02 Nhân sự | M13 Lương | Mức lương, loại hình | Khi tính lương | QT-08A P04, A-02 |
| F09 | M07 Bán tại quầy | M13 Lương | Doanh thu thuần theo người tư vấn, nhóm hàng; trả hàng | Khi đơn hoàn tất / trả | BR-11 |
| F10 | M16 Website | M08 Đơn website | Đơn khách đặt, cách trả, khu vực giao, mã đã dùng | Khi khách đặt hàng | QT-02, BR-45, BR-46 |
| F11 | M07 Bán tại quầy | M05 Kho | SKU, lô FEFO, số lượng bán → trừ tồn thực | Khi đơn hoàn tất | QT-01 S12, BR-03 |
| F12 | M08 Đơn website, M07 (đơn chờ) | M05 Kho | Giữ tồn / trả tồn giữ / xuất / nhập hoàn | Theo trạng thái đơn | QT-02, BR-06, BR-43 |
| F13 | M03 Hàng hóa | M05 Kho | SKU, loại hàng (thời trang / mỹ phẩm cần lô–HSD) | Khi nhận hàng, bán | BR-01, BR-02 |
| F14 | M04 Mua hàng | M05 Kho | Đơn đặt, SL đặt, giá đặt (dự kiến nhận); M05 trả về SL đã nhận | Khi nhận hàng | QT-03B, BR-23 → BR-29 |
| F15 | M06 Khách hàng | M07, M08, M16 | Thông tin khách, địa chỉ giao | Khi tạo đơn | QT-02 O01 |
| F16 | Các phân hệ nghiệp vụ | M14 Báo cáo | Doanh thu, doanh số NV, chi phí lương, giá vốn, lệch két | Theo kỳ báo cáo | RPT-01 → RPT-04 |

## 5. Một kịch bản đi xuyên phân hệ (số giả lập)

**Vy** đứng quầy, **Minh** tư vấn khách, ca Sáng 06:45–14:45.

| # | Việc | Phân hệ | Dữ liệu sinh ra |
|---|---|---|---|
| 1 | Lịch tuần công bố: Vy, Minh ca Sáng thứ Sáu | M10 | Phân công |
| 2 | 06:35 Vy chấm vào tại máy quầy (PIN + ảnh webcam, D-044) | M11 (F02) | Lượt vào 06:35; công tính từ 06:45 |
| 3 | Vy thấy 3 việc của mình, Minh thấy 4 việc; Quản lý giao từ Chủ nhật sau khi công bố lịch | M12 (F03) | Việc của từng người |
| 4 | Vy mở ca thu ngân máy POS-01, tiền đầu ca 1.000.000đ | M09 (F04 — đã chấm vào ở bước 2) | Ca thu ngân đang mở |
| 5 | Minh tư vấn, Vy thu 1.000.000đ tiền mặt, chọn Minh là người tư vấn | M07 (F05) | Đơn quầy; trừ tồn (F11); thanh toán vào ca (F06) |
| 6 | 14:45 Vy đóng ca, để lại két 1.000.000đ, nộp 1.000.000đ | M09 | Dự kiến 2.000.000đ, lệch 0 |
| 7 | Cuối tháng | M11 → M13 (F07); M07 → M13 (F09) | Giờ công của Vy và Minh; hoa hồng 1.000.000đ × % nhóm hàng cho **Minh**, không cho Vy |

## 6. Rà ranh giới và chồng chéo

| # | Điểm dễ chồng chéo | Đã chốt (D-043) |
|---|---|---|
| 1 | Phiếu nhận hàng thuộc Mua hàng hay Kho? | **Kho** (vì nó làm tăng tồn); Mua hàng giữ đơn đặt và đọc lại SL đã nhận (F14) |
| 2 | Nhân sự và Lương cùng có "mức lương" | Nhân sự giữ **mức lương cơ bản** trong hồ sơ (HR-01); Lương giữ **chính sách** (phụ cấp, % hoa hồng, hệ số BR-17, thưởng chuyên cần) |
| 3 | Ca làm và Chấm công | Ca làm sở hữu *kế hoạch* (lịch); Chấm công sở hữu *thực tế* (lượt vào/ra, giờ công) |
| 4 | Nhật ký thao tác (audit) | Nằm ở Nền tảng, dùng chung; mỗi phân hệ ghi vào |
| 5 | Nháp GPT tách Identity và Organization | Gộp thành **M01 Nền tảng** — 3 cửa hàng và 1 kho tổng cùng một chủ (D-065), chưa cần tách |
| 6 | Nháp GPT thiếu Mua hàng | Thêm **M04** theo D-031 (PUR-01, PUR-02 là Must) |
| 7 | Cài đặt ngưỡng (10%, 60 ngày, 5 phút, 200.000đ) | M01 giữ giá trị; phân hệ nghiệp vụ đọc khi kiểm tra |

## 7. Câu hỏi thiết kế, đã trả lời

| # | Câu hỏi | Trả lời ở |
|---|---|---|
| 1 | Một lần bán tại quầy ghi đồng thời Bán hàng + Kho + Ca thu ngân: cùng một service hay nhiều service với saga / outbox? | ADR-002: cùng commerce-service |
| 2 | Sự kiện "lịch thay đổi" (F03), "phiếu lương phát hành" gửi đồng bộ hay qua hàng đợi? | ADR-003: qua hàng đợi |
| 3 | Báo cáo đọc trực tiếp từ các phân hệ hay từ kho dữ liệu tổng hợp? | DOC-29 mục 4: đọc trực tiếp ở Mức 1 |
| 4 | Định danh dùng chung: mã chi nhánh, mã nhân viên, mã ca, mã kỳ lương | DOC-25 ERD |

## 8. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v2.0 | 24/12/2026 | D-065 → D-073: thêm M16 Website, M08 thành đơn website, giá vốn theo đợt, xác nhận công, bỏ luồng hoa hồng online | PO |
| v1.2 | 23/12/2026 | M07 bốn cách trả tiền, đổi trả có hoàn tiền (D-061, D-063); M09 để tiền lại két, số ví dụ mới (D-062) | PO |
| v1.1 | 22/12/2026 | M12, F03 theo D-055 (việc giao cho từng người, lấy từ lịch thay vì sự kiện vào ca); M09 theo D-056 | PO |
| v1.0 | 18/12/2026 | PO chốt cách chia 15 phân hệ và 4 điểm ranh giới mục 6 (D-043) | PO |
| v0.1 | 18/12/2026 | Bản nháp Day 05: 15 phân hệ, 16 luồng dữ liệu, kịch bản xuyên phân hệ, rà ranh giới; sửa nháp GPT (thêm Mua hàng, gộp Nền tảng, bỏ "phạt" khỏi Lương); hình fig-31 | PO |
