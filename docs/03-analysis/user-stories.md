# DOC-15 — User Stories + Acceptance Criteria

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-15 |
| Phiên bản | v1.4 |
| Ngày cập nhật | 23/12/2026 (D-061, D-062) |
| Trạng thái | **Nháp chờ PO duyệt.** 37 user story cho 37 chức năng Must (D-031), 142 tiêu chí nghiệm thu dạng Given / When / Then |
| Nguồn | DOC-12 v1.4 (quy tắc), DOC-13 / DOC-14 (use case), DOC-16 (quyền), DOC-09 (kịch bản kiểm thử), Excel sheet *Tính năng* |
| Dùng cho | Product Backlog DOC-34 (T030), test case DOC-40, code từ 25/12 |
| Người soạn | BA (Claude) · PO duyệt |

## 1. Đọc tài liệu này thế nào

**User story** nói *ai cần gì và để làm gì*: "Là **vai trò**, tôi muốn **việc**, để **lợi ích**". Nó ngắn, để cả nhóm hiểu cùng một nhu cầu.

**Tiêu chí nghiệm thu (AC)** nói *thế nào là xong*. Mỗi AC viết theo **Given / When / Then**:
- **Given** (Cho trước): trạng thái ban đầu, dữ liệu có sẵn.
- **When** (Khi): người dùng làm gì.
- **Then** (Thì): hệ thống phải phản hồi thế nào — kiểm tra được bằng mắt hoặc bằng test.

Ví dụ: *Given* ca Sáng bắt đầu 06:45, ân hạn 5 phút · *When* Vy bấm Vào ca lúc 06:51 · *Then* lượt chấm ghi muộn 6 phút, giờ công tính từ 06:51. Nếu phần mềm làm đúng như vậy thì AC đạt.

Số liệu trong AC là **giả lập** để kiểm thử, không phải chính sách thật của cửa hàng.

![Phân bố user story](images/fig-36-user-story-map.svg)

*Hình 36 — 37 user story theo phân hệ và vai trò chính. Ô cam là story thuộc luồng xương sống Mức 1 (D-043) — làm trước.*

## 2. Sửa so với Excel

Sheet *Tính năng* trong Excel còn hai chỗ lệch với DOC-12 v1.4. User story dưới đây theo DOC-12; Excel cần sửa cùng (mục 5):

| Mã | Excel ghi | Đúng theo DOC-12 |
|---|---|---|
| PAY-01 | "% hoa hồng, **mức phạt**" | Không có mức phạt (C-01, BR-12) |
| PAY-03 | "… + thưởng **− phạt** − tạm ứng" | "… + thưởng − khấu trừ hợp lệ (tạm ứng, bồi thường có biên bản ≤ 30%)" (BR-12, BR-22) |

## 3. User stories

Ký hiệu cột **Mức 1**: ✅ thuộc luồng xương sống phải chạy end-to-end trước 12/01/2027 (D-043); ◻ làm sau trong Mức 2.

### M01 Nền tảng

**US-SYS-01 — Đăng nhập, đổi / quên mật khẩu** · Mức 1 ✅ · UC-01
> Là nhân viên, tôi muốn đăng nhập bằng tài khoản riêng trên web và app, để chỉ thấy dữ liệu và việc của mình.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Tài khoản đang hoạt động | Nhập đúng SĐT / email + mật khẩu | Vào trang chủ theo vai trò |
| AC2 | Đã nhập sai 4 lần liên tiếp | Nhập sai lần thứ 5 | Tài khoản khóa tạm 15 phút, báo rõ thời gian mở lại |
| AC3 | Quên mật khẩu, SĐT đã đăng ký | Yêu cầu OTP và nhập đúng OTP | Được đặt mật khẩu mới; mật khẩu lưu dạng băm, không lưu bản rõ |

**US-SYS-02 — Vai trò và phân quyền theo chi nhánh** · Mức 1 ✅ · UC-02 · DOC-16
> Là chủ cửa hàng, tôi muốn gán vai trò theo chi nhánh cho từng người, để mỗi người chỉ làm đúng việc của mình.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | 4 vai trò mặc định Chủ, Quản lý, Thu ngân, Kho | Chủ gán Vy vai trò Thu ngân tại chi nhánh 1 | Vy có đúng quyền cột Thu ngân trong DOC-16 tại chi nhánh 1 |
| AC2 | Anh Huy có vai trò Quản lý + Thu ngân | Anh Huy mở màn bán hàng | Được phép (quyền là hợp của hai vai trò, Q3) |
| AC3 | Vy đăng nhập | Gọi trực tiếp API xem phiếu lương của nhân viên khác | Server trả lỗi không có quyền (Q1); không lộ dữ liệu |

