# DOC-05 — User Personas

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-05 |
| Phiên bản | v2.0 |
| Ngày cập nhật | 24/12/2026 |
| Trạng thái | PO duyệt 24/12/2026 (D-075). Persona vẫn là giả lập |
| Nguồn | GPT soạn nháp → PO chuẩn hóa, đối chiếu DOC-12 v1.2 · PO duyệt |
| Liên quan | DOC-01 Vision & Scope (mục 3), DOC-04 Stakeholder (SH-01 → SH-04), DOC-06 Interview Plan, DOC-12 Business Rules v1.9, [validation-questions.md](validation-questions.md) |

> ⚠️ **Toàn bộ persona là giả lập.** Tên, tuổi, câu nói, hành vi, mức thành thạo công nghệ và pain point là **giả thuyết nghiên cứu**, không phải lời trích dẫn từ người được phỏng vấn. Mỗi persona có trường *Validation Status*; chỉ đổi sang "Đã xác thực" khi có biên bản DOC-07.

---

## 1. Kiến thức nền

| Khái niệm | Ý nghĩa ngắn | Dùng trong tài liệu này |
|---|---|---|
| Target User | Người sẽ trực tiếp dùng sản phẩm | 3 vai trò đăng nhập (D-068) |
| User Segmentation | Chia người dùng thành nhóm có nhu cầu/hành vi khác nhau | Mục 2 |
| User Persona | Chân dung đại diện một nhóm, dùng để ra quyết định thiết kế | Mục 3 |
| Pain Point | Khó khăn cụ thể trong cách làm hiện tại | Mã **PPH-xx** (Pain Point *Hypothesis*) — phân biệt với PP-xx trong biên bản phỏng vấn DOC-07 |
| User Needs / Goals | Điều họ cần / muốn đạt | Mỗi persona |
| User Behavior | Họ đang làm thế nào, dùng công cụ gì | Mỗi persona |
| JTBD (Jobs to be Done) | "Khi [tình huống], tôi muốn [động cơ], để [kết quả]" | Mỗi persona |
| Empathy Map | Nói gì · Nghĩ gì · Làm gì · Cảm thấy gì | Mỗi persona |

## 2. Phân nhóm người dùng

| Nhóm | Số người (giả lập) | Vai trò hệ thống | Stakeholder | Nền tảng chính (theo DOC-01) |
|---|---|---|---|---|
| Chủ cửa hàng | 1 | Owner | SH-01 | Web + app (dashboard rút gọn RPT-04, Must theo D-020) |
| Quản lý | 1 | Manager | SH-02 | Web |
| Nhân viên cửa hàng | 8 | Staff | SH-03 | Web POS, app nhân viên |
| Nhân viên kho tổng | 2 | Staff | SH-04 | Web, app nhân viên |

Khách hàng, nhà cung cấp, đơn vị vận chuyển (SH-05 → SH-07) không dùng app nội bộ nên không có persona ở đây. Khách mua trên website có thể tạo tài khoản riêng (D-073). Số người ở bảng trên là giả lập ban đầu, sẽ nhập theo thật khi cài đặt từng nơi.

---

## 3. Chi tiết 4 Persona

![4 persona Bloomie (hình tự vẽ, không phải ảnh người thật)](images/fig-01-personas.svg)

### PS-01 — Owner · Chị Lan, chủ cửa hàng Bloomie

> *"Tôi muốn biết cửa hàng hôm nay hoạt động thế nào mà không phải gọi điện hỏi từng người."* (câu nói giả định)

