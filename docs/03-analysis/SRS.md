# DOC-17 — Software Requirements Specification (SRS)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-17 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 23/12/2026 (D-061 → D-063) |
| Trạng thái | **Nháp chờ PO duyệt.** 106 yêu cầu chức năng (FR), 16 yêu cầu phi chức năng đo được (NFR), đặc tả 32 màn Mức 1 (11 màn chi tiết, 21 màn tóm tắt). Câu hỏi PO-22 → PO-24 |
| Nguồn | DOC-11 BRD v1.1 (BRQ-01 → 13, NFR-B1 → B6), DOC-12 v1.8, DOC-13 / 14 (use case), DOC-15 (37 user story, 142 AC), DOC-16 (quyền), DOC-19 (sitemap, user flow), DOC-25 (ERD), DOC-26 / 27 (trạng thái, tuần tự) |
| Người đọc | Nhóm phát triển (Codex / Claude), QA (test case DOC-40), PO |
| Người soạn | BA (Claude) · PO duyệt |
| Lưu ý | Số liệu về cửa hàng Bloomie là **giả định**; chưa phỏng vấn thật (T006). Con số mặc định (10%, 60 ngày, 200.000đ…) đều cài đặt được trừ khi ghi "cố định theo luật" |

## 1. Giới thiệu

### 1.1 Mục đích

SRS nói **phần mềm phải làm chính xác gì** để thực hiện các yêu cầu nghiệp vụ trong BRD. Mỗi câu "Hệ thống phải…" ở đây kiểm thử được: QA viết test case từ FR và AC, developer biết khi nào là xong.

| Tài liệu | Trả lời | Mức chi tiết |
|---|---|---|
| BRD (DOC-11) | Doanh nghiệp cần gì, vì sao | Năng lực kinh doanh (BRQ) |
| User story (DOC-15) | Ai cần gì, thế nào là xong | Từng nhu cầu + AC Given / When / Then |
| **SRS (tài liệu này)** | Hệ thống phải làm gì, nhanh / an toàn tới đâu, màn hình có gì | Từng hành vi hệ thống (FR), chỉ số đo được (NFR), đặc tả màn |
| SA (DOC-26 → 33) | Xây thế nào | Trạng thái, tuần tự, kiến trúc, API |

### 1.2 Phạm vi

Bản đầu: **37 chức năng Must** (D-031) trên **15 phân hệ** (D-043). Mục tiêu đến hạn 15/01/2027 là **Mức 1** — 25 user story của luồng xương sống (DOC-15 mục 4); FR được đánh dấu Mức 1 / Mức 2 theo đó. Ngoài phạm vi: như BRD mục 4.

### 1.3 Quy ước

- Mã **FR-<phân hệ>-nn**: yêu cầu chức năng. Cột *Nguồn* trỏ về user story / AC (US-…), quy tắc (BR-…), quyết định (D-…).
- Mã **NFR-nn**: yêu cầu phi chức năng đo được (chi tiết hóa NFR-B1 → B6 của BRD).
- Cột **M**: `1` = Mức 1 (làm trước 12/01/2027) · `2` = Mức 2 (vẫn là Must, làm sau).
- "Phải" = bắt buộc; "nên" = đề xuất chờ PO (đánh dấu *đề xuất*).
- Vai trò: C Chủ · Q Quản lý · T Thu ngân · K Kho · NV mọi nhân viên có ca.

## 2. Mô tả tổng quan

### 2.1 Bối cảnh sản phẩm

![Ngữ cảnh hệ thống](images/fig-43-system-context.svg)

*Hình 43 — Bloomie trao đổi dữ liệu với 4 nhóm người dùng, 3 thiết bị ở quầy và 3 dịch vụ bên ngoài. Bốn bên ở dưới (Facebook / Zalo, vận chuyển, ngân hàng, nhà cung cấp) **không** tích hợp: nhân viên nhập tay.*

Một codebase Expo cho ra **hai mặt giao diện** (DOC-19 mục 1, D-044):

| Mặt | Thiết bị | Chức năng |
|---|---|---|
| Web máy quầy + quản trị | Máy tính cảm ứng ở quầy chạy toàn màn hình; laptop của Chủ / Quản lý | Chấm công (PIN + ảnh webcam), bán hàng, ca thu ngân, việc của ca, mọi màn quản trị |
| App nhân viên (iOS / Android) | Điện thoại riêng | Lịch, đăng ký ca rảnh, chỉnh công, phiếu lương, tạm ứng, việc được giao, thông báo, duyệt nhanh, tổng quan cho Chủ. **Không** bán hàng, **không** chấm công |

### 2.2 Người dùng

4 vai trò đăng nhập (DOC-05, DOC-16); một người có thể nhiều vai trò, quyền là hợp (Q3). Chủ không có ca làm theo giả định PS-01 nên không chấm công trừ khi được gán thêm vai trò.

### 2.3 Ràng buộc

| Mã | Ràng buộc | Nguồn |
|---|---|---|
| C-01 → C-04 | Không phạt tiền; khấu trừ chỉ bồi thường ≤ 30%; bồi thường có biên bản; hệ số làm thêm / đêm tối thiểu theo luật | DOC-12 mục 5 |
| C-06 | Frontend Expo một codebase (web + iOS + Android); backend Java 21 + Spring Boot 3 microservices; PostgreSQL | D-022, D-023, ADR-001 → 004 |
| C-07 | Một người làm, hạn Mức 1 12/01/2027 | D-043 |
| C-08 | Ảnh chấm công là dữ liệu cá nhân: chỉ thu khi cần, báo cho nhân viên biết mục đích, giới hạn người xem và thời gian lưu (đối chiếu Nghị định 13/2023/NĐ-CP trước khi chạy thật — không phải tư vấn pháp lý) | NFR-B5, DQ-2 |

### 2.4 Giả định và phụ thuộc

Giả định A-01 → A-09 (DOC-12 mục 6) và thêm **A-10**: *bản đầu không nối ngân hàng; thu ngân tự xác nhận chuyển khoản đã báo có* (đề xuất PO-21). Phụ thuộc thiết bị: BRD mục 9.

## 3. Yêu cầu chức năng

