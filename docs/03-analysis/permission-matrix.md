# DOC-16 — Permission Matrix (Ma trận phân quyền)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-16 |
| Phiên bản | v1.3 |
| Ngày cập nhật | 23/12/2026 (D-062, D-063) |
| Trạng thái | **Nháp chờ PO duyệt.** 4 vai trò × 59 dòng quyền, phủ 15 phân hệ (D-043). Có 3 câu hỏi PO-14 → PO-16 (mục 4) — ma trận đã áp đề xuất, đánh ⚑ |
| File chính | [permission-matrix.xlsx](permission-matrix.xlsx) (3 sheet: Ma trận quyền, Câu hỏi PO, Quy tắc chung). Bảng dưới là bản sao để đọc trên GitHub |
| Nguồn | DOC-13 Use Case, DOC-09 v1.3 (lane của từng bước), DOC-12 v1.4, Module Catalog DOC-24 v1.0, SYS-02 |
| Người soạn | BA (Claude) · PO duyệt |

## 1. Đọc ma trận thế nào

- Mỗi **dòng** là một loại dữ liệu hoặc thao tác; mỗi **cột** là một vai trò đăng nhập (SYS-02).
- Ký hiệu: **X** xem · **T** thêm · **S** sửa · **Ẩ** xóa / ẩn · **D** duyệt / xác nhận · **(m)** chỉ dữ liệu của mình · **—** không có quyền · **⚑** đề xuất chờ PO.
- **Vai trò cộng dồn:** một người có hai vai trò thì có quyền của cả hai (Q3). Quản lý, Thu ngân, Kho đều là Nhân viên có ca nên cùng có quyền "của mình": chấm công ở máy quầy, phiếu lương và yêu cầu trên app (D-044). Chủ cửa hàng không có ca làm theo giả định PS-01 nên không có các quyền đó, trừ khi được gán thêm vai trò.

![Bản đồ quyền](images/fig-34-permission-heatmap.svg)

*Hình 34 — Màu cho thấy ai giữ quyền **duyệt** (cam): Chủ giữ tiền lương, tạm ứng, chi trả; Quản lý giữ vận hành hằng ngày (nhận hàng, chỉnh công, lịch ca, chênh lệch két).*

## 2. Quy tắc chung

| Mã | Quy tắc | Căn cứ |
|---|---|---|
| Q1 | Quyền kiểm tra ở **server** cho mọi API, không chỉ ẩn nút trên giao diện | SYS-02 |
| Q2 | Dữ liệu lọc theo chi nhánh người dùng được gán; Chủ thấy mọi chi nhánh | SYS-02, PROJECT_CONTEXT mục 1 |
| Q3 | Một người nhiều vai trò: quyền là hợp của các vai trò | SYS-02 |
| Q4 | Không ai duyệt yêu cầu của chính mình (chỉnh công, tạm ứng, giảm giá) | Kiểm soát nội bộ |
| Q5 | Dữ liệu tính tự động (giờ công, giá vốn, tồn, hoa hồng) không sửa tay; chỉ đổi qua quy trình có duyệt và nhật ký | BR-10, BR-25, ATT-03 |
| Q6 | Dữ liệu đã khóa chỉ đọc: phiếu nhận đã xác nhận, kỳ công đã chốt, bảng lương đã khóa | BR-14, BR-27, BR-32 |

**Ví dụ Q4:** anh Huy (Quản lý) quên chấm ra ca ngày 10/12 và gửi yêu cầu chỉnh công. Anh không tự duyệt được; yêu cầu chuyển cho Chủ. Cửa hàng Bloomie chỉ có một Quản lý nên Chủ là người duyệt dự phòng (đề xuất PO-16).

## 3. Ma trận

