# DOC-07 — Interview Notes & Pain Point Analysis (Biên bản khảo sát & Phân tích điểm đau)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-07 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | **Nháp — PO đã duyệt mã, phạm vi (D-026 → D-029, PO-1 → PO-4, 16/12/2026).** Tình trạng phỏng vấn: **không phỏng vấn ngoài**, dùng kinh nghiệm của PO (D-075): [INT-02](INT-02_kinh-nghiem-PO.md), PO đã chốt 24/12/2026 |
| Người soạn | BA (từ nháp GPT Day 03) |
| Phase | 2 — Business Discovery |
| Liên quan | DOC-04 Stakeholders, DOC-05 Personas (PPH-xx), DOC-06 Interview Plan (O-/S-xx), DOC-03 Gap Analysis (GAP-xx), DOC-08 BPMN As-is, DOC-12 Business Rules v1.2 |
| File kèm | [INT-01_chu-shop_TEMPLATE.md](INT-01_chu-shop_TEMPLATE.md) · [validation-questions.md](../validation-questions.md) (thêm V-05 → V-15) |

> **Nguyên tắc trung thực (DOC-06):** tài liệu này **không chứa kết quả phỏng vấn**. Mọi pain point, nguyên nhân và quy trình là **giả thuyết** dựng từ bối cảnh giả lập cửa hàng Bloomie. Chỉ chuyển sang *Xác nhận* khi có biên bản INT-0x làm bằng chứng.

---

## 1. Tình trạng khảo sát

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Phỏng vấn chủ shop (INT-01) | ⬜ Chưa liên hệ được | Theo Master Plan mục 9: dời sang **Thứ 6–7 (18–19/12/2026)**; Day 03 làm BPMN As-is theo giả định trước |
| Phỏng vấn nhân viên (INT-02) | ⬜ Chưa liên hệ | Nhờ chủ shop giới thiệu (câu O-20) |
| Biên bản | Đã chuẩn bị mẫu | [INT-01_chu-shop_TEMPLATE.md](INT-01_chu-shop_TEMPLATE.md) — đổi tên file theo ngày thật khi phỏng vấn xong |
| Pain point thực tế (PP-xx) | 0 | Chỉ tạo PP-xx khi có câu nói hoặc số liệu từ INT-0x |

### 1b. Nguồn bổ sung: quan sát nghiệp vụ do PO cung cấp

| Mã | Ngày | Nguồn | Bối cảnh | Nội dung ghi nhận | Dùng cho |
|---|---|---|---|---|---|
| OBS-01 | 16/12/2026 | Kinh nghiệm thực tế của PO, mô tả lại qua bản phân tích GPT | **Cửa hàng thuộc chuỗi bán lẻ** nhận hàng theo đơn — *không phải cửa hàng Bloomie* | Hàng về kèm tập chứng từ (phiếu giao hàng / danh sách đóng gói theo thùng, kiện). Nhân viên tra đơn trên máy cầm tay bằng quét mã hoặc nhập mã đơn / 3 số cuối → hệ thống hiện sẵn hàng dự kiến nhận (SKU, số lượng, kiện, lô, HSD) → kiểm đếm, đối chiếu → khớp thì xác nhận; lệch thì sửa **số lượng thực nhận** (không sửa số đặt) → xác nhận ngày nhận → hệ thống tạo phiếu nhận và cập nhật tồn | Rà soát QT-03 ([review-qt03-receiving.md](../review-qt03-receiving.md)), D-031 |

> OBS-01 là **bằng chứng về thông lệ ngành**, không phải lời của người dùng mục tiêu → không tạo PP-xx từ nguồn này. PO cần xác nhận nội dung mô tả đúng trải nghiệm của mình. Kiểm chứng với cửa hàng Bloomie qua V-16 → V-20.

---

## 2. Kiến thức nền: từ bằng chứng đến yêu cầu

![Từ bằng chứng khảo sát đến yêu cầu](../images/fig-18-evidence-to-requirement.svg)

