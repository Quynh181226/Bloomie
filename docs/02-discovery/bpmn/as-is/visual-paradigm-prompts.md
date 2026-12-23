# DOC-08 — Visual Paradigm AI Prompt Library (BPMN As-is)

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-08 BPMN As-is — xem [README.md](README.md) |
| Phiên bản | v1.0 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | Đã review (Claude) — **không chạy**: gói VP hiện tại không có AI sinh BPMN; giữ làm tài liệu tham khảo (D-030) |
| Nguồn nghiệp vụ | [process-specifications.md](process-specifications.md) — khi đặc tả đổi, sửa prompt theo |

## Cách dùng

1. Mở Visual Paradigm Online → công cụ AI tạo sơ đồ BPMN (*AI BPMN Diagram Generator* / *Intelligent BPM and Analysis Suite*). Chưa kiểm tra giới hạn lượt AI và nút xuất file của tài khoản — ghi lại ở README mục 6 khi dùng lần đầu.
2. Dán **Phần chung** (mục 1) + **một** prompt sơ đồ (mục 2). Mỗi lần chỉ sinh một sơ đồ.
3. So kết quả với hình tham chiếu và checklist ([README.md](README.md) mục 5). Lỗi → dùng prompt sửa (mục 3), nêu đúng mã bước.
4. Lưu: tên sơ đồ trong VP = mã sơ đồ (vd `ASIS-01A`); xuất ảnh + nguồn theo README mục 4.
5. Nếu công cụ chỉ cho ra flowchart hoặc collaboration map thay vì BPMN 2.0 → mở sơ đồ trong BPMN editor của Visual Paradigm và sửa ký pháp bằng tay (không đổi nghiệp vụ).

Prompt viết bằng tiếng Anh (AI hiểu ký pháp BPMN tốt hơn), **nhãn trên sơ đồ bằng tiếng Việt**, cho sẵn nguyên văn để AI không tự đặt tên.

---

## 1. Phần chung — dán trước mỗi prompt sơ đồ

```text
You are a senior business process analyst and BPMN 2.0 expert.
Create ONE editable BPMN 2.0 collaboration diagram (not a flowchart, not a UML activity diagram).

PROJECT: Bloomie — AS-IS (current state) of the Bloomie store, a fictional fashion + cosmetics store.
Bloomie software does NOT exist yet in this process.
Status label to show on the diagram: "Hypothetical AS-IS – Pending Validation".

STRICT RULES
1. Use only the steps, lanes, gateways, events, data objects and annotations listed below.
   Do not add, merge, rename or reorder business steps. Do not invent policies, numbers or thresholds.
2. Every task/gateway sits in exactly ONE lane (the lane given).
3. Sequence flows stay inside one pool. Interactions with external pools use message flows (dashed).
4. External pools (if any) are COLLAPSED black-box pools: no tasks inside them.
5. Every exclusive gateway is labelled with its question; every outgoing flow is labelled with its condition
   exactly as given ("Có", "Không", ...). Every branch reaches a task or an end event.
6. Merging exclusive gateway where two flows join, unless stated otherwise.
7. Data objects are attached to tasks with dotted data associations.
8. Pain points are Text Annotations with red text/border, attached by association to the given task.
9. No automation: no system checks, no automatic stock reservation, no FEFO, no API, no GPS/selfie,
   no automatic payroll, no approval PIN, no payroll locking.
10. Layout left-to-right, no overlapping shapes or crossing labels, lanes wide enough for the text.
11. Style: white background, navy (#1E3A5F) lines and lane headers, light grey lanes, red (#F04438) pain annotations.
12. All visible labels in Vietnamese exactly as written in quotes.
```

---

## 2. Prompt sinh sơ đồ

### P-01A — ASIS-01A Bán hàng tại quầy

