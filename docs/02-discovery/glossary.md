# DOC-10 — Business Glossary (Từ điển thuật ngữ nghiệp vụ)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-10 |
| Phiên bản | v2.2 |
| Ngày cập nhật | 24/12/2026 |
| Trạng thái | **PO duyệt 24/12/2026 (D-075)** |
| Liên quan | DOC-12 Business Rules v1.9, DOC-01 |

**Mục đích:** để BA, Developer, Tester và người dùng hiểu **một** nghĩa cho mỗi khái niệm. Tên tiếng Anh dùng trong code, database, API; tên tiếng Việt dùng trên giao diện và tài liệu nghiệp vụ.

**Quy ước:** ví dụ dùng bối cảnh giả lập cửa hàng Bloomie; số liệu là minh họa. Cột "BR" trỏ tới quy tắc liên quan trong DOC-12.

---

## 1. Hàng hóa

| # | Thuật ngữ | Tiếng Việt (trên giao diện) | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| G-01 | **Product** | Sản phẩm | Mặt hàng ở mức chung, chưa phân biệt size/màu/dung tích. Chứa thông tin dùng chung: tên, nhóm hàng, thương hiệu, mô tả. Không bán trực tiếp — bán qua Variant. | "Áo sơ mi lụa Bloom" | BR-01 |
| G-02 | **Variant** | Biến thể | Một phiên bản cụ thể của sản phẩm theo thuộc tính (size × màu với quần áo; dung tích với mỹ phẩm). Là đơn vị có giá bán, SKU, mã vạch và tồn riêng. | "Áo sơ mi lụa Bloom – Trắng – M"; "Serum C – 30ml" | BR-01, BR-02 |
| G-03 | **SKU** (Stock Keeping Unit) | Mã hàng | Mã nội bộ duy nhất định danh một biến thể, do cửa hàng đặt theo quy ước. | `SM-BLOOM-TR-M` | BR-01 |
| G-04 | **Barcode** | Mã vạch | Mã in trên tem/bao bì để máy quét đọc. Mỗi biến thể có ≥ 1 mã vạch; có thể là mã của nhà sản xuất (EAN-13) hoặc mã cửa hàng tự in. | `8936012345678` | BR-01 |
| G-05 | **Batch / Lot** | Lô hàng | Nhóm đơn vị cùng một biến thể mỹ phẩm, cùng số lô và hạn sử dụng, nhập cùng nhau. Tồn mỹ phẩm được theo dõi tới mức lô. | Lô `L2401` – Serum C 30ml – 40 chai | BR-02, BR-03 |
| G-06 | **Expiry Date** | Hạn sử dụng (HSD) | Ngày cuối cùng sản phẩm được phép bán/sử dụng, ghi trên bao bì, nhập theo lô. Sau ngày này lô **không được bán**. | Lô `L2401` HSD 31/03/2027 | BR-02, BR-03, BR-04 |
| G-07 | **Near-expiry Batch** | Lô cận hạn | Lô có số ngày còn lại tới HSD nhỏ hơn ngưỡng cảnh báo (mặc định 60 ngày). | Ngày 01/02/2027, lô HSD 31/03/2027 còn 58 ngày → cận hạn | BR-04 |
| G-08 | **Tester** | Hàng dùng thử | Đơn vị mỹ phẩm mở ra cho khách thử, **không bán**, nằm ở vị trí tồn "Tester" riêng, được ghi chi phí theo giá vốn khi chuyển. | 1 chai Serum C 30ml chuyển sang tester ngày 14/12 | BR-21 |

## 2. Kho

![Các loại tồn kho của một SKU](images/fig-14-inventory-states.svg)


