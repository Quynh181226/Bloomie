# DOC-27 — Sequence Diagrams (Sơ đồ tuần tự)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-27 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 24/12/2026 (D-068 → D-071) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 4 luồng lõi Mức 1: SD-01 bán tại quầy, SD-02 chấm công, SD-03 ca thu ngân, SD-04 tính lương. |
| Nguồn | DOC-09 (QT-01, QT-05A, QT-06, QT-08A/B), DOC-14 (UC lõi), DOC-24 (luồng F01 → F16), DOC-26 (trạng thái), kiến trúc [hla.md](../06-architecture/hla.md) (ADR-002) |
| Công cụ | Hình SVG + PlantUML [sequence-diagrams.puml](sequence-diagrams.puml) cùng một lần |
| Người soạn | PO |

## 1. Đọc sơ đồ tuần tự thế nào

Sơ đồ tuần tự cho thấy **ai gọi ai, theo thứ tự thời gian, để làm xong một việc**. Thời gian chạy từ trên xuống. Mỗi cột (lifeline) là một người hoặc một phần của hệ thống.

| Ký hiệu | Nghĩa |
|---|---|
| Ô cam | Người dùng (actor) |
| Ô xám | Màn hình (W-xx web máy quầy / quản trị, M-xx app) |
| Ô xanh | **Phân hệ nghiệp vụ** M01 → M16 (DOC-24); dòng nhỏ là **service** chứa phân hệ đó theo ADR-002 |
| Mũi tên liền | Gọi đồng bộ (REST), bên gọi chờ kết quả |
| Nét đứt xám | Kết quả trả về |
| Nét đứt đỏ | Từ chối, kèm mã lỗi HTTP |
| Chấm xanh, đầu hở | **Sự kiện bất đồng bộ**: ghi vào bảng outbox cùng giao dịch, rồi gửi qua hàng đợi — bên gửi không chờ |
| Khung `alt` | Rẽ nhánh: chỉ một trong các phần cách nhau bằng nét đứt xảy ra |
| Khung `opt` | Phần chỉ xảy ra khi điều kiện đúng |
| Ô vàng | Ghi chú thiết kế |

Hai phân hệ cùng một service thì gọi nhau **trong cùng tiến trình**, có thể cùng một giao dịch database; khác service thì qua mạng. Vì vậy cách chia service (DOC-29) quyết định bước nào an toàn tuyệt đối, bước nào cần sự kiện.

## 2. Quy ước chung cho API

| Mã | Quy ước | Lý do |
|---|---|---|
| API-1 | Mã lỗi: **401** chưa xác thực / sai PIN · **403** không có quyền (Q1) · **404** không có bản ghi · **409** xung đột trạng thái hoặc tồn (ST-2) · **422** vi phạm quy tắc nghiệp vụ, trả kèm mã BR | Màn hình hiển thị đúng lý do (UF-01 → UF-06) |
| API-2 | Lệnh ghi tiền / tồn (tạo đơn, mở / đóng ca) mang **khóa chống gửi trùng** (`Idempotency-Key`); gửi lại cùng khóa trả kết quả cũ, không ghi lần hai | Máy quầy mất mạng giữa chừng không sinh hai đơn |
| API-3 | Giờ nghiệp vụ (giờ chấm công, giờ mở / đóng ca, giờ hoàn tất đơn) lấy theo **giờ máy chủ**, không tin giờ máy quầy | Chống chỉnh giờ máy để chấm công |
| API-4 | Máy quầy gửi **token thiết bị** (cấp khi đăng ký máy, US-SYS-03) trong mọi lệnh chấm công, mở ca, bán hàng | BR-09, D-044 |
| API-5 | Sự kiện giữa service đi qua **transactional outbox**: ghi sự kiện cùng giao dịch nghiệp vụ, tiến trình riêng gửi đi; bên nhận xử lý được nhiều lần không sai (idempotent) | Không mất sự kiện khi hàng đợi lỗi (ADR-003) |

## 3. SD-01 — Bán tại quầy và thanh toán

![SD-01](images/fig-42a-seq-pos-payment.svg)

*Hình 42a — UC-09 + UC-10. Bước 19 → 22 là một giao dịch PostgreSQL vì Kho, Bán tại quầy, Ca thu ngân cùng nằm trong commerce-service.*

