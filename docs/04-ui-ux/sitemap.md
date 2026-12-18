# DOC-19 (phần 1) — Sitemap Bloomie

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-19 Sitemap + User Flow — phần 1: Sitemap |
| Phiên bản | v1.1 |
| Ngày cập nhật | 16/12/2026 (T016) |
| Trạng thái | **Nháp chờ PO duyệt.** Là đầu vào cho wireframe (DOC-20) và màn Stitch |
| Nguồn | DOC-15 (37 user story), DOC-16 (quyền), DOC-13 (use case), D-023 (Expo một codebase), module-catalog.md (M01 → M15) |
| Phần 2 | [user-flows.md](user-flows.md) |

## 1. Hai mặt giao diện, một codebase

Bloomie chạy từ **một codebase Expo** (D-023) nhưng có **hai mặt giao diện** vì hai nhóm người dùng làm việc rất khác nhau:

| Mặt | Thiết bị | Ai dùng | Kiểu điều hướng |
|---|---|---|---|
| **Máy quầy + Quản trị** (web) | **Máy tính cảm ứng ở quầy**, chạy toàn màn hình (cài dạng PWA); laptop của Chủ / Quản lý | Mọi người có ca (chấm công), Thu ngân, Kho, Quản lý, Chủ | Màn chờ máy quầy có nút lớn: Chấm công · Bán hàng · Checklist ca · Quản trị; thu ngân vào nhanh bằng PIN; phần quản trị có thanh bên trái theo phân hệ |
| **App nhân viên** (iOS / Android) | Điện thoại riêng của nhân viên | Mọi người có ca, Chủ (xem nhanh) | 5 tab dưới; nội dung tab đổi theo vai trò. **Không có thu ngân, không có chấm công** (D-044) |

Màn hiện ra hay không do **quyền** quyết định (DOC-16): người không có quyền sẽ **không thấy mục menu**, không chỉ bị chặn khi bấm. Server vẫn kiểm tra quyền mọi lần gọi (Q1).

![Sitemap](../03-analysis/images/fig-38-sitemap.svg)

*Hình 38 — Sitemap hai mặt giao diện. Ô cam là màn thuộc luồng xương sống Mức 1 (D-043); ô xanh làm trong Mức 2. Chữ nhỏ trong ô là vai trò thấy màn đó.*

## 2. Mặt Quản trị + Bán hàng (web)

Mã màn **W-xx**. Cột *Vai trò*: C = Chủ, Q = Quản lý, T = Thu ngân, K = Kho. Cột Mức 1: ✅ cần cho luồng xương sống.