| Trường | Nội dung |
|---|---|
| Persona ID | PS-01 · Stakeholder SH-01 |
| Demographics | 34 tuổi, chủ 3 cửa hàng thời trang, mỹ phẩm và 1 kho tổng ở Hà Nội (D-065) |
| Background | Điều hành cửa hàng, không đứng quầy thường xuyên; chịu trách nhiệm tài chính, nhân sự, chiến lược |
| Responsibilities | Đặt giá, chính sách bán hàng; chính sách lương + hoa hồng; duyệt và khóa bảng lương; theo dõi lãi/lỗ |
| Goals | Nắm tình hình cửa hàng khi không có mặt; chi lương đúng và nhanh; giảm thất thoát hàng và tiền |
| Motivations | Tăng lợi nhuận, bán thêm qua website, giữ chân nhân viên giỏi |
| Pain Points | PPH-01 → PPH-06 (mục 3.5) |
| User Needs | Dashboard tập trung, số liệu truy xuống được giao dịch nguồn, cảnh báo bất thường (lệch két, lô cận hạn) |
| Behavior | Xem số cuối ngày qua tin nhắn quản lý; cuối tháng tự kiểm Excel lương |
| Technology Proficiency | Trung bình — quen Excel, Zalo, app ngân hàng |
| Devices | Laptop, điện thoại |
| Usage Context | Buổi tối ở nhà hoặc lúc di chuyển; cuối tháng ngồi duyệt lương trên laptop |
| Key Features | RPT-01, RPT-02, RPT-03, RPT-04 (app), PAY-01, PAY-03, CSH-01 (xem lệch két), INV-03, SYS-02 |
| Decision Authority | Phê duyệt chính sách, bảng lương, cấu hình quan trọng; xác nhận bồi thường lệch két theo biên bản (BR-20, BR-22) |
| Adoption Barrier | Không tin số liệu nếu không truy được nguồn; ngại thay đổi khi Excel "vẫn chạy được" |
| Evidence | DOC-01 mục 2–3 (giả định); chưa có phỏng vấn |
| Validation Status | **Giả định** — kiểm chứng PA-01, PA-09 |

**JTBD:** *Khi không có mặt ở cửa hàng, chị Lan muốn xem doanh thu, tồn kho và nhân sự trên một nơi, để ra quyết định mà không cần nhân viên tổng hợp thủ công.*

**Empathy Map:** *Nói* "Hôm nay bán được bao nhiêu em?" · *Nghĩ* "Số này có đúng không?" · *Làm* gọi điện/nhắn Zalo hỏi quản lý, mở Excel cuối tháng · *Cảm thấy* lo lắng khi lệch két, mệt khi tranh cãi lương.

**Hàm ý thiết kế:** dashboard dễ đọc, lọc theo thời gian, bấm vào số là thấy danh sách giao dịch; dữ liệu lương và lợi nhuận chỉ Owner xem (NFR-03).

### PS-02 — Manager · Anh Huy, quản lý cửa hàng

> *"Tôi cần biết ca nào thiếu người, đơn nào chưa xử lý và ai chưa làm xong việc."* (câu nói giả định)

| Trường | Nội dung |
|---|---|
| Persona ID | PS-02 · Stakeholder SH-02 |
| Demographics | 28 tuổi, quản lý vận hành |
| Background | Điều phối nhân viên, xử lý tình huống phát sinh, giám sát kho, báo cáo cho chủ; vẫn đứng quầy khi đông khách |
| Responsibilities | Xếp ca, duyệt đơn từ/chỉnh công, giao việc, tạo đơn đặt hàng NCC (D-031), kiểm kho, chốt công, kiểm tra và chốt mọi ca lệch két (BR-15, BR-20, D-056) |
| Goals | Cửa hàng không gián đoạn; đủ người mỗi ca; chốt công nhanh cuối tháng |
| Motivations | Giảm thao tác thủ công, giảm sai sót, được chủ tin tưởng |
| Pain Points | PPH-07 → PPH-12 |
| User Needs | Lưới xếp ca theo tuần + cảnh báo thiếu người; hàng đợi "việc chờ duyệt"; bảng công tổng hợp |
| Behavior | Kiểm tra đầu ca, giữa ca, cuối ca; cân đối lịch tuần sau khi nhân viên gửi giờ rảnh, công bố Chủ nhật (QT-04, D-053) |
| Technology Proficiency | Khá — Excel, Zalo, đã từng dùng app quản lý |
| Devices | Laptop (chính), điện thoại |
| Usage Context | Tại quầy/kho trong giờ làm; thường bị gián đoạn, cần xử lý nhanh |
| Key Features | SHF-01, SHF-02, ATT-03, ATT-05, TSK-01, TSK-02, INV-01, CSH-01, POS-02 (PIN duyệt giảm giá) |
| Decision Authority | Vận hành trong phạm vi được cấp; **chưa rõ** có được sửa chính sách lương không (DOC-04 mục 6, câu O-14) |
| Adoption Barrier | Hệ thống nhiều bước, khó xử lý tình huống gấp; phải mở nhiều màn hình cho một việc |
| Evidence | DOC-01 mục 3, 5 (giả định) |
| Validation Status | **Giả định** — kiểm chứng PA-02 |

