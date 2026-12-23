# Validation Questions — Danh sách giả định cần kiểm chứng

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-05 / DOC-03 (tài liệu bổ trợ) |
| Phiên bản | v1.1 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | Đang mở — cập nhật sau mỗi buổi phỏng vấn (DOC-07) |

**Mục đích:** gom mọi giả định của Day 01–02 vào một chỗ, mỗi giả định có cách kiểm chứng và câu hỏi tương ứng, để Day 03 phỏng vấn đúng trọng tâm.

Trạng thái: ⬜ Chưa kiểm chứng · ✅ Xác nhận · ❌ Bác bỏ · ⚠️ Xác nhận một phần.

## 1. Giả định nghiệp vụ (DOC-12 mục 6)

| ID | Giả định | Câu hỏi DOC-06 | TT |
|---|---|---|---|
| A-01 | Giá giống nhau mọi kênh; phí ship khách trả, không tính doanh thu | O-07 | ⬜ |
| A-02 | Toàn thời gian lương tháng theo ngày công; bán thời gian lương theo giờ | O-12 | ⬜ |
| A-03 | Không tính BHXH, TNCN ở bản đầu | O-13 | ⬜ |
| A-04 | 1 máy bán hàng, 1 kho mỗi cửa hàng | O-02 | ⬜ |
| A-05 | Mỗi đơn tại quầy có 1 người tư vấn | O-10, S-04 | ⬜ |
| A-06 | ~~Không làm ca qua 22:00~~ PO chốt: mở cửa 07:00–22:30, ca Chiều tới 22:45 (D-050, D-051) | O-11 | ❌ |
| A-07 | Shop có dùng tester, chưa theo dõi chi phí | O-06 | ⬜ |

## 2. Giả định persona (DOC-05 mục 5)

| ID | Giả định | Câu hỏi | TT |
|---|---|---|---|
| PA-01 | Chủ shop thường xem báo cáo từ xa | O-19 | ⬜ |
| PA-02 | Quản lý xếp ca qua Zalo | O-09 | ⬜ |
| PA-03 | Nhân viên đều có smartphone | S-09 | ⬜ |
| PA-04 | Nhân viên chấp nhận chấm công bằng app + selfie | S-03, S-09, **V-03** | ⬜ |
| PA-05 | Nhân viên muốn theo dõi hoa hồng | S-07 | ⬜ |
| PA-06 | Kho gặp khó với hạn sử dụng | O-06, O-08 | ⬜ |
| PA-07 | Cửa hàng có máy quét mã vạch | **V-01** | ⬜ |
| PA-08 | Mạng tại cửa hàng ổn định | **V-02** | ⬜ |
| PA-09 | Chủ shop sẵn sàng chuyển khỏi Excel/phần mềm cũ | O-17 | ⬜ |
| PA-10 | Thao tác POS < 60 giây | S-05 + usability test Tuần 4 | ⬜ |

## 3. Giả thuyết khoảng trống (DOC-03 mục 2)

| ID | Giả thuyết | Kiểm chứng bằng | TT |
|---|---|---|---|
| H-01 | Bán hàng và nhân sự đang được quản lý rời rạc (nhiều công cụ) | O-04, O-09, O-17 | ⬜ |
| H-02 | Tính lương + hoa hồng thủ công tốn 1–2 ngày/tháng | O-16 | ⬜ |
| H-03 | Đơn online gây bán vượt tồn | O-05 | ⬜ |
| H-04 | Mỹ phẩm hết hạn bị phát hiện muộn | O-06 | ⬜ |
| H-05 | Lệch két không truy được ca/người | O-15, S-06 | ⬜ |
| H-06 | Shop **đang dùng** KiotViet/Sapo/Haravan nhưng vẫn tính lương ngoài phần mềm | O-17, **V-04** | ⬜ |

## 4. Câu hỏi bổ sung (chưa có trong DOC-06)