```text
DIAGRAM ID: ASIS-01A
TITLE: "ASIS-01A — Bán hàng tại quầy (hiện trạng giả định)"

POOLS AND LANES
- Collapsed pool: "Khách hàng"
- Pool "Cửa hàng Bloomie" with lanes (top to bottom): "Quản lý", "Bán hàng / Thu ngân", "Nhân viên kho"

FLOW (ID | lane | element | label)
SE  | Bán hàng / Thu ngân | Start event | "Khách có nhu cầu mua"
S01 | Bán hàng / Thu ngân | Task | "Tiếp nhận nhu cầu của khách"   (message flow IN from Khách hàng: "Hỏi mua")
S02 | Bán hàng / Thu ngân | Task | "Xác định mẫu, size, màu, số lượng"
G01 | Bán hàng / Thu ngân | Exclusive gateway | "Có sẵn ở quầy?"
      "Có" -> S04 ; "Không" -> W01
W01 | Nhân viên kho | Task | "Tìm hàng trong kho"
G02 | Nhân viên kho | Exclusive gateway | "Kho còn hàng?"
      "Có" -> W02 ; "Không" -> S03
W02 | Nhân viên kho | Task | "Mang hàng ra quầy" -> S04
S03 | Bán hàng / Thu ngân | Task | "Báo hết hàng, gợi ý mẫu khác"
G03 | Bán hàng / Thu ngân | Exclusive gateway | "Khách chọn mẫu khác?"
      "Có" -> back to S02 ; "Không" -> End "Không phát sinh bán hàng"
S04 | Bán hàng / Thu ngân | Task | "Báo giá, thỏa thuận giảm giá"   (message flow OUT to Khách hàng: "Báo giá")
G04 | Bán hàng / Thu ngân | Exclusive gateway | "Giảm vượt mức nhân viên tự quyết?"
      "Có" -> M01 ; "Không" -> S06
M01 | Quản lý | Task | "Xem xét, quyết định mức giảm giá"
S05 | Bán hàng / Thu ngân | Task | "Báo khách mức giá được duyệt"   (message flow OUT to Khách hàng)
G05 | Bán hàng / Thu ngân | Exclusive gateway | "Khách đồng ý mức giá?"
      "Có" -> S06 ; "Không" -> End "Khách không mua"
S06 | Bán hàng / Thu ngân | Task | "Tính tổng tiền (máy tính / sổ)"
S07 | Bán hàng / Thu ngân | Task | "Nhận tiền mặt / xem chuyển khoản"   (message flow IN from Khách hàng: "Tiền / chuyển khoản")
G06 | Bán hàng / Thu ngân | Exclusive gateway | "Thanh toán thành công?"
      "Có" -> S08 ; "Không" -> S11
S11 | Bán hàng / Thu ngân | Task | "Đề nghị thanh toán lại / cách khác"
G07 | Bán hàng / Thu ngân | Exclusive gateway | "Khách tiếp tục thanh toán?"
      "Có" -> back to S07 ; "Không" -> End "Hủy giao dịch"
S08 | Bán hàng / Thu ngân | Task | "Giao hàng cho khách"   (message flow OUT to Khách hàng: "Hàng")
S09 | Bán hàng / Thu ngân | Task | "Ghi đơn vào sổ bán / Excel"
S10 | Bán hàng / Thu ngân | Task | "Trừ tồn thủ công (khi rảnh / cuối ngày)"
EE  | Bán hàng / Thu ngân | End event | "Hoàn thành bán tại quầy"
Use merging gateways before S04 (from G01 and W02), before S02 (from SE-path and G03), before S06 (from G04 and G05), before S07 (from S06 and G07).

DATA OBJECTS
- "Chứng từ chuyển khoản" -> S07
- "Sổ bán hàng" -> S09
- "Excel tồn kho" -> S10

RED PAIN POINT ANNOTATIONS
- S02: "PPH-28: Dễ nhầm size/màu khi bán"
- G01: "PPH-16: Không biết chắc còn hàng bán được"
- S07: "PPH-04: Tiền không gắn với ca, khó đối chiếu"
- S09: "PPH-25: Sổ bán có thể thiếu tên người tư vấn"
- S10: "PPH-22: Tồn trên Excel lệch tồn thực"

DO NOT add: a discount percentage, manager PIN, automatic stock deduction, barcode scanning, invoice printing system, cash drawer shift.
```

