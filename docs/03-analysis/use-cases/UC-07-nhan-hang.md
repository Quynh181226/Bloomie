# UC-07 — Nhận hàng theo đơn, nhập kho theo lô

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.0 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên kho |
| Actor tham gia | Quản lý (quyết điểm cần duyệt, xác nhận phiếu) · Nhà cung cấp (bên ngoài) |
| Chức năng | PUR-02, INV-01, PRD-03 |
| Quy trình | QT-03B (DOC-09), bước N01 → N09 |
| Quy tắc | BR-02, BR-04, BR-23 → BR-29 · ngoại lệ E-01 → E-11 (review-qt03-receiving.md) |

## 1. Mục tiêu

Nhập kho **đúng số thực nhận và đúng lô / hạn dùng**, không sửa số lượng đã đặt, để tồn và giá vốn khớp thực tế và mỹ phẩm hết hạn không bao giờ vào kho.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Hàng NCC giao tới kèm phiếu giao |
| Tiền điều kiện | Có đơn đặt ở trạng thái *Đã gửi* hoặc *Nhận một phần* (UC-06) — hoặc phiếu không có đơn (A1). SKU đã tồn tại (E-11) |
| Hậu điều kiện thành công | Phiếu nhận **Đã xác nhận, khóa** (BR-27); tồn tăng theo **SL nhập kho = SL thực nhận − SL từ chối** đúng SKU / lô (BR-25); giá vốn bình quân cập nhật; đơn đặt cộng SL thực nhận và đổi trạng thái (BR-23) |
| Hậu điều kiện thất bại | Phiếu ở **Nháp**; tồn, giá vốn, đơn đặt không đổi |

## 3. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Kho: tìm đơn đặt theo mã đơn / NCC | Hiện hàng dự kiến: SKU, SL đặt còn lại |
| 2 | Kho: kiểm đếm từng dòng — **SL thực nhận**, **SL từ chối** + lý do (hỏng, sai mẫu / size / màu, sai hàng); mỹ phẩm nhập **số lô + HSD** (một SKU về nhiều lô thì tách dòng); giá thực tế trên phiếu giao | Lưu phiếu **Nháp**; SL đặt trên đơn không bị sửa (BR-23) |
| 3 | Kho: gửi phiếu | Kiểm tra: dòng mỹ phẩm thiếu lô / HSD; **lô đã hết hạn → tự chuyển vào SL từ chối, lý do "hết hạn"** (BR-29); lô còn hạn nhưng HSD **dưới ngưỡng nhận** (mặc định 60 ngày, BR-26); nhận thừa / hàng ngoài đơn (BR-24); giá khác giá đặt → **đánh dấu lệch giá**, không chặn (BR-27) |
| 4 | | Không có điểm cần quyết → chuyển Quản lý xác nhận |
| 5 | Quản lý: xem phiếu, **xác nhận** | Khóa phiếu; tăng tồn theo SL nhập kho; cập nhật giá vốn bình quân theo giá thực tế; cảnh báo lô dưới 60 ngày (BR-04); cộng SL thực nhận vào đơn đặt |
| 6 | | Đơn đặt nhận đủ → **Đã nhận đủ**. Kết thúc |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 1 | Không có đơn đặt (mua gấp, ký gửi) | Lập phiếu **không có đơn**, ghi lý do; bắt buộc qua A3 trước khi xác nhận (BR-28, E-09) |
| A2 | 3 | Dòng mỹ phẩm thiếu lô / HSD | Kho bổ sung, hoặc chuyển dòng sang từ chối; phiếu vẫn Nháp (BR-02, E-07) |
| A3 | 4 | Có điểm cần quyết: thừa / ngoài đơn, HSD dưới ngưỡng nhận, phiếu không có đơn | Quản lý quyết **từng điểm**: nhận hoặc từ chối / trả lại; ghi lý do → bước 5 (BR-24, BR-26, BR-28) |
| A4 | 6 | Đơn còn thiếu | Đơn **Nhận một phần**. Quản lý chọn: chờ đợt sau (đợt sau chạy lại UC-07) hoặc **đóng đơn** có lý do → *Đã đóng* (BR-23, E-01) |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Quản lý chọn "nhận" cho lô đã hết hạn | Không có lựa chọn này; dòng luôn ở SL từ chối (BR-29) |
| E2 | Sửa phiếu đã xác nhận | Không cho sửa; dùng điều chỉnh tồn có lý do (INV-04) hoặc trả NCC (INV-08) — đều là Should (BR-27, E-10) |
| E3 | SKU trên phiếu giao chưa có | Tạo SKU trước (UC-05) rồi mới kiểm đếm (E-11) |
| E4 | SL từ chối > SL thực nhận | Không cho lưu dòng |

## 6. Ví dụ (số giả lập, khớp T03-1, T03-5, T03-8)

Đặt 200 serum C. Đợt 1 giao 195, 3 chai móp → SL nhập kho **192**, đơn *Nhận một phần* (thiếu 5). Đợt khác: 10 chai, 4 chai thuộc lô đã hết hạn → tự từ chối 4, nhập kho 6. Giá vốn: đang có 10 sp × 80.000đ, nhập 5 sp × 110.000đ → (800.000 + 550.000) ÷ 15 = **90.000đ**.

## 7. Quyền

Kho lập và kiểm đếm; **Quản lý xác nhận** (DOC-16, đề xuất PO-15: Kho không tự xác nhận).

## 8. Kiểm thử

T03-1 → T03-8 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-03). Tiêu chí nghiệm thu: DOC-15 US-PUR-02, US-INV-01.
