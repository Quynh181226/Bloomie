# Rà soát QT-03 Nhập hàng — đối chiếu nghiệp vụ nhận hàng theo đơn đặt (PO Receiving)

> **Phiên bản:** 1.0 · **Ngày:** 16/12/2026 · **Người rà soát:** PO · **Trạng thái:** ghi chép lúc rà soát, **không còn dùng để làm phần mềm**: cách nhận hàng hiện hành theo D-067, D-068 ở [QT-03](bpmn/to-be/process-specifications.md). ✅ PO duyệt **D-031 — mô hình B** ngày 16/12/2026; đã áp dụng vào tài liệu (mục 6.3)
> **Đầu vào:** mô tả nghiệp vụ nhận hàng theo PO do PO cung cấp ngày 16/12/2026 (qua bản phân tích của GPT), đối chiếu với tài liệu Day 01–03 đã chốt.
> **Nguyên tắc:** không tự đổi Business Rules hay phạm vi MVP. Mọi thay đổi ở mục 5–6 chỉ thực hiện sau khi D-031 được duyệt.

## 1. Kết luận nhanh

| Câu hỏi | Trả lời |
|---|---|
| Nghiệp vụ nhập hàng hiện tại có đúng thực tế không? | **Đúng nhưng chưa đủ.** QT-03 trong DOC-01 là *nhập kho trực tiếp*: tạo phiếu nhập → nhập lô/HSD (mỹ phẩm) → xác nhận → tăng tồn, giá vốn. Thiếu toàn bộ phần **đặt hàng trước** và **đối chiếu số lượng đặt với số lượng thực nhận**. |
| Mô hình GPT đề xuất (PO + ASN + kiện + PDA) có hợp Bloomie không? | **Một phần.** Phần cốt lõi (đặt hàng, nhận theo đơn, lưu SL thực nhận riêng, ghi chênh lệch) là đúng và nên đưa vào MVP. Phần ASN, SSCC, pallet, PDA, nhận theo kiện là nghiệp vụ của **chuỗi bán lẻ / trung tâm phân phối**, vượt quy mô cửa hàng Bloomie (1 cửa hàng, A-04) và ràng buộc C-05 (1 người, 16 tuần). |
| Có phải sửa tài liệu các ngày trước không? | **Có, nhưng ít** — nếu chọn mô hình B (mục 3). Day 01: DOC-01 (qua vision-and-scope + Decision Log), DOC-12 Business Rules, glossary. Day 02: persona PS-02/PS-04, GAP mới, đối thủ. Day 03: DOC-07, câu hỏi kiểm chứng. Day 04: To-be QT-03 vẽ theo mô hình mới. Chi tiết ở mục 6. |
| Việc nào làm ngay, không cần chờ duyệt? | Ghi nguồn quan sát vào DOC-07 (OBS-01), thêm câu hỏi V-16 → V-20 cho buổi phỏng vấn, sửa chỗ lệch công cụ draw.io/Visual Paradigm trong Master Plan. Đã làm (mục 7). |

## 2. Hiện trạng tài liệu (đã kiểm tra)

| Tài liệu | Nội dung về nhập hàng | Nhận xét |
|---|---|---|
| DOC-01 mục 5 (QT-03) | "Quản lý tạo phiếu nhập từ nhà cung cấp: hàng, số lượng, giá nhập. Mỹ phẩm bắt buộc số lô + HSD. Xác nhận phiếu → tăng tồn, cập nhật giá vốn bình quân; in tem mã vạch nếu cần." | Chỉ có **một** con số "số lượng" |
| DOC-01 mục 6 | INV-01 *Phiếu nhập hàng từ nhà cung cấp* (Must); INV-04 kiểm kê (Should); INV-05 xuất hủy (Should); PRD-05 in tem (Should) | **Không có** chức năng đơn đặt hàng, danh mục nhà cung cấp, trả hàng nhà cung cấp |
| DOC-12 | BR-02 (lô + HSD bắt buộc khi nhập), BR-03 FEFO, BR-04 cảnh báo 60 ngày, BR-06 tồn khả dụng | Không có quy tắc nào về chênh lệch khi nhận |
| Glossary K-06 | *Stock Receipt* — phiếu nhập kho, chỉ khi xác nhận mới tăng tồn | Đúng cho mô hình A |
| DOC-04 SH-06 | Nhà cung cấp muốn "đối chiếu đơn nhập", "phiếu nhập rõ ràng để đối chiếu" | **Mâu thuẫn ngầm:** muốn đối chiếu nhưng hệ thống không lưu số đặt |
| DOC-05 PS-04 | "Nhập kho theo lô… Phiếu nhập có lô/HSD" | Chưa có nhu cầu kiểm đếm theo đơn |
| DOC-06 O-08 | "Khi nhà cung cấp giao hàng, cửa hàng kiểm và ghi nhận thế nào?" | Câu hỏi đúng hướng nhưng chưa hỏi đủ (đặt trước? chứng từ gì? thiếu/hỏng xử lý sao?) |
| DOC-08 As-is | Nhập hàng **không** thuộc 3 quy trình As-is của Master Plan | Chấp nhận được; kiểm chứng qua phỏng vấn |

