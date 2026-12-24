# DOC-40 — Kịch bản test

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-40 |
| Phiên bản | v1.0 |
| Ngày cập nhật | 24/12/2026 |
| Trạng thái | **PO duyệt 24/12/2026.** 94 kịch bản cho 13 story Mức 1 còn thiếu, phủ đủ 45 tiêu chí nghiệm thu. **Chưa chạy kịch bản nào** |
| File ghi kết quả | [test-cases.xlsx](test-cases.xlsx) |
| Nguồn | [User story](../03-analysis/user-stories.md) v1.8, [SRS](../03-analysis/SRS.md) v1.7, [Quy tắc](../03-analysis/business-rules.md) v1.14, [Phân quyền](../03-analysis/permission-matrix.md) v2.4 |
| Người soạn | PO |

12 story Mức 1 còn lại đã có kịch bản T01 → T08 trong [đặc tả quy trình](../02-discovery/bpmn/to-be/process-specifications.md), không chép lại ở đây.

![Kịch bản test theo ba đợt](images/fig-73-test-coverage.svg)

*Hình 73 — Ba đợt chạy theo sprint: phần nào code xong trước thì thử trước.*

## 1. Cách dùng

![Cách đọc một kịch bản](images/fig-74-read-a-scenario.svg)

*Hình 74 — Mỗi kịch bản có ba phần: chuẩn bị, làm, kết quả mong đợi.*

1. Chuẩn bị đúng dữ liệu ở mục 2 và cột *Chuẩn bị*.
2. Làm theo cột *Làm*, so màn hình với cột *Kết quả mong đợi*.
3. Mở file Excel, chọn **Đạt**, **Không đạt** hoặc **Bị chặn** (chưa thử được vì phần khác chưa xong). Không đạt thì ghi mã lỗi.

| Loại | Thử điều gì | Số kịch bản |
|---|---|---:|
| Đúng | Làm đúng thì ra kết quả đúng | 39 |
| Chặn | Làm sai thì hệ thống không cho | 23 |
| Biên | Ngay sát giới hạn, như đúng 4 tiếng và thiếu 1 phút | 19 |
| Quyền | Người không có quyền không xem, không sửa được, kể cả gọi thẳng server | 13 |

Kịch bản có giờ cụ thể, như 09:06 hay 00:00 Chủ nhật, cần chỉnh được giờ server ở môi trường thử.

## 2. Dữ liệu dùng chung

Tất cả là dữ liệu giả lập. Có 3 cửa hàng và 1 kho tổng. Quầy 01 ở cửa hàng 1 là máy đã đăng ký.

| Người | Vai trò | Nơi làm | Loại hình |
|---|---|---|---|
| Chị Lan | Chủ | Tất cả | — |
| Anh Huy | Quản lý | Cửa hàng 1 | Toàn thời gian |
| Vy | Nhân viên | Cửa hàng 1 | Bán thời gian, 30.000đ/giờ |
| Linh | Nhân viên | Cửa hàng 1 | Bán thời gian |
| Mai | Nhân viên | Cửa hàng 1 | Toàn thời gian |
| Thảo | Nhân viên | Cửa hàng 2 | Toàn thời gian |
| Tân | Nhân viên | Kho tổng | Toàn thời gian |

| Món | Nhóm, hoa hồng | Giá bán | Ghi chú |
|---|---|---|---|
| Áo sơ mi Linen | Thời trang, hoa hồng 2% | 349.000đ | Size và màu |
| Áo đen size M | Thời trang, hoa hồng 2% | — | Dùng để thử tồn kho |
| Son lì | Mỹ phẩm, nhóm Son, hoa hồng 3% | 199.000đ | Theo lô và hạn dùng, có tester |
| Kem chống nắng 50 ml | Mỹ phẩm, hoa hồng 3% | 289.000đ | Theo lô và hạn dùng |

## 3. Kịch bản

### Đợt 1 · Nền tảng, hàng hóa

**US-SYS-01 — Đăng nhập, đổi / quên mật khẩu** · 13 kịch bản, 5 tiêu chí

