# DOC-19 (phần 1) — Sitemap Bloomie

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-19 Sitemap + User Flow — phần 1: Sitemap |
| Phiên bản | v2.1 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-073) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** Là đầu vào cho wireframe (DOC-20) và màn Stitch |
| Nguồn | DOC-15 (46 user story), DOC-16 (quyền), DOC-13 (use case), D-023 (Expo một codebase), module-catalog.md (M01 → M16) |
| Phần 2 | [user-flows.md](user-flows.md) |

## 1. Ba mặt giao diện, một codebase

Bloomie chạy từ **một codebase Expo** (D-023), có hai mặt cho nhân viên và một website cho khách (D-057):

| Mặt | Thiết bị | Ai dùng | Kiểu điều hướng |
|---|---|---|---|
| **Máy quầy + Quản trị** (web) | **Máy tính cảm ứng ở quầy**, chạy toàn màn hình (cài dạng PWA); laptop của Chủ / Quản lý | Nhân viên có ca, Quản lý, Chủ | Màn chờ máy quầy có nút lớn: Chấm công · Bán hàng · Việc của ca · Quản trị; người có ca vào nhanh bằng PIN; phần quản trị có thanh bên trái theo phân hệ |
| **App nhân viên** (iOS / Android) | Điện thoại riêng của nhân viên | Mọi người có ca, Chủ (xem nhanh) | 5 tab dưới; nội dung tab đổi theo vai trò. **Không có thu ngân, không có chấm công** (D-044) |
| **Website cho khách** (thêm 23/12, D-057) | Trình duyệt trên máy tính và điện thoại | Khách mua hàng, không cần tài khoản | Menu ngang theo ngành hàng, tìm kiếm, giỏ hàng; trên điện thoại là menu trượt. Danh sách màn ở mục 3b |

Màn hiện ra hay không do **quyền** quyết định (DOC-16): người không có quyền sẽ **không thấy mục menu**, không chỉ bị chặn khi bấm. Server vẫn kiểm tra quyền mọi lần gọi (Q1).

![Sitemap](../03-analysis/images/fig-38-sitemap.svg)

*Hình 38 — Sitemap hai mặt dành cho nhân viên. Website của khách ở hình 63. Ô đậm là màn Mức 1 (D-043); ô trắng làm trong Mức 2. Chữ nhỏ trong ô là vai trò thấy màn đó.*

## 2. Mặt Quản trị + Bán hàng (web)

Mã màn **W-xx**. Cột *Vai trò*: C = Chủ, Q = Quản lý, NV = Nhân viên (D-068). Cột Mức 1: ✅ cần cho luồng xương sống.