| # | Thuật ngữ | Tiếng Việt | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| K-01 | **FEFO** (First Expired, First Out) | Hết hạn trước, xuất trước | Nguyên tắc chọn lô khi xuất bán: ưu tiên lô có HSD gần nhất **còn hợp lệ**; lô đã hết hạn bị chặn. Khác FIFO (nhập trước xuất trước). | Có lô HSD 03/2027 và lô HSD 06/2027 → bán lô 03/2027 trước | BR-03 |
| K-02 | **Actual Stock / On-hand** | Tồn thực | Số lượng hàng đang thực sự có trong kho (hàng bán, không gồm tester). | Kho đếm được 10 áo Trắng M | BR-06 |
| K-03 | **Reserved Stock** | Tồn đang giữ | Số lượng đã giữ cho khách: ở cửa hàng là món trong **đơn chờ** (BR-43); ở kho tổng là đơn website COD hoặc đã trả tiền, chưa giao đi (BR-45). Vẫn nằm trong kho nhưng không được bán cho người khác. | 2 áo Trắng M đang nằm trong đơn chờ của khách tới trước | BR-06 |
| K-04 | **Available Stock** | Tồn khả dụng | Số lượng còn bán được = **Tồn thực − Tồn đang giữ**. POS chỉ cho bán tối đa con số này. | 10 − 2 = 8 áo có thể bán tại quầy | BR-06 |
| K-05 | **Cost Layer** | Đợt giá vốn | Mỗi lần nhận hàng là một đợt, giữ giá nhập và số còn lại của đợt đó. Bán ra thì máy tự trừ đợt cũ trước, nên áo nào tính lãi áo đó. Dùng tính lợi nhuận gộp và chi phí tester. | 10 áo nhập 100.000đ, rồi 10 áo nhập 120.000đ, bán 200.000đ: 10 áo đầu lãi 100.000đ, 10 áo sau lãi 80.000đ | BR-41 |
| K-06 | **Goods Receipt / Stock Receipt** | Phiếu nhận hàng (phiếu nhập kho) | Chứng từ ghi nhận một lần hàng về: theo **đơn đặt** hoặc **không có đơn** (BR-28). Mỗi dòng có SL thực nhận, SL hỏng/từ chối + lý do, giá nhập thực tế, (lô, HSD với mỹ phẩm). Chỉ khi **xác nhận** mới tăng tồn bằng **SL nhập kho** và tạo đợt giá vốn; đã xác nhận thì không sửa (BR-27). | PN-0012 theo DH-0005: nhận 195 Serum C, hỏng 3 → nhập kho 192, lô L2401, HSD 31/03/2027 | BR-02, BR-23 → BR-28 |
| K-07 | **Stock Adjustment** | Điều chỉnh tồn | Chứng từ thay đổi tồn không do mua/bán (kiểm kê lệch, xuất hủy, chuyển sang tester), bắt buộc có lý do và người tạo. | Kiểm kê thiếu 1 son → điều chỉnh −1, lý do "mất" | BR-21 |
| K-08 | **Supplier** | Nhà cung cấp (NCC) | Bên bán hàng cho cửa hàng; là **dữ liệu**, không đăng nhập hệ thống (SH-06). | Đại lý mỹ phẩm A, xưởng may B | — |
| K-09 | **Purchase Order (PO)** | Đơn đặt hàng NCC | Chứng từ cửa hàng gửi NCC: hàng, **SL đặt**, giá đặt. Trạng thái: Nháp → Đã đặt → Đã nhận · Đã hủy. Giao thiếu hay hỏng thì nhập theo số nhận được, đơn vẫn xong. | DH-0005: đặt 200 Serum C | BR-23 |
| K-10 | **Ordered / Received / Rejected / Accepted Qty** | SL đặt / thực nhận / hỏng-từ chối / nhập kho | 4 con số lưu **riêng**: SL đặt không sửa khi nhận; **SL nhập kho = SL thực nhận − SL hỏng/từ chối**, chỉ con số này vào tồn. | 200 / 195 / 3 / 192 | BR-23, BR-25 |
| K-11 | **Shortage / Overage** | Giao thiếu / giao thừa | Thiếu = SL đặt − SL thực nhận (> 0); thừa = SL thực nhận − SL đặt (> 0). Thừa thì người nhận chọn lấy hay trả lại. | Thiếu 5 → nhập theo số nhận được, cần thêm thì đặt đơn mới | BR-23, BR-24 |
| K-12 | **Receiving Discrepancy** | Chênh lệch khi nhận hàng | Mọi khác biệt giữa đơn đặt và hàng thực về: thiếu, thừa, hỏng, sai mẫu/size/màu, hàng ngoài đơn, lệch giá, HSD quá ngắn. Luôn có lý do. | 3 chai móp vỡ, lý do "hỏng vận chuyển" | BR-24 → BR-27 |
| K-13 | **Supplier Return** | Trả hàng NCC | Chứng từ trả hàng cho NCC (hàng hỏng, thừa, sai), giảm tồn nếu hàng đã nhập kho (INV-08, Should). | Trả 3 chai móp cho đại lý A | BR-27 |
| K-14 | **Branch** (Store / Warehouse) | Nơi: cửa hàng, kho tổng | Bloomie có 3 cửa hàng ở Hà Nội bán tại quầy và 1 kho tổng chỉ bán qua website. Tồn, ca làm, máy chấm công tính riêng từng nơi; không chuyển hàng giữa các nơi. | Cửa hàng 1 còn 3 áo, kho tổng còn 12 áo | BR-42 |

