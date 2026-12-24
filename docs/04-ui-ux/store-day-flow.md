# Một ngày ở cửa hàng và danh sách chức năng

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | v0.10 |
| Ngày | 24/12/2026 |
| Trạng thái | **PO đã chốt** giờ mở cửa (D-050), hai ca chính (D-051, D-052), nhân viên bán thời gian (D-053), đóng két và bàn giao (D-054), giao việc cho từng người (D-055), kiểm tra lệch két (D-056), để tiền lại két (D-062), 3 vai trò (D-068), quy tắc máy quầy (D-069) |
| Nguồn | business-rules.md, process-specifications.md, UC-19, module-catalog.md, sitemap.md, bảng Tính năng |
| Bản Figma | [Page 6 · Luồng một ngày và chức năng](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/?node-id=39-2) |

## 1. Giờ trong ngày

![Một ngày ở cửa hàng](images/fig-60-store-day.svg)

*Hình 60 — Khách, ca làm, ca thu ngân và việc của từng người trong một ngày.*

| Giờ | Việc | Ai làm | Màn | Quy tắc |
|---|---|---|---|---|
| 06:15 – 06:45 | Chấm vào ca Sáng | Mọi người ca Sáng | W-02, W-03 | Sớm tối đa 30 phút, công tính từ 06:45 (BR-09, BR-10) |
| 06:45 | Mở danh sách việc của mình | Từng người trong ca Sáng | W-04, M-20 | Quản lý đã giao riêng cho từng người (BR-33), xem mục 6 |
| 06:50 | Đếm tiền đầu ca, mở ca két 1 | Người đứng quầy ca Sáng | W-11 | Phải chấm vào ca làm trước (BR-07). Tiền có sẵn khoảng 1.000.000đ từ ca trước (BR-40) |
| 07:00 | Mở cửa cho khách (D-050) | Cả ca | W-10 | Có ca két mở mới bán được |
| 07:00 – 14:30 | Bán tại quầy, nhận hàng | Ai trong ca cũng làm được | W-10, W-52 | Giảm trên 10% cần PIN Quản lý (BR-08); nhận hàng nhập máy là xong (BR-24) |
| 14:15 – 14:45 | Ca Chiều vào; ca Sáng làm nốt việc của mình | Hai ca | W-03, W-04 | Việc chưa xong ghi "Chưa hoàn thành", Quản lý xử lý |
| 14:30 – 14:45 | Đóng ca két 1, rồi chấm ra | Người đứng quầy ca Sáng | W-12, W-03 | Để lại két 950.000đ – 1.050.000đ (BR-40). Đóng két trước, chấm ra sau (BR-36) |
| 14:45 | Mở ca két 2 | Người đứng quầy ca Chiều | W-11 | Mỗi máy một ca két đang mở |
| 14:45 – 22:30 | Bán hàng, duyệt yêu cầu | Ca Chiều, Quản lý | W-10, M-40 | Từ 22:00 cộng phụ trội đêm (BR-17) |
| 22:30 | Ngừng nhận khách (D-050) | Ca Chiều | – | Khách đang ở quầy vẫn thanh toán xong |
| 22:30 – 22:45 | Làm nốt việc của mình, đóng ca két 2 | Ca Chiều | W-04, W-12 | Đang đếm thì không bán; lệch thì ghi lý do rồi đóng ngay, không cần PIN Quản lý (BR-15) |
| 22:45 | Chấm ra | Ca Chiều | W-03 | Ở lại sau giờ chỉ tính công khi được duyệt làm thêm |
| Cuối ngày hoặc hôm sau | Kiểm tra ca lệch két rồi chốt | Quản lý | W-14 | Đối chiếu nhiều nguồn, xem mục 7 (BR-20) |
| Cuối ngày | Xem doanh thu, ca lệch két, cảnh báo kho | Chủ, Quản lý | W-01, M-50 | Lệch két không tự trừ lương |

## 2. Cách tính

| Số | Công thức | Ví dụ (giả lập) |
|---|---|---|
| Giờ công | max(bắt đầu ca, giờ vào) đến min(kết thúc ca, giờ ra) | Ca 06:45–14:45 đủ 480 phút; ca ngắn 18:45–22:45 đủ 240 phút; 06:51 – 14:45 = 474 phút |
| Đi muộn | Vào trễ quá 5 phút ân hạn | 06:50 không muộn, 06:51 muộn 6 phút |
| Làm thêm | Lương giờ × hệ số, chỉ giờ đã duyệt | Từ 150% / 200% / 300%, 22:00–06:00 thêm 30%; ca Chiều có 45 phút mỗi tối |
| Két dự kiến | Đầu ca + bán tiền mặt + thu khác − chi khác | 1.000.000 + 4.250.000 = 5.250.000đ |
| Chênh lệch | Tiền đếm − dự kiến | 5.200.000 − 5.250.000 = −50.000đ |
| Hoa hồng | Doanh thu thuần × % nhóm hàng | Thời trang 2%, mỹ phẩm 3%, phụ kiện 3% |
| Tạm ứng | Tổng ứng trong tháng ≤ 50% lương theo công | Công 1.200.000đ, trần 600.000đ |
| Lương | Theo công + phụ cấp + hoa hồng + thưởng − tạm ứng − bồi thường | Bồi thường ≤ 30% lương tháng, phần còn lại nhân viên tự nộp (BR-22) |