| Mã | Nhóm menu | Màn | Vai trò | Chức năng | Mức 1 |
|---|---|---|---|---|---|
| W-00 | — | Đăng nhập, quên mật khẩu | Tất cả | SYS-01 | ✅ |
| W-02 | Máy quầy | **Màn chờ máy quầy**: nút lớn Chấm công, Bán hàng, Checklist ca, Quản trị; vào nhanh bằng PIN | Tất cả có ca | SYS-01, SYS-03 | ✅ |
| W-03 | Máy quầy | **Chấm công**: chọn tên, nhập PIN, webcam tự chụp, báo kết quả vào / ra, muộn | Có ca | ATT-01, ATT-02 | ✅ |
| W-04 | Máy quầy | Checklist của ca đang làm | Có ca | TSK-01 | |
| W-01 | Tổng quan | Dashboard: doanh thu hôm nay, đơn, ca thu ngân đang mở, cảnh báo kho, hồ sơ chờ | C, Q | RPT-01 | ✅ |
| W-10 | Bán hàng | **Màn bán tại quầy** (toàn màn hình: tìm / quét, giỏ, đơn chờ, giảm giá, thanh toán) | T, Q | POS-01 → POS-04 | ✅ |
| W-11 | Bán hàng | Mở ca thu ngân | T, Q | CSH-01 | ✅ |
| W-12 | Bán hàng | Đóng ca thu ngân (đếm tiền, lý do chênh lệch) | T, Q | CSH-01 | ✅ |
| W-13 | Bán hàng | Lịch sử hóa đơn, in lại | C, Q, T | POS-03 | ✅ |
| W-14 | Bán hàng | Ca thu ngân và hồ sơ thiếu tiền | C, Q | CSH-01 | ✅ |
| W-20 | Đơn online | Danh sách đơn theo trạng thái (Mới → Hoàn thành / Hoàn hàng) | C, Q, T, K | ORD-02 | |
| W-21 | Đơn online | Tạo / chi tiết đơn online | Q, T | ORD-01 | |
| W-30 | Hàng hóa | Danh sách sản phẩm | C, Q, K | PRD-02 | ✅ |
| W-31 | Hàng hóa | Tạo / sửa sản phẩm + biến thể size × màu / dung tích | C, Q | PRD-02, PRD-03 | ✅ |
| W-32 | Hàng hóa | Nhóm hàng, thương hiệu | C, Q | PRD-01 | ✅ |
| W-40 | Kho | Tồn kho theo biến thể / lô (tồn thực, giữ, khả dụng, tester) | C, Q, K | INV-02 | ✅ |
| W-41 | Kho | Cảnh báo sắp hết, lô cận hạn | C, Q, K | INV-03 | |
| W-50 | Mua hàng | Nhà cung cấp | C, Q | PUR-01 | |
| W-51 | Mua hàng | Đơn đặt hàng NCC | C, Q | PUR-01 | |
| W-52 | Mua hàng | Phiếu nhận hàng (kiểm đếm, lô / HSD, xác nhận) | Q, K | PUR-02, INV-01 | |
| W-60 | Khách hàng | Danh sách, hồ sơ, lịch sử mua | C, Q, T | CUS-01 | |
| W-70 | Nhân sự | Nhân viên (hồ sơ, loại hình, vai trò) | C, Q | HR-01, SYS-02 | ✅ |
| W-71 | Ca làm | Ca mẫu + định mức | C, Q | SHF-01 | ✅ |
| W-72 | Ca làm | **Lưới lịch tuần** (nhân viên × ngày, ca rảnh, cảnh báo thiếu, công bố) | C, Q | SHF-02 | ✅ |
| W-73 | Chấm công | Bảng công tháng, chốt công | C, Q | ATT-05 | ✅ |
| W-74 | Chấm công | Duyệt yêu cầu chỉnh công | C, Q | ATT-03 | ✅ |
| W-80 | Công việc | Checklist mẫu theo ca, việc lẻ | C, Q | TSK-01, TSK-02 | |
| W-90 | Lương | Chính sách lương từng nhân viên | C | PAY-01 | ✅ |
| W-91 | Lương | Tạm ứng (duyệt) | C | PAY-02 | |
| W-92 | Lương | **Bảng lương tháng** (nháp → khóa → đã trả, điều chỉnh) | C | PAY-03 | ✅ |
| W-93 | Lương | Phản hồi phiếu lương | C | PAY-04 | ✅ |
| W-95 | Báo cáo | Bán hàng theo ngày / kênh / sản phẩm | C, Q | RPT-01 | ✅ |
| W-96 | Báo cáo | Doanh số nhân viên, chi phí lương | C | RPT-02 | |
| W-98 | Cài đặt | Cửa hàng, chi nhánh, **đăng ký máy chấm công**, ngưỡng nghiệp vụ | C | SYS-03 | ✅ |
| W-99 | Cài đặt | Vai trò và phân quyền | C | SYS-02 | ✅ |

## 3. App nhân viên (mobile)

Mã màn **M-xx**. Tab dưới cố định 5 tab; tab thứ tư đổi theo vai trò.