### 3.1 M01 Nền tảng — đăng nhập, quyền, máy quầy, cài đặt, thông báo

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-SYS-01 | Cho đăng nhập web quản trị và app bằng SĐT hoặc email + mật khẩu; đưa người dùng tới trang chủ theo vai trò (C, Q → W-01; K → W-40; app → M-01) | US-SYS-01 AC1, N1 | 1 |
| FR-SYS-02 | Khóa tạm tài khoản 15 phút sau 5 lần sai mật khẩu liên tiếp và báo giờ mở lại | US-SYS-01 AC2 | 1 |
| FR-SYS-03 | Cho Chủ / Quản lý đặt lại mật khẩu cho nhân viên; *Mức 2:* tự đặt lại bằng OTP SMS (OTP 6 số, hết hạn 5 phút, dùng một lần) — đề xuất PO-24 | US-SYS-01 AC3 | 1 |
| FR-SYS-04 | Lưu mật khẩu và PIN dạng băm một chiều có muối; không bao giờ lưu hoặc ghi log bản rõ | US-SYS-01 AC3 | 1 |
| FR-SYS-05 | Cấp cho mỗi nhân viên một **PIN 6 số** (*đề xuất*) dùng ở máy quầy; nhân viên đổi PIN trên app M-60; không cho PIN trùng ngày sinh / 6 số giống nhau | D-044, M-60 | 1 |
| FR-SYS-06 | Khóa PIN 15 phút sau 5 lần sai liên tiếp ở máy quầy (tính riêng từng nhân viên) | US-ATT-01 AC3 | 1 |
| FR-SYS-07 | Cho Chủ tạo, khóa tài khoản và gán một hay nhiều vai trò theo chi nhánh; quyền thực tế là hợp các vai trò | US-SYS-02 AC1, AC2, Q3 | 1 |
| FR-SYS-08 | Kiểm quyền ở server cho **mọi** API theo DOC-16 và lọc dữ liệu theo chi nhánh được gán; trả 403 khi không có quyền, không lộ dữ liệu | US-SYS-02 AC3, Q1, Q2 | 1 |
| FR-SYS-09 | Ẩn mục menu và nút mà vai trò không có quyền (bổ sung cho FR-SYS-08, không thay thế) | sitemap mục 1 | 1 |
| FR-SYS-10 | Cho Chủ / Quản lý đăng ký máy quầy ngay trên máy đó: cấp token thiết bị lưu ở máy, đặt tên máy, bật "dùng chấm công"; thu hồi được | US-SYS-03 AC1, BR-09 | 1 |
| FR-SYS-11 | Chỉ máy đã đăng ký mới mở được màn chờ máy quầy W-02, chấm công W-03 và màn bán W-10 | D-044 | 1 |
| FR-SYS-12 | Cho Chủ xem và sửa các ngưỡng: giảm giá (10%), cận hạn (60 ngày), ngưỡng HSD khi nhận (60 ngày), lệch két cần báo gấp (200.000đ), ân hạn muộn (5 phút), vào sớm tối đa (30 phút), số lần muộn cảnh báo (3), số lần lệch két cảnh báo (3); giá trị mới chỉ áp cho giao dịch mới | US-SYS-03 AC2, AC3 | 1 |
| FR-SYS-13 | Ghi nhật ký (ai, lúc nào, cũ → mới, lý do) cho: đổi ngưỡng, đổi giá, đổi quyền, mọi chuyển trạng thái (DOC-26 ST-3), chỉnh công, điều chỉnh lương. Nhật ký chỉ thêm, không sửa, không xóa | NFR-B4 | 1 |
| FR-SYS-14 | Gửi thông báo đẩy và lưu thông báo trong app cho: công bố lịch, kết quả chỉnh công, phiếu lương phát hành, cảnh báo muộn / lệch két / thiếu ảnh, việc được giao; bấm vào mở thẳng màn liên quan | US-SYS-04, N3 | 1 |
| FR-SYS-15 | Ở máy quầy, tự đăng xuất phần quản trị về W-02 sau 2 phút không thao tác (*đề xuất* N6); không áp cho màn bán W-10 | sitemap N6 | 1 |

### 3.2 M02 Nhân sự

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-HR-01 | Lưu hồ sơ nhân viên; bắt buộc họ tên, SĐT (duy nhất), vai trò, chi nhánh, loại hình (toàn / bán thời gian) | US-HR-01 AC1 | 1 |
| FR-HR-02 | Khi đặt "Ngừng làm việc": khóa tài khoản và PIN; giữ nguyên lịch sử công, lương, bán hàng | US-HR-01 AC2 | 1 |
| FR-HR-03 | Chỉ Chủ xem / sửa mức lương cơ bản; nhân viên chỉ xem của mình (*đề xuất* PO-14) | US-HR-01 AC3 | 1 |
| FR-HR-04 | Lưu ảnh đại diện để hiển thị ở danh sách chấm công W-03 | UF-01 | 1 |

### 3.3 M03 Hàng hóa

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-PRD-01 | Quản lý nhóm hàng thuộc một ngành (Thời trang / Mỹ phẩm) và thương hiệu; nhóm đã có sản phẩm chỉ được ẩn | US-PRD-01 AC1, AC2 | 1 |
| FR-PRD-02 | Lưu % hoa hồng theo nhóm hàng kèm ngày hiệu lực; đơn bán dùng % hiệu lực tại thời điểm hoàn tất đơn | US-PRD-01 AC3, BR-11 | 1 |
| FR-PRD-03 | Sinh biến thể từ tổ hợp size × màu (thời trang) hoặc dung tích (mỹ phẩm); mỗi biến thể có SKU, mã vạch duy nhất, giá bán > 0 | US-PRD-02, US-PRD-03 AC3, BR-01 | 1 |
| FR-PRD-04 | Đánh dấu sản phẩm ngành Mỹ phẩm là "theo lô – HSD": mọi phiếu nhập dòng đó bắt buộc số lô + HSD | US-PRD-03 AC1, BR-02 | 1 |
| FR-PRD-05 | Ghi nhật ký khi đổi giá bán; đơn đã bán giữ giá lúc bán | DOC-16 dòng 10 | 1 |
| FR-PRD-06 | Tìm hàng theo tên, SKU hoặc mã vạch, trả kết quả theo NFR-01 | US-POS-01 AC4 | 1 |
| FR-PRD-07 | Cho nhập tồn đầu kỳ (SKU, lô, HSD, số lượng, giá vốn) một lần khi khởi tạo cửa hàng, có nhật ký — *đề xuất* để Mức 1 có tồn mà không cần làm Mua hàng (Mức 2) | D-043, mới | 1 |

### 3.4 M04 Mua hàng · M05 Kho

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-PUR-01 | Quản lý danh mục nhà cung cấp | PUR-01 | 2 |
| FR-PUR-02 | Tạo đơn đặt hàng NCC với SKU đã có; gửi đơn **không** tăng tồn; vòng đời theo SM-10 | US-PUR-01, BR-23 | 2 |
| FR-PUR-03 | Hiện SL đặt, đã nhận, còn lại của từng dòng; cho Quản lý đóng đơn còn thiếu kèm lý do | US-PUR-01 AC3, BR-23 | 2 |
| FR-INV-01 | Lưu tồn theo biến thể × lô × vị trí (Bán / Tester); tính **tồn khả dụng = tồn thực − tồn giữ**, không cộng tester | US-INV-02, BR-06, BR-21 | 1 |
| FR-INV-02 | Tự chọn lô theo FEFO khi bán / xuất mỹ phẩm; không bao giờ chọn lô hết hạn | US-PRD-03 AC2, BR-03 | 1 |
| FR-INV-03 | Ghi mọi biến động tồn thành một dòng `stock_movement` (loại, chứng từ gốc, người, thời điểm, số lượng ±); không có màn sửa tay số tồn | Q5 | 1 |
| FR-INV-04 | Phiếu nhận: ghi SL thực nhận, SL hỏng / từ chối kèm lý do, lô, HSD từng dòng; lô đã hết hạn tự vào từ chối; vòng đời SM-11 | US-PUR-02, BR-25, BR-29 | 2 |
| FR-INV-05 | Bắt Quản lý quyết trước khi xác nhận khi có: nhận thừa, hàng ngoài đơn, HSD dưới ngưỡng nhận, phiếu không có đơn | BR-24, BR-26, BR-28 | 2 |
| FR-INV-06 | Khi xác nhận phiếu: tăng tồn bằng SL nhập kho, tính lại giá vốn bình quân gia quyền, đánh dấu dòng lệch giá so với giá đặt, khóa phiếu | US-INV-01, BR-25, BR-27 | 2 |
| FR-INV-07 | Hiện danh sách "Sắp hết" (khả dụng ≤ mức tối thiểu của SKU) và "Cận hạn" (lô còn ≤ ngưỡng ngày) | US-INV-03, BR-04 | 2 |