## 3. Ba mô hình nhập hàng

![Ba mô hình nhập hàng](images/fig-25-receiving-models.svg)

*Hình 25 — A là hiện trạng tài liệu, B là đề xuất cho MVP, C là mô hình chuỗi/trung tâm phân phối (ngoài phạm vi).*

**Vì sao chọn B mà không chọn C:**

1. **Nguồn dữ liệu "hàng dự kiến nhận".** Ở chuỗi lớn, dữ liệu này đến từ PO và ASN của nhà cung cấp gửi qua hệ thống. Nhà cung cấp của một shop nhỏ (đại lý mỹ phẩm, xưởng may, nguồn sỉ) thường chỉ gửi **phiếu giao hàng giấy hoặc tin nhắn Zalo** *(giả định, cần kiểm chứng V-17)*. Vì vậy dữ liệu dự kiến chỉ có thể đến từ **đơn đặt do chính cửa hàng tạo** → mô hình B.
2. **Lô/HSD.** Ở mô hình C, lô/HSD được tải sẵn từ ASN; ở B, nhân viên kho **nhập lúc nhận** (giữ BR-02). Nếu sau này NCC cung cấp file, dùng PRD-04 (nhập Excel) — không cần ASN.
3. **Thiết bị.** Không cần PDA chuyên dụng: app nhân viên (A) + camera điện thoại quét mã vạch đủ cho 1 cửa hàng (cần kiểm chứng V-01).
4. **Phạm vi.** B thêm 2 chức năng nhỏ; C thêm ~8 phân hệ (Purchasing, Inbound, Package, ASN, 3-way match…) — phá C-05.

## 4. Luồng QT-03 đề xuất và mô hình số lượng

![QT-03 đề xuất](images/fig-26-qt03-po-receiving-proposal.svg)

*Hình 26 — Phác thảo luồng; BPMN chính thức vẽ ở Day 04 (DOC-09) sau khi D-031 được duyệt.*

Điểm then chốt — đúng với mô tả của PO: **không sửa số lượng đặt khi nhận lệch**, lưu riêng từng con số:

| Trường | Ý nghĩa | Ai nhập | Ảnh hưởng tồn |
|---|---|---|---|
| SL đặt (Ordered) | Số đã đặt với NCC | Quản lý, khi tạo đơn đặt | Không |
| SL thực nhận (Received) | Đếm thực tế | Nhân viên kho, lúc nhận | Không trực tiếp |
| SL hỏng / từ chối (Rejected) | Móp vỡ, sai mẫu, HSD quá ngắn… + lý do | Nhân viên kho | Không vào tồn bán |
| SL nhập kho (Accepted) | = Received − Rejected | Hệ thống tính | **Tăng tồn, tính giá vốn** |
| SL thiếu (Shortage) | = Ordered − Received (nếu > 0) | Hệ thống tính | Không; đơn ở trạng thái *Nhận một phần* hoặc đóng có lý do |
| SL thừa (Overage) | = Received − Ordered (nếu > 0) | Hệ thống tính | Nhận thừa cần Quản lý quyết (nhận hoặc trả) |

Trạng thái đơn đặt đề xuất: *Nháp → Đã đặt → Nhận một phần → Đã nhận đủ / Đã đóng (có lý do) · Đã hủy*.

## 5. Ngoại lệ đang thiếu trong QT-03