| # | Phân hệ | Tài nguyên / thao tác | Chức năng | Chủ | Quản lý | Thu ngân | Kho | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 | M01 Nền tảng | Tài khoản người dùng | SYS-02 | X T S Ẩ | X | — | — | Chủ tạo tài khoản, khóa khi nghỉ việc |
| 2 | M01 Nền tảng | Gán vai trò theo chi nhánh | SYS-02 | X T S | — | — | — | Một người nhiều vai trò |
| 3 | M01 Nền tảng | Cửa hàng, chi nhánh, đăng ký máy chấm công | SYS-03 | X T S | X | — | — |  |
| 4 | M01 Nền tảng | Ngưỡng nghiệp vụ (10%, 60 ngày, 200.000đ, ân hạn…) | SYS-03 | X S | X | — | — | Đổi ngưỡng ghi nhật ký |
| 5 | M01 Nền tảng | Mật khẩu của mình | SYS-01 | S (m) | S (m) | S (m) | S (m) |  |
| 6 | M02 Nhân sự | Hồ sơ nhân viên (thông tin chung) | HR-01 | X T S | X T S | X (m) | X (m) |  |
| 7 | M02 Nhân sự | Mức lương, loại hình | HR-01 | X S | — ⚑ | X (m) | X (m) | PO-14 |
| 8 | M03 Hàng hóa | Nhóm hàng, thương hiệu | PRD-01 | X T S Ẩ | X T S Ẩ | X | X |  |
| 9 | M03 Hàng hóa | Sản phẩm, biến thể, SKU, mã vạch, lô | PRD-02, PRD-03 | X T S | X T S Ẩ | X | X | Ẩn thay cho xóa khi đã có giao dịch |
| 10 | M03 Hàng hóa | Giá bán | PRD-02 | X S | X S | X | X | Đổi giá ghi nhật ký |
| 11 | M03 Hàng hóa | Giá vốn bình quân | INV-01 | X | X | — | — | Tự tính, không ai sửa tay |
| 12 | M04 Mua hàng | Nhà cung cấp | PUR-01 | X | X T S Ẩ | — | X |  |
| 13 | M04 Mua hàng | Đơn đặt hàng NCC (lập, gửi) | PUR-01 | X | X T S | — | X | Kho xem để biết hàng sắp về |
| 14 | M04 Mua hàng | Đóng đơn đặt còn thiếu (ghi lý do) | PUR-02 | X | D | — | — | BR-23 |
| 15 | M05 Kho | Phiếu nhận hàng: lập nháp, kiểm đếm | PUR-02, INV-01 | X | X T S | — | X T S | BR-23, BR-25 |
| 16 | M05 Kho | Quyết điểm cần duyệt (thừa, ngoài đơn, HSD dưới ngưỡng, không có đơn) | INV-01 | X | D | — | — | BR-24, BR-26, BR-28 |
| 17 | M05 Kho | Xác nhận phiếu nhận (tăng tồn) | INV-01 | X | D | — | — ⚑ | PO-15 |
| 18 | M05 Kho | Tồn kho theo SKU / lô, tồn giữ, tồn khả dụng | INV-02 | X | X | X | X | Thu ngân thấy tồn khả dụng |
| 19 | M05 Kho | Cảnh báo hết hàng, lô cận hạn | INV-03 | X | X | — | X | BR-04 |
| 20 | M06 Khách hàng | Khách hàng, lịch sử mua | CUS-01 | X | X T S | X T S | X | SĐT không trùng |
| 21 | M07 Bán tại quầy | Đơn bán tại quầy: tạo, thanh toán, in hóa đơn | POS-01, POS-03 | X | X T | X T | — | Cần ca thu ngân đang mở (BR-07) |
| 22 | M07 Bán tại quầy | Chọn / đổi người tư vấn trước thanh toán | POS-04 | — | S | S | — | BR-11 |
| 23 | M07 Bán tại quầy | Giảm giá đến ngưỡng | POS-02 | — | T | T | — |  |
| 24 | M07 Bán tại quầy | Duyệt giảm giá vượt ngưỡng (PIN) | POS-02 | D | D | — | — | BR-08 |
| 25 | M07 Bán tại quầy | Xem đơn đã bán | POS-01 | X | X | X (m) | — | Thu ngân: đơn trong ca của mình |
| 26 | M08 Đơn online | Tạo đơn, sửa đơn Mới, gán người chốt | ORD-01 | X | X T S | X T S | X | BR-16 |
| 27 | M08 Đơn online | Cập nhật Đóng gói, Đang giao, mã vận đơn | ORD-02 | X | S | X | S |  |
| 28 | M08 Đơn online | Xác nhận Hoàn thành / Hoàn hàng | ORD-02 | X | S | S | — | BR-16 |
| 29 | M08 Đơn online | Nhập hàng hoàn vào kho | ORD-02 | X | S | — | S |  |
| 30 | M08 Đơn online | Hủy đơn (Mới / Đóng gói) | ORD-02 | X | S | S | — | Trả tồn giữ |
| 31 | M09 Ca thu ngân | Mở / đóng ca thu ngân, đếm tiền | CSH-01 | — | T (m) | T (m) | — | Phải đã vào ca làm (BR-07) |
| 32 | M09 Ca thu ngân | Kiểm tra lệch két: đối chiếu từng nguồn, lưu tạm | CSH-01 | X S | X S | — | — | BR-20 (D-056) |
| 33 | M09 Ca thu ngân | Chốt, mở lại hồ sơ lệch két | CSH-01 | X D | D | X (m) | — | BR-20; người chốt ≠ thu ngân của ca; không tự trừ lương |
| 34 | M09 Ca thu ngân | Xem ca thu ngân, chênh lệch | CSH-01 | X | X | X (m) | — |  |
| 35 | M10 Ca làm | Ca mẫu, định mức người | SHF-01 | X | X T S Ẩ | — | — |  |
| 36 | M10 Ca làm | Lịch tuần: xếp, công bố (lý do nếu thiếu người) | SHF-02 | X | X T S D | — | — | BR-30 |
| 37 | M10 Ca làm | Đăng ký ca rảnh | SHF-03 | — | T S (m) | T S (m) | T S (m) | Từ thứ Hai đến hết thứ Bảy (BR-34) |
| 38 | M10 Ca làm | Xem lịch đã công bố | SHF-03 | X | X | X (m) | X (m) |  |
| 39 | M11 Chấm công | Chấm vào / ra ca | ATT-01 | — | T (m) | T (m) | T (m) | Chỉ tại máy quầy, PIN + ảnh webcam (BR-09, D-044); BR-31 |
| 40 | M11 Chấm công | Lượt chấm, giờ công, muộn / về sớm | ATT-02 | X | X | X (m) | X (m) | Không ai sửa trực tiếp |
| 41 | M11 Chấm công | Gửi yêu cầu chỉnh công | ATT-03 | — | T (m) | T (m) | T (m) |  |
| 42 | M11 Chấm công | Duyệt / từ chối chỉnh công | ATT-03 | X D ⚑ | D | — | — | Q4; Chủ duyệt dự phòng (PO-16) |
| 43 | M11 Chấm công | Bảng công tháng, chốt công, mở lại chốt | ATT-05 | X | X D | X (m) | X (m) | BR-32 |
| 44 | M12 Công việc | Việc mẫu để giao nhanh | TSK-01 | X | X T S Ẩ | — | — |  |
| 45 | M12 Công việc | Giao việc cho từng người: theo tuần, theo ngày, trong ca | TSK-01 | X | X T S Ẩ | — | — | BR-33 (D-055) |
| 46 | M12 Công việc | Đổi người, dời ngày, bỏ, trả lại việc | TSK-02 | X | X T S Ẩ | — | — | Báo người cũ và người mới |
| 47 | M12 Công việc | Việc của mình: tích xong, đính ảnh | TSK-02 | — | S (m) | S (m) | S (m) | Chỉ người được giao (BR-33) |
| 48 | M13 Lương | Chính sách lương, % hoa hồng, thưởng chuyên cần | PAY-01 | X T S | — ⚑ | X (m) | X (m) | PO-14 |
| 49 | M13 Lương | Xin tạm ứng | PAY-02 | — | T (m) | T (m) | T (m) | BR-13, trần cộng dồn |
| 50 | M13 Lương | Duyệt tạm ứng | PAY-02 | D | — | — | — |  |
| 51 | M13 Lương | Bảng lương: xem nháp, điều chỉnh, bồi thường, duyệt, khóa | PAY-03 | X S D | — ⚑ | — | — | BR-12, BR-14, BR-22; PO-14 |
| 52 | M13 Lương | Đánh dấu Đã trả | PAY-03 | D | — | — | — |  |
| 53 | M13 Lương | Phiếu lương: xem, xác nhận, phản hồi | PAY-04 | X | X D (m) | X D (m) | X D (m) | Chỉ phiếu của mình |
| 54 | M13 Lương | Trả lời phản hồi, điều chỉnh kỳ sau | PAY-04 | S | — | — | — | BR-14 |
| 55 | M14 Báo cáo | Dashboard bán hàng | RPT-01 | X | X | — | — |  |
| 56 | M14 Báo cáo | Doanh số theo nhân viên | RPT-02 | X | X | X (m) | — | NV thấy doanh số của mình |
| 57 | M14 Báo cáo | Chi phí lương / doanh thu | RPT-02 | X | — ⚑ | — | — | PO-14 |
| 58 | M14 Báo cáo | Dashboard rút gọn trên app | RPT-04 | X | — | — | — |  |
| 59 | M15 Thông báo | Thông báo đẩy của mình | SYS-04 | X | X | X | X |  |

