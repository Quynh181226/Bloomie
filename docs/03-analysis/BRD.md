# DOC-11 — Business Requirements Document (BRD)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-11 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 23/12/2026 (D-057) |
| Trạng thái | **Nháp chờ PO duyệt.** Tổng hợp yêu cầu nghiệp vụ từ DOC-01 → DOC-16; không thêm quy tắc mới |
| Người soạn | BA (Claude) · Người duyệt: PO (Chủ dự án) |
| Lưu ý | Mọi số liệu về cửa hàng Bloomie là **giả định** (PROJECT_CONTEXT mục 3). Chưa có phỏng vấn thật (T006, hạn 23/12) |

## 1. Mục đích tài liệu

BRD trả lời **"doanh nghiệp cần gì và vì sao"**, ở mức người kinh doanh đọc hiểu được. Nó là cầu nối giữa phân tích vấn đề (DOC-03, DOC-07) và yêu cầu phần mềm chi tiết (SRS DOC-17, T027). BRD không mô tả màn hình hay kỹ thuật.

| Tài liệu | Trả lời câu hỏi | Ai đọc |
|---|---|---|
| DOC-11 BRD (tài liệu này) | Doanh nghiệp cần gì, vì sao, đo thế nào | Chủ cửa hàng, PO |
| DOC-15 User story | Ai cần làm gì trên phần mềm, thế nào là xong | PO, nhóm phát triển, QA |
| DOC-17 SRS | Phần mềm phải làm chính xác gì (chức năng, phi chức năng, màn hình) | Nhóm phát triển, QA |

![Từ mục tiêu tới chức năng](images/fig-37-brd-traceability.svg)

*Hình 37 — Mỗi mục tiêu kinh doanh (O) được phục vụ bởi các yêu cầu nghiệp vụ (BRQ), mỗi BRQ thực hiện bằng các chức năng Must. Đọc từ trái sang phải để thấy vì sao một chức năng tồn tại.*

## 2. Bối cảnh kinh doanh

Cửa hàng Bloomie (giả định) bán quần áo, phụ kiện và mỹ phẩm tại 1 cửa hàng ở TP.HCM, 12 nhân sự, khoảng 600 mã hàng, 40% doanh thu qua Facebook / Zalo, dự kiến mở thêm 2 chi nhánh trong 2 năm. Bán hàng, kho, ca làm, chấm công và lương đang chạy trên sổ, Excel và nhóm Zalo rời nhau.

**Vấn đề chính** (hiện trạng giả định — DOC-07, DOC-08):

| Mã | Vấn đề | Hậu quả | Pain point |
|---|---|---|---|
| V1 | Đơn online ghi tay, không giữ hàng | Sót đơn, bán trùng hàng đã hết | PPH-22, PPH-23, PPH-29 |
| V2 | Không theo dõi lô, hạn dùng mỹ phẩm | Hàng hết hạn nằm trong kho tới lúc kiểm kê | GAP-03 |
| V3 | Xếp ca qua Zalo, chấm công bằng sổ | Nhầm lịch, quên chấm, sửa không dấu vết | PPH-07 → PPH-14 |
| V4 | Tính lương, hoa hồng bằng Excel | 1–2 ngày mỗi tháng, hay sai, tranh cãi | PPH-03, PPH-11, PPH-17, PPH-18, PPH-25 → PPH-27 |
| V5 | Tiền két không gắn ca, người | Lệch tiền không truy được | PPH-04 |
| V6 | Nhận hàng NCC chỉ ghi một con số | Thiếu / hỏng không có chứng từ, không biết hàng đặt còn bao nhiêu | PPH-30, PPH-31 |

## 3. Mục tiêu kinh doanh

Mục tiêu đo sau **3 tháng dùng** (PROJECT_CONTEXT mục 5). Đây là mục tiêu, chưa phải kết quả.

