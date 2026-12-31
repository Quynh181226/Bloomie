# DOC-16 — Permission Matrix (Ma trận phân quyền)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-16 |
| Phiên bản | v2.4 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075, D-080, D-083) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 3 vai trò × 70 dòng quyền, phủ 15 phân hệ và website |
| File chính | [permission-matrix.xlsx](permission-matrix.xlsx) (3 sheet: Ma trận quyền, Câu hỏi PO, Quy tắc chung). Bảng dưới là bản sao để đọc trên GitHub |
| Nguồn | DOC-13 Use Case, DOC-09 v1.3 (lane của từng bước), DOC-12 v1.9, Module Catalog DOC-24 v1.0, SYS-02 |
| Người soạn | PO |

## 1. Đọc ma trận thế nào

- Mỗi **dòng** là một loại dữ liệu hoặc thao tác; mỗi **cột** là một vai trò đăng nhập (SYS-02).
- Ký hiệu: **X** xem · **T** thêm · **S** sửa · **Ẩ** xóa / ẩn · **D** duyệt / xác nhận · **(m)** chỉ dữ liệu của mình · **—** không có quyền.
- **Ba vai trò (D-068):** Chủ, Quản lý, Nhân viên. Không tách Thu ngân và Kho, vì việc trong ca đổi theo từng ngày: ai cũng có thể đứng quầy, xếp đồ, nhận hàng.
- **Vai trò cộng dồn:** một người có hai vai trò thì có quyền của cả hai (Q3). Quản lý và Nhân viên đều có ca nên cùng có quyền "của mình": chấm công ở máy quầy, phiếu lương và yêu cầu trên app (D-044). Chủ cửa hàng không có ca làm theo giả định PS-01 nên không có các quyền đó, trừ khi được gán thêm vai trò.

![Bản đồ quyền](images/fig-34-permission-heatmap.svg)

*Hình 34 — Màu cho thấy ai giữ quyền **duyệt** (cam): Chủ giữ tiền lương, tạm ứng, chi trả; Quản lý giữ vận hành hằng ngày (chỉnh công, lịch ca, chênh lệch két, giảm giá). Nhân viên tự xác nhận việc nhận hàng.*

## 2. Quy tắc chung

| Mã | Quy tắc | Căn cứ |
|---|---|---|
| Q1 | Quyền kiểm tra ở **server** cho mọi API, không chỉ ẩn nút trên giao diện | SYS-02 |
| Q2 | Dữ liệu lọc theo nơi (cửa hàng, kho tổng) người dùng được gán; Chủ thấy tất cả. Nhân viên được xếp ca ở nơi khác thì ngày đó làm việc được ở nơi đó | SYS-02, PROJECT_CONTEXT mục 1 |
| Q3 | Một người nhiều vai trò: quyền là hợp của các vai trò | SYS-02 |
| Q4 | Không ai duyệt yêu cầu của chính mình (chỉnh công, tạm ứng, giảm giá) | Kiểm soát nội bộ |
| Q5 | Dữ liệu tính tự động (giờ công, giá vốn, tồn, hoa hồng) không sửa tay; chỉ đổi qua quy trình có duyệt và nhật ký | BR-10, BR-25, ATT-03 |
| Q6 | Dữ liệu đã khóa chỉ đọc: phiếu nhận đã xác nhận, kỳ công đã chốt, bảng lương đã khóa | BR-14, BR-27, BR-32 |

**Ví dụ Q4:** anh Huy (Quản lý) quên chấm ra ca ngày 10/12 và gửi yêu cầu chỉnh công. Anh không tự duyệt được; yêu cầu chuyển cho Chủ. Chủ luôn là người duyệt yêu cầu của Quản lý (D-070).

## 3. Ma trận