## 4. Câu hỏi cho PO

| Mã | Câu hỏi | Đề xuất (đã áp, ⚑) | Lý do | Nếu chọn khác |
|---|---|---|---|---|
| PO-14 | Quản lý có được xem **mức lương, chính sách lương, bảng lương, chi phí lương** của người khác không? | **Không**, chỉ Chủ. Quản lý vẫn chốt công (đầu vào của lương) nhưng không thấy số tiền | SYS-02 ghi "nhân viên không xem được lương người khác"; Quản lý cũng hưởng lương; QT-08A để Chủ rà và duyệt bảng lương | Thêm quyền X cho Quản lý ở 4 dòng ⚑ của M02, M13, M14 |
| PO-16 | Quản lý duy nhất gửi yêu cầu chỉnh công của chính mình thì **ai duyệt**? | **Chủ duyệt dự phòng** (ô Chủ ở dòng "Duyệt / từ chối chỉnh công" = X D ⚑) | Q4 không cho tự duyệt; cửa hàng Bloomie chỉ có 1 Quản lý | Cho Quản lý tự duyệt kèm nhật ký (yếu kiểm soát) |
| PO-15 | Nhân viên kho có được **tự xác nhận** phiếu nhận khi không có điểm nào cần Quản lý quyết không? | **Không**, Kho lập và kiểm đếm, Quản lý xác nhận (giữ QT-03B N07) | Xác nhận làm tăng tồn và đổi giá vốn; tách người đếm và người xác nhận giảm sai sót, gian lận | Đổi ô Kho ở dòng "Xác nhận phiếu nhận" thành D khi phiếu không có điểm cần quyết; sửa QT-03B N07 |