## 3. Ra ca

1. Làm xong và tích việc của mình (W-04).
2. Người đứng quầy: màn chờ, Bán hàng, nhập PIN, chọn Đóng ca thu ngân, đếm tiền (W-12).
3. Đối chiếu, ghi lý do nếu lệch, rồi đóng ca ngay.
4. Chấm ra bằng PIN, webcam chụp ảnh (W-03).
5. Máy về màn chờ cho ca sau.

Người không đứng két bỏ qua bước 2 và 3.

## 4. Chức năng và màn

**Bắt buộc có (36), đã vẽ:**

| Phân hệ | Chức năng | Màn |
|---|---|---|
| Nền tảng | SYS-01 đăng nhập · SYS-02 phân quyền · SYS-03 cửa hàng, máy quầy, ngưỡng | W-00, W-02, W-98, W-99, M-00, M-60 |
| Nhân sự | HR-01 hồ sơ nhân viên | W-70 |
| Hàng hóa | PRD-01 nhóm, thương hiệu · PRD-02 sản phẩm, biến thể · PRD-03 lô, hạn dùng | W-30, W-31, W-32, W-40 |
| Mua hàng | PUR-01 nhà cung cấp, đơn đặt · PUR-02 nhận theo đơn | W-50, W-51, W-52 |
| Kho | INV-01 phiếu nhận · INV-02 tồn · INV-03 cảnh báo | W-52, W-40, W-41 |
| Khách hàng | CUS-01 hồ sơ, lịch sử mua | W-60 |
| Bán tại quầy | POS-01 bán · POS-02 giảm giá · POS-03 thanh toán, in · POS-04 người tư vấn | W-10, W-13 |
| Đơn website | ORD-02 xử lý đơn ở kho tổng | W-20 |
| Ca thu ngân | CSH-01 mở, đóng, kiểm tra lệch két | W-11, W-12, W-14 |
| Ca làm | SHF-01 ca mẫu · SHF-02 lịch tuần · SHF-03 giờ rảnh | W-71, W-72, M-01, M-10, M-11 |
| Chấm công | ATT-01 vào, ra · ATT-02 giờ công · ATT-03 chỉnh công · ATT-05 chốt công | W-03, W-73, W-74, M-12, M-40 |
| Công việc | TSK-01 giao việc theo tuần cho từng người · TSK-02 giao thêm, sửa việc, ảnh xác nhận | W-04, W-80, M-20 |
| Lương | PAY-01 chính sách · PAY-02 tạm ứng · PAY-03 bảng lương · PAY-04 phiếu lương | W-90 → W-93, M-31, M-32 |
| Báo cáo | RPT-01 bán hàng · RPT-02 doanh số, chi phí lương · RPT-04 Chủ trên app | W-01, W-95, W-96, M-30, M-50 |
| Thông báo | SYS-04 thông báo đẩy | M-70 |

**Đổi trả và website** làm từ 03/01 → 11/01/2027 (D-074): POS-05, WEB-01 → WEB-15, xem [storefront.md](storefront.md).

**Nên có (11), đã vẽ màn chính, chưa thuộc bản đầu:** SYS-05 nhật ký · PRD-04 nhập Excel · PRD-05 in tem · INV-04 kiểm kê · INV-05 xuất hủy · INV-07 tester · INV-08 trả nhà cung cấp · CSH-02 phiếu thu, chi · SHF-04 đổi ca · ATT-04 nghỉ phép · RPT-03 lợi nhuận gộp.

**Để sau (10), chưa vẽ:** INV-06, ORD-03, ORD-04, CUS-02, CUS-03, TSK-03, PAY-05, OUT-01, OUT-02, OUT-03.

## 5. Lịch tuần: từ đăng ký giờ rảnh tới lịch cuối

1. **Thứ Hai:** Bloomie mở đăng ký cho tuần sau, báo mọi người có ca trên app, cả toàn và bán thời gian (M-11, D-081).
2. **Đến hết thứ Bảy:** mỗi người gửi giờ rảnh từng ngày, chọn ca có sẵn hoặc nhập giờ riêng từ 4 tiếng (M-11).
3. **Trong tuần:** Quản lý xếp người toàn thời gian trước, rồi xếp bán thời gian vào khung giờ còn thiếu (W-72).
4. **Chủ nhật:** Quản lý công bố lịch cuối. Còn thiếu người thì ghi lý do (W-72).
5. **Trong tuần làm:** nhân viên xem lịch trên app và chấm công theo giờ được xếp (M-10, W-03).