### 3.5 M06 Khách hàng

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-CUS-01 | Lưu khách theo SĐT duy nhất; tạo trùng SĐT thì mở khách cũ | US-CUS-01 AC1 | 2 |
| FR-CUS-02 | Tự tính tổng chi tiêu, số đơn, lần mua gần nhất | US-CUS-01 AC2 | 2 |
| FR-CUS-03 | Cho bán tại quầy không cần khách (khách lẻ) | US-CUS-01 AC3 | 1 |

### 3.6 M07 Bán tại quầy

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-POS-01 | Chặn màn bán khi máy không có ca thu ngân OPEN và đưa tới W-11 | US-POS-01 AC1, BR-07 | 1 |
| FR-POS-02 | Nhận mã từ máy quét (ô tìm kiếm luôn giữ con trỏ) hoặc tìm theo tên; mỗi lần quét cùng SKU +1 số lượng | US-POS-01, POS-01 | 1 |
| FR-POS-03 | Không cho số lượng trong giỏ vượt tồn khả dụng; báo số còn bán được | US-POS-01 AC2, BR-06 | 1 |
| FR-POS-04 | Cho giữ tối đa 5 đơn chờ mỗi máy; đơn chờ không giữ tồn (*đề xuất* PO-17) | US-POS-01 AC3 | 1 |
| FR-POS-05 | Cho giảm giá theo dòng hoặc theo đơn, bằng % hoặc số tiền; tổng giảm không vượt giá trị dòng / đơn | US-POS-02 | 1 |
| FR-POS-06 | Khi tổng giảm > ngưỡng (10%): đòi PIN Quản lý ngay trên màn bán; người duyệt ≠ thu ngân; lưu lượt duyệt gắn dấu vân tay giỏ + mức giảm | US-POS-02 AC2, BR-08, Q4 | 1 |
| FR-POS-07 | Hủy hiệu lực phê duyệt khi giỏ hoặc mức giảm đổi; tính lại và đòi duyệt lại nếu vẫn vượt ngưỡng | US-POS-02 AC3, D-034 | 1 |
| FR-POS-08 | Đặt người tư vấn mặc định là thu ngân đang bán; cho đổi sang nhân viên khác đang có ca trước khi thanh toán; khóa sau thanh toán | US-POS-04, BR-11 | 1 |
| FR-POS-09 | Nhận tiền bằng **một cách cho mỗi đơn**: tiền mặt (nhập tiền khách đưa, tính tiền thối), chuyển khoản (hiện QR của cửa hàng + số tiền; thu ngân xác nhận đã báo có — A-10), thẻ (gửi số tiền sang máy quẹt, kết quả tự về, thu ngân không gõ lại; bản đầu **mô phỏng** máy quẹt) hoặc ví điện tử. Thẻ bị từ chối, hết giờ hoặc chưa rõ kết quả thì chưa hoàn tất đơn | US-POS-03 AC1, AC2, AC4, BR-39 (D-061) | 1 |
| FR-POS-10 | Hoàn tất đơn trong **một giao dịch**: soát lại tồn, trừ tồn theo lô FEFO, ghi đơn PAID, người tư vấn, doanh thu thuần theo nhóm hàng, gắn từng khoản thu vào ca (chỉ tiền mặt cộng vào két dự kiến). Lỗi ở bất kỳ bước nào thì không ghi gì | US-POS-03 AC3, SD-01, NFR-B3 | 1 |
| FR-POS-11 | Chống tạo đơn trùng khi máy gửi lại cùng lệnh (khóa chống gửi trùng) | API-2 | 1 |
| FR-POS-12 | In hóa đơn khổ 80 mm: tên, địa chỉ, điện thoại cửa hàng, số hóa đơn, thời điểm, máy, thu ngân, dòng hàng (tên, biến thể, SL, đơn giá, giảm), mã giảm giá, tổng, cách trả tiền (tiền khách đưa và tiền thối, hoặc mã giao dịch), hạn đổi trả, **mã vạch số hóa đơn**. Quét mã vạch ở ô tìm hàng thì mở hóa đơn để in lại hoặc đổi trả; in lại từ lịch sử | US-POS-03 AC3, POS-03 (D-061) | 1 |
| FR-POS-13 | Lịch sử hóa đơn lọc theo ngày, ca thu ngân, thu ngân, số hóa đơn | W-13 | 1 |

**Đổi trả (POS-05, Nên có):** quy tắc BR-05, BR-37, BR-38 và màn đã chốt ngày 23/12 (D-063), đặc tả ở [returns-and-refunds.md](returns-and-refunds.md). Chưa viết FR vì chức năng chưa xếp vào mốc giao nào.

### 3.7 M08 Đơn online

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-ORD-01 | Tạo đơn online với kênh, khách, địa chỉ, phí ship, COD / chuyển khoản trước, người chốt đơn (mặc định người tạo); chỉ tạo khi mọi dòng đủ khả dụng; tạo xong là giữ tồn | US-ORD-01, BR-06 | 2 |
| FR-ORD-02 | Đổi trạng thái theo SM-01; mọi thay đổi tồn đi kèm trạng thái đúng như bảng SM-01 | US-ORD-02 | 2 |
| FR-ORD-03 | Khi Hoàn thành: ghi doanh thu (không gồm ship) và doanh số cho người chốt đơn; Hủy / Hoàn hàng không ghi | US-ORD-02 AC3, BR-16 | 2 |

