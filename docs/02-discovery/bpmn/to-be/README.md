# DOC-09 — BPMN To-be (Mô hình quy trình mục tiêu)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-09 |
| Phiên bản | v2.0 — đủ 8 quy trình QT-01 → QT-08, 12 sơ đồ (vẽ lại QT-02, QT-03B, QT-08A, QT-08B) |
| Ngày cập nhật | 24/12/2026 |
| Trạng thái | **Sơ đồ BPMN 2.0 xong (D-036), review không còn lỗi Critical** ([review.md](review.md)). PO-5 → PO-8 (D-032 → D-035) và PO-9 → PO-13 (D-038 → D-042) đã chốt; không còn câu hỏi PO mở |
| Công cụ | Sinh file `.bpmn` (BPMN 2.0 XML, có tọa độ) + ảnh `.svg` từ đặc tả (D-036). Mở / sửa được bằng Visual Paradigm (Import BPMN), Camunda Modeler, bpmn.io |
| Liên quan | DOC-08 As-is, DOC-12 Business Rules v1.9, DOC-10 Glossary, `review-qt03-receiving.md` (D-031), DOC-24 nháp ([module-catalog.md](../../../05-system/module-catalog.md)), DOC-13 Use Case (Day 06) |

## 1. Bộ file

| File | Nội dung |
|---|---|
| [process-specifications.md](process-specifications.md) | Đặc tả QT-01 → QT-08: participant, từng bước, gateway, dữ liệu, quy tắc, kịch bản kiểm thử, truy vết BR → bước, câu hỏi PO — **nguồn nghiệp vụ duy nhất** |
| `QT-xx-*.bpmn` | 12 sơ đồ BPMN 2.0 (nguồn chỉnh sửa được, D-028) |
| `QT-xx-*.svg` | Ảnh của đúng file `.bpmn` cùng tên — xem trực tiếp trên GitHub |
| [review.md](review.md) | Kết quả review 12 sơ đồ theo 15 tiêu chí: kiểm tra tự động + đối chiếu tay |
| `../../images/fig-27 → fig-30` | Hình tham chiếu Day 04 (chia nhiều phần, khổ dọc), **chưa sửa theo D-065 → D-073**. Chỉ dùng file `QT-xx` |

## 2. Tám quy trình, mười hai sơ đồ

| Quy trình | Sơ đồ | Tên | Lane | Phần tử | Ảnh | Nguồn |
|---|---|---|---|---|---|---|
| QT-01 | QT-01 | Bán hàng tại quầy | Quản lý · Nhân viên đứng quầy · Bloomie (+ pool Khách) | 35 | [svg](QT-01-in-store.svg) | [bpmn](QT-01-in-store.bpmn) |
| QT-02 | QT-02 | Đơn website | Bloomie · Nhân viên kho tổng (+ pool Khách, Đơn vị giao hàng) | 23 | [svg](QT-02-online-order.svg) | [bpmn](QT-02-online-order.bpmn) |
| QT-03 | QT-03A | Đặt hàng nhà cung cấp | Quản lý · Bloomie (+ pool NCC) | 8 | [svg](QT-03A-purchase-order.svg) | [bpmn](QT-03A-purchase-order.bpmn) |
| | QT-03B | Nhận hàng theo đơn | Người nhận (ai trong ca) · Bloomie (+ pool NCC) | 14 | [svg](QT-03B-receiving.svg) | [bpmn](QT-03B-receiving.bpmn) |
| QT-04 | QT-04 | Xếp ca tuần | Quản lý · Bloomie · Nhân viên | 14 | [svg](QT-04-shift-scheduling.svg) | [bpmn](QT-04-shift-scheduling.bpmn) |
| QT-05 | QT-05A | Chấm công một ca | Nhân viên · Bloomie | 20 | [svg](QT-05A-check-in-out.svg) | [bpmn](QT-05A-check-in-out.bpmn) |
| | QT-05B | Yêu cầu chỉnh công | Nhân viên · Bloomie · Quản lý | 13 | [svg](QT-05B-attendance-correction.svg) | [bpmn](QT-05B-attendance-correction.bpmn) |
| QT-06 | QT-06 | Ca thu ngân | Quản lý · Nhân viên đứng quầy · Bloomie | 26 | [svg](QT-06-cashier-shift.svg) | [bpmn](QT-06-cashier-shift.bpmn) |
| QT-07 | QT-07A | Giao việc cho từng người | Quản lý · Bloomie · Nhân viên | 14 | [svg](QT-07A-shift-checklist.svg) | [bpmn](QT-07A-shift-checklist.bpmn) |
| | QT-07B | Một việc có hạn chót | Nhân viên · Bloomie · Quản lý | 9 | [svg](QT-07B-ad-hoc-task.svg) | [bpmn](QT-07B-ad-hoc-task.bpmn) |
| QT-08 | QT-08A | Xác nhận công, chốt công, tính, khóa bảng lương | Nhân viên · Quản lý · Bloomie · Chủ | 15 | [svg](QT-08A-monthly-payroll.svg) | [bpmn](QT-08A-monthly-payroll.bpmn) |
| | QT-08B | Phiếu lương một nhân viên | Nhân viên · Bloomie · Chủ | 9 | [svg](QT-08B-payslip-feedback.svg) | [bpmn](QT-08B-payslip-feedback.bpmn) |

