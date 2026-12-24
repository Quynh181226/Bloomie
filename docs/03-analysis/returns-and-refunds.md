# Đổi trả và hoàn tiền

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | v2.0 |
| Ngày | 24/12/2026 |
| Trạng thái | **Quy tắc và giao diện đã chốt (D-063, D-085).** Code ngày 03/01/2027 (T080, D-074). Story US-POS-05, US-WEB-06; FR-RET-01 → 06 |
| Quy tắc gốc | BR-05, BR-37, BR-38 trong [business-rules.md](business-rules.md) |
| Trạng thái và dữ liệu | SM-13 trong [state-machines.md](../05-system/state-machines.md) · `sales_return` trong [data-dictionary.md](../05-system/data-dictionary.md) |
| Màn hình | POS-05 (máy quầy), S-25, S-35 (website), W-22 (quản trị), M-40 (duyệt trên app) |

Tên hàng, giá và số hóa đơn trong tài liệu là dữ liệu giả lập.

## 1. Năm bước

![Năm bước đổi trả](images/fig-65-return-flow.svg)

*Hình 65 — Ở quầy, hàng được kiểm trước rồi mới duyệt. Trên website, duyệt trước rồi khách mới mang hàng tới.*

| Bước | Ở quầy | Trên website |
|---|---|---|
| 1 | Nhân viên quét hóa đơn, chọn món và lý do. Máy tính tiền hoàn | Khách mở đơn đã nhận (S-25), chọn món, lý do, gửi ảnh nếu hàng lỗi (S-35) |
| 2 | **Kiểm hàng theo chính sách.** Không đạt thì từ chối ngay | **Quản lý hoặc Chủ duyệt** trong 24 giờ (W-22, M-40) |
| 3 | Đạt thì cửa hàng nhận hàng. Nhân viên nhập tài khoản của khách, khách xem lại | Khách mang hàng tới hoặc gửi về |
| 4 | **Quản lý hoặc Chủ duyệt** trong 24 giờ (W-22, M-40) | **Nhân viên kiểm hàng.** Không đạt thì báo khách kèm lý do |
| 5 | Chuyển khoản, nhập mã giao dịch | Chuyển khoản, nhập mã giao dịch |

**Ví dụ ở quầy.** Khách mua váy 700.000đ, chiều cùng ngày mang trả. Vy thấy váy còn tem mác, chưa mặc nên nhận. Vy chọn lý do Không vừa, nhập số tài khoản, khách nhìn màn hình xem lại rồi cầm phiếu hẹn về. Anh Tùng xem phiếu, duyệt, chuyển 700.000đ và nhập mã giao dịch. Khách nhận tiền trong 3 ngày làm việc và không phải quay lại.

**Quản lý xem gì khi duyệt:** lý do, kết quả kiểm hàng, cách tính tiền, tài khoản nhận. Sai thông tin thì trả phiếu về cho nhân viên hỏi lại khách qua điện thoại. Hàng đã nhận ở quầy thì không từ chối nữa.

## 2. Tính tiền hoàn

**Tiền hoàn = tiền khách đã trả cả hóa đơn − tiền của phần khách giữ lại.**

![Cách tính tiền hoàn](images/fig-66-refund-calculation.svg)

*Hình 66 — Hóa đơn HD-1236 và bốn trường hợp làm số tiền đổi.*

Phần giữ lại được tính theo ba câu hỏi:

1. **Hàng có lỗi hay giao nhầm không?** Có thì hoàn đúng số khách đã trả cho món đó. Các món còn lại giữ nguyên mức giảm.
2. **Phần giữ lại còn đủ mức của mã giảm không?** Còn đủ thì vẫn được giảm. Tụt dưới mức thì tính giá thường.
3. **Khách có giữ lại quà tặng không?** Có thì trừ giá của quà.

Trả nhiều lần thì cộng dồn, không hoàn quá số khách đã trả. Nếu kết quả từ 0đ trở xuống thì chỉ đổi món.

### Chín ví dụ, dùng luôn làm kịch bản kiểm thử

| # | Hóa đơn | Khách trả lại | Cách tính | Tiền hoàn |
|---|---|---|---|---:|
| R-01 | Áo 349.000 + Kem 289.000, không giảm | Áo | 638.000 − 289.000 | 349.000đ |
| R-02 | Túi 459.000 giảm riêng 40.000 + 2 son 398.000 | Túi | 817.000 − 398.000 | 419.000đ |
| R-03 | Áo 349.000 + Váy 459.000 + Son 199.000, mã 10% cho đơn từ 500.000đ | Áo, không vừa | 906.300 − 592.200 | 314.100đ |
| R-04 | Áo 349.000 + Kem 289.000, cùng mã | Kem, đổi ý | 574.200 − 349.000, vì phần giữ lại tụt dưới mức | 225.200đ |
| R-05 | Như R-04 | Kem, hỏng vòi | 289.000 − 28.900, giữ nguyên mức giảm | 260.100đ |
| R-06 | Áo + Kem, giảm thẳng 50.000đ cả đơn | Áo | 349.000 − 27.400 | 321.600đ |
| R-07 | 2 son, cây thứ hai nửa giá, đã trả 298.500 | 1 son | 298.500 − 199.000 | 99.500đ |
| R-08 | Váy 459.000 + Kem 289.000, tặng túi vải 59.000 | Kem, giữ quà | 748.000 − 459.000 − 59.000 | 230.000đ |
| R-09 | Như R-04 | Cả hai món | Trả hết | 574.200đ |