**US-SYS-03 — Cửa hàng, chi nhánh, cài đặt chung** · Mức 1 ✅ · UC-03
> Là chủ cửa hàng, tôi muốn khai báo chi nhánh, đăng ký máy chấm công và các ngưỡng nghiệp vụ, để hệ thống áp quy tắc đúng với cửa hàng tôi.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Chi nhánh mới, đang đứng ở máy tính quầy | Chủ bấm "Đăng ký máy này làm máy chấm công" | Máy được lưu vào danh sách máy chấm công của chi nhánh; chỉ máy này hiện chức năng chấm công (BR-09, D-044) |
| AC2 | Ngưỡng giảm giá đang 10% | Chủ đổi thành 8% | Đơn mới áp 8%; nhật ký ghi người đổi, giá trị cũ → mới |
| AC3 | Màn cài đặt | Xem danh sách ngưỡng | Có đủ: giảm giá (BR-08), cận hạn 60 ngày (BR-04), ngưỡng nhận HSD (BR-26), báo gấp khi lệch két 200.000đ (BR-15), ân hạn 5 phút (BR-10), số lần muộn cảnh báo (BR-18) |

**US-SYS-04 — Thông báo đẩy** · Mức 1 ✅ · UC-30
> Là nhân viên, tôi muốn nhận thông báo khi có lịch ca, yêu cầu được duyệt hoặc phiếu lương, để không phải hỏi lại qua Zalo.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy có ca trong lịch tuần sau | Quản lý công bố lịch | Vy nhận thông báo; bấm vào mở đúng màn lịch của Vy |
| AC2 | Vy gửi yêu cầu chỉnh công | Quản lý duyệt / từ chối | Vy nhận thông báo kèm kết quả và lý do (nếu từ chối) |
| AC3 | Bảng lương tháng được khóa | Hệ thống phát hành phiếu | Mỗi nhân viên nhận thông báo phiếu của **mình** |

### M02 Nhân sự

**US-HR-01 — Hồ sơ nhân viên** · Mức 1 ✅ · UC-04
> Là quản lý, tôi muốn lưu hồ sơ, loại hình làm việc của nhân viên, để xếp ca và tính lương đúng người.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Form thêm nhân viên | Bỏ trống họ tên, SĐT, vai trò, chi nhánh hoặc loại hình | Không lưu, báo trường thiếu |
| AC2 | Nhân viên nghỉ việc | Quản lý đặt trạng thái "Ngừng làm việc" | Tài khoản bị khóa; lịch sử công, lương vẫn giữ |
| AC3 | Quản lý xem hồ sơ | Mở mục mức lương | Không thấy (chỉ Chủ — đề xuất PO-14) |

### M03 Hàng hóa

**US-PRD-01 — Nhóm hàng, thương hiệu** · Mức 1 ✅ · UC-05
> Là quản lý, tôi muốn phân nhóm hàng (áo, váy, son, kem dưỡng…), để tìm hàng, báo cáo và tính hoa hồng theo nhóm.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Chưa có nhóm "Son" | Thêm nhóm "Son" thuộc ngành Mỹ phẩm | Nhóm hiện trong danh sách chọn khi tạo sản phẩm |
| AC2 | Nhóm đã có sản phẩm | Quản lý "xóa" nhóm | Chỉ cho **ẩn**, không xóa cứng |
| AC3 | Nhóm "Son" | Chủ đặt % hoa hồng 3% | Đơn bán son sau thời điểm này dùng 3% (BR-11) |

**US-PRD-02 — Sản phẩm có biến thể size / màu** · Mức 1 ✅ · UC-05
> Là quản lý, tôi muốn tạo một sản phẩm với nhiều biến thể size × màu, để mỗi biến thể có SKU, mã vạch, tồn riêng và không bán nhầm.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Sản phẩm "Áo sơ mi" | Chọn size S, M, L × màu Trắng, Đen | Sinh 6 biến thể, mỗi cái một SKU và mã vạch (BR-01) |
| AC2 | Mã vạch 893xxx đã dùng | Gán mã đó cho biến thể khác | Không lưu, báo trùng |
| AC3 | Biến thể mới | Nhập giá bán 0đ | Không lưu (giá bán > 0) |

**US-PRD-03 — Mỹ phẩm theo lô + hạn sử dụng** · Mức 1 ✅ · UC-05, UC-07
> Là nhân viên kho, tôi muốn nhập mỹ phẩm theo lô có hạn dùng, để bán lô gần hết hạn trước và không bán hàng hết hạn.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Sản phẩm thuộc ngành Mỹ phẩm | Nhập kho thiếu số lô hoặc HSD | Không xác nhận được dòng (BR-02) |
| AC2 | Serum: lô A hết hạn, lô B HSD gần nhất 2 chai, lô C 3 chai | Bán 3 chai | Hệ thống lấy 2 chai B + 1 chai C; không chọn A (BR-03, T01-3) |
| AC3 | Serum có biến thể 30 ml, 50 ml | Tạo sản phẩm | Dung tích là biến thể; không bắt buộc size / màu |

### M04 Mua hàng