> Vào đúng chỗ của mình, sai nhiều lần thì bị khóa tạm, quên mật khẩu thì tự lấy lại qua email, đổi mật khẩu thì phải biết mật khẩu cũ.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SYS-01-01 | Đúng | Anh Huy · W-00 | Tài khoản đang hoạt động | Nhập đúng SĐT và mật khẩu trên web | Vào Tổng quan W-01 | AC1 |
| TC-SYS-01-02 | Đúng | Vy, Tân · W-00 | Hai tài khoản Nhân viên: Vy ở cửa hàng 1, Tân ở kho tổng | Mỗi người đăng nhập web bằng email, rồi đăng nhập app | Web: Vy vào W-02, Tân vào W-40. App: cả hai vào Hôm nay M-01 | AC1 |
| TC-SYS-01-03 | Biên | Vy · W-00 | Đã nhập sai 4 lần liên tiếp | Lần thứ 5 nhập đúng. Đăng xuất, nhập sai 1 lần rồi nhập đúng | Cả hai lần nhập đúng đều vào được; đếm sai bắt đầu lại từ 0 sau khi vào đúng | AC2 |
| TC-SYS-01-04 | Chặn | Vy · W-00 | Đã nhập sai 4 lần liên tiếp | Nhập sai lần thứ 5 lúc 09:00. Thử mật khẩu đúng lúc 09:10 và 09:16 | Lúc 09:00 bị khóa, màn ghi mở lại lúc 09:15. 09:10 chưa vào được dù đúng mật khẩu. 09:16 vào được | AC2 |
| TC-SYS-01-05 | Đúng | Vy · W-00 | Hồ sơ của Vy có email | Bấm Quên mật khẩu lúc 09:00, nhập email, nhập đúng mã 6 số lúc 09:04, đặt mật khẩu mới | Đăng nhập được bằng mật khẩu mới; mật khẩu cũ không vào được | AC3 |
| TC-SYS-01-06 | Biên | Vy · W-00 | Mã gửi lúc 09:00 | Bấm Gửi lại lúc 09:00:30, rồi nhập mã lúc 09:06 | 09:00:30 chưa gửi lại được vì chưa đủ 60 giây. 09:06 báo mã hết hạn | AC3 |
| TC-SYS-01-07 | Chặn | Vy · W-00 | Vy vừa đặt mật khẩu mới bằng một mã | Dùng lại đúng mã đó lần nữa, còn trong 5 phút | Không nhận, vì mỗi mã chỉ dùng một lần | AC3 |
| TC-SYS-01-08 | Chặn | Người kiểm thử · Database, log | Vy vừa đổi mật khẩu | Tìm mật khẩu vừa đặt trong bảng tài khoản và trong log server | Chỉ thấy chuỗi đã băm; không nơi nào có mật khẩu bản rõ | AC3, FR-SYS-04 |
| TC-SYS-01-09 | Chặn | Người lạ · W-00 | Email la@bloomie.example không có trong hệ thống | Bấm Gửi mã với email này, rồi với email của Vy | Hai lần hiện cùng một câu; không gửi thư nào tới email lạ | AC4 |
| TC-SYS-01-10 | Đúng | Vy · M-60 | Vy đang đăng nhập app | Vào Tôi, bấm Đổi mật khẩu, nhập đúng mật khẩu đang dùng, mật khẩu mới hai lần. Đăng xuất rồi đăng nhập lại | Mật khẩu mới vào được, mật khẩu cũ không vào được | AC5 |
| TC-SYS-01-11 | Chặn | Người lạ · M-60 | Vy để quên điện thoại đang mở app ở quầy | Người lạ bấm Đổi mật khẩu, nhập sai mật khẩu đang dùng 5 lần | Không lần nào đổi được. Sau lần thứ 5 tài khoản khóa tạm 15 phút. Hết 15 phút Vy vẫn vào được bằng mật khẩu của mình | AC5, AC2 |
| TC-SYS-01-12 | Biên | Vy · M-60 | Mật khẩu đang dùng nhập đúng | Thử lần lượt mật khẩu mới: 7 ký tự có chữ và số; 8 ký tự toàn chữ; trùng mật khẩu đang dùng; hai lần nhập khác nhau; 8 ký tự có chữ và số | Bốn lần đầu không lưu và nói rõ vì sao. Lần cuối đổi được | AC5, FR-SYS-03 |
| TC-SYS-01-13 | Chặn | Vy · M-60, W-00 | Vy đang đăng nhập trên điện thoại và trên web | Đổi mật khẩu trên điện thoại, rồi tiếp tục bấm trên web | Chậm nhất 15 phút sau web phải đăng nhập lại bằng mật khẩu mới. Điện thoại vẫn dùng tiếp được | AC5, FR-SYS-03 |

**US-SYS-02 — Vai trò và phân quyền theo chi nhánh** · 8 kịch bản, 3 tiêu chí