*Phần tử* = event + task + gateway (không tính flow). Một quy trình tách nhiều sơ đồ khi các phần là những **lần chạy khác nhau** (D-027, D-035): đặt hàng / nhận hàng; một ca / nhiều yêu cầu chỉnh công; một lượt giao / nhiều việc; một kỳ lương / nhiều phiếu.

![QT-06 Ca thu ngân](QT-06-cashier-shift.svg)

*Hình — QT-06 Ca thu ngân: mở ca (trái), đóng ca và đối soát (giữa), xử lý thừa / thiếu theo BR-20 (phải).*

**Các quy trình nối nhau qua ca làm:**

| Từ | Sang | Nối bằng |
|---|---|---|
| QT-04 L08 lịch đã công bố | QT-05A C02 | Ca được phân của nhân viên |
| QT-04 lịch đã công bố | QT-07A V02 | Đọc lịch để biết ai làm ca nào |
| QT-06 K04 ca thu ngân mở | QT-01 S01 | Điều kiện được bán (BR-07) |
| QT-01 S12 | QT-06 K05, QT-08A P04 | Thanh toán theo ca; doanh số theo người |
| QT-05A, QT-05B | QT-08A P01 | Bảng công tháng |
| QT-08A P09 | QT-08B SE | Message Start "phiếu lương phát hành" |

Sơ đồ toàn cảnh các phân hệ: DOC-24 nháp, [module-catalog.md](../../../05-system/module-catalog.md).

## 3. Quy ước To-be

### 3.1 Ký pháp

Giữ toàn bộ ký pháp DOC-08 README mục 4.1, thêm:

| Ký hiệu | Dùng khi | Ví dụ |
|---|---|---|
| Lane **Bloomie** (nền xanh nhạt) | Việc hệ thống tự làm — *Service Task* (biểu tượng bánh răng) | "Tính tồn khả dụng, chọn lô FEFO" |
| *User Task* (biểu tượng người) | Người thao tác trên Bloomie | "Xem mức giảm, nhập PIN duyệt" |
| Message Start | Quy trình bắt đầu từ sự kiện của quy trình khác | QT-08B nhận "phiếu lương phát hành" từ QT-08A |
| Timer Start | Bắt đầu theo lịch | QT-04 đầu tuần; QT-08A cuối kỳ lương |
| Boundary Message Event (ngắt) | Sự kiện đến bất kỳ lúc nào trong một việc | Khách hủy đơn khi đang đóng gói (QT-02 B1, B2) |
| Boundary Timer Event (ngắt) | Hết giờ mà việc chưa xong | Hết giờ ca mà việc chưa tích (QT-07A B1) |
| Multi-instance song song (\|\|\|) | Nhiều người làm cùng một việc độc lập | Mỗi NV đăng ký ca rảnh (QT-04 L03); mỗi người xác nhận công (QT-08A P11) |
| Gateway (×) không câu hỏi | Gộp nhánh trước một việc chung | QT-03B M01, QT-05A M01, QT-06 M01 |
| Text Annotation **vàng** | Quyết định PO mới (hoặc đề xuất chờ PO khi còn câu hỏi mở) | "Quyết định PO (D-040, BR-07): …" |
| Text Annotation xanh dương | Ghi chú, ví dụ số, phần đặc tả sau | "Ca 06:45: vào 06:51 muộn 6 phút" |
| Mã BR / chức năng dưới tên việc | Quy tắc DOC-12 v1.5 hoặc mã chức năng áp dụng tại bước | `BR-15 · BR-20` |

### 3.2 Nguyên tắc nội dung

1. **Chỉ dùng quy tắc đã chốt** (DOC-12 v1.9, D-001 → D-075). Thiếu quy tắc → ghi *Đề xuất*, đưa vào câu hỏi PO, không tự đặt.
2. Mỗi sơ đồ một trigger (D-027); một pool cửa hàng Bloomie, đọc trái → phải; quy trình dài dùng Link Event.
3. Ca làm (Shift, QT-04, QT-05) ≠ Ca thu ngân (Cashier Shift, QT-06).
4. Tồn: tồn thực chỉ đổi khi hàng thực sự ra / vào kho; đơn chờ và đơn website chỉ đổi tồn giữ cho tới lúc bán hoặc giao đi.
5. Lương: không có khoản phạt (C-01); khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (BR-22); bảng đã khóa không sửa (BR-14).
6. Mỗi nhánh kết thúc bằng End Event có tên kết quả.

### 3.3 Sinh và sửa sơ đồ (D-036)

1. Sửa **đặc tả trước** (`process-specifications.md`): bước, gateway, nhãn nhánh.
2. Sinh lại `.bpmn` + `.svg` cùng tên, chạy kiểm tra tự động (mục 4) rồi xem ảnh.
3. Không sửa riêng file `.bpmn` mà bỏ qua đặc tả — hai nơi sẽ lệch nhau.

Mở trong Visual Paradigm: *Project → Import → BPMN 2.0*. Xem nhanh không cần cài: kéo file `.bpmn` vào trang demo của bpmn.io.

### 3.4 Lưu file (D-028)

| Định dạng | Có | Ghi chú |
|---|---|---|
| `.svg` | ✅ 12 file | Tên `QT-01-in-store.svg` … `QT-08B-payslip-feedback.svg` |
| `.bpmn` | ✅ 12 file | Cùng tên; BPMN 2.0 XML có phần DI (tọa độ) |

## 4. Kiểm tra và nghiệm thu

Kiểm tra tự động cho mỗi file (chạy lại mỗi lần sinh):

- Đọc được bằng thư viện chuẩn `bpmn-moddle` (bpmn.io), **0 cảnh báo** tham chiếu.
- Đúng **1 Start** (không tính Link catch, boundary); mọi phần tử đi tới được từ Start và tới được một End.
- Mọi task, gateway có luồng vào và ra; End không có luồng ra; gateway rẽ nhánh có nhãn ở mọi nhánh.
- Link throw có link catch cùng tên.

15 tiêu chí đối chiếu tay và kết quả từng sơ đồ: [review.md](review.md).

