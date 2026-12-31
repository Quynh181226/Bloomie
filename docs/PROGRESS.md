# PROGRESS — Bloomie

> Bản gọn, đọc đầu phiên. Nhật ký đầy đủ 14/12 → 25/12/2026: [PROGRESS_ARCHIVE_2026-12-29.md](PROGRESS_ARCHIVE_2026-12-29.md).
> Xong việc thì **sửa bảng dưới đây**, không viết nhật ký dài. Giữ file dưới 8.000 ký tự; phần cũ chuyển sang file lưu trữ.
> Lịch từng màn: [frontend/README.md](../frontend/README.md). Giờ và lịch task: `00-day-logs/Bloomie - Kế hoạch dự án.xlsx` (cột trạng thái chưa cập nhật theo code, tin bảng dưới đây hơn).

## Tổng quan

| Hạng mục | Trạng thái (theo ghi chép tới 25/12/2026) |
|---|---|
| Giai đoạn | Đang code, sớm hơn lịch |
| Mốc | Gate 1 đã qua 24/12 (D-075) · CP2 31/12/2026 · Gate 2 12/01/2027 · nộp 15/01/2027 |
| Tài liệu | Bộ BA, SA đã duyệt ở Gate 1. 94 kịch bản test thêm cho 13 story Mức 1 đã duyệt, chưa chạy |
| Kiểm tra gần nhất | 25/12: server và app đạt; bài chạy thử cả hệ thống đạt |

## Đã xong, chạy với server thật

| Mảng | Màn | Task | Còn thiếu |
|---|---|---|---|
| Khung server, CSDL | — | T031, T032 | CI chưa xem kết quả trên GitHub |
| Đăng nhập, phân quyền | W-00, W-02 | T033 → T035 | Chưa gửi thử email thật |
| Cài đặt | W-98, W-99 | T036 | Thêm nơi mới, xóa ngày lễ |
| Nhân sự | W-70 | T037 | Ảnh đại diện |
| Hàng hóa | W-30 → W-32 | T038, T041 → T043 | Ảnh sản phẩm |
| Mua hàng | W-50 → W-52 | T045, T100, T101 | In phiếu; chặn người chưa vào ca; chưa bấm thử hộp hủy đơn, thêm nhà cung cấp |
| Kho | W-40, W-41 | T046, T047 | Kiểm kê (T081) |
| Ca làm | W-71, W-72, M-10, M-11 | T060 → T062 | Màu ca mẫu, kéo thả |
| Thông báo trong app | M-70 | T063 | Thông báo đẩy, cần tài khoản Expo (T075) |
| Chấm công máy quầy | W-03 | T064 | Chặn ra ca khi két còn mở |
| Lịch sử công, duyệt chỉnh công, bảng công | M-12, W-74, M-40, W-73 | T065 → T067 | Chờ PO bấm thử; kiểm bảng lương đã khóa khi mở lại kỳ công (T072) |
| Giao việc | W-80, W-04, M-20 | T068, T069 | — |
| Bán tại quầy | W-10 | T049 → T053 | Chờ PO bấm thử. Chưa có màn thu tiền (T054), mở ca (T055), ô khách hàng (T048) |
| Website và quản trị website | S-01 → S-49, W-20, W-22 → W-24, W-33 → W-36 | T057, T103 → T108 | Hóa đơn cửa hàng trong tài khoản khách (chờ W-10); thông tin thật của cửa hàng |

**Chưa thử ở mọi mảng:** điện thoại thật, webcam thật, máy chủ email thật.

## Còn lại trước 15/01

| Mảng | Màn | Task | Lịch |
|---|---|---|---|
| App nhân viên | M-01 trang chủ, M-60 tài khoản | T039 | 27/12 |
| Khách hàng | W-60 | T048 | 30/12 |
| Thanh toán, ca thu ngân | W-10 → W-14 | T054, T055 | 02/01 |
| Tổng quan nối số liệu thật | W-01 (đang dùng dữ liệu giả) | T077 | 03/01 |
| Đổi trả tại quầy | W-13, W-22, M-40 | T080 | 03/01 |
| Tự kiểm tra bán hàng, kho | — | T058 | 03/01 |
| Chính sách lương, tạm ứng | W-90, W-91, M-32 | T070, T071 | 09/01 |
| Tính lương và kiểm tra | — | T072, T076 | 10/01 |
| Bảng lương, phiếu lương | W-92, W-93, M-31 | T073 → T075 | 11/01 |
| Cập nhật RTM | — | T040 | 10/01 |
| Đưa lên mạng, video | — | T092, T094 | 12/01 |
| Hướng dẫn, case study, README, CV, slide, tổng kết | — | T093, T095 → T097, T102 | 13 → 15/01 |
| GitHub Projects (Jira đã đủ 53 thẻ) | — | T030 | Chờ PO cấp quyền |

## Sau 15/01

T044 nhập Excel · T059 in tem · T078, T079 báo cáo (W-95, W-96, M-30, M-50) · T081, T082 kiểm kê, xuất hủy · T083 → T086 nghỉ phép, đổi ca, thu chi, nhật ký · T087 dữ liệu demo · T088 → T091 UAT, hiệu năng, bảo mật. T056 đã bỏ (D-066).