### 3.8 M09 Ca thu ngân

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-CSH-01 | Mở ca thu ngân trên máy hiện tại với tiền đầu ca ≥ 0, chỉ khi người mở **đã chấm vào ca làm hôm nay** và máy chưa có ca chưa đóng | US-CSH-01 AC1, AC2, BR-07, D-040 | 1 |
| FR-CSH-02 | Gắn mọi khoản thu trong ca vào ca; tách tiền mặt, chuyển khoản, thẻ, ví; chỉ tiền mặt vào két dự kiến; khoản hoàn tiền mặt trừ vào ca đang mở | T06-8 | 1 |
| FR-CSH-03 | Vào Đóng ca từ màn chờ: Bán hàng, nhập PIN, chọn Đóng ca thu ngân (D-054). Khi bấm Đóng ca: ngừng nhận đơn mới vào ca (CLOSING — DQ-4); đi qua bốn bước: kiểm tra việc còn dở → để tiền lại két → đếm tiền nộp → đối chiếu; đếm theo mệnh giá 1.000đ → 500.000đ | QT-06 K06, K07, D-062 | 1 |
| FR-CSH-04 | Tính tiền mặt dự kiến = đầu ca + tiền mặt bán + thu khác − hoàn tiền mặt − chi; số đếm = để lại két + tiền nộp; chênh lệch = số đếm − dự kiến; chỉ hiện số dự kiến **sau khi** thu ngân gửi số đếm (D-054) | BR-15, UF-03 | 1 |
| FR-CSH-05 | Bắt buộc lý do khi chênh lệch ≠ 0; có lý do thì cho đóng ngay, không cần Quản lý xác nhận, dù lệch bao nhiêu | US-CSH-01 AC3 → AC5, BR-15 (D-056) | 1 |
| FR-CSH-06 | Khi đóng mà lệch (thiếu hoặc thừa, mọi số tiền): tạo hồ sơ lệch két PENDING và báo Quản lý; \|lệch\| > 200.000đ thì báo ngay; lần lệch thứ 3 trong tháng của thu ngân → báo Chủ | BR-15, BR-20, D-012 | 1 |
| FR-CSH-07 | Hiện cho Quản lý bảng đối chiếu từng nguồn: số máy ghi điền sẵn (đầu ca, hóa đơn tiền mặt, chuyển khoản, trả và hủy, thu chi khác); Quản lý ghi kết quả đếm lại két, sao kê, camera, nguồn khác; lưu tạm được (CHECKING) | US-CSH-01 AC6, AC7, BR-20 (D-056) | 1 |
| FR-CSH-08 | In / xem biên bản đóng ca: máy, thu ngân, giờ mở / đóng, đầu ca, bán tiền mặt, hoàn tiền mặt, để lại két, tiền nộp, chuyển khoản, thẻ, ví, dự kiến, đếm, lệch, lý do, kết quả kiểm tra | W-14 | 1 |
| FR-CSH-09 | Chốt hồ sơ lệch két bằng một kết luận theo BR-20 (người chốt ≠ thu ngân của ca); thừa không rõ → ghi thu khác khi chốt; mở lại bắt buộc lý do, giữ lịch sử; **không** tạo bất kỳ khoản lương nào | US-CSH-01 AC8 → AC11, BR-20, C-01 | 1 |
| FR-CSH-10 | Ở bước để tiền lại két: ghi số tờ từng mệnh giá, chỉ cho đi tiếp khi tổng nằm trong mức cài đặt (950.000đ – 1.050.000đ). Ngoài mức thì Quản lý nhập PIN và chọn: bỏ thêm tiền cho đủ (ghi riêng, không tính doanh thu) hoặc để ít hơn kèm lý do. Số để lại thành tiền đầu ca gợi ý của ca sau | US-CSH-01 AC12, AC13, BR-40 (D-062) | 1 |

### 3.9 M10 Ca làm

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-SHF-01 | Quản lý ca mẫu: tên, loại (ca chính / ca ngắn), giờ bắt đầu < giờ kết thúc trong cùng ngày (D-050), màu hiển thị. Ca chính có định mức ≥ 1 người cho ngày thường và cuối tuần; ca ngắn dài 4–8 tiếng, không có định mức riêng | US-SHF-01, BR-34, BR-35 | 1 |
| FR-SHF-02 | Hiện lưới lịch tuần nhân viên × ngày: ca hoặc giờ đã xếp, giờ rảnh đã đăng ký (viền đứt), loại hình và tổng giờ tuần của từng người, khung giờ thiếu người so với định mức | US-SHF-02 AC1, UF-04, BR-35 | 1 |
| FR-SHF-03 | Chặn xếp hai ca trùng giờ cho một nhân viên cùng ngày; chặn xếp nhân viên bán thời gian dưới 4 hoặc trên 8 tiếng mỗi ngày; xếp ngoài giờ rảnh thì cảnh báo, vẫn cho lưu | US-SHF-02 AC3, AC5, AC6, BR-34 | 1 |
| FR-SHF-04 | Sao chép lịch tuần trước sang tuần mới; sửa tuần mới không đổi tuần cũ | US-SHF-02 AC4 | 1 |
| FR-SHF-05 | Công bố lịch: còn khung giờ thiếu người thì bắt buộc lý do; gửi thông báo từng nhân viên có ca; cảnh báo thiếu vẫn hiện sau công bố | US-SHF-02 AC2, BR-30 | 1 |
| FR-SHF-06 | Cho sửa ca chưa có lượt chấm trên lịch đã công bố, ghi nhật ký và thông báo lại người bị ảnh hưởng (*đề xuất* PO-18) | SM-12 | 1 |
| FR-SHF-07 | Trên app: nhân viên xem lịch của mình (chỉ đọc); nhân viên bán thời gian đăng ký giờ rảnh tuần sau từ thứ Hai đến hết thứ Bảy, mỗi ngày chọn ca có sẵn hoặc nhập giờ riêng từ 4 tiếng; quá hạn không sửa được | US-SHF-03, BR-34 | 1 |

### 3.10 M11 Chấm công

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-ATT-01 | Cho chấm công **chỉ** ở máy quầy đã đăng ký: chọn tên, nhập PIN, webcam tự chụp ảnh; app điện thoại không có chức năng chấm công | US-ATT-01 AC2, AC3, BR-09, D-044 | 1 |
| FR-ATT-02 | Tự xác định Vào hay Ra: chưa có lượt vào của ca hôm nay → Vào; đã vào chưa ra → Ra | QT-05A C01, C06 | 1 |
| FR-ATT-03 | Từ chối và báo lý do khi: không có ca được phân trong lịch đã công bố hôm nay; sớm hơn giờ bắt đầu ca quá 30 phút; máy chưa đăng ký; PIN sai hoặc đang khóa; chấm ra khi ca thu ngân của mình còn mở mà Quản lý chưa nhận bàn giao (D-054) | US-ATT-01 AC1, AC4, AC5, BR-31, BR-09, BR-36 | 1 |
| FR-ATT-04 | Lấy giờ chấm theo giờ máy chủ; webcam lỗi vẫn ghi lượt, gắn cờ "thiếu ảnh" và báo Quản lý | API-3, T05-6 | 1 |
| FR-ATT-05 | Tính đi muộn (quá ân hạn 5 phút), về sớm (cùng ân hạn — xác nhận ở UAT), giờ công = từ max(giờ bắt đầu ca, giờ vào) tới min(giờ kết thúc ca, giờ ra) theo phút; vào trong ân hạn tính từ giờ ca; giờ ca là giờ được xếp của từng người | US-ATT-02 AC1 → AC3, BR-10 | 1 |
| FR-ATT-06 | Chỉ tính giờ ngoài ca khi có làm thêm đã được Quản lý duyệt | BR-17 | 1 |
| FR-ATT-07 | Báo Quản lý khi nhân viên đạt lần muộn thứ 3 trong tháng; không tạo khoản tiền nào | US-ATT-02 AC4, BR-18, C-01 | 1 |
| FR-ATT-08 | Hiện kết quả chấm (giờ vào / ra, số phút muộn) trong 5 giây rồi tự về W-02 | UF-01 | 1 |
| FR-ATT-09 | Trên app: xem lịch sử chấm công; gửi yêu cầu chỉnh công (ca, loại vào / ra, giờ đề nghị, lý do) cho ca của mình, đã diễn ra, thuộc kỳ công chưa chốt | US-ATT-03 AC3, BR-32 | 1 |
| FR-ATT-10 | Cho Quản lý (hoặc Chủ khi người gửi là Quản lý — PO-16) duyệt / từ chối có lý do; màn duyệt hiện ảnh webcam, giờ ca, các lượt chấm cạnh nhau; không ai duyệt yêu cầu của mình | US-ATT-03 AC1, AC2, AC4, Q4, UF-05 | 1 |
| FR-ATT-11 | Khi duyệt: cập nhật giờ, tính lại muộn / giờ công, lưu cũ → mới, người duyệt, thời điểm | US-ATT-03 AC1 | 1 |
| FR-ATT-12 | Hiện bảng công tháng (nhân viên × ngày: giờ công, phút muộn, về sớm, ca thiếu giờ ra) và tổng theo nhân viên | US-ATT-05, ATT-05 | 1 |
| FR-ATT-13 | Chỉ cho chốt kỳ công khi không còn yêu cầu chờ duyệt và ca thiếu giờ ra; nếu còn, liệt kê kèm link sang W-74 | US-ATT-05 AC1, AC2, T08-1 | 1 |
| FR-ATT-14 | Cho Quản lý mở lại kỳ đã chốt khi bảng lương kỳ đó chưa khóa; ghi nhật ký; hủy bảng lương nháp (*đề xuất* PO-20) | US-ATT-05 AC3, BR-32 | 1 |