| Mã | Mục tiêu | Chỉ số | Hiện trạng (giả định) | Đích |
|---|---|---|---|---|
| O1 | Giảm thời gian tính lương | Giờ làm lương mỗi tháng | 1–2 ngày | < 1 giờ |
| O2 | Không bán vượt tồn | Số đơn bán hàng đã hết | Có xảy ra, chưa đếm | 0 |
| O3 | Giảm hàng hết hạn | % lô mỹ phẩm cận hạn được cảnh báo trước 60 ngày | 0% | 100% |
| O4 | Kiểm soát tiền | % chênh lệch két gắn với 1 ca và 1 thu ngân | Không truy được | 100% |
| O5 | Bán nhanh | Thời gian một đơn tại quầy | Chưa đo | < 60 giây |

## 4. Phạm vi

| Trong phạm vi bản đầu | Ngoài phạm vi |
|---|---|
| 37 chức năng Must (D-031) trên 15 phân hệ (D-043): bán tại quầy, đơn online nhập tay, hàng hóa biến thể + lô / HSD, nhà cung cấp, đặt hàng và nhận hàng theo đơn, tồn kho, khách hàng, nhân viên, ca làm, chấm công app, ca thu ngân, lương công + hoa hồng, việc theo ca, dashboard và báo cáo cơ bản | Đồng bộ sàn Shopee / TikTok / Lazada; hóa đơn điện tử, kê khai thuế; kế toán tổng hợp; BHXH và thuế TNCN đầy đủ; máy chấm công vân tay / Face ID; trợ lý AI; livestream |

Mốc giao (D-043): **Mức 1** (luồng xương sống, 25 user story — DOC-15 mục 4) chạy end-to-end trước 12/01/2027; nộp 15/01/2027. Mức 2 (đủ 37 Must + UAT) làm sau nếu tiếp tục.

**Thêm sau:** **Website cho khách mua hàng: đã có thiết kế từ 23/12 (D-057), chưa xếp vào mốc giao nào** ([storefront.md](../04-ui-ux/storefront.md)). Khi PO chốt thời điểm code thì thêm BRQ, story và tiêu chí chấp nhận.

## 5. Bên liên quan

Chi tiết: DOC-04 [stakeholders.md](../02-discovery/stakeholders.md), DOC-05 [personas.md](../02-discovery/personas.md).

| Bên | Vai trò với Bloomie | Quan tâm chính |
|---|---|---|
| Chủ cửa hàng (chị Lan) | Người trả tiền, duyệt lương | Doanh thu, lợi nhuận, chi phí lương, không mất tiền |
| Quản lý (anh Huy) | Vận hành hằng ngày | Lịch ca đủ người, nhập hàng đúng, ít việc giấy tờ |
| Thu ngân / bán hàng (bạn Vy) | Dùng hằng giờ | Bán nhanh, lương và hoa hồng minh bạch |
| Nhân viên kho (anh Tân) | Nhận hàng, đóng gói | Biết hàng sắp về, đơn cần soạn |
| Khách hàng, nhà cung cấp, đơn vị vận chuyển | Gián tiếp, không đăng nhập | Đúng hàng, đúng hẹn |

## 6. Yêu cầu nghiệp vụ

Mỗi BRQ là **một năng lực doanh nghiệp cần có**. Cột cuối nối xuống chức năng và user story.