## 5. Truy vết

- Mỗi dòng có cột **Chức năng** → nối về DOC-01 / Excel *Tính năng* và về use case DOC-13.
- Mỗi quyền **D** khớp một lane Quản lý / Chủ trong DOC-09: N06, N07 (QT-03B); S06 (QT-01); K09, K13 (QT-06); L07 (QT-04); K04 (QT-05B); P03, P05 → P10 (QT-08A); R05, R06 (QT-08B).
- DOC-32 Security & RBAC Design (Tuần 4) sẽ chuyển bảng này thành danh sách quyền kỹ thuật (permission code) cho Spring Security.

- **Bổ sung 23/12 (D-062, D-063), chưa thêm dòng vào bảng và Excel vì POS-05 chưa xếp vào mốc giao:** Thu ngân lập phiếu đổi trả, tự đổi món ngang giá; Quản lý duyệt hoàn tới 500.000đ; Chủ duyệt trên mức đó và mọi phiếu do Quản lý lập. Để tiền lại két ngoài 950.000đ – 1.050.000đ cần PIN Quản lý.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: 59 dòng quyền × 4 vai trò, 6 quy tắc chung, file Excel, hình 34; câu hỏi PO-14 → PO-16 | BA (Claude) |
| v1.1 | 16/12/2026 | D-044: dòng 3 đăng ký máy chấm công; dòng 39 chỉ chấm tại máy quầy | BA (Claude) |
| v1.2 | 22/12/2026 | D-056: dòng 32, 33 (không còn xác nhận tại máy, thêm kiểm tra và chốt lệch két); D-055: dòng 44 → 47 (giao việc cho từng người) | BA (Claude) |
| v1.3 | 23/12/2026 | Ghi chú quyền đổi trả và quyết định tiền để lại két (D-062, D-063) | BA (Claude) |