**Mức lỗi khi review:** *Critical* — bán lô hết hạn, bán vượt tồn khả dụng, bỏ kiểm tra ca thu ngân, trừ tồn hai lần, ghi doanh thu khi đơn online chưa Hoàn thành, tăng tồn trước khi xác nhận phiếu nhận, sửa SL đặt khi nhận, chấm công thiếu điều kiện vị trí, hai ca thu ngân mở trên một máy, đóng ca lệch > 200.000đ khi chưa xác nhận, tạo khoản phạt, tự trừ lương vì lệch két, sửa bảng lương đã khóa. *Major* — thiếu nhánh hủy / trả tồn giữ, thiếu kiểm tra lô/HSD khi nhận, thiếu cảnh báo ca thiếu người, sai ngưỡng (> 10%, < 60 ngày, 30 phút, 5 phút, 200.000đ, 30%), giao checklist khi chấm vào thất bại, tính chuyển khoản vào tiền két, hoa hồng sai người, thiếu nhánh phản hồi phiếu lương. *Minor* — nhãn dài, câu hỏi gateway khó hiểu, tên trạng thái lệch glossary, chữ chồng trên ảnh.

## 5. Đối chiếu nháp GPT

### 5.1 Day 04 (`docs/tài liệu ngày 4 của gpt claude hãy đọc nó/`)

| # | Nháp GPT | Vấn đề | Xử lý |
|---|---|---|---|
| 1 | QT-03 "nhập kho trực tiếp", BR-01/02/04 | Trái D-031 (mô hình B) | QT-03A + QT-03B, phủ BR-23 → BR-29, E-01 → E-11 |
| 2 | Lô hết hạn khi nhận "chính sách cần chốt" | BR-26 chỉ nói lô dưới ngưỡng | Lô còn hạn dưới ngưỡng → G05 → N06; lô **đã** hết hạn bị từ chối (D-032, BR-29) |
| 3 | 4 file `.drawio`, PO vẽ tay | Thay bằng file BPMN 2.0 sinh từ đặc tả | D-036 |
| 4 | Lưu ở `docs/02-discovery/bpmn/` | Register ghi `bpmn/to-be/` | Lưu ở thư mục này |
| 5 | Review theo BR-01 → BR-15 | DOC-12 đã tới BR-30 | Truy vết đủ BR-01 → BR-30 |
| 6 | Hoa hồng online "cần đối chiếu"; QT-02 gắn BR-11 | BR-16 đã chốt | O01 gán người chốt đơn; O11 ghi doanh số khi Hoàn thành |
| 7 | Kiểm tra ca thu ngân trước thanh toán | BR-07: có ca mở mới bán được | Đưa lên đầu luồng (S01, G01) |
| 8 | Hủy đơn online bằng 2 gateway | Gateway ngụ ý hỏi khách ở thời điểm cố định | Boundary Message Event trên O05, O06 |
| 9 | Commit `docs(DOC-09): ...` | Mẫu đã chốt D-015 | `Day 4 - ... [Docs] v4.0` |

### 5.2 Day 05 (`docs/ngày 5 của gpt/`)