### P-01B — ASIS-01B Đơn Facebook/Zalo

```text
DIAGRAM ID: ASIS-01B
TITLE: "ASIS-01B — Đơn Facebook/Zalo (hiện trạng giả định)"

POOLS AND LANES
- Collapsed pool: "Khách hàng"
- Pool "Cửa hàng Bloomie" with lanes: "Bán hàng online", "Nhân viên kho"
- Collapsed pool: "Đơn vị vận chuyển"

FLOW (ID | lane | element | label)
SE  | Bán hàng online | Message start event | "Khách nhắn hỏi hàng"   (message flow IN from Khách hàng: "Tin nhắn")
O01 | Bán hàng online | Task | "Đọc, trả lời tin nhắn"
O02 | Bán hàng online | Task | "Hỏi mẫu, size, màu, số lượng, địa chỉ"
O03 | Bán hàng online | Task | "Kiểm tra tồn (Excel / hỏi kho)"
G01 | Bán hàng online | Exclusive gateway | "Còn hàng?"
      "Có" -> O04 ; "Không" -> X01
X01 | Bán hàng online | Task | "Báo khách hết hàng" -> End "Không phát sinh đơn"
O04 | Bán hàng online | Task | "Báo giá, phí ship, cách thanh toán"   (message flow OUT to Khách hàng: "Báo giá")
G02 | Bán hàng online | Exclusive gateway | "Khách chốt đặt hàng?"
      "Có" -> O05 ; "Không" -> End "Khách không đặt"
O05 | Bán hàng online | Task | "Ghi đơn vào sổ / Excel đơn"
G03 | Bán hàng online | Exclusive gateway | "Chuyển khoản trước?"
      "Có" -> O06 ; "Không (COD)" -> G04
O06 | Bán hàng online | Task | "Đối chiếu tiền trên app ngân hàng"   (message flow IN from Khách hàng: "Tiền CK")
G04 | Bán hàng online | Merging exclusive gateway (no label)
O07 | Bán hàng online | Task | "Gửi đơn cho kho (Zalo / giấy)"
O08 | Nhân viên kho | Task | "Tìm, lấy hàng theo đơn"
G05 | Nhân viên kho | Exclusive gateway | "Đủ hàng thực tế?"
      "Có" -> O09 ; "Không" -> X02
X02 | Bán hàng online | Task | "Liên hệ khách: đổi mẫu hoặc hủy"   (message flow OUT to Khách hàng: "Gọi / nhắn khách")
G06 | Bán hàng online | Exclusive gateway | "Khách đồng ý đổi mẫu?"
      "Có" -> X03 ; "Không" -> X04
X03 | Bán hàng online | Task | "Sửa đơn, báo lại kho" -> back to O08
X04 | Bán hàng online | Task | "Hủy đơn, hoàn tiền nếu đã chuyển khoản" -> End "Đơn bị hủy"
O09 | Nhân viên kho | Task | "Đóng gói đơn"
O10 | Nhân viên kho | Task | "Gọi shipper, bàn giao, ghi mã vận đơn"   (message flow OUT to Đơn vị vận chuyển: "Kiện hàng")
O11 | Nhân viên kho | Task | "Trừ tồn trên Excel"
O12 | Bán hàng online | Intermediate message catch event | "Nhận kết quả giao hàng"   (message flow IN from Đơn vị vận chuyển: "Kết quả giao")
G07 | Bán hàng online | Exclusive gateway | "Giao thành công?"
      "Có" -> O13 ; "Không" -> O15
O13 | Bán hàng online | Task | "Đối chiếu tiền COD / CK, ghi doanh thu"
O14 | Bán hàng online | Task | "Đánh dấu đơn xong trong sổ" -> End "Đơn hoàn thành"
O15 | Nhân viên kho | Task | "Nhận hàng hoàn, kiểm tra tình trạng"
O16 | Nhân viên kho | Task | "Cộng lại tồn trên Excel"
O17 | Bán hàng online | Task | "Xử lý tiền với khách (hoàn CK nếu có)" -> End "Đơn giao thất bại đã xử lý"
If the diagram is too wide, split it after O07 with a Link throw/catch pair named "B".

DATA OBJECTS
- "Tin nhắn Facebook/Zalo" -> O01
- "Excel tồn kho" -> O03, O11, O16
- "Thông tin đơn hàng (Excel)" -> O05, O14
- "Chứng từ chuyển khoản" -> O06
- "Mã vận đơn" -> O10
- "Excel doanh số" -> O13

RED PAIN POINT ANNOTATIONS
- O01: "PPH-29: Tin nhắn đặt hàng dễ bị trôi, bỏ sót"
- O03: "PPH-16: Excel tồn có thể chưa cập nhật"
- O05: "PPH-22: Hàng không được giữ riêng khi khách chốt · PPH-25: Có thể không ghi người chốt đơn"
- O08: "PPH-23: Đơn chuyển qua tin nhắn dễ bị sót"
- O09: "PPH-28: Dễ đóng nhầm size/màu"
- O11: "PPH-22: Trừ tồn thủ công, dễ quên"

DO NOT add: automatic stock reservation, order status system, shipping API, tracking integration, automatic COD reconciliation.
```

