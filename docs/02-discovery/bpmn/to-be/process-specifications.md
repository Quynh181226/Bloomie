# DOC-09 — Process Specifications TO-BE (Đặc tả quy trình mục tiêu) · QT-01 → QT-08

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-09 BPMN To-be — xem [README.md](README.md) |
| Phiên bản | v1.7 (QT-01 theo D-061, QT-06 theo D-062) |
| Ngày cập nhật | 23/12/2026 |
| Trạng thái | **Đủ 8 quy trình, 12 sơ đồ BPMN 2.0 (`.bpmn` + `.svg`) do Claude sinh (D-036).** Bám DOC-12 v1.8, D-001 → D-063. PO-5 → PO-8 đã quyết (D-032 → D-035); PO-9 → PO-13 đã quyết (D-038 → D-042, mục cuối) |
| Dùng để | (1) Nguồn nghiệp vụ duy nhất của 12 sơ đồ — sửa đặc tả trước rồi sinh lại sơ đồ (D-036); (2) Tiêu chí review; (3) Đầu vào use case DOC-13, user story, DOC-24 |

> Mọi số liệu (ngưỡng 10%, 60 ngày, giờ ca, ví dụ tồn) là **giá trị mặc định giả định**, chỉnh trong Cài đặt (DOC-12 mục 1). Chưa phỏng vấn người thật (dời 18–19/12): sau INT-01, các bước có ghi *Giả định* có thể phải sửa.

**Cách đọc bảng bước:** *Lane* là vai trò chịu trách nhiệm chính. Lane **Bloomie** chứa *Service Task* — việc hệ thống tự làm, không cần người bấm. Các lane người chứa *User Task* — người thao tác trên Bloomie. Cột *Quy tắc / chức năng* là mã trong DOC-12 v1.3 và danh sách chức năng (DOC-01 mục 6, D-031). Mã bước (S01, G01…) giữ nguyên khi vẽ để đối chiếu.

**To-be khác As-is ở đâu:** To-be được phép có tự động hóa và business rule (giữ tồn, FEFO, PIN duyệt, ca thu ngân…) — đúng những thứ đã bị cấm trong DOC-08. Ngược lại, To-be **không** được thêm quy tắc chưa có trong DOC-12: chỗ nào cần quy tắc mới đều ghi *Đề xuất* và đưa vào câu hỏi PO.

## Danh sách sơ đồ

| Quy trình | Sơ đồ | Tên | Trigger | File (ảnh + nguồn BPMN 2.0) |
|---|---|---|---|---|
| QT-01 | QT-01 | Bán hàng tại quầy (Link A, B) | Khách mang hàng tới quầy | [svg](QT-01-in-store.svg) · [bpmn](QT-01-in-store.bpmn) |
| QT-02 | QT-02 | Đơn online Facebook/Zalo (Link A) | Khách chốt đơn qua tin nhắn | [svg](QT-02-online-order.svg) · [bpmn](QT-02-online-order.bpmn) |
| QT-03 | QT-03A | Đặt hàng nhà cung cấp | Quản lý cần nhập thêm hàng | [svg](QT-03A-purchase-order.svg) · [bpmn](QT-03A-purchase-order.bpmn) |
| QT-03 | QT-03B | Nhận hàng theo đơn (Link B) | Hàng NCC giao tới | [svg](QT-03B-receiving.svg) · [bpmn](QT-03B-receiving.bpmn) |
| QT-04 | QT-04 | Xếp ca tuần | Timer: đầu tuần | [svg](QT-04-shift-scheduling.svg) · [bpmn](QT-04-shift-scheduling.bpmn) |
| QT-05 | QT-05A | Chấm công một ca | Tới giờ vào ca | [svg](QT-05A-check-in-out.svg) · [bpmn](QT-05A-check-in-out.bpmn) |
| QT-05 | QT-05B | Yêu cầu chỉnh công | Nhân viên phát hiện quên / sai lượt chấm | [svg](QT-05B-attendance-correction.svg) · [bpmn](QT-05B-attendance-correction.bpmn) |
| QT-06 | QT-06 | Ca thu ngân | Thu ngân bắt đầu đứng két | [svg](QT-06-cashier-shift.svg) · [bpmn](QT-06-cashier-shift.bpmn) |
| QT-07 | QT-07A | Giao việc cho từng người | Quản lý cần giao việc cho tuần, ngày hoặc ca | [svg](QT-07A-shift-checklist.svg) · [bpmn](QT-07A-shift-checklist.bpmn) |
| QT-07 | QT-07B | Một việc có hạn chót | Quản lý có việc cần giao | [svg](QT-07B-ad-hoc-task.svg) · [bpmn](QT-07B-ad-hoc-task.bpmn) |
| QT-08 | QT-08A | Chốt công, tính, khóa bảng lương | Timer: cuối kỳ lương | [svg](QT-08A-monthly-payroll.svg) · [bpmn](QT-08A-monthly-payroll.bpmn) |
| QT-08 | QT-08B | Phiếu lương một nhân viên | Message: phiếu lương phát hành (QT-08A) | [svg](QT-08B-payslip-feedback.svg) · [bpmn](QT-08B-payslip-feedback.bpmn) |

Hình fig-27 → fig-30 (`../../images/`) là bản tham chiếu Day 04 chia nhiều phần; sơ đồ chính thức là các file trên (một pool, đọc trái → phải).

QT-03 tách 2 sơ đồ theo cùng nguyên tắc D-027: đặt hàng và nhận hàng là hai *process instance* khác nhau (một đơn đặt có thể nhận nhiều đợt, BR-23). PO đã chốt ở **D-035** (PO-8). QT-05, QT-07, QT-08 tách theo đúng nguyên tắc đó: mỗi sơ đồ là một loại lần chạy (một ca / một yêu cầu chỉnh công; một lượt giao việc / một việc; một kỳ lương / một phiếu lương).

---

## QT-01 — Bán hàng tại quầy

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| Thay cho As-is | ASIS-01A (fig-19) |
| Trigger | Khách mang hàng tới quầy / yêu cầu mua |
| Input | Hàng khách chọn, thông tin khách (nếu có), tiền |
| Output | Đơn bán đã ghi; tồn đã trừ đúng SKU/lô; doanh số gắn người tư vấn; khoản thu gắn ca thu ngân; hóa đơn |
| Chức năng | POS-01 → POS-04, PRD-02, PRD-03, INV-02, CSH-01, CUS-01 |
| Quy tắc | BR-01, BR-03, BR-06, BR-07, BR-08 (gồm hiệu lực duyệt, D-034), BR-11, BR-21 |
| Giải quyết PPH | PPH-04, PPH-16, PPH-22, PPH-25, PPH-28 (DOC-07) |
| Ngoài sơ đồ | Mở / đóng ca thu ngân → QT-06 (Day 05). Đổi trả (POS-05, Should) → không vẽ BPMN, đặc tả ở [returns-and-refunds.md](../../../03-analysis/returns-and-refunds.md) |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Khách hàng | Pool thu gọn | Yêu cầu mua, trả tiền, nhận hàng + hóa đơn |
| Cửa hàng Bloomie › Quản lý | Lane | Duyệt giảm giá vượt ngưỡng bằng PIN |
| Cửa hàng Bloomie › Thu ngân | Lane | Chọn hàng, gắn khách và người tư vấn, nhập giảm giá, nhận tiền, in hóa đơn |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Kiểm tra ca thu ngân, tồn khả dụng, FEFO, ngưỡng giảm giá; ghi đơn, trừ tồn, ghi doanh số và tiền theo ca |

### Phần 1 — Ca thu ngân, chọn hàng, tồn, giảm giá

