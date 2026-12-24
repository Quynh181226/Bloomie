# Bloomie · Prompt Stitch cho màn Mức 1

| Mục | Nội dung |
|---|---|
| Phiên bản | v0.1 · 18/12/2026 (chuẩn bị cho T023 → T025) |
| Trạng thái | **Nháp chờ PO duyệt** — chưa sinh màn nào: Stitch MCP chưa kết nối được trong phiên này (xem mục 5) |
| Đi trước | [stitch-pilot-prompts.md](stitch-pilot-prompts.md) đã có prompt W-02, W-03, W-10 |
| Dựa trên | [wireframes.md](wireframes.md) (hình 53 → 56), [design-system.md](design-system.md) mục 6 (khối DESIGN.md), [sitemap](sitemap.md) |

![Hình 56 — Wireframe app nhân viên (tham chiếu bố cục khi sinh T025)](images/fig-56-wire-app.svg)

## 1. Cách dùng

1. Tạo một project Stitch "Bloomie Mức 1". Nạp khối DESIGN.md (design-system.md mục 6) làm design system của project.
2. Mỗi prompt dưới đây sinh **một** màn. Dán **phần chung** của nhóm vào đầu, rồi dán prompt riêng.
3. Đặt tên thiết kế đúng mã màn (ví dụ "W-11 · Mở ca thu ngân") để Figma và RTM dò được.
4. Sau khi sinh: so với wireframe cùng mã; sửa bằng `edit_screens` thay vì sinh lại từ đầu.
5. Mọi tên người, SKU, tiền, giờ là dữ liệu giả lập; không đưa dữ liệu thật vào Stitch.

## 2. T023 — Web máy quầy (còn lại) và quản trị bán hàng, hàng hóa, kho

**Phần chung máy quầy:** `Desktop 1440 × 900 cho Bloomie, phần mềm nội bộ cửa hàng thời trang và mỹ phẩm Bloomie, chạy web toàn màn hình trên máy cảm ứng ở quầy. Theo design system Bloomie. Tiếng Việt tự nhiên. Thanh trên 80 px: nút "← Về máy quầy" bên trái, "Bloomie · Máy quầy 01 · 06:42" bên phải. Không sidebar. Nút ≥ 48 px, chữ ≥ 16 px.`

**Phần chung quản trị:** `Desktop 1440 × 900 cho Bloomie, web quản trị. Theo design system Bloomie. Menu trái 220 px: logo Bloomie, "Chi nhánh 1 ▾", các mục Tổng quan, Bán hàng, Hàng hóa, Kho, Nhân sự, Ca làm, Chấm công, Lương, Báo cáo, Cài đặt; mục đang mở có nền trắng. Thanh trên có tiêu đề màn và một nút chính bên phải nếu có. Bảng dòng 48 px, số tiền canh phải.`

| Mã | Prompt riêng |
|---|---|
| W-11 | Màn "Mở ca thu ngân". Thẻ giữa màn: "Phạm Thảo Vy · Quầy 01", huy hiệu xanh "✓ Đã vào ca làm lúc 06:42". Khối "Tiền đầu ca" đếm theo 6 mệnh giá 500.000 → 10.000, mỗi dòng có ô số lượng và thành tiền. Nút chính "Mở ca · 1.000.000đ". Ghi chú nhỏ: chỉ mở được khi đã chấm vào ca làm. |
| W-12 | Màn "Đóng ca thu ngân". Trái: đếm tiền theo 8 mệnh giá. Phải: đối chiếu Tiền đầu ca 1.000.000đ, Bán tiền mặt 4.250.000đ, Chuyển khoản (không vào két) 2.180.000đ, Tiền mặt dự kiến 5.250.000đ, Đã đếm 5.200.000đ. Banner đỏ "Chênh lệch −50.000đ (thiếu)" + dòng "Bắt buộc lý do · đóng ca ngay, Quản lý kiểm tra sau". Ô lý do. Nút màu accent "Đóng ca và in biên bản". Không có ô PIN Quản lý. Không có chữ "phạt". |
| W-00 | Màn đăng nhập web quản trị trên nền ngà. Thẻ giữa: logo Bloomie, ô "SĐT hoặc email", ô "Mật khẩu", nút "Đăng nhập", dòng nhỏ "Quên mật khẩu? Liên hệ Chủ hoặc Quản lý". |
| W-01 | "Tổng quan hôm nay". 4 thẻ số: Doanh thu 12.480.000đ, Số đơn 38, Ca thu ngân đang mở 1, Cảnh báo kho 6. Biểu đồ cột doanh thu theo giờ 07:00 → 22:00. Khối "Việc chờ bạn": 2 yêu cầu chỉnh công, 1 ca lệch két chờ kiểm tra, 3 lô cận hạn, lịch tuần sau chưa công bố — mỗi dòng bấm được. Bảng Top sản phẩm hôm nay. |
| W-13 | "Lịch sử hóa đơn". Bộ lọc: tìm số hóa đơn, ngày, ca, thu ngân. Bảng: Số HĐ, Thời điểm, Ca / máy, Thu ngân, Tổng, nút "In lại". 8 dòng giả lập. |
| W-14 | "Ca thu ngân và lệch két". Bảng ca: Ca, Thu ngân, Mở / đóng, Chênh lệch, Trạng thái (huy hiệu "Chờ kiểm tra" vàng, "Đang kiểm tra" xanh, "Đã chốt" xanh lá). Mở một ca: bảng đối chiếu từng nguồn (tiền đầu ca, hóa đơn tiền mặt, chuyển khoản với sao kê, trả và hủy, thu chi khác, đếm lại két, camera), lý do của thu ngân, 3 lựa chọn kết luận, ô ghi chú, nút "Lưu tạm" và "Chốt". Người chốt phải khác người đứng ca. |
| W-30 | "Sản phẩm". Nút chính "+ Thêm sản phẩm". Lọc: tìm tên / SKU / mã vạch, Ngành, Nhóm. Bảng: ảnh nhỏ, Tên, Nhóm, Số biến thể, Giá, Tồn khả dụng. Có cả áo sơ mi, váy, son, kem chống nắng. |
| W-31 | "Thêm sản phẩm". Trái: Tên, Ngành (Thời trang / Mỹ phẩm), Nhóm hàng, Thương hiệu, Giá bán mặc định, công tắc "Theo lô – HSD" (bật sẵn khi chọn Mỹ phẩm). Phải: "Biến thể" — ô Size (S, M, L), ô Màu (Trắng, Be), nút "Sinh 6 biến thể", bảng SKU / Size / Màu / Mã vạch / Giá. Nút chính "Lưu sản phẩm". |
| W-32 | "Nhóm hàng và thương hiệu". Hai cột. Nhóm hàng: Tên, Ngành, % hoa hồng, Hiệu lực từ. Thương hiệu: Tên, Số sản phẩm. Mỗi cột có nút "+ Thêm". |
| W-40 | "Tồn kho theo biến thể / lô". Lọc: SKU, Ngành, ô chọn "Chỉ cận hạn". Bảng: SKU, Lô / HSD, Tồn thực, Giữ cho đơn, Tester, Khả dụng. Dòng cận hạn có huy hiệu vàng "Cận hạn · còn 45 ngày". |