### P-02A — ASIS-02A Xếp ca tuần

```text
DIAGRAM ID: ASIS-02A
TITLE: "ASIS-02A — Xếp ca tuần qua Zalo + Excel (hiện trạng giả định)"

POOL AND LANES
- Pool "Cửa hàng Bloomie" with lanes: "Quản lý", "Nhân viên (bán hàng, kho)". No external pools.

FLOW (ID | lane | element | label)
SE  | Quản lý | Timer start event | "Đến kỳ lập lịch tuần mới"
A01 | Quản lý | Task | "Nhắn nhóm Zalo xin lịch rảnh"
A02 | Nhân viên | Task | "Gửi lịch rảnh qua Zalo"
A03 | Quản lý | Task | "Gom lịch rảnh vào Excel"
G01 | Quản lý | Exclusive gateway | "Đủ lịch rảnh của mọi người?"
      "Có" -> A05 ; "Không" -> A04
A04 | Quản lý | Task | "Nhắc riêng người chưa gửi" -> back to A02
A05 | Quản lý | Task | "Lập lịch tuần trên Excel"
G02 | Quản lý | Exclusive gateway | "Đủ người, không trùng ca?"
      "Có" -> A07 ; "Không" -> A06
A06 | Quản lý | Task | "Nhắn hỏi, đổi người, chỉnh lịch" -> back to A05
A07 | Quản lý | Task | "Đăng lịch lên nhóm Zalo"
A08 | Nhân viên | Task | "Xem lịch trên Zalo"
G03 | Nhân viên | Exclusive gateway | "Cần đổi ca?"
      "Không" -> EE ; "Có" -> A09
A09 | Nhân viên | Task | "Nhắn quản lý xin đổi ca / tự tìm người"
A10 | Quản lý | Task | "Xem xét yêu cầu đổi ca"
G04 | Quản lý | Exclusive gateway | "Đồng ý?"
      "Có" -> A11 ; "Không" -> A12
A11 | Quản lý | Task | "Sửa Excel, báo lại trên Zalo" -> EE
A12 | Quản lý | Task | "Báo giữ lịch cũ" -> EE
EE  | Nhân viên | End event | "Lịch tuần được áp dụng"  (preceded by a merging gateway)

DATA OBJECTS
- "Tin nhắn đăng ký lịch rảnh" -> A02
- "Lịch làm việc Excel" -> A03, A05, A11
- "Tin nhắn đổi ca" -> A09

RED PAIN POINT ANNOTATIONS
- A01, A07: "PPH-07: Lịch nằm rải rác trong tin nhắn Zalo"
- G02: "PPH-08: Dễ xếp thiếu người hoặc trùng ca"
- A08, A11: "PPH-13: Nhân viên có thể không thấy lịch mới nhất"

DO NOT add: automatic scheduling, minimum staff number, shift templates, push notifications, approval workflow software.
```

### P-02B — ASIS-02B Chấm công một ca