> Mỗi người chỉ thấy và chỉ làm được phần của mình, kể cả khi gọi thẳng vào server.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SYS-02-01 | Đúng | Chị Lan, Vy · W-99, W-70 | Vy chưa có vai trò | Chị Lan gán Vy là Nhân viên ở cửa hàng 1; Vy đăng nhập | Vy thấy bán hàng, hàng hóa, tồn kho của cửa hàng 1. Không thấy menu Lương, Báo cáo, Cài đặt | AC1 |
| TC-SYS-02-02 | Đúng | Anh Huy · W-40, W-70, W-73 | Cửa hàng 1 và 2 đều có hàng, người, công | Mở tồn kho, nhân sự, bảng công | Chỉ có dữ liệu cửa hàng 1; không có ô chọn cửa hàng khác | AC2 |
| TC-SYS-02-03 | Đúng | Chị Lan · Ô chọn nơi | Như trên | Chọn lần lượt Tất cả, Cửa hàng 2, Kho tổng | Dữ liệu đổi đúng theo nơi đã chọn | AC2 |
| TC-SYS-02-04 | Quyền | Anh Huy · API | Anh Huy đang đăng nhập | Gọi thẳng API lấy bảng công của cửa hàng 2 | Server trả 403, không kèm tên hay số liệu nào của cửa hàng 2 | AC2, FR-SYS-08 |
| TC-SYS-02-05 | Quyền | Vy · API | Vy đang đăng nhập; Mai có phiếu lương tháng 12 | Gọi thẳng API lấy phiếu lương của Mai | Server trả 403, không lộ tên hay số tiền | AC3 |
| TC-SYS-02-06 | Đúng | Anh Huy · W-99 | Anh Huy là Quản lý cửa hàng 1; chị Lan gán thêm vai trò Nhân viên ở cửa hàng 2 | Anh Huy bán hàng ở cửa hàng 2, rồi mở xếp lịch của cửa hàng 2 | Bán được ở cửa hàng 2 nhưng không xếp được lịch ở đó. Quyền Quản lý ở cửa hàng 1 giữ nguyên | FR-SYS-07, Q3 |
| TC-SYS-02-07 | Quyền | Anh Huy · W-99 | Anh Huy là Quản lý | Tìm mục Vai trò trong Cài đặt, rồi gõ thẳng địa chỉ trang | Không có mục đó; gõ địa chỉ cũng không vào được | DOC-16 dòng 2 |
| TC-SYS-02-08 | Chặn | Chị Lan, Thảo · W-99 | Thảo đang đăng nhập và xem được tồn cửa hàng 2 | Chị Lan bỏ vai trò của Thảo. Thảo tiếp tục bấm | Chậm nhất 15 phút sau Thảo mất quyền và phải đăng nhập lại; đăng nhập lại không còn quyền cũ | ADR-005 |

**US-SYS-03 — Cửa hàng, chi nhánh, cài đặt chung** · 8 kịch bản, 4 tiêu chí

> Chỉ máy đã đăng ký mới chấm công và bán hàng; đổi ngưỡng thì đơn mới áp ngay và có nhật ký.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SYS-03-01 | Đúng | Chị Lan · W-02 | Máy mới ở cửa hàng 2, chưa đăng ký | Bấm Đăng ký máy này, đặt tên Quầy 02, bật dùng chấm công | Quầy 02 có trong danh sách máy của cửa hàng 2; máy hiện nút Chấm công | AC1 |
| TC-SYS-03-02 | Chặn | Vy · W-02, W-03, W-10 | Laptop chưa đăng ký | Mở địa chỉ màn chấm công và màn bán hàng | Không vào được; chỉ hiện nút Đăng ký máy này dành cho Chủ, Quản lý | AC1, FR-SYS-11 |
| TC-SYS-03-03 | Chặn | Chị Lan · W-98 | Quầy 02 đang dùng được | Thu hồi Quầy 02, rồi bấm Chấm công trên máy đó | Máy trở về trạng thái chưa đăng ký, không chấm công và không bán được | FR-SYS-10 |
| TC-SYS-03-04 | Đúng | Chị Lan, Vy · W-98, W-10 | Ngưỡng giảm giá 10%. Đơn 1.000.000đ giảm 90.000đ không cần duyệt | Đổi ngưỡng thành 8%, Vy tạo đơn mới giống hệt | Đơn mới cần PIN Quản lý vì 9% lớn hơn 8%. Nhật ký ghi chị Lan, giờ đổi, 10% thành 8% | AC2 |
| TC-SYS-03-05 | Biên | Chị Lan · W-13 | Có đơn giảm 9% đã thanh toán trước khi đổi ngưỡng | Mở lại đơn cũ sau khi đổi ngưỡng thành 8% | Đơn cũ giữ nguyên, không bị đòi duyệt lại | FR-SYS-12 |
| TC-SYS-03-06 | Đúng | Chị Lan · W-98 | Cửa hàng mới, chưa sửa gì | Xem danh sách ngưỡng | Đủ các mức: giảm giá 10%, cận hạn 60 ngày, hạn dùng khi nhận 60 ngày, lệch két báo gấp 200.000đ, tiền để lại két 1.000.000đ và lệch cho phép 50.000đ, ân hạn 5 phút, vào sớm 30 phút, cảnh báo sau 3 lần muộn, cảnh báo sau 3 lần lệch két | AC3, FR-SYS-12 |
| TC-SYS-03-07 | Chặn | Tân · W-02, W-10, W-11 | Máy đã đăng ký ở kho tổng | Xem màn chờ, rồi gõ thẳng địa chỉ màn bán hàng và mở ca thu ngân | Chấm công được. Không có nút Bán hàng; gõ địa chỉ cũng không vào được | AC4 |
| TC-SYS-03-08 | Quyền | Anh Huy · API | Ngưỡng giảm giá đang 10% | Gọi thẳng API đổi ngưỡng thành 50% | Server trả 403; ngưỡng vẫn là 10% | DOC-16 dòng 4 |

**US-HR-01 — Hồ sơ nhân viên** · 8 kịch bản, 3 tiêu chí