## 3. Bán hàng

| # | Thuật ngữ | Tiếng Việt | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| B-01 | **POS** (Point of Sale) | Bán tại quầy / Máy bán hàng | Màn hình và thiết bị nhân viên dùng để bán trực tiếp: quét hàng, giảm giá, thanh toán, in hóa đơn. Chỉ dùng được khi có Ca thu ngân đang mở. | Máy POS-01 tại quầy chính | BR-07 |
| B-02 | **Sales Order (POS Order)** | Đơn bán tại quầy | Đơn bán hàng tạo trên POS, thanh toán ngay, gắn với 1 ca thu ngân và 1 nhân viên tư vấn. | HD-000231, 2 món, 850.000đ | BR-07, BR-11 |
| B-03 | **Website Order** | Đơn website | Đơn khách tự đặt trên website, lấy hàng ở kho tổng, giao tận nơi; đi qua Mới → Đóng gói → Đang giao → Hoàn thành / Hoàn hàng / Hủy. COD thì giữ hàng ngay, chuyển khoản thì trả tiền rồi mới giữ. Không có hoa hồng. | DH-0088, COD, giao ở Cầu Giấy | BR-16, BR-45 |
| B-04 | **COD** (Cash on Delivery) | Thu hộ / Giao hàng thu tiền | Hình thức thanh toán khi khách trả tiền cho đơn vị vận chuyển lúc nhận hàng; đơn vị vận chuyển chuyển lại tiền cho shop sau. | Đơn 450.000đ COD, shipper thu hộ | — |
| B-05 | **Discount** | Giảm giá | Số tiền giảm trên một dòng hàng hoặc cả đơn, theo % hoặc số tiền cố định. Vượt ngưỡng (mặc định 10% giá trị đơn) cần Quản lý nhập PIN. | Giảm 15% đơn 1.000.000đ → cần PIN | BR-08 |
| B-06 | **Net Revenue** | Doanh thu thuần | Doanh thu sau khi trừ giảm giá và hàng bị trả; **không** gồm phí ship. Là cơ sở tính hoa hồng. | Đơn 1.000.000đ, giảm 100.000đ, ship 30.000đ → 900.000đ | BR-11, BR-16 |
| B-07 | **Sales Consultant** | Nhân viên tư vấn | Nhân viên được ghi nhận là người bán của một đơn tại quầy (mặc định người đang đăng nhập); hưởng hoa hồng của đơn. | Vy tư vấn, Huy đứng máy → hoa hồng cho Vy | BR-11, BR-16 |
| B-08 | **Return / Exchange** | Đổi / trả hàng | Khách mang hàng đã mua quay lại để đổi món hoặc nhận lại tiền trong thời hạn quy định; làm giảm doanh thu thuần và hoa hồng trong kỳ phát sinh. | Đổi áo M sang L trong 7 ngày | BR-05, BR-11, BR-37, BR-38 |