**US-PUR-01 — Đặt hàng nhà cung cấp** · Mức 1 ◻ · UC-06
> Là quản lý, tôi muốn tạo đơn đặt hàng gửi nhà cung cấp, để theo dõi hàng sẽ về và nhận hàng đúng đơn.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | NCC và SKU đã có | Tạo đơn 200 serum C giá 80.000đ, gửi NCC | Đơn *Đã gửi*; **tồn không tăng** |
| AC2 | SKU chưa có | Đặt hàng mẫu mới | Phải tạo SKU trước (E-11) |
| AC3 | Đơn đã gửi | Nhân viên kho mở | Thấy SL đặt còn lại để chuẩn bị nhận |

**US-PUR-02 — Nhận hàng theo đơn đặt** · Mức 1 ◻ · ★ UC-07
> Là nhân viên kho, tôi muốn nhận hàng theo đơn đặt và ghi thiếu / hỏng, để chỉ số thực nhập vào kho.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn đặt 200 serum | Nhận 195, từ chối 3 chai móp, Quản lý xác nhận | Tồn +192; đơn *Nhận một phần*; SL đặt vẫn 200 (BR-23, BR-25, T03-1) |
| AC2 | 10 chai trong đó 4 chai lô đã hết hạn | Gửi phiếu | 4 chai tự vào SL từ chối lý do "hết hạn", không chọn "nhận" được; nhập kho 6 (BR-29) |
| AC3 | Lô còn 59 ngày, ngưỡng nhận 60 | Gửi phiếu | Quản lý phải quyết nhận / từ chối dòng này (BR-26) |
| AC4 | Phiếu đã xác nhận | Ai đó sửa số lượng | Không cho sửa (BR-27) |

### M05 Kho

**US-INV-01 — Phiếu nhập hàng (xác nhận, giá vốn)** · Mức 1 ◻ · ★ UC-07
> Là quản lý, tôi muốn xác nhận phiếu nhận để tăng tồn và cập nhật giá vốn, để giá vốn và lợi nhuận đúng thực tế.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đang có 10 sp × 80.000đ | Xác nhận phiếu 5 sp × 110.000đ | Giá vốn bình quân = **90.000đ** (T03-5) |
| AC2 | Giá trên phiếu giao khác giá đặt | Xác nhận | Dòng được đánh dấu lệch giá; không chặn (BR-27) |
| AC3 | Phiếu không có đơn đặt | Kho gửi phiếu | Chỉ xác nhận được sau khi Quản lý duyệt kèm lý do (BR-28) |

**US-INV-02 — Tồn theo biến thể / lô, tồn thực và khả dụng** · Mức 1 ✅ · UC-08
> Là quản lý, tôi muốn xem tồn từng biến thể / lô và phần đang giữ cho đơn online, để biết chính xác còn bán được bao nhiêu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Áo đen M: tồn thực 5, giữ 3 | Mở màn tồn | Hiện tồn khả dụng **2** (BR-06) |
| AC2 | Có 2 thỏi son ở vị trí Tester | Xem tồn khả dụng | Tester không cộng vào (BR-21) |
| AC3 | Lọc theo nhóm "Son", chi nhánh 1 | Áp bộ lọc | Chỉ hiện SKU khớp |

**US-INV-03 — Cảnh báo sắp hết hàng, lô cận hạn** · Mức 1 ◻ · UC-08
> Là quản lý, tôi muốn được báo khi hàng dưới mức tối thiểu hoặc lô còn dưới 60 ngày hạn dùng, để kịp đặt hàng hoặc đẩy bán.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Lô serum HSD còn 59 ngày | Mở dashboard | Lô hiện trong "Cận hạn" (BR-04) |
| AC2 | SKU mức tối thiểu 5, tồn khả dụng 4 | Mở dashboard | SKU hiện trong "Sắp hết" |
| AC3 | Chủ đổi ngưỡng cận hạn thành 90 ngày | Mở dashboard | Danh sách tính theo 90 ngày |

### M06 Khách hàng

**US-CUS-01 — Khách hàng, lịch sử mua** · Mức 1 ◻ · UC-11
> Là thu ngân, tôi muốn tìm khách theo SĐT và xem lịch sử mua, để tư vấn đúng nhu cầu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | SĐT 0901xxx đã có | Tạo khách mới cùng SĐT | Không lưu, mở khách cũ |
| AC2 | Khách có 3 đơn | Mở hồ sơ | Tổng chi tiêu, số đơn tự tính đúng |
| AC3 | Khách không cho SĐT | Bán tại quầy | Vẫn bán được (khách lẻ) |

### M07 Bán tại quầy

**US-POS-01 — Màn bán tại quầy** · Mức 1 ✅ · ★ UC-09
> Là thu ngân, tôi muốn quét / tìm hàng, thêm vào giỏ, giữ nhiều đơn chờ, để bán nhanh dưới 60 giây một đơn.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Máy **chưa** có ca thu ngân mở | Mở màn bán | Chặn, nút "Mở ca thu ngân" (BR-07, T01-1) |
| AC2 | Áo đen M: tồn khả dụng 2 | Thêm 3 cái vào giỏ | Chỉ cho tối đa 2, báo số còn bán được (BR-06, T01-2) |
| AC3 | Đang có 5 đơn chờ | Giữ thêm đơn thứ 6 | Không cho; báo tối đa 5 |
| AC4 | 600 SKU | Gõ 3 ký tự tên | Kết quả hiện < 300 ms |