> Hồ sơ đủ thông tin, không trùng người, nghỉ việc thì khóa mà không mất lịch sử, lương chỉ Chủ thấy.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-HR-01-01 | Đúng | Anh Huy · W-70 | Người cuối cùng trong danh sách là NV008 | Thêm bạn mới vào cửa hàng 1, vai trò Nhân viên, điền đủ họ tên, SĐT, email, loại hình | Lưu được ngay, không chờ chị Lan. Bạn mới có mã NV009, có mã PIN và nằm trong nhóm Cửa hàng 1 | AC1, D-080 |
| TC-HR-01-02 | Chặn | Chị Lan · W-70 | Form thêm nhân viên đã điền đủ | Lần lượt xóa trống từng ô trong 6 ô bắt buộc rồi bấm Lưu | Cả 6 lần đều không lưu và chỉ đúng ô đang thiếu | AC1 |
| TC-HR-01-03 | Chặn | Chị Lan · W-70 | Vy dùng SĐT 0900000003 và email vy@bloomie.example | Thêm người mới trùng SĐT của Vy; sửa SĐT, để trùng email của Vy | Cả hai lần không lưu, báo đúng ô bị trùng | FR-HR-01 |
| TC-HR-01-04 | Chặn | Anh Huy, Mai · W-70, W-00, W-03 | Mai có tài khoản, PIN, công và đơn bán tháng 12 | Anh Huy đặt Mai thành Ngừng làm việc. Mai thử đăng nhập và nhập PIN ở quầy | Mai không đăng nhập được, PIN không dùng được | AC2, FR-HR-02 |
| TC-HR-01-05 | Đúng | Chị Lan · W-73, W-13 | Mai vừa ngừng làm việc | Mở bảng công và hóa đơn tháng 12 | Công và đơn bán của Mai còn đủ, vẫn ghi tên Mai | AC2, FR-HR-02 |
| TC-HR-01-06 | Quyền | Anh Huy · W-70, API | Chị Lan đã đặt lương của Vy 30.000đ/giờ | Mở hồ sơ Vy, rồi gọi thẳng API hồ sơ của Vy | Màn không có mục mức lương; dữ liệu API trả về cũng không có số lương | AC3 |
| TC-HR-01-07 | Quyền | Chị Lan, Vy · W-70, API | Như trên | Chị Lan mở hồ sơ Vy. Vy lấy mức lương của mình, rồi của Mai | Chị Lan thấy 30.000đ/giờ. Vy thấy của mình, không lấy được của Mai | FR-HR-03 |
| TC-HR-01-08 | Quyền | Anh Huy · W-70, API | Anh Huy là Quản lý cửa hàng 1 | Xem ô vai trò và nơi làm trong form thêm người. Gọi thẳng API thêm một Quản lý, rồi thêm một Nhân viên ở cửa hàng 2 | Form chỉ cho chọn Nhân viên, cửa hàng 1. Cả hai lần gọi API đều bị trả 403, không có người mới | FR-SYS-07, D-080 |

**US-PRD-01 — Nhóm hàng, thương hiệu** · 5 kịch bản, 3 tiêu chí

> Nhóm dùng để tìm hàng và tính hoa hồng, nên không được xóa mất và phải áp đúng % theo ngày.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-PRD-01-01 | Đúng | Anh Huy · W-32, W-31 | Chưa có nhóm Son | Thêm nhóm Son thuộc ngành Mỹ phẩm, rồi mở form tạo sản phẩm | Chọn được nhóm Son trong danh sách | AC1 |
| TC-PRD-01-02 | Chặn | Anh Huy · W-32, W-31, W-13 | Nhóm Son có Son lì và đã bán vài đơn | Tìm cách xóa nhóm Son, rồi bấm Ẩn | Chỉ có Ẩn, không có Xóa. Nhóm không còn trong danh sách khi tạo sản phẩm; Son lì và hóa đơn cũ còn nguyên | AC2 |
| TC-PRD-01-03 | Đúng | Chị Lan, Vy · W-32, W-10 | Nhóm Son đặt hoa hồng 3% | Vy bán 1 Son lì 199.000đ, không giảm giá | Hoa hồng của đơn là 5.970đ (199.000 × 3%) | AC3 |
| TC-PRD-01-04 | Biên | Chị Lan, Vy · W-32, W-10 | Nhóm Son 3%; chị Lan đặt 4% hiệu lực từ 26/12 | Bán 1 Son lì ngày 25/12. Giữ 1 đơn chờ tối 25/12, sáng 26/12 mới thanh toán | Đơn 25/12: 5.970đ. Đơn chờ thanh toán 26/12: 7.960đ, vì tính theo lúc thanh toán xong | FR-PRD-02 |
| TC-PRD-01-05 | Quyền | Anh Huy · W-32, API | Nhóm Son 3% | Tìm chỗ sửa % hoa hồng, rồi gọi thẳng API đổi thành 10% | Không sửa được trên màn; server trả 403; vẫn là 3% | DOC-16 dòng 48 |

**US-PRD-02 — Sản phẩm có biến thể size / màu** · 6 kịch bản, 3 tiêu chí