## 3. T024 — Quản trị nhân sự, lịch ca, chấm công, lương, báo cáo, cài đặt

Dùng **phần chung quản trị** ở mục 2.

| Mã | Prompt riêng |
|---|---|
| W-70 | "Nhân viên". Nút "+ Thêm nhân viên". Bảng: Họ tên, SĐT, Loại hình (Toàn thời gian / Bán thời gian), Vai trò (Chủ, Quản lý, Thu ngân, Bán hàng, Kho), Chi nhánh, Trạng thái. |
| W-71 | "Ca mẫu và định mức". Bảng: Tên ca (Sáng 06:45 → 14:45, Chiều 14:45 → 22:45), Bắt đầu, Kết thúc, Loại ca (Ca chính / Ca ngắn), Định mức người theo ngày thường / cuối tuần (chỉ ca chính). Nút "+ Thêm ca mẫu". |
| W-72 | "Lịch tuần 28/12 → 03/01". Nút phụ "Sao chép tuần trước", nút chính "Công bố lịch". Lưới nhân viên × 7 ngày: ô ca đã xếp (nền xanh nhạt, chữ tên ca), ô giờ rảnh nhân viên đã đăng ký (viền đứt xanh dương, ghi giờ), ô thiếu người. Banner vàng dưới: "T7 02 từ 18:45 đến 22:45 thiếu 1 người (3/4)". Kéo thả nhân viên vào ô. |
| W-73 | "Bảng công tháng 12/2026". Nút chính "Chốt công". Banner vàng: "Còn 2 yêu cầu chờ duyệt và 1 ca thiếu giờ ra — chưa chốt được", có liên kết "Xem". Bảng: Nhân viên, Giờ công, Phút muộn, Về sớm, Ca thiếu giờ ra, Chi tiết. |
| W-74 | "Duyệt yêu cầu chỉnh công". Lọc trạng thái. Bảng: Nhân viên, Ca, Giờ cũ → giờ đề nghị, Lý do, Gửi lúc, hai nút "Duyệt" và "Từ chối" (từ chối bắt buộc lý do). |
| W-90 | "Chính sách lương — Phạm Thảo Vy" (chỉ Chủ). Form: Kiểu tính (theo giờ / ngày / tháng), Mức, Phụ cấp, Hệ số làm thêm và ngày lễ, Áp từ tháng (sớm nhất là tháng sau; người mới: từ ngày vào làm). Bên phải: lịch sử hiệu lực. Không có mục "phạt". |
| W-92 | "Bảng lương tháng 12/2026" với huy hiệu "✎ Nháp". Nút phụ "Tính lại", nút chính "Duyệt và khóa". Bảng: Nhân viên, Lương theo công, Làm thêm, Hoa hồng, Phụ cấp, Tạm ứng, Bồi thường, Thực nhận (ghim phải, đậm). Chạm một ô mở panel nguồn tính (giờ công từng ngày, danh sách đơn tính hoa hồng). |
| W-93 | "Phản hồi phiếu lương". Bảng: Nhân viên, Kỳ, Nội dung phản hồi, Gửi lúc, Trạng thái (Mới / Đã trả lời). Panel phải để trả lời. |
| W-95 | "Báo cáo bán hàng". Chọn khoảng ngày, kênh. Biểu đồ đường doanh thu thuần theo ngày. Hai bảng: theo kênh (Tại quầy, Facebook, Zalo) và top sản phẩm. Ghi chú: doanh thu thuần = sau giảm giá, không gồm phí ship. |
| W-98 | "Cửa hàng và máy quầy". Trái: ngưỡng nghiệp vụ (giảm giá cần duyệt 10%, cận hạn 60 ngày, HSD tối thiểu khi nhận 60 ngày, ân hạn đi muộn 5 phút, báo gấp khi lệch két trên 200.000đ). Phải: bảng "Máy quầy đã đăng ký" (Tên máy, Chi nhánh, Ngày đăng ký, nút Thu hồi) và nút chính "Đăng ký máy này". |
| W-99 | "Vai trò và phân quyền". Ma trận quyền × 5 vai trò (Chủ, Quản lý, Thu ngân, Bán hàng, Kho) bằng ô chọn; nhóm theo phân hệ. Ghi chú: hệ thống vẫn kiểm quyền ở máy chủ. |