### 3.11 M12 Công việc

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-TSK-01 | Giao việc theo tuần: lưới nhân viên × ngày của lịch đã công bố, mỗi ô là ca và số việc; bấm ô để giao, sửa, bỏ việc của một người trong một ngày. Lịch chưa công bố thì chưa giao cho tuần đó | US-TSK-01, BR-33 (D-055) | 2 |
| FR-TSK-02 | Mỗi việc thuộc đúng một người. Giao cho nhiều người thì tạo cho mỗi người một việc riêng. Người được giao thấy việc trên app (M-20) và máy quầy (W-04); chỉ PIN của họ tích được; việc cần ảnh không tích được khi thiếu ảnh | US-TSK-01, BR-33 | 2 |
| FR-TSK-03 | Hết giờ ca còn việc chưa tích → "Chưa hoàn thành", vào mục Việc dở để Quản lý giao lại, dời ngày hoặc bỏ | QT-07A V07, BR-33 | 2 |
| FR-TSK-04 | Giao thêm, sửa việc lúc nào cũng được, kể cả giữa ca: nội dung, người làm, hạn chót, cần ảnh, lặp lại (không / hằng ngày có ca / chọn ngày); đổi người, đổi hạn, bỏ việc thì báo người cũ và người mới; tới hạn chưa xong hiện Quá hạn; trả lại việc có lý do | US-TSK-02 | 2 |
| FR-TSK-05 | Việc mẫu để giao nhanh (nội dung, nên làm đầu / trong / cuối ca, cần ảnh); hệ thống không tự giao từ mẫu; sửa mẫu không đổi việc đã giao | BR-33 | 2 |
| FR-TSK-06 | Lịch đổi mà người làm không còn ca đó → việc thành "chưa có người làm", báo Quản lý chọn người khác | US-TSK-01 AC6, BR-33 | 2 |

### 3.12 M13 Lương

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-PAY-01 | Lưu chính sách lương từng nhân viên có ngày hiệu lực: kiểu tính (giờ / ngày / tháng), mức, phụ cấp, hệ số làm thêm / ngày nghỉ / lễ / đêm (không thấp hơn mức luật), thưởng chuyên cần (mặc định tắt, 0đ). **Không** có loại khoản "phạt" | US-PAY-01, BR-17, BR-19, C-01 | 1 |
| FR-PAY-02 | Quản lý danh mục ngày lễ theo năm | BR-17 | 1 |
| FR-PAY-03 | Tính bảng lương kỳ chỉ từ kỳ công đã chốt: lương theo công + làm thêm × hệ số + phụ cấp + hoa hồng + thưởng − khấu trừ hợp lệ; lưu bản chụp số liệu đầu vào từng dòng | US-PAY-03 AC1, BR-12, SD-04 | 1 |
| FR-PAY-04 | Tính hoa hồng = doanh thu thuần × % nhóm hàng cho người tư vấn (quầy) / người chốt đơn (online, đơn Hoàn thành); trả hàng giảm hoa hồng ở kỳ phát sinh; hoa hồng kỳ thấp nhất 0 | US-PAY-03 AC3, BR-11, BR-16 | 1 |
| FR-PAY-05 | Cho mở chi tiết từng dòng: giờ công từng ngày, danh sách đơn tính hoa hồng | UF-06 | 1 |
| FR-PAY-06 | Cho Chủ thêm thưởng khác và bồi thường; bồi thường bắt buộc số biên bản + lý do; chặn khi tổng bồi thường > 30% "lương thực trả" của kỳ (định nghĩa: PO-22) | US-PAY-03 AC2, BR-22, C-02 | 1 |
| FR-PAY-07 | Khóa bảng lương: không sửa được nữa; phát hành phiếu lương từng nhân viên; thông báo; sai sót sau khóa → khoản điều chỉnh ở kỳ sau | US-PAY-03 AC4, BR-14 | 1 |
| FR-PAY-08 | Đánh dấu Đã trả (độc lập với việc nhân viên xác nhận phiếu) | T08-8, T08-9 | 1 |
| FR-PAY-09 | Trên app: nhân viên chỉ xem phiếu của mình; xác nhận hoặc gửi phản hồi (khoản sai, lý do); Chủ trả lời trên W-93 | US-PAY-04, Q1 | 1 |
| FR-PAY-10 | Tạm ứng: nhân viên xin trên app; kiểm trần 50% lương theo công tới ngày ứng, cộng dồn trong tháng; Chủ duyệt / từ chối; đã chi thì vào khấu trừ kỳ | US-PAY-02, BR-13, D-042 | 2 |

### 3.13 M14 Báo cáo

| Mã | Hệ thống phải… | Nguồn | M |
|---|---|---|---|
| FR-RPT-01 | Dashboard W-01: doanh thu hôm nay (đơn quầy PAID + đơn online Hoàn thành), số đơn, tách theo kênh, ca thu ngân đang mở, số ca lệch két chờ kiểm tra, số yêu cầu chỉnh công chờ | US-RPT-01 AC1, AC2 | 1 |
| FR-RPT-02 | Báo cáo bán hàng W-95 theo khoảng ngày: doanh thu thuần theo ngày, theo kênh, top 10 sản phẩm; tổng khớp tổng các đơn trong khoảng | US-RPT-01 AC3 | 1 |
| FR-RPT-03 | Định nghĩa thống nhất: doanh thu = doanh thu thuần (sau giảm giá, không gồm phí ship); trả hàng trừ vào ngày trả | A-01, BR-11 | 1 |
| FR-RPT-04 | Doanh số theo nhân viên và tỷ lệ chi phí lương / doanh thu theo tháng (Chủ); nhân viên chỉ thấy doanh số của mình | US-RPT-02 | 2 |
| FR-RPT-05 | Dashboard rút gọn cho Chủ trên app | US-RPT-04 | 2 |