![QT-01](../../images/fig-27-tobe-qt01-in-store.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Thu ngân | Message Start | Khách mang hàng tới quầy *(Message Flow từ Khách hàng)* | | |
| S01 | Bloomie | Service Task | Kiểm tra máy bán hàng có ca thu ngân đang mở | Ca thu ngân | BR-07, CSH-01 |
| G01 | Bloomie | Gateway | Ca thu ngân đang mở? Có → S02 · Chưa mở → E01 | | BR-07 |
| E01 | Bloomie | End Event | Dừng: mở ca theo QT-06 rồi bán lại | | |
| S02 | Thu ngân | User Task | Quét mã vạch / tìm theo tên, chọn SKU (size, màu hoặc dung tích) và số lượng | Giỏ hàng | BR-01, POS-01 |
| LB | Bloomie | Link Catch | Từ phần 2 (B) → S03 | | |
| S03 | Bloomie | Service Task | Tính tồn khả dụng; với mỹ phẩm loại lô hết hạn, chọn lô theo FEFO (lô đầu thiếu thì lấy tiếp lô hợp lệ kế) | Tồn kho theo SKU/lô | BR-03, BR-06, BR-21 |
| G02 | Bloomie | Gateway | Đủ tồn bán hợp lệ? Có → S05 · Không → S04 | | BR-06 |
| S04 | Thu ngân | User Task | Báo khách số lượng còn bán được, sửa giỏ (bớt số lượng / đổi SKU) | Giỏ hàng | |
| G03 | Thu ngân | Gateway | Khách vẫn mua? Có (đã sửa giỏ) → S03 · Không → E02 | | |
| E02 | Thu ngân | End Event | Khách không mua | | |
| S05 | Thu ngân | User Task | Gắn khách qua SĐT (nếu có), chọn NV tư vấn (mặc định người đang đăng nhập), nhập giảm giá theo dòng / đơn (% hoặc số tiền) | Đơn nháp, Khách hàng | BR-11, POS-02, POS-04, CUS-01 |
| G04 | Bloomie | Gateway | Tổng giảm **> 10%** giá trị đơn (ngưỡng cài đặt)? Có → S06 · Không → Link A. Mỗi lần giỏ hoặc mức giảm đổi đều đi lại qua G04 — phê duyệt cũ không còn hiệu lực | | BR-08, D-034 |
| S06 | Quản lý | User Task | Xem mức giảm, nhập PIN duyệt hoặc từ chối | Lượt duyệt giảm giá | BR-08, POS-02 |
| G05 | Quản lý | Gateway | Quản lý duyệt? Có → Link A · Từ chối → S07 | | |
| S07 | Thu ngân | User Task | Báo khách, sửa hoặc bỏ giảm giá | Đơn nháp | |
| G06 | Thu ngân | Gateway | Khách đồng ý? Có → G04 (kiểm tra lại) · Không → E03 | | |
| E03 | Thu ngân | End Event | Khách không mua | | |
| LA | Quản lý / Bloomie | Link Throw | Sang phần 2 (A) — hai điểm ném cùng tên, một điểm bắt | | |

### Phần 2 — Soát tồn, thanh toán, ghi đơn

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| LA | Bloomie | Link Catch | Từ phần 1 (A) | | |
| S08 | Bloomie | Service Task | Tính tổng tiền; **soát lại** tồn khả dụng (đơn online có thể vừa giữ hàng) | Đơn nháp | BR-06 |
| G07 | Bloomie | Gateway | Tồn vẫn đủ? Có → S10 · Không → S09 | | |
| S09 | Thu ngân | User Task | Báo khách, bớt số lượng hoặc bỏ dòng thiếu | Giỏ hàng | |
| G08 | Thu ngân | Gateway | Khách vẫn mua? Có (sửa giỏ) → Link B · Không → E04 | | |
| LB | Thu ngân | Link Throw | Về phần 1 (B) → S03: kiểm tra lại tồn **và** ngưỡng giảm giá (giỏ đã đổi) | | BR-08, D-034 |
| E04 | Thu ngân | End Event | Khách không mua | | |
| S10 | Thu ngân | User Task | Chọn một cách trả: tiền mặt, QR chuyển khoản, thẻ hoặc ví (BR-39); nhận tiền *(Message Flow từ Khách hàng)* | Khoản thu | POS-03 |
| G09 | Thu ngân | Gateway | Đã nhận đủ tiền (tiền mặt đếm đủ, chuyển khoản đã xác nhận)? Đủ → S12 · Chưa → G10 | | |
| G10 | Thu ngân | Gateway | Khách thanh toán lại? Có → S10 · Không → S11 | | |
| S11 | Thu ngân | User Task | Hoàn khoản đã nhận một phần (nếu có) | Khoản thu | |
| E05 | Thu ngân | End Event | Hủy giao dịch — không trừ tồn, không ghi doanh số | | |
| S12 | Bloomie | Service Task | Ghi đơn; trừ tồn đúng SKU/lô đã chọn; ghi doanh số cho NV tư vấn (cơ sở hoa hồng); gắn từng khoản thu vào ca thu ngân (tiền mặt cộng vào tiền két dự kiến, chuyển khoản để đối soát) | Đơn bán, Tồn kho, Ca thu ngân | BR-03, BR-07, BR-11, INV-02 |
| S13 | Thu ngân | User Task | In hóa đơn, giao hàng cho khách *(Message Flow tới Khách hàng)* | Hóa đơn | POS-03 |
| EE | Thu ngân | End Event | Bán hoàn tất | | |

**Ghi chú mô hình:** S01 đặt ở đầu luồng vì BR-07 yêu cầu "có ca thu ngân đang mở **mới bán được**" — không để thu ngân quét hàng xong mới bị chặn. Theo BR-07 mỗi máy chỉ có một ca mở, đổi người phải đóng ca cũ rồi mở ca mới, nên không cần kiểm tra ca lần hai trước thanh toán. Hoa hồng chỉ được *tính* ở QT-08; QT-01 chỉ ghi người tư vấn và doanh thu thuần.

**Đặc tả sau (user story POS DOC-15, SRS DOC-17):** giữ tồn trong lúc chờ thanh toán (tránh đơn online lấy mất hàng giữa S08 và S12); ghi đơn lỗi sau khi đã nhận tiền (phải truy vết được khoản tiền); in hóa đơn lỗi sau khi đơn đã ghi; nhiều đơn chờ (POS-01).

### Kịch bản kiểm thử QT-01

| # | Tình huống | Đi qua | Kết quả mong đợi |
|---|---|---|---|
| T01-1 | Máy chưa mở ca thu ngân (dù nhân viên đã có lịch đi làm) | S01 → G01 | Dừng ở E01, chưa quét được hàng |
| T01-2 | Áo đen size M: tồn thực 5, đang giữ online 3; khách mua 3 | S03 → G02 | Chỉ bán tối đa 2 → S04 |
| T01-3 | Serum: lô A hết hạn, lô B (HSD gần nhất) 2 chai, lô C 3 chai; khách mua 3 | S03 | Lấy 2 chai B + 1 chai C; lô A không được chọn |
| T01-4 | Đơn 1.000.000đ giảm 100.000đ / 120.000đ | G04 | 10% đi tiếp (không > 10%); 12% → S06 cần PIN |
| T01-5 | Quản lý từ chối, thu ngân giảm còn 8%, khách đồng ý | G05 → S07 → G06 → G04 | Không cần duyệt lại, sang phần 2 |
| T01-6 | Đã hiện QR nhưng tiền chưa báo có | G09 | Chưa hoàn tất, chưa trừ tồn, chưa ghi doanh số |
| T01-7 | Giữa lúc tính tiền, đơn online giữ mất hàng | S08 → G07 → S09 | Báo khách, sửa giỏ, quay lại S03 và kiểm tra lại ngưỡng giảm giá |
| T01-8 | Đơn 800.000đ, khách đưa 1.000.000đ tiền mặt | S10 → S12 | Thối 200.000đ; 800.000đ gắn ca và cộng vào tiền két dự kiến |
| T01-9 | Đơn 1.000.000đ giảm 120.000đ đã được duyệt; khách bớt một món còn 800.000đ, vẫn giảm 120.000đ (15%) | Link B → S03 → G04 | Phê duyệt cũ mất hiệu lực; 15% > 10% → cần PIN lại (D-034) |
| T01-10 | Đơn 800.000đ trả bằng thẻ, máy quẹt báo từ chối | S10 → G09 → G10 | Chưa hoàn tất, chưa trừ tồn; khách thử lại hoặc đổi cách trả cho cả đơn |

---

## QT-02 — Đơn online Facebook/Zalo

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| Thay cho As-is | ASIS-01B (fig-20) |
| Trigger | Khách chốt đơn qua Facebook/Zalo (nhân viên nhập tay — không có API, ORD-03/04 là Could) |
| Output | Đơn ở một trong ba kết thúc: Hoàn thành · Hủy trước giao · Hoàn hàng đã nhập kho |
| Trạng thái đơn | Mới → Đóng gói → Đang giao → Hoàn thành / Hoàn hàng / Hủy (ORD-02, glossary B-03) |
| Chức năng | ORD-01, ORD-02, INV-02, CUS-01 |
| Quy tắc | BR-06, BR-16, BR-21; giả định A-01 (phí ship không tính doanh thu) |
| Giải quyết PPH | PPH-16, PPH-22, PPH-23, PPH-25, PPH-29 |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Khách hàng | Pool thu gọn | Chốt đơn, đổi hoặc hủy đơn |
| Đơn vị vận chuyển | Pool thu gọn | Nhận kiện, giao, báo kết quả, trả hàng hoàn |
| Cửa hàng Bloomie › NV bán hàng | Lane | Nhập đơn, trao đổi với khách, đối soát tiền khi giao xong |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Kiểm tra tồn, giữ tồn, đổi trạng thái, trừ / cộng tồn, ghi doanh thu và doanh số |
| Cửa hàng Bloomie › Nhân viên kho | Lane | Đóng gói, bàn giao, nhận và kiểm hàng hoàn |

### Phần 1 — Tạo đơn, giữ tồn, đóng gói, bàn giao

![QT-02](../../images/fig-28-tobe-qt02-online-order.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | NV bán hàng | Message Start | Khách chốt đơn qua Facebook/Zalo | Tin nhắn | |
| O01 | NV bán hàng | User Task | Nhập đơn: khách (SĐT), địa chỉ, SKU/SL, phí ship, kênh nguồn, chuyển khoản trước hoặc COD, **người chốt đơn** (mặc định người tạo) | Đơn online | ORD-01, BR-16, CUS-01 |
| O02 | Bloomie | Service Task | Kiểm tra tồn khả dụng từng dòng (không tính tester) | Tồn kho | BR-06, BR-21 |
| G01 | Bloomie | Gateway | Đủ tồn khả dụng? Có → O04 · Không → O03 | | |
| O03 | NV bán hàng | User Task | Trao đổi với khách, sửa đơn *(Message Flow tới Khách hàng)* | | |
| G02 | NV bán hàng | Gateway | Khách vẫn đặt? Có (đã sửa) → O02 · Không → E01 | | |
| E01 | NV bán hàng | End Event | Không tạo đơn — chưa giữ hàng | | |
| O04 | Bloomie | Service Task | Tạo đơn **Mới**, giữ tồn (tồn giữ tăng, tồn thực **chưa** đổi) | Đơn online, Tồn kho | BR-06, ORD-01 |
| O05 | Nhân viên kho | User Task | Lấy hàng, đóng gói, cập nhật **Đóng gói** | Đơn online | ORD-02 |
| B1 | Nhân viên kho | Boundary Message (ngắt) trên O05 | Khách hủy khi đơn còn Mới / đang đóng gói → O07 | | |
| O06 | Nhân viên kho | User Task | Bàn giao cho vận chuyển, nhập mã vận đơn *(Message Flow tới Đơn vị vận chuyển)* | Mã vận đơn | ORD-02 |
| B2 | Nhân viên kho | Boundary Message (ngắt) trên O06 | Khách hủy khi đơn đã Đóng gói, chưa bàn giao → O07 | | |
| O07 | Bloomie | Service Task | Chuyển **Hủy**, trả phần tồn giữ | Đơn online, Tồn kho | BR-06 |
| E02 | Bloomie | End Event | Đơn hủy trước giao | | |
| O08 | Bloomie | Service Task | Chuyển **Đang giao**: trừ tồn thực **và** giải phóng tồn giữ tương ứng trong cùng một lần ghi | Đơn online, Tồn kho | BR-06 |
| LTA | Bloomie | Link Throw | Sang phần 2 (A) | | |

### Phần 2 — Kết quả giao hàng, hoàn hàng

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| LA | NV bán hàng | Link Catch | Từ phần 1 (A) | | |
| O09 | NV bán hàng | Intermediate Message Catch | Nhận kết quả giao hàng *(Message Flow từ Đơn vị vận chuyển)* — có thể chờ nhiều ngày, không vẽ vòng lặp kiểm tra | | |
| G03 | NV bán hàng | Gateway | Giao thành công? Có → O10 · Không → O12 | | |
| O10 | NV bán hàng | User Task | Đối soát tiền (COD / chuyển khoản trước), xác nhận đã giao xong | | |
| O11 | Bloomie | Service Task | Chuyển **Hoàn thành**; ghi doanh thu (không gồm phí ship); ghi doanh số cho người chốt đơn | Đơn online, Doanh thu | BR-16, A-01 |
| E03 | Bloomie | End Event | Đơn hoàn thành | | |
| O12 | Bloomie | Service Task | Chuyển **Hoàn hàng** — tồn thực **chưa** cộng lại | Đơn online | ORD-02 |
| O13 | Nhân viên kho | Intermediate Message Catch | Hàng hoàn về tới kho *(Message Flow từ Đơn vị vận chuyển)* | | |
| O14 | Nhân viên kho | User Task | Kiểm số lượng, tình trạng hàng hoàn | | |
| O15 | Bloomie | Service Task | Ghi nhập hoàn: cộng tồn thực phần còn bán được | Tồn kho | INV-02 |
| E04 | Bloomie | End Event | Đơn hoàn đã nhập kho | | |

**Ghi chú mô hình:** hủy đơn dùng **Boundary Message Event** gắn trên O05 và O06 (không vẽ hai gateway "Khách có hủy không?"): yêu cầu hủy đến lúc nào cũng được và ngắt việc đang làm, gateway sẽ ngụ ý hệ thống "hỏi" khách ở một thời điểm cố định. Sau O08 (Đang giao) không còn nhánh hủy; khách không nhận thì đi nhánh Hoàn hàng. Theo BR-16, Hoàn hàng và Hủy không phát sinh hoa hồng.

**Đặc tả sau:** phân bổ lô mỹ phẩm (FEFO) cho đơn online — giữ tồn theo SKU hay theo lô; hàng hoàn một phần hoặc hỏng (xuất hủy INV-05 là Should); đối soát COD; hoàn tiền cho đơn đã chuyển khoản trước rồi bị hủy / hoàn; đơn chuyển khoản trước có cần xác nhận tiền trước khi đóng gói không.

### Kịch bản kiểm thử QT-02 (tồn của một SKU, số giả lập)

| Mốc | Bước | Tồn thực | Tồn giữ | Tồn khả dụng |
|---|---|---:|---:|---:|
| Trước khi tạo đơn | — | 10 | 0 | 10 |
| Đơn Mới hoặc Đóng gói, giữ 3 | O04 | 10 | 3 | 7 |
| Kịch bản hủy trước bàn giao | O07 | 10 | 0 | 10 |
| Kịch bản bàn giao (Đang giao, về sau Hoàn thành vẫn vậy) | O08 / O11 | 7 | 0 | 7 |
| Kịch bản giao thất bại, hàng chưa về | O12 | 7 | 0 | 7 |
| Kho nhận lại đủ 3, còn bán được | O15 | 10 | 0 | 10 |

Thêm: **T02-1** tồn khả dụng 2, khách đặt 3 → G01 Không, chưa giữ hàng. **T02-2** khách hủy khi đơn đang Đóng gói → B1/B2 → O07, tồn giữ về 0. **T02-3** O11 ghi doanh số cho người chốt đơn, không cho người đóng gói (BR-16).

---

## QT-03 — Đặt hàng NCC và nhận hàng theo đơn (D-031, mô hình B)

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| As-is | Không có sơ đồ As-is (QT-03 không nằm trong 3 quy trình As-is của Master Plan); bối cảnh ở `review-qt03-receiving.md` và fig-26 |
| Trigger | QT-03A: Quản lý cần nhập thêm hàng · QT-03B: hàng NCC giao tới |
| Output | Đơn đặt ở trạng thái đúng (Đã đặt / Nhận một phần / Đã nhận đủ / Đã đóng); phiếu nhận đã khóa; tồn theo SKU/lô và giá vốn bình quân đã cập nhật |
| Trạng thái đơn đặt | Nháp → Đã đặt → Nhận một phần → Đã nhận đủ / Đã đóng (có lý do) · Đã hủy (glossary K-09) |
| Chức năng | PUR-01, PUR-02, INV-01 (phiếu nhận hàng), INV-02, INV-03, PRD-02, PRD-03; INV-04, INV-08 là Should (chỉ nhắc tới) |
| Quy tắc | BR-01, BR-02, BR-04, BR-23 → BR-29; giả định A-08, A-09 |
| Ngoại lệ phủ | E-01 → E-11 (`review-qt03-receiving.md` mục 5) — bảng đối chiếu cuối mục này |
| Giải quyết PPH | PPH-30, PPH-31 (GAP-14) |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Nhà cung cấp | Pool thu gọn | Nhận đơn đặt (qua Zalo / điện thoại, A-09), giao hàng kèm phiếu giao |
| Cửa hàng Bloomie › Quản lý | Lane | Lập đơn đặt, quyết điểm ngoại lệ khi nhận, xác nhận phiếu, đóng đơn đặt |
| Cửa hàng Bloomie › Nhân viên kho | Lane | Tìm đơn đặt, kiểm đếm, ghi lô/HSD, bổ sung thông tin thiếu |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Lưu đơn đặt, hiện hàng dự kiến, kiểm tra phiếu, tính SL nhập kho, khóa phiếu, cập nhật tồn, giá vốn, trạng thái đơn đặt |

### QT-03A — Đặt hàng nhà cung cấp

![QT-03](../../images/fig-29-tobe-qt03-po-receiving.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Quản lý | Start Event | Cần nhập thêm hàng (tồn thấp, hàng mới…) | | INV-03 |
| G01 | Quản lý | Gateway | Mọi mặt hàng đã có SKU? Có → D02 · Chưa → D01 | | |
| D01 | Quản lý | User Task | Tạo sản phẩm / biến thể mới (mỹ phẩm khai báo quản lý theo lô) | Danh mục hàng | PRD-02, PRD-03, BR-01, E-11 |
| D02 | Quản lý | User Task | Chọn NCC, lập đơn đặt: SKU, **SL đặt**, giá đặt | Đơn đặt hàng NCC | PUR-01, PUR-02 |
| D03 | Bloomie | Service Task | Lưu đơn đặt trạng thái **Nháp** | Đơn đặt hàng NCC | PUR-02 |
| D04 | Quản lý | User Task | Gửi đơn cho NCC qua Zalo / điện thoại *(Message Flow tới NCC)*, đánh dấu Đã đặt | | A-09 |
| D05 | Bloomie | Service Task | Chuyển **Đã đặt**, chờ hàng về | Đơn đặt hàng NCC | BR-23 |
| E01 | Bloomie | End Event | Đơn đặt chờ hàng | | |

Hủy đơn đặt trước khi hàng về (trạng thái *Đã hủy*) là thao tác đơn lẻ trên PUR-02, không vẽ nhánh riêng.

### QT-03B — Nhận hàng, phần 1: kiểm đếm và kiểm tra phiếu

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Nhân viên kho | Message Start | Hàng NCC giao tới *(Message Flow từ NCC: hàng + phiếu giao)* | Phiếu giao của NCC | |
| N01 | Nhân viên kho | User Task | Tìm đơn đặt theo mã đơn / NCC | | INV-01 |
| G03 | Nhân viên kho | Gateway | Có đơn đặt? Có → M01 (Bloomie hiện hàng dự kiến: SKU, SL đặt còn lại) · Không → N02 | | |
| N02 | Nhân viên kho | User Task | Lập phiếu nhận **không có đơn**, ghi lý do (mua gấp, ký gửi…) | Phiếu nhận hàng | BR-28, E-09 |
| M01 | Nhân viên kho | Gateway (gộp) | Gộp hai nhánh | | |
| N03 | Nhân viên kho | User Task | Kiểm đếm từng dòng: **SL thực nhận**, **SL từ chối** + lý do (hỏng, sai mẫu/size/màu, sai hàng), lô + HSD với mỹ phẩm, giá thực tế trên phiếu giao | Phiếu nhận hàng (Nháp) | BR-02, BR-25, E-03, E-04, E-08 |
| N04 | Bloomie | Service Task | Kiểm tra phiếu: dòng mỹ phẩm thiếu lô/HSD; **lô đã hết hạn → tự chuyển sang SL từ chối, lý do "hết hạn"**; lô còn hạn nhưng dưới **ngưỡng nhận** (mặc định 60 ngày); nhận thừa hoặc hàng ngoài đơn; lệch giá so với giá đặt (đánh dấu); tính **SL nhập kho = SL thực nhận − SL từ chối** | Phiếu nhận hàng | BR-24 → BR-27, BR-29 |
| G04 | Bloomie | Gateway | Có dòng mỹ phẩm thiếu lô/HSD? Có → N05 · Không → Link B | | BR-02 |
| N05 | Nhân viên kho | User Task | Bổ sung lô/HSD, hoặc chuyển dòng sang từ chối (phiếu vẫn Nháp, tồn chưa đổi) | Phiếu nhận hàng | BR-02, E-07 |
| LTB | Bloomie | Link Throw | Sang phần 2 (B) | | |

### QT-03B — Nhận hàng, phần 2: Quản lý quyết, xác nhận, cập nhật

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| LB | Bloomie | Link Catch | Từ phần 1 (B) | | |
| G05 | Bloomie | Gateway | Có điểm cần Quản lý quyết (thừa / ngoài đơn, lô còn hạn nhưng dưới ngưỡng nhận, phiếu không có đơn)? Có → N06 · Không → N07. Lô đã hết hạn **không** đi qua đây — đã bị từ chối ở N04 | | BR-24, BR-26, BR-28, BR-29 |
| N06 | Quản lý | User Task | Quyết từng điểm: nhận hoặc từ chối / trả lại ngay; duyệt phiếu không có đơn; ghi lý do | Phiếu nhận hàng | BR-24, BR-26, BR-28, E-02, E-05, E-06 |
| N07 | Quản lý | User Task | Xác nhận phiếu nhận | Phiếu nhận hàng | INV-01 |
| N08 | Bloomie | Service Task | Khóa phiếu; tăng tồn theo **SL nhập kho** đúng SKU/lô; cập nhật giá vốn bình quân theo giá thực tế; cảnh báo lô dưới 60 ngày; cộng SL thực nhận vào đơn đặt | Tồn kho, Giá vốn, Đơn đặt | BR-04, BR-25, BR-27, INV-02, INV-03 |
| G06 | Bloomie | Gateway | Tình trạng đơn đặt? Không có đơn → E01 · Nhận đủ → E02 · Còn thiếu → G07 | | BR-23 |
| E01 | Nhân viên kho | End Event | Hàng đã nhập kho (phiếu không có đơn) | | |
| E02 | Bloomie | End Event | Đơn đặt **Đã nhận đủ** | | |
| G07 | Quản lý | Gateway | Chờ đợt giao sau hay đóng đơn? Chờ → E03 · Đóng → N09 | | BR-23, E-01 |
| E03 | Quản lý | End Event | Đơn đặt **Nhận một phần** — chờ đợt giao sau (đợt sau bắt đầu lại QT-03B) | | |
| N09 | Quản lý | User Task | Đóng đơn đặt, ghi lý do | Đơn đặt | BR-23 |
| E04 | Quản lý | End Event | Đơn đặt **Đã đóng** | | |

**Ghi chú mô hình:** Kho kiểm đếm mà không sửa SL đặt (BR-23). Lệch giá chỉ đánh dấu, không chặn xác nhận (BR-27). Phiếu không có đơn vẫn kiểm đếm như thường, nhưng phải qua N06 trước khi xác nhận (BR-28). Hàng từ chối trả NCC qua INV-08 (Should). Sai sót phát hiện sau khi khóa phiếu dùng INV-04 / INV-08 (E-10), không mở lại phiếu.

**Quyền xác nhận:** sơ đồ để **Quản lý** xác nhận (N07) như mô tả QT-03 gốc. Việc Nhân viên kho có được lập phiếu nháp hay tự xác nhận khi không có điểm cần quyết sẽ chốt ở ma trận phân quyền (DOC-16) — không đổi luồng.

### Đối chiếu ngoại lệ E-01 → E-11

| Mã | Tình huống | Bước xử lý |
|---|---|---|
| E-01 | Giao thiếu | N08 cộng SL thực nhận → G06 Còn thiếu → G07 (chờ hoặc đóng có lý do) |
| E-02 | Giao thừa | N04 phát hiện → G05 → N06 |
| E-03 | Hàng hỏng, móp, vỡ | N03 ghi SL từ chối + lý do |
| E-04 | Sai mẫu / size / màu | N03 từ chối dòng đặt; nếu giữ lại → coi như hàng ngoài đơn (E-05) |
| E-05 | Hàng không có trong đơn | N04 phát hiện → G05 → N06 |
| E-06 | HSD quá ngắn khi nhận | Lô còn hạn dưới ngưỡng: N04 → G05 → N06 (BR-26). Lô đã hết hạn: N04 tự từ chối (BR-29) |
| E-07 | Bao bì không ghi lô/HSD | G04 → N05 (bổ sung hoặc từ chối dòng) |
| E-08 | Giá phiếu giao khác giá đặt | N03 ghi giá thực tế; N04 đánh dấu lệch giá |
| E-09 | Nhập không có đơn | G03 → N02; G05 → N06 duyệt |
| E-10 | Sai sau khi đã xác nhận | Ngoài sơ đồ: INV-04 / INV-08, không sửa phiếu |
| E-11 | SKU mới chưa có | QT-03A G01 → D01 (tạo trước khi đặt); hàng ngoài đơn có SKU mới → tạo trước khi N03 |

### Kịch bản kiểm thử QT-03

| # | Tình huống | Kết quả mong đợi |
|---|---|---|
| T03-1 | Đặt 200 Serum C; giao 195, 3 chai móp | SL nhập kho 192 → tồn +192; thiếu 5 → G07 |
| T03-2 | Phiếu có 5 áo M đen và 3 serum thiếu HSD | G04 → N05; phiếu Nháp, tồn chưa tăng |
| T03-3 | Serum cùng SKU về 2 lô: 2 chai lô L1, 1 chai lô L2 | Hai dòng lô riêng, HSD riêng |
| T03-4 | Lô còn 59 ngày / đúng 60 ngày (ngưỡng nhận 60) | 59 → G05 → N06 quyết; 60 không thỏa "dưới 60" → đi tiếp |
| T03-5 | Giá vốn: có 10 sp × 80.000đ, nhập 5 sp × 110.000đ | (800.000 + 550.000) ÷ 15 = **90.000đ** (làm tròn: đặc tả sau) |
| T03-6 | Hàng mua gấp không có đơn | N02 ghi lý do → N06 duyệt → N07 → E01 |
| T03-7 | Phát hiện nhập nhầm sau khi đã xác nhận | Không sửa phiếu; điều chỉnh tồn có lý do (INV-04) |
| T03-8 | Về 10 chai serum, 4 chai thuộc lô đã hết hạn | N04 tự đưa 4 chai vào SL từ chối (lý do "hết hạn"), Quản lý không chọn "nhận" được; SL nhập kho 6 (BR-29) |

---

## QT-04 — Xếp ca tuần

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng (SH-02) |
| Thay cho As-is | ASIS-02A (fig-21), phần xếp ca; đổi ca (SHF-04, Should) tách quy trình riêng sau |
| Trigger | Timer: đầu tuần, chuẩn bị lịch tuần sau |
| Output | Lịch tuần sau đã công bố; nhân viên nhận thông báo và xem được ca của mình |
| Ca mẫu | Ca chính: Sáng 06:45–14:45 · Chiều 14:45–22:45 (D-051, D-052). Ca ngắn cho nhân viên bán thời gian (D-053, giờ mẫu): Đầu sáng 06:45–10:45 · Trưa 10:45–14:45 · Đầu chiều 14:45–18:45 · Tối 18:45–22:45 · Chiều tối 16:45–22:45 |
| Chức năng | SHF-01 (ca mẫu, định mức), SHF-02 (xếp ca, sao chép tuần trước, công bố), SHF-03 (đăng ký ca rảnh, xem lịch), SYS-04 (thông báo) |
| Quy tắc | BR-30 (công bố khi thiếu người phải ghi lý do), BR-34 (bán thời gian 4–8 tiếng), BR-35 (định mức theo khung giờ); lịch đã công bố là đầu vào BR-09, BR-10 (QT-05 Chấm công) |
| Giải quyết PPH | PPH-07, PPH-08, PPH-13 |
| Lưu ý | **Ca làm (Shift) ≠ Ca thu ngân (Cashier Shift)** — QT-04 không mở ca thu ngân |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Cửa hàng Bloomie › Quản lý | Lane | Kiểm tra ca mẫu, xếp lịch, xử lý cảnh báo, công bố |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Mở đăng ký, tổng hợp ca rảnh, kiểm tra định mức, gửi thông báo |
| Cửa hàng Bloomie › NV bán thời gian | Lane | Đăng ký ca rảnh, xem lịch của mình |

![QT-04](../../images/fig-30-tobe-qt04-shift-scheduling.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Quản lý | Timer Start | Đầu tuần: lập lịch tuần sau | | |
| L01 | Quản lý | User Task | Kiểm tra ca mẫu và định mức người mỗi ca | Ca mẫu | SHF-01 |
| L02 | Bloomie | Service Task | Mở đăng ký ca rảnh, gửi thông báo | Thông báo | SYS-04 |
| L03 | NV bán thời gian | User Task (multi-instance song song) | Đăng ký ca rảnh trên app: chọn ca có sẵn hoặc nhập giờ riêng — mỗi nhân viên một lượt; hoàn tất khi hết hạn đăng ký | Đăng ký ca rảnh | SHF-03 |
| L04 | Bloomie | Service Task | Hết hạn đăng ký (hết thứ Bảy): khóa sửa, tổng hợp giờ rảnh lên lưới | Đăng ký ca rảnh | SHF-03 |
| L05 | Quản lý | User Task | Xếp lịch tuần trên lưới NV × ngày, có thể sao chép tuần trước rồi sửa | Lịch tuần (Nháp) | SHF-02 |
| L06 | Bloomie | Service Task | So số người với định mức theo từng khung giờ, cảnh báo khung giờ thiếu người | | SHF-01, BR-35 |
| G01 | Bloomie | Gateway | Có ca thiếu người? Không → L07 · Có → G02 | | |
| G02 | Quản lý | Gateway | Quản lý xử lý? Bổ sung người → L05 · Giữ Nháp → E02 · Công bố dù thiếu → L07 (bắt buộc ghi lý do) | | BR-30 |
| E02 | Quản lý | End Event | Lịch còn Nháp (chưa công bố, chưa gửi thông báo) | | |
| L07 | Quản lý | User Task | Công bố lịch tuần vào Chủ nhật (D-053; nếu còn ca thiếu: nhập lý do, cảnh báo vẫn hiện trên lịch) | Lịch tuần | SHF-02, BR-30 |
| L08 | Bloomie | Service Task | Lưu lịch đã công bố, gửi thông báo cho từng nhân viên có ca | Lịch tuần, Thông báo | SYS-04 |
| L09 | NV bán thời gian | User Task | Xem ca của mình trên app | | SHF-03 |
| E01 | NV bán thời gian | End Event | Lịch tuần đã công bố | | |

**Ghi chú mô hình:** đăng ký ca rảnh là tham khảo — Quản lý vẫn có thể xếp người vào ca họ không đăng ký (hệ thống chỉ cảnh báo, BR-34). Nhân viên toàn thời gian không đăng ký, Quản lý xếp trực tiếp ở L05. L09 vẽ cho nhân viên bán thời gian; nhân viên toàn thời gian cũng nhận thông báo L08.

**Đặc tả sau:** đổi ca giữa hai nhân viên (SHF-04, Should — quy trình riêng).

### Kịch bản kiểm thử QT-04

| # | Tình huống | Kết quả mong đợi |
|---|---|---|
| T04-1 | Ca chiều định mức 2, lịch nháp có 1 người | L06 cảnh báo thiếu 1 → G02 |
| T04-2 | Quản lý bổ sung người thứ hai rồi công bố | Hết cảnh báo; L07 → L08 gửi thông báo |
| T04-3 | Nhân viên đăng ký rảnh ca sáng khi Quản lý chưa công bố | Có đăng ký rảnh; lịch phân công vẫn Nháp |
| T04-4 | Sao chép tuần trước, sửa một ca | Thay đổi chỉ áp dụng cho tuần mới |
| T04-5 | Quản lý chọn "Giữ Nháp" | E02: không có thông báo nào được gửi |
| T04-6 | Ca chiều thiếu 1 người, Quản lý chọn công bố | Không nhập lý do thì không công bố được; có lý do → công bố, ca chiều vẫn mang cảnh báo (BR-30) |
| T04-7 | Xếp nhân viên bán thời gian 18:45–21:45 | Không lưu: mới 3 tiếng, tối thiểu 4 tiếng (BR-34) |
| T04-8 | Linh rảnh 17:00–22:45, Quản lý xếp 16:45–22:45 | Cảnh báo ngoài giờ rảnh; xác nhận thì lưu (BR-34) |
| T04-9 | Ca chiều thứ Bảy định mức 4, có 3 người cả ca và một người 14:45–18:45 | L06 báo thiếu 1 từ 18:45 đến 22:45 (BR-35) |

---

## QT-05 — Chấm công

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng |
| Thay cho As-is | ASIS-02B (chấm công bằng sổ), phần sửa công của ASIS-02C |
| Sơ đồ | **QT-05A** chấm công một ca (mỗi ca, mỗi nhân viên một lần chạy) · **QT-05B** yêu cầu chỉnh công (mỗi yêu cầu một lần chạy) — tách theo nguyên tắc D-027 / D-035 |
| Output | Lượt vào / ra hợp lệ; số phút muộn, về sớm, giờ công của ca; trạng thái "đã vào ca" để mở ca thu ngân (QT-06); dữ liệu cho bảng công (QT-08A) |
| Chức năng | ATT-01 (vào/ra tại máy chấm công ở quầy, PIN + ảnh webcam — D-044), ATT-02 (tự tính muộn, về sớm, giờ công), ATT-03 (yêu cầu chỉnh công), ATT-05 (bảng công, chốt công), SHF-02 (lịch đã công bố), SYS-04 |
| Quy tắc | BR-09, BR-10, BR-17 (giờ ngoài ca chỉ tính khi làm thêm đã duyệt), BR-18; ràng buộc C-01 (không phạt tiền) |
| Giải quyết PPH | PPH-09, PPH-14 |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Cửa hàng Bloomie › Nhân viên | Lane | Chấm Vào ca / Ra ca tại máy quầy bằng PIN; gửi yêu cầu chỉnh công (trên app) |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Đối chiếu ca được phân, máy + PIN, ảnh webcam, giờ; tính muộn, về sớm, giờ công; thông báo |
| Cửa hàng Bloomie › Quản lý | Lane | Duyệt hoặc từ chối yêu cầu chỉnh công (QT-05B) |

### QT-05A — Chấm công một ca

![QT-05A](QT-05A-check-in-out.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Nhân viên | Start | Tới giờ vào ca | | |
| C01 | Nhân viên | User Task | Tại máy quầy: bấm Chấm công, nhập mã PIN cá nhân | Lượt chấm | ATT-01 |
| C02 | Bloomie | Service Task | Tìm ca đã công bố của nhân viên trong ngày | Lịch tuần | SHF-02 |
| G01 | Bloomie | Gateway | Có ca được phân? Không → E01 · Có → C03 | | |
| E01 | Bloomie | End Event | Từ chối: không có ca được phân | | BR-31 (D-038) |
| C03 | Bloomie | Service Task | Kiểm tra **máy chấm công đã đăng ký** của chi nhánh và **PIN đúng**; tự chụp **ảnh webcam** (webcam lỗi: vẫn ghi, gắn cờ "thiếu ảnh", báo Quản lý) | Lượt chấm | BR-09, ATT-01 |
| G02 | Bloomie | Gateway | Máy + PIN hợp lệ? Không → E02 · Có → G03 | | BR-09 |
| E02 | Bloomie | End Event | Từ chối: sai PIN (sai 5 lần khóa PIN 15 phút) hoặc máy chưa đăng ký — báo lý do; thử lại là một lần chạy mới | | D-044 |
| G03 | Bloomie | Gateway | Bấm sớm hơn giờ bắt đầu ca **quá 30 phút**? Có → E03 · Không → C04 | | BR-09 |
| E03 | Bloomie | End Event | Từ chối: chưa tới giờ vào ca | | |
| C04 | Bloomie | Service Task | Ghi giờ vào thực tế; trễ **quá 5 phút** ân hạn → đánh dấu đi muộn và số phút muộn | Lượt chấm, Ca làm | BR-10, BR-18 |
| G04 | Bloomie | Gateway | Lần muộn này là lần thứ **3** trong tháng? Có → C05 · Không → M01 | | BR-18 |
| C05 | Bloomie | Service Task | Gửi cảnh báo cho Quản lý — **không** tạo khoản phạt tiền | Thông báo | BR-18, SYS-04, C-01 |
| M01 | Bloomie | Gateway (gộp) | Gộp nhánh | | |
| C06 | Nhân viên | User Task | Hết ca: tại máy quầy bấm Chấm công, nhập PIN | Lượt chấm | ATT-01 |
| C07 | Bloomie | Service Task | Kiểm tra máy + PIN, chụp ảnh webcam như C03; ca thu ngân của mình còn mở thì chưa ghi giờ ra | | BR-09, BR-36 |
| G05 | Bloomie | Gateway | Hợp lệ? Không → C08 · Có → C09 | | |
| C08 | Bloomie | Service Task | Báo lý do, chưa ghi giờ ra → nhân viên chấm lại (C06) | | ATT-01 |
| C09 | Bloomie | Service Task | Ghi giờ ra; tính về sớm; **giờ công = từ max(giờ bắt đầu ca, giờ vào) tới min(giờ kết thúc ca, giờ ra)**, theo phút; phần ngoài ca chỉ tính khi có làm thêm đã duyệt | Ca làm | BR-10, BR-17, ATT-02 |
| E04 | Bloomie | End Event | Ca đã chấm đủ | | |

**Ghi chú mô hình:** quên Ra ca thì ca thiếu giờ ra, chưa tính được giờ công; nhân viên gửi chỉnh công (QT-05B), và QT-08A liệt kê các ca này trước khi chốt công. "Về sớm tính tương tự" (BR-10) được hiểu là cùng ân hạn 5 phút — xác nhận lại khi viết user story ATT-02.

### QT-05B — Yêu cầu chỉnh công

![QT-05B](QT-05B-attendance-correction.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Nhân viên | Start | Phát hiện quên hoặc sai lượt chấm | | |
| K01 | Nhân viên | User Task | Gửi yêu cầu: ca, loại (vào / ra), giờ đề nghị, lý do | Yêu cầu chỉnh công | ATT-03 |
| K02 | Bloomie | Service Task | Kiểm tra: ca thuộc nhân viên, ca đã diễn ra, kỳ công chưa chốt | | ATT-03, ATT-05 |
| G01 | Bloomie | Gateway | Hợp lệ? Không → E01 · Có → K03 | | BR-32 (D-039) |
| E01 | Bloomie | End Event | Không nhận yêu cầu, báo lý do | | |
| K03 | Bloomie | Service Task | Lưu yêu cầu **Chờ duyệt**, thông báo Quản lý | Yêu cầu chỉnh công | SYS-04 |
| K04 | Quản lý | User Task | Đối chiếu lịch ca và thực tế, quyết định | | ATT-03 |
| G02 | Quản lý | Gateway | Duyệt? Duyệt → K05 · Từ chối → K06 | | |
| K05 | Bloomie | Service Task | Cập nhật giờ; tính lại muộn, giờ công theo BR-10; lưu giờ cũ, giờ mới, người duyệt, thời điểm; báo nhân viên | Lượt chấm, lịch sử sửa | BR-10, ATT-03 |
| E02 | Bloomie | End Event | Công đã chỉnh | | |
| K06 | Quản lý | User Task | Ghi lý do từ chối | Yêu cầu chỉnh công | ATT-03 |
| K07 | Bloomie | Service Task | Báo nhân viên bị từ chối; công giữ nguyên | Thông báo | SYS-04 |
| E03 | Bloomie | End Event | Yêu cầu bị từ chối | | |

### Kịch bản kiểm thử QT-05 (ca Sáng 06:45–14:45, ân hạn 5 phút, số giả lập)

| # | Tình huống | Bước | Kết quả mong đợi |
|---|---|---|---|
| T05-1 | Bấm Vào ca 06:14 | G03 | Sớm 31 phút → E03, chưa ghi lượt vào |
| T05-2 | Bấm Vào ca 06:15 | G03 → C04 | Hợp lệ; lưu giờ vào 06:15, giờ công tính từ 06:45 |
| T05-3 | Vào 06:50 / 06:51 | C04 | 06:50 không muộn, công từ 06:45; 06:51 muộn 6 phút, công từ 06:51 |
| T05-4 | Vy chấm ở máy quầy đã đăng ký, PIN đúng | C03 → G02 | Hợp lệ; lượt chấm có ảnh webcam |
| T05-5 | Nhập sai PIN (lần thứ 5 liên tiếp: khóa PIN 15 phút); hoặc mở trang chấm công trên điện thoại / máy chưa đăng ký | G02 | E02, dữ liệu công không đổi |
| T05-6 | PIN đúng nhưng webcam lỗi | C03 | Vẫn ghi lượt, gắn cờ "thiếu ảnh"; Quản lý nhận thông báo |
| T05-7 | Vào 06:45, ra 14:35 | C09 | Về sớm 10 phút; giờ công 470 phút (7 giờ 50) |
| T05-8 | Vào 06:45, ra 15:05, không có làm thêm đã duyệt | C09 | Giờ công tính tới 14:45 (480 phút) |
| T05-9 | Lần muộn thứ 3 trong tháng | G04 → C05 | Quản lý nhận cảnh báo; không phát sinh khoản trừ |
| T05-10 | Không có ca được phân hôm nay | G01 | E01 |
| T05-11 | Quên Ra ca, gửi chỉnh công giờ ra 14:45, Quản lý duyệt | QT-05B K05 | Giờ ra 14:45, giờ công tính lại; lưu "trống → 14:45", người duyệt |
| T05-12 | Quản lý từ chối | QT-05B K06 → K07 | Ca vẫn thiếu giờ ra; nhân viên thấy lý do |
| T05-13 | Gửi chỉnh công cho ca thuộc kỳ đã chốt | QT-05B G01 | E01 (BR-32) |
| T05-14 | Vy bấm Ra ca lúc 14:45 khi ca thu ngân của mình còn mở | C07 | Chưa ghi giờ ra, nhắc đóng két trước; Quản lý nhập PIN nhận bàn giao thì cho ra (BR-36) |

---

## QT-06 — Ca thu ngân

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng |
| Thay cho As-is | ASIS-01A S07 (tiền không gắn ca, thu ngân) |
| Sơ đồ | **QT-06** — một ca thu ngân từ mở tới đóng là một lần chạy |
| Output | Ca thu ngân đã đóng: tiền đầu ca, tiền mặt dự kiến, số đếm, chênh lệch, lý do; hồ sơ lệch két đã chốt (nếu lệch) |
| Chức năng | CSH-01 (mở, đóng ca, đếm theo mệnh giá, chênh lệch), CSH-02 (phiếu thu / chi ngoài bán hàng — Should), POS-03 (thanh toán tiền mặt / chuyển khoản / thẻ / ví) |
| Quy tắc | BR-07, BR-15, BR-20, BR-40; giả định A-04 (một máy bán hàng); ràng buộc C-01 → C-03 |
| Giải quyết PPH | PPH-04, PPH-12 |
| Lưu ý | **Ca thu ngân ≠ Ca làm** (QT-04): ca thu ngân gắn với máy và két, ca làm gắn với lịch của nhân viên |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Cửa hàng Bloomie › Quản lý | Lane | Sau khi ca đã đóng: đối chiếu từng nguồn rồi chốt hồ sơ lệch két |
| Cửa hàng Bloomie › Thu ngân | Lane | Mở ca, nhập tiền đầu ca, đếm tiền khi đóng, ghi lý do chênh lệch |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Chặn ca mở thứ hai, gắn giao dịch vào ca, tính dự kiến và chênh lệch, lưu kết quả |

![QT-06](QT-06-cashier-shift.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Thu ngân | Start | Bắt đầu đứng két | | |
| K01 | Thu ngân | User Task | Chọn máy, bấm Mở ca | | CSH-01 |
| K02 | Bloomie | Service Task | Kiểm tra (1) thu ngân đã chấm vào ca làm hôm nay (QT-05A) và (2) máy chưa có ca thu ngân đang mở | Lượt chấm, Ca thu ngân | BR-07 (D-040) |
| G01 | Bloomie | Gateway | Đủ điều kiện mở ca? Không → E01 · Có → K03 | | BR-07 |
| E01 | Bloomie | End Event | Không mở: chưa vào ca làm, hoặc máy còn ca cũ chưa đóng (đổi người đứng két phải đóng ca cũ trước); báo đúng lý do | | BR-07 |
| K03 | Thu ngân | User Task | Đếm, nhập tiền đầu ca | Ca thu ngân | CSH-01 |
| K04 | Bloomie | Service Task | Mở ca: máy, thu ngân, giờ mở, tiền đầu ca → QT-01 S01 cho phép bán | Ca thu ngân | BR-07 |
| K05 | Bloomie | Service Task | Gắn mọi giao dịch trong ca: tiền mặt, chuyển khoản, thẻ, ví ghi riêng (QT-01 S12); khoản hoàn tiền mặt; phiếu thu / chi tiền mặt ngoài bán hàng | Thanh toán, Phiếu thu chi | POS-03, CSH-02 |
| K06 | Thu ngân | User Task | Bấm Đóng ca, đếm tiền theo mệnh giá: **để lại két** 950.000đ – 1.050.000đ, tờ nhỏ trước, rồi đếm **tiền nộp**. Ngoài mức thì Quản lý quyết định | Bảng đếm | CSH-01, BR-40 |
| K07 | Bloomie | Service Task | Ngừng nhận giao dịch mới; tính **tiền mặt dự kiến = tiền đầu ca + tiền mặt bán hàng + thu tiền mặt khác − hoàn tiền mặt − chi tiền mặt**; **chênh lệch = số đếm (để lại + nộp) − dự kiến** | Ca thu ngân | BR-07, BR-15 |
| G02 | Bloomie | Gateway | Có chênh lệch? Có → K08 · Không → M01 | | |
| K08 | Thu ngân | User Task | Nhập lý do chênh lệch (bắt buộc với mọi khoản khác 0). Không cần Quản lý xác nhận, dù lệch bao nhiêu | | BR-15 (D-056) |
| M01 | Bloomie | Gateway (gộp) | Gộp nhánh | | |
| K10 | Bloomie | Service Task | Đóng ca: lưu dự kiến, số đếm, chênh lệch, lý do; đếm số lần lệch của thu ngân trong tháng, đủ **3 lần** → cảnh báo Chủ | Ca thu ngân | BR-15, BR-20 |
| G05 | Bloomie | Gateway | Kết quả? Không lệch → E02 · Thiếu hoặc thừa → K11 | | BR-20 |
| E02 | Thu ngân | End Event | Ca đã đóng | | |
| K11 | Bloomie | Service Task | Tạo hồ sơ lệch két **Chờ kiểm tra** (thiếu hay thừa, mọi số tiền), báo Quản lý; lệch > **200.000đ** thì báo ngay | Hồ sơ lệch két | BR-15, BR-20 (D-012) |
| K13 | Quản lý | User Task | Đối chiếu từng nguồn và ghi kết quả: tiền đầu ca, hóa đơn tiền mặt, chuyển khoản với sao kê, trả hàng và hủy hóa đơn, thu chi khác, đếm lại két, camera, lý do của thu ngân, nguồn khác | Hồ sơ lệch két | BR-20 (D-056) |
| G06 | Quản lý | Gateway | Đủ căn cứ? Chưa → K14 · Đủ → K15 | | BR-20 |
| K14 | Quản lý | User Task | Lưu tạm (**Đang kiểm tra**), hỏi thêm hoặc chờ thêm nguồn → K13 | Hồ sơ lệch két | BR-20 |
| K15 | Quản lý | User Task | Chọn một kết luận, ghi chú, **Chốt**. Người chốt phải khác người đứng ca. *Thiếu:* Lỗi thao tác, cửa hàng chịu / Đã tìm thấy tiền / Cần bồi thường, lập biên bản. *Thừa:* Không rõ, ghi vào thu khác / Quên ghi hóa đơn, đã bổ sung / Khách đưa dư, đã trả lại | Hồ sơ lệch két | BR-20 |
| G07 | Quản lý | Gateway | Kết luận? Cần bồi thường → E04 · Thừa, không rõ → K12 · Còn lại → E05 | | BR-20 |
| K12 | Bloomie | Service Task | Ghi tiền thừa vào **thu khác của cửa hàng**, không trả cho nhân viên | | BR-20 |
| E03 | Bloomie | End Event | Đã chốt, tiền thừa ghi thu khác | | |
| E04 | Quản lý | End Event | Đã chốt, lập biên bản bồi thường — **ngoài phần mềm**, Bloomie không tự trừ lương | | BR-20, BR-22, C-03 |
| E05 | Quản lý | End Event | Đã chốt. Cần xem lại thì **Mở lại**, bắt buộc lý do; giữ cả hai lần chốt | | BR-20 |

**Ghi chú mô hình:** từ K06, ca không còn "đang mở" nên QT-01 không bán tiếp được (BR-07) cho tới khi có ca mới. Hoàn tiền mặt khi trả hàng (POS-05) là một dòng trừ trong công thức dự kiến của ca đang mở (BR-38). Bồi thường, nếu có, do Chủ nhập ở QT-08A P06 kèm số biên bản (BR-22).

### Kịch bản kiểm thử QT-06 (số giả lập)

Ca có tiền đầu ca 1.000.000đ, bán tiền mặt 900.000đ, chuyển khoản 800.000đ, một phiếu chi tiền mặt 100.000đ → **tiền mặt dự kiến 1.800.000đ** (chuyển khoản không vào két).

| # | Tình huống | Bước | Kết quả mong đợi |
|---|---|---|---|
| T06-1 | Đếm được 1.800.000đ | G02 → M01 → K10 → G05 | Chênh lệch 0 → E02 |
| T06-2 | Đếm 1.750.000đ | K08 → K10 → K11 | Thiếu 50.000đ: ghi lý do rồi đóng ngay; tạo hồ sơ Chờ kiểm tra (BR-20) |
| T06-3 | Đếm 1.600.000đ | K10 → K11 | Thiếu đúng 200.000đ: đóng ngay; hồ sơ Chờ kiểm tra, chưa tới mức báo gấp |
| T06-4 | Đếm 1.590.000đ | K10 → K11 | Thiếu 210.000đ: vẫn đóng ngay, không hỏi PIN Quản lý; Quản lý nhận thông báo ngay |
| T06-5 | Đếm 2.010.000đ | K10 → K11 | Thừa 210.000đ: đóng ngay; hồ sơ Chờ kiểm tra, chưa ghi thu khác |
| T06-6 | Máy đang có ca mở, người khác bấm Mở ca | G01 | E01 |
| T06-7 | Đổi người đứng két lúc 14:45 | QT-06 hai lần | Đóng ca của người cũ (đối soát), người mới mở ca mới (BR-07) |
| T06-8 | Trong ca có một đơn 800.000đ tiền mặt và một đơn 800.000đ trả thẻ | K05 | Chỉ 800.000đ của đơn tiền mặt cộng vào dự kiến (khớp T01-8) |
| T06-9 | Lần lệch thứ 3 của thu ngân trong tháng | K10 | Cảnh báo Chủ; không tự trừ lương |
| T06-10 | Quản lý chốt "Cần bồi thường, lập biên bản" | K15 → G07 → E04 | Không có khoản trừ tự động; bồi thường đi theo biên bản |
| T06-11 | Vy bấm Mở ca lúc 06:30 nhưng chưa chấm vào ca làm | K02 → G01 | E01 "chưa vào ca làm"; Vy chấm vào (QT-05A) rồi mở ca (D-040) |
| T06-12 | Quản lý chốt ca thừa 210.000đ là "Không rõ, ghi vào thu khác" | G07 → K12 → E03 | Thu khác của cửa hàng +210.000đ |
| T06-13 | Quản lý đứng két ca đó rồi tự chốt | K15 | Không cho; người khác có quyền phải chốt |
| T06-14 | Mở lại hồ sơ đã chốt | E05 → K13 | Bắt buộc lý do; nhật ký giữ cả hai lần chốt |
| T06-15 | Để lại két 993.000đ; đầu ca 980.000đ, bán tiền mặt 4.712.000đ, hoàn tiền mặt 349.000đ | K06 → K07 | Trong mức cho phép; phải nộp 980.000 + 4.712.000 − 349.000 − 993.000 = 4.350.000đ |
| T06-16 | Trong két chỉ còn 593.000đ | K06 | Không đi tiếp; Quản lý nhập PIN, bỏ thêm 407.000đ hoặc để ít hơn kèm lý do |

---

## QT-07 — Việc theo ca

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Quản lý cửa hàng |
| Thay cho As-is | Không có sơ đồ As-is riêng; nhu cầu từ PPH-10 (giao việc qua Zalo, khó theo dõi) |
| Sơ đồ | **QT-07A** Quản lý giao việc cho từng người (mỗi lượt giao) · **QT-07B** một việc có hạn chót (mỗi việc) |
| Output | Danh sách việc riêng của từng người, có hạn, trạng thái, giờ hoàn thành, ảnh xác nhận |
| Chức năng | TSK-01 (giao việc theo tuần cho từng người, việc mẫu), TSK-02 (giao thêm, sửa việc, ảnh xác nhận), SHF-02 (lịch tuần), SYS-04. TSK-03 (bình luận, Kanban) là Could — ngoài phạm vi |
| Quy tắc | BR-33 (D-055) |
| Giải quyết PPH | PPH-10 |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Cửa hàng Bloomie › Nhân viên | Lane | Làm việc, tích hoàn thành, chụp ảnh khi việc yêu cầu |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Lấy người có ca từ lịch, lưu việc theo từng người, ghi kết quả, so hạn chót, thông báo |
| Cửa hàng Bloomie › Quản lý | Lane | Giao việc cho từng người, sửa, đổi người, bỏ việc, xử lý việc dở |

### QT-07A — Giao việc cho từng người

![QT-07A](QT-07A-shift-checklist.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Quản lý | Start | Cần giao việc: cho cả tuần sau khi công bố lịch, cho một ngày, một ca, hoặc ngay trong ca | | BR-33 |
| V01 | Quản lý | User Task | Chọn tuần hoặc ngày, mở lưới nhân viên × ngày | | TSK-01 |
| V02 | Bloomie | Service Task | Lấy lịch đã công bố: ai làm, ca nào | Lịch tuần | SHF-02 |
| G01 | Bloomie | Gateway | Lịch đã công bố? Chưa → E01 · Rồi → V03 | | |
| E01 | Bloomie | End Event | Chưa giao được; công bố lịch trước (QT-04) | | |
| V03 | Quản lý | User Task | Giao việc cho từng người: nội dung (gõ tay hoặc lấy từ việc mẫu), hạn, có cần ảnh, lặp lại. Giao cho nhiều người thì mỗi người một việc riêng | Việc | TSK-01, BR-33 |
| V04 | Bloomie | Service Task | Lưu việc theo từng người, báo người làm | Việc | TSK-01, SYS-04 |
| V05 | Nhân viên | User Task | Xem việc của mình trên app hoặc máy quầy; làm, nhập PIN của mình để tích; chụp ảnh nếu việc cần ảnh | Việc, Ảnh | TSK-01, TSK-02 |
| B1 | Nhân viên | Timer Boundary (gắn V05) | Hết giờ ca mà việc chưa tích → V07 | | |
| V06 | Bloomie | Service Task | Ghi giờ xong, ảnh; việc **Đã xong** | Việc | TSK-01 |
| E02 | Bloomie | End Event | Việc đã xong | | |
| V07 | Bloomie | Service Task | Ghi **Chưa hoàn thành**, báo Quản lý; không ảnh hưởng lương | Việc | TSK-01, BR-33 |
| V08 | Quản lý | User Task | Giao lại, dời ngày (quay lại V03) hoặc bỏ | Việc | TSK-02 |
| E03 | Quản lý | End Event | Việc dở đã xử lý | | |

**Sửa giữa chừng:** trước khi việc xong, Quản lý mở lại V03 để đổi người, đổi hạn, sửa nội dung hoặc bỏ việc, kể cả khi đang trong ca. Người cũ và người mới đều được báo. Lịch đổi mà người làm không còn ca đó thì việc thành **chưa có người làm** và Quản lý chọn người khác.

### QT-07B — Giao một việc có hạn chót

![QT-07B](QT-07B-ad-hoc-task.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Quản lý | Start | Có việc phát sinh cần giao | | |
| W01 | Quản lý | User Task | Tạo việc: nội dung, người làm, hạn chót, có cần ảnh | Việc | TSK-02 |
| W02 | Bloomie | Service Task | Lưu việc **Đang làm**, thông báo nhân viên | Việc | TSK-02, SYS-04 |
| W03 | Nhân viên | User Task | Làm việc, tích hoàn thành (kèm ảnh nếu yêu cầu) | Việc, Ảnh | TSK-02 |
| W04 | Bloomie | Service Task | Ghi giờ hoàn thành; so hạn chót → **Đúng hạn / Trễ hạn**. Tới hạn mà chưa tích → hiện **Quá hạn** trên bảng theo dõi | Việc | TSK-02 |
| W05 | Quản lý | User Task | Kiểm tra kết quả | | TSK-02 |
| G01 | Quản lý | Gateway | Đạt? Đạt → E01 · Chưa đạt → W06 | | |
| W06 | Quản lý | User Task | Ghi lý do, trả lại việc cho nhân viên → W03 | Việc | TSK-02 |
| E01 | Quản lý | End Event | Việc hoàn thành | | |

**Đặc tả sau:** nhắc trước hạn chót; bình luận trong việc (TSK-03).

### Kịch bản kiểm thử QT-07

| # | Tình huống | Bước | Kết quả mong đợi |
|---|---|---|---|
| T07-1 | Lịch tuần 28/12 đã công bố; Quản lý giao 3 việc cho Vy, ca Sáng thứ Ba | QT-07A V03 → V04 | Vy nhận thông báo, thấy 3 việc của mình trên app |
| T07-2 | Quản lý giao "Lau quầy" cho cả Vy và Minh | V03 → V04 | Tạo 2 việc riêng; Vy tích không làm việc của Minh thành xong |
| T07-3 | Vy và Minh cùng ca Sáng, mở W-04 | V05 | Hai danh sách riêng, không có danh sách chung (BR-33) |
| T07-4 | Lịch tuần 04/01 chưa công bố | G01 | E01 |
| T07-5 | Việc "Chụp kệ son" cần ảnh, nhân viên tích không có ảnh | V05 | Không cho tích |
| T07-6 | Hết ca còn 1 việc chưa tích | B1 → V07 → V08 | Việc Chưa hoàn thành; Quản lý giao lại, dời ngày hoặc bỏ; lương không đổi |
| T07-7 | Việc "Kiểm kê kệ son trước 18:00", tích lúc 18:10 | QT-07B W04 | Trễ hạn |
| T07-8 | 18:05 việc vẫn chưa tích | W04 | Bảng theo dõi hiện Quá hạn |
| T07-9 | Quản lý thấy kết quả chưa đạt | G01 → W06 → W03 | Việc trở lại Đang làm, nhân viên thấy lý do |
| T07-10 | Minh nhập PIN để tích việc của Vy | V05 | Không cho; Quản lý đổi người nếu Minh làm thay |
| T07-11 | Vy có 3 việc thứ Năm rồi đổi ca cho Long | V04 | 3 việc thành "chưa có người làm", Quản lý được báo |
| T07-12 | Đang trong ca, Quản lý đổi việc từ Vy sang Minh | V03 → V04 | Cả hai nhận thông báo; việc chuyển sang danh sách của Minh |

---

## QT-08 — Tính lương tháng

| Thuộc tính | Nội dung |
|---|---|
| Process Owner | Chủ cửa hàng (duyệt, khóa); Quản lý (chốt công) |
| Thay cho As-is | ASIS-02C (chốt bảng công), ASIS-03 (tính lương bằng Excel) |
| Sơ đồ | **QT-08A** bảng lương cả cửa hàng một kỳ · **QT-08B** phiếu lương của một nhân viên (mỗi nhân viên một lần chạy, bắt đầu từ thông báo của QT-08A P09) |
| Output | Bảng lương tháng đã khóa và Đã trả; phiếu lương từng nhân viên Đã xác nhận hoặc có phản hồi |
| Chức năng | ATT-05, HR-01 (loại hình, mức lương), POS-04 (doanh số theo người), PAY-01 (chính sách lương), PAY-02 (tạm ứng), PAY-03 (tính, điều chỉnh, duyệt, khóa), PAY-04 (phiếu lương, xác nhận / phản hồi), SYS-02 (chỉ xem phiếu của mình), SYS-04 |
| Quy tắc | BR-10 → BR-14, BR-16, BR-17, BR-19, BR-22; giả định A-02, A-03; ràng buộc C-01, C-02 |
| Giải quyết PPH | PPH-03, PPH-17, PPH-18, PPH-26, PPH-27 |
| Lưu ý | **Không có khoản "phạt"** (C-01, BR-12, BR-22). Danh sách chức năng gốc ghi PAY-01 có "mức phạt muộn" — đã bị BR-12 v1.1 thay thế |

### Participants

| Pool / Lane | Loại | Trách nhiệm |
|---|---|---|
| Cửa hàng Bloomie › Quản lý | Lane | Xử lý chỉnh công tồn, chốt công tháng |
| Cửa hàng Bloomie › Bloomie | Lane (hệ thống) | Tổng hợp công, tính bảng lương, kiểm tra khấu trừ, khóa, phát hành phiếu |
| Cửa hàng Bloomie › Chủ cửa hàng | Lane | Rà, điều chỉnh, duyệt khóa, chi lương, trả lời phản hồi |
| Cửa hàng Bloomie › Nhân viên | Lane (QT-08B) | Xem phiếu của mình, xác nhận hoặc phản hồi |

### QT-08A — Chốt công, tính, duyệt và khóa bảng lương

![QT-08A](QT-08A-monthly-payroll.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Quản lý | Timer Start | Cuối kỳ lương (cuối tháng) | | |
| P01 | Bloomie | Service Task | Tổng hợp bảng công tháng; liệt kê yêu cầu chỉnh công chờ duyệt và ca thiếu giờ ra | Bảng công | ATT-05 |
| G01 | Bloomie | Gateway | Còn việc tồn? Có → P02 · Không → P03 | | |
| P02 | Quản lý | User Task | Xử lý yêu cầu chỉnh công (QT-05B) → P01 tổng hợp lại | | ATT-03 |
| P03 | Quản lý | User Task | Rà và chốt công tháng — bảng công khóa | Bảng công | ATT-05 |
| P04 | Bloomie | Service Task | Tính bảng lương nháp từng nhân viên (công thức dưới bảng) | Bảng lương (Nháp) | PAY-03, BR-10 → BR-13, BR-16, BR-17, BR-19 |
| P05 | Chủ cửa hàng | User Task | Rà bảng lương nháp | | PAY-03 |
| G02 | Chủ cửa hàng | Gateway | Cần điều chỉnh? Có → P06 · Không → P08 | | |
| P06 | Chủ cửa hàng | User Task | Nhập thưởng khác; bồi thường thiệt hại kèm **số biên bản, lý do** | Khoản điều chỉnh | BR-12, BR-22 |
| P07 | Bloomie | Service Task | Chặn nếu tổng bồi thường > **30%** tiền lương thực trả tháng đó; tính lại → P05 | Bảng lương (Nháp) | BR-22, C-02 |
| P08 | Chủ cửa hàng | User Task | Duyệt và khóa bảng lương | Bảng lương | PAY-03, BR-14 |
| P09 | Bloomie | Service Task | Khóa bảng (không sửa được nữa); phát hành phiếu lương từng nhân viên, thông báo → mỗi nhân viên một lần chạy QT-08B | Phiếu lương | PAY-04, SYS-04, BR-14 |
| P10 | Chủ cửa hàng | User Task | Chi lương (ngoài phần mềm), đánh dấu **Đã trả** | Bảng lương | PAY-03 |
| E01 | Chủ cửa hàng | End Event | Bảng lương Đã trả | | |

**Công thức P04 (BR-12):** lương thực nhận = lương theo công + phụ cấp + hoa hồng + thưởng (thưởng chuyên cần nếu bật, thưởng khác) − khấu trừ hợp lệ (tạm ứng đã nhận; bồi thường có biên bản).

- *Lương theo công:* nhân viên bán thời gian theo giờ công, toàn thời gian theo ngày công (A-02). Giờ công lấy từ bảng công đã chốt (BR-10). Giờ làm thêm, làm đêm, ngày lễ đã duyệt nhân hệ số BR-17.
- *Hoa hồng:* tại quầy cho người tư vấn trên đơn (BR-11), online cho người chốt đơn khi đơn Hoàn thành (BR-16); bằng doanh thu thuần × % nhóm hàng. Trả hàng giảm hoa hồng **trong kỳ phát sinh trả**; hoa hồng kỳ thấp nhất 0, không trừ sang lương theo công.
- *Thưởng chuyên cần* (BR-19): mặc định tắt (0đ, D-013).
- *Tạm ứng:* các khoản đã duyệt và đã chi trong kỳ (BR-13 được kiểm tra lúc ứng ở PAY-02, ngoài QT-08; trần tính cộng dồn mọi lần ứng trong tháng — D-042).
- Không tính BHXH, thuế TNCN ở bản đầu (A-03).

**Ghi chú mô hình:** chi lương và xác nhận phiếu là **hai trạng thái độc lập**. Nhân viên xác nhận phiếu (QT-08B) không có nghĩa đã nhận tiền, và Đã trả (P10) không chờ nhân viên xác nhận.

### QT-08B — Phiếu lương của một nhân viên

![QT-08B](QT-08B-payslip-feedback.svg)

| ID | Lane | Loại | Hoạt động | Dữ liệu | Quy tắc / chức năng |
|---|---|---|---|---|---|
| SE | Nhân viên | Message Start | Nhận thông báo phiếu lương (QT-08A P09) | | SYS-04 |
| R01 | Nhân viên | User Task | Xem phiếu lương **của mình**: công, doanh số, hoa hồng, các khoản | Phiếu lương | PAY-04, SYS-02 |
| G01 | Nhân viên | Gateway | Phiếu đúng? Đúng → R02 · Sai → R03 | | |
| R02 | Bloomie | Service Task | Ghi **Đã xác nhận** | Phiếu lương | PAY-04 |
| E01 | Bloomie | End Event | Phiếu đã xác nhận | | |
| R03 | Nhân viên | User Task | Gửi phản hồi: khoản sai, lý do | Phản hồi | PAY-04 |
| R04 | Bloomie | Service Task | Lưu phản hồi, báo Chủ | Thông báo | SYS-04 |
| R05 | Chủ cửa hàng | User Task | Đối chiếu, trả lời nhân viên trên app | Phản hồi | PAY-04 |
| G02 | Chủ cửa hàng | Gateway | Sai thật? Có → R06 · Không → E03 | | |
| R06 | Chủ cửa hàng | User Task | Tạo khoản điều chỉnh cho **kỳ sau** (phiếu đã khóa không sửa) | Khoản điều chỉnh | BR-14, PAY-03 |
| E02 | Chủ cửa hàng | End Event | Đã điều chỉnh kỳ sau | | |
| E03 | Chủ cửa hàng | End Event | Đã trả lời, phiếu giữ nguyên | | |

### Kịch bản kiểm thử QT-08 (số giả lập)

**Ví dụ một nhân viên bán thời gian, tháng 12:**

| Khoản | Phép tính | Số tiền |
|---|---|---:|
| Lương theo công | 80 giờ × 30.000đ | 2.400.000đ |
| Làm thêm đã duyệt, ngày thường | 2 giờ × 30.000đ × 150% (BR-17) | 90.000đ |
| Phụ cấp | theo chính sách (giả định) | 200.000đ |
| Hoa hồng thời trang | 5.000.000đ doanh thu thuần × 2% | 100.000đ |
| Hoa hồng mỹ phẩm | 3.000.000đ × 3% | 90.000đ |
| Giảm hoa hồng do trả hàng | đơn mỹ phẩm 500.000đ bán tháng 11, trả tháng 12: 500.000đ × 3% | −15.000đ |
| Thưởng chuyên cần | tắt (D-013) | 0đ |
| Thưởng khác | Chủ nhập | 100.000đ |
| Tạm ứng | đã chi ngày 15 | −500.000đ |
| **Thực nhận** | 2.400.000 + 90.000 + 200.000 + 175.000 + 100.000 − 500.000 | **2.465.000đ** |

| # | Tình huống | Bước | Kết quả mong đợi |
|---|---|---|---|
| T08-1 | Cuối tháng còn 1 yêu cầu chỉnh công chờ duyệt | QT-08A G01 → P02 | Chưa chốt công được tới khi xử lý xong |
| T08-2 | Tính lương cho ví dụ trên | P04 | 2.465.000đ |
| T08-3 | Chủ muốn thêm "phạt đi muộn 50.000đ" | P06 | Không có loại khoản này (C-01, BR-22) |
| T08-4 | Lương thực trả 3.000.000đ, Chủ nhập bồi thường 1.000.000đ có biên bản | P07 | Vượt 30% (900.000đ) → chặn |
| T08-5 | Kỳ có hoa hồng 20.000đ nhưng trả hàng làm giảm 45.000đ | P04 | Hoa hồng kỳ = 0; không trừ vào lương theo công |
| T08-6 | Đơn online chuyển Hoàn hàng | P04 | Không phát sinh hoa hồng (BR-16) |
| T08-7 | Bảng tháng 12 đã khóa, phát hiện thiếu thưởng | QT-08B R06 | Phiếu tháng 12 giữ nguyên; khoản điều chỉnh ở phiếu tháng 1 |
| T08-8 | Nhân viên xác nhận, Chủ chưa chi | QT-08B R02 | Phiếu Đã xác nhận; bảng chưa Đã trả |
| T08-9 | Chủ đánh dấu Đã trả, nhân viên chưa xem phiếu | QT-08A P10 | Bảng Đã trả; phiếu vẫn chờ nhân viên |
| T08-10 | Nhân viên A mở phiếu của nhân viên B | QT-08B R01 | Không xem được (SYS-02) |

---

## Truy vết quy tắc → bước

| Quy tắc | Nội dung ngắn | Bước |
|---|---|---|
| BR-01 | SKU riêng theo biến thể | QT-01 S02; QT-03A D01 |
| BR-02 | Mỹ phẩm bắt buộc lô + HSD khi nhập | QT-03B N03, G04, N05 |
| BR-03 | FEFO, không bán lô hết hạn | QT-01 S03, S12 |
| BR-04 | Cảnh báo lô < 60 ngày | QT-03B N08 |
| BR-06 | Tồn khả dụng = tồn thực − tồn giữ | QT-01 S03, S08; QT-02 O02, O04, O07, O08 |
| BR-07 | Phải có ca thu ngân đang mở | QT-01 S01, G01, S12 |
| BR-08 | Giảm > 10% cần PIN Quản lý; giỏ đổi thì duyệt lại | QT-01 G04, S06, G06, Link B |
| BR-09 | Máy chấm công đã đăng ký + PIN + ảnh webcam; vào sớm ≤ 30 phút (v1.5, D-044) | QT-05A C03, G02, G03, C07 |
| BR-10 | Muộn quá 5 phút; giờ công theo phút | QT-05A C04, C09; QT-05B K05; QT-08A P04 |
| BR-11 | NV tư vấn trên đơn tại quầy; hoa hồng, trả hàng | QT-01 S05, S12; QT-08A P04 |
| BR-12 | Công thức thực nhận, không có phạt | QT-08A P04, P06 |
| BR-13 | Tạm ứng ≤ 50% công đã làm, cộng dồn trong tháng (D-042) | QT-08A P04 (khấu trừ); kiểm tra lúc ứng ở PAY-02 |
| BR-31 | Không có ca được phân → không chấm công | QT-05A G01 → E01 |
| BR-32 | Không chỉnh công sau chốt | QT-05B K02, G01 → E01 |
| BR-33 | Quản lý giao việc cho từng người (D-055) | QT-07A V03 → V08 |
| BR-14 | Bảng đã khóa không sửa, điều chỉnh kỳ sau | QT-08A P08, P09; QT-08B R06 |
| BR-15 | Lệch két ghi lý do rồi đóng ngay; > 200.000đ báo gấp (D-056) | QT-06 K07, K08, K10, K11 |
| BR-16 | Người chốt đơn online, chỉ khi Hoàn thành | QT-02 O01, O11; QT-08A P04 |
| BR-17 | Hệ số làm thêm, đêm, lễ; ngoài ca phải duyệt | QT-05A C09; QT-08A P04 |
| BR-18 | Đếm lần muộn, cảnh báo lần thứ 3, không phạt | QT-05A C04, G04, C05 |
| BR-19 | Thưởng chuyên cần (mặc định tắt) | QT-08A P04 |
| BR-20 | Lệch thiếu hay thừa → Chờ kiểm tra → Quản lý đối chiếu, chốt; 3 lần → cảnh báo Chủ | QT-06 K10, G05, K11, K13, G06, K14, K15, G07, K12 |
| BR-21 | Tester không thuộc tồn khả dụng | QT-01 S03; QT-02 O02 |
| BR-22 | Chỉ 2 loại khấu trừ; bồi thường ≤ 30% | QT-06 E04; QT-08A P06, P07 |
| BR-23 | Không ghi đè SL đặt; Nhận một phần | QT-03A D05; QT-03B G06, G07, N09 |
| BR-24 | Thừa / ngoài đơn do Quản lý quyết | QT-03B N04, G05, N06 |
| BR-25 | SL nhập kho = thực nhận − từ chối | QT-03B N03, N04, N08 |
| BR-26 | Ngưỡng HSD khi nhận | QT-03B N04, G05, N06 |
| BR-27 | Phiếu đã xác nhận không sửa; lệch giá | QT-03B N04, N08 |
| BR-28 | Nhập không có đơn cần lý do + duyệt | QT-03B N02, N06 |
| BR-29 | Lô đã hết hạn khi nhận bị từ chối | QT-03B N04 |
| BR-30 | Công bố lịch thiếu người phải ghi lý do | QT-04 G02, L07 |

BR-05, BR-37, BR-38 (đổi trả) thuộc POS-05 (Should), đặc tả ở [returns-and-refunds.md](../../../03-analysis/returns-and-refunds.md). BR-39 ở QT-01 S10, BR-40 ở QT-06 K06. Mọi quy tắc khác trong BR-01 → BR-30 đều có bước trong DOC-09.

## Liên kết As-is → To-be

| As-is | Vấn đề (PPH) | To-be giải quyết ở |
|---|---|---|
| ASIS-01A S02, 01B O09 | Nhầm biến thể (PPH-28) | QT-01 S02 (SKU), QT-02 O01 |
| ASIS-01A S10, 01B O05, O11 | Bán vượt tồn, trừ tồn trễ (PPH-16, PPH-22) | QT-01 S03, S08, S12; QT-02 O04, O08 |
| ASIS-01A G04, M01 | Giảm giá xin ý kiến miệng | QT-01 G04, S06 |
| ASIS-01A S07 | Tiền không gắn ca (PPH-04) | QT-01 S01, S12 (+ QT-06 Day 05) |
| ASIS-01A S09, 01B O05 | Không ghi người tư vấn / chốt đơn (PPH-25) | QT-01 S05; QT-02 O01 |
| ASIS-01B O07, O08 | Gửi đơn cho kho qua Zalo (PPH-23) | QT-02 O04 → O05 (đơn hiện ngay cho kho) |
| ASIS-02A A01 → A03, A07 | Xin lịch rảnh, đăng lịch qua Zalo (PPH-07, PPH-13) | QT-04 L02, L03, L04, L08, L09 |
| ASIS-02A G02 | Thiếu người phát hiện muộn (PPH-08) | QT-04 L06, G01 |
| — (OBS-01) | Không đối soát được NCC (PPH-30, PPH-31) | QT-03A, QT-03B |
| ASIS-02B B05 → B11 | Chấm công thiếu, sửa không dấu vết (PPH-09, PPH-14) | QT-05A; QT-05B K05 |
| ASIS-02C C02 | Cộng công thủ công (PPH-11) | QT-08A P01, P03 |
| ASIS-01A S07 | Lệch két không biết ca nào, ai (PPH-04, PPH-12) | QT-06 K05, K07, K10 |
| — | Giao việc qua Zalo, khó theo dõi (PPH-10) | QT-07A, QT-07B |
| ASIS-03 P08 | Hoa hồng cộng tay (PPH-26) | QT-08A P04 |
| ASIS-03 P10, P13 | Nhiều phiên bản bảng lương (PPH-27) | QT-08A P08, P09 |
| ASIS-03 P09 | Khấu trừ tùy ý | QT-08A P06, P07 (BR-22) |
| — | Khó phản hồi sai sót lương (PPH-18) | QT-08B |

## Quyết định của PO (PO-5 → PO-8, 17/12/2026)

| Mã | Câu hỏi | PO chọn | Ghi vào |
|---|---|---|---|
| PO-5 | Lô **đã hết hạn** lúc nhận xử lý thế nào? | Bắt buộc từ chối — hệ thống không cho chọn "nhận" | D-032, **BR-29**; QT-03B N04, G05 |
| PO-6 | Có được **công bố lịch khi còn ca thiếu người**? | Cho phép, bắt buộc ghi lý do; cảnh báo vẫn hiện | D-033, **BR-30**; QT-04 G02, L07 |
| PO-7 | Phê duyệt giảm giá còn hiệu lực khi giỏ đổi? | Không — tính lại, vẫn vượt ngưỡng thì duyệt lại | D-034, **BR-08** (làm rõ); QT-01 G04, G06, Link B |
| PO-8 | QT-03 vẽ thành 2 sơ đồ? | Có — QT-03A Đặt hàng, QT-03B Nhận hàng | D-035; DOC-09 có 5 sơ đồ cho 4 quy trình |

DOC-12 đã nâng lên **v1.3** theo các quyết định này.

## Quyết định PO-9 → PO-13 (Day 05)

PO chốt cả 5 câu theo phương án đề xuất ngày 18/12/2026 → D-038 → D-042, DOC-12 **v1.4**. Annotation vàng trên sơ đồ đã đổi từ "Đề xuất chờ PO" sang "Quyết định PO".

| Mã | Câu hỏi | Quyết định | Quy tắc | Ảnh hưởng |
|---|---|---|---|---|
| PO-9 | Nhân viên làm đột xuất (không có trong lịch đã công bố) chấm công thế nào? | Từ chối chấm; Quản lý thêm ca vào lịch (SHF-02) rồi nhân viên chấm | D-038, BR-31 | QT-05A G01, E01 |
| PO-10 | Yêu cầu chỉnh công cho ca thuộc kỳ **đã chốt công**? | Không nhận. Bảng lương chưa khóa → Quản lý mở lại chốt công; đã khóa → điều chỉnh kỳ sau | D-039, BR-32, BR-14 | QT-05B K02, G01; QT-08A |
| PO-11 | Mở ca thu ngân có bắt buộc thu ngân **đã vào ca làm** hôm đó? | Bắt buộc | D-040, BR-07 | QT-06 K02; DOC-24 F04 |
| PO-12 | Checklist của ca dùng chung hay mỗi nhân viên một bản? | ~~Dùng chung; mỗi việc ghi người tích~~ → 22/12: Quản lý giao cho từng người | D-041 → **D-055**, BR-33 | QT-07A V03 |
| PO-13 | Hạn mức tạm ứng 50% tính từng lần hay cộng dồn? | Cộng dồn trong tháng. Ví dụ: công tới 15/12 = 1.200.000đ → trần 600.000đ; đã ứng 400.000đ → lần sau tối đa 200.000đ | D-042, BR-13 | PAY-02; QT-08A P04 |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 17/12/2026 | Bản đầu QT-01 → QT-04 từ nháp GPT Day 04, sửa theo D-025, D-030, D-031, DOC-12 v1.2; QT-03 vẽ lại theo mô hình B; 4 hình tham chiếu fig-27 → fig-30 | BA (Claude) |
| v1.1 | 17/12/2026 | Áp dụng quyết định PO-5 → PO-8 (D-032 → D-035, DOC-12 v1.3): BR-29 ở QT-03B N04, BR-30 ở QT-04 G02/L07, BR-08 duyệt lại khi giỏ đổi; thêm T01-9, T03-8, T04-6 | BA (Claude) |
| v1.2 | 18/12/2026 | Day 05: thêm QT-05 → QT-08 (7 sơ đồ 05A, 05B, 06, 07A, 07B, 08A, 08B), kịch bản T05 → T08, truy vết BR-09 → BR-22, câu hỏi PO-9 → PO-13; danh sách 12 sơ đồ chính thức `.bpmn` + `.svg` (D-036) | BA (Claude) |
| v1.3 | 18/12/2026 | PO chốt PO-9 → PO-13 theo đề xuất (D-038 → D-042, DOC-12 v1.4): BR-31 ở QT-05A, BR-32 ở QT-05B, BR-07 ở QT-06 K02, BR-33 ở QT-07A, BR-13 cộng dồn; sinh lại 05A, 05B, 06, 07A | BA (Claude) |
| v1.4 | 16/12/2026 | QT-05A theo D-044 (BR-09 v1.5): chấm công tại máy chấm công đã đăng ký ở quầy bằng PIN + ảnh webcam, bỏ Wi-Fi / GPS; sửa C01, C03, G02, E02, C06, C07, kịch bản T05-4 → T05-6; sinh lại QT-05A | BA (Claude) |
| v1.5 | 22/12/2026 | QT-06 theo D-056: bỏ G03, K09 (Quản lý xác nhận tại máy); thêm K14, K15, G07 (đối chiếu nhiều nguồn, lưu tạm, chốt), T06-12 → T06-14. QT-07A theo D-055: viết lại thành giao việc cho từng người, T07-10 → T07-12. Vẽ lại QT-06, QT-07A | BA (Claude) |
| v1.6 | 22/12/2026 | QT-05: thêm kịch bản T05-14, đóng két trước khi chấm ra (BR-36, D-054) | BA (Claude) |
| v1.7 | 23/12/2026 | QT-01 S10: một cách trả mỗi đơn, thêm T01-10 (D-061). QT-06 K06, K07: để tiền lại két, trừ hoàn tiền mặt, đổi số ví dụ, thêm T06-15, T06-16 (D-062). Dẫn sang đặc tả đổi trả (D-063) | BA (Claude) |
