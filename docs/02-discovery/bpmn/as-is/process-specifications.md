# DOC-08 — Process Specifications AS-IS (Đặc tả quy trình hiện trạng)

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-08 BPMN As-is — xem [README.md](README.md) |
| Phiên bản | v1.1 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | **Hypothetical AS-IS — chờ kiểm chứng.** Chưa có phỏng vấn (DOC-07 mục 1) |
| Dùng để | (1) Nguồn nghiệp vụ duy nhất để Claude sinh 6 sơ đồ `.bpmn` (D-036, thay D-030); (2) Tiêu chí kiểm tra sơ đồ |

> Mọi bước, công cụ, vai trò dưới đây là **giả định** dựa trên bối cảnh cửa hàng Bloomie (PROJECT_CONTEXT mục 3–4). Sơ đồ chỉ mô tả **cách làm khi chưa có Bloomie** — không có tự động hóa, không có business rule To-be (giữ hàng, FEFO, PIN duyệt, khóa bảng lương).

**Cách đọc bảng bước:** cột *Lane* là vai trò **chịu trách nhiệm chính**. Mỗi bước chỉ thuộc một lane. Cột *Dữ liệu* là Data Object gắn với bước. Cột *PPH* là pain point giả thuyết (DOC-07 mục 5), sẽ thành Text Annotation màu đỏ trong sơ đồ.

## Danh sách sơ đồ

| Quy trình | Sơ đồ | Tên | Hình tham chiếu |
|---|---|---|---|
| ASIS-01 | ASIS-01A | Bán hàng tại quầy | [fig-19](../../images/fig-19-asis-01a-in-store.svg) |
| ASIS-01 | ASIS-01B | Đơn Facebook/Zalo | [fig-20](../../images/fig-20-asis-01b-online-order.svg) |
| ASIS-02 | ASIS-02A | Xếp ca tuần + đổi ca | [fig-21](../../images/fig-21-asis-02a-shift-scheduling.svg) |
| ASIS-02 | ASIS-02B | Chấm công một ca | [fig-22](../../images/fig-22-asis-02bc-attendance.svg) (phần trên) |
| ASIS-02 | ASIS-02C | Chốt bảng công tháng | [fig-22](../../images/fig-22-asis-02bc-attendance.svg) (phần dưới) |
| ASIS-03 | ASIS-03 | Tính lương tháng bằng Excel | [fig-23](../../images/fig-23-asis-03-payroll.svg) |

Lý do tách thành 6 sơ đồ: xem D-027 và README mục 3.

---

## ASIS-01 — Bán hàng tại quầy và đơn Facebook/Zalo

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| Liên quan To-be | QT-01 Bán tại quầy, QT-02 Đơn online (QT-06 Ca thu ngân chỉ ghi nhận pain point) |
| Trigger | Khách có nhu cầu mua (tại quầy) / khách nhắn tin (online) |
| Input | Sản phẩm, size/màu, số lượng, giá, thông tin khách, địa chỉ giao |
| Output | Hàng đã giao, dòng ghi trong sổ bán / Excel đơn, tồn Excel đã trừ |
| Công cụ hiện tại | Facebook, Zalo, Excel tồn kho, sổ bán hàng, máy tính bỏ túi, app ngân hàng |
| Pain points | PPH-04, PPH-16, PPH-22, PPH-23, PPH-25, PPH-28, PPH-29 |
| Kiểm chứng bằng | O-04, O-05, O-07, O-15, V-05 → V-09 |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Khách hàng | Pool thu gọn (black-box) | Hỏi mua, nhận báo giá, thanh toán, nhận hàng |
| Cửa hàng Bloomie › Bán hàng / Thu ngân | Lane | Tư vấn, báo giá, thu tiền, ghi sổ, trừ tồn (tại quầy); nhận tin nhắn, ghi đơn, xử lý tiền (online) |
| Cửa hàng Bloomie › Nhân viên kho | Lane | Tìm hàng trong kho, đóng gói, bàn giao cho vận chuyển, nhận hàng hoàn |
| Cửa hàng Bloomie › Quản lý | Lane | Quyết định giảm giá vượt mức nhân viên tự quyết |
| Đơn vị vận chuyển | Pool thu gọn (black-box) | Nhận kiện hàng, giao, báo kết quả (chỉ ở ASIS-01B) |