**US-POS-02 — Giảm giá, duyệt khi vượt ngưỡng** · Mức 1 ✅ · UC-10
> Là thu ngân, tôi muốn giảm giá theo dòng hoặc đơn, và Quản lý duyệt khi vượt ngưỡng, để kiểm soát giảm giá mà vẫn bán nhanh.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn 1.000.000đ, ngưỡng 10% | Giảm 100.000đ | Không cần duyệt (10% không > 10%) |
| AC2 | Đơn 1.000.000đ | Giảm 120.000đ | Cần Quản lý nhập PIN (BR-08, T01-4) |
| AC3 | Đã duyệt giảm 120.000đ cho đơn 1.000.000đ | Khách bớt món còn 800.000đ, vẫn giảm 120.000đ | Phê duyệt cũ mất hiệu lực, 15% → duyệt lại (D-034, T01-9) |

**US-POS-03 — Thanh toán và in hóa đơn** · Mức 1 ✅ · ★ UC-09
> Là thu ngân, tôi muốn thu tiền mặt, chuyển khoản, thẻ hoặc ví và in hóa đơn, để thanh toán khớp với két.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn 800.000đ | Khách đưa 1.000.000đ tiền mặt | Thối 200.000đ; 800.000đ gắn ca và cộng vào tiền két dự kiến; đơn chỉ có một cách trả (BR-39, T01-8) |
| AC2 | QR đã hiện, tiền chưa báo có | Thu ngân bấm hoàn tất | Không hoàn tất; chưa trừ tồn, chưa ghi doanh số (T01-6) |
| AC3 | Thanh toán đủ | Hoàn tất | In hóa đơn K80 có mã vạch; tồn trừ đúng SKU / lô |
| AC4 | Đơn 800.000đ, khách chọn thẻ | Máy quẹt báo thẻ bị từ chối | Chưa hoàn tất, chưa trừ tồn; khách thử lại hoặc đổi cách trả (T01-10) |

**US-POS-04 — Gắn nhân viên tư vấn** · Mức 1 ✅ · ★ UC-09
> Là thu ngân, tôi muốn chọn nhân viên tư vấn trên đơn, để hoa hồng tính đúng người.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy đăng nhập bán hàng | Tạo đơn | Người tư vấn mặc định là Vy |
| AC2 | Khách được Mai (NV bán hàng, giả lập) tư vấn | Vy đổi người tư vấn thành Mai trước thanh toán | Doanh số đơn ghi cho Mai (BR-11) |
| AC3 | Đơn đã thanh toán | Đổi người tư vấn | Không cho đổi trên màn bán hàng |

### M08 Đơn online

**US-ORD-01 — Tạo đơn online, giữ tồn** · Mức 1 ◻ · ★ UC-12
> Là nhân viên bán hàng, tôi muốn tạo đơn từ Facebook / Zalo và giữ tồn ngay, để không sót đơn và không bán trùng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Son 02: tồn thực 10, giữ 0 | Tạo đơn 3 thỏi | Đơn *Mới*; giữ 3; khả dụng 7; tồn thực 10 |
| AC2 | Tồn khả dụng 2 | Tạo đơn 3 | Không tạo, không giữ (T02-1) |
| AC3 | Đơn đủ thông tin | Lưu | Có kênh, khách, địa chỉ, phí ship, COD / chuyển khoản, người chốt đơn (mặc định người tạo) |

**US-ORD-02 — Trạng thái đơn online** · Mức 1 ◻ · ★ UC-12
> Là nhân viên kho, tôi muốn cập nhật đơn từ Mới tới Hoàn thành, để cả cửa hàng thấy đơn đang ở đâu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn giữ 3, đang *Đóng gói* | Khách hủy | Đơn *Hủy*; giữ về 0 (T02-2) |
| AC2 | Đơn *Đóng gói* | Bàn giao, nhập mã vận đơn | *Đang giao*; tồn thực −3 và giữ −3 trong một lần ghi |
| AC3 | Đơn *Đang giao* 350.000đ + ship 30.000đ | Giao thành công | *Hoàn thành*; doanh thu 350.000đ ghi cho người chốt đơn (BR-16) |
| AC4 | Đơn *Hoàn hàng*, hàng về đủ 3 còn bán được | Kho nhập hoàn | Tồn thực +3; không phát sinh hoa hồng |

### M09 Ca thu ngân