| Bước | Câu hỏi BA tự đặt | Ở đâu trong bộ tài liệu |
|---|---|---|
| 1. Bằng chứng | Người ta *nói/cho xem* gì? | Biên bản INT-0x |
| 2. Phát hiện | Hiện trạng thật sự là gì? | INT-0x mục "Câu trả lời", DOC-08 |
| 3. Pain point | Khó ở đâu, mất bao lâu, sai bao nhiêu? | Mục 5 (PPH giả thuyết) → PP-xx khi có bằng chứng |
| 4. Nguyên nhân gốc | Vì sao? Lỗi do công cụ hay do quy trình/dữ liệu? | Mục 6 |
| 5. Nhu cầu | Doanh nghiệp *cần đạt* gì (chưa nói giải pháp)? | GAP-xx (DOC-03) — mục 8 |
| 6. Chức năng | Chức năng nào trong DOC-01 đáp ứng? | Mục 7 — Traceability |
| 7. Xác nhận | Stakeholder có đồng ý không? | validation-questions.md |

**Ví dụ sai cần tránh:** nghe "Tôi tính lương bằng Excel" rồi viết ngay "Hệ thống phải có Payroll Engine". Phải hỏi tiếp: Excel gây khó ở bước nào? Do công thức, do dữ liệu công chưa chốt, hay do doanh số không ghi người? Câu trả lời quyết định giải pháp.

---

## 3. Quy ước mã (đã đối chiếu với Day 01–02)

Nháp GPT Day 03 đặt các mã mới AP-xx, BN-xx, Q01–Q30. Các mã này **trùng nghĩa** với mã đã duyệt nên **không dùng**. Bảng đối chiếu ở Phụ lục A.

| Loại | Mã dùng | Nguồn | Ghi chú |
|---|---|---|---|
| Pain point giả thuyết | **PPH-xx** | DOC-05 (PPH-01 → PPH-24), DOC-05 v1.1 (PPH-25 → PPH-29, D-026), DOC-05 v1.2 (PPH-30, PPH-31, D-031) | D-016 |
| Pain point thực tế | **PP-xx** | Biên bản INT-0x | Chưa có |
| Nhu cầu nghiệp vụ | **GAP-xx** | DOC-03 (GAP-01 → GAP-14) | Không tạo BN-xx |
| Câu hỏi phỏng vấn | **O-xx, S-xx, V-xx** | DOC-06, validation-questions.md | Câu mới: V-05 → V-15 |
| Quy trình As-is | **ASIS-01 → ASIS-03** (sơ đồ con A/B/C) | DOC-08 | Khác QT-xx (To-be) |
| Bước trong sơ đồ | S, O, A, B, C, P + số | DOC-08 process-specifications | Chỉ có nghĩa bên trong DOC-08 |

---

## 4. Bộ câu hỏi dùng cho buổi phỏng vấn Day 03

Không viết lại bộ câu hỏi. Dùng câu ⭐ trong DOC-06, cộng thêm các câu V mới phục vụ trực tiếp 3 quy trình As-is.

### 4.1 Đối chiếu 30 câu nháp GPT với bộ câu hỏi đã duyệt