Dùng **pool thu gọn** cho Khách hàng và Đơn vị vận chuyển: tương tác chỉ thể hiện bằng Message Flow, không vẽ quy trình bên trong của họ — tránh việc AI sinh thêm bước không có căn cứ.

### ASIS-01A — Bán hàng tại quầy

![ASIS-01A](../../images/fig-19-asis-01a-in-store.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Bán hàng | Start Event | Khách có nhu cầu mua | | |
| S01 | Bán hàng | Task | Tiếp nhận nhu cầu của khách *(Message Flow từ Khách hàng)* | | |
| S02 | Bán hàng | Task | Xác định mẫu, size, màu, số lượng | | PPH-28 |
| G01 | Bán hàng | Gateway | Có sẵn ở quầy? | | PPH-16 |
| W01 | Kho | Task | Tìm hàng trong kho *(G01 = Không)* | | |
| G02 | Kho | Gateway | Kho còn hàng? | | |
| W02 | Kho | Task | Mang hàng ra quầy *(G02 = Có)* | | |
| S03 | Bán hàng | Task | Báo hết hàng, gợi ý mẫu khác *(G02 = Không)* | | |
| G03 | Bán hàng | Gateway | Khách chọn mẫu khác? Có → S02 · Không → End "Không phát sinh bán hàng" | | |
| S04 | Bán hàng | Task | Báo giá, thỏa thuận giảm giá *(Message Flow tới Khách hàng)* | | |
| G04 | Bán hàng | Gateway | Giảm vượt mức nhân viên tự quyết? Không → S06 | | |
| M01 | Quản lý | Task | Xem xét, quyết định mức giảm giá *(trực tiếp hoặc gọi điện/Zalo)* | | |
| S05 | Bán hàng | Task | Báo khách mức giá được duyệt | | |
| G05 | Bán hàng | Gateway | Khách đồng ý mức giá? Có → S06 · Không → End "Khách không mua" | | |
| S06 | Bán hàng | Task | Tính tổng tiền (máy tính / sổ) | | |
| S07 | Bán hàng | Task | Nhận tiền mặt / xem chuyển khoản trên app ngân hàng | Chứng từ chuyển khoản | PPH-04 |
| G06 | Bán hàng | Gateway | Thanh toán thành công? Có → S08 | | |
| S11 | Bán hàng | Task | Đề nghị thanh toán lại / cách khác *(G06 = Không)* | | |
| G07 | Bán hàng | Gateway | Khách tiếp tục thanh toán? Có → S07 · Không → End "Hủy giao dịch" | | |
| S08 | Bán hàng | Task | Giao hàng cho khách | | |
| S09 | Bán hàng | Task | Ghi đơn vào sổ bán / Excel (có thể thiếu tên người tư vấn) | Sổ bán hàng | PPH-25 |
| S10 | Bán hàng | Task | Trừ tồn thủ công khi rảnh / cuối ngày | Excel tồn kho | PPH-22 |
| EE | Bán hàng | End Event | Hoàn thành bán tại quầy | | |

**Giả định cần kiểm chứng:** có "mức giảm giá nhân viên tự quyết" (O-07) — sơ đồ **không** ghi con số 10% vì đó là BR-08 của To-be; ai trừ tồn và lúc nào (V-05); thu ngân kiểm tra chuyển khoản bằng gì (V-07).

### ASIS-01B — Đơn Facebook/Zalo

![ASIS-01B](../../images/fig-20-asis-01b-online-order.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Bán hàng | Message Start | Khách nhắn hỏi hàng | Tin nhắn Facebook/Zalo | |
| O01 | Bán hàng | Task | Đọc, trả lời tin nhắn | Tin nhắn Facebook/Zalo | PPH-29 |
| O02 | Bán hàng | Task | Hỏi mẫu, size, màu, số lượng, địa chỉ | | |
| O03 | Bán hàng | Task | Kiểm tra tồn (xem Excel hoặc nhắn hỏi kho) | Excel tồn kho | PPH-16 |
| G01 | Bán hàng | Gateway | Còn hàng? Không → X01 | | |
| X01 | Bán hàng | Task | Báo khách hết hàng → End "Không phát sinh đơn" | | |
| O04 | Bán hàng | Task | Báo giá, phí ship, cách thanh toán (chuyển khoản trước / COD) | | |
| G02 | Bán hàng | Gateway | Khách chốt đặt hàng? Không → End "Khách không đặt" | | |
| O05 | Bán hàng | Task | Ghi đơn vào sổ / Excel đơn — **hàng không được giữ riêng** | Thông tin đơn hàng (Excel) | PPH-25, PPH-22 |
| G03 | Bán hàng | Gateway | Chuyển khoản trước? Có → O06 · Không (COD) → G04 | | |
| O06 | Bán hàng | Task | Đối chiếu tiền trên app ngân hàng | Chứng từ chuyển khoản | |
| G04 | Bán hàng | Gateway (gộp) | Gộp hai nhánh thanh toán | | |
| O07 | Bán hàng | Task | Gửi đơn cho kho (Zalo / giấy) | | PPH-23 |
| O08 | Kho | Task | Tìm, lấy hàng theo đơn | | PPH-23 |
| G05 | Kho | Gateway | Đủ hàng thực tế? Có → O09 | | |
| X02 | Bán hàng | Task | Liên hệ khách: đổi mẫu hoặc hủy *(Message Flow tới Khách hàng)* | | |
| G06 | Bán hàng | Gateway | Khách đồng ý đổi mẫu? Có → X03 · Không → X04 | | |
| X03 | Bán hàng | Task | Sửa đơn, báo lại kho → O08 | | |
| X04 | Bán hàng | Task | Hủy đơn, hoàn tiền nếu đã chuyển khoản → End "Đơn bị hủy" | | |
| O09 | Kho | Task | Đóng gói đơn | | PPH-28 |
| O10 | Kho | Task | Gọi shipper, bàn giao, ghi mã vận đơn *(Message Flow tới Đơn vị vận chuyển)* | Mã vận đơn | |
| O11 | Kho | Task | Trừ tồn trên Excel | Excel tồn kho | PPH-22 |
| O12 | Bán hàng | Intermediate Message Catch | Nhận kết quả giao hàng *(Message Flow từ Đơn vị vận chuyển)* | | |
| G07 | Bán hàng | Gateway | Giao thành công? | | |
| O13 | Bán hàng | Task | Đối chiếu tiền COD / chuyển khoản, ghi doanh thu | Excel doanh số | |
| O14 | Bán hàng | Task | Đánh dấu đơn xong trong sổ → End "Đơn hoàn thành" | Thông tin đơn hàng | |
| O15 | Kho | Task | Nhận hàng hoàn, kiểm tra tình trạng *(G07 = Không)* | | |
| O16 | Kho | Task | Cộng lại tồn trên Excel | Excel tồn kho | |
| O17 | Bán hàng | Task | Xử lý tiền với khách (hoàn chuyển khoản nếu có) → End "Đơn giao thất bại đã xử lý" | | |

**Ghi chú mô hình:** sơ đồ chia 2 phần, nối bằng Link Event "B". Bước chờ kết quả giao hàng có thể kéo dài nhiều ngày — dùng Intermediate Message Catch Event, không vẽ thành vòng lặp kiểm tra.

**Giả định cần kiểm chứng:** hàng có được để riêng khi khách chốt không (V-06 — nếu *có*, sửa O05); ai đóng gói (V-08 — có thể là nhân viên bán hàng chứ không phải kho); trừ tồn lúc ghi đơn hay lúc giao (V-06); đơn hoàn xử lý thế nào (V-09).

### Ngoại lệ đã thể hiện

| ID | Tình huống | Cách xử lý giả định | Kết thúc |
|---|---|---|---|
| EX-01 | Hết hàng tại quầy và trong kho | Gợi ý mẫu khác; khách không chọn → dừng | End "Không phát sinh bán hàng" |
| EX-02 | Quản lý không duyệt mức giảm | Báo giá đã duyệt; khách không đồng ý → dừng | End "Khách không mua" |
| EX-03 | Thanh toán không thành công | Đề nghị thanh toán lại / cách khác | End "Hủy giao dịch" |
| EX-04 | Online: hết hàng khi khách hỏi | Báo khách | End "Không phát sinh đơn" |
| EX-05 | Online: đã ghi đơn nhưng kho không đủ hàng (bán trùng) | Liên hệ khách đổi mẫu hoặc hủy, hoàn tiền nếu đã chuyển khoản | End "Đơn bị hủy" |
| EX-06 | Giao hàng thất bại | Nhận hàng hoàn, kiểm tra, cộng lại tồn, xử lý tiền | End "Đơn giao thất bại đã xử lý" |

**Không vẽ trong Day 03:** đối chiếu tiền két cuối ca/cuối ngày (QT-06) — ghi nhận PPH-04 tại S07, sơ đồ To-be QT-06 ở Day 05 (D-029). Đổi/trả hàng (POS-05, Should) — ngoài phạm vi 3 quy trình.

---

## ASIS-02 — Xếp ca và chấm công bằng sổ

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| Liên quan To-be | QT-04 Xếp ca, QT-05 Chấm công |
| Trigger | 02A: đến kỳ lập lịch tuần (timer) · 02B: đến ca làm theo lịch · 02C: cuối tháng (timer) |
| Input | Lịch rảnh của nhân viên, nhu cầu người mỗi ca |
| Output | Lịch tuần đã đăng; bản ghi giờ vào/ra từng ca; bảng công tháng (đầu vào ASIS-03) |
| Công cụ hiện tại | Nhóm Zalo, Excel lịch ca, sổ chấm công, Excel bảng công |
| Pain points | PPH-07, PPH-08, PPH-09, PPH-11, PPH-13, PPH-14 |
| Kiểm chứng bằng | O-09, S-01 → S-03, V-10 → V-12 |

### Participants

| Pool / Lane | Trách nhiệm |
|---|---|
| Cửa hàng Bloomie › Quản lý | Xin lịch rảnh, xếp lịch, duyệt đổi ca, tìm người thay, kiểm tra sổ, chốt bảng công |
| Cửa hàng Bloomie › Nhân viên (bán hàng và kho) | Gửi lịch rảnh, xem lịch, xin đổi ca, báo nghỉ, ghi giờ vào/ra, giải trình |

Không có lane Chủ cửa hàng: giả định Chủ không trực tiếp xếp ca, chấm công (PS-01). Nếu phỏng vấn cho thấy chủ kiêm quản lý → gộp lane, ghi chú trong sơ đồ.

**Không vẽ cả tháng thành một luồng liên tục:** 02A chạy mỗi tuần, 02B chạy mỗi ca, 02C chạy mỗi tháng — ba process instance khác nhau, nên là ba sơ đồ (hoặc ba process riêng trên cùng một trang).

### ASIS-02A — Xếp ca tuần

![ASIS-02A](../../images/fig-21-asis-02a-shift-scheduling.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Quản lý | Timer Start | Đến kỳ lập lịch tuần mới | | |
| A01 | Quản lý | Task | Nhắn nhóm Zalo xin lịch rảnh | Tin nhắn Zalo | PPH-07 |
| A02 | Nhân viên | Task | Gửi lịch rảnh qua Zalo | Tin nhắn đăng ký lịch rảnh | |
| A03 | Quản lý | Task | Gom lịch rảnh vào Excel | Lịch làm việc Excel | |
| G01 | Quản lý | Gateway | Đủ lịch rảnh của mọi người? Không → A04 | | |
| A04 | Quản lý | Task | Nhắc riêng người chưa gửi → A02 | | |
| A05 | Quản lý | Task | Lập lịch tuần trên Excel | Lịch làm việc Excel | |
| G02 | Quản lý | Gateway | Đủ người, không trùng ca? Không → A06 | | PPH-08 |
| A06 | Quản lý | Task | Nhắn hỏi, đổi người, chỉnh lịch → A05 | | |
| A07 | Quản lý | Task | Đăng lịch lên nhóm Zalo | Lịch làm việc Excel (ảnh chụp) | PPH-07 |
| A08 | Nhân viên | Task | Xem lịch trên Zalo | | PPH-13 |
| G03 | Nhân viên | Gateway | Cần đổi ca? Không → End | | |
| A09 | Nhân viên | Task | Nhắn quản lý xin đổi ca / tự tìm người đổi | Tin nhắn đổi ca | |
| A10 | Quản lý | Task | Xem xét yêu cầu đổi ca | | |
| G04 | Quản lý | Gateway | Đồng ý? | | |
| A11 | Quản lý | Task | Sửa Excel, báo lại trên Zalo *(Có)* | Lịch làm việc Excel | PPH-13 |
| A12 | Quản lý | Task | Báo giữ lịch cũ *(Không)* | | |
| EE | Nhân viên | End Event | Lịch tuần được áp dụng | | |

Ghi chú: yêu cầu đổi ca thực tế có thể đến bất kỳ lúc nào trong tuần; sơ đồ gộp vào cuối luồng cho dễ đọc. **SHF-04 (đổi ca) là Should** — vẽ trong As-is không có nghĩa nâng thành Must.

### ASIS-02B — Chấm công một ca (lặp lại mỗi ca)

![ASIS-02B/02C](../../images/fig-22-asis-02bc-attendance.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Nhân viên | Start Event | Đến ca làm theo lịch | | |
| G01 | Nhân viên | Gateway | Đi làm được? | | |
| B01 | Nhân viên | Task | Báo nghỉ đột xuất qua Zalo *(Không)* | | |
| B02 | Quản lý | Task | Tìm người thay ca | | |
| G02 | Quản lý | Gateway | Có người thay? Không → End "Ca chạy thiếu người" | | PPH-08 |
| B04 | Quản lý | Task | Báo người thay, sửa lịch Excel → End "Ca có người thay" | Lịch làm việc Excel | |
| B03 | Nhân viên | Task | Đến cửa hàng *(Có)* | | |
| B05 | Nhân viên | Task | Ghi giờ vào sổ chấm công | Sổ chấm công | PPH-14 |
| B06 | Nhân viên | Task | Làm việc trong ca (việc giao bằng lời) | | |
| B07 | Nhân viên | Task | Ghi giờ ra sổ chấm công | Sổ chấm công | PPH-14 |
| B08 | Quản lý | Task | Kiểm tra sổ chấm công (giả định: cuối ngày) | Sổ chấm công | |
| G03 | Quản lý | Gateway | Thiếu / sai giờ vào–ra? Không → End "Ghi nhận công của ca xong" | | |
| B09 | Quản lý | Task | Hỏi lại nhân viên qua Zalo | | |
| B10 | Nhân viên | Task | Giải trình, nhớ lại giờ | | |
| G04 | Quản lý | Gateway | Xác minh được? | | |
| B11 | Quản lý | Task | Sửa sổ (gạch, ghi đè — không lưu vết) → End "Ghi nhận công của ca xong" | Sổ chấm công | PPH-09 |
| B12 | Quản lý | Task | Ghi chú "chờ xác minh" → End "Chuyển tồn đọng sang chốt công" | Sổ chấm công | |

Ghi chú: thời điểm kiểm tra sổ (cuối ca / cuối ngày / cuối tháng) là câu hỏi mở V-12.

### ASIS-02C — Chốt bảng công cuối tháng

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Quản lý | Timer Start | Cuối tháng — kỳ chốt công | | |
| C01 | Quản lý | Task | Gom các trang sổ chấm công | Sổ chấm công | |
| C02 | Quản lý | Task | Cộng giờ công từng người vào Excel | Bảng công tháng Excel | PPH-11 |
| G01 | Quản lý | Gateway | Còn bản ghi thiếu hoặc tranh chấp? Không → C06 | | |
| C03 | Quản lý | Task | Liên hệ nhân viên liên quan | | |
| C04 | Nhân viên | Task | Xác nhận / giải trình giờ làm | | |
| C05 | Quản lý | Task | Kết luận, sửa bảng công → G01 | Bảng công tháng Excel | PPH-09 |
| C06 | Quản lý | Task | Lập bảng công tháng (Excel) | Bảng công tháng Excel | |
| C07 | Quản lý | Task | Chuyển bảng công sang tính lương | Bảng công tháng Excel → ASIS-03 | |
| EE | Quản lý | End Event | Bảng công tháng xong | | |

### Ngoại lệ đã thể hiện

| ID | Tình huống | Cách xử lý giả định | Ở sơ đồ |
|---|---|---|---|
| EX-A01 | Nhân viên chưa gửi lịch rảnh | Quản lý nhắc riêng | 02A G01 → A04 |
| EX-A02 | Thiếu người hoặc trùng ca khi xếp | Nhắn hỏi, đổi người, chỉnh lịch rồi kiểm tra lại | 02A G02 → A06 |
| EX-A03 | Nhân viên xin đổi ca | Quản lý đồng ý (sửa, báo lại) hoặc giữ lịch cũ | 02A G03, G04 |
| EX-A04 | Nghỉ đột xuất | Báo qua Zalo, quản lý tìm người thay; không có → ca thiếu người | 02B G01, G02 |
| EX-A05 | Quên ghi giờ vào / ra | Quản lý hỏi lại, nhân viên giải trình, sửa sổ | 02B G03 → B09 → B11 |
| EX-A06 | Không xác minh được giờ công | Ghi chú "chờ xác minh", xử lý khi chốt công tháng | 02B G04 → B12; 02C G01 |
| EX-A07 | Lịch mới chưa được nhân viên tiếp nhận | Ghi nhận như PPH-13; **không vẽ nhánh riêng** vì hiện trạng không có bước xác nhận đã xem | 02A A08 |

---

## ASIS-03 — Tính lương cuối tháng bằng Excel

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Chủ cửa hàng (SH-01) — người duyệt và chi trả; Quản lý thực hiện phần lớn bước |
| Liên quan To-be | QT-08 Tính lương tháng |
| Trigger | Đến kỳ tính lương (timer), sau khi có bảng công tháng (ASIS-02C) |
| Input | Bảng công tháng, doanh số theo nhân viên (sổ bán + Excel đơn online), chính sách lương và % hoa hồng, sổ tạm ứng, bảng phụ cấp |
| Output | Bảng lương đã chốt, chứng từ chi trả |
| Công cụ hiện tại | Excel, sổ tạm ứng, Zalo, tiền mặt / chuyển khoản |
| Pain points | PPH-03, PPH-11, PPH-17, PPH-18, PPH-25, PPH-26, PPH-27 |
| Kiểm chứng bằng | O-10, O-12, O-14, O-16, S-07, V-13 → V-15 |

### Participants

| Pool / Lane | Trách nhiệm |
|---|---|
| Cửa hàng Bloomie › Quản lý | Thu thập dữ liệu, tính lương và hoa hồng, sửa bảng lương, gửi thông tin lương, đối chiếu thắc mắc, lưu chứng từ |
| Cửa hàng Bloomie › Chủ cửa hàng | Kiểm tra, chốt bảng lương, chi trả |
| Cửa hàng Bloomie › Nhân viên | Cung cấp thông tin bổ sung, kiểm tra lương, gửi phản hồi |

### Dữ liệu đầu vào

| Data Object | Nguồn (sơ đồ) | Rủi ro |
|---|---|---|
| Bảng công tháng Excel | ASIS-02C C07 | Còn bản ghi "chờ xác minh" (PPH-09) |
| Sổ bán hàng + Excel đơn online | ASIS-01A S09, ASIS-01B O05 | Thiếu người tư vấn / chốt đơn (PPH-25) |
| Chính sách lương và hoa hồng | Chủ cửa hàng | Chính sách miệng, không có văn bản (cần hỏi O-14) |
| Sổ tạm ứng, bảng phụ cấp | Quản lý / Chủ | Ghi rời rạc |
| Bảng lương Excel | P10 | Nhiều phiên bản (PPH-27) |
| Chứng từ chi trả | P18 | |

### Luồng

![ASIS-03](../../images/fig-23-asis-03-payroll.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | PPH |
|---|---|---|---|---|---|
| SE | Quản lý | Timer Start | Đến kỳ tính lương | | |
| P01 | Quản lý | Task | Lấy bảng công tháng (từ ASIS-02C) | Bảng công tháng Excel | |
| P02 | Quản lý | Task | Tổng hợp doanh số theo nhân viên | Sổ bán, Excel đơn online | PPH-25 |
| P03 | Quản lý | Task | Gom phụ cấp, sổ tạm ứng | Sổ tạm ứng, bảng phụ cấp | |
| P04 | Quản lý | Task | Đối chiếu chính sách lương, % hoa hồng | Chính sách lương và hoa hồng | |
| G01 | Quản lý | Gateway | Dữ liệu đầy đủ? Không → P05 | | |
| P05 | Quản lý | Task | Hỏi bổ sung qua Zalo | | |
| E01 | Nhân viên | Task | Cung cấp thông tin bổ sung → P04 | | |
| P06 | Quản lý | Task | Ghép dữ liệu vào file Excel lương | Bảng lương Excel | PPH-11 |
| P07 | Quản lý | Task | Tính lương theo công | Bảng lương Excel | |
| P08 | Quản lý | Task | Tính hoa hồng thủ công | Bảng lương Excel | PPH-26 |
| P09 | Quản lý | Task | Cộng phụ cấp, thưởng; trừ tạm ứng (theo chính sách hiện có) | Bảng lương Excel | |
| P10 | Quản lý | Task | Lưu file bảng lương (phiên bản mới) | Bảng lương Excel | PPH-27 |
| P11 | Quản lý | Task | Gửi bảng lương cho Chủ | | |
| P12 | Chủ | Task | Kiểm tra bảng lương | Bảng lương Excel | PPH-03 |
| G02 | Chủ | Gateway | Bảng lương hợp lý? Không → P13 · Có → P14 | | |
| P13 | Quản lý | Task | Sửa số liệu, lưu phiên bản mới → P11 | Bảng lương Excel | PPH-27 |
| P14 | Quản lý | Task | Nhắn lương từng người (Zalo / giấy) | | PPH-17 |
| E02 | Nhân viên | Task | Kiểm tra lương, hoa hồng | | |
| G03 | Nhân viên | Gateway | Có thắc mắc sai sót? Không → P17 | | |
| E03 | Nhân viên | Task | Gửi phản hồi (Zalo / gặp trực tiếp) | | PPH-18 |
| P15 | Quản lý | Task | Đối chiếu sổ công, sổ bán, bảng lương | Sổ chấm công, sổ bán, bảng lương | |
| G04 | Quản lý | Gateway | Có sai sót thật? Có → P13 (sửa, Chủ kiểm tra lại) · Không → P16 | | |
| P16 | Quản lý | Task | Giải thích cho nhân viên | | |
| P17 | Chủ | Task | Chốt bảng lương cuối cùng | Bảng lương Excel | |
| P18 | Chủ | Task | Chi trả lương (tiền mặt / chuyển khoản) | Chứng từ chi trả | |
| P19 | Quản lý | Task | Lưu bảng lương, chứng từ chi trả | | |
| EE | Quản lý | End Event | Hoàn thành kỳ lương | | |

**Ghi chú mô hình:** P17 nhận hai luồng vào (G03 = Không và P16) — trong BPMN chính thức nên đặt một Exclusive Gateway gộp trước P17. Vòng G04 → P13 → P11 → P12 nghĩa là sửa xong phải qua Chủ kiểm tra lại. G03 đơn giản hóa "mỗi nhân viên phản hồi" thành một luồng — trong thực tế có thể là nhiều phản hồi song song; không mô hình hóa multi-instance ở As-is.

**Ràng buộc khi vẽ (DOC-12):** không thêm bước "phạt đi muộn", "trừ lương do lệch két" hay mức lương, % hoa hồng cụ thể vào As-is. Nếu phỏng vấn cho thấy cửa hàng **đang** làm vậy, ghi nhận như dữ kiện As-is kèm cảnh báo pháp lý (C-01, C-02), không đưa sang To-be.

### Ví dụ minh họa: một sai sót đầu vào làm lệch lương

![Phụ thuộc giữa ba quy trình](../../images/fig-24-cross-process-payroll.svg)

| Thành phần | Tính đúng | Ghi thiếu 6 giờ công |
|---|---|---|
| Giờ công × 25.000 đ (minh họa) | 100 × 25.000 = 2.500.000 đ | 94 × 25.000 = 2.350.000 đ |
| Hoa hồng thời trang 10.000.000 × 2% | 200.000 đ | 200.000 đ |
| Hoa hồng mỹ phẩm 8.000.000 × 3% | 240.000 đ | 240.000 đ |
| **Tổng** | **2.940.000 đ** | **2.790.000 đ** |
| Chênh lệch | | **150.000 đ** |

Tỷ lệ 2% / 3% là mặc định BR-11 (cấu hình được); 25.000 đ/giờ chỉ để minh họa, **không phải chính sách lương**. Thông điệp: lương sai ở ASIS-03 thường bắt nguồn từ ASIS-01 (doanh số không gắn người) và ASIS-02 (giờ công thiếu) — nên To-be phải sửa từ gốc, không chỉ thay Excel.

---

## Liên kết As-is → To-be (đầu vào Day 04–05)

Hướng giải quyết dưới đây trích từ **DOC-12 v1.1** đã duyệt (vẫn giữ nguyên trong v1.2), không đặt quy tắc mới.

| Vấn đề As-is | Bước | Hướng To-be | BR |
|---|---|---|---|
| Nhầm biến thể | 01A S02, 01B O09 | SKU riêng theo size/màu | BR-01 |
| Bán vượt tồn | 01A S10, 01B O05 | Tồn khả dụng = tồn thực − tồn giữ | BR-06 |
| Giảm giá thiếu kiểm soát | 01A G04, M01 | Duyệt khi vượt ngưỡng | BR-08 |
| Tiền không gắn ca, thu ngân | 01A S07 | Ca thu ngân; mọi chênh lệch gắn 1 ca, 1 người; không tự trừ lương | BR-07, BR-15, BR-20 |
| Không biết ai tư vấn / chốt đơn | 01A S09, 01B O05 | Gắn người tư vấn / chốt đơn trên đơn | BR-11, BR-16 |
| Chấm công thiếu, sửa không dấu vết | 02B B05–B11 | Chấm công trên app, yêu cầu chỉnh công có duyệt | BR-09, BR-10 |
| Cộng công thủ công | 02C C02 | Bảng công tự tổng hợp, chốt công | BR-10 |
| Hoa hồng tính tay | 03 P08 | Hoa hồng từ đơn đã gắn người | BR-11, BR-16 |
| Tạm ứng ghi sổ | 03 P03, P09 | Tạm ứng ≤ 50% lương công đã làm | BR-13 |
| Nhiều phiên bản bảng lương | 03 P10, P13 | Duyệt và khóa bảng lương | BR-14 |
| Khấu trừ | 03 P09 | Chỉ tạm ứng + bồi thường có biên bản (≤ 30%), không phạt | BR-12, BR-22 |

Lô / hạn dùng / FEFO (BR-02 → BR-04) không nằm trong 3 sơ đồ As-is Day 03, sẽ đi thẳng vào To-be QT-01, QT-03.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu từ nháp GPT Day 03: tách 6 sơ đồ, mỗi bước một lane, pool thu gọn cho bên ngoài, sửa gateway thiếu nhánh, bỏ ngưỡng To-be khỏi As-is, 5 hình tham chiếu | BA (Claude) |
| v1.1 | 16/12/2026 | Đổi mục đích theo D-036 (Claude sinh `.bpmn`); khi sinh thêm gateway gộp trước S04, S06 (01A), P04, P11, P13, P17 (03) và Link Event C, D (03) — chỉ là ký pháp, không thêm bước nghiệp vụ | BA (Claude) |