**US-CSH-01 — Mở / đóng ca thu ngân, kiểm tra lệch két** · Mức 1 ✅ · UC-13, ★ UC-14, UC-15
> Là thu ngân, tôi muốn mở ca với tiền đầu ca và đóng ca đối chiếu tiền, để mọi chênh lệch gắn với đúng ca và người; là quản lý, tôi muốn đối chiếu két lệch từ nhiều nguồn rồi mới chốt, để kết luận đúng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy chưa chấm vào ca làm hôm nay | Bấm Mở ca thu ngân | Từ chối "chưa vào ca làm" (BR-07, D-040, T06-11) |
| AC2 | Máy đang có ca mở | Người khác bấm Mở ca | Từ chối; phải đóng ca cũ trước (T06-6) |
| AC3 | Dự kiến 1.800.000đ | Đếm 1.750.000đ | Thiếu 50.000đ: bắt buộc lý do rồi đóng ngay; tạo hồ sơ Chờ kiểm tra; **không trừ lương** (BR-15, BR-20, T06-2) |
| AC4 | Dự kiến 1.800.000đ | Đếm 1.590.000đ | Thiếu 210.000đ: vẫn đóng ngay, không cần PIN Quản lý; Quản lý nhận thông báo ngay vì quá 200.000đ (T06-4) |
| AC5 | Dự kiến 1.800.000đ | Đếm 2.010.000đ | Thừa 210.000đ: đóng ngay, tạo hồ sơ Chờ kiểm tra; chưa ghi thu khác cho tới khi chốt (T06-5) |
| AC6 | Quản lý mở hồ sơ thiếu 50.000đ của ca Chiều | Xem bảng đối chiếu | Thấy từng nguồn: đầu ca, hóa đơn tiền mặt, chuyển khoản, trả và hủy, thu chi khác, đếm lại két, camera; số máy ghi điền sẵn |
| AC7 | Chưa xem xong camera | Bấm Lưu tạm | Trạng thái Đang kiểm tra; mở lại thấy kết quả đã ghi |
| AC8 | Đủ căn cứ | Chọn kết luận, ghi chú, bấm Chốt | Trạng thái Đã chốt, lưu người và giờ chốt; bảng lương không đổi (BR-20, T06-10) |
| AC9 | Quản lý là người đứng ca đó | Bấm Chốt | Không cho; phải là người khác chốt (T06-13) |
| AC10 | Hồ sơ thừa 210.000đ | Chốt "Không rõ, ghi vào thu khác" | Ghi thu khác của cửa hàng 210.000đ (T06-12) |
| AC11 | Hồ sơ đã chốt | Bấm Mở lại | Bắt buộc lý do; giữ cả hai lần chốt (T06-14) |
| AC12 | Đang ở bước Để tiền lại két | Nhập 993.000đ | Trong mức 950.000đ – 1.050.000đ, đi tiếp được; ca sau thấy tiền đầu ca gợi ý 993.000đ (BR-40, T06-15) |
| AC13 | Trong két chỉ còn 593.000đ | Bấm Tiếp | Không đi tiếp; Quản lý nhập PIN, bỏ thêm 407.000đ hoặc để 593.000đ kèm lý do (BR-40, T06-16) |

### M10 Ca làm

**US-SHF-01 — Danh mục ca mẫu** · Mức 1 ✅ · UC-16
> Là quản lý, tôi muốn khai báo hai ca chính Sáng / Chiều, số người cần mỗi ca và các ca ngắn cho người làm bán thời gian, để xếp lịch có căn cứ.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Form ca mẫu | Giờ bắt đầu 14:45, kết thúc 06:45 cùng ngày | Không lưu (bắt đầu < kết thúc) |
| AC2 | Form ca mẫu | Định mức 0 người | Không lưu (≥ 1) |
| AC3 | Ca Sáng 06:45–14:45, định mức 2 | Lưu | Dùng được ở lưới xếp lịch |
| AC4 | Ca ngắn 18:45–21:45 (3 tiếng) | Lưu | Không lưu; ca ngắn dài 4–8 tiếng (BR-34) |

**US-SHF-02 — Xếp ca tuần** · Mức 1 ✅ · ★ UC-17
> Là quản lý, tôi muốn xếp lịch tuần trên lưới nhân viên × ngày và công bố, để mọi người biết lịch mới nhất.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Ca Chiều định mức 2, đã xếp 1 | Xem lưới | Ô ca hiện cảnh báo thiếu 1 (T04-1) |
| AC2 | Còn ca thiếu người | Công bố không nhập lý do | Không công bố được; có lý do thì công bố, cảnh báo vẫn hiện (BR-30, T04-6) |
| AC3 | Vy đã có ca Chiều thứ Hai | Xếp thêm ca Tối 18:45–22:45 thứ Hai | Chặn (trùng giờ) |
| AC4 | Lịch tuần trước | Sao chép sang tuần mới và sửa | Thay đổi chỉ áp dụng tuần mới (T04-4) |
| AC5 | Linh bán thời gian, rảnh 17:00–22:45 thứ Bảy | Xếp Linh 18:45–21:45 | Không lưu, báo mới 3 tiếng, tối thiểu 4 tiếng (BR-34, T04-7) |
| AC6 | Như AC5 | Xếp Linh 16:45–22:45 | Cảnh báo ngoài giờ rảnh; Quản lý xác nhận thì lưu (BR-34, T04-8) |
| AC7 | Ca Chiều thứ Bảy định mức 4; 3 người cả ca, Long làm 14:45–18:45 | Xem lưới | Báo thiếu 1 người từ 18:45 đến 22:45 (BR-35, T04-9) |

