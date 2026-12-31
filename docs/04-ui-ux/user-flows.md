# DOC-19 (phần 2) — User Flows Bloomie

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-19 Sitemap + User Flow — phần 2: User Flow |
| Phiên bản | v1.3 |
| Ngày cập nhật | 24/12/2026 (D-068 → D-071) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075)** |
| Nguồn | [sitemap.md](sitemap.md) (mã màn W-xx, M-xx), DOC-14 (8 use case lõi), DOC-15 (AC), DOC-12 v1.9 |

## 1. User flow khác use case và BPMN thế nào

| Tài liệu | Nhìn từ đâu | Câu hỏi |
|---|---|---|
| BPMN (DOC-09) | Cả cửa hàng, nhiều vai trò | Ai làm gì, theo thứ tự nào |
| Use case (DOC-14) | Một người dùng ↔ hệ thống | Hệ thống phải phản hồi gì, kể cả lỗi |
| **User flow (tài liệu này)** | Một người dùng **đi qua các màn** | Bấm gì, sang màn nào, gặp lỗi thì quay về đâu |

User flow là cầu nối sang **wireframe** (DOC-20): mỗi ô màn trong hình dưới sẽ thành một khung wireframe, mỗi nhánh đỏ thành một trạng thái lỗi phải vẽ.

## 2. Sáu luồng chính

Sáu luồng này phủ **luồng xương sống Mức 1** (D-043). Đơn website (UC-12) và nhận hàng (UC-07) thuộc Mức 2, sẽ vẽ user flow khi làm wireframe Mức 2.

### Trong ngày

![User flow trong ngày](../03-analysis/images/fig-39a-user-flows-day.svg)

*Hình 39a — UF-01 vào ca, UF-02 mở két rồi bán, UF-03 đóng két — cả ba tại máy quầy cảm ứng (web toàn màn hình, D-044).*

| Mã | Luồng | Màn | Điểm thiết kế cần chú ý |
|---|---|---|---|
| UF-01 | Vào ca | W-02 → W-03 | Màn chờ máy quầy có nút **Chấm công** to, bấm bằng tay được; bàn phím số lớn để nhập PIN; nhập đúng thì hiện thẻ của mình rồi bấm Vào ca (D-078); webcam chụp lúc bấm; báo kết quả rõ (vào lúc mấy giờ, muộn bao nhiêu phút) rồi tự quay về màn chờ sau vài giây. Không có ca → hướng dẫn liên hệ Quản lý |
| UF-02 | Mở két → bán | W-11 → W-10 | Người bán đăng nhập mà chưa có ca thu ngân mở thì vào thẳng W-11 (sitemap N1). Ô tìm kiếm luôn có con trỏ; PIN Quản lý hiện ngay trên màn bán, không chuyển trang; khách chuyển khoản thì thấy tiền vào rồi bấm **Đã nhận tiền** |
| UF-03 | Đóng két | W-12 | Đếm theo từng mệnh giá; đang đếm thì máy không bán (D-069); chỉ hiện số dự kiến **sau khi** người đóng ca nhập số đếm (tránh "đếm cho khớp"), D-054; lệch thì ghi lý do rồi đóng ngay, không có hộp PIN Quản lý (D-056) |

### Theo tuần / tháng

![User flow tuần / tháng](../03-analysis/images/fig-39b-user-flows-month.svg)

*Hình 39b — UF-04 lịch tuần, UF-05 chỉnh công, UF-06 lương.*