> Mỗi size, mỗi màu là một món riêng, có mã riêng, để quét mã nào ra đúng món đó.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-PRD-02-01 | Đúng | Anh Huy · W-31 | Tạo sản phẩm Áo sơ mi | Chọn size S, M, L và màu Trắng, Đen | Ra đúng 6 biến thể, 6 SKU và 6 mã vạch, không mã nào trùng | AC1 |
| TC-PRD-02-02 | Đúng | Vy · W-10 | Áo sơ mi có 6 biến thể, đều còn hàng | Quét mã vạch của áo Đen size M | Giỏ có đúng áo Đen size M, không phải size hay màu khác | AC1, BR-01 |
| TC-PRD-02-03 | Chặn | Anh Huy · W-31 | Áo Trắng S đang dùng một mã vạch | Gán mã vạch đó cho áo Đen L | Không lưu, báo mã vạch bị trùng | AC2 |
| TC-PRD-02-04 | Biên | Anh Huy · W-31 | Biến thể mới | Lần lượt nhập giá bán −1đ, 0đ, 1đ | −1đ và 0đ không lưu; 1đ lưu được | AC3 |
| TC-PRD-02-05 | Đúng | Anh Huy · W-31, W-13 | Áo sơ mi Linen giá 349.000đ, đã bán 1 cái | Đổi giá thành 379.000đ, mở lại hóa đơn cũ, tạo đơn mới | Hóa đơn cũ vẫn 349.000đ, đơn mới 379.000đ. Nhật ký ghi anh Huy, giờ đổi, giá cũ và giá mới | FR-PRD-05 |
| TC-PRD-02-06 | Quyền | Vy · W-30, API | Vy là Nhân viên | Mở danh sách hàng, rồi gọi thẳng API đổi giá | Xem được hàng, không có nút tạo hay sửa; server trả 403 | DOC-16 dòng 9, 10 |

**US-INV-02 — Tồn theo biến thể / lô, tồn thực và khả dụng** · 7 kịch bản, 3 tiêu chí

> Số còn bán được phải đúng: trừ phần đang giữ, không cộng tester, không lẫn cửa hàng.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-INV-02-01 | Đúng | Anh Huy · W-40 | Áo đen M ở cửa hàng 1: tồn thực 5, đơn chờ giữ 3 | Mở màn tồn kho | Thực 5, giữ 3, khả dụng 2 | AC1 |
| TC-INV-02-02 | Biên | Vy · W-40, W-10 | Áo đen M: tồn thực 3, giữ 3 | Xem tồn, rồi quét áo đó cho khách mới | Khả dụng 0 và không thêm được vào giỏ | AC1, BR-06 |
| TC-INV-02-03 | Đúng | Vy · W-10, W-40 | Áo đen M: tồn thực 5, đơn chờ giữ 3 | Bỏ 1 áo khỏi đơn chờ, mở lại màn tồn | Giữ còn 2, khả dụng lên 3 ngay | BR-43 |
| TC-INV-02-04 | Đúng | Anh Huy · W-40 | Son lì ở cửa hàng 1: 8 thỏi để bán, 2 thỏi tester, chưa giữ thỏi nào | Mở màn tồn kho | Khả dụng 8; tester hiện riêng 2, không cộng thành 10 | AC2 |
| TC-INV-02-05 | Đúng | Chị Lan · W-40 | Son lì: cửa hàng 1 còn 8, cửa hàng 2 còn 5 | Chọn cửa hàng 1, lọc nhóm Son | Chỉ còn hàng nhóm Son; Son lì hiện 8, không phải 13 | AC3 |
| TC-INV-02-06 | Đúng | Anh Huy · W-40 | Kem chống nắng 50 ml: lô A 2 hộp, lô B 3 hộp, khác hạn dùng | Mở chi tiết tồn của kem | Thấy từng lô kèm hạn dùng: A 2, B 3; tổng 5 | FR-INV-01 |
| TC-INV-02-07 | Chặn | Anh Huy, Vy · W-40, W-10 | Áo đen M: tồn thực 5, giữ 3 | Anh Huy tìm chỗ sửa số tồn. Vy bán 1 áo cho khách khác | Không có chỗ sửa tay. Sau khi bán: thực 4, giữ 3, khả dụng 1, có một dòng biến động −1 ghi số hóa đơn và tên Vy | FR-INV-03, Q5 |

### Đợt 2 · Bán hàng, ca làm

**US-POS-04 — Gắn nhân viên tư vấn** · 5 kịch bản, 3 tiêu chí

> Ai tư vấn thì người đó được tính doanh số và hoa hồng, và không đổi được sau khi khách đã trả tiền.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-POS-04-01 | Đúng | Vy · W-10 | Vy đang có ca, đã nhập PIN bán hàng | Quét 1 món để tạo đơn | Người tư vấn ghi sẵn là Vy | AC1 |
| TC-POS-04-02 | Đúng | Vy, Mai · W-10 | Mai đang có ca và là người tư vấn cho khách. Áo sơ mi Linen 349.000đ, hoa hồng thời trang 2% | Vy đổi người tư vấn thành Mai rồi thanh toán | Mai được ghi doanh số 349.000đ và hoa hồng 6.980đ; Vy không có phần nào của đơn này | AC2 |
| TC-POS-04-03 | Chặn | Vy · W-10 | Hôm nay Mai có ca, Linh không có ca | Mở danh sách người tư vấn | Có Mai, không có Linh | FR-POS-08 |
| TC-POS-04-04 | Chặn | Vy · W-10, W-13, API | Đơn ghi cho Mai đã thanh toán | Tìm chỗ đổi người tư vấn, rồi gọi thẳng API đổi thành Vy | Không đổi được ở cả hai nơi; đơn vẫn ghi Mai | AC3 |
| TC-POS-04-05 | Biên | Vy, Mai · W-10 | Áo Linen 349.000đ (2%) giảm riêng 49.000đ, và Son lì 199.000đ (3%); người tư vấn là Mai | Thanh toán đơn 499.000đ | Hoa hồng tính sau giảm giá, theo từng nhóm: 6.000đ + 5.970đ = 11.970đ cho Mai | AC2, BR-11 |