```text
DIAGRAM ID: ASIS-02B
TITLE: "ASIS-02B — Chấm công bằng sổ trong một ca (hiện trạng giả định)"
NOTE ON DIAGRAM: "Quy trình lặp lại cho mỗi ca làm."

POOL AND LANES
- Pool "Cửa hàng Bloomie" with lanes: "Nhân viên", "Quản lý". No external pools.

FLOW (ID | lane | element | label)
SE  | Nhân viên | Start event | "Đến ca làm theo lịch"
G01 | Nhân viên | Exclusive gateway | "Đi làm được?"
      "Có" -> B03 ; "Không" -> B01
B01 | Nhân viên | Task | "Báo nghỉ đột xuất qua Zalo"
B02 | Quản lý | Task | "Tìm người thay ca"
G02 | Quản lý | Exclusive gateway | "Có người thay?"
      "Có" -> B04 ; "Không" -> End "Ca chạy thiếu người"
B04 | Quản lý | Task | "Báo người thay, sửa lịch Excel" -> End "Ca có người thay"
B03 | Nhân viên | Task | "Đến cửa hàng"
B05 | Nhân viên | Task | "Ghi giờ vào sổ chấm công"
B06 | Nhân viên | Task | "Làm việc trong ca (việc giao bằng lời)"
B07 | Nhân viên | Task | "Ghi giờ ra sổ chấm công"
B08 | Quản lý | Task | "Kiểm tra sổ chấm công"
G03 | Quản lý | Exclusive gateway | "Thiếu / sai giờ vào–ra?"
      "Không" -> End "Ghi nhận công của ca xong" ; "Có" -> B09
B09 | Quản lý | Task | "Hỏi lại nhân viên qua Zalo"
B10 | Nhân viên | Task | "Giải trình, nhớ lại giờ"
G04 | Quản lý | Exclusive gateway | "Xác minh được?"
      "Có" -> B11 ; "Không" -> B12
B11 | Quản lý | Task | "Sửa sổ (gạch, ghi đè — không lưu vết)" -> End "Ghi nhận công của ca xong"
B12 | Quản lý | Task | "Ghi chú 'chờ xác minh'" -> End "Chuyển tồn đọng sang chốt công"

DATA OBJECTS
- "Sổ chấm công" -> B05, B07, B08, B11, B12
- "Lịch làm việc Excel" -> B04

RED PAIN POINT ANNOTATIONS
- G02: "PPH-08: Không thấy trước ca thiếu người"
- B05, B07: "PPH-14: Dễ quên ghi giờ vào/ra"
- B11: "PPH-09: Sửa giờ công không có dấu vết"

DO NOT add: GPS, Wi-Fi check, selfie, app check-in, automatic lateness or working-hour calculation, penalties.
```

### P-02C — ASIS-02C Chốt bảng công tháng

```text
DIAGRAM ID: ASIS-02C
TITLE: "ASIS-02C — Chốt bảng công cuối tháng (hiện trạng giả định)"

POOL AND LANES
- Pool "Cửa hàng Bloomie" with lanes: "Quản lý", "Nhân viên". No external pools.

FLOW (ID | lane | element | label)
SE  | Quản lý | Timer start event | "Cuối tháng — kỳ chốt công"
C01 | Quản lý | Task | "Gom các trang sổ chấm công"
C02 | Quản lý | Task | "Cộng giờ công từng người vào Excel"
G01 | Quản lý | Exclusive gateway | "Còn bản ghi thiếu hoặc tranh chấp?"
      "Không" -> C06 ; "Có" -> C03
C03 | Quản lý | Task | "Liên hệ nhân viên liên quan"
C04 | Nhân viên | Task | "Xác nhận / giải trình giờ làm"
C05 | Quản lý | Task | "Kết luận, sửa bảng công" -> back to G01 (through a merging gateway before G01)
C06 | Quản lý | Task | "Lập bảng công tháng (Excel)"
C07 | Quản lý | Task | "Chuyển bảng công sang tính lương"
EE  | Quản lý | End event | "Bảng công tháng xong"

DATA OBJECTS
- "Sổ chấm công" -> C01
- "Bảng công tháng Excel" -> C02, C05, C06, C07

RED PAIN POINT ANNOTATIONS
- C02: "PPH-11: Cộng tay từ nhiều trang sổ, mất thời gian"
- C05: "PPH-09: Sửa bảng công không có lịch sử"

DO NOT add: automatic timesheet, approval system, payroll calculation.
```