![Đếm người theo khung giờ](images/fig-61-part-time-coverage.svg)

*Hình 61 — Vì sao phải đếm theo khung giờ, và cách bù người thiếu.*

| Tình huống | Hệ thống làm gì | Quy tắc |
|---|---|---|
| Xếp người bán thời gian dưới 4 hoặc trên 8 tiếng một ngày | Không lưu | BR-34 |
| Xếp ngoài giờ rảnh, hoặc xếp người chưa đăng ký | Cảnh báo, Quản lý vẫn xếp được | BR-34 |
| Muốn sửa đăng ký sau thứ Bảy | Không sửa được, nhắn Quản lý | BR-34 |
| Một khung giờ thiếu người | Báo thiếu mấy người, từ giờ nào | BR-35 |
| Đi muộn, về sớm | Tính theo giờ được xếp | BR-10 |
| Việc trong ca | Quản lý giao riêng cho người đó như mọi người khác | BR-33 |

Năm ca ngắn trên Figma là giờ mẫu: Đầu sáng 06:45–10:45, Trưa 10:45–14:45, Đầu chiều 14:45–18:45, Tối 18:45–22:45, Chiều tối 16:45–22:45. Quản lý thêm, sửa ở W-71.

## 6. Giao việc cho từng người

![Giao việc cho từng người](images/fig-62-task-assignment.svg)

*Hình 62 — Quản lý giao lúc nào cũng được; mỗi người một danh sách.*

| Khi nào | Quản lý làm gì | Màn |
|---|---|---|
| Sau khi công bố lịch tuần sau (Chủ nhật) | Giao việc cho cả tuần: bấm ô của từng người, từng ngày | W-80 · Giao việc theo tuần |
| Trước ngày hoặc trước ca | Thêm, bớt, đổi việc của một người | W-80 · Việc của một người |
| Ngay trong ca | Giao thêm việc phát sinh | W-80 · Giao một việc |

| Tình huống | Hệ thống làm gì |
|---|---|
| Giao một việc cho hai người | Tạo hai việc riêng, mỗi người tự tích việc của mình |
| Người khác nhập PIN để tích hộ | Không cho; Quản lý đổi người làm |
| Đổi người, dời ngày, bỏ việc | Báo cả người cũ và người mới |
| Lịch đổi, người làm không còn ca đó | Việc thành "chưa có người làm", Quản lý chọn người khác |
| Lịch tuần chưa công bố | Chưa giao cho tuần đó được |
| Hết ca chưa làm xong | Ghi "Chưa hoàn thành"; Quản lý giao lại, dời ngày hoặc bỏ. Không trừ lương |

Việc mẫu chỉ để giao nhanh, Bloomie không tự giao.

## 7. Kiểm tra lệch két

![Két lệch: đóng ca trước, kiểm tra sau](../03-analysis/images/fig-16-cash-discrepancy.svg)

*Hình 16 — Người đứng quầy ghi lý do rồi đóng ca; Quản lý đối chiếu nhiều nguồn rồi mới chốt.*

1. **Người đứng quầy (W-12):** để tiền lại két, đếm tiền nộp, thấy lệch thì ghi lý do, đóng ca. Không cần PIN Quản lý, dù lệch bao nhiêu.
2. **Bloomie:** đưa ca vào danh sách "Chờ kiểm tra". Lệch quá 200.000đ thì báo Quản lý ngay (mức này sửa được ở W-98).
3. **Quản lý (W-14):** xem từng nguồn, ghi kết quả. Chưa đủ thì lưu tạm.
4. **Quản lý chốt:** chọn kết luận, ghi chú. Người chốt phải khác người đứng ca. Mở lại phải ghi lý do.

| Nguồn | Ai điền |
|---|---|
| Tiền đầu ca, hóa đơn tiền mặt, trả hàng và hủy hóa đơn, thu chi khác | Bloomie điền sẵn |
| Chuyển khoản | Bloomie điền số máy ghi, Quản lý so với sao kê |
| Đếm lại két, camera, nguồn khác | Quản lý xem rồi ghi. Camera nằm ngoài phần mềm |
| Lý do lệch | Người đứng quầy đã ghi lúc đóng ca |

| Két | Kết luận có thể chọn |
|---|---|
| Thiếu | Lỗi thao tác, cửa hàng chịu · Đã tìm thấy tiền · Cần bồi thường, lập biên bản |
| Thừa | Không rõ, ghi vào thu khác · Quên ghi hóa đơn, đã bổ sung · Khách đưa dư, đã trả lại |

PIN Quản lý chỉ còn dùng khi giảm giá trên 10%, để tiền lại két ngoài mức (BR-40) và khi Quản lý nhận bàn giao két (D-054).
