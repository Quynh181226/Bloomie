# Đổi trả và hoàn tiền

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | v1.0 |
| Ngày | 23/12/2026 |
| Trạng thái | **Quy tắc và giao diện đã chốt (D-063).** POS-05 vẫn là chức năng *Nên có*: chưa có story, FR, và chưa xếp vào mốc giao nào |
| Quy tắc gốc | BR-05, BR-37, BR-38 trong [business-rules.md](business-rules.md) |
| Trạng thái và dữ liệu | SM-13 trong [state-machines.md](../05-system/state-machines.md) · `sales_return` trong [data-dictionary.md](../05-system/data-dictionary.md) |
| Màn hình | POS-05 (máy quầy), S-25, S-35 (website), W-22 (quản trị), M-40 (duyệt trên app) |

Tên hàng, giá và số hóa đơn trong tài liệu là dữ liệu giả lập.

## 1. Năm bước

![Năm bước đổi trả](images/fig-65-return-flow.svg)

*Hình 65 — Quầy và website đi cùng năm bước, chỉ khác chỗ bắt đầu.*

| Bước | Ở quầy | Trên website |
|---|---|---|
| 1. Tìm hóa đơn | Quét mã vạch, hoặc tìm theo số hóa đơn, số điện thoại | Khách mở đơn đã nhận (S-25), bấm Đổi trả |
| 2. Chọn món và lý do | Thu ngân chọn món, chọn hoàn tiền hay đổi món | Khách tự chọn, gửi ảnh nếu hàng lỗi (S-35) |
| 3. Tính tiền | Máy tính và hiện từng khoản | Như ở quầy, hiện trước khi gửi |
| 4. Duyệt | Quản lý nhập PIN, hoặc Chủ duyệt trên app | Cửa hàng trả lời trong 24 giờ (W-22, M-40) |
| 5. Kiểm hàng, hoàn tiền | Kiểm ngay | Khách mang tới hoặc gửi về, kiểm xong mới hoàn |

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

| Món mới | Xử lý | Cần duyệt |
|---|---|---|
| Ngang giá, đổi size, đổi màu | Đổi ngay | Không, thu ngân tự làm |
| Đắt hơn | Khách trả thêm phần chênh | Không |
| Rẻ hơn | Hoàn phần chênh | Có |
| Rẻ hơn một nửa | Làm như trả hàng rồi mua mới | Có |

Đổi ý thì mỗi món đổi được một lần, lần sau cần Quản lý đồng ý. Hàng lỗi thì không giới hạn số lần. Phí giao lần đầu không hoàn lại.

## 4. Trạng thái

![Chín trạng thái của phiếu](images/fig-67-return-states.svg)

*Hình 67 — Phiếu, tiền và hàng được theo dõi tách nhau.*

| Trạng thái phiếu | Đang chờ ai |
|---|---|
| Nháp | Thu ngân đang lập |
| Chờ duyệt | Quản lý hoặc Chủ, trả lời trong 24 giờ |
| Chờ bổ sung | Khách gửi thêm ảnh, thông tin |
| Chờ hàng về | Khách mang tới hoặc gửi về |
| Đang kiểm hàng | Kho, Thu ngân |
| Chờ hoàn tiền | Quản lý, Chủ |
| Hoàn tất | Xong |
| Từ chối | Xong, luôn ghi lý do |
| Đã hủy | Khách đổi ý hoặc quá hạn mang hàng |

Hóa đơn gốc hiện một trong ba trạng thái: **Đã thanh toán**, **Trả một phần**, **Trả hết**. Đã trả hết thì khóa nút Đổi trả.

## 5. Tiền về đâu

