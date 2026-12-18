# DOC-09 — Review 12 sơ đồ BPMN To-be

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-09 — xem [README.md](README.md) |
| Ngày review | 18/12/2026 (QT-01 → QT-04: phần Day 04; QT-05 → QT-08: Day 05) |
| Người review | Claude (BA reviewer) |
| Đối chiếu với | [process-specifications.md](process-specifications.md) v1.3, DOC-12 v1.4, D-001 → D-042 |
| Kết luận | **Không còn lỗi Critical, không còn lỗi Major.** 12 sơ đồ đủ điều kiện gắn DOC-09 v1. PO-9 → PO-13 đã chốt (D-038 → D-042) và đã áp vào sơ đồ; còn 3 lỗi Minor ghi nhận |

## 1. Kiểm tra tự động

Chạy trên cả 12 file `.bpmn` sau lần sinh cuối:

| Sơ đồ | Phần tử | Sequence flow | End | Đọc bằng `bpmn-moddle` | Cấu trúc |
|---|---:|---:|---:|---|---|
| QT-01 | 35 | 36 | 6 | ✅ 0 cảnh báo | ✅ |
| QT-02 | 27 | 25 | 4 | ✅ 0 cảnh báo | ✅ |
| QT-03A | 8 | 8 | 1 | ✅ 0 cảnh báo | ✅ |
| QT-03B | 22 | 23 | 4 | ✅ 0 cảnh báo | ✅ |
| QT-04 | 14 | 15 | 2 | ✅ 0 cảnh báo | ✅ |
| QT-05A | 20 | 21 | 4 | ✅ 0 cảnh báo | ✅ |
| QT-05B | 13 | 12 | 3 | ✅ 0 cảnh báo | ✅ |
| QT-06 | 25 | 26 | 5 | ✅ 0 cảnh báo | ✅ |
| QT-07A | 12 | 10 | 3 | ✅ 0 cảnh báo | ✅ |
| QT-07B | 9 | 9 | 1 | ✅ 0 cảnh báo | ✅ |
| QT-08A | 14 | 15 | 1 | ✅ 0 cảnh báo | ✅ |
| QT-08B | 12 | 11 | 3 | ✅ 0 cảnh báo | ✅ |

*Cấu trúc* = đúng 1 Start; mọi phần tử đi tới được từ Start và tới được End; task / gateway có vào và ra; End không có ra; mọi nhánh rẽ có nhãn; Link throw có Link catch. Số phần tử khớp bảng bước trong đặc tả.

## 2. Checklist 15 tiêu chí

✅ đạt · ⚠️ đạt, có ghi chú · — không áp dụng

| # | Tiêu chí | 01 | 02 | 03A | 03B | 04 | 05A | 05B | 06 | 07A | 07B | 08A | 08B |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | BPMN 2.0 (pool, lane, gateway ×), không phải flowchart | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Đủ mọi bước trong đặc tả, đúng mã bước, không thêm bước | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Mỗi việc đúng lane; việc của Bloomie là Service Task | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Start Event đúng loại | ✅ message | ✅ message | ✅ | ✅ message | ✅ timer | ✅ | ✅ | ✅ | ✅ message | ✅ | ✅ timer | ✅ message |
| 5 | Mọi nhánh kết thúc bằng End Event có tên | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | Gateway có câu hỏi; mọi nhánh có nhãn | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Đủ nhánh ngoại lệ của quy trình | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | Kiểm tra ca thu ngân trước bước chọn hàng | ✅ | — | — | — | — | — | — | ✅ | — | — | — | — |
| 9 | Thời điểm đổi tồn / két / công đúng quy tắc | ✅ | ✅ | — | ✅ | — | ✅ | ✅ | ✅ | — | — | ✅ | — |
| 10 | Doanh thu, doanh số, hoa hồng chỉ ghi ở kết thúc thành công | ✅ | ✅ | — | — | — | — | — | — | — | — | ✅ | — |
| 11 | Message Flow đúng chỗ; pool ngoài thu gọn | ✅ | ✅ | ✅ | ✅ | — | — | — | — | — | — | — | — |
| 12 | Mã BR và annotation vàng / xanh đúng bước | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 13 | Bố cục dễ đọc, không chồng chữ; ghi "TO-BE · DOC-09" | ⚠️ M-01 | ⚠️ M-02 | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ M-03 | ✅ | ✅ | ✅ | ✅ |
| 14 | Đã lưu ảnh + nguồn chỉnh sửa | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 15 | Chạy hết kịch bản kiểm thử trong đặc tả, kết quả khớp | ✅ T01 | ✅ T02 | ✅ T03 | ✅ T03 | ✅ T04 | ✅ T05 | ✅ T05 | ✅ T06 | ✅ T07 | ✅ T07 | ✅ T08 | ✅ T08 |