**US-SHF-01 — Danh mục ca mẫu** · 7 kịch bản, 4 tiêu chí

> Ca mẫu sai giờ hoặc sai định mức thì cả lưới lịch tuần sai theo.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SHF-01-01 | Đúng | Anh Huy · W-71, W-72 | Chưa có ca Sáng | Tạo ca chính Sáng 06:45–14:45, định mức 2, rồi mở lưới lịch tuần | Lưu được và dùng được ca Sáng để xếp lịch | AC3 |
| TC-SHF-01-02 | Chặn | Anh Huy · W-71 | Form ca mẫu | Nhập 14:45–06:45, rồi 08:00–08:00 | Cả hai không lưu, báo giờ kết thúc phải sau giờ bắt đầu | AC1 |
| TC-SHF-01-03 | Biên | Anh Huy · W-71 | Form ca chính | Nhập định mức 0, rồi 1 | 0 không lưu; 1 lưu được | AC2 |
| TC-SHF-01-04 | Chặn | Anh Huy · W-71 | Form ca ngắn | Nhập 18:45–21:45 (3 tiếng) | Không lưu, báo ca ngắn dài từ 4 tới 8 tiếng | AC4 |
| TC-SHF-01-05 | Biên | Anh Huy · W-71 | Form ca ngắn | Lần lượt nhập 18:45–22:44, 18:45–22:45, 06:45–14:45, 06:45–14:46 | Lưu được ca đúng 4 tiếng và đúng 8 tiếng; hai ca thiếu hoặc dư 1 phút không lưu | AC4, BR-34 |
| TC-SHF-01-06 | Đúng | Anh Huy · W-71, W-72 | Ca Chiều định mức ngày thường 2, cuối tuần 4 | Mở lưới lịch tuần chưa xếp ai | Thứ Ba báo thiếu 2, thứ Bảy báo thiếu 4 ở ca Chiều | FR-SHF-01 |
| TC-SHF-01-07 | Quyền | Vy · W-71, API | Vy là Nhân viên | Tìm menu Ca mẫu, rồi gọi thẳng API tạo ca | Không có menu; server trả 403; không có ca mới | DOC-16 dòng 35 |

**US-SHF-03 — Đăng ký ca rảnh, xem lịch (app)** · 6 kịch bản, 4 tiêu chí

> Ai cũng báo giờ rảnh đúng hạn, rồi xem được lịch đã công bố của mình.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SHF-03-01 | Đúng | Vy, anh Huy · M-11, W-72 | Thứ Ba 22/12, đang mở đăng ký cho tuần 28/12 | Vy chọn ca Sáng thứ Hai 28/12 và nhập giờ riêng 13:00–19:00 thứ Ba 29/12 | Lưu được; anh Huy thấy hai ô viền đứt của Vy đúng ngày, đúng giờ | AC1 |
| TC-SHF-03-02 | Biên | Vy · M-11 | Vy đã đăng ký cho tuần 28/12 | Sửa lúc 23:59 thứ Bảy 26/12, rồi sửa lúc 00:00 Chủ nhật 27/12 | 23:59 còn sửa được; 00:00 thì không, giữ nguyên bản đã lưu | AC2 |
| TC-SHF-03-03 | Đúng | Vy, anh Huy · M-10 | Lịch tuần 28/12 đang là bản nháp, có ca của Vy | Vy mở lịch trước và sau khi anh Huy công bố | Trước khi công bố chưa thấy ca. Sau đó thấy đúng ca của mình, chỉ xem, không sửa được | AC3 |
| TC-SHF-03-04 | Biên | Vy · M-11 | Form giờ riêng | Nhập 13:00–15:30, rồi 13:00–17:00 | 2 tiếng rưỡi không lưu; đúng 4 tiếng lưu được | AC4 |
| TC-SHF-03-05 | Đúng | Mai, anh Huy · M-11, W-72 | Mai làm toàn thời gian, anh Huy là Quản lý; đang mở đăng ký cho tuần 28/12 | Mai chọn ca Chiều từ thứ Hai đến thứ Sáu. Anh Huy cũng mở M-11 đăng ký cho mình | Cả hai đăng ký được như người bán thời gian; giờ rảnh của cả hai hiện trên lưới lịch tuần | BR-34, D-081 |
| TC-SHF-03-06 | Quyền | Vy · API | Lịch tuần 28/12 đã công bố | Gọi thẳng API lấy lịch của Mai | Server trả 403 | DOC-16 dòng 38 |