## 4. Ca làm và chấm công

![Ca làm khác ca thu ngân](images/fig-13-shift-vs-cashier-shift.svg)


| # | Thuật ngữ | Tiếng Việt | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| C-01 | **Shift (Shift Template)** | Ca làm / Ca mẫu | Khung giờ làm việc được định nghĩa sẵn. **Ca chính** (Sáng, Chiều) dài 8 tiếng và có định mức số người; **ca ngắn** dài 4–8 tiếng dành cho nhân viên bán thời gian, tính vào định mức của ca chính. | Ca Sáng 6:45–14:45, cần 2 người ngày thường; ca Tối 18:45–22:45 | BR-34, BR-35 |
| C-02 | **Shift Schedule** | Lịch ca / Xếp ca | Bảng phân công nhân viên × ngày × ca cho một tuần, do Quản lý lập và **công bố**; chỉ lịch đã công bố mới dùng để chấm công. | Tuần 21–27/12: Vy làm Sáng T2, T4, T6 | — |
| C-03 | **Check-in** | Vào ca | Thao tác chấm công đầu ca **tại máy chấm công ở quầy** (máy đã đăng ký) bằng mã PIN cá nhân, webcam tự chụp ảnh; sớm tối đa 30 phút. Không chấm trên điện thoại (D-044). | Vy vào ca 8:27 | BR-09 |
| C-04 | **Check-out** | Ra ca | Thao tác chấm công cuối ca, cùng điều kiện như vào ca. Quên ra ca → gửi yêu cầu chỉnh công. | Vy ra ca 14:47 | BR-09 |
| C-05 | **Late Arrival** | Đi muộn | Vào ca trễ hơn giờ bắt đầu ca quá số phút ân hạn (mặc định 5). Được ghi nhận số phút và số lần; **không** phát sinh tiền phạt. | Ca 6:45, vào 6:57 → muộn 12 phút | BR-10, BR-18 |
| C-06 | **Worked Hours** | Giờ công | Thời gian làm việc được tính lương trong ca = từ max(giờ bắt đầu ca, giờ vào) đến min(giờ kết thúc ca, giờ ra), tính theo phút; vào trong ân hạn tính từ giờ bắt đầu ca. | Ca 6:45–14:45, vào 6:57 → 7 giờ 48 phút | BR-10 |
| C-07 | **Attendance Adjustment Request** | Yêu cầu chỉnh công | Đề nghị của nhân viên sửa dữ liệu chấm công (quên chấm, chấm sai), có lý do, chờ Quản lý duyệt. | "Quên ra ca 21/12, thực tế ra 22:45" | — |
| C-07b | **Availability** | Giờ rảnh / Ca rảnh | Khung giờ một nhân viên, toàn hay bán thời gian, có thể làm; tự đăng ký trên app cho tuần sau. Giờ làm chính thức do Quản lý xếp. | Linh rảnh 17:00–22:45 thứ Bảy, được xếp 18:45–22:45 | BR-34 |
| C-08 | **Timesheet** | Bảng công | Tổng hợp theo nhân viên × ngày trong tháng: ca được xếp, giờ vào/ra, giờ công, phút muộn/về sớm, nghỉ. | Bảng công tháng 12 của Vy: 96 giờ | BR-10 |
| C-09 | **Timesheet Closing** | Chốt công | Thao tác Quản lý khóa bảng công tháng sau khi xử lý hết yêu cầu chỉnh công và đơn nghỉ; là điều kiện để tính lương. | Chốt công tháng 12 ngày 01/01 | BR-14 |