## 3. Lỗi tìm thấy

### 3.1 Đã sửa trong lúc sinh sơ đồ

| Mã | Mức | Sơ đồ | Lỗi | Đã sửa |
|---|---|---|---|---|
| F-01 | Minor | QT-05A | Ghi chú ví dụ 08:30 đè nhãn End E02, E03 | Dời ghi chú lên lane Nhân viên |
| F-02 | Minor | QT-06 | Ghi chú công thức két đè chú thích cuối hình | Dời ghi chú lên lane Quản lý |
| F-03 | Minor | QT-07A | Luồng V02 → V03 đi trùng vị trí boundary timer; nhãn nhánh đè việc V04 | Dời boundary sang phải, đặt nhãn dưới |
| F-04 | Minor | QT-08A | Mã BR dưới P04 tràn khỏi khung; ghi chú công thức đè tiêu đề | Rút mã còn `PAY-03 · BR-11 → BR-13` (đủ mã trong đặc tả); dời ghi chú |
| F-05 | Minor | 05B, 07A, 08B | Annotation vàng đè phụ đề; ghi chú tràn mép phải | Dời vào trong pool, nới bề rộng tối thiểu |
| F-06 | Minor | Tất cả | Chú thích "Quyết định PO Day 04" sai với annotation Day 05 (đề xuất chờ PO) | Đổi thành "Quyết định PO / đề xuất chờ PO" |

### 3.2 Còn lại (Minor, không chặn v1)

| Mã | Sơ đồ | Ghi nhận | Đề xuất |
|---|---|---|---|
| M-01 | QT-01 | Ảnh rộng ~3.500 px (35 phần tử, một pool); xem trên GitHub phải phóng to | Chấp nhận; hình fig-27 (2 phần, khổ dọc) dùng khi đọc tài liệu |
| M-02 | QT-02 | Nhãn "Khách hủy" của hai boundary B1, B2 sát nhau | Chấp nhận |
| M-03 | QT-06 | Nhãn gateway G05 "Kết quả?" sát mã BR của K10 | Chấp nhận |

### 3.3 Quyết định PO đã áp dụng

PO chốt PO-9 → PO-13 theo đề xuất ngày 18/12/2026 (D-038 → D-042, [đặc tả mục cuối](process-specifications.md#quyết-định-po-9--po-13-day-05)). Đã sửa: QT-06 K02 kiểm tra thêm "đã vào ca làm", G01 đổi thành "Đủ điều kiện mở ca?", thêm T06-11; annotation vàng ở QT-05A, 05B, 06, 07A đổi sang "Quyết định PO"; mã BR-31 → BR-33 gắn vào bước. Sinh lại 12 sơ đồ, kiểm tra tự động đạt, 0 cảnh báo.

**16/12/2026 (D-044):** QT-05A sinh lại — chấm công tại máy chấm công ở quầy bằng PIN + ảnh webcam, bỏ Wi-Fi / GPS. Kiểm tra lại: 20 phần tử, 21 sequence flow, 4 end, `bpmn-moddle` 0 cảnh báo; ghi chú D-044 đặt ở lane Nhân viên, không đè nhãn.

Một điểm cần xác nhận khi viết user story (không cần PO quyết ngay): BR-10 ghi "về sớm tính tương tự" — đặc tả hiểu là cùng ân hạn 5 phút như đi muộn (QT-05A C09).

## 4. Rà nhất quán xuyên quy trình

| Kiểm tra | Kết quả |
|---|---|
| Ca thu ngân QT-06 K04 mở → QT-01 S01 cho bán; K07 ngừng nhận giao dịch → QT-01 không bán tiếp | Khớp BR-07 |
| Thanh toán kết hợp chỉ cộng phần tiền mặt vào két | QT-01 T01-8 = QT-06 T06-8 |
| Sự kiện "đã vào ca" chỉ phát khi chấm vào hợp lệ (QT-05A C04) | QT-07A không giao checklist khi chấm thất bại (T07-2) |
| Hoa hồng: tại quầy theo người tư vấn (QT-01 S05), online theo người chốt đơn khi Hoàn thành (QT-02 O11) | QT-08A P04 dùng đúng hai nguồn |
| Không có khoản phạt ở bất kỳ sơ đồ nào | QT-05A C05, QT-06 E04, QT-08A P06 đều ghi rõ |
| Bảng lương đã khóa không sửa | QT-08A P09, QT-08B R06 → điều chỉnh kỳ sau |
| Ca làm ≠ Ca thu ngân | QT-04, QT-05 dùng ca làm; QT-06 dùng ca thu ngân; nối bằng D-040 (phải đã vào ca làm mới mở ca thu ngân, T06-11) |