| # | Phân hệ | Tài nguyên / thao tác | Chức năng | Chủ | Quản lý | Nhân viên | Ghi chú |
|---|---|---|---|---|---|---|---|
| 1 | M01 Nền tảng | Tài khoản người dùng | SYS-02 | X T S Ẩ | X T | — | Có luôn khi thêm nhân viên (D-080); tự khóa khi hồ sơ là Ngừng làm việc |
| 2 | M01 Nền tảng | Gán vai trò theo từng nơi (cửa hàng, kho tổng) | SYS-02 | X T S | T | — | Quản lý chỉ gán Nhân viên ở nơi mình phụ trách, lúc thêm người mới (D-080) |
| 3 | M01 Nền tảng | Cửa hàng, kho tổng, đăng ký máy chấm công | SYS-03 | X T S | X S | — | Quản lý đăng ký máy ở nơi mình phụ trách |
| 4 | M01 Nền tảng | Ngưỡng nghiệp vụ (10%, 60 ngày, 200.000đ, ân hạn…) | SYS-03 | X S | X | — | Đổi ngưỡng ghi nhật ký |
| 5 | M01 Nền tảng | Mật khẩu của mình | SYS-01 | S (m) | S (m) | S (m) | Quên thì lấy mã qua email (D-072) |
| 6 | M02 Nhân sự | Hồ sơ nhân viên (thông tin chung, loại hình) | HR-01 | X T S | X T S | X (m) | Quản lý: nơi mình phụ trách |
| 7 | M02 Nhân sự | Mức lương | HR-01 | X S | — | X (m) | Chỉ Chủ xem của người khác (D-070) |
| 8 | M03 Hàng hóa | Nhóm hàng, thương hiệu | PRD-01 | X T S Ẩ | X T S Ẩ | X |  |
| 9 | M03 Hàng hóa | Sản phẩm, biến thể, SKU, mã vạch, lô | PRD-02, PRD-03 | X T S Ẩ | X T S Ẩ | X | Ẩn thay cho xóa khi đã có giao dịch |
| 10 | M03 Hàng hóa | Giá bán | PRD-02 | X S | X S | X | Đổi giá ghi nhật ký |
| 11 | M03 Hàng hóa | Giá vốn từng đợt nhập | INV-01 | X | X S | — | Lấy từ giá trên đơn đặt. Nhà cung cấp đổi giá thì Quản lý sửa ở phiếu nhận, có nhật ký (D-091) |
| 12 | M04 Mua hàng | Nhà cung cấp | PUR-01 | X | X T S Ẩ | X |  |
| 13 | M04 Mua hàng | Đơn đặt hàng NCC (lập, gửi, chọn nơi nhận) | PUR-01 | X | X T S | X | Nhân viên xem để biết hàng sắp về |
| 14 | M04 Mua hàng | Hủy đơn đặt chưa giao (ghi lý do) | PUR-02 | X | D | — | Đơn giao thiếu tự xong khi nhận (BR-23) |
| 15 | M05 Kho | Phiếu nhận hàng: kiểm đếm, sửa số lượng theo số nhận được | PUR-02, INV-01 | X | X T S | X T S | Ai trong ca cũng làm được (BR-24) |
| 16 | M05 Kho | Chọn nhận hay từ chối: thừa, ngoài đơn, HSD dưới ngưỡng, không có đơn | INV-01 | X | D | D | Người nhận quyết, ghi lý do (BR-24, BR-26, BR-28) |
| 17 | M05 Kho | Xác nhận phiếu nhận (tăng tồn) | INV-01 | X | D | D | Không chờ Quản lý; ghi tên người nhận (D-068) |
| 18 | M05 Kho | Tồn kho theo SKU / lô, tồn giữ, tồn khả dụng | INV-02 | X | X | X | Theo từng nơi; Quản lý và Nhân viên thấy nơi mình làm |
| 19 | M05 Kho | Cảnh báo hết hàng, lô cận hạn | INV-03 | X | X | X | BR-04 |
| 20 | M06 Khách hàng | Khách hàng, lịch sử mua | CUS-01 | X | X T S | X T S | SĐT không trùng |
| 21 | M07 Bán tại quầy | Đơn bán tại quầy: tạo, thanh toán, in hóa đơn | POS-01, POS-03 | X | X T | X T | Cần ca thu ngân đang mở (BR-07) |
| 22 | M07 Bán tại quầy | Chọn / đổi người tư vấn trước thanh toán | POS-04 | — | S | S | BR-11 |
| 23 | M07 Bán tại quầy | Giảm giá đến ngưỡng | POS-02 | — | T | T |  |
| 24 | M07 Bán tại quầy | Duyệt giảm giá vượt ngưỡng (PIN) | POS-02 | D | D | — | BR-08 |
| 25 | M07 Bán tại quầy | Xem đơn đã bán | POS-01 | X | X | X (m) | Nhân viên: đơn trong ca của mình; mở được đơn bất kỳ khi khách đưa hóa đơn |
| 26 | M08 Đơn website | Danh sách đơn website, chi tiết đơn | ORD-02 | X | X | X | Đơn do khách tự đặt; nhân viên kho tổng xử lý (D-066) |
| 27 | M08 Đơn website | Cập nhật Đóng gói, Đang giao, mã vận đơn | ORD-02 | X | S | S |  |
| 28 | M08 Đơn website | Bấm Đã nhận tiền, xác nhận Hoàn thành / Hoàn hàng | ORD-02 | X | S | S | BR-16, BR-45 |
| 29 | M08 Đơn website | Nhập hàng hoàn vào kho | ORD-02 | X | S | S |  |
| 30 | M08 Đơn website | Hủy đơn (Mới / Đóng gói) | ORD-02 | X | S | S | Trả tồn giữ, hoàn tiền nếu đã trả |
| 31 | M09 Ca thu ngân | Mở / đóng ca thu ngân, đếm tiền | CSH-01 | — | T (m) | T (m) | Ai trong ca cũng mở được; phải đã vào ca làm (BR-07) |
| 32 | M09 Ca thu ngân | Kiểm tra lệch két: đối chiếu từng nguồn, lưu tạm | CSH-01 | X S | X S | — | BR-20 (D-056) |
| 33 | M09 Ca thu ngân | Chốt, mở lại hồ sơ lệch két | CSH-01 | X D | D | X (m) | BR-20; người chốt khác người đứng ca; không tự trừ lương |
| 34 | M09 Ca thu ngân | Xem ca thu ngân, chênh lệch | CSH-01 | X | X | X (m) |  |
| 35 | M10 Ca làm | Ca mẫu, định mức người | SHF-01 | X | X T S Ẩ | — |  |
| 36 | M10 Ca làm | Lịch tuần: xếp, công bố (lý do nếu thiếu người) | SHF-02 | X | X T S D | — | BR-30 |
| 37 | M10 Ca làm | Đăng ký ca rảnh | SHF-03 | — | T S (m) | T S (m) | Từ thứ Hai đến hết thứ Bảy (BR-34) |
| 38 | M10 Ca làm | Xem lịch đã công bố | SHF-03 | X | X | X (m) |  |
| 39 | M11 Chấm công | Chấm vào / ra ca | ATT-01 | — | T (m) | T (m) | Chỉ tại máy quầy, PIN + ảnh webcam (BR-09, D-044); BR-31 |
| 40 | M11 Chấm công | Lượt chấm, giờ công, muộn / về sớm | ATT-02 | X | X | X (m) | Không ai sửa trực tiếp |
| 41 | M11 Chấm công | Gửi yêu cầu chỉnh công | ATT-03 | — | T (m) | T (m) |  |
| 42 | M11 Chấm công | Duyệt / từ chối chỉnh công | ATT-03 | X D | D | — | Q4; Chủ duyệt yêu cầu của Quản lý (D-070) |
| 43 | M11 Chấm công | Bảng công tháng: xác nhận công của mình; chốt công, mở lại chốt | ATT-05 | X | X D | X D (m) | Mỗi người xác nhận công của mình trước khi chốt (BR-44). Riêng mở lại chốt thì Chủ cũng được (D-095) |
| 44 | M12 Công việc | Việc mẫu để giao nhanh | TSK-01 | X | X T S Ẩ | — |  |
| 45 | M12 Công việc | Giao việc cho từng người: theo tuần, theo ngày, trong ca | TSK-01 | X | X T S Ẩ | — | BR-33 (D-055) |
| 46 | M12 Công việc | Đổi người, dời ngày, bỏ, trả lại việc | TSK-02 | X | X T S Ẩ | — | Báo người cũ và người mới |
| 47 | M12 Công việc | Việc của mình: tích xong, đính ảnh | TSK-02 | — | S (m) | S (m) | Chỉ người được giao (BR-33) |
| 48 | M13 Lương | Chính sách lương, % hoa hồng, thưởng chuyên cần | PAY-01 | X T S | — | X (m) | Chỉ Chủ (D-070) |
| 49 | M13 Lương | Xin tạm ứng | PAY-02 | — | T (m) | T (m) | BR-13, trần cộng dồn |
| 50 | M13 Lương | Duyệt tạm ứng | PAY-02 | D | — | — |  |
| 51 | M13 Lương | Bảng lương: xem nháp, điều chỉnh, bồi thường, duyệt, khóa | PAY-03 | X S D | — | — | BR-12, BR-14, BR-22; khóa là chốt hẳn (D-071) |
| 52 | M13 Lương | Đánh dấu Đã trả | PAY-03 | D | — | — |  |
| 53 | M13 Lương | Phiếu lương: xem, xác nhận, hỏi | PAY-04 | X | X D (m) | X D (m) | Chỉ phiếu của mình |
| 54 | M13 Lương | Trả lời câu hỏi về phiếu lương | PAY-04 | S | — | — | Không sửa bảng đã khóa (BR-14) |
| 55 | M14 Báo cáo | Dashboard bán hàng | RPT-01 | X | X | — |  |
| 56 | M14 Báo cáo | Doanh số theo nhân viên | RPT-02 | X | X | X (m) | NV thấy doanh số của mình |
| 57 | M14 Báo cáo | Chi phí lương / doanh thu | RPT-02 | X | — | — | Chỉ Chủ (D-070) |
| 58 | M14 Báo cáo | Dashboard rút gọn trên app | RPT-04 | X | — | — |  |
| 59 | M15 Thông báo | Thông báo đẩy của mình | SYS-04 | X | X | X |  |
| 60 | M07 Bán tại quầy | Đổi trả ở quầy: lập phiếu, đổi món, nhập tài khoản khách | POS-05 | X | X T | X T | Kiểm hàng đạt chính sách mới nhận (BR-38, D-085) |
| 61 | M07 Bán tại quầy | Duyệt hoàn tiền, chuyển khoản, nhập mã giao dịch | POS-05 | D | D | — | Người duyệt khác người lập phiếu (BR-38) |
| 62 | M07 Bán tại quầy | Cho đổi món lần thứ hai khi khách đổi ý | POS-05 | D | D | — | BR-05 |
| 63 | M09 Ca thu ngân | Để tiền lại két ngoài 950.000đ – 1.050.000đ (PIN) | CSH-01 | D | D | — | BR-40 |
| 64 | M16 Website | Yêu cầu đổi trả từ website (W-22) | WEB-09 | X S D | X S D | X S | Nhân viên kiểm hàng, không duyệt tiền |
| 65 | M16 Website | Đánh giá: trả lời, ẩn (W-23) | WEB-10 | X S Ẩ | X S Ẩ | — | Không sửa lời khách |
| 66 | M16 Website | Lịch hẹn tư vấn (W-24) | WEB-11 | X T S | X T S | X | Theo từng cửa hàng |
| 67 | M16 Website | Hàng trên website: ảnh, mô tả, bật tắt (W-33) | WEB-13 | X T S | X T S | X |  |
| 68 | M16 Website | Mã giảm giá, freeship (W-34) | WEB-14 | X T S Ẩ | X | X | BR-46 |
| 69 | M16 Website | Trang chủ website (W-35) | WEB-15 | X S | X S | — |  |
| 70 | M16 Website | Phí giao, cách trả tiền, tạm đóng (W-36) | WEB-15 | X S | X | — | BR-45 |