Giảm thẳng cho cả đơn được chia cho từng món theo giá, làm tròn tới 100đ. Phần chia được ghi lại lúc bán, nên lúc trả không phải tính lại.

## 3. Đổi món

| Món mới | Xử lý |
|---|---|
| Ngang giá, đổi size, đổi màu | Đổi ngay |
| Đắt hơn | Khách trả thêm phần chênh |
| Rẻ hơn | Hoàn phần chênh bằng chuyển khoản, có duyệt |
| Rẻ hơn một nửa | Làm như trả hàng rồi mua mới |

Đổi món mà không phải hoàn tiền thì nhân viên làm ngay, không cần duyệt. Đổi ý thì mỗi món đổi được một lần, lần sau cần Quản lý đồng ý. Hàng lỗi thì không giới hạn số lần. Phí giao lần đầu không hoàn lại.

## 4. Trạng thái

![Chín trạng thái của phiếu](images/fig-67-return-states.svg)

*Hình 67 — Phiếu, tiền và hàng được theo dõi tách nhau.*

| Trạng thái phiếu | Đang chờ ai |
|---|---|
| Nháp | Nhân viên đang lập |
| Chờ duyệt | Quản lý hoặc Chủ, trả lời trong 24 giờ |
| Chờ bổ sung | Nhân viên sửa thông tin (quầy), hoặc khách gửi thêm ảnh (website) |
| Chờ hàng về | Khách mang tới hoặc gửi về. Chỉ có ở website |
| Đang kiểm hàng | Nhân viên. Chỉ có ở website; ở quầy kiểm xong mới gửi phiếu |
| Chờ hoàn tiền | Quản lý hoặc Chủ chuyển khoản |
| Hoàn tất | Xong |
| Từ chối | Xong, luôn ghi lý do. Chỉ có ở website; ở quầy từ chối ngay nên không lập phiếu |
| Đã hủy | Khách đổi ý hoặc quá hạn mang hàng |

Hóa đơn gốc hiện một trong ba trạng thái: **Đã thanh toán**, **Trả một phần**, **Trả hết**. Đã trả hết thì khóa nút Đổi trả.

## 5. Tiền về đâu

**Mọi khoản hoàn đều chuyển khoản vào tài khoản ngân hàng của khách**, dù lúc mua trả bằng tiền mặt, thẻ, ví hay COD.

| Việc | Ai làm | Khi nào |
|---|---|---|
| Nhập ngân hàng, số tài khoản, tên chủ tài khoản | Ở quầy: nhân viên. Trên website: khách | Lúc lập phiếu |
| Duyệt | Quản lý hoặc Chủ, khác người lập phiếu | Trong 24 giờ |
| Chuyển khoản, nhập mã giao dịch | Quản lý hoặc Chủ | Khách nhận tiền chậm nhất sau 3 ngày làm việc, tính từ lúc hàng kiểm đạt |

Tiền hoàn không lấy từ két, nên không ảnh hưởng tới đóng ca. Sau khi gửi phiếu, nhân viên chỉ thấy 4 số cuối tài khoản của khách.

## 6. Hàng trả về cất vào đâu

| Tình trạng | Nơi cất |
|---|---|
| Quần áo, phụ kiện còn tem mác, chưa dùng | Hàng bán |
| Mỹ phẩm còn niêm phong | Hàng bán, về đúng lô cũ |
| Lỗi từ nhà sản xuất | Chờ trả nhà cung cấp |
| Mỹ phẩm đã mở nắp | Chờ xử lý, không bán lại |
| Nghi lỗi cả lô hoặc hàng giả | Chờ xử lý, ngừng bán cả lô |
| Hết hạn, vỡ, rò | Chờ hủy |

Hàng còn trên đường về thì chưa cộng vào kho.

## 7. Trường hợp khó

