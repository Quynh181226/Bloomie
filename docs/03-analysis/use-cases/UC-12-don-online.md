# UC-12 — Tạo và xử lý đơn online

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.0 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Thu ngân / Bán hàng (người tạo và chốt đơn) |
| Actor tham gia | Nhân viên kho (đóng gói, bàn giao, nhập hoàn) · Quản lý · Khách hàng, Đơn vị vận chuyển (bên ngoài) |
| Chức năng | ORD-01, ORD-02 (+ CUS-01 qua UC-11) |
| Quy trình | QT-02 (DOC-09), bước O01 → O15 |
| Quy tắc | BR-06, BR-16, BR-21 |

## 1. Mục tiêu

Ghi mọi đơn Facebook/Zalo vào Bloomie ngay khi khách chốt, **giữ tồn** để không bán trùng (PPH-22, PPH-29), theo dõi đơn tới khi Hoàn thành / Hủy / Hoàn hàng và ghi doanh số cho người chốt đơn.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Khách chốt đơn qua tin nhắn |
| Tiền điều kiện | Nhân viên đã đăng nhập. **Không** cần ca thu ngân (đơn online không thu tiền tại két) |
| Hậu điều kiện thành công | Đơn **Hoàn thành**; tồn thực đã trừ đúng lúc giao; doanh thu (không gồm phí ship) và doanh số của người chốt đơn được ghi (BR-16) |
| Hậu điều kiện khác | **Hủy**: trả tồn giữ. **Hoàn hàng**: phần còn bán được cộng lại tồn thực; không phát sinh hoa hồng |

## 3. Trạng thái đơn

`Mới` → `Đóng gói` → `Đang giao` → `Hoàn thành` · nhánh: `Mới / Đóng gói` → `Hủy` · `Đang giao` → `Hoàn hàng`. Máy trạng thái chi tiết vẽ ở DOC-26 (Tuần 3).

| Trạng thái | Tồn thực | Tồn giữ | Doanh số |
|---|---|---|---|
| Mới, Đóng gói | Không đổi | **+ SL đơn** | Chưa |
| Đang giao | **− SL đơn** | − SL đơn (cùng một lần ghi) | Chưa |
| Hoàn thành | — | — | Ghi cho người chốt đơn |
| Hủy (trước giao) | — | − SL đơn | Không |
| Hoàn hàng | + phần còn bán được (khi nhập hoàn) | — | Không |

## 4. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Bán hàng: tạo đơn — SĐT khách, địa chỉ, SKU / SL, phí ship, kênh (Facebook / Zalo), chuyển khoản trước hoặc COD, **người chốt đơn** (mặc định là mình) | Tìm / tạo khách (UC-11) |
| 2 | | Kiểm tra tồn khả dụng từng dòng, không tính tester (BR-06, BR-21) |
| 3 | | Đủ → tạo đơn **Mới**, **giữ tồn** (tồn giữ tăng, tồn thực chưa đổi) |
| 4 | Kho: lấy hàng, đóng gói, cập nhật **Đóng gói** | |
| 5 | Kho: bàn giao vận chuyển, nhập mã vận đơn | Chuyển **Đang giao**: trừ tồn thực và giải phóng tồn giữ trong **cùng một giao dịch** |
| 6 | Bán hàng: nhận kết quả giao thành công, đối soát tiền (COD / chuyển khoản trước), xác nhận | Chuyển **Hoàn thành**; ghi doanh thu (không gồm phí ship), ghi doanh số cho người chốt đơn (BR-16) |

## 5. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 2 | Không đủ tồn khả dụng | Báo dòng thiếu; trao đổi với khách, sửa đơn → bước 2. Khách thôi → không tạo đơn, không giữ hàng |
| A2 | 4, 5 | Khách hủy khi đơn còn Mới / Đóng gói (chưa bàn giao) | Chuyển **Hủy**, trả tồn giữ |
| A3 | 6 | Giao thất bại | Chuyển **Hoàn hàng** (tồn chưa cộng). Khi hàng về kho: Kho kiểm số lượng, tình trạng → ghi nhập hoàn, cộng tồn thực phần còn bán được |
| A4 | 1 | Người chốt đơn khác người nhập đơn | Chọn người chốt đơn; người đóng gói không hưởng hoa hồng (BR-16) |

## 6. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Hủy đơn đã **Đang giao** | Không cho hủy; chỉ đi nhánh Hoàn hàng |
| E2 | Hai nhân viên cùng giữ SKU cuối cùng (một bán tại quầy, một tạo đơn online) | Server kiểm tra và giữ tồn trong một giao dịch; người sau nhận thông báo không đủ tồn (A1) |
| E3 | Thiếu mã vận đơn khi chuyển Đang giao | Không cho chuyển |

## 7. Ví dụ (số giả lập, khớp QT-02)

Son màu 02: tồn thực 10, chưa giữ → khả dụng 10. Tạo đơn 3 thỏi → giữ 3, khả dụng 7. Khách hủy khi đang Đóng gói → giữ về 0, khả dụng 10. Nếu không hủy và bàn giao → tồn thực 7, giữ 0. Giao thành công đơn 350.000đ + ship 30.000đ → doanh thu ghi **350.000đ** cho người chốt đơn.

## 8. Chưa đặc tả (chuyển SRS / Tuần 3)

Giữ tồn mỹ phẩm theo SKU hay theo lô (FEFO cho đơn online); hàng hoàn một phần hoặc hỏng; hoàn tiền đơn đã chuyển khoản trước rồi hủy; đối soát COD hàng loạt.

## 9. Kiểm thử

Kịch bản QT-02 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-02-tồn-của-một-sku-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-ORD-01, US-ORD-02.