| Mã | Nhóm menu | Màn | Vai trò | Chức năng | Mức 1 |
|---|---|---|---|---|---|
| W-00 | — | Đăng nhập, quên mật khẩu (mã gửi qua email) | Tất cả | SYS-01 | ✅ |
| W-02 | Máy quầy | **Màn chờ máy quầy**: nút lớn Chấm công, Bán hàng, Việc của ca, Quản trị; Bán hàng thì nhập PIN | Tất cả có ca | SYS-01, SYS-03 | ✅ |
| W-03 | Máy quầy | **Chấm công**: nhập PIN, xem thẻ của mình, bấm Vào ca / Ra ca, webcam chụp, xem lại giờ vào, giờ ra | Có ca | ATT-01, ATT-02 | ✅ |
| W-04 | Máy quầy | **Việc của ca**: mỗi người một danh sách, tích bằng PIN của mình | Có ca | TSK-01, TSK-02 | |
| W-01 | Tổng quan | Dashboard: doanh thu hôm nay, đơn, ca thu ngân đang mở, cảnh báo kho, ca lệch két chờ kiểm tra | C, Q | RPT-01 | ✅ |
| W-10 | Bán hàng | **Màn bán tại quầy** (toàn màn hình: tìm / quét, giỏ, đơn chờ, giảm giá, thanh toán) | Q, NV | POS-01 → POS-04 | ✅ |
| W-11 | Bán hàng | Mở ca thu ngân | Q, NV | CSH-01 | ✅ |
| W-12 | Bán hàng | Đóng ca thu ngân (kiểm tra, để tiền lại két, đếm tiền nộp, đối chiếu) | Q, NV | CSH-01 | ✅ |
| W-13 | Bán hàng | Lịch sử hóa đơn, in lại | C, Q, NV | POS-03 | ✅ |
| W-14 | Bán hàng | Ca thu ngân; kiểm tra và chốt lệch két | C, Q | CSH-01 | ✅ |
| W-20 | Đơn website | Danh sách và chi tiết đơn khách đặt trên website: đã nhận tiền, đóng gói, giao, hủy, hoàn hàng | C, Q, NV | ORD-02 | |
| W-22 | Website | Yêu cầu đổi trả: duyệt, từ chối, kiểm hàng, hoàn tiền | C, Q, NV | WEB-09 | |
| W-23 | Website | Đánh giá của khách: trả lời, ẩn (bài hiện ngay khi gửi) | C, Q | WEB-10 | |
| W-24 | Website | Lịch hẹn tư vấn da, phối đồ theo từng cửa hàng | C, Q, NV | WEB-11 | |
| W-30 | Hàng hóa | Danh sách sản phẩm | C, Q, NV | PRD-02 | ✅ |
| W-31 | Hàng hóa | Tạo / sửa sản phẩm + biến thể size × màu / dung tích | C, Q | PRD-02, PRD-03 | ✅ |
| W-32 | Hàng hóa | Nhóm hàng, thương hiệu | C, Q | PRD-01 | ✅ |
| W-33 | Website | Hàng trên website: ảnh, mô tả, hiện hoặc ẩn | C, Q, NV | WEB-13 | |
| W-34 | Website | Mã giảm tiền, mã freeship | C, Q, NV | WEB-14 | |
| W-35 | Website | Trang chủ website: khối, banner | C, Q | WEB-15 | |
| W-36 | Website | Cài đặt website: phí giao theo khu vực, mức miễn phí, trả tiền, tạm đóng | C, Q | WEB-15 | |
| W-40 | Kho | Tồn kho theo biến thể / lô (tồn thực, giữ, khả dụng, tester) | C, Q, NV | INV-02 | ✅ |
| W-41 | Kho | Cảnh báo sắp hết, lô cận hạn | C, Q, NV | INV-03 | |
| W-50 | Mua hàng | Nhà cung cấp | C, Q | PUR-01 | |
| W-51 | Mua hàng | Đơn đặt hàng NCC, chọn nơi nhận | C, Q, NV | PUR-01 | |
| W-52 | Mua hàng | Phiếu nhận hàng (kiểm đếm, sửa số lượng, lô / HSD, xác nhận là xong) | C, Q, NV | PUR-02, INV-01 | |
| W-60 | Khách hàng | Danh sách, hồ sơ, lịch sử mua | C, Q, NV | CUS-01 | |
| W-70 | Nhân sự | Nhân sự: chia theo Chủ, Quản lý, Nhân viên từng nơi (D-079); hồ sơ, loại hình, chức vụ | C, Q | HR-01, SYS-02 | ✅ |
| W-71 | Ca làm | Ca mẫu + định mức | C, Q | SHF-01 | ✅ |
| W-72 | Ca làm | **Lưới lịch tuần** (nhân viên × ngày, ca rảnh, cảnh báo thiếu, công bố) | C, Q | SHF-02 | ✅ |
| W-73 | Chấm công | Bảng công tháng, ai chưa xác nhận, chốt công | C, Q | ATT-05 | ✅ |
| W-74 | Chấm công | Duyệt yêu cầu chỉnh công | C, Q | ATT-03 | ✅ |
| W-80 | Công việc | Giao việc: hôm nay, theo tuần, tất cả việc, việc mẫu | C, Q | TSK-01, TSK-02 | |
| W-90 | Lương | Chính sách lương từng nhân viên | C | PAY-01 | ✅ |
| W-91 | Lương | Tạm ứng (duyệt) | C | PAY-02 | |
| W-92 | Lương | **Bảng lương tháng** (nháp → khóa → đã trả, điều chỉnh) | C | PAY-03 | ✅ |
| W-93 | Lương | Câu hỏi về phiếu lương | C | PAY-04 | ✅ |
| W-95 | Báo cáo | Bán hàng theo ngày / kênh / sản phẩm | C, Q | RPT-01 | ✅ |
| W-96 | Báo cáo | Doanh số nhân viên, chi phí lương | C | RPT-02 | |
| W-98 | Cài đặt | 3 cửa hàng và kho tổng, **đăng ký máy chấm công**, ngưỡng nghiệp vụ | C | SYS-03 | ✅ |
| W-99 | Cài đặt | Vai trò của từng người | C | SYS-02 | ✅ |

