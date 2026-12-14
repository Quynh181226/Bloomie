# DECISION LOG — Bloomie

> Ghi mọi quyết định ảnh hưởng tới phạm vi, nghiệp vụ, công nghệ, lịch.
> **Trạng thái:** Đề xuất (chờ PO duyệt) · Đã chốt · Thay thế bởi D-xxx · Hủy.
> Quyết định kiến trúc chi tiết ghi thêm ADR trong `docs/adr/`.

| Mã | Ngày | Quyết định | Lý do | Phương án đã cân nhắc | Ảnh hưởng | Người quyết | Trạng thái |
|---|---|---|---|---|---|---|---|
| D-001 | 13/12/2026 | Đề tài: hệ thống quản lý cho cửa hàng thời trang + mỹ phẩm, trục là "ca làm" | Vừa có biến thể size/màu vừa có lô/hạn dùng; nối được bán hàng – chấm công – lương | Chỉ thời trang; chỉ HRM | Toàn dự án | PO | Đã chốt |
| D-002 | 13/12/2026 | Nền tảng: Web (quản lý + POS) + app điện thoại cho nhân viên | Thu ngân dùng máy tính, nhân viên chấm công bằng điện thoại | Chỉ web responsive | Kiến trúc, lịch | PO | Đã chốt |
| D-003 | 13/12/2026 | Dùng Master Plan 16 tuần (~40 giờ/tuần) làm chuẩn, thay lịch Excel 26 tuần | Tăng tốc, có 3 mức hoàn thành và 4 Gate | Lịch 26 tuần × 20 giờ | Lịch, Excel cần cập nhật | PO | Đã chốt |
| D-004 | 14/12/2026 | App nhân viên dùng React Native **Expo** (Expo Go, Expo Router, EAS Build) | Không cần Android Studio/Xcode; build iOS trên cloud; 1 codebase cho Android/iOS | React Native CLI, Flutter | Phase 8–9; chốt bằng ADR ở Tuần 4 | PO | Đã chốt (ghi chú `_legacy-do-not-touch/01-business-analysis/note.txt`) |
| D-005 | 14/12/2026 | Repo GitHub `Bloomie` là nguồn sự thật duy nhất; đổi remote từ `AgriCoop` sang `Bloomie`; mọi tài liệu gốc của PO (gồm tài liệu AgriCoop) giữ nguyên trong `docs/_legacy-do-not-touch/` | Repo cũ dùng chung khung với dự án AgriCoop; tách để tránh nhầm lẫn | Xóa tài liệu AgriCoop | Cấu trúc repo | PO | Đã chốt |
| D-006 | 14/12/2026 | Hoa hồng tại quầy: 100% cho nhân viên tư vấn được chọn trên đơn; 1 người/đơn; trả hàng giảm hoa hồng trong kỳ, không trừ sang lương công | Dễ truy vết, khuyến khích cá nhân, tránh tranh cãi "ai có mặt trong ca" | Chia đều cả ca; chia 2 người 50/50 (để giai đoạn sau) | BR-11, POS-04, PAY-03 | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-007 | 14/12/2026 | Hoa hồng online: người chốt đơn hưởng, chỉ khi đơn Hoàn thành; người đóng gói không hưởng hoa hồng doanh số | Người chốt đơn tạo ra doanh thu; ghi nhận khi Hoàn thành tránh trả hoa hồng cho đơn hoàn/hủy | Người đóng gói hưởng; chia đôi | BR-16, ORD-02, PAY-03 | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-008 | 14/12/2026 | Hệ số ca đêm/ngày lễ/làm thêm: mặc định bằng mức tối thiểu BLLĐ 2019 (150/200/300%, đêm +30%), cấu hình được nhưng không thấp hơn mức luật | Tuân thủ pháp luật; ca hiện tại ít khi qua 22:00 nhưng engine vẫn cần hỗ trợ | Không hỗ trợ hệ số ở bản đầu | BR-17, PAY-01, PAY-03 | PO | Đã chốt (PO duyệt 14/12/2026) — vẫn đối chiếu văn bản luật hiện hành trước Tuần 2 |
| D-009 | 14/12/2026 | Đi muộn: ghi nhận cả phút và số lần; **không phạt tiền**. Phút → giờ công thực tế; số lần → cảnh báo quản lý (≥3 lần/tháng) và điều kiện thưởng chuyên cần | Điều 127 BLLĐ 2019 cấm phạt tiền/cắt lương thay kỷ luật | Phạt theo lần; phạt theo phút | BR-10, BR-18, BR-19, PAY-01 (bỏ "mức phạt muộn") | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-010 | 14/12/2026 | Lệch két: thu ngân mở ca giải trình; thừa → thu khác; thiếu → hồ sơ chờ xử lý, quản lý kết luận; **không tự động trừ lương**; bồi thường chỉ qua biên bản, Chủ nhập thủ công, tổng ≤ 30% lương tháng | Điều 102, 129, 130 BLLĐ 2019; vẫn đạt mục tiêu "mọi chênh lệch gắn với 1 ca, 1 người" | Tự động trừ lương thu ngân; chia đều cho ca | BR-15, BR-20, BR-22, CSH-01, PAY-03 | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-011 | 14/12/2026 | Tester mỹ phẩm quản lý riêng: vị trí tồn "Tester", không bán, phiếu xuất dùng tester ghi chi phí theo giá vốn; thêm chức năng **INV-07 (Should)** | Tránh lẫn tồn bán; theo dõi được chi phí tester — đặc thù ngành mỹ phẩm | Không theo dõi; coi tester là xuất hủy | BR-21, BR-06, INV-07, phạm vi (+1 Should) | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-012 | 14/12/2026 | Lệch két **không có ngưỡng tự đóng**: mọi khoản thiếu tiền, kể cả rất nhỏ, đều tạo hồ sơ chênh lệch "Chờ xử lý" để Quản lý kết luận | Đảm bảo mọi chênh lệch được truy vết đầy đủ, đúng mục tiêu "mọi chênh lệch gắn với 1 ca, 1 thu ngân"; tránh tích tiểu thành đại | Ngưỡng tự đóng ≤ 20.000đ (giảm tải cho Quản lý) | BR-20, CSH-01; tăng việc duyệt của Quản lý — theo dõi lại sau UAT | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-013 | 14/12/2026 | Thưởng chuyên cần **mặc định tắt (0đ)**; Chủ bật và đặt mức trong chính sách lương nếu cửa hàng áp dụng | Chưa có dữ liệu thực tế về mức thưởng (OQ-02); tránh đặt con số giả định vào lương | Mặc định 300.000đ/tháng | BR-19, PAY-01; chưa cần mức thưởng cho dữ liệu demo | PO | Đã chốt (PO duyệt 14/12/2026) |
| D-014 | 14/12/2026 | Tài liệu gốc của PO giữ nguyên tên và nội dung trong `docs/_legacy-do-not-touch/`; AI chỉ đọc, không sửa/xóa/di chuyển | PO yêu cầu không động vào tài liệu của mình | Đổi tên/sắp xếp vào các thư mục mới (đã làm rồi hoàn tác) | Link trong README, PROJECT_CONTEXT | PO | Đã chốt (PO yêu cầu 14/12/2026) |
| D-015 | 14/12/2026 | Xóa toàn bộ lịch sử commit cũ; từ nay **chỉ PO commit và push**, mỗi ngày 1 lần khi xong việc; AI chỉ đề xuất tên commit, không thêm Co-Authored-By | PO muốn lịch sử repo chỉ đứng tên mình | AI tự commit/push sau mỗi thay đổi | Mọi phiên AI; Master Plan mục 11 (quy ước commit giữ nguyên) | PO | Đã chốt (PO yêu cầu 14/12/2026) |

## Cách ghi một quyết định mới

1. Thêm 1 dòng, mã tăng dần (D-016…).
2. Nêu ít nhất 1 phương án khác đã cân nhắc.
3. Ghi tài liệu/BR/chức năng bị ảnh hưởng và cập nhật các tài liệu đó.
4. Khi PO duyệt: đổi "Đề xuất" → "Đã chốt" và ghi ngày duyệt trong cột Trạng thái.
