# DOC-15 — User Stories + Acceptance Criteria

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-15 |
| Phiên bản | v1.8 |
| Ngày cập nhật | 24/12/2026 (D-065 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** 46 user story, 183 tiêu chí nghiệm thu dạng Given / When / Then: 36 story Must, đổi trả tại quầy và 9 story website. US-ORD-01 đã bỏ (D-066) |
| Nguồn | DOC-12 v1.9 (quy tắc), DOC-13 / DOC-14 (use case), DOC-16 (quyền), DOC-09 (kịch bản kiểm thử), Excel sheet *Tính năng* |
| Dùng cho | Product Backlog DOC-34 (T030), test case DOC-40, code từ 25/12 |
| Người soạn | PO |

## 1. Đọc tài liệu này thế nào

**User story** nói *ai cần gì và để làm gì*: "Là **vai trò**, tôi muốn **việc**, để **lợi ích**". Nó ngắn, để cả nhóm hiểu cùng một nhu cầu.

**Tiêu chí nghiệm thu (AC)** nói *thế nào là xong*. Mỗi AC viết theo **Given / When / Then**:
- **Given** (Cho trước): trạng thái ban đầu, dữ liệu có sẵn.
- **When** (Khi): người dùng làm gì.
- **Then** (Thì): hệ thống phải phản hồi thế nào — kiểm tra được bằng mắt hoặc bằng test.

Ví dụ: *Given* ca Sáng bắt đầu 06:45, ân hạn 5 phút · *When* Vy bấm Vào ca lúc 06:51 · *Then* lượt chấm ghi muộn 6 phút, giờ công tính từ 06:51. Nếu phần mềm làm đúng như vậy thì AC đạt.

Số liệu trong AC là **giả lập** để kiểm thử, không phải chính sách thật của cửa hàng.

![Phân bố user story](images/fig-36-user-story-map.svg)

*Hình 36 — 46 user story theo phân hệ. Ô xanh đậm là luồng xương sống Mức 1 (D-043), làm trước.*

## 2. Sửa so với Excel

Sheet *Tính năng* trong Excel còn hai chỗ lệch với DOC-12 v1.4. User story dưới đây theo DOC-12; Excel cần sửa cùng (mục 5):

| Mã | Excel ghi | Đúng theo DOC-12 |
|---|---|---|
| PAY-01 | "% hoa hồng, **mức phạt**" | Không có mức phạt (C-01, BR-12) |
| PAY-03 | "… + thưởng **− phạt** − tạm ứng" | "… + thưởng − khấu trừ hợp lệ (tạm ứng, bồi thường có biên bản ≤ 30%)" (BR-12, BR-22) |

## 3. User stories

Ký hiệu cột **Mức 1**: ✅ thuộc luồng xương sống phải chạy end-to-end trước 12/01/2027 (D-043); ◻ làm sau trong Mức 2; 🌐 website và đổi trả, làm 03/01 → 11/01/2027 (D-074).

### M01 Nền tảng

**US-SYS-01 — Đăng nhập, đổi / quên mật khẩu** · Mức 1 ✅ · UC-01
> Là nhân viên, tôi muốn đăng nhập bằng tài khoản riêng trên web và app, để chỉ thấy dữ liệu và việc của mình.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Tài khoản đang hoạt động | Nhập đúng SĐT / email + mật khẩu | Vào trang chủ theo vai trò |
| AC2 | Đã nhập sai 4 lần liên tiếp | Nhập sai lần thứ 5 | Tài khoản khóa tạm 15 phút, báo rõ thời gian mở lại |
| AC3 | Quên mật khẩu, hồ sơ có email | Nhập email, nhận mã 6 số qua email, nhập đúng mã trong 5 phút | Được đặt mật khẩu mới; mật khẩu lưu dạng băm, không lưu bản rõ (D-072) |
| AC4 | Email không có trong hệ thống | Bấm Gửi mã | Hiện cùng câu thông báo như email đúng, không cho biết email có tồn tại hay không |
| AC5 | Vy đang đăng nhập app | Vào Tôi → Đổi mật khẩu, nhập mật khẩu đang dùng và mật khẩu mới | Đúng mật khẩu đang dùng thì đổi được, mật khẩu cũ hết dùng. Sai thì không đổi, và tính vào 5 lần sai ở AC2 (D-088) |

**US-SYS-02 — Vai trò và phân quyền theo chi nhánh** · Mức 1 ✅ · UC-02 · DOC-16
> Là chủ cửa hàng, tôi muốn gán vai trò theo chi nhánh cho từng người, để mỗi người chỉ làm đúng việc của mình.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | 3 vai trò Chủ, Quản lý, Nhân viên (D-068) | Chủ gán Vy vai trò Nhân viên ở cửa hàng 1 | Vy có đúng quyền cột Nhân viên trong DOC-16 tại cửa hàng 1 |
| AC2 | Anh Huy là Quản lý cửa hàng 1 | Mở dữ liệu cửa hàng 2 | Không thấy; Quản lý chỉ thấy nơi mình phụ trách, Chủ thấy tất cả (Q2) |
| AC3 | Vy đăng nhập | Gọi trực tiếp API xem phiếu lương của nhân viên khác | Server trả lỗi không có quyền (Q1); không lộ dữ liệu |

**US-SYS-03 — Cửa hàng, chi nhánh, cài đặt chung** · Mức 1 ✅ · UC-03
> Là chủ cửa hàng, tôi muốn khai báo chi nhánh, đăng ký máy chấm công và các ngưỡng nghiệp vụ, để hệ thống áp quy tắc đúng với cửa hàng tôi.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Chi nhánh mới, đang đứng ở máy tính quầy | Chủ bấm "Đăng ký máy này làm máy chấm công" | Máy được lưu vào danh sách máy chấm công của chi nhánh; chỉ máy này hiện chức năng chấm công (BR-09, D-044) |
| AC2 | Ngưỡng giảm giá đang 10% | Chủ đổi thành 8% | Đơn mới áp 8%; nhật ký ghi người đổi, giá trị cũ → mới |
| AC3 | Màn cài đặt | Xem danh sách ngưỡng | Có đủ: giảm giá (BR-08), cận hạn 60 ngày (BR-04), ngưỡng nhận HSD (BR-26), báo gấp khi lệch két 200.000đ (BR-15), tiền để lại két 1.000.000đ và mức lệch cho phép 50.000đ (BR-40), ân hạn 5 phút (BR-10), số lần muộn cảnh báo (BR-18) |
| AC4 | Chủ thêm nơi loại "Kho tổng" | Mở máy quầy ở kho tổng | Chấm công được, không có Bán hàng và ca thu ngân (BR-42) |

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
| AC1 | Form thêm nhân viên | Bỏ trống họ tên, SĐT, email, vai trò, nơi làm việc chính hoặc loại hình | Không lưu, báo trường thiếu |
| AC2 | Nhân viên nghỉ việc | Quản lý đặt trạng thái "Ngừng làm việc" | Tài khoản bị khóa; lịch sử công, lương vẫn giữ |
| AC3 | Quản lý xem hồ sơ | Mở mục mức lương | Không thấy, chỉ Chủ xem được (D-070) |

Quản lý tự thêm người mới ở nơi mình phụ trách, với vai trò Nhân viên. Đặt ai làm Quản lý hoặc Chủ thì do Chủ (D-080).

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
> Là nhân viên, tôi muốn nhập mỹ phẩm theo lô có hạn dùng, để bán lô gần hết hạn trước và không bán hàng hết hạn.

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
| AC1 | NCC và SKU đã có | Tạo đơn 200 serum C giá 80.000đ, chọn nơi nhận Cửa hàng 1, gửi NCC | Đơn *Đã gửi*; **tồn không tăng** |
| AC2 | SKU chưa có | Đặt hàng mẫu mới | Phải tạo SKU trước (E-11) |
| AC3 | Đơn đã gửi | Nhân viên cửa hàng 1 mở | Thấy đơn sắp về và SL đặt; nhân viên cửa hàng 2 không thấy |

**US-PUR-02 — Nhận hàng theo đơn đặt** · Mức 1 ◻ · ★ UC-07
> Là nhân viên đang trong ca, tôi muốn nhận hàng và sửa số lượng theo số nhận được, để xong đơn ngay lúc giao.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn đặt 20 áo | Giao 18, rách 1; Vy sửa thành 17, người giao đồng ý, bấm Xác nhận | Tồn +17; đơn *Đã nhận* ngay, không chờ Quản lý; ghi tên Vy; số đặt vẫn lưu 20 (BR-23, BR-24, T03-1) |
| AC2 | 10 chai trong đó 4 chai lô đã hết hạn | Kiểm hàng | 4 chai tự vào SL từ chối lý do "hết hạn", không chọn "nhận" được; nhập kho 6 (BR-29) |
| AC3 | Lô còn 59 ngày, ngưỡng nhận 60 | Bấm Xác nhận | Hiện cảnh báo; người nhận phải chọn nhận hoặc từ chối dòng này (BR-26) |
| AC4 | Phiếu đã xác nhận | Ai đó sửa số lượng | Không cho sửa (BR-27) |
| AC5 | Đơn ghi Áo len 210.000đ, phiếu giao ghi 215.000đ | Vy nhận hàng, sau đó Quản lý sửa giá trên phiếu | Vy không thấy giá nào; giá đợt đó thành 215.000đ, phiếu có dấu lệch giá, tồn giữ nguyên (D-091) |

### M05 Kho

**US-INV-01 — Phiếu nhập hàng (xác nhận, giá vốn)** · Mức 1 ◻ · ★ UC-07
> Là chủ cửa hàng, tôi muốn mỗi áo tính lãi theo đúng giá nhập của đợt đó, để lợi nhuận đúng thực tế.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đợt 1: 10 áo × 100.000đ; đợt 2: 10 áo × 120.000đ; giá bán 200.000đ | Bán 12 áo | 10 áo đầu lãi 100.000đ mỗi áo, 2 áo sau lãi 80.000đ mỗi áo; tổng lãi **1.160.000đ** (BR-41, T03-5) |
| AC2 | Giá trên phiếu giao khác giá đặt | Xác nhận | Dòng được đánh dấu lệch giá; không chặn (BR-27) |
| AC3 | Phiếu không có đơn đặt | Xác nhận khi chưa ghi lý do | Không cho; ghi lý do thì xác nhận được ngay (BR-28) |
| AC4 | Khách trả lại 1 áo của đợt 1, còn bán được | Nhập lại kho | Áo về đợt 1 với giá vốn 100.000đ (BR-41) |

**US-INV-02 — Tồn theo biến thể / lô, tồn thực và khả dụng** · Mức 1 ✅ · UC-08
> Là quản lý, tôi muốn xem tồn từng biến thể / lô và phần đang giữ cho đơn chờ và đơn website, để biết chính xác còn bán được bao nhiêu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Áo đen M: tồn thực 5, giữ 3 | Mở màn tồn | Hiện tồn khả dụng **2** (BR-06) |
| AC2 | Có 2 thỏi son ở vị trí Tester | Xem tồn khả dụng | Tester không cộng vào (BR-21) |
| AC3 | Lọc theo nhóm "Son", cửa hàng 1 | Áp bộ lọc | Chỉ hiện SKU khớp, tồn của riêng cửa hàng 1 (BR-42) |

**US-INV-03 — Cảnh báo sắp hết hàng, lô cận hạn** · Mức 1 ◻ · UC-08
> Là quản lý, tôi muốn được báo khi hàng dưới mức tối thiểu hoặc lô còn dưới 60 ngày hạn dùng, để kịp đặt hàng hoặc đẩy bán.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Lô serum HSD còn 59 ngày | Mở dashboard | Lô hiện trong "Cận hạn" (BR-04) |
| AC2 | SKU mức tối thiểu 5, tồn khả dụng 4 | Mở dashboard | SKU hiện trong "Sắp hết" |
| AC3 | Chủ đổi ngưỡng cận hạn thành 90 ngày | Mở dashboard | Danh sách tính theo 90 ngày |

### M06 Khách hàng

**US-CUS-01 — Khách hàng, lịch sử mua** · Mức 1 ◻ · UC-11
> Là nhân viên, tôi muốn tìm khách theo SĐT và xem lịch sử mua, để tư vấn đúng nhu cầu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | SĐT 0901xxx đã có | Tạo khách mới cùng SĐT | Không lưu, mở khách cũ |
| AC2 | Khách có 3 đơn | Mở hồ sơ | Tổng chi tiêu, số đơn tự tính đúng |
| AC3 | Khách không cho SĐT | Bán tại quầy | Vẫn bán được (khách lẻ) |

### M07 Bán tại quầy

**US-POS-01 — Màn bán tại quầy** · Mức 1 ✅ · ★ UC-09
> Là nhân viên đứng quầy, tôi muốn quét / tìm hàng, thêm vào giỏ, giữ nhiều đơn chờ, để bán nhanh dưới 60 giây một đơn.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Máy **chưa** có ca thu ngân mở | Mở màn bán | Chặn, nút "Mở ca thu ngân" (BR-07, T01-1) |
| AC2 | Áo đen M: tồn khả dụng 2 | Thêm 3 cái vào giỏ | Chỉ cho tối đa 2, báo số còn bán được (BR-06, T01-2) |
| AC3 | Đang có 5 đơn chờ | Giữ thêm đơn thứ 6 | Không cho; báo tối đa 5 |
| AC4 | 600 SKU | Gõ 3 ký tự tên | Kết quả hiện < 300 ms |
| AC5 | Áo đen M còn 1 | Vy đưa áo vào đơn chờ của khách A, rồi quét áo đó cho khách B | Không bán được cho khách B; bỏ áo khỏi đơn chờ thì bán được ngay (BR-43, D-069) |

**US-POS-02 — Giảm giá, duyệt khi vượt ngưỡng** · Mức 1 ✅ · UC-10
> Là nhân viên đứng quầy, tôi muốn giảm giá theo dòng hoặc đơn, và Quản lý duyệt khi vượt ngưỡng, để kiểm soát giảm giá mà vẫn bán nhanh.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn 1.000.000đ, ngưỡng 10% | Giảm 100.000đ | Không cần duyệt (10% không > 10%) |
| AC2 | Đơn 1.000.000đ | Giảm 120.000đ | Cần Quản lý nhập PIN (BR-08, T01-4) |
| AC3 | Đã duyệt giảm 120.000đ cho đơn 1.000.000đ | Khách bớt món còn 800.000đ, vẫn giảm 120.000đ | Phê duyệt cũ mất hiệu lực, 15% → duyệt lại (D-034, T01-9) |

**US-POS-03 — Thanh toán và in hóa đơn** · Mức 1 ✅ · ★ UC-09
> Là nhân viên đứng quầy, tôi muốn thu tiền mặt, chuyển khoản, thẻ hoặc ví và in hóa đơn, để thanh toán khớp với két.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn 800.000đ | Khách đưa 1.000.000đ tiền mặt | Thối 200.000đ; 800.000đ gắn ca và cộng vào tiền két dự kiến; đơn chỉ có một cách trả (BR-39, T01-8) |
| AC2 | QR đã hiện, chưa thấy tiền vào | Vy chưa bấm Đã nhận tiền | Không hoàn tất được; chưa trừ tồn, chưa ghi doanh số (T01-6) |
| AC3 | Thanh toán đủ | Hoàn tất | In hóa đơn K80 có mã vạch; tồn trừ đúng SKU / lô |
| AC4 | Đơn 800.000đ, khách chọn thẻ | Máy quẹt báo thẻ bị từ chối | Chưa hoàn tất, chưa trừ tồn; khách thử lại hoặc đổi cách trả (T01-10) |

**US-POS-04 — Gắn nhân viên tư vấn** · Mức 1 ✅ · ★ UC-09
> Là nhân viên đứng quầy, tôi muốn chọn nhân viên tư vấn trên đơn, để hoa hồng tính đúng người.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Vy đăng nhập bán hàng | Tạo đơn | Người tư vấn mặc định là Vy |
| AC2 | Khách được Mai (NV bán hàng, giả lập) tư vấn | Vy đổi người tư vấn thành Mai trước thanh toán | Doanh số đơn ghi cho Mai (BR-11) |
| AC3 | Đơn đã thanh toán | Đổi người tư vấn | Không cho đổi trên màn bán hàng |

**US-POS-05 — Đổi trả tại quầy** · 🌐 · [returns-and-refunds.md](returns-and-refunds.md)
> Là nhân viên đứng quầy, tôi muốn trả hoặc đổi món theo hóa đơn, để khách nhận đúng tiền và kho đúng số.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Khách đưa hóa đơn mua hôm nay | Quét mã vạch hóa đơn | Hiện các món còn trả được; món mỹ phẩm đã mở nắp chỉ chọn được khi lý do là hàng lỗi (BR-05) |
| AC2 | Áo 349.000đ + Kem 289.000đ, mã 10% cho đơn từ 500.000đ | Trả kem vì đổi ý | Hoàn 225.200đ, hiện cách tính (BR-37, R-04) |
| AC3 | Áo size M cùng giá size L | Đổi M lấy L | Đổi ngay, không cần duyệt vì không phải hoàn tiền |
| AC4 | Khách trả váy 700.000đ mua hôm nay, hàng đạt chính sách | Vy nhập lý do, ngân hàng, số tài khoản, tên chủ tài khoản rồi gửi duyệt | Phiếu *Chờ duyệt*, kho cộng 1, khách nhận phiếu hẹn 3 ngày làm việc; thiếu tài khoản thì không gửi được. Hàng không đạt thì từ chối ngay, không lập phiếu (BR-38, D-085, R-12, R-14, R-17) |
| AC5 | Phiếu *Chờ duyệt* do Vy lập | Quản lý hoặc Chủ duyệt, chuyển khoản, nhập mã giao dịch | Phiếu *Hoàn tất*, tiền trong két không đổi dù lúc mua trả bằng cách nào; người lập phiếu không tự duyệt được (R-13, R-15) |

### M08 Đơn website

~~US-ORD-01 — Tạo đơn từ Facebook, Zalo~~ đã bỏ ngày 24/12/2026 (D-066). Khách tự đặt trên website ở US-WEB-02.

**US-ORD-02 — Xử lý đơn website ở kho tổng** · Mức 1 ◻ · ★ UC-12
> Là nhân viên kho tổng, tôi muốn cập nhật đơn từ Mới tới Hoàn thành, để khách và cửa hàng thấy đơn đang ở đâu.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn giữ 3, đang *Đóng gói* | Khách hủy | Đơn *Hủy*; giữ về 0 (T02-2) |
| AC2 | Đơn *Đóng gói* | Bàn giao, nhập mã vận đơn | *Đang giao*; tồn thực −3 và giữ −3 trong một lần ghi |
| AC3 | Đơn *Đang giao* 350.000đ + ship 30.000đ | Giao thành công | *Hoàn thành*; doanh thu 350.000đ vào dòng Website; không ai có hoa hồng (BR-16) |
| AC4 | Đơn *Hoàn hàng*, hàng về đủ 3 còn bán được | Nhân viên kho tổng nhập hoàn | Tồn thực +3 ở kho tổng |

### M09 Ca thu ngân

**US-CSH-01 — Mở / đóng ca thu ngân, kiểm tra lệch két** · Mức 1 ✅ · UC-13, ★ UC-14, UC-15
> Là nhân viên đứng quầy, tôi muốn mở ca với tiền đầu ca và đóng ca đối chiếu tiền, để mọi chênh lệch gắn với đúng ca và người; là quản lý, tôi muốn đối chiếu két lệch từ nhiều nguồn rồi mới chốt, để kết luận đúng.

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
| AC14 | Vy đã bấm Đóng ca, đang đếm tiền | Khách tới thanh toán ở máy đó | Máy không bán; bán lại được sau khi đóng xong và mở ca mới (BR-43, D-069) |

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
> Là nhân viên, dù làm toàn hay bán thời gian, tôi muốn đăng ký ca rảnh và xem lịch của mình trên app, để không phải nhắn qua Zalo (D-081).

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
| AC2 | Máy quầy đã đăng ký, Vy có ca | Nhập đúng PIN, thấy tên và ca của mình, bấm Vào ca | Hợp lệ; lượt chấm có ảnh webcam (T05-4). Nhập lại PIN thì xem lại được giờ vào, giờ ra (D-078) |
| AC3 | Vy mở app điện thoại | Tìm chức năng chấm công | Không có; ở máy quầy nhập sai PIN thì báo sai để nhập lại, không khóa (T05-5, D-078) |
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
| AC4 | Anh Huy (Quản lý) gửi yêu cầu của mình | Mở danh sách duyệt | Anh Huy không duyệt được; yêu cầu chuyển cho Chủ (Q4, D-070) |

**US-ATT-05 — Bảng công tháng, chốt công** · Mức 1 ✅ · UC-22
> Là quản lý, tôi muốn rà công trước rồi gửi cho từng người xác nhận; là nhân viên, tôi muốn biết mình được bao nhiêu công bất cứ lúc nào, để tính lương không sai và không phải sửa lại.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Còn 1 yêu cầu chỉnh công Chờ duyệt | Bấm Chốt công | Không chốt; liệt kê việc tồn (T08-1) |
| AC2 | Không còn việc tồn | Chốt công | Kỳ công khóa; không nhận chỉnh công nữa (BR-32) |
| AC3 | Đã chốt, bảng lương chưa khóa | Quản lý hoặc Chủ mở lại chốt, có lý do (D-095) | Được, có ghi nhật ký; người có công thay đổi phải xác nhận lại (BR-32) |
| AC4 | Vy chưa xác nhận công tháng | Quản lý bấm Chốt công | Không chốt; hiện tên Vy trong danh sách chưa xác nhận (BR-44, D-071) |
| AC5 | Anh Huy đã rà và gửi bảng công tháng 12; Vy tự nhẩm 82 giờ, bảng ghi 80 giờ | Vy mở từng ngày, thấy ngày 10/12 thiếu 2 giờ, bấm Sai, gửi chỉnh công | Yêu cầu tới Quản lý; duyệt xong bảng thành 82 giờ, Vy xem lại rồi bấm Xác nhận (BR-44) |
| AC6 | Đang giữa tháng, ngày 15/12 | Vy mở M-12 | Thấy số ngày công, giờ công tạm tính tới hôm nay và cách tính từng ngày; chưa có nút Xác nhận vì Quản lý chưa gửi bảng công (D-076) |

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
>
> Đổi mức giữa tháng thì áp từ ngày 1 tháng sau (BR-12, D-082).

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
| AC2 | Lương thực trả 3.000.000đ | Chủ nhập bồi thường 1.000.000đ có biên bản | Chỉ trừ lương 900.000đ (30%); 100.000đ còn lại hiện "Nhân viên tự nộp, chậm nhất ngày nhận lương" (BR-22, T08-4) |
| AC3 | Hoa hồng kỳ 20.000đ, trả hàng giảm 45.000đ | Tính | Hoa hồng = 0; không trừ vào lương công (BR-11, T08-5) |
| AC4 | Bảng đã khóa | Sửa một dòng | Không cho, không có nút mở lại (BR-14, D-071) |
| AC5 | Vy làm 20 ca ở cửa hàng 1 và 2 ca ở cửa hàng 2 | Tính lương | Một phiếu lương gộp cả 22 ca (D-065) |

**US-PAY-04 — Phiếu lương trên app** · Mức 1 ✅ · UC-28
> Là nhân viên, tôi muốn xem phiếu lương chi tiết và hỏi khi chưa rõ, để hiểu mình được trả thế nào.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Phiếu tháng 12 phát hành | Vy mở | Thấy công, doanh số, hoa hồng, từng khoản của **mình** |
| AC2 | Vy | Mở phiếu của nhân viên khác | Không xem được (T08-10) |
| AC3 | Vy chưa rõ một khoản | Gửi câu hỏi | Chủ nhận thông báo và trả lời trên app; bảng đã khóa không đổi (T08-7) |

### M14 Báo cáo

**US-RPT-01 — Dashboard bán hàng** · Mức 1 ✅ · UC-29
> Là chủ cửa hàng, tôi muốn xem doanh thu theo ngày, theo từng cửa hàng và website, số đơn, top sản phẩm, để biết cửa hàng bán thế nào.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Ngày có 12 đơn quầy + 3 đơn website Hoàn thành | Xem hôm nay | Doanh thu = tổng đơn đã thanh toán / Hoàn thành; mỗi cửa hàng một dòng, website một dòng riêng (D-066) |
| AC2 | Đơn website còn *Đang giao* | Xem doanh thu | Chưa tính (BR-16, A-01) |
| AC3 | Chọn khoảng 01–15/12 | Lọc | Số liệu khớp tổng các đơn trong khoảng |

**US-RPT-02 — Doanh số theo nhân viên, chi phí lương** · Mức 1 ◻ · UC-29
> Là chủ cửa hàng, tôi muốn so doanh số từng nhân viên với chi phí lương, để đánh giá hiệu quả.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Tháng 12 đã khóa lương | Xem báo cáo | Tỷ lệ chi phí lương / doanh thu theo tháng |
| AC2 | Vy | Mở báo cáo doanh số | Chỉ thấy doanh số của mình (DOC-16) |
| AC3 | Quản lý | Mở chi phí lương | Không thấy (D-070) |

**US-RPT-04 — Dashboard rút gọn trên app chủ** · Mức 1 ◻ · UC-29
> Là chủ cửa hàng, tôi muốn xem doanh thu hôm nay trên điện thoại, để nắm tình hình khi không ở cửa hàng.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Chủ đăng nhập app | Mở trang chủ | Thấy doanh thu hôm nay, số đơn, ca thu ngân đang mở |
| AC2 | Có ca lệch két chờ kiểm tra | Mở trang chủ | Hiện số ca chờ |
| AC3 | Lô cận hạn mới | Mở trang chủ | Hiện số cảnh báo kho |

### M16 Website cho khách

Quy tắc: BR-45, BR-46 (D-073). Màn S-xx: [storefront.md](../04-ui-ux/storefront.md).

**US-WEB-01 — Xem và tìm hàng** · 🌐 · S-01 → S-12
> Là khách, tôi muốn tìm hàng theo nhóm, thương hiệu hoặc từ khóa, để chọn đúng món.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Kho tổng còn 2 áo đen M, cửa hàng 1 còn 5 | Mở trang sản phẩm | Hiện còn 2, vì website chỉ bán hàng của kho tổng (BR-42) |
| AC2 | Gõ "ao so mi" không dấu | Xem gợi ý | Ra sản phẩm "Áo sơ mi" |
| AC3 | Size M đã hết | Chọn size M | Nút mua đổi thành báo khi có hàng |

**US-WEB-02 — Giỏ hàng và đặt hàng** · 🌐 · S-20, S-21, S-23
> Là khách, tôi muốn đặt hàng giao tận nơi mà không cần tài khoản, để mua nhanh.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Khách chưa đăng nhập | Điền tên, SĐT, địa chỉ, chọn COD, đặt hàng | Tạo đơn *Mới*, giữ tồn ở kho tổng, hiện mã đơn |
| AC2 | Địa chỉ ở Hà Nội và địa chỉ ở tỉnh khác | Xem phí giao | Hai mức phí khác nhau theo cài đặt; đủ mức miễn phí thì 0đ (BR-45) |
| AC3 | Đã áp một mã giảm tiền | Nhập thêm mã giảm tiền thứ hai | Không nhận; vẫn thêm được một mã freeship (BR-46) |
| AC4 | Khách đã dùng mã này ở đơn trước | Nhập lại mã | Báo mã đã dùng (BR-46) |
| AC5 | Món cuối cùng vừa có người khác đặt | Bấm Đặt hàng | Không tạo đơn, báo món hết và giữ các món còn lại trong giỏ |

**US-WEB-03 — Trả bằng chuyển khoản** · 🌐 · S-22
> Là khách, tôi muốn chuyển khoản bằng QR, để khỏi trả tiền mặt.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn chọn chuyển khoản, chưa trả | Khách khác mua món cuối cùng | Bán được cho khách khác, vì đơn chưa trả tiền không giữ hàng (BR-45) |
| AC2 | Tiền đã vào, hàng còn | Kho tổng bấm Đã nhận tiền | Đơn sang Đóng gói, tồn được giữ |
| AC3 | Tiền đã vào nhưng hàng vừa hết | Kho tổng bấm Đã nhận tiền | Đơn chuyển Hủy, chờ hoàn đủ tiền; khách nhận email báo |

**US-WEB-04 — Theo dõi và hủy đơn** · 🌐 · S-24, S-25
> Là khách, tôi muốn xem đơn đang ở đâu và hủy khi đổi ý.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Có mã đơn và SĐT đúng | Tra cứu | Thấy trạng thái và các món; sai SĐT thì không hiện đơn |
| AC2 | Đơn đang Đóng gói | Bấm Hủy đơn, chọn lý do | Đơn *Hủy*, trả tồn giữ; đã chuyển khoản thì chờ hoàn tiền |
| AC3 | Đơn *Đang giao* | Mở đơn | Không còn nút Hủy (BR-45) |

**US-WEB-05 — Tài khoản khách** · 🌐 · S-30 → S-37
> Là khách, tôi muốn có tài khoản, để xem lại đơn và địa chỉ.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Email chưa đăng ký | Đăng ký bằng email, mật khẩu, nhập mã xác nhận | Vào được tài khoản; lần sau chỉ cần email và mật khẩu (D-073) |
| AC2 | Quên mật khẩu | Nhập email, nhập mã 6 số | Đặt mật khẩu mới |
| AC3 | Tài khoản khách | Mở trang quản trị | Không vào được; tách khỏi tài khoản nhân viên |

**US-WEB-06 — Yêu cầu đổi trả** · 🌐 · S-35, W-22
> Là khách, tôi muốn gửi yêu cầu đổi trả trên website, để không phải gọi điện.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn nhận 6 ngày trước | Chọn món, lý do, gửi | Thấy trước tiền hoàn theo BR-37; phiếu *Chờ duyệt* |
| AC2 | Đơn nhận 8 ngày trước | Mở đơn | Không còn nút Đổi trả (BR-05) |
| AC3 | Hàng về kho tổng, kiểm đạt | Quản lý hoàn tiền, nhập mã giao dịch | Phiếu *Hoàn tất*; khách nhận email |

**US-WEB-07 — Đánh giá sản phẩm** · 🌐 · S-12, S-36, W-23
> Là khách, tôi muốn viết đánh giá, để người khác tham khảo.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Đơn Hoàn thành | Gửi đánh giá 5 sao | Hiện ngay trên trang sản phẩm (D-073) |
| AC2 | Bài có quảng cáo | Quản lý bấm Ẩn, ghi lý do | Bài không còn hiện; lời khách không bị sửa |
| AC3 | Khách chưa mua món đó | Mở trang sản phẩm | Không có nút viết đánh giá |

**US-WEB-08 — Đặt lịch tư vấn** · 🌐 · S-40, S-41, W-24
> Là khách, tôi muốn đặt lịch tư vấn da hoặc phối đồ, để có người đón khi tới.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Dịch vụ tư vấn da | Chọn một trong 3 cửa hàng, ngày, giờ còn trống | Tạo lịch hẹn; Quản lý cửa hàng đó thấy ở W-24 |
| AC2 | Khung 15:00 đã kín | Mở chọn giờ | 15:00 bị khóa |
| AC3 | Kho tổng | Mở danh sách nơi hẹn | Không có trong danh sách |

**US-WEB-09 — Vận hành website** · 🌐 · W-33 → W-36
> Là chủ cửa hàng, tôi muốn tự chỉnh hàng, mã giảm giá và phí giao, để không phải nhờ người khác.

| # | Given | When | Then |
|---|---|---|---|
| AC1 | Sản phẩm mới chưa có ảnh | Bật bán trên website | Không cho, báo thiếu ảnh |
| AC2 | Tạo mã giảm 10% cho đơn từ 500.000đ, hạn 31/12 | Khách dùng ngày 01/01 | Báo mã hết hạn |
| AC3 | Bấm Tạm đóng website | Khách mở trang | Hiện trang tạm đóng; đơn cũ vẫn tra cứu được |

## 4. Tổng hợp

| Phân hệ | Story | Mức 1 ✅ | AC |
|---|---|---|---|
| M01 Nền tảng | 4 | 4 | 15 |
| M02 Nhân sự | 1 | 1 | 3 |
| M03 Hàng hóa | 3 | 3 | 9 |
| M04 Mua hàng | 2 | 0 | 7 |
| M05 Kho | 3 | 1 | 10 |
| M06 Khách hàng | 1 | 0 | 3 |
| M07 Bán tại quầy | 5 | 4 | 20 |
| M08 Đơn website | 1 | 0 | 4 |
| M09 Ca thu ngân | 1 | 1 | 14 |
| M10 Ca làm | 3 | 3 | 15 |
| M11 Chấm công | 4 | 4 | 19 |
| M12 Công việc | 2 | 0 | 11 |
| M13 Lương | 4 | 3 | 15 |
| M14 Báo cáo | 3 | 1 | 9 |
| M16 Website cho khách | 9 | 0 | 29 |
| **Tổng** | **46** | **25** | **183** |

**Mức 1 (25 story)** là lát cắt xương sống: đăng nhập → hàng hóa → bán tại quầy + ca thu ngân → ca làm, chấm công → lương → dashboard. Mua hàng, đơn online, giao việc, tạm ứng, báo cáo sâu thuộc Mức 2 nhưng vẫn là Must. Phân lát này là **đề xuất** theo replan D-043 mục 1; PO đã giữ nguyên lịch (D-064) và thêm website, đổi trả vào đợt này (D-074).

## 5. Việc cần làm theo

- ~~Sửa Excel sheet *Tính năng* dòng PAY-01, PAY-03 (mục 2)~~ → đã sửa 16/12.
- T030 Backlog: mỗi story thành một thẻ trên Jira và một issue GitHub, dùng thử rồi giữ một (D-075).
- DOC-40 Test case: mỗi AC ít nhất một test case.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 16/12/2026 | 37 user story, AC Given / When / Then, đánh dấu Mức 1, hình 36 | PO |
| v1.1 | 16/12/2026 | D-044: US-ATT-01 chấm công tại máy quầy bằng PIN + ảnh webcam (AC2, AC3); US-SYS-03 AC1 đăng ký máy chấm công | PO |
| v1.2 | 22/12/2026 | US-CSH-01: đóng ca lệch không cần PIN Quản lý, thêm AC6 → AC11 kiểm tra và chốt lệch két (D-056); US-TSK-01, US-TSK-02 viết lại thành giao việc cho từng người (D-055). 133 AC | PO |
| v1.3 | 22/12/2026 | US-ATT-01 thêm AC5: đóng két trước khi chấm ra (BR-36, D-054). Ghi mã BR-34, BR-35 vào AC của US-SHF-02, US-SHF-03. Đếm lại tổng: 139 AC (v1.2 ghi 133 vì cộng thiếu 5 AC của M10) | PO |
| v1.4 | 23/12/2026 | US-POS-03: bỏ trả kết hợp, thêm AC4 thẻ (D-061). US-CSH-01: thêm AC12, AC13 để tiền lại két (D-062). 142 AC | PO |
| v1.5 | 24/12/2026 | D-065 → D-074: 3 vai trò, email lấy lại mật khẩu, nhận hàng 17/20 là xong, giá vốn từng đợt, đơn chờ giữ hàng, xác nhận công, lương khóa là chốt; bỏ US-ORD-01; thêm US-POS-05 và US-WEB-01 → 09. 46 story, 181 AC | PO |
| v1.6 | 24/12/2026 | D-080: US-HR-01 ghi rõ Quản lý tự thêm nhân viên. D-081: US-SHF-03 cho mọi nhân viên. D-082: US-PAY-01 ghi lúc áp mức lương mới. D-084: US-POS-05 AC4, AC5 bỏ bước duyệt. Số story và AC không đổi | PO |
| v1.7 | 24/12/2026 | D-085: US-POS-05 AC3 → AC5: Quản lý duyệt, hoàn bằng chuyển khoản. Số story và AC không đổi | PO |
| v1.8 | 24/12/2026 | D-088: US-SYS-01 thêm AC5 đổi mật khẩu. US-SYS-03 AC3 thêm mức tiền để lại két. 46 story, 183 AC | PO |
