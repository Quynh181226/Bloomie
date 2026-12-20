# Bloomie · Wireframe Mức 1 và tự review UX

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-20 (phần wireframe low-fi; bản Figma do PO làm theo D-024) |
| Phiên bản | v0.1 · 18/12/2026 (làm trước lịch 23 → 24/12, task T020, T021, một phần T026) |
| Trạng thái | **Nháp chờ PO duyệt** |
| Phạm vi | 32 màn Mức 1: 24 màn web (5 máy quầy + 19 quản trị) và 8 màn app — đúng danh sách Mức 1 của [sitemap](sitemap.md) và [RTM](../03-analysis/RTM.md) |
| Nguồn | [sitemap](sitemap.md), [user flow](user-flows.md), [SRS](../03-analysis/SRS.md) mục 5 (đặc tả màn), [design system](design-system.md) |

Wireframe ở đây là **low-fi**: chỉ bố cục, thứ tự thông tin và hành động chính. Màu xanh chỉ đánh dấu hành động chính; tên người, giờ, tiền là dữ liệu giả lập. Màn đẹp sẽ sinh bằng Stitch (T023 → T025) rồi PO chỉnh trên Figma.

Kế hoạch ghi "~25 màn web, ~10 màn app". Bản này vẽ đúng **24 + 8** màn Mức 1; màn Mức 2 (W-04, W-20, W-21, W-41, W-50 → W-52, W-60, W-80, W-91, W-96, M-20, M-30, M-32, M-50) vẽ sau 15/01.

## 1. Web máy quầy

![Hình 53 — Wireframe web máy quầy](images/fig-53-wire-kiosk.svg)

Luồng chính: W-02 → W-03 (chấm công) và W-02 → PIN thu ngân → W-11 (nếu chưa mở ca) → W-10 → W-12 (cuối ca). Khớp UF-01 → UF-03 và SD-01 → SD-03.

## 2. Web quản trị — bán hàng, hàng hóa, kho, báo cáo

![Hình 54 — Wireframe web quản trị (bán hàng, hàng hóa, kho)](images/fig-54-wire-admin-sales.svg)

## 3. Web quản trị — nhân sự, lịch ca, chấm công, lương, cài đặt

![Hình 55 — Wireframe web quản trị (nhân sự, lương)](images/fig-55-wire-admin-people.svg)

## 4. App nhân viên

![Hình 56 — Wireframe app nhân viên](images/fig-56-wire-app.svg)

## 5. Đối chiếu màn ↔ yêu cầu

| Màn | Story | FR chính | Có đặc tả chi tiết ở SRS |
|---|---|---|---|
| W-02 | US-SYS-03, US-ATT-01 | FR-SYS-11, FR-SYS-15 | ✓ |
| W-03 | US-ATT-01, US-ATT-02 | FR-ATT-01 → FR-ATT-05, FR-ATT-08 | ✓ |
| W-10 | US-POS-01 → US-POS-04 | FR-POS-01 → FR-POS-12 | ✓ |
| W-11, W-12 | US-CSH-01 | FR-CSH-01 → FR-CSH-06, FR-CSH-08 | ✓ |
| W-72, W-73, W-74, W-92 | US-SHF-02, US-ATT-05, US-ATT-03, US-PAY-03 | FR-SHF-02 → 06, FR-ATT-10 → 13, FR-PAY-03 → 08 | ✓ |
| M-01, M-31 | US-SHF-03, US-PAY-04 | FR-SHF-07, FR-PAY-09 | ✓ |
| 21 màn còn lại | xem sheet "Màn hình" trong RTM.xlsx | — | tóm tắt |

## 6. Tự review UX (heuristic, trước khi sinh Stitch)

Đánh giá theo 10 nguyên tắc của Nielsen và các NFR dễ dùng. Đây là review của AI trên wireframe, **không thay** usability test với người dùng thật (DOC-23, cần nhân viên cửa hàng thử).

| # | Màn | Vấn đề | Mức | Đề xuất sửa | Trạng thái |
|---|---|---|---|---|---|
| UX-01 | W-10 | Thu ngân có thể quên đổi "Người tư vấn" khi nhân viên khác tư vấn → sai hoa hồng | Cao | Ô người tư vấn nằm ngay đầu giỏ, đổi bằng 1 chạm; hóa đơn in tên người tư vấn | Đã vẽ vào wireframe |
| UX-02 | W-10 | Giảm giá vượt ngưỡng chỉ biết khi bấm thanh toán → mất thời gian | Trung bình | Báo ngay khi nhập mức giảm ("cần Quản lý duyệt") và mở bàn phím PIN Quản lý tại chỗ | Ghi vào prompt Stitch |
| UX-03 | W-03 | Hai nhân viên trùng tên gần giống nhau dễ chọn nhầm | Trung bình | Ảnh đại diện + giờ ca bên cạnh tên; sau xác nhận hiện lại tên to | Đã vẽ |
| UX-04 | W-03 | Nhân viên không biết máy đang chụp ảnh | Cao (riêng tư, C-08) | Dòng chữ cố định "Máy tự chụp ảnh khi chấm công"; nội quy ghi mục đích | Đã vẽ; nội dung thông báo cần PO duyệt |
| UX-05 | W-12 | Đếm 8 mệnh giá lâu khi đông khách | Thấp | Cho nhập tổng tiền nếu Chủ bật tùy chọn (*đề xuất*) | Câu hỏi PO-26 |
| UX-06 | W-72 | Màu ca đã xếp / ca rảnh khó phân biệt với người mù màu | Trung bình | Ca rảnh có viền đứt + chữ "rảnh", không chỉ màu | Ghi vào design system mục 1 |
| UX-07 | W-73 | Chủ bấm "Chốt công" mà còn yêu cầu chờ → bị chặn, không biết ở đâu | Trung bình | Banner liệt kê và có liên kết thẳng tới yêu cầu / ca thiếu giờ ra | Đã vẽ banner |
| UX-08 | W-92 | Bảng 8 cột tiền khó soát | Trung bình | Cột "Thực nhận" ghim phải; mở ô để xem nguồn tính (FR-PAY-05) | Đã vẽ |
| UX-09 | M-31 | Nhân viên không hiểu từng khoản | Cao (minh bạch, BRQ-10) | Mỗi dòng chạm được để xem giờ công / đơn hoa hồng | Đã vẽ |
| UX-10 | M-01 | Nhân viên tìm nút chấm công trên app (thói quen cũ) | Trung bình | Dòng chữ "Chấm công tại máy quầy" ngay trên thẻ ca | Đã vẽ |
| UX-11 | W-02 | Không có cách quay lại khi bấm nhầm ô | Thấp | Mọi màn kiosk có "← Về máy quầy" cố định góc trái | Đã vẽ |
| UX-12 | Toàn bộ admin | Menu 10 mục với Quản lý, nhiều mục không có quyền | Thấp | Ẩn mục không có quyền (FR-SYS-09) | Ghi chú |

Kết luận: không có vấn đề chặn Gate 1. 3 vấn đề mức Cao đều đã có cách xử lý trong wireframe; cần kiểm lại bằng người dùng thật khi có prototype Figma.

## 7. Câu hỏi cho PO

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| PO-26 | Đóng ca có cho nhập **tổng tiền** thay vì đếm từng mệnh giá không? | Mặc định đếm theo mệnh giá; Chủ bật được "nhập tổng" trong W-98 |
| PO-27 | Duyệt bảng màu trong [design-system.md](design-system.md) (nền ngà, xanh lá đậm) cho cả 3 kiểu dùng? | Duyệt; đã đo tương phản đạt WCAG AA |