| Tab | Mã | Màn | Vai trò | Chức năng | Mức 1 |
|---|---|---|---|---|---|
| Hôm nay | M-01 | Ca hôm nay (chỉ xem): giờ ca, giờ đã chấm vào / ra, việc được giao | Có ca | SHF-03, ATT-02 | ✅ |
| Lịch | M-10 | Lịch tuần của tôi | Có ca | SHF-03 | ✅ |
| Lịch | M-11 | Đăng ký ca rảnh tuần sau | Bán thời gian | SHF-03 | ✅ |
| Lịch | M-12 | Lịch sử chấm công + gửi yêu cầu chỉnh công | Có ca | ATT-03 | ✅ |
| Việc | M-20 | Việc lẻ được giao | Có ca | TSK-02 | |
| Thu nhập | M-30 | Doanh số và hoa hồng tạm tính tháng này | T, Q | RPT-02 (phần của tôi) | |
| Thu nhập | M-31 | Phiếu lương, xác nhận / phản hồi | Mọi nhân viên | PAY-04 | ✅ |
| Thu nhập | M-32 | Xin tạm ứng | Mọi nhân viên | PAY-02 | |
| Quản lý *(thay tab Thu nhập của Quản lý thành 2 mục)* | M-40 | Duyệt nhanh: chỉnh công, tạm ứng *(tạm ứng: Chủ)* | Q, C | ATT-03 | ✅ |
| Tổng quan *(chỉ Chủ)* | M-50 | Dashboard rút gọn: doanh thu hôm nay, ca thu ngân đang mở, hồ sơ chờ | C | RPT-04 | |
| Tôi | M-60 | Hồ sơ, đổi mật khẩu, **đổi mã PIN chấm công**, đăng xuất | Tất cả | SYS-01 | ✅ |
| (chuông) | M-70 | Thông báo | Tất cả | SYS-04 | ✅ |

**Chia việc giữa hai mặt (đã chốt D-002, D-044):** **máy tính cảm ứng ở quầy** làm bán hàng (W-10), ca thu ngân, **chấm công** (W-03, PIN + ảnh webcam), checklist ca (W-04) và quản trị. **App điện thoại** chỉ để xem lịch, đăng ký ca rảnh, gửi chỉnh công, xem phiếu lương, xin tạm ứng, nhận việc, thông báo, duyệt nhanh — **không bán hàng, không chấm công**. Máy quầy Windows không chạy được app Expo, nên "app máy quầy" là bản web cài toàn màn hình. **Đề xuất (chờ PO):** duyệt giảm giá vượt ngưỡng bằng **PIN Quản lý ngay trên máy quầy** (UC-10), không qua app.

## 4. Quy tắc điều hướng

| # | Quy tắc |
|---|---|
| N1 | Máy quầy luôn mở sẵn **W-02**. Chấm công → W-03 (không cần đăng nhập, chỉ PIN). Bán hàng: thu ngân nhập PIN → W-10 (chưa có ca thu ngân mở → W-11). Quản trị: Chủ / Quản lý đăng nhập mật khẩu → W-01; Kho → W-40. Trên app: đăng nhập mật khẩu → M-01 |
| N2 | Màn bán W-10 không có thanh bên, chỉ có nút thoát về menu; thoát không đóng ca thu ngân |
| N3 | Mọi thông báo đẩy mở thẳng màn liên quan (deep link): lịch → M-10, phiếu lương → M-31, yêu cầu chỉnh công → M-40 / W-74 |
| N4 | Người có hai vai trò (Q3) thấy hợp hai bộ menu, không phải chuyển vai trò |
| N5 | Bản đầu một chi nhánh: không có bộ chọn chi nhánh; thêm khi mở chi nhánh 2 (NFR-B6) |
| N6 | *Đề xuất:* ở máy quầy, phần quản trị tự đăng xuất về W-02 sau 2 phút không thao tác, để người sau không dùng tài khoản Quản lý / Chủ |

## 5. Đếm

| Mặt | Số màn | Mức 1 ✅ |
|---|---|---|
| Web | 35 | 24 |
| Mobile | 12 | 8 |
| **Tổng** | **47** | **32** |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Sitemap web + mobile, 45 màn, quy tắc điều hướng, hình 38 | BA (Claude) |
| v1.1 | 16/12/2026 | D-044: thêm nhóm Máy quầy (W-02 màn chờ, W-03 chấm công PIN + webcam, W-04 checklist); app bỏ chấm công và checklist; N1, N6; 47 màn | BA (Claude) |