**Đếm:** 107 FR — Mức 1: 86, Mức 2: 21 (đếm tự động).

## 4. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu đo được | Cách kiểm | Nguồn |
|---|---|---|---|---|
| NFR-01 | Hiệu năng | Tìm hàng p95 < 300 ms với 600 SKU; hoàn tất đơn quầy (API) p95 < 1 s; mở W-10 < 2 s; dashboard < 2 s; tính bảng lương 12 nhân viên < 10 s | k6 / JMeter trên dữ liệu seed DOC-38 | NFR-B1 |
| NFR-02 | Tốc độ thao tác | Đơn 3 món, trả tiền mặt, không giảm giá: ≤ 60 giây từ quét món đầu tới in hóa đơn | Bấm giờ trong usability test DOC-23 | O5 |
| NFR-03 | Đúng dữ liệu | Tiền lưu số nguyên VND (`bigint`), không dùng số thực; làm tròn hoa hồng / lương tới 1đ theo dòng, nửa lên (*giả định*); tồn không bao giờ âm | Unit test + ràng buộc `CHECK` | NFR-B3 |
| NFR-04 | Đồng thời | Hai máy / hai người cùng bán SKU còn 1: đúng một giao dịch thành công, giao dịch kia nhận 409; hai người cùng duyệt một yêu cầu: một người thắng | Test tích hợp chạy song song | NFR-B3, ST-4 |
| NFR-05 | Sẵn sàng | Trong giờ vận hành 06:00 → 23:00 (D-050): mục tiêu 99%; sao lưu DB hằng ngày giữ 7 bản; mất tối đa 24 giờ dữ liệu (RPO), khôi phục ≤ 4 giờ (RTO) | Diễn tập khôi phục 1 lần trước Gate 2 | — |
| NFR-06 | Mất mạng ở quầy | Bản đầu **không bán offline** (*đề xuất* PO-23): mất mạng thì báo rõ, giữ giỏ trên máy, gửi lại an toàn nhờ khóa chống gửi trùng; chấm công báo "chưa ghi được" | Test rút dây mạng | API-2 |
| NFR-07 | Bảo mật | HTTPS (TLS 1.2+); access token 15 phút + refresh token (app 30 ngày, quản trị 8 giờ); băm mật khẩu / PIN bằng Argon2id hoặc bcrypt; giới hạn tần suất đăng nhập và nhập PIN; khóa bí mật chỉ ở biến môi trường; đạt OWASP ASVS mức 1 cho các mục áp dụng | Checklist ASVS, quét phụ thuộc trong CI | NFR-B5, DOC-32 |
| NFR-08 | Riêng tư | Ảnh chấm công chỉ Quản lý / Chủ xem, URL ký hạn ≤ 5 phút, tự xóa sau 90 ngày (DQ-2); lương chỉ Chủ và chủ phiếu; thông báo cho nhân viên về việc chụp ảnh | Test quyền + job xóa | C-08, NFR-B5 |
| NFR-09 | Dấu vết | Nhật ký FR-SYS-13 giữ ≥ 2 năm (*giả định*), không có API sửa / xóa | Kiểm DB | NFR-B4 |
| NFR-10 | Dễ dùng ở quầy | Vùng bấm ≥ 48 × 48 px, chữ ≥ 16 px, bàn phím PIN số to; màn tối thiểu 1366 × 768 cảm ứng; mọi thông báo lỗi nói lý do + việc cần làm | Review UX DOC-23 | UF-01 → 03 |
| NFR-11 | Tương thích | Web: Chrome / Edge 2 bản mới nhất (máy quầy chạy Edge toàn màn hình); app: iOS 15+, Android 10+ theo Expo SDK đang dùng | Test trên thiết bị thật + Expo Go | D-023 |
| NFR-12 | Bản địa | Tiếng Việt; tiền dạng `1.250.000đ`; ngày `dd/MM/yyyy`; giờ 24 giờ; múi giờ Asia/Ho_Chi_Minh cho mọi tính toán ca, công | Unit test định dạng | — |
| NFR-13 | Mở rộng | Mọi bảng nghiệp vụ có `branch_id`; thêm chi nhánh 2 không đổi schema | Review ERD | NFR-B6 |
| NFR-14 | Bảo trì | Mỗi AC Mức 1 có ít nhất một test tự động; API mô tả bằng OpenAPI; CI chạy test mỗi pull request | CI GitHub Actions | DOC-36 DoD |
| NFR-15 | Quan sát | Log có mã tương quan (correlation id) đi xuyên gateway và service; mỗi service có health check | Kiểm trên môi trường demo | ADR-002 |
| NFR-16 | In ấn | In hóa đơn K80 không hiện hộp thoại ở máy quầy (Edge chế độ kiosk in thẳng) — *giả định kỹ thuật*, kiểm sớm (rủi ro BRD mục 9) | Thử với máy in thật | POS-03 |

## 5. Đặc tả màn hình

Danh sách màn và vai trò: [sitemap.md](../04-ui-ux/sitemap.md). Trạng thái màn: [user-flows.md](../04-ui-ux/user-flows.md) mục 3. Wireframe: DOC-20. Mục này chỉ ghi **dữ liệu, thao tác và kiểm tra** mà wireframe không thể hiện được.

### 5.1 Mười một màn lõi (chi tiết)

**W-02 Màn chờ máy quầy** · Có ca · FR-SYS-11, FR-SYS-15

| Thành phần | Nội dung / quy tắc |
|---|---|
| Đầu màn | Tên cửa hàng, tên máy, đồng hồ lớn (giờ máy chủ), trạng thái mạng |
| 4 nút lớn | Chấm công → W-03 · Bán hàng → PIN thu ngân → W-10 (chưa mở ca → W-11) · Việc của ca → W-04 (Mức 2) · Quản trị → đăng nhập mật khẩu |
| Dải dưới | Ca đang diễn ra hôm nay: tên ca, người đã vào |
| Lỗi | Máy chưa đăng ký → chỉ hiện nút "Đăng ký máy này" cho Chủ / Quản lý (FR-SYS-10) |

**W-03 Chấm công** · Có ca · FR-ATT-01 → 08

| Thành phần | Nội dung / quy tắc |
|---|---|
| Bước 1 — chọn tên | Lưới thẻ tên + ảnh đại diện; người có ca bắt đầu trong ±2 giờ đứng đầu; ô tìm tên |
| Bước 2 — PIN | 6 ô PIN, bàn phím số to; khung xem trước webcam nhỏ góc phải |
| Gửi | Tự gửi khi đủ 6 số; ảnh chụp tại thời điểm gửi |
| Kết quả | Thẻ lớn: "Vào ca 06:51 — muộn 6 phút" / "Ra ca 14:47 — 8 giờ công"; 5 giây về W-02 |
| Lỗi (đỏ) | Sai PIN (còn n lần) · PIN khóa tới hh:mm · Không có ca hôm nay — liên hệ Quản lý · Chưa tới giờ (sớm hơn 30 phút) · Webcam lỗi (vàng, vẫn ghi) |

