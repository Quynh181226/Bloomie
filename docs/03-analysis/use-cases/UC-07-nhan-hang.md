# UC-07 — Nhận hàng theo đơn, nhập kho theo lô

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.2 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên đang trong ca (ở cửa hàng hoặc kho tổng) |
| Actor tham gia | Người giao của nhà cung cấp (bên ngoài), đồng ý số lượng nhận |
| Chức năng | PUR-02, INV-01, PRD-03 |
| Quy trình | QT-03B (DOC-09), bước N01 → N09, sửa theo D-068 |
| Quy tắc | BR-02, BR-04, BR-23 → BR-29, BR-41, BR-42 · ngoại lệ E-01 → E-11 (review-qt03-receiving.md) |

## 1. Mục tiêu

Nhập kho **đúng số nhận được và đúng lô / hạn dùng**, xong đơn ngay lúc giao, để tồn và giá vốn khớp thực tế và mỹ phẩm hết hạn không bao giờ vào kho.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Hàng NCC giao tới kèm phiếu giao |
| Tiền điều kiện | Người nhận đã vào ca. Có đơn đặt ở trạng thái *Đã gửi* tới nơi này (UC-06) — hoặc phiếu không có đơn (A1). SKU đã tồn tại (E-11) |
| Hậu điều kiện thành công | Phiếu nhận **Đã xác nhận, khóa**, ghi tên người nhận (BR-24, BR-27); tồn của nơi nhận tăng theo **SL nhập kho = SL thực giao − SL từ chối** đúng SKU / lô (BR-25); tạo đợt giá vốn mới (BR-41); đơn đặt thành *Đã nhận* (BR-23) |
| Hậu điều kiện thất bại | Phiếu ở **Nháp**; tồn, giá vốn, đơn đặt không đổi |

## 3. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Nhân viên: tìm đơn sắp về của nơi mình bằng mã đơn, gõ 3 số cuối cũng ra (D-090) | Hiện SKU và SL đặt |
| 2 | Nhân viên: đếm cùng người giao; dòng nào thiếu, hỏng, sai mẫu thì **sửa số lượng theo số nhận được**, chọn lý do; mỹ phẩm nhập **số lô + HSD** (một SKU nhiều lô thì tách dòng). Không thấy giá nhập (D-091) | Lưu phiếu **Nháp**; vẫn lưu SL đặt để đối chiếu (BR-23) |
| 3 | | Kiểm tra: dòng mỹ phẩm thiếu lô / HSD; **lô đã hết hạn → tự chuyển vào SL từ chối** (BR-29); lô còn hạn nhưng dưới ngưỡng nhận (60 ngày, BR-26); nhận thừa, hàng ngoài đơn (BR-24) |
| 4 | Nhân viên: người giao đồng ý số lượng, bấm **Xác nhận** | Khóa phiếu, ghi tên người nhận và giờ; tăng tồn; tạo đợt giá vốn theo giá trên đơn đặt; cảnh báo lô dưới 60 ngày (BR-04) |
| 5 | | Đơn đặt → **Đã nhận**. Kết thúc, không chờ Quản lý |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 1 | Không có đơn đặt (mua gấp, ký gửi) | Lập phiếu **không có đơn**, bắt buộc ghi lý do, rồi đi tiếp như thường (BR-28) |
| A2 | 3 | Dòng mỹ phẩm thiếu lô / HSD | Bổ sung, hoặc chuyển dòng sang từ chối; phiếu vẫn Nháp (BR-02) |
| A3 | 3 | Nhận thừa, hàng ngoài đơn, HSD dưới ngưỡng nhận | Người nhận chọn **nhận** hoặc **trả lại ngay**, ghi lý do → bước 4 (BR-24, BR-26) |
| A4 | 5 | Vẫn cần số còn thiếu | Quản lý bấm **Đặt lại phần thiếu**: máy tạo đơn mới có sẵn số thiếu (BR-23) |
| A5 | Sau 5 | Giá trên phiếu giao khác giá đặt | Quản lý bấm **Sửa giá nhập** trên phiếu. Tồn giữ nguyên, phiếu có dấu lệch giá, có nhật ký (BR-27, D-091) |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Chọn "nhận" cho lô đã hết hạn | Không có lựa chọn này; dòng luôn ở SL từ chối (BR-29) |
| E2 | Sửa phiếu đã xác nhận | Không cho sửa số lượng; dùng điều chỉnh tồn có lý do (INV-04) hoặc trả NCC (INV-08) — đều là Should (BR-27) |
| E3 | SKU trên phiếu giao chưa có | Quản lý tạo SKU trước (UC-05) rồi mới kiểm đếm |
| E4 | SL từ chối > SL thực giao | Không cho lưu dòng |
| E5 | Người nhận chưa vào ca | Không cho lập phiếu |

## 6. Ví dụ (số giả lập, khớp T03-1, T03-5, T03-8)

Đặt 20 áo cho Cửa hàng 1. Giao 18, rách 1 → Vy sửa thành **17**, người giao đồng ý, bấm Xác nhận: tồn +17, đơn *Đã nhận*. Lần khác: 10 chai serum, 4 chai thuộc lô đã hết hạn → tự từ chối 4, nhập kho 6. Giá vốn: 10 áo nhập 100.000đ rồi 10 áo nhập 120.000đ, bán 200.000đ → 10 áo đầu lãi 100.000đ, 10 áo sau lãi 80.000đ mỗi áo.

## 7. Quyền

Nhân viên và Quản lý đều nhận và xác nhận được ở nơi mình đang có ca (DOC-16 dòng 15 → 17). Quản lý xem lại mọi phiếu, thấy ai nhận, dòng nào thiếu, hỏng, lệch giá.

## 8. Kiểm thử

T03-1 → T03-8 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-03). Tiêu chí nghiệm thu: DOC-15 US-PUR-02, US-INV-01.
