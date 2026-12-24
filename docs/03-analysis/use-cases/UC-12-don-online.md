# UC-12 — Xử lý đơn website

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.2 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên kho tổng |
| Actor tham gia | Khách mua trên website (đặt, trả tiền, hủy) · Quản lý kho tổng · Đơn vị vận chuyển (bên ngoài) |
| Chức năng | ORD-02 (+ WEB-05 → WEB-07) |
| Quy trình | QT-02 (DOC-09), bước O02 → O15 |
| Quy tắc | BR-06, BR-16, BR-21, BR-42, BR-45 |

Từ 24/12/2026, đơn Facebook, Zalo nhập tay đã bỏ (D-066). Mọi đơn online do khách tự đặt trên website và lấy hàng ở **kho tổng**.

## 1. Mục tiêu

Đóng gói và giao đúng đơn khách đặt, không bán vượt tồn của kho tổng, khách luôn biết đơn đang ở đâu.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Khách bấm Đặt hàng trên website |
| Tiền điều kiện | Sản phẩm đang bật bán trên website, kho tổng còn tồn khả dụng. Nhân viên kho tổng đã đăng nhập |
| Hậu điều kiện thành công | Đơn **Hoàn thành**; tồn thực của kho tổng đã trừ lúc giao; doanh thu (không gồm phí ship) vào dòng Website; không có hoa hồng (BR-16) |
| Hậu điều kiện khác | **Hủy**: trả tồn giữ, hoàn đủ tiền nếu đã trả. **Hoàn hàng**: phần còn bán được cộng lại tồn thực |

## 3. Trạng thái đơn

`Mới` → `Đóng gói` → `Đang giao` → `Hoàn thành` · nhánh: `Mới / Đóng gói` → `Hủy` · `Đang giao` → `Hoàn hàng`. Chi tiết: SM-01 trong DOC-26.

| Trạng thái | Tồn thực | Tồn giữ | Doanh thu |
|---|---|---|---|
| Mới, trả khi nhận hàng (COD) | Không đổi | **+ SL đơn** | Chưa |
| Mới, chuyển khoản **chưa trả** | Không đổi | **Không giữ** (BR-45) | Chưa |
| Đóng gói | Không đổi | + SL đơn | Chưa |
| Đang giao | **− SL đơn** | − SL đơn (cùng một lần ghi) | Chưa |
| Hoàn thành | — | — | Ghi vào dòng Website |
| Hủy (trước giao) | — | − SL đơn (nếu đang giữ) | Không |
| Hoàn hàng | + phần còn bán được (khi nhập hoàn) | — | Không |

## 4. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Khách: điền địa chỉ, chọn COD hoặc chuyển khoản, áp mã nếu có, đặt hàng | Kiểm tra tồn khả dụng kho tổng, tính phí giao theo khu vực, tạo đơn **Mới**; COD thì giữ tồn |
| 2 | Khách chuyển khoản: quét QR. Nhân viên kho tổng: thấy tiền vào, bấm **Đã nhận tiền** | Kiểm tra lại tồn, giữ tồn; hết hàng → A2 |
| 3 | Nhân viên kho tổng: lấy hàng, đóng gói, cập nhật **Đóng gói** | Gửi email cho khách |
| 4 | Nhân viên kho tổng: bàn giao vận chuyển, nhập mã vận đơn | Chuyển **Đang giao**: trừ tồn thực và giải phóng tồn giữ trong **cùng một giao dịch** |
| 5 | Nhân viên kho tổng: nhận kết quả giao thành công, đối soát tiền COD, xác nhận | Chuyển **Hoàn thành**; ghi doanh thu |

## 5. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 1 | Không đủ tồn khả dụng | Báo món hết ngay trên trang, giữ các món còn lại trong giỏ; không tạo đơn |
| A2 | 2 | Tiền đã vào nhưng hàng vừa hết | Đơn **Hủy**, chờ **hoàn đủ tiền**; báo khách qua email (BR-45) |
| A3 | 2 → 4 | Khách tự hủy khi chưa giao đi | Chuyển **Hủy**, trả tồn giữ, hoàn tiền nếu đã trả |
| A4 | 5 | Giao thất bại | Chuyển **Hoàn hàng**. Hàng về thì kiểm số lượng, tình trạng, nhập hoàn phần còn bán được |

## 6. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Hủy đơn đã **Đang giao** | Không cho hủy; chỉ đi nhánh Hoàn hàng |
| E2 | Hai khách cùng đặt món cuối cùng | Server kiểm tra và giữ tồn trong một giao dịch; người sau nhận thông báo hết hàng (A1) |
| E3 | Thiếu mã vận đơn khi chuyển Đang giao | Không cho chuyển |

## 7. Ví dụ (số giả lập, khớp QT-02)

Son màu 02 ở kho tổng: tồn thực 10. Khách đặt COD 3 thỏi → giữ 3, khả dụng 7. Khách hủy khi đang Đóng gói → giữ về 0, khả dụng 10. Nếu không hủy và bàn giao → tồn thực 7, giữ 0. Giao thành công đơn 350.000đ + ship 30.000đ → doanh thu dòng Website ghi **350.000đ**.

## 8. Kiểm thử

Kịch bản QT-02 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-02-tồn-của-một-sku-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-ORD-02, US-WEB-02 → US-WEB-04.