**US-RPT-01 — Dashboard bán hàng** · 7 kịch bản, 3 tiêu chí

> Con số trên Tổng quan phải bằng đúng tổng các đơn thật, không tính đơn chưa xong.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-RPT-01-01 | Đúng | Chị Lan · W-01 | Hôm nay: cửa hàng 1 có 7 đơn 2.400.000đ, cửa hàng 2 có 3 đơn 900.000đ, cửa hàng 3 có 2 đơn 700.000đ, website 3 đơn Hoàn thành 1.050.000đ | Mở Tổng quan, chọn Tất cả | 15 đơn, 5.050.000đ; bốn dòng riêng: ba cửa hàng và Website | AC1 |
| TC-RPT-01-02 | Biên | Chị Lan · W-01 | Như trên, thêm 1 đơn website Đang giao: hàng 350.000đ, phí giao 30.000đ | Xem doanh thu, chuyển đơn đó thành Hoàn thành, xem lại | Lúc đang giao vẫn 5.050.000đ. Hoàn thành thì 5.400.000đ, không cộng phí giao; Website có 4 đơn | AC2, FR-RPT-03 |
| TC-RPT-01-03 | Chặn | Chị Lan, Vy · W-01, W-10 | Doanh thu hôm nay 5.050.000đ | Vy giữ một đơn chờ 500.000đ, chưa thanh toán | Tổng quan vẫn 5.050.000đ, 15 đơn | FR-RPT-01 |
| TC-RPT-01-04 | Biên | Chị Lan · W-95 | Có đơn lúc 07:05 ngày 01/12, 22:20 ngày 15/12 và 07:05 ngày 16/12 | Lọc từ 01/12 đến 15/12, cộng tay các hóa đơn trong khoảng | Hai đơn đầu được tính, đơn 16/12 không tính; tổng báo cáo bằng tổng cộng tay | AC3 |
| TC-RPT-01-05 | Đúng | Chị Lan · W-95 | Một đơn 1.000.000đ giảm 100.000đ | Xem doanh thu của ngày đó | Đơn này được tính 900.000đ | FR-RPT-03 |
| TC-RPT-01-06 | Đúng | Chị Lan · W-95 | Áo 349.000đ mua ngày 14/12 bị lỗi, khách trả ngày 15/12 và đã hoàn tiền. Chạy sau khi có chức năng đổi trả | Xem doanh thu ngày 14/12 và 15/12 | Ngày 14/12 không đổi; ngày 15/12 giảm 349.000đ | FR-RPT-03 |
| TC-RPT-01-07 | Quyền | Anh Huy, Vy · W-01, API | Số liệu như kịch bản 01 | Anh Huy mở Tổng quan. Vy gọi thẳng API Tổng quan | Anh Huy chỉ thấy cửa hàng 1: 7 đơn, 2.400.000đ. Vy bị server trả 403 | DOC-16 dòng 55 |

### Đợt 3 · Thông báo, lương

**US-SYS-04 — Thông báo đẩy** · 6 kịch bản, 3 tiêu chí

> Đúng người nhận, đúng việc, bấm vào mở đúng màn.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-SYS-04-01 | Đúng | Anh Huy, Vy · W-72, M-70 | Vy có ca trong lịch nháp tuần 28/12 | Anh Huy bấm Công bố. Vy bấm vào thông báo | Vy nhận thông báo; bấm vào mở đúng lịch của Vy M-10, tuần 28/12 | AC1 |
| TC-SYS-04-02 | Chặn | Anh Huy, Linh · W-72, M-70 | Linh không có ca nào trong tuần 28/12 | Anh Huy bấm Công bố | Linh không nhận thông báo lịch tuần này | FR-SHF-05 |
| TC-SYS-04-03 | Đúng | Anh Huy, Vy · W-72, M-70 | Lịch đã công bố; Vy có ca Sáng thứ Tư, chưa chấm công | Đổi ca đó của Vy sang ca Chiều | Vy nhận thông báo mới; mở ra thấy ca Chiều | SM-12, D-070 |
| TC-SYS-04-04 | Đúng | Anh Huy, Vy · W-74, M-70 | Vy đã gửi 2 yêu cầu chỉnh công | Duyệt yêu cầu thứ nhất, từ chối yêu cầu thứ hai và ghi lý do | Vy nhận 2 thông báo: một được duyệt, một bị từ chối kèm đúng lý do | AC2 |
| TC-SYS-04-05 | Đúng | Chị Lan, Vy, Mai · W-92, M-31 | Bảng lương tháng 12 còn nháp, có Vy và Mai | Chị Lan khóa bảng lương. Vy và Mai bấm vào thông báo | Mỗi người nhận một thông báo và mở ra đúng phiếu của mình | AC3 |
| TC-SYS-04-06 | Biên | Vy · M-70 | Vy tắt quyền thông báo của app trên điện thoại | Anh Huy công bố lịch. Vy mở app, bấm chuông | Điện thoại không báo, nhưng thông báo vẫn nằm trong danh sách của app | FR-SYS-14 |