| # | Tình huống | Xử lý đề xuất | Quy tắc đề xuất |
|---|---|---|---|
| E-01 | Giao thiếu | Ghi Shortage; đơn *Nhận một phần*; nhận đợt sau trên cùng đơn hoặc đóng đơn có lý do | BR-23 |
| E-02 | Giao thừa | Quản lý chọn: nhận thừa (tăng SL nhận) hoặc trả lại ngay; ghi lý do | BR-24 |
| E-03 | Hàng hỏng, móp, vỡ | Ghi Rejected + lý do (+ ảnh nếu có); không vào tồn bán | BR-25 |
| E-04 | Sai mẫu / size / màu (khớp PPH-19, PPH-28) | Coi là Rejected của dòng đặt + ghi nhận hàng ngoài đơn nếu giữ lại | BR-25 |
| E-05 | Hàng không có trong đơn | Không tự thêm vào phiếu; Quản lý quyết nhận ngoài đơn hoặc trả | BR-24 |
| E-06 | Mỹ phẩm HSD còn quá ngắn khi nhận | Cảnh báo nếu HSD < ngưỡng nhận; Quản lý quyết nhận hay từ chối | BR-26 (ngưỡng cần chốt, liên quan BR-04) |
| E-07 | Bao bì không ghi lô/HSD | Không xác nhận được dòng đó (giữ BR-02); để chờ hoặc từ chối | BR-02 |
| E-08 | Giá trên phiếu giao khác giá đặt | Ghi giá thực tế vào phiếu nhận để tính giá vốn; đánh dấu lệch giá | BR-27 |
| E-09 | Nhập không có đơn đặt (mua gấp, hàng ký gửi…) | Cho phép nhưng ghi lý do, Quản lý duyệt | BR-28 |
| E-10 | Phát hiện sai sau khi đã xác nhận phiếu | **Không sửa phiếu đã xác nhận**; dùng điều chỉnh tồn (INV-04) hoặc trả NCC | BR-27 (giống tinh thần BR-14) |
| E-11 | SKU mới chưa có trong danh mục | Tạo sản phẩm/biến thể trước (PRD-02), rồi mới nhận | — |

## 6. Ảnh hưởng nếu duyệt D-031 (mô hình B)

### 6.1 Chức năng (DOC-01 mục 6 — sửa qua vision-and-scope + Decision Log, không sửa file legacy)

| Mã | Chức năng | MoSCoW đề xuất | Ghi chú |
|---|---|---|---|
| PUR-01 *(mới)* | Danh mục nhà cung cấp (tên, liên hệ, mặt hàng) | Must | Nhỏ; hiện SH-06 chỉ là dữ liệu tự do |
| PUR-02 *(mới)* | Đơn đặt hàng nhà cung cấp, theo dõi trạng thái | Must | Nguồn của "SL đặt" |
| INV-01 *(sửa)* | Phiếu nhận hàng: theo đơn đặt hoặc không có đơn; SL thực nhận, hỏng, lý do; lô/HSD | Must | Mở rộng phạm vi chức năng cũ |
| INV-08 *(mới)* | Trả hàng nhà cung cấp | Should | Cho E-02, E-03, E-10 |
| — | ASN, mã kiện/SSCC, pallet, PDA, đối chiếu 3 chiều với hóa đơn | Won't | Ghi vào "Ngoài phạm vi" |

→ Số chức năng Must: **35 → 37**. Ước lượng thêm ~2 ngày ở sprint "Hàng hóa & kho" (tuần 6, Master Plan) *(ước lượng, cần PO xác nhận)*.

### 6.2 Business Rules đề xuất (DOC-12 — trạng thái *Đề xuất*)

| Mã | Quy tắc |
|---|---|
| BR-23 | Số lượng đặt trên đơn đặt **không bị sửa** khi nhận hàng; mọi lần nhận tạo phiếu nhận riêng ghi SL thực nhận. Đơn còn thiếu ở trạng thái *Nhận một phần* cho tới khi nhận đủ hoặc Quản lý đóng đơn có lý do. |
| BR-24 | Nhận **thừa** hoặc nhận **hàng ngoài đơn** cần Quản lý xác nhận và ghi lý do. |
| BR-25 | Chỉ **SL nhập kho = SL thực nhận − SL hỏng/từ chối** được tăng tồn và tính giá vốn (K-05); dòng từ chối phải có lý do. |
| BR-26 | Mỹ phẩm có HSD còn dưới **ngưỡng nhận** (mặc định đề xuất = ngưỡng BR-04, 60 ngày; cài đặt được) → cảnh báo, Quản lý quyết nhận hay từ chối. |
| BR-27 | Phiếu nhận **đã xác nhận không sửa được**; sai sót xử lý bằng điều chỉnh tồn có lý do hoặc phiếu trả hàng NCC. Giá nhập trên phiếu nhận là giá thực tế; lệch với giá đặt được đánh dấu. |
| BR-28 | Nhập hàng **không có đơn đặt** được phép nhưng phải ghi lý do và cần Quản lý duyệt. |

### 6.3 Tài liệu cần cập nhật theo từng ngày