## 4. Câu hỏi cho PO

Không còn câu hỏi mở. PO trả lời ngày 24/12/2026:

| Mã | Câu hỏi | Đã chốt |
|---|---|---|
| PO-14 | Quản lý có xem được mức lương, bảng lương, chi phí lương của người khác không? | **Không**, chỉ Chủ (D-070) |
| PO-15 | Người nhận hàng có tự xác nhận phiếu nhận được không? | **Có.** Ai trong ca nhận và nhập máy là xong, không chờ Quản lý (D-068) |
| PO-16 | Quản lý xin chỉnh công của chính mình thì ai duyệt? | **Chủ** (D-070) |

## 5. Truy vết

- Mỗi dòng có cột **Chức năng** → nối về DOC-01 / Excel *Tính năng* và về use case DOC-13.
- Mỗi quyền **D** của Quản lý / Chủ khớp một lane trong DOC-09: S06 (QT-01); K09, K13 (QT-06); L07 (QT-04); K04 (QT-05B); P03, P05 → P10 (QT-08A); R05, R06 (QT-08B).
- DOC-32 Security & RBAC Design (Tuần 4) sẽ chuyển bảng này thành danh sách quyền kỹ thuật (permission code) cho Spring Security.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: 59 dòng quyền × 4 vai trò, 6 quy tắc chung, file Excel, hình 34; câu hỏi PO-14 → PO-16 | PO |
| v1.1 | 16/12/2026 | D-044: dòng 3 đăng ký máy chấm công; dòng 39 chỉ chấm tại máy quầy | PO |
| v1.2 | 22/12/2026 | D-056: dòng 32, 33 (không còn xác nhận tại máy, thêm kiểm tra và chốt lệch két); D-055: dòng 44 → 47 (giao việc cho từng người) | PO |
| v1.3 | 23/12/2026 | Ghi chú quyền đổi trả và quyết định tiền để lại két (D-062, D-063) | PO |
| v2.0 | 24/12/2026 | D-068: gộp Thu ngân và Kho thành Nhân viên, còn 3 vai trò; nhận hàng không chờ Quản lý; trả lời PO-14 → PO-16; thêm 11 dòng (60 → 70) cho đổi trả, để tiền lại két và website | PO |
| v2.1 | 24/12/2026 | D-080: Quản lý tự thêm nhân viên ở nơi mình (dòng 1, 2); loại hình chuyển từ dòng 7 sang dòng 6 | PO |
| v2.2 | 24/12/2026 | D-083: Chủ được ẩn sản phẩm (dòng 9) | PO |
| v2.3 | 24/12/2026 | D-084: dòng 60 gồm cả hoàn tiền; dòng 61, 62 không còn là duyệt hoàn tiền theo mức, thay bằng chuyển khoản cho khách và cho đổi lần hai | PO |
| v2.4 | 24/12/2026 | D-085: dòng 60 đổi tên; dòng 61 lại là duyệt hoàn tiền (D, D, —), gồm cả chuyển khoản | PO |