| Bước | Điểm thiết kế | Quy tắc / kiểm thử |
|---|---|---|
| 1 → 3 | Nhân viên chỉ nhập PIN trên máy quầy đã đăng ký, hệ thống tự biết là ai, không cần mật khẩu | sitemap N1, D-044, D-078 |
| 4 → 6 | Kiểm ca thu ngân **trước** khi quét hàng: không để quét xong mới bị chặn | BR-07, T01-1 |
| 8 → 10 | Giỏ nằm ở máy, chưa lưu; bấm Giữ đơn thì lưu và giữ tồn (BR-43); mỗi lần thêm hàng đọc tồn khả dụng mới nhất | BR-06, US-POS-01 AC2, AC4 |
| 12 → 15 | PIN Quản lý nhập ngay trên màn bán (không qua app). Phê duyệt gắn dấu vân tay của giỏ + mức giảm; đổi giỏ là mất hiệu lực | BR-08, D-034, T01-4, T01-9 |
| 16 | Mỗi đơn một cách trả (BR-39). Chuyển khoản: nhân viên thấy tiền vào rồi bấm Đã nhận tiền (D-069) | T01-6, T01-8, T01-10 |
| 17 | Gửi một lệnh duy nhất chứa cả đơn và các khoản thu, có khóa chống gửi trùng | API-2 |
| 19 → 22 | Khóa dòng tồn (`SELECT … FOR UPDATE`), soát lại, trừ theo lô FEFO và đợt giá vốn cũ trước (BR-41), gắn khoản thu vào ca, ghi đơn PAID — tất cả hoặc không gì cả | BR-03, BR-06, BR-07, BR-11, NFR-B3 |
| 20 | Máy khác vừa bán hoặc giữ mất hàng → trả 409, thu ngân sửa giỏ, kiểm lại ngưỡng giảm | T01-7 |
| 22 | Sự kiện `SalesOrderPaid` cho báo cáo và cảnh báo tồn; **lương không nghe sự kiện này** mà đọc lại doanh thu khi tính (SD-04) | F09, ADR-003 |

## 4. SD-02 — Chấm công vào ca tại máy quầy

![SD-02](images/fig-42b-seq-check-in.svg)

*Hình 42b — UC-19, QT-05A. Ra ca đi đúng luồng này, khác ở bước 8 bấm Ra ca và bước 12: ghi giờ ra, tính về sớm và giờ công (BR-10).*

| Bước | Điểm thiết kế | Quy tắc / kiểm thử |
|---|---|---|
| 1 → 4 | Chỉ nhập PIN, không chọn tên. PIN không ai trùng ai nên tìm được đúng người. Máy chưa đăng ký hoặc PIN sai thì từ chối, nhập lại ngay được, không khóa | BR-09, D-078, T05-5 |
| 5 → 8 | Hiện thẻ của người đó trước khi ghi: tên, mã nhân viên, ca, giờ vào, giờ ra. Đã ra ca thì chỉ xem lại | D-078, FR-ATT-01, FR-ATT-02 |
| 9 | Ảnh chụp lúc bấm Vào ca; webcam lỗi vẫn gửi, server gắn cờ "thiếu ảnh" | BR-09, T05-6 |
| 10 → 11 | Server kiểm lại phiên PIN và ca khi ghi. Không có ca được phân → từ chối; sớm hơn 30 phút → từ chối | BR-31, BR-09, T05-1, T05-10 |
| 12 | Giờ vào theo giờ máy chủ; muộn tính sau 5 phút ân hạn; giờ công tính từ max(giờ ca, giờ vào) | API-3, BR-10, T05-2, T05-3 |
| 13 | Muộn lần 3 → cảnh báo Quản lý, **không** sinh khoản tiền | BR-18, C-01, T05-9 |

## 5. SD-03 — Mở và đóng ca thu ngân

![SD-03](images/fig-42c-seq-cash-shift.svg)

*Hình 42c — UC-13, UC-14, UC-15, QT-06. Bước 3 là lời gọi duy nhất từ commerce-service sang workforce-service trong lúc bán hàng.*