**JTBD:** *Khi chuẩn bị lịch tuần tới, anh Huy muốn thấy ca rảnh của từng người và định mức mỗi ca, để công bố lịch đủ người mà không phải nhắn qua lại.*

**Empathy Map:** *Nói* "Ai đổi ca thì báo anh trước nhé" · *Nghĩ* "Ca chiều thứ Bảy lại thiếu người" · *Làm* xếp lịch trên Excel/Zalo, gọi người đi làm thay · *Cảm thấy* áp lực vì bị kẹt giữa chủ và nhân viên.

**Hàm ý thiết kế:** lưới nhân viên × ngày có cảnh báo; một danh sách "chờ tôi xử lý" (chỉnh công, đổi ca, lệch két, giảm giá vượt ngưỡng); không bắt mở nhiều phân hệ cho việc đơn giản.

### PS-03 — Staff · Bạn Vy, nhân viên cửa hàng bán thời gian

> *"Tôi muốn biết tuần này làm ca nào, bán được bao nhiêu và cuối tháng nhận bao nhiêu."* (câu nói giả định)

| Trường | Nội dung |
|---|---|
| Persona ID | PS-03 · Stakeholder SH-03 |
| Demographics | 21 tuổi, sinh viên làm bán thời gian, lương theo giờ (A-02) |
| Background | Việc trong ca đổi theo ngày: tư vấn, đứng quầy, xếp đồ, nhận hàng, làm việc được giao |
| Responsibilities | Chấm công; mở/đóng ca thu ngân; bán tại quầy; nhận hàng; làm việc theo ca |
| Goals | Bán nhanh, không nhầm; lịch làm phù hợp lịch học; nhận đủ lương + hoa hồng |
| Motivations | Thu nhập minh bạch, lịch linh hoạt |
| Pain Points | PPH-13 → PPH-18 |
| User Needs | Lịch ca + thông báo; nút vào/ra ca dễ; POS tìm/quét nhanh; xem doanh số và hoa hồng tạm tính; xác nhận công của mình trước khi tính lương |
| Behavior | Dùng điện thoại liên tục; xem lịch qua nhóm Zalo; tự ghi doanh số vào ghi chú điện thoại |
| Technology Proficiency | Khá — quen app di động, mạng xã hội |
| Devices | Máy POS tại quầy, smartphone cá nhân |
| Usage Context | Trong ca, đứng quầy, khách đang chờ; đầu và cuối ca chấm công |
| Key Features | POS-01 → POS-04, INV-01, CSH-01, ATT-01, ATT-03, ATT-05, SHF-03, TSK-01, PAY-04 |
| Decision Authority | Giới hạn trong quyền Staff; chỉ xem lương của mình (NFR-03) |
| Adoption Barrier | POS chậm, app phức tạp, chấm công phiền (xếp hàng ở máy quầy, quên PIN); lo bị "trừ tiền" vô lý — cần giải thích rõ: **không phạt tiền đi muộn, không tự trừ lương khi lệch két** (BR-18, BR-20) |
| Evidence | DOC-01 mục 3 (giả định) |
| Validation Status | **Giả định** — kiểm chứng PA-03, PA-04, PA-05, PA-10 |

**JTBD:** *Khi khách đang chờ thanh toán, Vy muốn tìm đúng sản phẩm, biến thể và số còn bán được thật nhanh, để khách không phải đợi.*

**Empathy Map:** *Nói* "Chị ơi mẫu này còn size M không ạ?" · *Nghĩ* "Tháng này hoa hồng được tính đúng không?" · *Làm* chạy vào kho kiểm hàng, ghi chú doanh số riêng · *Cảm thấy* bối rối khi lương khác mình tính.

**Hàm ý thiết kế:** POS ưu tiên tốc độ (mục tiêu < 60 giây/đơn), phím tắt, báo lỗi rõ; app tối giản, nút vào/ra ca to; chỉ hiện dữ liệu cá nhân.

### PS-04 — Staff · Anh Tân, nhân viên kho tổng

> *"Tôi cần biết hàng nào còn, hàng nào đã giữ cho khách và lô nào phải xuất trước."* (câu nói giả định)