## 5. Thu ngân

| # | Thuật ngữ | Tiếng Việt | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| T-01 | **Cashier Shift** | Ca thu ngân | Phiên giữ két của một nhân viên trên một máy POS, từ lúc **mở ca** (nhập tiền đầu ca) đến lúc **đóng ca** (đếm tiền theo mệnh giá). Mọi giao dịch tiền trong phiên gắn với ca này. Khác *Ca làm* (C-01): một ca làm có thể có nhiều ca thu ngân nếu đổi người đứng két. | CT-1221-01, Vy, mở 8:35 với 2.000.000đ | BR-07, BR-15 |
| T-02 | **Expected Cash** | Tiền dự kiến | Số tiền mặt hệ thống tính phải có trong két khi đóng ca = tiền đầu ca + thu tiền mặt − chi tiền mặt. | 2.000.000 + 5.300.000 − 100.000 = 7.200.000đ | BR-15 |
| T-03 | **Cash Discrepancy** | Chênh lệch tiền két | Hiệu số giữa tiền đếm thực tế và tiền dự kiến khi đóng ca. Âm = thiếu, dương = thừa. Bắt buộc ghi lý do rồi đóng ca được ngay; Quản lý đối chiếu nhiều nguồn rồi chốt sau (D-056); **không** tự động trừ lương. | Đếm 7.150.000đ → lệch −50.000đ | BR-15, BR-20 |

## 6. Tiền lương

| # | Thuật ngữ | Tiếng Việt | Định nghĩa | Ví dụ | BR |
|---|---|---|---|---|---|
| L-01 | **Salary Policy** | Chính sách lương | Cấu hình cách tính lương cho một nhóm nhân viên: hình thức (giờ/ngày/tháng), đơn giá, phụ cấp, % hoa hồng theo nhóm hàng, thưởng chuyên cần, hệ số đặc biệt. | Part-time: 25.000đ/giờ, HH thời trang 2%, mỹ phẩm 3% | BR-11, BR-17, BR-19 |
| L-02 | **Commission** | Hoa hồng | Khoản thu nhập theo doanh số = doanh thu thuần của đơn do nhân viên tư vấn × % theo nhóm hàng (thời trang 2%, mỹ phẩm 3%, phụ kiện 3%). Đơn website không có hoa hồng. | Đơn mỹ phẩm 900.000đ × 3% = 27.000đ | BR-11, BR-16 |
| L-03 | **Attendance Bonus** | Thưởng chuyên cần | Khoản thưởng cố định cộng thêm khi trong tháng không đi muộn/về sớm vượt ân hạn và không nghỉ không phép. Không đủ điều kiện thì không nhận, không bị trừ. Mặc định **tắt (0đ)**; Chủ bật trong chính sách lương. | Chủ bật mức 300.000đ → Vy không đi muộn tháng 12 được +300.000đ (ví dụ minh họa) | BR-19 |
| L-04 | **Salary Advance** | Tạm ứng | Khoản tiền nhân viên nhận trước trong tháng, trừ lại khi tính lương; tối đa 50% lương theo công đã làm tới ngày ứng. | Ngày 15 đã làm 3.000.000đ công → ứng tối đa 1.500.000đ | BR-13 |
| L-05 | **Deduction** | Khấu trừ | Khoản trừ hợp lệ trên bảng lương: tạm ứng, hoặc bồi thường thiệt hại có biên bản (trừ tối đa 30% lương thực trả tháng, phần còn lại nhân viên tự nộp). Không có khoản "phạt". | Trừ tạm ứng 1.500.000đ | BR-12, BR-22 |
| L-06 | **Payroll** | Bảng lương | Bảng tính lương của toàn bộ nhân viên cho một kỳ (tháng), lấy dữ liệu từ bảng công đã chốt, doanh số, tạm ứng. Trạng thái: Nháp → Chờ duyệt → Đã duyệt & khóa → Đã trả. Đã khóa là chốt hẳn, không mở lại. | Bảng lương tháng 12/2026 | BR-12, BR-14 |
| L-07 | **Payslip** | Phiếu lương | Chi tiết lương của **một** nhân viên trong kỳ, xem trên app; nhân viên bấm xác nhận hoặc gửi câu hỏi. | Phiếu lương 12/2026 của Vy: thực nhận 4.850.000đ | BR-12 |
| L-08 | **Timesheet Confirmation** | Xác nhận công | Quản lý rà bảng công rồi gửi; mỗi người so với công mình tự tính và bấm xác nhận, sau đó Quản lý mới chốt. Sai thì gửi chỉnh công ngay lúc đó. Công tạm tính xem được suốt tháng. | Vy xác nhận 80 giờ công tháng 12 | BR-44 |