| Nháp GPT | Nội dung | Câu dùng | Ghi chú |
|---|---|---|---|
| Q01 | Một giao dịch tại quầy diễn ra thế nào | O-04 ⭐ | |
| Q02 | Kiểm tra còn hàng bằng cách nào | **V-05** | Mới |
| Q03 | Đơn Facebook/Zalo được tiếp nhận ra sao | O-05 ⭐ | |
| Q04 | Khách xác nhận online có giữ hàng không | **V-06** | Mới — kiểm chứng BR-06 |
| Q05 | Khách online và tại quầy cùng mua món cuối | O-05 ⭐ (đào sâu "bán trùng") | |
| Q06 | Ai quyết định giảm giá | O-07 | |
| Q07 | Kiểm tra chuyển khoản thế nào | **V-07** | Mới |
| Q08 | Ai đóng gói, bàn giao cho vận chuyển | **V-08** | Mới |
| Q09 | Đơn giao thất bại xử lý ra sao | **V-09** | Mới |
| Q10 | Đối chiếu doanh thu và tiền mặt cuối ngày | O-15 ⭐, S-06 ⭐ | |
| Q11, Q12, Q15, Q16, Q17 | Ai xếp lịch, đăng ký rảnh, nhận lịch, đổi ca, ghi giờ | O-09 ⭐, S-02, S-03 ⭐ | |
| Q13, Q14 | Định mức người/ca; xử lý thiếu, trùng ca | **V-10** | Mới — kiểm chứng SHF-01 |
| Q18 | Quên chấm công thì ai xác nhận | S-03 ⭐ (đào sâu) + **V-11** | V-11 hỏi phía quản lý |
| Q19, Q20 | Kiểm tra công hằng ngày hay cuối tháng; lập bảng công | **V-12** | Mới |
| Q21, Q25 | Trả lương theo giờ/ngày/tháng; phụ cấp, tạm ứng | O-12 | |
| Q22, Q27, Q30 | Dữ liệu tính lương; mất bao lâu; khó nhất | O-16 ⭐, O-18 ⭐ | |
| Q23 | Hoa hồng ghi cho ai | O-10 ⭐, S-04 | |
| Q24 | Hủy/trả hàng ảnh hưởng hoa hồng | **V-13** | Mới — kiểm chứng BR-11, BR-16 |
| Q26 | Ai lập, ai duyệt bảng lương | O-14 + **V-14** | V-14 hỏi số vòng sửa |
| Q28, Q29 | Nhân viên xem lương thế nào; phản ánh sai | S-07 ⭐ + **V-15** | V-15 hỏi phía chủ shop |

### 4.2 Câu hỏi mới V-05 → V-15

Loại: **M** = mở, **Đ** = đóng. Các câu này được thêm vào [validation-questions.md](../validation-questions.md) mục 4 và sẽ chuyển vào DOC-06 v1.1 khi PO duyệt.

| Mã | Câu hỏi (không dẫn dắt) | Loại | Dành cho | Kiểm chứng |
|---|---|---|---|---|
| V-05 | Khi khách hỏi một mẫu, size cụ thể, nhân viên biết còn hàng bằng cách nào? Lần gần nhất tìm không thấy hàng thì xử lý ra sao? | M | Chủ shop, NV | PPH-16, ASIS-01A |
| V-06 ⭐ | Khi khách online đã chốt nhưng chưa giao, món hàng đó có được để riêng không? Nếu có khách tại quầy hỏi đúng món đó thì sao? | M | Chủ shop | BR-06, PPH-22, ASIS-01B |
| V-07 | Khi khách nói đã chuyển khoản, ai kiểm tra và kiểm tra ở đâu? Đã bao giờ nhầm chưa? | M | Chủ shop, thu ngân | ASIS-01A/01B |
| V-08 | Đơn online do ai lấy hàng, ai đóng gói, ai gọi đơn vị vận chuyển? Kho biết có đơn mới qua đâu? | M | Chủ shop, NV kho | PPH-23, ASIS-01B |
| V-09 | Lần gần nhất có đơn giao không thành công, hàng quay về được kiểm tra và ghi lại thế nào? Tiền khách đã chuyển xử lý ra sao? | M | Chủ shop | ASIS-01B, ORD-02 |
| V-10 ⭐ | Mỗi ca thường cần ít nhất bao nhiêu người? Lần gần nhất ca bị thiếu người hoặc xếp trùng là chuyện gì, xử lý thế nào? | M | Chủ shop / quản lý | SHF-01, PPH-08, ASIS-02A |
| V-11 | Khi sổ chấm công thiếu giờ vào/ra, ai xác nhận lại, dựa vào đâu? Lần sửa đó có được ghi lại không? | M | Quản lý | PPH-09, ATT-03, ASIS-02B |
| V-12 | Sổ chấm công được kiểm tra vào lúc nào (cuối ca, cuối ngày, cuối tháng)? Bảng công tháng được lập và ai xác nhận? | M | Quản lý | ATT-05, ASIS-02B/02C |
| V-13 | Khi khách trả hàng hoặc hủy đơn, hoa hồng của người bán đơn đó được xử lý thế nào? | M | Chủ shop | BR-11, BR-16 |
| V-14 | Ai lập bảng lương, ai kiểm tra? Thường phải sửa mấy lần trước khi trả? File cuối cùng được lưu ở đâu? | M | Chủ shop | PPH-27, PAY-03, ASIS-03 |
| V-15 | Nhân viên biết số lương, hoa hồng của mình qua đâu, có kèm chi tiết công và doanh số không? Thắc mắc thì gửi cho ai? | M | Chủ shop | PPH-17, PPH-18, PAY-04 |