| Bước | Điểm thiết kế | Quy tắc / kiểm thử |
|---|---|---|
| 3 → 4 | Hỏi workforce-service "đã vào ca làm chưa" bằng REST; lưu `attendance_id` vào ca thu ngân để truy vết | F04, BR-07, D-040, T06-11 |
| 5 → 6 | Máy còn ca OPEN / CLOSING → từ chối (ràng buộc duy nhất SI-1 ở DB, không chỉ kiểm bằng code) | T06-6, DOC-26 SI-1 |
| 8 → 9 | Bấm Đóng ca chuyển ca sang CLOSING, ngừng nhận đơn mới cho tới khi đếm xong | D-069 |
| 11 → 13 | Màn chỉ hiện số dự kiến **sau khi** người đóng ca gửi số đếm (UF-03, tránh "đếm cho khớp") | BR-15 |
| 14 → 16 | Có lý do là đóng, dù lệch bao nhiêu; không gọi kiểm PIN Quản lý | BR-15, D-056, T06-4, T06-5 |
| 17 → 18 | Thiếu hay thừa đều mở hồ sơ PENDING, báo Quản lý; không có lời gọi nào sang payroll-service | BR-20, D-012, T06-2, T06-9 |
| 20 → 24 | Quản lý đối chiếu từng nguồn ở W-14, lưu tạm được; chốt khi người chốt ≠ thu ngân của ca. Thừa không rõ thì lúc chốt mới ghi thu khác | BR-20, Q4, T06-10, T06-12, T06-13 |

## 6. SD-04 — Chốt công, tính, khóa bảng lương, phiếu lương

![SD-04](images/fig-42d-seq-payroll.svg)

*Hình 42d — UC-22, UC-27, UC-28, QT-08A, QT-08B.*

| Bước | Điểm thiết kế | Quy tắc / kiểm thử |
|---|---|---|
| 2 → 4 | Chốt công thất bại trả danh sách việc tồn, gồm cả người chưa xác nhận công, có link sang W-74 | BR-32, BR-44, T08-1 |
| 7 → 9 | payroll-service **kéo** dữ liệu đã chốt từ ba service (REST) ở thời điểm tính, rồi lưu bản chụp vào dòng lương; không giữ bản sao sống của đơn hàng | F07, F08, F09, F10, BR-14 |
| 10 | Công thức BR-12; hoa hồng kỳ thấp nhất 0; tạm ứng lấy khoản đã chi trong kỳ | BR-11 → BR-13, BR-17, BR-19, T08-2, T08-5, T08-6 |
| 12 → 14 | Bồi thường bắt buộc số biên bản; tổng > 30% lương thực trả → 422; phần vượt ghi nhân viên tự nộp | BR-22, C-02, T08-3, T08-4 |
| 16 → 19 | Khóa → phiếu ISSUED → sự kiện → thông báo đẩy mở thẳng M-31 | BR-14, SYS-04, sitemap N3 |
| 20 → 22 | Server chỉ trả phiếu của người gọi, kể cả khi app gọi sai mã | Q1, T08-10, US-SYS-02 AC3 |

## 7. Câu hỏi đã chốt

| Mã | Câu hỏi | Chốt (D-069) | Ảnh hưởng |
|---|---|---|---|
| **PO-21** | Chuyển khoản QR "đã báo có" xác định thế nào ở bản đầu? | **Nhân viên bấm Đã nhận tiền** khi thấy báo có trên app ngân hàng của cửa hàng; ghi người xác nhận vào khoản thu. Nối webhook ngân hàng / VietQR động là Could, ngoài Mức 1. | SD-01 bước 16, US-POS-03 AC2, DOC-12 mục 6 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 18/12/2026 | 4 sơ đồ tuần tự Mức 1 (fig-42a → 42d), quy ước API-1 → API-5, nguồn PlantUML, PO-21 | PO |
| v1.1 | 22/12/2026 | SD-02 bỏ bước tạo checklist chung (D-055); SD-03 bỏ PIN Quản lý, thêm đoạn kiểm tra và chốt lệch két ở W-14 (D-056) | PO |
| v1.2 | 24/12/2026 | D-068 → D-071: SD-01 đơn chờ giữ hàng, giá vốn theo đợt, xác nhận chuyển khoản; SD-04 cần mọi người xác nhận công | PO |