| # | Nháp GPT | Vấn đề | Xử lý |
|---|---|---|---|
| 1 | QT-08: "− phạt", ví dụ có "Phạt −50.000đ" | Trái C-01, BR-12, BR-22 (v1.1 đã bỏ phạt) | Không có khoản phạt; khấu trừ chỉ tạm ứng + bồi thường có biên bản ≤ 30% (P06, P07) |
| 2 | QT-06: "trách nhiệm khi thiếu két cần quyết định riêng", "chuyển sang lương cần chính sách" | BR-20 đã chốt (D-010, D-012) | Thừa → thu khác; thiếu → hồ sơ Chờ xử lý, 3 loại kết luận; không tự trừ lương (K11 → G06) → 22/12 đổi theo **D-056**: thiếu và thừa đều Chờ kiểm tra, Quản lý chốt sau |
| 3 | QT-05: "giờ công khi vào muộn… cần chốt", "ngưỡng muộn… đặc tả riêng" | BR-10, BR-18 đã chốt | Công từ max(giờ ca, giờ vào); muộn quá 5 phút; cảnh báo lần 3, không phạt |
| 4 | QT-08: "hoa hồng đơn online thuộc ai… cần chốt" | BR-16 đã chốt | Người chốt đơn, khi Hoàn thành |
| 5 | Thiếu làm thêm, đêm, lễ; thiếu thưởng chuyên cần | BR-17, BR-19 | Đưa vào P04 và ví dụ (làm thêm 2 giờ × 150%) |
| 6 | Ví dụ lương thực nhận 2.325.000đ (có phạt) | Sai công thức | Ví dụ mới 2.465.000đ (T08-2) |
| 7 | Đóng ca lệch > 200.000đ: "chưa xác nhận thì đối chiếu lại" thành vòng lặp | BR-15 chỉ yêu cầu Quản lý xác nhận ngay | K09: Quản lý đếm lại cùng thu ngân rồi xác nhận, không vòng lặp → 22/12 bỏ K09 theo **D-056** |
| 8 | Module Catalog thiếu **Mua hàng** (nhà cung cấp, đơn đặt) | D-031: PUR-01, PUR-02 là Must | Thêm phân hệ Mua hàng (DOC-24 nháp) |
| 9 | Tách Identity / Organization; checklist "theo nhân viên" | Chồng chéo; chưa có quyết định | Gộp thành Nền tảng; checklist dùng chung (PO-12 → D-041, BR-33) → 22/12 đổi theo **D-055**: giao cho từng người |
| 10 | 4 file `.drawio`, `05-system/context-draft.drawio`; commit `docs(DOC-09): ...` | D-036, D-015 | `.bpmn` + `.svg`; sơ đồ phân hệ `.svg`; `Day 5 - ... [Docs] v5.0` |

Giữ nguyên từ nháp GPT: các ngưỡng 30 phút / 5 phút / 100 m / 200.000đ và ví dụ biên (07:59, 08:00, 08:35, 08:36, từ D-051 đổi theo ca 06:45; 1.600.000 / 1.590.000 / 2.010.000đ); két dự kiến 1.800.000đ; việc lẻ "kiểm kê kệ son trước 18:00"; kịch bản Vy – Minh đi xuyên phân hệ; tách trạng thái xác nhận phiếu với Đã trả.

## 6. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 17/12/2026 | Bản đầu QT-01 → QT-04: đặc tả, 4 hình tham chiếu fig-27 → fig-30, checklist 15 tiêu chí, câu hỏi PO-5 → PO-8; đối chiếu nháp GPT Day 04 | PO |
| v1.1 | 17/12/2026 | PO chốt PO-5 → PO-8 (D-032 → D-035); cập nhật đặc tả, hình fig-27, fig-29, fig-30 | PO |
| v1.2 | 18/12/2026 | D-036: sinh 12 sơ đồ BPMN 2.0 (`.bpmn` + `.svg`) thay cho PO vẽ tay; thêm QT-05 → QT-08 (Day 05); review 12 sơ đồ; đối chiếu nháp GPT Day 05 | PO |
| v1.3 | 18/12/2026 | PO chốt PO-9 → PO-13 theo đề xuất (D-038 → D-042, DOC-12 v1.4); QT-06 K02/G01 kiểm tra thêm "đã vào ca làm"; sinh lại 12 sơ đồ (nhãn phiên bản, annotation "Quyết định PO") | PO |
| v1.4 | 16/12/2026 | QT-05A sinh lại theo D-044 (chấm công tại máy quầy, PIN + ảnh webcam; BR-09 v1.5). 11 sơ đồ khác giữ nguyên | PO |
| v2.0 | 24/12/2026 | D-065 → D-073: vẽ lại QT-02 (đơn website), QT-03B (nhận xong là xong đơn), QT-08A (xác nhận công), QT-08B; đổi lane Thu ngân thành Nhân viên đứng quầy ở QT-01, QT-06 | PO |
