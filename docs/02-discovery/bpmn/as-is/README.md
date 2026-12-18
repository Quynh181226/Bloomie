# DOC-08 — BPMN As-is (Mô hình quy trình hiện trạng)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-08 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | **Hypothetical AS-IS, chờ kiểm chứng.** 6 sơ đồ BPMN 2.0 (`.bpmn` + `.svg`) do Claude sinh từ đặc tả (D-036), review không còn lỗi Critical / Major ([review.md](review.md)). Chưa phỏng vấn |
| Công cụ | Claude sinh file BPMN 2.0 có tọa độ + ảnh `.svg` (D-036, thay D-030). Mở / sửa được bằng Visual Paradigm (Import BPMN), Camunda Modeler, bpmn.io; prompt VP AI chỉ để tham khảo |
| Liên quan | DOC-07 Pain Points, DOC-05 Personas, DOC-12 Business Rules v1.2, DOC-09 BPMN To-be (Day 04–05) |

## 1. Bộ file

| File | Nội dung |
|---|---|
| [process-specifications.md](process-specifications.md) | Đặc tả 3 quy trình / 6 sơ đồ: participant, từng bước, gateway, dữ liệu, ngoại lệ, PPH — **nguồn nghiệp vụ duy nhất** |
| [visual-paradigm-prompts.md](visual-paradigm-prompts.md) | Prompt sinh 6 sơ đồ + prompt kiểm tra/sửa |
| `ASIS-xx-*.bpmn` | **Sơ đồ chính thức** BPMN 2.0 XML, có tọa độ (D-036) |
| `ASIS-xx-*.svg` | Ảnh của file `.bpmn` cùng tên, xem trực tiếp trên GitHub |
| [review.md](review.md) | Kết quả review 6 sơ đồ theo 14 tiêu chí |
| `../../images/fig-19 → fig-24` | Hình tham chiếu đã dùng trước D-036; nay chỉ để đọc tài liệu |

## 2. Ba quy trình, sáu sơ đồ

![Phụ thuộc giữa ba quy trình AS-IS](../../images/fig-24-cross-process-payroll.svg)

| Quy trình | Sơ đồ | Tên | Lane | Số phần tử trong đặc tả | Hình tham chiếu | Sơ đồ BPMN |
|---|---|---|---|---|---|---|
| ASIS-01 Bán hàng | ASIS-01A | Bán tại quầy | Quản lý · Bán hàng/Thu ngân · Kho (+ pool Khách) | 23 | fig-19 | ✅ [ASIS-01A-in-store.svg](ASIS-01A-in-store.svg) |
| | ASIS-01B | Đơn Facebook/Zalo | Bán hàng online · Kho (+ pool Khách, Vận chuyển) | 29 | fig-20 | ✅ [ASIS-01B-online-order.svg](ASIS-01B-online-order.svg) |
| ASIS-02 Ca & công | ASIS-02A | Xếp ca tuần | Quản lý · Nhân viên | 18 | fig-21 | ✅ [ASIS-02A-shift-scheduling.svg](ASIS-02A-shift-scheduling.svg) |
| | ASIS-02B | Chấm công một ca | Nhân viên · Quản lý | 17 | fig-22 | ✅ [ASIS-02B-attendance.svg](ASIS-02B-attendance.svg) |
| | ASIS-02C | Chốt bảng công tháng | Quản lý · Nhân viên | 10 | fig-22 | ✅ [ASIS-02C-monthly-timesheet.svg](ASIS-02C-monthly-timesheet.svg) |
| ASIS-03 Lương | ASIS-03 | Tính lương bằng Excel | Chủ · Quản lý · Nhân viên | 28 | fig-23 | ✅ [ASIS-03-payroll.svg](ASIS-03-payroll.svg) |

Hình tham chiếu đầy đủ: [fig-19](../../images/fig-19-asis-01a-in-store.svg) · [fig-20](../../images/fig-20-asis-01b-online-order.svg) · [fig-21](../../images/fig-21-asis-02a-shift-scheduling.svg) · [fig-22](../../images/fig-22-asis-02bc-attendance.svg) · [fig-23](../../images/fig-23-asis-03-payroll.svg) · [fig-24 phụ thuộc giữa 3 quy trình](../../images/fig-24-cross-process-payroll.svg)