**W-10 Bán tại quầy** · T, Q · FR-POS-01 → 13

| Vùng | Nội dung / quy tắc |
|---|---|
| Trái 60% — hàng hóa (D-048) | Ô tìm / quét luôn có con trỏ; lọc nhóm hàng; lưới thẻ hàng: hình, tên, biến thể, giá, tồn khả dụng |
| Phải 40% — giỏ và đơn (D-048) | Danh sách dòng: tên, biến thể, lô (mỹ phẩm, chỉ xem), SL ±, đơn giá, giảm dòng, thành tiền; báo "còn bán được n" khi chạm trần. Khách (SĐT, tùy chọn), người tư vấn (danh sách người đang có ca), giảm đơn, tạm tính, tổng giảm (% đơn), **Tổng**; nút Giữ đơn (n/5), nút **Thanh toán** to |
| Hộp PIN Quản lý | Hiện khi tổng giảm > ngưỡng, ngay trên màn; ghi mức giảm đang xin duyệt |
| Hộp thanh toán | Chọn một trong bốn cách: Tiền mặt (khách đưa, tiền thối tự tính, nút mệnh giá nhanh), Chuyển khoản (QR + số tiền + nút "Đã nhận chuyển khoản"), Thẻ (màn chờ khách chạm hoặc quẹt), Ví điện tử; nút Hoàn tất chỉ bật khi khoản thu đã xác nhận. Xong thì hiện "Đã thanh toán" |
| Thanh trên | Mã ca thu ngân, thu ngân, đơn chờ, nút Thoát (về W-02, không đóng ca — N2) |

**W-11 Mở ca thu ngân / W-12 Đóng ca thu ngân** · T, Q · FR-CSH-01 → 08, 10

| Màn | Trường | Kiểm tra |
|---|---|---|
| W-11 | Máy (tự điền), thu ngân (tự điền), tiền đầu ca | ≥ 0; đã vào ca làm; máy chưa có ca chưa đóng |
| W-12 bước 1 · Kiểm tra | Đơn chờ, đơn chuyển khoản chưa thấy tiền, phiếu tổng kết máy quẹt thẻ, hóa đơn đã lưu hết | Bấm Tiếp thì máy ngừng nhận đơn mới |
| W-12 bước 2 · Để lại két | Số tờ từng mệnh giá, tờ nhỏ trước → tổng để lại | 950.000đ – 1.050.000đ (BR-40); ngoài mức cần PIN Quản lý |
| W-12 bước 3 · Đếm tiền nộp | Số tờ từng mệnh giá của phần còn lại → tiền nộp | Số tờ nguyên ≥ 0; chưa hiện số máy ghi |
| W-12 bước 4 · Đối chiếu | Đầu ca + bán tiền mặt − hoàn tiền mặt − để lại két = phải nộp; so với tiền nộp; ô lý do. Thẻ và ví so với phiếu tổng kết. Không có hộp PIN Quản lý (D-056) | Lý do bắt buộc khi ≠ 0 |
| W-12 xong | Biên bản đóng ca, nút In | — |

**W-72 Lưới lịch tuần** · C, Q · FR-SHF-02 → 06

| Thành phần | Nội dung / quy tắc |
|---|---|
| Thanh trên | Chọn tuần, Sao chép tuần trước, trạng thái (Nháp / Đã công bố), nút Công bố |
| Lưới | Hàng = nhân viên (đang làm), kèm loại hình và tổng giờ tuần; cột = 7 ngày; ô có thẻ ca màu theo ca mẫu, hoặc giờ cụ thể như 14:45–18:45; giờ rảnh đã đăng ký có viền đứt; kéo thả thẻ ca vào ô |
| Hộp xếp giờ | Mở khi bấm ô viền đứt: giờ rảnh, khung giờ đang thiếu, ca ngắn có sẵn hoặc Từ / Đến; dưới 4 hoặc trên 8 tiếng → không lưu; ngoài giờ rảnh → cảnh báo |
| Hàng tổng | Mỗi ngày × ca chính: đã xếp / định mức; thiếu → viền đỏ "Thiếu n", chỉ thiếu một phần ca thì ghi thêm từ giờ nào |
| Hộp công bố | Liệt kê ca thiếu; ô lý do bắt buộc nếu có ca thiếu |
| Lỗi | Trùng giờ → không thả được, báo tên ca trùng |

**W-73 Bảng công tháng / W-74 Duyệt chỉnh công** · C, Q · FR-ATT-09 → 14

| Màn | Nội dung / quy tắc |
|---|---|
| W-73 | Chọn kỳ; bảng nhân viên × ngày (giờ công, chấm đỏ = muộn, chấm xám = thiếu giờ ra); cột tổng giờ công, số lần muộn, tổng phút muộn; nút Chốt công (bị khóa và hiện danh sách việc tồn nếu còn); kỳ đã chốt: nhãn "Đã chốt", nút Mở lại (khi bảng lương chưa khóa) |
| W-74 | Danh sách yêu cầu Chờ duyệt; chọn một yêu cầu thấy: ca (giờ), lượt chấm thực tế + ảnh webcam, giờ đề nghị, lý do; nút Duyệt / Từ chối (ô lý do bắt buộc khi từ chối); yêu cầu của chính mình hiện xám, không có nút |

**W-92 Bảng lương tháng** · C · FR-PAY-03 → 08

| Thành phần | Nội dung / quy tắc |
|---|---|
| Đầu màn | Kỳ, trạng thái (Nháp / Đã khóa / Đã trả), tổng chi phí lương, nút Tính lại (Nháp), Duyệt và khóa, Đánh dấu Đã trả |
| Bảng | Mỗi nhân viên một dòng: giờ / ngày công, lương theo công, làm thêm, phụ cấp, hoa hồng, thưởng, tạm ứng, bồi thường, **thực nhận**; bấm dòng mở chi tiết |
| Hộp điều chỉnh | Loại: Thưởng khác / Bồi thường (bắt buộc số biên bản, lý do). Không có loại "phạt" |
| Lỗi | Bồi thường vượt 30% → đỏ, không lưu, ghi trần còn lại |

**M-01 Hôm nay (app)** · NV · FR-SHF-07

| Trạng thái | Nội dung |
|---|---|
| Chưa có ca hôm nay | "Hôm nay bạn không có ca" + ca kế tiếp |
| Có ca, chưa chấm | Giờ ca, "Hãy chấm công ở máy quầy khi tới cửa hàng" (không có nút chấm — D-044) |
| Đã vào ca / đã ra ca | Giờ vào, phút muộn (nếu có), giờ ra, giờ công; việc được giao |

**M-31 Phiếu lương (app)** · NV · FR-PAY-09