| Khách đã trả bằng | Hoàn bằng | Khi nào khách nhận |
|---|---|---|
| Tiền mặt | Tiền mặt, trừ vào ca đang mở | Ngay tại quầy |
| Thẻ | Về thẻ, qua máy quẹt | Đang xử lý cho tới khi ngân hàng báo xong |
| Ví điện tử | Về ví | Đang xử lý cho tới khi ví báo xong |
| Chuyển khoản, COD | Quản lý chuyển khoản, nhập mã giao dịch | Chờ hoàn cho tới khi chuyển xong |

Khách trả thẻ không được nhận tiền mặt. Thẻ đã khóa hoặc hỏng thì Quản lý chuyển khoản.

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
| 1 | Mua online, trả ở quầy | Quét mã trên phiếu giao. Ghi cả nơi mua và nơi trả |
| 2 | Hủy đơn online trước khi giao | Hoàn hết, gồm phí giao, trong 1–3 ngày làm việc. Đơn COD chỉ cần hủy |
| 3 | Khách trả tiền rồi mới hết hàng | Hoàn phần không giao được, món còn lại giữ mức giảm |
| 4 | Chuyển khoản hai lần, hoặc thu dư | Hoàn khoản thừa, không trừ doanh thu |
| 5 | Giao không thành công | Kiểm hàng xong mới cộng kho |
| 6 | Trả nhiều lần trên một hóa đơn | Cộng dồn, không vượt số đã trả |
| 7 | Trả thẻ, muốn nhận tiền mặt | Không cho. Thẻ hỏng thì Quản lý chuyển khoản |
| 8 | Mua ca sáng, trả ca chiều | Trừ tiền mặt ở ca đang mở, không sửa ca đã đóng |
| 9 | Quản lý tự lập phiếu | Chủ duyệt |
| 10 | Đổi xong muốn đổi nữa | Lần hai cần Quản lý. Hàng lỗi thì không giới hạn |
| 11 | Mất mạng lúc hoàn thẻ | Để Đang xử lý và tự hỏi lại. Không gửi lệnh hoàn lần hai |
| 12 | Báo cáo doanh thu | Trừ vào ngày trả. Báo cáo có thêm dòng Hàng trả lại và Doanh thu thuần |
| 13 | Hoa hồng | Giảm theo tiền hoàn. Đổi size cùng món thì giữ nguyên. Kỳ lương đã khóa thì trừ ở kỳ sau (BR-11) |

## 8. Kiểm thử thêm

| # | Tình huống | Kết quả đúng |
|---|---|---|
| R-10 | Mua tại quầy hôm qua, đổi ý muốn lấy lại tiền | Không hoàn tiền, chỉ cho đổi món |
| R-11 | Mua online, nhận hàng 6 ngày trước, muốn hoàn tiền | Cho gửi yêu cầu |
| R-12 | Tiền hoàn 500.000đ và 500.100đ | Quản lý duyệt được phiếu đầu; phiếu sau phải là Chủ |
| R-13 | Quản lý duyệt phiếu do mình lập | Chặn |
| R-14 | Trả son đã mở nắp vì không hợp màu | Từ chối, trừ khi hàng lỗi |
| R-15 | Hoàn 349.000đ tiền mặt trong ca đang mở | Tiền két dự kiến giảm 349.000đ (khớp T06-15) |
| R-16 | Hai người cùng lập phiếu cho một món | Phiếu sau bị chặn vì món đã khóa |

## 9. Còn thiếu gì trước khi code

- Chưa có story và FR. Khi PO xếp POS-05 vào một mốc giao, viết story theo mục 1 → 7 rồi sinh lại RTM.
- Máy quẹt thẻ ở bản đầu là mô phỏng (D-061), nên hoàn tiền về thẻ cũng là mô phỏng.
- Nội dung quy định đổi trả đăng cho khách (S-44) nên được người hiểu luật đọc lại trước khi mở website thật.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 23/12/2026 | Bản đầu theo D-063: năm bước, cách tính, chín ví dụ, trạng thái, 13 trường hợp, hình 65 → 67 | BA (Claude) · PO duyệt quy tắc và giao diện |