| Trường | Nội dung |
|---|---|
| Persona ID | PS-04 · Stakeholder SH-04 |
| Demographics | 30 tuổi, nhân viên kho tổng toàn thời gian |
| Background | Nhận hàng, kiểm số lượng/lô/HSD, đóng gói đơn website, kiểm kê, quản lý tester (BR-21) |
| Responsibilities | Nhập kho theo lô; đóng gói + nhập mã vận đơn; kiểm kê; báo hàng cận hạn |
| Goals | Đúng số lượng, đúng biến thể, đúng lô; không xuất hàng hết hạn |
| Motivations | Giảm chênh lệch kho, giảm hàng hết hạn, không bị đổ lỗi khi thiếu hàng |
| Pain Points | PPH-19 → PPH-24, PPH-30 |
| User Needs | Nhận hàng theo đơn đặt: thấy sẵn hàng dự kiến, ghi SL thực nhận, hỏng, lý do (D-031); phiếu nhận có lô/HSD; gợi ý lô theo FEFO; phân biệt tồn thực / tồn giữ / tồn khả dụng; danh sách đơn chờ đóng gói; lịch sử biến động hàng |
| Behavior | Kiểm hàng khi nhập và trước khi giao; ghi sổ kho tay |
| Technology Proficiency | Trung bình — bảng tính, máy quét mã |
| Devices | Máy tính ở kho, điện thoại |
| Usage Context | Đứng tại kho, tay bận cầm hàng → cần thao tác bằng máy quét |
| Key Features | INV-01, INV-02, INV-03, PRD-02, PRD-03, ORD-02, ATT-01, TSK-01 |
| Decision Authority | Nhận hàng, xử lý đơn website ở kho tổng |
| Adoption Barrier | Nhập liệu nhiều, khó tìm thông tin, dữ liệu không đồng bộ với quầy |
| Evidence | DOC-01 mục 3, 5 (giả định) |
| Validation Status | **Giả định** — kiểm chứng PA-06, PA-07 |

**JTBD:** *Khi chuẩn bị đơn mỹ phẩm, anh Tân muốn biết chính xác lô hợp lệ cần lấy, để giao đúng và không xuất hàng hết hạn.*

**Empathy Map:** *Nói* "Lô này còn mấy tháng hạn?" · *Nghĩ* "Sao trên sổ còn 5 mà kệ chỉ có 3?" · *Làm* lục kệ đối chiếu, ghi sổ · *Cảm thấy* bị nghi ngờ khi lệch kho.

**Hàm ý thiết kế:** màn hình kho quét mã là chính, gợi ý lô FEFO, hiển thị 3 loại tồn tách bạch (Glossary K-02 → K-04).

---

### 3.5 Danh sách Pain Point giả thuyết (PPH)