**Thứ tự ưu tiên nếu chỉ có 60 phút:** O-04, O-05, V-06, O-09, V-10, O-10, O-15, O-16, O-18 (đúng 3 quy trình DOC-08); các câu còn lại hỏi khi còn thời gian hoặc nhắn hỏi thêm sau buổi.

---

## 5. Pain Point Register — góc nhìn quy trình As-is

![Phụ thuộc giữa ba quy trình AS-IS](../images/fig-24-cross-process-payroll.svg)

Bảng dưới gom các PPH của DOC-05 theo **bước trong quy trình As-is**, thêm 5 giả thuyết mới phát hiện khi mô hình hóa (PPH-25 → PPH-29, đánh dấu 🆕). Toàn bộ ở trạng thái **Giả thuyết — chờ kiểm chứng**.

| Mã | Pain point | Bước As-is (DOC-08) | Nguyên nhân giả định | Hậu quả | GAP | Câu hỏi kiểm chứng |
|---|---|---|---|---|---|---|
| PPH-29 🆕 | Tin nhắn đặt hàng bị trôi, sót trên Facebook/Zalo | ASIS-01B O01 | Nhiều hộp thư, không có danh sách đơn chờ | Mất đơn, khách phàn nàn | GAP-01 | O-05 |
| PPH-23 | Bỏ sót đơn online cần đóng gói | ASIS-01B O07–O08 | Đơn chuyển cho kho qua tin nhắn/giấy | Giao trễ, mất đơn | GAP-01 | V-08 |
| PPH-16 | Không biết còn hàng bán được không | ASIS-01A G01, ASIS-01B O03 | Tồn ghi Excel, cập nhật chậm | Hứa bán rồi hủy | GAP-02 | V-05 |
| PPH-22 | Tồn trên sổ khác tồn có thể bán | ASIS-01A S10, ASIS-01B O05, O11 | Không giữ hàng cho đơn đã chốt; trừ tồn thủ công | Bán vượt tồn, hủy đơn | GAP-02 | V-06 |
| PPH-28 🆕 | Nhầm size/màu khi bán hoặc đóng gói | ASIS-01A S02, ASIS-01B O09 | Biến thể không có mã riêng, ghi tay | Giao sai hàng, đổi trả | GAP-13 | O-04, V-08 |
| PPH-25 🆕 | Sổ bán/đơn không ghi người tư vấn, người chốt đơn | ASIS-01A S09, ASIS-01B O05, ASIS-03 P02 | Sổ không có cột người bán hoặc ghi không đều | Không biết ai hưởng hoa hồng | GAP-08 | O-10, S-04 |
| PPH-04 | Không biết lệch tiền ở ca nào, ai phụ trách | ASIS-01A S07 | Tiền mặt, chuyển khoản không gắn ca, thu ngân | Khó truy trách nhiệm | GAP-11 | O-15, S-06 |
| PPH-07 | Xếp ca qua nhóm Zalo dễ nhầm | ASIS-02A A01, A07 | Lịch nằm trong tin nhắn, nhiều bản | Đi nhầm ca | GAP-04 | O-09 |
| PPH-13 | Nhân viên không biết lịch ca mới nhất | ASIS-02A A08, A11 | Lịch sửa xong báo lại bằng tin nhắn | Vắng ca | GAP-04 | S-02 |
| PPH-08 | Không thấy trước ca thiếu người | ASIS-02A G02, ASIS-02B G02 | Không có định mức, kiểm tra bằng mắt | Ca chạy thiếu người | GAP-04 | V-10 |
| PPH-14 | Quên ghi giờ vào/ra ca | ASIS-02B B05, B07 | Chấm công bằng sổ, không ai nhắc | Thiếu giờ công | GAP-05 | S-03 |
| PPH-09 | Quên chấm công; sửa công không có dấu vết | ASIS-02B B11, ASIS-02C C05 | Sửa bằng gạch, ghi đè trên sổ/Excel | Tranh cãi giờ công | GAP-06 | V-11 |
| PPH-11 | Mất thời gian chốt công | ASIS-02C C02, ASIS-03 P06 | Cộng tay từ nhiều trang sổ | Chậm tính lương | GAP-05 | V-12 |
| PPH-26 🆕 | Hoa hồng cộng tay từ nhiều sổ, dễ sai | ASIS-03 P08 | Doanh số ở sổ quầy + Excel online, không gắn người | Sai thu nhập, tranh cãi | GAP-09 | O-10, V-13 |
| PPH-27 🆕 | Nhiều phiên bản file lương, khó biết bản cuối | ASIS-03 P10, P13 | Sửa nhiều vòng, lưu nhiều file | Trả theo bản sai | GAP-10 | V-14 |
| PPH-03 | Chủ mất 1–2 ngày kiểm tra bảng lương | ASIS-03 P12 | Phải dò lại nguồn từng dòng | Tốn thời gian chủ | GAP-10 | O-16 |
| PPH-17 | Nhân viên không biết hoa hồng được ghi nhận thế nào | ASIS-03 P14 | Chỉ nhận con số tổng qua Zalo | Mất niềm tin | GAP-09 | S-07, V-15 |
| PPH-18 | Khó phản hồi sai sót lương | ASIS-03 E03 | Không có kênh, mốc thời gian phản hồi | Sửa muộn, sửa nhiều vòng | GAP-10 | S-07, V-15 |