### P-03 — ASIS-03 Tính lương tháng

```text
DIAGRAM ID: ASIS-03
TITLE: "ASIS-03 — Tính lương cuối tháng bằng Excel (hiện trạng giả định)"

POOL AND LANES
- Pool "Cửa hàng Bloomie" with lanes (top to bottom): "Chủ cửa hàng", "Quản lý", "Nhân viên". No external pools.

FLOW (ID | lane | element | label)
SE  | Quản lý | Timer start event | "Đến kỳ tính lương"
P01 | Quản lý | Task | "Lấy bảng công tháng"
P02 | Quản lý | Task | "Tổng hợp doanh số theo nhân viên"
P03 | Quản lý | Task | "Gom phụ cấp, sổ tạm ứng"
P04 | Quản lý | Task | "Đối chiếu chính sách lương, % hoa hồng"
G01 | Quản lý | Exclusive gateway | "Dữ liệu đầy đủ?"
      "Có" -> P06 ; "Không" -> P05
P05 | Quản lý | Task | "Hỏi bổ sung qua Zalo"
E01 | Nhân viên | Task | "Cung cấp thông tin bổ sung" -> back to P04
P06 | Quản lý | Task | "Ghép dữ liệu vào file Excel lương"
P07 | Quản lý | Task | "Tính lương theo công"
P08 | Quản lý | Task | "Tính hoa hồng thủ công"
P09 | Quản lý | Task | "Cộng phụ cấp, thưởng; trừ tạm ứng"
P10 | Quản lý | Task | "Lưu file bảng lương (phiên bản mới)"
P11 | Quản lý | Task | "Gửi bảng lương cho Chủ"
P12 | Chủ cửa hàng | Task | "Kiểm tra bảng lương"
G02 | Chủ cửa hàng | Exclusive gateway | "Bảng lương hợp lý?"
      "Có" -> P14 ; "Không: yêu cầu sửa" -> P13
P13 | Quản lý | Task | "Sửa số liệu, lưu phiên bản mới" -> back to P11
P14 | Quản lý | Task | "Nhắn lương từng người (Zalo / giấy)"
E02 | Nhân viên | Task | "Kiểm tra lương, hoa hồng"
G03 | Nhân viên | Exclusive gateway | "Có thắc mắc sai sót?"
      "Không" -> P17 ; "Có" -> E03
E03 | Nhân viên | Task | "Gửi phản hồi (Zalo / gặp trực tiếp)"
P15 | Quản lý | Task | "Đối chiếu sổ công, sổ bán, bảng lương"
G04 | Quản lý | Exclusive gateway | "Có sai sót thật?"
      "Có" -> P13 ; "Không" -> P16
P16 | Quản lý | Task | "Giải thích cho nhân viên"
P17 | Chủ cửa hàng | Task | "Chốt bảng lương cuối cùng"  (preceded by a merging gateway for G03 "Không" and P16)
P18 | Chủ cửa hàng | Task | "Chi trả lương (tiền mặt / CK)"
P19 | Quản lý | Task | "Lưu bảng lương, chứng từ chi trả"
EE  | Quản lý | End event | "Hoàn thành kỳ lương"
If the diagram is too wide, split after G02 "Có" with Link events "C" (forward) and "D" (G04 "Có" back to P13).

DATA OBJECTS
- "Bảng công tháng Excel" -> P01
- "Sổ bán hàng + Excel đơn online" -> P02, P15
- "Sổ tạm ứng", "Bảng phụ cấp" -> P03
- "Chính sách lương và hoa hồng" -> P04
- "Bảng lương Excel" -> P06, P07, P08, P09, P10, P13, P17
- "Chứng từ chi trả" -> P18, P19

RED PAIN POINT ANNOTATIONS
- P02: "PPH-25: Doanh số không ghi rõ người tư vấn / chốt đơn"
- P06: "PPH-11: Ghép dữ liệu từ nhiều nguồn mất thời gian"
- P08: "PPH-26: Hoa hồng cộng tay dễ sai"
- P10, P13: "PPH-27: Nhiều phiên bản file lương"
- P12: "PPH-03: Chủ mất nhiều thời gian kiểm tra"
- P14: "PPH-17: Nhân viên không thấy chi tiết hoa hồng"
- E03: "PPH-18: Không có kênh phản hồi rõ ràng"

DO NOT add: salary rates, commission percentages, lateness penalties, deductions for cash shortage,
automatic payroll engine, payroll locking, payslip app, social insurance or tax steps.
```