## 3. App nhân viên (mobile)

Mã màn **M-xx**. Tab dưới cố định 5 tab; tab thứ tư đổi theo vai trò.

| Tab | Mã | Màn | Vai trò | Chức năng | Mức 1 |
|---|---|---|---|---|---|
| Hôm nay | M-01 | Ca hôm nay (chỉ xem): giờ ca, giờ đã chấm vào / ra, việc được giao | Có ca | SHF-03, ATT-02 | ✅ |
| Lịch | M-10 | Lịch tuần của tôi | Có ca | SHF-03 | ✅ |
| Lịch | M-11 | Đăng ký ca rảnh tuần sau | Có ca | SHF-03 | ✅ |
| Lịch | M-12 | Công của tôi: số công tạm tính trong tháng, cách tính từng ngày, gửi chỉnh công, **xác nhận công tháng** | Có ca | ATT-03, ATT-05 | ✅ |
| Việc | M-20 | Việc của tôi: hôm nay, sắp tới, đã xong | Có ca | TSK-01, TSK-02 | |
| Thu nhập | M-30 | Doanh số và hoa hồng tạm tính tháng này | Q, NV | RPT-02 (phần của tôi) | |
| Thu nhập | M-31 | Phiếu lương, xác nhận / phản hồi | Mọi nhân viên | PAY-04 | ✅ |
| Thu nhập | M-32 | Xin tạm ứng | Mọi nhân viên | PAY-02 | |
| Quản lý *(thay tab Thu nhập của Quản lý thành 2 mục)* | M-40 | Duyệt nhanh: chỉnh công, tạm ứng *(tạm ứng: Chủ)* | Q, C | ATT-03 | ✅ |
| Tổng quan *(chỉ Chủ)* | M-50 | Dashboard rút gọn: doanh thu hôm nay, ca thu ngân đang mở, hồ sơ chờ | C | RPT-04 | |
| Tôi | M-60 | Hồ sơ, đổi mật khẩu, **lấy mã PIN mới**, đăng xuất | Tất cả | SYS-01 | ✅ |
| (chuông) | M-70 | Thông báo | Tất cả | SYS-04 | ✅ |

**Chia việc giữa hai mặt (đã chốt D-002, D-044):** **máy tính cảm ứng ở quầy** làm bán hàng (W-10), ca thu ngân, **chấm công** (W-03, PIN + ảnh webcam), việc của ca (W-04) và quản trị. **App điện thoại** chỉ để xem lịch, đăng ký ca rảnh, gửi chỉnh công, xem phiếu lương, xin tạm ứng, nhận việc, thông báo, duyệt nhanh — **không bán hàng, không chấm công**. Máy quầy Windows không chạy được app Expo, nên "app máy quầy" là bản web cài toàn màn hình. Duyệt giảm giá vượt ngưỡng bằng **PIN Quản lý ngay trên máy quầy** (UC-10), không qua app.