**Ghi nhận nhưng không vẽ trong Day 03** (không thuộc 3 quy trình của Master Plan): PPH-05, PPH-20, PPH-21 (hạn dùng, lô — QT-03); PPH-10 (việc theo ca — QT-07); PPH-01, PPH-06 (báo cáo); PPH-12, PPH-19, PPH-24. Các mục này sẽ có sơ đồ To-be ở Day 04–05.

**Đã thêm** PPH-25 → PPH-29 vào DOC-05 mục 3.5 (v1.1, D-026 duyệt 16/12/2026), gắn persona:

| Mã | Persona | Mong muốn | Chức năng |
|---|---|---|---|
| PPH-25 | PS-01, PS-02 | Mỗi đơn có người tư vấn / chốt đơn | POS-04, ORD-01 |
| PPH-26 | PS-02 | Hoa hồng tính từ đơn đã gắn người | PAY-03 (BR-11, BR-16) |
| PPH-27 | PS-01, PS-02 | Một bảng lương duy nhất, duyệt rồi khóa | PAY-03 (BR-14) |
| PPH-28 | PS-03, PS-04 | Chọn đúng biến thể có SKU riêng | PRD-02, POS-01 (BR-01) |
| PPH-29 | PS-03 | Mọi đơn online nằm trong một danh sách có trạng thái | ORD-01, ORD-02 |

**Thêm sau rà soát QT-03 (D-031, 16/12/2026)** — không thuộc 3 quy trình As-is đã vẽ; nguồn là OBS-01 (mục 1b), vẫn là **giả thuyết** với cửa hàng Bloomie:

| Mã | Persona | Pain point | GAP | Chức năng | Câu hỏi kiểm chứng |
|---|---|---|---|---|---|
| PPH-30 | PS-04, PS-02 | Hàng NCC giao thiếu/hỏng không có chứng từ, khó đòi bù | GAP-14 | INV-01 (BR-23, BR-25) | V-17, V-18 |
| PPH-31 | PS-02 | Không biết hàng đã đặt còn bao nhiêu chưa về | GAP-14 | PUR-02 (BR-23) | V-16, V-19 |

---

## 6. Root Cause Analysis — 5 Whys cho 3 vấn đề chính

Bổ sung cho cây nguyên nhân ở [DOC-03 mục 3](../../01-research/gap-analysis.md) (fig-07). Đây là **chuỗi giả thuyết cần kiểm chứng**, không phải kết luận.