## 3. Vì sao tách 6 sơ đồ (D-027 — đã chốt)

- **ASIS-01 → 01A + 01B:** hai kênh có trigger, participant và ngoại lệ khác nhau (01B có đơn vị vận chuyển, đơn hoàn). Gộp chung một sơ đồ ~54 phần tử + 3 pool → AI sinh dễ chồng chéo, khó đọc.
- **ASIS-02 → 02A + 02B + 02C:** xếp ca chạy mỗi tuần, chấm công chạy mỗi ca, chốt công chạy mỗi tháng — ba *process instance* khác nhau. Gộp thành một luồng sẽ phải vẽ "lặp đến cuối tháng", sai ngữ nghĩa BPMN.
- **ASIS-03** giữ một sơ đồ, chia 2 phần bằng Link Event nếu quá rộng.
- Master Plan yêu cầu "3 sơ đồ" theo nghĩa **3 quy trình**; số trang sơ đồ không đổi phạm vi.

## 4. Quy ước

### 4.1 Ký pháp dùng

| Ký hiệu | Dùng khi | Ví dụ |
|---|---|---|
| Start Event / Timer Start / Message Start | Bắt đầu theo sự kiện / theo lịch / khi nhận tin | "Đến kỳ tính lương" là Timer Start |
| End Event | Mỗi nhánh kết thúc có tên kết quả | "Đơn bị hủy", "Hủy giao dịch" |
| Task | Một việc do **một** vai trò làm, tên bắt đầu bằng động từ | "Ghi giờ vào sổ chấm công" |
| Exclusive Gateway (×) | Rẽ nhánh theo câu hỏi; mỗi nhánh có nhãn điều kiện | "Còn hàng?" → Có / Không |
| Intermediate Message Catch | Chờ tin từ bên ngoài | "Nhận kết quả giao hàng" |
| Link Event | Nối hai phần của sơ đồ dài | "Sang phần 2 (A)" |
| Sequence Flow (nét liền) | Thứ tự trong cùng pool | |
| Message Flow (nét đứt) | Trao đổi với pool khác | Khách → "Tiền / chuyển khoản" |
| Collapsed Pool | Bên ngoài không mô hình bên trong | Khách hàng, Đơn vị vận chuyển |
| Data Object | Sổ, file Excel, tin nhắn, chứng từ | "Sổ chấm công" |
| Text Annotation đỏ | Pain point giả thuyết PPH-xx | "PPH-14: Dễ quên ghi giờ vào/ra" |

Không dùng Parallel Gateway ở As-is: chưa có căn cứ việc nào chạy song song.

### 4.2 Trình bày

Nhãn tiếng Việt, giữ thuật ngữ BPMN tiếng Anh trong tài liệu · luồng trái → phải · màu trắng / navy / xám nhạt, pain point đỏ · mỗi sơ đồ ghi "Hypothetical AS-IS – Pending Validation".

### 4.3 Lưu file (D-028, cập nhật theo D-036)

| Định dạng | Ghi chú |
|---|---|
| `.bpmn` | Nguồn chính thức, chỉnh sửa được. Tên: `ASIS-01A-in-store`, `ASIS-01B-online-order`, `ASIS-02A-shift-scheduling`, `ASIS-02B-attendance`, `ASIS-02C-monthly-timesheet`, `ASIS-03-payroll` |
| `.svg` | Ảnh cùng tên, sinh cùng lúc với `.bpmn` |
| Đặc tả | Sửa [process-specifications.md](process-specifications.md) trước, rồi sinh lại sơ đồ — không sửa tay file `.bpmn` rồi để đặc tả lệch |

Kiểm tra tự động mỗi lần sinh: đọc được bằng `bpmn-moddle` với 0 cảnh báo; đúng 1 Start; mọi phần tử đi tới được từ Start và tới được một End; mọi nhánh gateway có nhãn.

**Ghi chú ký pháp:** dữ liệu / công cụ (sổ, Excel, Zalo) ghi ở dòng chữ xanh dưới tên task và trong `documentation` của task, **không** vẽ thành phần tử Data Object để sơ đồ đỡ rối (xem review.md, Minor m-01).

## 5. Checklist nghiệm thu (mỗi sơ đồ)

Đánh ✅ khi đạt. 14 tiêu chí × 6 sơ đồ = 84 lần kiểm tra.