| Mã | Yêu cầu nghiệp vụ | Vấn đề | Mục tiêu | Quy trình | Quy tắc | Chức năng Must |
|---|---|---|---|---|---|---|
| BRQ-01 | Bán tại quầy nhanh, chỉ bán trong tồn khả dụng, xuất mỹ phẩm theo FEFO | V1, V2 | O2, O3, O5 | QT-01 | BR-01, BR-03, BR-06 | POS-01, POS-03 |
| BRQ-02 | Kiểm soát giảm giá: vượt ngưỡng phải có Quản lý duyệt | V5 | O4 | QT-01 | BR-08 | POS-02 |
| BRQ-03 | Ghi doanh số theo người tư vấn / chốt đơn làm cơ sở hoa hồng | V4 | O1 | QT-01, QT-02 | BR-11, BR-16 | POS-04, ORD-01 |
| BRQ-04 | Quản lý đơn online tập trung, giữ hàng ngay khi chốt, theo dõi tới Hoàn thành / Hoàn hàng | V1 | O2 | QT-02 | BR-06, BR-16 | ORD-01, ORD-02, CUS-01 |
| BRQ-05 | Hàng hóa theo biến thể và lô / HSD, cảnh báo cận hạn, tester tách riêng | V2 | O2, O3 | QT-03 | BR-01 → BR-04, BR-21 | PRD-01 → PRD-03, INV-02, INV-03 |
| BRQ-06 | Đặt hàng NCC và nhận hàng theo đơn: nhập đúng số thực nhận, từ chối lô hết hạn, giá vốn đúng | V6 | O2, O3 | QT-03A, QT-03B | BR-23 → BR-29 | PUR-01, PUR-02, INV-01 |
| BRQ-07 | Ca thu ngân: mọi giao dịch và chênh lệch gắn 1 ca, 1 thu ngân; đóng ca lệch không cần PIN, Quản lý đối chiếu nhiều nguồn rồi chốt; không tự trừ lương | V5 | O4 | QT-06 | BR-07, BR-15, BR-20 | CSH-01 |
| BRQ-08 | Lịch ca tuần tập trung, cảnh báo thiếu người, thông báo cho nhân viên | V3 | O1 | QT-04 | BR-30 | SHF-01 → SHF-03, SYS-04 |
| BRQ-09 | Chấm công tại máy quầy của cửa hàng bằng PIN + ảnh webcam (D-044), giờ công tự tính, chỉnh công có duyệt và dấu vết | V3 | O1 | QT-05A, QT-05B | BR-09, BR-10, BR-18, BR-31, BR-32 | ATT-01 → ATT-03, ATT-05 |
| BRQ-10 | Lương tự tính từ công đã chốt và doanh số; chỉ khấu trừ hợp lệ; duyệt và khóa; phiếu lương minh bạch | V4 | O1 | QT-08A, QT-08B | BR-11 → BR-14, BR-16, BR-17, BR-19, BR-22 | PAY-01 → PAY-04, HR-01 |
| BRQ-11 | Quản lý giao việc cho từng người theo tuần hoặc theo ngày; việc trong ca không bị quên | V3 | — | QT-07A, QT-07B | BR-33 | TSK-01, TSK-02 |
| BRQ-12 | Chủ thấy tình hình kinh doanh và chi phí lương ở một nơi | V4, V5 | O1 → O4 | — | — | RPT-01, RPT-02, RPT-04 |
| BRQ-13 | Mỗi người chỉ làm và chỉ thấy đúng phần việc của mình; dữ liệu theo chi nhánh | — | O4 | — | DOC-16 | SYS-01 → SYS-03 |

**Kiểm tra phủ:** 13 BRQ phủ đủ 37 chức năng Must; mỗi chức năng thuộc ít nhất một BRQ.

## 7. Quy tắc và ràng buộc pháp lý

Quy tắc nghiệp vụ đầy đủ: DOC-12 [business-rules.md](business-rules.md) v1.8 (BR-01 → BR-40). Ba ràng buộc ảnh hưởng thiết kế nhiều nhất:

| Ràng buộc | Nội dung | Thể hiện trong Bloomie |
|---|---|---|
| C-01 (BLLĐ 2019 Điều 127) | Cấm phạt tiền, cắt lương thay xử lý kỷ luật | Không có loại khoản "phạt"; đi muộn chỉ ảnh hưởng giờ công thực tế và thưởng chuyên cần (mặc định tắt) |
| C-02 (Điều 102, 129) | Khấu trừ chỉ để bồi thường, ≤ 30% lương thực trả | Bồi thường bắt buộc số biên bản; hệ thống chặn vượt 30% |
| C-03 (Điều 130) | Bồi thường phải có trình tự, biên bản | Thiếu tiền két chỉ mở hồ sơ; bồi thường xử lý ngoài phần mềm |