| Mã | Luồng | Màn | Điểm thiết kế cần chú ý |
|---|---|---|---|
| UF-04 | Xếp lịch tuần | M-11 → W-72 | Lưới nhân viên × ngày kéo thả; giờ rảnh có viền đứt, bấm vào để xếp 4–8 tiếng; ô thiếu người viền đỏ kèm số thiếu và khung giờ; hộp thoại công bố liệt kê khung giờ thiếu và ô lý do |
| UF-05 | Chỉnh công | M-12 → W-74 / M-40 | Từ lịch sử chấm công bấm vào ca thiếu giờ ra là mở sẵn form; Quản lý thấy ảnh webcam, giờ ca, lượt chấm cạnh nhau để đối chiếu |
| UF-06 | Chốt công → lương | W-73 → M-12 → W-73 → W-92 → M-31 | Quản lý rà công ở W-73 rồi gửi; mỗi người so với công mình tự tính ở M-12 và bấm **Xác nhận công** (BR-44). Chốt công hiện danh sách việc tồn, ai chưa xác nhận, có link sang W-74; bảng lương mỗi dòng mở được chi tiết (giờ công, đơn hoa hồng); khoản bồi thường bắt buộc số biên bản; không có loại khoản "phạt" |

## 3. Trạng thái màn phải vẽ ở wireframe

Mỗi màn chính cần đủ các trạng thái sau (đầu vào cho DOC-20 và Stitch):

| Màn | Trạng thái |
|---|---|
| W-03 | Nhập PIN · PIN sai · thẻ của mình (chưa vào ca, đang trong ca, đã ra ca) · không có ca · trước giờ vào > 30 phút · vào ca thành công (đúng giờ / muộn) · ra ca thành công · webcam lỗi (đã ghi, gắn cờ "thiếu ảnh") |
| M-01 | Chưa có ca hôm nay · có ca, chưa chấm · đã vào ca · đã ra ca (chỉ xem) |
| W-10 | Chưa mở ca (chặn) · giỏ trống · giỏ có hàng · vượt tồn khả dụng · chờ PIN Quản lý · chờ chuyển khoản · thành công |
| W-12 | Đếm mệnh giá · khớp · thiếu (có lý do, đóng ngay) · thiếu nhiều · thừa · chưa ghi lý do |
| W-14 | Danh sách ca · chờ kiểm tra · đang kiểm tra · đã chốt (thiếu, thừa) |
| W-04, W-80 | Việc của từng người · PIN của người khác · tuần chưa công bố · việc chưa có người làm · sửa việc |
| W-72 | Nháp không cảnh báo · nháp có ca thiếu · hộp thoại công bố thiếu lý do · đã công bố |
| W-92 | Nháp · có lỗi chặn (bồi thường > 30%) · đã khóa · đã trả |
| M-31 | Chưa xem · đã xác nhận · đã hỏi, chờ trả lời |

## 4. Kiểm tra phủ

| Luồng | Use case | User story | Kịch bản DOC-09 |
|---|---|---|---|
| UF-01 | UC-19 | US-ATT-01, US-ATT-02 | T05-1 → T05-10 |
| UF-02 | UC-13, UC-09, UC-10 | US-CSH-01, US-POS-01 → 04 | T01-1 → T01-9, T06-6, T06-11 |
| UF-03 | UC-14 | US-CSH-01 | T06-1 → T06-5 |
| UF-04 | UC-17, UC-18 | US-SHF-02, US-SHF-03 | T04-1 → T04-9 |
| UF-05 | UC-20, UC-21 | US-ATT-03 | T05-11 → T05-13 |
| UF-06 | UC-22, UC-27, UC-28 | US-ATT-05, US-PAY-03, US-PAY-04 | T08-1 → T08-10 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 6 user flow Mức 1, trạng thái màn cho wireframe, hình 39a, 39b | PO |
| v1.1 | 16/12/2026 | D-044: UF-01 vẽ lại — chấm công tại máy quầy bằng PIN + ảnh webcam (W-02 → W-03), thêm trạng thái W-03 | PO |
| v1.2 | 24/12/2026 | D-068 → D-071: 3 vai trò, Đã nhận tiền, đếm mệnh giá, xác nhận công trước khi chốt | PO |
| v1.3 | 30/12/2026 | D-095: Chủ cũng mở lại được kỳ công đã chốt, sửa hình 39b | PO |