**US-PAY-01 — Chính sách lương** · 8 kịch bản, 4 tiêu chí

> Mức lương mới áp từ đầu tháng sau, không thấp hơn mức luật, không có khoản phạt.

| Mã | Loại | Ai · màn | Chuẩn bị | Làm | Kết quả mong đợi | Nguồn |
|---|---|---|---|---|---|---|
| TC-PAY-01-01 | Đúng | Chị Lan · W-90, W-92 | Vy bán thời gian, tháng 12 có 80 giờ công đã chốt, không làm thêm, không làm đêm | Đặt 30.000đ/giờ hiệu lực từ 01/12, rồi tính lương tháng 12 | Lương theo công của Vy là 2.400.000đ | AC1 |
| TC-PAY-01-02 | Biên | Chị Lan · W-90, W-92, API | Vy đang 30.000đ/giờ, tháng 12 có 80 giờ công | Ngày 16/12 thêm mức 32.000đ/giờ; gọi thẳng API với ngày hiệu lực 16/12; rồi tính lương tháng 12 | Form chỉ cho áp từ 01/01/2027; API với ngày 16/12 bị từ chối. Lương theo công tháng 12 vẫn là 2.400.000đ; tháng 01 mới dùng 32.000đ. Mức cũ còn trong lịch sử, không sửa được | BR-12, D-082 |
| TC-PAY-01-03 | Chặn | Chị Lan · W-90, W-92 | Màn chính sách lương | Xem hết các loại khoản có thể thêm | Không có khoản phạt nào; đi muộn không tạo khoản trừ | AC2 |
| TC-PAY-01-04 | Biên | Chị Lan · W-90 | Hệ số làm thêm ngày thường | Lần lượt nhập 120%, 149%, 150% | 120% và 149% không lưu, báo tối thiểu 150%; 150% lưu được | AC3 |
| TC-PAY-01-05 | Biên | Chị Lan · W-90 | Các hệ số còn lại | Nhập ngày nghỉ 199%, ngày lễ 299%, làm đêm cộng 29%; rồi 200%, 300%, 30% | Ba số đầu không lưu; ba số sau lưu được | BR-17 |
| TC-PAY-01-06 | Đúng | Chị Lan · W-90 | Tạo chính sách mới | Xem mục thưởng chuyên cần | Đang tắt, mức 0đ | AC4 |
| TC-PAY-01-07 | Quyền | Anh Huy, Vy · W-90, API | Vy và Mai đều có chính sách lương | Anh Huy tìm menu Lương rồi gọi thẳng API. Vy lấy chính sách của mình, rồi của Mai | Anh Huy không có menu, server trả 403. Vy chỉ lấy được của mình | DOC-16 dòng 48 |
| TC-PAY-01-08 | Biên | Chị Lan · W-90, W-92 | Bạn mới NV009 làm bán thời gian từ 10/12, tháng 12 có 40 giờ công, chưa có mức lương nào | Đặt mức đầu tiên 30.000đ/giờ, rồi tính lương tháng 12 | Mức áp từ 10/12, ngày vào làm. Lương theo công là 1.200.000đ | BR-12, D-082 |

## 4. Chỗ tài liệu từng chưa khớp

Đã chốt hết, không còn chỗ nào chờ PO.

Đã chốt: Quản lý tự thêm nhân viên mới ở nơi mình (D-080), xem TC-HR-01-01 và TC-HR-01-08. Ai có ca cũng đăng ký giờ rảnh (D-081), xem TC-SHF-03-05. Đổi mức lương giữa tháng thì áp từ tháng sau (D-082), xem TC-PAY-01-02 và TC-PAY-01-08. Đổi mật khẩu phải nhập mật khẩu đang dùng (D-088), xem TC-SYS-01-10 → 13. Chủ tự sửa được mức tiền để lại két (BR-40), xem TC-SYS-03-06.

## 5. Giới hạn

- Bộ này chưa có kịch bản cho 11 story Mức 2 và 10 story website, đổi trả. Phần đã có trong T01 → T08 thì vẫn dùng được.
- TC-RPT-01-06 chỉ chạy được sau khi có đổi trả (T080, lịch 03/01).
- Đo tốc độ, bảo mật và mất mạng nằm ở NFR-01 → NFR-16 của SRS, không nằm trong bộ này.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v0.1 | 24/12/2026 | Kịch bản cho 13 story Mức 1 còn thiếu, hình 73, 74, file Excel ghi kết quả | PO |
| v0.2 | 24/12/2026 | D-080: Quản lý tự thêm nhân viên; sửa TC-HR-01-01, thêm TC-HR-01-08. D-081: đổi TC-SHF-03-05. D-082: sửa TC-PAY-01-02, thêm TC-PAY-01-08. 91 kịch bản | PO |
| v0.3 | 24/12/2026 | D-088: US-SYS-01 có AC5, sửa TC-SYS-01-10, thêm TC-SYS-01-11 → 13. TC-SYS-03-06 thêm mức tiền để lại két. D-087: sửa TC-SYS-02-07. 94 kịch bản | PO |
| v1.0 | 24/12/2026 | PO duyệt. Nội dung kịch bản không đổi | PO |