**US-SHF-03 — Đăng ký ca rảnh, xem lịch (app)** · Mức 1 ✅ · UC-18
> Là nhân viên bán thời gian, tôi muốn đăng ký ca rảnh và xem lịch của mình trên app, để không phải nhắn qua Zalo.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đăng ký mở từ thứ Hai tới hết thứ Bảy | Vy chọn ca Sáng thứ Hai, nhập giờ riêng 13:00–19:00 thứ Ba | Lưu; Quản lý thấy trên lưới |
| AC2 | Đã qua hạn | Vy sửa đăng ký | Không cho sửa |
| AC3 | Lịch đã công bố | Vy mở app | Thấy ca của mình; không sửa được |
| AC4 | Form giờ riêng | Vy nhập 13:00–15:30 | Không lưu; mỗi ngày cần rảnh ít nhất 4 tiếng (BR-34) |

### M11 Chấm công

**US-ATT-01 — Vào / ra ca tại máy quầy** · Mức 1 ✅ · ★ UC-19
> Là nhân viên, tôi muốn chấm công bằng mã PIN ở máy quầy của cửa hàng, để không phải ghi sổ.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Không có ca được phân hôm nay | Bấm Vào ca | Từ chối (BR-31, T05-10) |
| AC2 | Máy quầy đã đăng ký, Vy có ca | Nhập đúng PIN | Hợp lệ; lượt chấm có ảnh webcam (T05-4) |
| AC3 | Vy mở app điện thoại | Tìm chức năng chấm công | Không có; sai PIN 5 lần ở máy quầy thì khóa PIN 15 phút (T05-5) |
| AC4 | Ca 06:45 | Bấm Vào ca 06:14 | Từ chối: sớm hơn 30 phút (T05-1) |
| AC5 | Vy còn ca thu ngân đang mở | Bấm Ra ca | Chưa ghi giờ ra, nhắc đóng két trước; Quản lý nhập PIN nhận bàn giao thì cho ra (BR-36, D-054, T05-14) |

**US-ATT-02 — Tính đi muộn, về sớm, giờ công** · Mức 1 ✅ · ★ UC-19
> Là quản lý, tôi muốn hệ thống tự tính đi muộn và giờ công theo ca, để không phải cộng sổ cuối tháng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Ca 06:45–14:45, ân hạn 5 phút | Vào 06:50, ra 14:45 | Không muộn; 480 phút (T05-3) |
| AC2 | Như trên | Vào 06:51 | Muộn 6 phút; công từ 06:51 |
| AC3 | Như trên | Vào 06:45, ra 15:05, không có làm thêm đã duyệt | Công tính tới 14:45 (T05-8) |
| AC4 | Lần muộn thứ 3 trong tháng | Vào ca muộn | Quản lý nhận cảnh báo; **không** có khoản trừ tiền (BR-18, C-01) |

**US-ATT-03 — Yêu cầu chỉnh công** · Mức 1 ✅ · UC-20, ★ UC-21
> Là nhân viên, tôi muốn gửi yêu cầu khi quên chấm công, để giờ công được sửa có duyệt và có dấu vết.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy quên Ra ca 10/12 | Gửi yêu cầu giờ ra 14:45, Quản lý duyệt | Giờ ra 14:45; công tính lại; lịch sử lưu "trống → 14:45", người duyệt (T05-11) |
| AC2 | Như trên | Quản lý từ chối kèm lý do | Ca vẫn thiếu giờ ra; Vy thấy lý do (T05-12) |
| AC3 | Ca thuộc kỳ đã chốt | Gửi yêu cầu | Không nhận (BR-32, T05-13) |
| AC4 | Anh Huy (Quản lý) gửi yêu cầu của mình | Mở danh sách duyệt | Anh Huy không duyệt được yêu cầu của chính mình (Q4) |

**US-ATT-05 — Bảng công tháng, chốt công** · Mức 1 ✅ · UC-22
> Là quản lý, tôi muốn xem bảng công tháng và chốt, để tính lương từ dữ liệu đã khóa.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Còn 1 yêu cầu chỉnh công Chờ duyệt | Bấm Chốt công | Không chốt; liệt kê việc tồn (T08-1) |
| AC2 | Không còn việc tồn | Chốt công | Kỳ công khóa; không nhận chỉnh công nữa (BR-32) |
| AC3 | Đã chốt, bảng lương chưa khóa | Quản lý mở lại chốt | Được, có ghi nhật ký (BR-32) |

### M12 Công việc