| ID | Persona | Pain Point giả thuyết | Nhu cầu | Gap (DOC-03) | Chức năng |
|---|---|---|---|---|---|
| PPH-01 | PS-01 | Phải tổng hợp doanh thu từ nhiều nguồn (sổ, Excel, Zalo) | Dashboard tập trung | GAP-12 | RPT-01 |
| PPH-02 | PS-01 | Không biết tồn kho chính xác | Báo cáo tồn cập nhật | GAP-02 | INV-02 |
| PPH-03 | PS-01 | Mất 1–2 ngày kiểm tra bảng lương | Lương tính từ dữ liệu đã chốt | GAP-10 | PAY-03 |
| PPH-04 | PS-01 | Không biết lệch két ở ca nào, ai phụ trách | Truy vết ca thu ngân | GAP-11 | CSH-01 |
| PPH-05 | PS-01 | Không phát hiện mỹ phẩm cận hạn kịp thời | Cảnh báo HSD | GAP-03 | INV-03 |
| PPH-06 | PS-01 | Khó đánh giá hiệu quả nhân viên | Doanh số theo nhân viên | GAP-08 | RPT-02 |
| PPH-07 | PS-02 | Xếp ca qua nhóm Zalo dễ nhầm | Lịch ca tập trung | GAP-04 | SHF-02 |
| PPH-08 | PS-02 | Không thấy trước ca thiếu người | Cảnh báo định mức | GAP-04 | SHF-01, SHF-02 |
| PPH-09 | PS-02 | Nhân viên quên chấm công, sửa công không có dấu vết | Yêu cầu chỉnh công có duyệt | GAP-06 | ATT-03 |
| PPH-10 | PS-02 | Khó theo dõi việc đã giao | Giao việc cho từng người + trạng thái | GAP-07 | TSK-01, TSK-02 |
| PPH-11 | PS-02 | Mất thời gian chốt công | Bảng công tổng hợp | GAP-05 | ATT-05 |
| PPH-12 | PS-02 | Khó phát hiện giao dịch bất thường | Danh sách cần xử lý (giảm giá vượt ngưỡng, lệch két) | GAP-11 | POS-02, CSH-01 |
| PPH-13 | PS-03 | Không biết lịch ca mới nhất | Lịch + thông báo | GAP-04 | SHF-03, SYS-04 |
| PPH-14 | PS-03 | Quên giờ vào/ra ca | Chấm công trên app | GAP-05 | ATT-01 |
| PPH-15 | PS-03 | Tìm sản phẩm/biến thể mất thời gian | Tìm nhanh, quét mã vạch | — (hiệu năng) | POS-01, NFR-01 |
| PPH-16 | PS-03 | Không biết còn hàng bán được không | Tồn khả dụng ngay khi bán | GAP-02 | POS-01, INV-02 |
| PPH-17 | PS-03 | Không biết hoa hồng được ghi nhận thế nào | Doanh số + hoa hồng tạm tính | GAP-09 | POS-04, PAY-04 |
| PPH-18 | PS-03 | Khó phản hồi sai sót lương | Hỏi lại ngay trên phiếu lương; xác nhận công trước | GAP-10 | PAY-04 |
| PPH-19 | PS-04 | Nhầm size/màu khi nhập | Biến thể có SKU riêng | GAP-13 | PRD-02 |
| PPH-20 | PS-04 | Không biết lô nào sắp hết hạn | Cảnh báo theo lô | GAP-03 | INV-03 |
| PPH-21 | PS-04 | Xuất nhầm lô hạn xa hơn | Gợi ý FEFO | GAP-03 | POS-01 (BR-03) |
| PPH-22 | PS-04 | Nhầm tồn thực với tồn có thể bán | Tách 3 loại tồn | GAP-02 | INV-02 (BR-06) |
| PPH-23 | PS-04 | Bỏ sót đơn online cần đóng gói | Danh sách đơn chờ xử lý | GAP-01 | ORD-02 |
| PPH-24 | PS-04 | Khó tìm nguyên nhân lệch kho | Lịch sử biến động hàng | GAP-02 | INV-02, SYS-05 (*Should*) |
| PPH-25 | PS-01, PS-02 | Sổ bán / đơn không ghi người tư vấn, người chốt đơn | Mỗi đơn có người tư vấn / chốt đơn | GAP-08 | POS-04, ORD-01 |
| PPH-26 | PS-02 | Hoa hồng cộng tay từ nhiều sổ, dễ sai | Hoa hồng tính từ đơn đã gắn người | GAP-09 | PAY-03 (BR-11, BR-16) |
| PPH-27 | PS-01, PS-02 | Nhiều phiên bản file lương, khó biết bản cuối | Một bảng lương duy nhất, duyệt rồi khóa | GAP-10 | PAY-03 (BR-14) |
| PPH-28 | PS-03, PS-04 | Nhầm size/màu khi bán hoặc đóng gói | Chọn đúng biến thể có SKU riêng | GAP-13 | PRD-02, POS-01 (BR-01) |
| PPH-29 | PS-03 | Tin nhắn đặt hàng bị trôi, sót trên Facebook/Zalo | Khách tự đặt trên website, đơn vào thẳng danh sách có trạng thái | GAP-01 | WEB-06, ORD-02 |
| PPH-30 | PS-04, PS-02 | Hàng NCC giao thiếu/hỏng không có chứng từ, khó đòi bù | Phiếu nhận ghi riêng SL thực nhận, hỏng, lý do | GAP-14 | INV-01 (BR-23, BR-25) |
| PPH-31 | PS-02 | Không biết hàng đã đặt còn bao nhiêu chưa về | Đơn đặt có trạng thái; giao thiếu thì ghi số nhận được | GAP-14 | PUR-02 (BR-23) |

> PPH-25 → PPH-29 thêm 16/12/2026 từ mô hình hóa As-is ([DOC-07](interview-notes/pain-point-analysis.md), D-026). Vẫn là **giả thuyết**, chờ phỏng vấn. PPH-30, PPH-31 thêm 16/12/2026 theo D-031 ([review-qt03-receiving.md](review-qt03-receiving.md)), kiểm chứng qua V-16 → V-19.

## 4. Ma trận Persona × Phân hệ (mức độ sử dụng)

![Ma trận persona × phân hệ](images/fig-02-persona-module.svg)