| Ngày | Tài liệu | Cần sửa | Khi nào |
|---|---|---|---|
| Day 01 | `00-initiation/vision-and-scope.md` | Mục 4 phạm vi ("đặt hàng NCC, nhận hàng theo đơn"), mục 6 đổi tên QT-03 → *Đặt hàng & nhận hàng*, mục 7 số Must 35 → 37 | ✅ Đã cập nhật |
| Day 01 | `00-initiation/master-plan.md` | Tuần 6 "Hàng hóa & kho" thêm đặt hàng/nhận hàng; dòng Day 04 đổi tên QT-03 | ✅ Đã cập nhật |
| Day 01 | `03-analysis/business-rules.md` (DOC-12) | Thêm BR-23 → BR-28 (mục 6.2), cột chức năng | ✅ Đã cập nhật |
| Day 01 | `PROJECT_CONTEXT.md` | Dòng phạm vi + vai trò SH-02/SH-04 | ✅ Đã cập nhật |
| Day 02 | `02-discovery/glossary.md` | Thêm: Purchase Order, Goods Receipt / Phiếu nhận hàng, Ordered/Received/Accepted Qty, Shortage/Overage, Discrepancy, Supplier Return; sửa K-06 | ✅ Đã cập nhật |
| Day 02 | `02-discovery/personas.md` | PS-02: tạo đơn đặt, duyệt chênh lệch; PS-04: kiểm đếm theo đơn, ghi hỏng/thiếu; PPH-30, PPH-31 (mục 6.4) | ✅ Đã cập nhật |
| Day 02 | `02-discovery/stakeholders.md` | SH-06: đối chiếu dựa trên đơn đặt + phiếu nhận | ✅ Đã cập nhật |
| Day 02 | `01-research/gap-analysis.md` | GAP-14 "Nhận hàng không đối chiếu đơn đặt" → PUR-01, PUR-02, INV-01, BR-23 → BR-28 | ✅ Đã cập nhật |
| Day 02 | `01-research/competitors.md` v1.1, `feature-matrix.xlsx` | Nhóm Mua hàng FM-41 → FM-45, nguồn EV-14 → EV-22 (KiotViet, Sapo, Haravan API, MISA eShop), F-08: đặt hàng + nhận theo đơn + trả hàng NCC là chuẩn thị trường | ✅ Đã cập nhật |
| Day 03 | `interview-notes/pain-point-analysis.md` (DOC-07) | ✅ OBS-01 (mục 1b); PPH-30, PPH-31 vào register + traceability | ✅ Đã cập nhật |
| Day 03 | `validation-questions.md` | ✅ Đã thêm V-16 → V-20 | Đã làm |
| Day 04 | DOC-09 To-be QT-03 | Vẽ theo hình 26 + bảng ngoại lệ mục 5 | Day 04 |

### 6.4 Pain point giả thuyết đề xuất

| Mã | Pain point | GAP | Chức năng |
|---|---|---|---|
| PPH-30 | Hàng giao thiếu/hỏng không có chứng từ, khó đòi NCC bù | GAP-14 | INV-01, BR-23, BR-25 |
| PPH-31 | Không biết hàng đã đặt còn bao nhiêu chưa về | GAP-14 | PUR-02 |

## 7. Đã làm ngay (không đổi BR / phạm vi)

| Việc | File |
|---|---|
| Ghi nguồn quan sát nghiệp vụ của PO (OBS-01), đánh dấu rõ là bối cảnh chuỗi bán lẻ, không phải cửa hàng Bloomie | `interview-notes/pain-point-analysis.md` mục 1b |
| Thêm câu hỏi V-16 → V-20 về đặt hàng / nhận hàng cho buổi phỏng vấn 18–19/12 | `validation-questions.md` |
| Ghi D-031 (Đề xuất) | `DECISION_LOG.md` |
| Sửa cột công cụ BPMN / use case trong lịch ngày: draw.io → Visual Paradigm (theo D-025, D-030 đã chốt) | `00-initiation/master-plan.md` |
| Ghi rủi ro và việc chờ duyệt cho Day 04 | `PROGRESS.md`, `HANDOFF.md` |

## 8. PO cần quyết định

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| D-031 | Chọn mô hình nhập hàng cho MVP: A (giữ nguyên), B (đặt hàng + nhận theo đơn, gọn) hay C (PO + ASN + kiện)? | ✅ **B** (PO duyệt 16/12/2026); C ghi Won't |
| D-031a | PUR-01, PUR-02 là Must (35 → 37 Must)? | ✅ Must (theo đề xuất) |
| D-031b | Ngưỡng HSD tối thiểu khi nhận (BR-26) dùng chung 60 ngày của BR-04 hay tách riêng? | ✅ Tách, mặc định 60 ngày (theo đề xuất) |
| D-031c | Nhận thừa: cho nhận hay luôn trả lại? | ✅ Quản lý quyết từng lần (theo đề xuất) |
| — | Nội dung OBS-01 trong DOC-07 có đúng với trải nghiệm thực tế của bạn không? | PO xác nhận / sửa |

## 9. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.1 | 16/12/2026 | PO duyệt D-031 mô hình B; đã cập nhật các file ở mục 6.3 | PO |
| v1.0 | 16/12/2026 | Bản đầu: đối chiếu QT-03 với nghiệp vụ nhận hàng theo PO, 2 hình, ngoại lệ, ảnh hưởng theo ngày | PO |