## 8. Yêu cầu phi chức năng ở mức nghiệp vụ

| Mã | Yêu cầu | Lý do kinh doanh |
|---|---|---|
| NFR-B1 | Tìm hàng < 300 ms; đơn quầy < 60 giây | Khách không chờ (O5) |
| NFR-B2 | Một codebase chạy web + iOS + Android (D-023) | Máy quầy cảm ứng chạy bản web toàn màn hình (bán hàng, chấm công, quản trị); nhân viên dùng app điện thoại xem lịch, lương (D-044) |
| NFR-B3 | Dữ liệu tiền và tồn đúng tuyệt đối khi nhiều người thao tác cùng lúc | Bán quầy và đơn online cùng giữ một SKU; PostgreSQL, giao dịch ACID (D-043) |
| NFR-B4 | Mọi sửa đổi dữ liệu nhạy cảm có dấu vết (ai, khi nào, cũ → mới) | Hết tranh cãi công, lương, giá |
| NFR-B5 | Dữ liệu cá nhân (ảnh chấm công, lương) chỉ người có quyền xem | Quyền riêng tư nhân viên |
| NFR-B6 | Thiết kế dữ liệu sẵn đa chi nhánh, giao diện bản đầu 1 cửa hàng | Kế hoạch mở 2 chi nhánh |

Chi tiết đo được viết trong SRS (T027).

## 9. Giả định, phụ thuộc, rủi ro

| Loại | Nội dung |
|---|---|
| Giả định | A-01 → A-09 trong DOC-12 mục 6 (giá như nhau mọi kênh, lương bán thời gian theo giờ, không BHXH / thuế bản đầu, 1 máy bán / 1 kho, 1 người tư vấn / đơn, ca kết thúc trong cùng ngày, ca Chiều tới 22:45 (D-051), có dùng tester, đặt hàng trước với NCC, NCC không gửi ASN) |
| Phụ thuộc | Máy tính cảm ứng ở quầy có webcam; máy in K80; máy quét mã vạch; điện thoại nhân viên để xem lịch, lương (không cần để chấm công) |
| Rủi ro | Chưa phỏng vấn thật — giả định sai làm sai As-is / To-be (giảm: phỏng vấn trước 23/12); tốc độ code chưa đo (R07, kiểm tra ở CP2 31/12); chấm hộ khi biết PIN người khác (giảm: ảnh webcam mỗi lượt, Quản lý xem lại — D-044); kết nối máy in K80 từ trình duyệt ở máy quầy |

## 10. Tiêu chí chấp nhận của doanh nghiệp

Bản đầu được coi là đạt khi, trên dữ liệu demo:
1. Một ngày làm việc chạy trọn: công bố lịch → chấm công → mở két → bán quầy (có FEFO, giảm giá duyệt) → đóng két có chênh lệch (Hình 35).
2. Cuối tháng: chốt công → bảng lương tự tính khớp ví dụ T08-2 (2.465.000đ) → phiếu lương trên app.
3. Không có đường nào bán vượt tồn khả dụng hoặc bán lô hết hạn.
4. Không có khoản "phạt" nào trong lương.

## 11. Phê duyệt

| Vai trò | Người | Ngày | Ý kiến |
|---|---|---|---|
| PO / Chủ dự án | | | |
| BA | Claude | 16/12/2026 | Soạn |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: 6 vấn đề, 5 mục tiêu, 13 BRQ, NFR nghiệp vụ, tiêu chí chấp nhận, hình 37 | BA (Claude) |
| v1.1 | 16/12/2026 | D-044: chấm công tại máy quầy (BRQ-09, NFR-B2, NFR-B5, phụ thuộc, rủi ro) | BA (Claude) |
| v1.2 | 23/12/2026 | D-057: website cho khách chuyển từ ngoài phạm vi sang đã thiết kế, chưa xếp mốc | BA (Claude) |