| Mã | Câu hỏi | Loại | Dành cho | Kiểm chứng |
|---|---|---|---|---|
| V-01 | Ở quầy và kho hiện có máy quét mã vạch, máy in hóa đơn không? Loại gì? | Đóng | Chủ shop / quản lý | PA-07, NFR-09 |
| V-02 | Wifi/mạng ở cửa hàng có hay bị chập chờn không? Lần gần nhất mất mạng thì bán hàng thế nào? | Mở | Chủ shop, nhân viên | PA-08, NFR-02 |
| V-03 | Nếu phải chụp ảnh khi vào ca, bạn thấy thế nào? Vì sao? | Mở | Nhân viên | PA-04, NFR-04 (quyền riêng tư) |
| V-04 | Nếu shop đang dùng một phần mềm bán hàng, việc gì anh/chị vẫn phải làm ngoài phần mềm đó (Excel, sổ, Zalo)? | Mở | Chủ shop | H-06, DOC-03 Market Gap |
| V-05 | Khi khách hỏi một mẫu, size cụ thể, nhân viên biết còn hàng bằng cách nào? Lần gần nhất tìm không thấy hàng thì xử lý ra sao? | Mở | Chủ shop, NV | PPH-16, ASIS-01A |
| V-06 ⭐ | Khi khách online đã chốt nhưng chưa giao, món hàng đó có được để riêng không? Nếu có khách tại quầy hỏi đúng món đó thì sao? | Mở | Chủ shop | BR-06, PPH-22, ASIS-01B |
| V-07 | Khi khách nói đã chuyển khoản, ai kiểm tra và kiểm tra ở đâu? Đã bao giờ nhầm chưa? | Mở | Chủ shop, thu ngân | ASIS-01A/01B |
| V-08 | Đơn online do ai lấy hàng, ai đóng gói, ai gọi đơn vị vận chuyển? Kho biết có đơn mới qua đâu? | Mở | Chủ shop, NV kho | PPH-23, ASIS-01B |
| V-09 | Lần gần nhất có đơn giao không thành công, hàng quay về được kiểm tra và ghi lại thế nào? Tiền khách đã chuyển xử lý ra sao? | Mở | Chủ shop | ASIS-01B, ORD-02 |
| V-10 ⭐ | Mỗi ca thường cần ít nhất bao nhiêu người? Lần gần nhất ca bị thiếu người hoặc xếp trùng là chuyện gì, xử lý thế nào? | Mở | Chủ shop / quản lý | SHF-01, PPH-08, ASIS-02A |
| V-11 | Khi sổ chấm công thiếu giờ vào/ra, ai xác nhận lại, dựa vào đâu? Lần sửa đó có được ghi lại không? | Mở | Quản lý | PPH-09, ATT-03, ASIS-02B |
| V-12 | Sổ chấm công được kiểm tra vào lúc nào (cuối ca, cuối ngày, cuối tháng)? Bảng công tháng được lập và ai xác nhận? | Mở | Quản lý | ATT-05, ASIS-02B/02C |
| V-13 | Khi khách trả hàng hoặc hủy đơn, hoa hồng của người bán đơn đó được xử lý thế nào? | Mở | Chủ shop | BR-11, BR-16 |
| V-14 | Ai lập bảng lương, ai kiểm tra? Thường phải sửa mấy lần trước khi trả? File cuối cùng được lưu ở đâu? | Mở | Chủ shop | PPH-27, PAY-03, ASIS-03 |
| V-15 | Nhân viên biết số lương, hoa hồng của mình qua đâu, có kèm chi tiết công và doanh số không? Thắc mắc thì gửi cho ai? | Mở | Chủ shop | PPH-17, PPH-18, PAY-04 |
| V-16 | Shop có đặt hàng trước với nhà cung cấp không (qua Zalo, điện thoại, đơn giấy)? Ai đặt, có ghi lại số lượng đã đặt không? | Mở | Chủ shop / quản lý | D-031, PUR-02 |
| V-17 | Khi hàng về có kèm chứng từ gì (phiếu giao hàng, hóa đơn, danh sách kiện)? Trên đó có số lô, HSD không? Cho xem mẫu (che thông tin) | Mở | Quản lý / kho | D-031, BR-02, INV-01 |
| V-18 | Lần gần nhất hàng về thiếu, thừa hoặc hỏng: phát hiện lúc nào, xử lý ra sao, có đòi được nhà cung cấp không? | Mở | Quản lý / kho | PPH-30, BR-23 → BR-25 |
| V-19 | Một đơn đặt có hay về làm nhiều đợt không? Có khi nào nhận hàng không đặt trước (mua gấp, ký gửi)? | Mở | Quản lý / kho | E-01, E-09, BR-28 |
| V-20 | Nhà cung cấp nào giao nhiều nhất? Họ có gửi file danh sách hàng (Excel) trước khi giao không? | Mở | Chủ shop | A-09, PRD-04 |

> V-01 → V-04 sẽ được đưa vào DOC-06 v1.1 khi PO duyệt.
> V-16 → V-20 thêm ngày 16/12/2026 từ rà soát QT-03 ([review-qt03-receiving.md](review-qt03-receiving.md)) — dùng được ngay cho buổi phỏng vấn, không phụ thuộc D-031.
> V-05 → V-15 thêm ngày 16/12/2026 từ phân tích As-is Day 03 ([DOC-07 mục 4](interview-notes/pain-point-analysis.md)) — thay cho mã tạm Q01–Q30 của nháp GPT; PO duyệt 16/12/2026 (D-026).

## 4b. Pain point giả thuyết mới từ As-is (DOC-07)

| ID | Giả thuyết | Câu hỏi | TT |
|---|---|---|---|
| PPH-25 | Sổ bán/đơn không ghi người tư vấn, người chốt đơn | O-10, S-04 | ⬜ |
| PPH-26 | Hoa hồng cộng tay từ nhiều sổ, dễ sai | O-10, V-13 | ⬜ |
| PPH-27 | Nhiều phiên bản file lương, khó biết bản cuối | V-14 | ⬜ |
| PPH-28 | Nhầm size/màu khi bán hoặc đóng gói | O-04, V-08 | ⬜ |
| PPH-29 | Tin nhắn đặt hàng bị trôi, sót trên Facebook/Zalo | O-05 | ⬜ |

## 5. Xác minh đối thủ còn thiếu (DOC-02)

16/45 tiêu chí chưa có trang nguồn nào nói rõ (FM-01, 04, 06, 17, 18, 20, 22, 23, 27, 28, 30, 32, 33, 36, 40, 44 — FM-44 thêm 16/12/2026). Cách xác minh: dùng thử tài khoản (nếu có) hoặc đọc tài liệu hướng dẫn chính thức, chụp ảnh lưu `docs/01-research/evidence/`. Chi tiết: [competitors.md](../01-research/competitors.md) mục 5.