| Thành phần | Nội dung / quy tắc |
|---|---|
| Danh sách | Các kỳ, trạng thái phiếu (Mới / Đã xác nhận / Có phản hồi) |
| Chi tiết | Thực nhận (to), các khoản cộng, các khoản trừ, giờ công, doanh số, hoa hồng theo nhóm hàng; "Đã trả" hiện riêng |
| Thao tác | Xác nhận · Phản hồi (chọn khoản, lý do) · xem trả lời của Chủ |

### 5.2 Các màn Mức 1 còn lại (tóm tắt)

| Màn | Dữ liệu chính | Thao tác | FR |
|---|---|---|---|
| W-00 Đăng nhập | SĐT / email, mật khẩu | Đăng nhập; quên mật khẩu (Mức 1: liên hệ Chủ) | FR-SYS-01 → 03 |
| W-01 Dashboard | Số liệu FR-RPT-01 | Bấm từng ô mở màn chi tiết | FR-RPT-01 |
| W-13 Lịch sử hóa đơn | Số HĐ, giờ, thu ngân, tổng, thanh toán | Lọc, xem, in lại | FR-POS-12, 13 |
| W-14 Ca thu ngân, lệch két | Danh sách ca, biên bản; bảng đối chiếu từng nguồn; hồ sơ Chờ kiểm tra / Đang kiểm tra / Đã chốt | Lưu tạm, chốt, mở lại | FR-CSH-07 → 09 |
| W-30 / W-31 / W-32 Hàng hóa | Sản phẩm, biến thể, nhóm, thương hiệu, % hoa hồng | Thêm, sửa, ẩn, sinh biến thể, in tem mã vạch (*nên*) | FR-PRD-01 → 07 |
| W-40 Tồn kho | SKU × lô: thực, giữ, khả dụng, tester, HSD | Lọc nhóm, tìm | FR-INV-01 |
| W-70 Nhân viên | Hồ sơ, vai trò, loại hình, trạng thái | Thêm, sửa, ngừng làm việc, đặt lại mật khẩu / PIN | FR-HR-01 → 04, FR-SYS-07 |
| W-71 Ca mẫu | Tên, loại (ca chính / ca ngắn), giờ, định mức của ca chính, màu | Thêm, sửa | FR-SHF-01 |
| W-90 Chính sách lương | Theo nhân viên, hiệu lực từ ngày | Thêm phiên bản mới (không sửa phiên bản đã dùng) | FR-PAY-01, 02 |
| W-93 Phản hồi phiếu lương | Phản hồi chờ trả lời | Trả lời; tạo điều chỉnh kỳ sau | FR-PAY-09 |
| W-95 Báo cáo bán hàng | FR-RPT-02 | Chọn khoảng ngày | FR-RPT-02, 03 |
| W-98 Cài đặt | Cửa hàng, chi nhánh, máy quầy, ngưỡng | Sửa (nhật ký), đăng ký / thu hồi máy | FR-SYS-10, 12 |
| W-99 Vai trò và quyền | Ma trận DOC-16 | Gán vai trò | FR-SYS-07 |
| M-10 / M-11 Lịch | Lịch tuần của tôi; đăng ký giờ rảnh (ca có sẵn hoặc giờ riêng) | Đăng ký trước hết thứ Bảy | FR-SHF-07 |
| M-12 Lịch sử chấm công | Ca, giờ vào / ra, muộn | Gửi chỉnh công | FR-ATT-09 |
| M-40 Duyệt nhanh | Yêu cầu chờ duyệt | Duyệt / từ chối | FR-ATT-10 |
| M-60 Tôi | Hồ sơ | Đổi mật khẩu, đổi PIN, đăng xuất | FR-SYS-05 |
| M-70 Thông báo | Danh sách thông báo | Bấm mở màn liên quan | FR-SYS-14 |

## 6. Giao tiếp bên ngoài

| Đối tượng | Cách nối | Ghi chú |
|---|---|---|
| Máy quét mã vạch | USB, dạng bàn phím (HID) | Không cần driver; ô tìm kiếm giữ con trỏ |
| Webcam | API camera của trình duyệt (`getUserMedia`) | Cần HTTPS và cấp quyền camera một lần khi cài máy |
| Máy in K80 | In từ trình duyệt, CSS khổ 80 mm; Edge chạy kiosk in thẳng | NFR-16; phương án dự phòng: phần mềm in ESC/POS cục bộ (Mức 2) |
| Thông báo đẩy | Expo Push Service → APNs / FCM | Lưu push token mỗi thiết bị |
| SMS OTP | Nhà cung cấp SMS (chọn khi làm Mức 2) | PO-24 |
| Lưu ảnh | Lưu trữ tương thích S3 (MinIO khi chạy demo) | NFR-08 |
| Ngân hàng, Facebook / Zalo, vận chuyển, NCC | Không tích hợp | Hình 43 |

## 7. Câu hỏi cho PO

| Mã | Câu hỏi | Đề xuất | Ảnh hưởng |
|---|---|---|---|
| **PO-22** | "Tiền lương thực trả" để tính trần bồi thường 30% (BR-22) là con số nào? | Tổng thu nhập của kỳ (lương theo công + làm thêm + phụ cấp + hoa hồng + thưởng), **trước** khi trừ tạm ứng và bồi thường; bản đầu không có BHXH / thuế TNCN (A-03). Khớp ví dụ T08-4. Cần PO đối chiếu Điều 102 BLLĐ 2019 | FR-PAY-06, US-PAY-03 AC2 |
| **PO-23** | Mất mạng ở quầy thì có bán được không? | **Không bán offline ở bản đầu**: báo rõ, giữ giỏ, gửi lại an toàn khi có mạng. Bán offline cần đồng bộ tồn và xử lý xung đột — quá sức Mức 1. Cửa hàng chuẩn bị 4G dự phòng (giả định) | NFR-06, R-mới |
| **PO-24** | Quên mật khẩu ở Mức 1 xử lý thế nào? | Chủ / Quản lý đặt lại mật khẩu trên W-70; OTP SMS để Mức 2 vì cần nhà cung cấp SMS trả phí. Sửa US-SYS-01 AC3 thành Mức 2 | FR-SYS-03, US-SYS-01 |

Các câu PO-14 → PO-21, DQ-4, DQ-5 đã nêu ở DOC-16, DOC-26, DOC-27 vẫn chờ PO.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 18/12/2026 | Bản đầu: 103 FR (84 Mức 1), 16 NFR đo được, đặc tả 11 màn lõi + 21 màn tóm tắt, giao tiếp bên ngoài, hình 43, PO-22 → PO-24 | BA (Claude) |
| v1.1 | 22/12/2026 | D-056: FR-CSH-05 → 09 (đóng ca lệch không cần PIN Quản lý, đối chiếu nhiều nguồn rồi chốt), FR-SYS-12, W-12, W-14; D-055: FR-TSK-01 → 06 (giao việc cho từng người). 106 FR | BA (Claude) |
| v1.2 | 23/12/2026 | D-061: FR-POS-09, 12 (một cách trả mỗi đơn, thẻ mô phỏng, hóa đơn có mã vạch). D-062: FR-CSH-02, 03, 04, 08, thêm FR-CSH-10, W-12 bốn bước. D-063: dẫn sang đặc tả đổi trả. 107 FR | BA (Claude) |