| Cấp | Bán vượt tồn (ASIS-01) | Sai, thiếu giờ công (ASIS-02) | Tính lương chậm, sai (ASIS-03) |
|---|---|---|---|
| Hiện tượng | Đơn online đã chốt nhưng kho không còn hàng | Cuối tháng thiếu giờ vào/ra của nhiều ca | Mất 1–2 ngày, vẫn có nhân viên thắc mắc |
| Why 1 | Món đó vừa được bán tại quầy | Nhân viên quên ghi sổ | Phải ghép công + doanh số + tạm ứng từ nhiều file |
| Why 2 | Quầy không biết món đó đã có khách online chốt | Không ai nhắc, không đối chiếu với lịch ca trong ngày | Mỗi nguồn ghi một kiểu, doanh số không ghi người bán |
| Why 3 | Khi chốt đơn, hàng không được trừ hoặc để riêng | Lịch ca (Zalo/Excel) và sổ công tách rời | Công chưa được chốt trước kỳ lương, còn tranh chấp |
| Why 4 | Tồn chỉ cập nhật thủ công khi rảnh / cuối ngày | Phát hiện thiếu khi đã muộn, phải nhớ lại | Không có mốc "khóa dữ liệu" trước khi tính |
| **Gốc** | **Không phân biệt tồn thực và tồn khả dụng; không có cơ chế giữ hàng chung cho hai kênh** | **Bản ghi công không gắn với ca được xếp** | **Không có định danh chung (nhân viên – ca – kỳ) nối dữ liệu công và doanh số** |
| GAP / BR | GAP-02 · BR-06 | GAP-05, GAP-06 · BR-09, BR-10 | GAP-08 → GAP-10 · BR-11, BR-12, BR-14 |

**Nhận xét:** cả ba gốc đều là vấn đề **quy trình và dữ liệu**, không phải do "dùng Excel". Thay Excel bằng phần mềm mà không gắn dữ liệu với *ca* và *người* thì lỗi vẫn còn. Đây là cơ sở cho hướng "lấy ca làm trục" (VP-01, D-018).

---

## 7. Pain Point Traceability Matrix

Mã chức năng đã đối chiếu với danh mục DOC-01 mục 6 (bản gốc, chỉ đọc). Mức MoSCoW giữ nguyên, **không nâng mức**.

| Pain point | ASIS | QT (To-be) | GAP | Chức năng Bloomie | MoSCoW | BR |
|---|---|---|---|---|---|---|
| PPH-29, PPH-23 | 01B | QT-02 | GAP-01 | ORD-01, ORD-02 | Must | — |
| PPH-16, PPH-22 | 01A, 01B | QT-01, QT-02 | GAP-02 | INV-02, ORD-01, POS-01 | Must | BR-06 |
| PPH-28 | 01A, 01B | QT-01, QT-02 | GAP-13 | PRD-02, POS-01 | Must | BR-01 |
| PPH-25 | 01A, 01B, 03 | QT-01, QT-02, QT-08 | GAP-08 | POS-04, ORD-01, PAY-03 | Must | BR-11, BR-16 |
| PPH-04 | 01A | QT-06 | GAP-11 | CSH-01 (Must), CSH-02 (Should) | Must / Should | BR-07, BR-15, BR-20 |
| PPH-07, PPH-13 | 02A | QT-04 | GAP-04 | SHF-02, SHF-03, SYS-04 | Must | — |
| — (đổi ca) | 02A | QT-04 | GAP-04 | SHF-04 | **Should** | — |
| PPH-08 | 02A, 02B | QT-04 | GAP-04 | SHF-01, SHF-02 | Must | — |
| PPH-14 | 02B | QT-05 | GAP-05 | ATT-01, ATT-02 | Must | BR-09, BR-10 |
| PPH-09 | 02B, 02C | QT-05 | GAP-06 | ATT-03, ATT-05; SYS-05 (nhật ký) | Must; SYS-05 Should | BR-10 |
| — (nghỉ đột xuất) | 02B | QT-04, QT-05 | GAP-04 | ATT-04 | **Should** | — |
| PPH-11 | 02C, 03 | QT-05, QT-08 | GAP-05 | ATT-05, PAY-03 | Must | BR-10 |
| PPH-26 | 03 | QT-08 | GAP-09 | POS-04, PAY-01, PAY-03 | Must | BR-11, BR-16 |
| PPH-27 | 03 | QT-08 | GAP-10 | PAY-03 | Must | BR-14 |
| PPH-03 | 03 | QT-08 | GAP-10 | PAY-01 → PAY-03 | Must | BR-12 → BR-14, BR-22 |
| PPH-17, PPH-18 | 03 | QT-08 | GAP-09, GAP-10 | PAY-04, POS-04 | Must | BR-11, BR-16 |
| PPH-10 (ghi nhận) | 02B (B06) | QT-07 | GAP-07 | TSK-01, TSK-02 | Must | — |
| PPH-01 (ghi nhận) | Xuyên quy trình | Xuyên phân hệ | GAP-12 | RPT-01, RPT-02, RPT-04 | Must | — |
| PPH-30, PPH-31 | — (To-be QT-03, OBS-01) | QT-03 | GAP-14 | PUR-01, PUR-02, INV-01 | Must (D-031) | BR-23 → BR-28 |