**US-TSK-01 — Giao việc theo tuần cho từng người** · Mức 1 ◻ · UC-23, UC-24
> Là quản lý, tôi muốn giao việc cho từng người theo lịch tuần, để mỗi người vào ca là biết việc của mình.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Lịch tuần 28/12 đã công bố; Vy ca Sáng thứ Ba | Bấm ô của Vy ngày thứ Ba, thêm 3 việc, lưu | Ô hiện "Sáng · 3 việc"; Vy nhận thông báo (T07-1) |
| AC2 | Ca Sáng có Vy và Minh | Mở W-04 | Hai danh sách riêng, Vy 3 việc, Minh 4 việc (BR-33, T07-3) |
| AC3 | Việc "Kiểm tester kem nền" của Vy | Minh nhập PIN để tích | Không cho; nhờ Quản lý đổi người (T07-10) |
| AC4 | Việc "Dọn phòng thử đồ" cần ảnh | Tích không có ảnh | Không cho tích; mỗi việc lưu thời điểm và ảnh (T07-5) |
| AC5 | Lịch tuần 04/01 chưa công bố | Mở Giao việc theo tuần | Báo chưa có lịch, có nút mở lịch tuần (T07-4) |
| AC6 | Vy có 3 việc thứ Năm, sau đó đổi ca cho Long | Lịch được sửa | 3 việc thành "chưa có người làm", Quản lý được báo (T07-11) |

**US-TSK-02 — Giao thêm, sửa và xử lý việc dở** · Mức 1 ◻ · UC-24
> Là quản lý, tôi muốn giao thêm và sửa việc bất cứ lúc nào, để theo kịp việc phát sinh trong ngày.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đang giữa ca | Giao việc cho Tân hạn 17:00 | Việc hiện trên app của Tân, có thông báo |
| AC2 | Quá 17:00 chưa xong | Mở danh sách | Việc đổi màu đỏ "Quá hạn" |
| AC3 | Việc yêu cầu ảnh | Tân bấm Xong | Bắt buộc đính ảnh |
| AC4 | Việc đang giao cho Vy | Đổi sang Minh, dời hạn | Cả Vy và Minh nhận thông báo (T07-12) |
| AC5 | Hết ca còn 1 việc chưa tích | Mở Việc dở | Chọn Giao lại, Dời ngày hoặc Bỏ; không trừ lương (T07-6) |

### M13 Lương

**US-PAY-01 — Chính sách lương** · Mức 1 ✅ · UC-25
> Là chủ cửa hàng, tôi muốn cài lương theo giờ / ngày / tháng, phụ cấp, % hoa hồng, để hệ thống tính lương đúng thỏa thuận.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy bán thời gian | Chủ đặt 30.000đ/giờ hiệu lực từ 01/12 | Lương tháng 12 của Vy dùng mức này |
| AC2 | Màn chính sách | Tìm khoản "phạt" | Không có loại khoản phạt (C-01) |
| AC3 | Hệ số làm thêm ngày thường | Chủ nhập 120% | Không lưu: tối thiểu 150% (BR-17) |
| AC4 | Thưởng chuyên cần | Mở chính sách mới | Mặc định tắt, 0đ (BR-19) |

**US-PAY-02 — Tạm ứng** · Mức 1 ◻ · UC-26
> Là nhân viên, tôi muốn xin tạm ứng trên app, để không phải hỏi trực tiếp.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Công đến 15/12 = 1.200.000đ, chưa ứng | Xin 700.000đ | Từ chối: trần 600.000đ (BR-13) |
| AC2 | Đã ứng 400.000đ | Xin 300.000đ | Từ chối: tối đa còn 200.000đ (cộng dồn, D-042) |
| AC3 | Xin 200.000đ hợp lệ | Chủ duyệt | Khoản vào mục khấu trừ tạm ứng của kỳ |

**US-PAY-03 — Tính, duyệt và khóa bảng lương** · Mức 1 ✅ · ★ UC-27
> Là chủ cửa hàng, tôi muốn bảng lương tự tính từ công và doanh số rồi duyệt, để tính lương dưới 1 giờ mỗi tháng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Dữ liệu ví dụ T08-2 | Tính bảng lương | Thực nhận **2.465.000đ** = công + làm thêm + phụ cấp + hoa hồng + thưởng − tạm ứng (BR-12) |
| AC2 | Lương thực trả 3.000.000đ | Chủ nhập bồi thường 1.000.000đ có biên bản | Chặn: vượt 30% (900.000đ) (BR-22, T08-4) |
| AC3 | Hoa hồng kỳ 20.000đ, trả hàng giảm 45.000đ | Tính | Hoa hồng = 0; không trừ vào lương công (BR-11, T08-5) |
| AC4 | Bảng đã khóa | Sửa một dòng | Không cho; điều chỉnh ở kỳ sau (BR-14) |

**US-PAY-04 — Phiếu lương trên app** · Mức 1 ✅ · UC-28
> Là nhân viên, tôi muốn xem phiếu lương chi tiết và phản hồi nếu sai, để hiểu mình được trả thế nào.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Phiếu tháng 12 phát hành | Vy mở | Thấy công, doanh số, hoa hồng, từng khoản của **mình** |
| AC2 | Vy | Mở phiếu của nhân viên khác | Không xem được (T08-10) |
| AC3 | Vy thấy thiếu thưởng | Gửi phản hồi | Chủ nhận thông báo; trả lời trên app; nếu sai thật → điều chỉnh kỳ sau (T08-7) |