## 4. T025 — App nhân viên

**Phần chung app:** `Mobile 390 × 844 cho Bloomie, app nhân viên cửa hàng Bloomie. Theo design system Bloomie. Tiếng Việt. Thanh trên: tiêu đề màn, chuông thông báo bên phải. Thanh tab dưới 4 mục: Hôm nay, Lịch, Thu nhập, Tôi. App KHÔNG có bán hàng và KHÔNG có chấm công. Vùng chạm ≥ 44 px.`

| Mã | Prompt riêng |
|---|---|
| M-01 | Tab "Hôm nay". Thẻ xanh nhạt "Ca sáng 06:45 → 14:45", "Đã vào ca 06:42 ✓", dòng nhỏ "Chấm công tại máy quầy". Dưới: "Việc được giao" (3 thẻ) và "Lịch tuần này" rút gọn. |
| M-10 | "Lịch của tôi", tuần 21 → 27/12, chuyển tuần bằng mũi tên. 7 dòng ngày; ngày có ca hiện thẻ ca, ngày nghỉ ghi "Nghỉ". Chỉ đọc. |
| M-11 | "Đăng ký ca rảnh" tuần 28/12 → 03/01, dòng "Hạn: hết T7 26/12". Mỗi ngày một nút: "Thêm giờ rảnh" hoặc giờ đã chọn, ví dụ "13:00 – 19:00 · 6 tiếng". Chạm vào mở tấm chọn ca có sẵn hoặc nhập Từ / Đến, tối thiểu 4 tiếng. Nút chính "Gửi đăng ký · 5 ngày". |
| M-12 | "Chấm công của tôi". Danh sách ngày: ca, giờ vào, giờ ra; một ngày có huy hiệu cam "Thiếu giờ ra". Nút chính "Gửi yêu cầu chỉnh công" mở form: ngày, ca, vào / ra, giờ đề nghị, lý do. |
| M-31 | "Phiếu lương 11/2026". Thẻ "Thực nhận 7.840.000đ". Các dòng: Lương theo công 5.200.000đ, Làm thêm 450.000đ, Hoa hồng 1.890.000đ, Phụ cấp 500.000đ, Tạm ứng −200.000đ; mỗi dòng chạm xem nguồn tính. Hai nút "Xác nhận" và "Phản hồi". |
| M-40 | "Duyệt nhanh" (Quản lý). Danh sách thẻ yêu cầu chỉnh công: tên, ngày, giờ đề nghị, lý do, hai nút "Duyệt" / "Từ chối". |
| M-60 | Tab "Tôi". Ảnh đại diện, tên. Các dòng: Hồ sơ, Đổi mật khẩu, Đổi mã PIN chấm công (6 số), Đăng xuất. |
| M-70 | "Thông báo". Danh sách: Lịch tuần 21/12 đã công bố; Yêu cầu chỉnh công đã được duyệt; Phiếu lương 11/2026 đã có; Ca của bạn T5 được sửa. Chưa đọc có nền xanh nhạt. Chạm mở màn liên quan. |

## 5. Vì sao chưa sinh được (18/12/2026)

`.mcp.json` của dự án lấy khóa Stitch từ biến môi trường `STITCH_API_KEY`. Trong phiên làm việc, biến này **chưa có**, nên Stitch MCP báo lỗi xác thực. Khóa nằm trong `.env` không tự được nạp vào biến môi trường của ứng dụng.

Cách PO bật (khóa không đi qua chat, không vào repo): đặt biến môi trường người dùng `STITCH_API_KEY` trên Windows, rồi khởi động lại ứng dụng. Sau đó AI chạy lần lượt T023 → T025 theo file này.