---

## 3. Prompt kiểm tra và sửa

### R-01 — Tự kiểm tra sau khi sinh (dùng chung)

```text
Review the BPMN diagram you just generated against the step list I gave you. Do NOT change the business process.
Report, then fix:
1. Any step ID from my list that is missing, renamed, merged or placed in a different lane.
2. Any element you added that is not in my list.
3. Gateways without a question label or with an unlabelled / dead-end outgoing flow.
4. Sequence flows that cross pool boundaries (must be message flows).
5. Tasks drawn inside collapsed external pools.
6. Missing data associations or pain point annotations.
7. Overlapping shapes, crossing labels, unreadable connectors.
8. Any automation or future Bloomie feature inside this AS-IS diagram.
Keep Vietnamese labels exactly as given and the status "Hypothetical AS-IS – Pending Validation".
```

### R-02 — Mẫu yêu cầu sửa một lỗi cụ thể

```text
Fix only the following in diagram <ASIS-xx>, keep everything else unchanged:
- Step <ID> "<nhãn>" must be in lane "<lane>", not "<lane sai>".
- Gateway <ID> "<câu hỏi>": add outgoing flow "<điều kiện>" to <ID / End "...">.
- Replace the sequence flow between <A> and <B> with a message flow.
Then re-layout to remove overlaps.
```

### Lỗi AI thường gặp và cách xử lý

| Lỗi | Nhận biết | Cách xử lý |
|---|---|---|
| Vẽ flowchart thay vì BPMN | Không có pool/lane, hình thoi không có dấu × | Nhắc lại "BPMN 2.0 collaboration diagram"; nếu vẫn sai → sửa trong BPMN editor |
| Thiếu lane / task sai lane | Task kho nằm ở lane bán hàng | R-02, nêu mã bước và lane đúng |
| Gateway chỉ có một nhánh | Không có nhánh "Không" | R-02, nêu đích của nhánh thiếu |
| Nhánh ngoại lệ không kết thúc | Mũi tên dừng giữa chừng | Thêm End event đúng nhãn trong prompt |
| Sequence Flow nối sang pool Khách hàng / Vận chuyển | Nét liền đi ra ngoài pool | Đổi thành Message Flow nét đứt |
| AI vẽ quy trình bên trong pool Khách hàng | Có task trong pool khách | Nhắc "collapsed black-box pool" |
| Đưa Bloomie / tự động hóa vào As-is | "Hệ thống kiểm tra tồn", "Tự động tính lương" | Xóa, nhắc STRICT RULE 9 |
| Tự thêm chính sách | "Giảm > 10% cần duyệt", "Phạt 50.000đ" | Xóa — đó là To-be hoặc không có căn cứ |
| Sơ đồ quá rộng, chữ chồng | Không đọc được khi xuất ảnh | Chia bằng Link Event theo gợi ý trong prompt |
| Gộp 02A/02B/02C thành một luồng | "Đến cuối kỳ?" lặp lại theo ngày | Sinh từng sơ đồ riêng (D-027) |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 16/12/2026 | Viết lại 3 prompt nháp GPT thành 6 prompt theo đặc tả DOC-08; thêm phần chung, prompt kiểm tra R-01, mẫu sửa R-02 | BA (Claude) |