| Phân hệ | Chủ | Quản lý | Nhân viên cửa hàng | Nhân viên kho tổng |
|---|---|---|---|---|
| Dashboard | Chính | Chính | — | — |
| Hàng hóa | Giám sát | Quản lý | Tra cứu | Tra cứu |
| Kho | Giám sát | Quản lý | Nhận hàng, tra cứu | Chính |
| POS | Giám sát | Hỗ trợ + duyệt PIN | Chính | — |
| Đơn website | Giám sát | Quản lý (kho tổng) | — | Chính |
| Khách hàng | Giám sát | Quản lý | Sử dụng | — |
| Nhân viên | Quản lý | Sử dụng | Cá nhân | Cá nhân |
| Xếp ca | Giám sát | Chính | Cá nhân (đăng ký ca) | Cá nhân |
| Chấm công | Giám sát | Duyệt | Cá nhân | Cá nhân |
| Ca thu ngân | Giám sát | Chốt ca lệch | Thực hiện | — |
| Công việc | Giám sát | Giao việc | Thực hiện | Thực hiện |
| Tiền lương | Duyệt + khóa | Chốt công | Cá nhân | Cá nhân |
| Báo cáo | Chính | Chính | Giới hạn (của mình) | Giới hạn |

Đây là **mức độ sử dụng**; quyền chi tiết ở [permission-matrix.md](../03-analysis/permission-matrix.md).

**Lưu ý nghiệp vụ:** *Ca làm* (Shift) và *Ca thu ngân* (Cashier Shift) là hai thực thể khác nhau (Glossary C-01, T-01). Nhân viên kho tổng có ca làm nhưng không mở ca thu ngân, vì kho tổng không có quầy.

## 5. Giả định persona cần xác thực

| ID | Giả định | Persona | Kiểm chứng bằng | Câu hỏi DOC-06 |
|---|---|---|---|---|
| PA-01 | Chủ shop thường xem báo cáo từ xa | PS-01 | Phỏng vấn chủ shop | O-19 |
| PA-02 | Quản lý đang xếp ca qua Zalo | PS-02 | Phỏng vấn, quan sát | O-09 |
| PA-03 | Nhân viên đều có smartphone | PS-03, PS-04 | Phỏng vấn nhân viên | S-09 |
| PA-04 | Nhân viên chấp nhận chấm công tại máy quầy bằng PIN + ảnh webcam (D-044; trước đây: app GPS/wifi + selfie) | PS-03 | Phỏng vấn | S-03, S-09 |
| PA-05 | Nhân viên muốn theo dõi hoa hồng | PS-03 | Phỏng vấn | S-07 |
| PA-06 | Kho đang gặp khó với hạn sử dụng | PS-04 | Quan sát nhập/xuất | O-06, O-08 |
| PA-07 | Cửa hàng có máy quét mã vạch | PS-03, PS-04 | Kiểm tra thực tế | **Chưa có câu hỏi** → thêm vào [validation-questions.md](validation-questions.md) |
| PA-08 | Cửa hàng có mạng ổn định | Tất cả | Khảo sát môi trường | **Chưa có câu hỏi** → thêm |
| PA-09 | Chủ shop sẵn sàng chuyển từ Excel/phần mềm hiện tại | PS-01 | Phỏng vấn | O-17 |
| PA-10 | Nhân viên hoàn thành thao tác POS < 60 giây | PS-03 | Usability test prototype (Tuần 4) | S-05 |

## 6. Kết quả

4 persona · 31 pain point giả thuyết (PPH-01 → PPH-31) · 4 JTBD · 4 empathy map · 10 giả định cần xác thực · ma trận persona × phân hệ.

## 7. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 15/12/2026 | Bản đầu từ nháp GPT; PO chuẩn hóa mã PPH, đối chiếu DOC-12 v1.1 và DOC-06 |
| v1.1 | 16/12/2026 | Thêm PPH-25 → PPH-29 từ phân tích As-is Day 03 (D-026 PO duyệt); PPH-19 đổi GAP-03 → GAP-13 |
| v1.2 | 16/12/2026 | D-031: thêm PPH-30, PPH-31; PS-02, PS-04 thêm việc đặt hàng / nhận hàng theo đơn |
| v2.0 | 24/12/2026 | D-065, D-068: 3 vai trò, 3 cửa hàng và kho tổng ở Hà Nội; bỏ nhập đơn Facebook, Zalo |