**Sửa so với nháp GPT:** "Phân hệ công việc" → TSK-01, TSK-02; "Phân hệ báo cáo" → RPT-01, RPT-02, RPT-04 (D-020); bổ sung ORD-01 cho người chốt đơn online (BR-16); ghi rõ SHF-04, ATT-04, CSH-02, SYS-05 là **Should**.

---

## 8. Business Needs — dùng GAP-xx, không tạo BN-xx

Nháp GPT đề xuất 15 Business Needs (BN-01 → BN-15). Đối chiếu cho thấy 14/15 đã có trong **GAP-01 → GAP-12** của DOC-03 (GAP là "khoảng cách cần lấp" = nhu cầu nghiệp vụ). Tạo BN song song sẽ làm RTM (DOC-18) có hai gốc cho cùng một nhu cầu.

| BN (nháp GPT) | Nội dung | Dùng |
|---|---|---|
| BN-01 | Quản lý tập trung đơn hàng các kênh | GAP-01 |
| BN-02 | Kiểm soát tồn khả dụng | GAP-02 |
| BN-03 | Quản lý hàng theo biến thể | **GAP-13** — thêm vào DOC-03 v1.1 (PO-2 duyệt 16/12/2026) |
| BN-04 | Kiểm soát lô, hạn sử dụng | GAP-03 |
| BN-05 | Xác định người phụ trách doanh số | GAP-08 |
| BN-06 | Truy vết giao dịch thu ngân | GAP-11 |
| BN-07 | Lịch làm việc thống nhất | GAP-04 |
| BN-08 | Ghi nhận giờ công chính xác | GAP-05 |
| BN-09 | Kiểm soát điều chỉnh giờ công | GAP-06 |
| BN-10 | Theo dõi công việc theo ca | GAP-07 |
| BN-11 | Giảm thời gian tổng hợp lương | GAP-10 |
| BN-12 | Tính hoa hồng nhất quán | GAP-09 |
| BN-13 | Kiểm soát phiên bản bảng lương | GAP-10 (duyệt, khóa — BR-14) |
| BN-14 | Minh bạch thông tin thu nhập | GAP-09, GAP-10 (PAY-04) |
| BN-15 | Báo cáo kịp thời | GAP-12 |

> Các GAP là đầu vào cho BRD, SRS và RTM; **không phải** chức năng mới cần thêm vào MVP (D-019).

---

## 9. Mẫu biên bản và cách cập nhật sau phỏng vấn

Mẫu đầy đủ: [INT-01_chu-shop_TEMPLATE.md](INT-01_chu-shop_TEMPLATE.md) (theo DOC-06 mục 7, bổ sung cột liên kết ASIS và PPH).

Sau mỗi buổi phỏng vấn:

1. Đổi tên file mẫu thành `INT-01_chu-shop_<ddmmyyyy>.md`, điền câu trả lời gần nguyên văn, ẩn danh.
2. Với mỗi PPH ở mục 5: ghi **Xác nhận / Bác bỏ / Một phần / Chưa hỏi**, kèm câu nói làm bằng chứng. PPH được xác nhận → tạo PP-xx trỏ về PPH đó.
3. So bước thực tế với sơ đồ DOC-08: bước nào khác → sửa đặc tả + prompt, sinh lại sơ đồ, ghi vào lịch sử phiên bản.
4. Chính sách thực tế khác DOC-12 (vd shop đang phạt tiền đi muộn) → **ghi nhận như dữ kiện As-is**, không sửa BR; đưa vào DECISION_LOG nếu cần quyết định.
5. Cập nhật trạng thái ⬜/✅/❌/⚠️ trong validation-questions.md.

---

## 10. Vấn đề cần PO quyết định

| # | Vấn đề | Đề xuất của BA | Quyết định |
|---|---|---|---|
| PO-1 | Dùng mã nào cho pain point và nhu cầu Day 03 | Giữ PPH/PP/GAP; không tạo AP/BN; thêm PPH-25 → PPH-29, V-05 → V-15 (D-026) | ✅ Duyệt |
| PO-2 | Có thêm GAP-13 "Nhầm biến thể size/màu" vào DOC-03 không | Thêm (nhỏ, có PPH-19, PPH-28 làm nền) hoặc để PRD-02 truy vết thẳng từ PPH | ✅ Thêm GAP-13 |
| PO-3 | Lịch phỏng vấn | Dời INT-01 sang 18–19/12; Day 04 vẫn làm To-be theo giả định | ✅ Duyệt |
| PO-4 | Đối chiếu tiền cuối ngày (QT-06) chưa có sơ đồ As-is | Không vẽ trong Day 03 (ngoài 3 quy trình Master Plan); giữ PPH-04 trong ASIS-01A, vẽ To-be QT-06 ở Day 05 (D-029) | ✅ Duyệt |

---

## Phụ lục A — Đối chiếu mã AP (nháp GPT) → mã chính thức

| AP | Nội dung nháp | Mã chính thức |
|---|---|---|
| AP-01 | Bỏ sót đơn online | PPH-29 🆕 (tin nhắn), PPH-23 (đóng gói) |
| AP-02 | Bán vượt tồn | PPH-16, PPH-22 |
| AP-03 | Nhầm size, màu | PPH-28 🆕 (khi bán/đóng gói); PPH-19 (khi nhập) |
| AP-04 | Không phát hiện hàng cận hạn | PPH-05, PPH-20 |
| AP-05 | Không xác định người tư vấn | PPH-25 🆕 |
| AP-06 | Khó đối chiếu tiền két | PPH-04 |
| AP-07 | Nhầm lịch làm việc | PPH-07, PPH-13 |
| AP-08 | Trùng ca, thiếu người | PPH-08 |
| AP-09 | Quên ghi giờ công | PPH-14 |
| AP-10 | Khó truy vết chỉnh công | PPH-09 |
| AP-11 | Bỏ sót công việc | PPH-10 |
| AP-12 | Tính lương mất thời gian | PPH-03, PPH-11 |
| AP-13 | Tính sai hoa hồng | PPH-26 🆕 |
| AP-14 | Khó kiểm soát bảng lương | PPH-27 🆕 |
| AP-15 | Thiếu minh bạch thu nhập | PPH-17, PPH-18 |
| AP-16 | Báo cáo chậm | PPH-01 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: tình trạng khảo sát (chưa phỏng vấn), đối chiếu câu hỏi, V-05 → V-15, pain point theo quy trình As-is, PPH-25 → PPH-29, 5 Whys, traceability, đối chiếu BN → GAP, 2 hình minh họa | PO (từ nháp GPT) |
| v1.1 | 16/12/2026 | Thêm OBS-01 (mục 1b); PPH-30, PPH-31 + dòng truy vết GAP-14 theo D-031 | PO |
| v1.2 | 24/12/2026 | Dẫn tới INT-02: kinh nghiệm của PO thay cho phỏng vấn (D-075) | PO |