| # | Tiêu chí | 01A | 01B | 02A | 02B | 02C | 03 |
|---|---|---|---|---|---|---|---|
| 1 | Là BPMN 2.0 (pool, lane, gateway ×), không phải flowchart | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Đủ mọi bước trong đặc tả, đúng nhãn, không thêm bước | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Mỗi task/gateway nằm đúng lane | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Start Event đúng loại (thường / timer / message) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Mọi nhánh kết thúc bằng End Event có tên | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 | Gateway có câu hỏi; mọi nhánh có nhãn điều kiện | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Đủ nhánh ngoại lệ trong đặc tả | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 | Sequence Flow không đi ra ngoài pool | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 9 | Message Flow đúng chỗ; pool ngoài thu gọn | ✅ | ✅ | — | — | — | — |
| 10 | Data Object gắn đúng task | 🟨 | 🟨 | 🟨 | 🟨 | 🟨 | 🟨 |
| 11 | Pain point đỏ, đúng mã PPH, đúng task | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 12 | Không có tự động hóa / business rule To-be | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 13 | Bố cục dễ đọc, không chồng chữ; có nhãn "Hypothetical AS-IS" | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 14 | Đã lưu ảnh + nguồn chỉnh sửa | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

🟨 = dữ liệu ghi bằng chữ trên task, không phải phần tử Data Object (Minor m-01, chấp nhận). Chi tiết: [review.md](review.md).

## 6. Quy trình làm việc

| # | Ai | Việc | Đầu ra |
|---|---|---|---|
| 1 | Claude | Review nháp GPT, viết đặc tả + prompt + hình tham chiếu | ✅ Bộ file này |
| 2 | PO | Duyệt đặc tả và D-025 → D-029 | ✅ 16/12/2026 |
| 3 | ~~PO vẽ tay trong VP (D-030)~~ → Claude sinh 6 file `.bpmn` + `.svg` từ đặc tả (D-036) | ✅ 16/12/2026 (T009) |
| 4 | Claude | Kiểm tra tự động + review 14 tiêu chí ([review.md](review.md)) | ✅ |
| 5 | PO | Mở thử 1–2 file `.bpmn` trong VP / bpmn.io, nghiệm thu | ⬜ |
| 6 | — | (bỏ — file đã nằm trong thư mục này) | — |
| 7 | PO | Kiểm tra `git diff`, commit, push | ⬜ |
| 8 | PO | Sau phỏng vấn INT-01: sửa đặc tả → sinh lại sơ đồ khác thực tế | ⬜ |

**Lịch sử công cụ — đã kiểm tra 16/12/2026 (D-030, nay thay bởi D-036):** VP CE 17.2 không có AI, khóa Business Process Diagram (cần Modeler Edition). AI Chatbot VP Online cần gói Deluxe trở lên. Web Diagram Studio (gói hiện tại) có Business Process Diagram đủ ký pháp: pool/lane, task, timer/message start, gateway, data object, text annotation, message flow — nhưng không có AI. Menu Lab › Insert Diagram nhận mã BPMN 2.0 XML nhưng chỉ chèn dạng ảnh (không sửa được). Prompt trong `visual-paradigm-prompts.md` giữ làm mô tả bước khi vẽ tay.

**Mẹo vẽ tay trong VP Online:** kéo Pool rồi thả Lane vào trong; đặt kích thước chính xác ở tab *Arrange* (Width/Height/Left/Top, tọa độ con tính theo pool); chọn nhiều task rồi đặt Size một lần; double-click để sửa nhãn. Giữ mã bước (C01, G01…) trong nhãn để đối chiếu đặc tả.

## 7. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 16/12/2026 | Bản đầu: đặc tả 6 sơ đồ, 6 prompt VP AI, checklist, 6 hình tham chiếu (fig-19 → fig-24) | BA (Claude, từ nháp GPT Day 03) |
| v1.1 | 16/12/2026 | D-030: PO vẽ tay trong VP theo hình tham chiếu; ghi kết quả kiểm tra công cụ VP | BA (Claude) |
| v1.2 | 16/12/2026 | D-036: Claude sinh 6 sơ đồ BPMN 2.0 `.bpmn` + `.svg` (T009); điền checklist; thêm review.md | BA (Claude) |