---

## 7. Thuật ngữ dễ nhầm

| Cặp | Phân biệt |
|---|---|
| Ca làm (Shift) vs Ca thu ngân (Cashier Shift) | Ca làm là lịch làm việc của **người**; ca thu ngân là phiên giữ **tiền** trên một máy POS. |
| Tồn thực vs Tồn khả dụng | Tồn thực là hàng đang có trong kho; tồn khả dụng là phần còn bán được sau khi trừ hàng đang giữ cho khách. |
| FEFO vs FIFO | FEFO ưu tiên theo **hạn sử dụng**; FIFO ưu tiên theo **ngày nhập**. Bloomie dùng FEFO cho mỹ phẩm. |
| Product vs Variant vs SKU | Product là mặt hàng chung; Variant là phiên bản cụ thể; SKU là mã của Variant. |
| Doanh thu vs Doanh thu thuần | Doanh thu thuần đã trừ giảm giá và hàng trả, không gồm phí ship. |
| Khấu trừ vs Phạt | Bloomie chỉ có khấu trừ hợp lệ (tạm ứng, bồi thường có biên bản); không có phạt tiền (Điều 127 BLLĐ 2019). |

## 8. Tự review (checklist trước khi PO duyệt)

- [x] Đủ 30 thuật ngữ theo danh sách Day 01 (+ 12 thuật ngữ bổ sung: Near-expiry Batch, Tester, Stock Adjustment, Sales Consultant, Return/Exchange, Late Arrival, Worked Hours, Attendance Adjustment Request, Expected Cash, Salary Policy, Attendance Bonus, Deduction).
- [x] Mỗi thuật ngữ có tiếng Việt, định nghĩa, ví dụ.
- [x] Định nghĩa khớp DOC-12 v1.2 (đặc biệt: hoa hồng, giờ công, lệch két, nhận hàng theo đơn BR-23 → BR-28).
- [x] Có bảng phân biệt thuật ngữ dễ nhầm.
- [x] PO duyệt (24/12/2026).

## 9. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 14/12/2026 | Bản đầu: 42 thuật ngữ, bảng thuật ngữ dễ nhầm |
| v1.0 | 15/12/2026 | Bổ sung 2 hình: các loại tồn kho; ca làm ≠ ca thu ngân — nội dung không đổi |
| v1.1 | 16/12/2026 | D-031: sửa K-06 thành phiếu nhận hàng; thêm K-08 → K-13 (nhà cung cấp, đơn đặt hàng, 4 loại số lượng, thiếu/thừa, chênh lệch, trả hàng NCC) |
| v2.0 | 24/12/2026 | D-065 → D-073: K-05 thành đợt giá vốn, B-03 thành đơn website, đơn đặt NCC bỏ Nhận một phần; thêm K-14 Nơi, L-08 Xác nhận công |
| v2.1 | 24/12/2026 | D-081: C-07b giờ rảnh áp cho mọi nhân viên |
| v2.2 | 24/12/2026 | D-085: tiền dự kiến không còn khoản hoàn tiền mặt |