## 3b. Website cho khách (D-057)

![Khách mua hàng trên website](images/fig-63-storefront-journey.svg)

*Hình 63 — Đường mua hàng và mã màn S-xx.*

| Nhóm | Mã | Chức năng |
|---|---|---|
| Xem hàng | S-01 → S-06, S-10 → S-12 | WEB-01, WEB-02, WEB-03, WEB-10 |
| Đặt hàng | S-20 → S-23 | WEB-04, WEB-05, WEB-06 |
| Theo dõi đơn | S-24, S-25 | WEB-07 |
| Tài khoản | S-30, S-31, S-33, S-34, S-37 | WEB-08 |
| Sau mua | S-35, S-36 | WEB-09, WEB-10 |
| Dịch vụ | S-40, S-41 | WEB-11 |
| Thông tin và lỗi | S-42 → S-49 | WEB-12 |

Trạng thái từng màn và quy tắc đi kèm: [storefront.md](storefront.md). Code trước 15/01/2027 (D-074).

## 4. Quy tắc điều hướng

| # | Quy tắc |
|---|---|
| N1 | Máy quầy luôn mở sẵn **W-02**. Chấm công → W-03 (không cần đăng nhập, chỉ PIN). Bán hàng: nhập PIN (D-078) → W-10 (chưa có ca thu ngân mở → W-11). Quản trị: Chủ / Quản lý đăng nhập mật khẩu → W-01; Nhân viên → W-02, ở kho tổng → W-40. Trên app: đăng nhập mật khẩu → M-01 |
| N2 | Màn bán W-10 không có thanh bên, chỉ có nút thoát về menu; thoát không đóng ca thu ngân |
| N3 | Mọi thông báo đẩy mở thẳng màn liên quan (deep link): lịch → M-10, phiếu lương → M-31, yêu cầu chỉnh công → M-40 / W-74 |
| N4 | Quản lý thấy mọi menu của Nhân viên, cộng phần quản lý nơi mình phụ trách |
| N5 | Chủ có ô chọn nơi ở menu: Tất cả, từng cửa hàng, Kho tổng. Quản lý, Nhân viên chỉ thấy nơi mình làm. Máy quầy tự biết mình ở cửa hàng nào (D-065) |
| N6 | Ở máy quầy, phần quản trị tự đăng xuất về W-02 sau 2 phút không thao tác, để người sau không dùng tài khoản Quản lý / Chủ |

## 5. Đếm

| Mặt | Số màn | Mức 1 ✅ |
|---|---|---|
| Web (máy quầy, quản trị) | 41 | 24 |
| Mobile | 12 | 8 |
| Website cho khách | 32 | 0 |
| **Tổng** | **85** | **32** |

Trước D-057 là 47 màn. Thêm 32 màn website và 7 màn quản trị website. D-066 bỏ W-21.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Sitemap web + mobile, 45 màn, quy tắc điều hướng, hình 38 | PO |
| v1.1 | 16/12/2026 | D-044: thêm nhóm Máy quầy (W-02 màn chờ, W-03 chấm công PIN + webcam, W-04 checklist); app bỏ chấm công và checklist; N1, N6; 47 màn | PO |
| v1.2 | 22/12/2026 | D-055: W-04, W-80, M-20 theo việc của từng người; D-056: W-14 kiểm tra lệch két | PO |
| v1.3 | 23/12/2026 | D-057: website cho khách (32 màn S-xx), 7 màn quản trị website, hình 63 | PO |
| v1.4 | 23/12/2026 | W-12 bốn bước (D-062); W-22 đổi trả có hoàn tiền (D-063) | PO |
| v2.0 | 24/12/2026 | D-065 → D-073: 3 vai trò, ô chọn nơi, bỏ W-21, W-20 là đơn website, M-12 xác nhận công; vẽ lại hình 38 | PO |
| v2.1 | 24/12/2026 | D-081: M-11 cho mọi người có ca | PO |