### M14 Báo cáo

**US-RPT-01 — Dashboard bán hàng** · Mức 1 ✅ · UC-29
> Là chủ cửa hàng, tôi muốn xem doanh thu theo ngày / kênh, số đơn, top sản phẩm, để biết cửa hàng bán thế nào.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Ngày có 12 đơn quầy + 3 đơn online Hoàn thành | Xem hôm nay | Doanh thu = tổng đơn đã thanh toán / Hoàn thành; tách theo kênh |
| AC2 | Đơn online còn *Đang giao* | Xem doanh thu | Chưa tính (BR-16, A-01) |
| AC3 | Chọn khoảng 01–15/12 | Lọc | Số liệu khớp tổng các đơn trong khoảng |

**US-RPT-02 — Doanh số theo nhân viên, chi phí lương** · Mức 1 ◻ · UC-29
> Là chủ cửa hàng, tôi muốn so doanh số từng nhân viên với chi phí lương, để đánh giá hiệu quả.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Tháng 12 đã khóa lương | Xem báo cáo | Tỷ lệ chi phí lương / doanh thu theo tháng |
| AC2 | Vy | Mở báo cáo doanh số | Chỉ thấy doanh số của mình (DOC-16) |
| AC3 | Quản lý | Mở chi phí lương | Không thấy (đề xuất PO-14) |

**US-RPT-04 — Dashboard rút gọn trên app chủ** · Mức 1 ◻ · UC-29
> Là chủ cửa hàng, tôi muốn xem doanh thu hôm nay trên điện thoại, để nắm tình hình khi không ở cửa hàng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Chủ đăng nhập app | Mở trang chủ | Thấy doanh thu hôm nay, số đơn, ca thu ngân đang mở |
| AC2 | Có ca lệch két chờ kiểm tra | Mở trang chủ | Hiện số ca chờ |
| AC3 | Lô cận hạn mới | Mở trang chủ | Hiện số cảnh báo kho |

## 4. Tổng hợp

| Phân hệ | Story | Mức 1 ✅ | AC |
|---|---|---|---|
| M01 Nền tảng | 4 | 4 | 12 |
| M02 Nhân sự | 1 | 1 | 3 |
| M03 Hàng hóa | 3 | 3 | 9 |
| M04 Mua hàng | 2 | 0 | 7 |
| M05 Kho | 3 | 1 | 9 |
| M06 Khách hàng | 1 | 0 | 3 |
| M07 Bán tại quầy | 4 | 4 | 14 |
| M08 Đơn online | 2 | 0 | 7 |
| M09 Ca thu ngân | 1 | 1 | 13 |
| M10 Ca làm | 3 | 3 | 15 |
| M11 Chấm công | 4 | 4 | 16 |
| M12 Công việc | 2 | 0 | 11 |
| M13 Lương | 4 | 3 | 14 |
| M14 Báo cáo | 3 | 1 | 9 |
| **Tổng** | **37** | **25** | **142** |

**Mức 1 (25 story)** là lát cắt xương sống: đăng nhập → hàng hóa → bán tại quầy + ca thu ngân → ca làm, chấm công → lương → dashboard. Mua hàng, đơn online, giao việc, tạm ứng, báo cáo sâu thuộc Mức 2 nhưng vẫn là Must. Phân lát này là **đề xuất** theo replan D-043 mục 1; PO chốt khi lập backlog (T030).

## 5. Việc cần làm theo

- ~~Sửa Excel sheet *Tính năng* dòng PAY-01, PAY-03 (mục 2)~~ → đã sửa 16/12.
- T030 Backlog: mỗi story thành một issue GitHub, gắn story point.
- DOC-40 Test case: mỗi AC ít nhất một test case.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 37 user story, AC Given / When / Then, đánh dấu Mức 1, hình 36 | BA (Claude) |
| v1.1 | 16/12/2026 | D-044: US-ATT-01 chấm công tại máy quầy bằng PIN + ảnh webcam (AC2, AC3); US-SYS-03 AC1 đăng ký máy chấm công | BA (Claude) |
| v1.2 | 22/12/2026 | US-CSH-01: đóng ca lệch không cần PIN Quản lý, thêm AC6 → AC11 kiểm tra và chốt lệch két (D-056); US-TSK-01, US-TSK-02 viết lại thành giao việc cho từng người (D-055). 133 AC | BA (Claude) |
| v1.3 | 22/12/2026 | US-ATT-01 thêm AC5: đóng két trước khi chấm ra (BR-36, D-054). Ghi mã BR-34, BR-35 vào AC của US-SHF-02, US-SHF-03. Đếm lại tổng: 139 AC (v1.2 ghi 133 vì cộng thiếu 5 AC của M10) | BA (Claude) |
| v1.4 | 23/12/2026 | US-POS-03: bỏ trả kết hợp, thêm AC4 thẻ (D-061). US-CSH-01: thêm AC12, AC13 để tiền lại két (D-062). 142 AC | BA (Claude) |