| # | Trường hợp | Xử lý |
|---|---|---|
| 1 | Mua trên website, trả ở quầy | Quét mã trên phiếu giao. Ghi cả nơi mua và nơi trả; hàng còn bán được cộng vào tồn của **cửa hàng nhận trả** *(giả định, vì không có chuyển hàng giữa các nơi)* |
| 2 | Hủy đơn online trước khi giao | Hoàn hết, gồm phí giao, chậm nhất 3 ngày làm việc. Đơn COD chỉ cần hủy |
| 3 | Khách trả tiền rồi mới hết hàng | Hoàn phần không giao được, món còn lại giữ mức giảm |
| 4 | Chuyển khoản hai lần, hoặc thu dư | Hoàn khoản thừa, không trừ doanh thu |
| 5 | Giao không thành công | Kiểm hàng xong mới cộng kho |
| 6 | Trả nhiều lần trên một hóa đơn | Cộng dồn, không vượt số đã trả |
| 7 | Khách muốn nhận tiền mặt | Không. Chỉ chuyển khoản. Khách không có tài khoản thì dùng tài khoản của người thân, ghi rõ tên chủ tài khoản *(BA đề nghị)* |
| 8 | Mua ca sáng, trả ca chiều | Hoàn bằng chuyển khoản nên két của cả hai ca không đổi |
| 9 | Quản lý đứng quầy, tự lập phiếu | Chủ duyệt, vì người duyệt khác người lập |
| 10 | Đổi xong muốn đổi nữa | Lần hai cần Quản lý. Hàng lỗi thì không giới hạn |
| 11 | Nhập sai số tài khoản, ngân hàng trả tiền về | Tiền sang Không thành công. Nhân viên hỏi lại khách, sửa tài khoản rồi chuyển lại |
| 12 | Báo cáo doanh thu | Trừ vào ngày trả. Báo cáo có thêm dòng Hàng trả lại và Doanh thu thuần |
| 13 | Hoa hồng | Giảm theo tiền hoàn. Đổi size cùng món thì giữ nguyên. Bảng lương đã khóa thì không đổi; phần giảm tính vào kỳ có ngày trả (BR-11) |

## 8. Kiểm thử thêm

| # | Tình huống | Kết quả đúng |
|---|---|---|
| R-10 | Mua tại quầy hôm qua, đổi ý muốn lấy lại tiền | Không hoàn tiền, chỉ cho đổi món |
| R-11 | Mua online, nhận hàng 6 ngày trước, muốn hoàn tiền | Cho gửi yêu cầu |
| R-12 | Váy 700.000đ mua bằng tiền mặt, khách trả trong ngày, còn tem mác | Vy nhập lý do và tài khoản, gửi duyệt: phiếu *Chờ duyệt*, két không đổi. Anh Tùng duyệt, chuyển khoản, nhập mã giao dịch: phiếu *Hoàn tất* |
| R-13 | Vy tự duyệt phiếu, hoặc anh Tùng duyệt phiếu do chính mình lập | Chặn cả hai. Phiếu của anh Tùng do Chủ duyệt |
| R-14 | Trả son đã mở nắp vì không hợp màu | Từ chối ngay tại quầy, không lập phiếu, trừ khi hàng lỗi |
| R-15 | Hoàn 349.000đ cho hóa đơn trả tiền mặt, ca đang mở | Tiền két dự kiến không đổi |
| R-16 | Hai người cùng lập phiếu cho một món | Phiếu sau bị chặn vì món đã khóa |
| R-17 | Gửi duyệt mà thiếu số tài khoản hoặc tên chủ tài khoản | Chặn, báo ô còn thiếu |
| R-18 | Phiếu kiểm đạt thứ Hai mà hết thứ Năm chưa chuyển khoản | Báo Quản lý và Chủ là phiếu trễ hẹn |

## 9. Còn thiếu gì trước khi code

- Story và FR đã viết ngày 24/12/2026.
- App không tự chuyển tiền. Quản lý chuyển trong app ngân hàng rồi nhập mã giao dịch vào phiếu.
- Nội dung quy định đổi trả đăng cho khách (S-44) nên được người hiểu luật đọc lại trước khi mở website thật.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 23/12/2026 | Bản đầu theo D-063: năm bước, cách tính, chín ví dụ, trạng thái, 13 trường hợp, hình 65 → 67 | PO · PO duyệt quy tắc và giao diện |
| v1.1 | 24/12/2026 | D-068, D-074: vai trò Nhân viên, ngày code, dẫn sang story và FR mới, nơi nhận trả | PO |
| v1.2 | 24/12/2026 | D-084: trả ở quầy thì nhân viên tự hoàn tiền, bỏ mức 500.000đ; sửa hình 65, 67, R-12, R-13 | PO |
| v2.0 | 24/12/2026 | D-085: Quản lý duyệt, luôn hoàn bằng chuyển khoản, chậm nhất 3 ngày làm việc; hàng phải đạt chính sách mới nhận. Viết lại mục 1, 5, vẽ lại hình 65, 67, thêm R-17, R-18 | PO |
