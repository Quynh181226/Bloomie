# DOC-12 — Business Rules (Quy tắc nghiệp vụ)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-12 |
| Phiên bản | **v1.8** |
| Ngày cập nhật | 23/12/2026 |
| Trạng thái | **Đã chốt v1.2** — PO duyệt D-006 → D-011 ngày 14/12/2026, D-031 (BR-23 → BR-28) ngày 16/12/2026, D-032 → D-034 (BR-29, BR-30, làm rõ BR-08) ngày 17/12/2026, D-038 → D-042 (BR-31 → BR-33, làm rõ BR-07, BR-13) ngày 18/12/2026, D-044 (BR-09 chấm công tại máy quầy) ngày 16/12/2026 (ngày thật), D-061 → D-063 (BR-37 → BR-40, viết lại BR-05, sửa BR-15) ngày 23/12/2026; giả định mục 6 vẫn chờ kiểm chứng qua phỏng vấn |
| Người soạn | BA (Claude soạn theo DOC-01) · PO duyệt 14/12/2026 (v1.1), 16/12/2026 (v1.2), 17/12/2026 (v1.3), 18/12/2026 (v1.4), 16/12/2026 (v1.5) |
| Tài liệu nguồn | DOC-01 mục 7 (BR-01 → BR-15) và mục 10 (6 câu hỏi mở); BR-23 → BR-28 từ rà soát QT-03 ([review-qt03-receiving.md](../02-discovery/review-qt03-receiving.md)); BR-29 → BR-33 từ câu hỏi PO-5, PO-6, PO-9, PO-10, PO-12 của DOC-09 ([process-specifications.md](../02-discovery/bpmn/to-be/process-specifications.md)) |
| Liên quan | DECISION_LOG (D-006 → D-011, D-031 → D-034, D-038 → D-042, D-044), Glossary DOC-10 v1.1, DOC-09 BPMN To-be |

---

## 1. Kiến thức nền: phân biệt các loại phát biểu

| Loại | Định nghĩa | Câu hỏi để nhận ra | Ví dụ trong Bloomie |
|---|---|---|---|
| **Business Rule** (Quy tắc nghiệp vụ) | Quy định của *doanh nghiệp* về cách vận hành, tồn tại kể cả khi không có phần mềm | "Nếu làm bằng sổ tay thì cửa hàng có vẫn áp dụng không?" → Có | Giảm giá trên 10% đơn cần quản lý duyệt |
| **Business Requirement** (Yêu cầu nghiệp vụ) | Điều doanh nghiệp *cần đạt được* (mục tiêu, năng lực) | "Doanh nghiệp muốn đạt kết quả gì?" | Giảm thời gian tính lương xuống dưới 1 giờ/tháng |
| **Functional Requirement** (Yêu cầu chức năng) | Điều *hệ thống* phải làm để thực thi requirement/rule | "Phần mềm phải làm gì?" | Hệ thống yêu cầu nhập PIN quản lý khi giảm giá vượt ngưỡng |
| **Constraint** (Ràng buộc) | Giới hạn bên ngoài không thể thương lượng: luật, ngân sách, công nghệ, thời gian | "Ai/cái gì bắt buộc mình phải như vậy?" | Không được phạt tiền người lao động (BLLĐ 2019) |
| **Assumption** (Giả định) | Điều *tin là đúng* nhưng chưa kiểm chứng; phải xác nhận sau | "Mình đã kiểm chứng chưa?" → Chưa | Giá bán giống nhau ở mọi kênh |
| **Decision** (Quyết định) | Lựa chọn giữa các phương án, có lý do, có người chịu trách nhiệm, có ngày | "Đã có ai chọn và chịu trách nhiệm chưa?" | Hoa hồng tại quầy trả 100% cho người tư vấn → ghi DECISION_LOG |

> Quy tắc ngón tay cái: **Rule** nói "phải/không được", **Requirement** nói "cần", **Constraint** đến từ bên ngoài, **Assumption** chưa được chứng minh, **Decision** là kết quả của việc chọn và được ghi vào Decision Log.

Các con số trong tài liệu (%, phút, ngày, ngưỡng tiền) là **giá trị mặc định giả định**, đều chỉnh được trong Cài đặt, trừ khi ghi "cố định theo luật".

---

## 2. Thay đổi so với v1.0

| BR | Thay đổi | Lý do |
|---|---|---|
| BR-10 | Làm rõ cách tính giờ công khi đi muộn/về sớm; bỏ khái niệm "phạt muộn" | D-009 |
| BR-11 | Làm rõ người hưởng hoa hồng tại quầy; cơ sở tính; xử lý trả hàng không trừ vào lương công | D-006 |
| BR-12 | Bỏ "− phạt"; thay bằng "khấu trừ hợp lệ" có căn cứ | Ràng buộc C-01, C-02 |
| BR-15 | Bổ sung trách nhiệm và quy trình xử lý lệch két | D-010 |
| BR-16 → BR-22 | Quy tắc mới từ 6 câu hỏi mở | D-006 → D-013 |
| PAY-01 | Đổi "mức phạt muộn" thành "ngưỡng đi muộn + thưởng chuyên cần" | D-009 |
| INV-07 (mới, Should) | Quản lý hàng tester | D-011 |
| BR-23 → BR-28 (v1.2) | Quy tắc đặt hàng + nhận hàng theo đơn: không ghi đè SL đặt, nhận thừa/ngoài đơn, SL nhập kho, ngưỡng HSD khi nhận, khóa phiếu nhận, nhập không có đơn | D-031 |
| PUR-01, PUR-02 (mới, Must); INV-08 (mới, Should); INV-01 (sửa) | Danh mục NCC, đơn đặt hàng NCC, trả hàng NCC; INV-01 thành phiếu nhận hàng | D-031 |
| BR-08 (v1.3) | Làm rõ hiệu lực phê duyệt khi giỏ hoặc mức giảm thay đổi | D-034 |
| BR-29, BR-30 (v1.3) | Lô đã hết hạn khi nhận bị từ chối; công bố lịch thiếu người phải ghi lý do | D-032, D-033 |
| BR-31 → BR-33, BR-07, BR-13 (v1.4) | Không có ca thì không chấm công; không chỉnh công sau chốt; checklist dùng chung; mở ca thu ngân phải đã vào ca làm; tạm ứng cộng dồn | D-038 → D-042 |
| BR-33 (v1.7) | Bỏ checklist dùng chung: Quản lý giao việc cho từng người | D-055 |
| BR-15, BR-20 (v1.7) | Đóng ca lệch không cần Quản lý xác nhận; Quản lý kiểm tra nhiều nguồn rồi chốt | D-056 |
| BR-05, BR-37, BR-38 (v1.8) | Đổi trả có hoàn tiền; cách tính tiền hoàn khi hóa đơn có giảm giá; ai duyệt, khi nào tiền và hàng đổi chỗ | D-063 |
| BR-39 (v1.8) | Mỗi đơn trả bằng một cách; bỏ trả kết hợp | D-061 |
| BR-40, BR-15 (v1.8) | Đóng ca phải để tiền lại két cho ca sau; tiền dự kiến trừ khoản hoàn tiền mặt | D-062 |

---

## 3. Giải quyết 6 câu hỏi mở

### Q1 — Hoa hồng tại quầy: người tư vấn hưởng hay chia cho cả ca?

| Phương án | Ưu | Nhược |
|---|---|---|
| A. 100% cho người tư vấn được chọn trên đơn | Khuyến khích cá nhân, dễ truy vết, dễ tính và kiểm thử | Có thể tranh giành khách |
| B. Chia đều cho mọi người trong ca | Tinh thần đồng đội | Khó xác định "ai có mặt" khi đổi ca/về sớm; người làm ít vẫn hưởng; tranh cãi cuối tháng — đúng nỗi đau đang cần giải quyết |
| C. Cho phép 2 người cùng tư vấn chia 50/50 | Công bằng khi phối hợp | Thêm độ phức tạp cho POS và báo cáo |

**Đã chốt: A** cho bản đầu; C để giai đoạn sau (Could). → **BR-11**, D-006.

### Q2 — Hoa hồng đơn online: người chốt đơn hay người đóng gói?

**Đã chốt:** người **chốt đơn** (nhân viên bán hàng được gán trên đơn, mặc định người tạo đơn) hưởng hoa hồng, **chỉ khi đơn ở trạng thái Hoàn thành**. Người đóng gói không hưởng hoa hồng doanh số: đóng gói là nhiệm vụ của kho, được ghi nhận qua công việc (TSK). → **BR-16**, D-007.

### Q3 — Ca đêm, ngày lễ tính theo hệ số nào?

**Đã chốt:** hệ thống hỗ trợ hệ số theo loại ngày/khung giờ, **mức mặc định lấy theo mức tối thiểu của Bộ luật Lao động 2019** (Điều 98), cấu hình được nhưng không cho đặt thấp hơn mức luật. Từ D-051 ca Chiều kết thúc 22:45 nên mỗi tối có 45 phút (22:00–22:45) tính phụ trội đêm. → **BR-17**, D-008.

### Q4 — Đi muộn: xử lý theo số lần hay số phút?

**Đã chốt: ghi nhận cả hai, nhưng không phạt tiền.**
- *Số phút* → quyết định **giờ công thực tế** (phần thời gian không làm thì không được trả lương — đây là trả theo thời gian làm việc thực tế, không phải phạt).
- *Số lần* → dùng cho **cảnh báo quản lý** và **điều kiện thưởng chuyên cần**.
- Kỷ luật (khiển trách…) thực hiện ngoài hệ thống theo nội quy lao động.

→ **BR-10, BR-18, BR-19**, D-009.

### Q5 — Lệch tiền két: ai chịu trách nhiệm, xử lý thế nào?

**Đã chốt:** thu ngân mở ca chịu trách nhiệm **giải trình**; hệ thống **không tự động trừ lương**. Thiếu tiền được xử lý theo quy trình bồi thường thiệt hại có biên bản (Điều 129, 130 BLLĐ 2019); khoản bồi thường (nếu có) do Chủ nhập thủ công trên bảng lương, có số biên bản, và bị giới hạn theo Điều 102. Thừa tiền ghi vào thu khác của cửa hàng. → **BR-15, BR-20, BR-22**, D-010.

### Q6 — Tester mỹ phẩm có quản lý riêng không?

**Đã chốt: Có.** Tester là hàng **không bán**, nằm ở vị trí tồn "Tester" riêng, không hiện trên POS, không tính vào tồn khả dụng; chuyển từ hàng bán sang tester bằng phiếu có lý do, ghi nhận chi phí theo giá vốn. → **BR-21**, D-011, chức năng mới INV-07 (Should).

---

## 4. Danh sách Business Rules

Cột **Trạng thái**: ✅ giữ nguyên từ v1.0 · ✏️ sửa · 🆕 mới.

### 4.1 Hàng hóa và kho

| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-01 | Quần áo, phụ kiện quản lý theo **biến thể** (sản phẩm × size × màu); mỗi biến thể có SKU, mã vạch và tồn riêng. | PRD-02, INV-02 | ✅ |
| BR-02 | Mỹ phẩm **bắt buộc** có số lô + hạn sử dụng khi nhập; không có size/màu nhưng có thể có dung tích (30ml, 50ml) làm biến thể. | PRD-03, INV-01 | ✅ |
| BR-03 | Khi bán mỹ phẩm, hệ thống xuất lô có hạn dùng gần nhất trước (**FEFO**); không cho bán lô đã hết hạn. | POS-01 | ✅ |
| BR-04 | Lô còn dưới **60 ngày** hạn dùng hiện cảnh báo; ngưỡng chỉnh được trong cài đặt. | INV-03 | ✅ |
| BR-06 | **Tồn khả dụng = Tồn thực − Tồn đang giữ** cho đơn online; màn bán hàng chỉ cho bán tối đa tồn khả dụng. Tồn tester không thuộc tồn thực của hàng bán. | ORD-01, POS-01 | ✏️ (làm rõ tester) |
| BR-21 | **Tester:** hàng tester ở vị trí tồn "Tester" riêng; không hiện trên POS, không tính vào tồn khả dụng, không bán. Chuyển hàng bán → tester bằng *phiếu xuất dùng tester* (người tạo, lý do, số lượng, lô) do Quản lý tạo; ghi chi phí = giá vốn bình quân tại thời điểm chuyển. Tester được ghi **ngày mở**; hết hàng/hết hạn → *phiếu xuất hủy tester*. Hàng tặng từ nhà cung cấp nhập thẳng vào tester với giá vốn 0. | INV-07 (mới), INV-05 | 🆕 |
| BR-23 | **Không ghi đè số lượng đặt:** số lượng trên đơn đặt hàng NCC không bị sửa khi nhận; mỗi lần nhận tạo một phiếu nhận ghi **SL thực nhận**. Đơn còn thiếu ở trạng thái *Nhận một phần* cho tới khi nhận đủ hoặc Quản lý đóng đơn có lý do. | PUR-02, INV-01 | 🆕 |
| BR-24 | Nhận **thừa** so với đơn hoặc nhận **hàng ngoài đơn** cần Quản lý xác nhận (nhận hay trả lại, quyết từng lần) và ghi lý do. | INV-01 | 🆕 |
| BR-25 | **SL nhập kho = SL thực nhận − SL hỏng/từ chối.** Chỉ SL nhập kho được tăng tồn và tính giá vốn bình quân (K-05); mỗi dòng từ chối (hỏng, sai mẫu/size/màu, sai hàng) bắt buộc có lý do. | INV-01, INV-02 | 🆕 |
| BR-26 | Mỹ phẩm **còn hạn** nhưng hạn dùng còn dưới **ngưỡng nhận hàng** (mặc định 60 ngày, cài đặt riêng với ngưỡng cảnh báo BR-04) → hệ thống cảnh báo, Quản lý quyết nhận hay từ chối. | INV-01 | 🆕 (v1.3 làm rõ: lô đã hết hạn theo BR-29) |
| BR-27 | Phiếu nhận **đã xác nhận không sửa được**; sai sót phát hiện sau đó xử lý bằng điều chỉnh tồn có lý do (INV-04) hoặc phiếu trả hàng NCC (INV-08). Giá nhập trên phiếu nhận là giá thực tế; khác giá đặt thì hệ thống đánh dấu lệch giá. | INV-01, INV-04, INV-08 | 🆕 |
| BR-28 | Nhập hàng **không có đơn đặt** được phép (mua gấp, hàng ký gửi…) nhưng phải ghi lý do và cần Quản lý duyệt trước khi xác nhận. | INV-01 | 🆕 |
| BR-29 | Lô mỹ phẩm **đã hết hạn** (HSD trước hoặc bằng ngày nhận) **bắt buộc bị từ chối** khi nhận hàng: hệ thống không cho chọn "nhận", dòng đó tính vào SL từ chối với lý do "hết hạn" và không vào tồn. | INV-01 | 🆕 (D-032) |

> BR-29 thêm 17/12/2026 theo **D-032** (DOC-09 PO-5).
>
> BR-23 → BR-28 thêm 16/12/2026 theo **D-031** (mô hình nhận hàng theo đơn đặt, xem [review-qt03-receiving.md](../02-discovery/review-qt03-receiving.md)). Ngưỡng 60 ngày ở BR-26 là **giả định**, kiểm chứng qua V-17, V-18.

### 4.2 Bán hàng và đơn online

Cách tính tiền hoàn, chín ví dụ và trạng thái phiếu: [returns-and-refunds.md](returns-and-refunds.md).

| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-05 | **Đổi trả.** *Đổi ý, không vừa:* mua tại quầy thì hoàn tiền **trong ngày mua**, sau đó chỉ đổi món, tới hết **7 ngày**; mua online thì hoàn tiền hoặc đổi món trong **7 ngày từ khi nhận**. *Hàng lỗi, giao nhầm:* hoàn tiền hoặc đổi món trong 7 ngày. Hàng phải còn tem mác, chưa dùng. Không nhận mỹ phẩm đã mở nắp, bông tai đã đeo, đồ lót, hàng xả kho, **trừ khi hàng lỗi**. Mỗi món đổi ý được đổi một lần; lần sau cần Quản lý đồng ý. | POS-05 | ✏️ (D-063) |
| BR-07 | Thu ngân phải có **ca thu ngân đang mở** mới bán được; mỗi máy bán hàng chỉ mở 1 ca tại một thời điểm. Đổi người đứng két giữa chừng phải đóng ca cũ và mở ca mới. **Chỉ mở được ca thu ngân khi người mở đã chấm vào ca làm hôm đó** (D-040). | CSH-01, ATT-01 | ✏️ (bàn giao két; D-040) |
| BR-08 | Giảm giá trên **10%** giá trị đơn (hoặc ngưỡng cài đặt) cần Quản lý nhập PIN duyệt. Phê duyệt gắn với giỏ và mức giảm lúc duyệt: giỏ hoặc mức giảm đổi sau đó → hệ thống tính lại, vẫn vượt ngưỡng thì phải duyệt lại. | POS-02 | ✏️ (v1.3, D-034) |
| BR-37 | **Tiền hoàn = tiền khách đã trả cả hóa đơn − tiền của phần khách giữ lại**, không lấy giá niêm yết của món trả. Phần giữ lại vẫn đủ mức của mã thì còn được giảm; tụt dưới mức thì tính giá thường. Hàng lỗi hoặc giao nhầm thì hoàn đúng số đã trả cho món đó, các món còn lại giữ nguyên mức giảm. Giữ lại quà thì trừ giá quà. Trả nhiều lần thì cộng dồn, không hoàn quá số đã trả; kết quả từ 0đ trở xuống thì chỉ đổi món. **Hoàn về đúng cách khách đã trả.** Phí giao lần đầu không hoàn, trừ khi hủy đơn trước khi giao. | POS-05 | 🆕 (D-063) |
| BR-38 | **Duyệt và hoàn tiền.** Quản lý duyệt hoàn tới **500.000đ** (cài đặt được), trên mức đó Chủ duyệt; người duyệt khác người lập phiếu. Đổi ngang giá thì thu ngân tự làm. Đổi món đắt hơn thì thu thêm, rẻ hơn thì hoàn phần chênh, rẻ hơn một nửa thì xử lý như trả hàng. **Hàng kiểm xong mới cộng kho và hoàn tiền.** Tiền mặt hoàn trừ vào ca đang mở, không sửa ca đã đóng. | POS-05, CSH-01 | 🆕 (D-063) |
| BR-39 | Mỗi đơn trả bằng **một cách**: tiền mặt, chuyển khoản, thẻ hoặc ví điện tử. Không chia một đơn ra nhiều cách trả. | POS-03 | 🆕 (D-061) |

### 4.3 Xếp ca

| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-30 | Lịch tuần có **khung giờ** thiếu người so với **định mức** vẫn được Quản lý công bố, nhưng **bắt buộc ghi lý do**; cảnh báo thiếu người vẫn hiển thị trên lịch đã công bố. | SHF-01, SHF-02 | ✏️ (D-033, D-053) |
| BR-34 | **Nhân viên bán thời gian** được xếp **4–8 tiếng** mỗi ngày, trong khoảng 06:45–22:45. Đăng ký giờ rảnh cho tuần sau từ thứ Hai đến hết thứ Bảy, mỗi ngày một khung từ 4 tiếng trở lên, chọn ca có sẵn hoặc nhập giờ riêng; quá hạn không sửa được. Xếp ngoài giờ rảnh: hệ thống cảnh báo, Quản lý vẫn xếp được. | SHF-02, SHF-03 | 🆕 (D-053) |
| BR-35 | **Định mức** đặt ở ca chính (Sáng, Chiều) và so theo **từng khung giờ**: lúc nào số người đang có ca ít hơn định mức thì lúc đó thiếu. Ca ngắn không có định mức riêng. Ví dụ: ca Chiều cần 4 người, một người chỉ làm 14:45–18:45 → thiếu 1 từ 18:45 đến 22:45. | SHF-01, SHF-02 | 🆕 (D-053) |

### 4.4 Chấm công

![BR-10 cách tính giờ công](images/fig-15-worked-hours.svg)


| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-09 | Chấm công **chỉ tại máy chấm công đã đăng ký** của chi nhánh (máy tính quầy), bằng **mã PIN cá nhân**; mỗi lượt tự chụp **ảnh webcam** (webcam lỗi: vẫn ghi lượt, gắn cờ "thiếu ảnh", báo Quản lý). Không chấm trên điện thoại. Cho phép vào ca sớm tối đa **30 phút**. *(v1.5, D-044 — thay quy tắc Wi-Fi / GPS 100 m)* | ATT-01 | ✅ |
| BR-10 | **Đi muộn** khi vào ca trễ quá **5 phút** ân hạn (cài đặt được). **Giờ công** = từ *max(giờ bắt đầu ca, giờ vào thực tế)* đến *min(giờ kết thúc ca, giờ ra thực tế)*, tính theo phút. Vào trong ân hạn được tính từ giờ bắt đầu ca. Giờ ca là **giờ được xếp** của từng người, kể cả ca 4 hoặc 6 tiếng (D-053). Không tính phần vào sớm hoặc ra muộn, trừ giờ làm thêm đã được duyệt (BR-17). **Về sớm** tính tương tự. | ATT-02 | ✏️ |
| BR-31 | Nhân viên chỉ chấm vào được khi có **ca được phân** trong lịch đã công bố của ngày đó. Không có ca → từ chối chấm; làm đột xuất thì Quản lý thêm ca vào lịch trước, nhân viên chấm sau. | ATT-01, SHF-02 | 🆕 (D-038) |
| BR-32 | Kỳ công **đã chốt** không nhận yêu cầu chỉnh công. Bảng lương chưa khóa → Quản lý mở lại chốt công (ghi nhật ký) rồi xử lý; bảng lương đã khóa → điều chỉnh ở kỳ sau theo BR-14. | ATT-03, ATT-05, PAY-03 | 🆕 (D-039) |
| BR-33 | Việc trong ca do **Quản lý giao cho từng người**, mỗi người một danh sách riêng, không có danh sách chung cả ca. Giao cho cả tuần sau khi công bố lịch, hoặc trước ngày, trước ca, ngay trong ca. Quản lý thêm, đổi người, đổi hạn, bỏ việc lúc nào cũng được; người cũ và người mới đều được báo. Chỉ **người được giao** tích được việc của mình; làm thay thì Quản lý đổi người. Việc mẫu chỉ để giao nhanh, hệ thống không tự giao. Người làm không còn ca đó thì việc thành "chưa có người làm". Hết ca chưa làm thì ghi "Chưa hoàn thành", **không trừ lương**. | TSK-01, TSK-02 | ✏️ (D-055, thay D-041) |
| BR-36 | Người đang có **ca thu ngân mở** thì chưa chấm ra ca làm được: phải đóng két trước. Có việc gấp thì Quản lý nhập PIN nhận bàn giao và đóng ca thay, có ghi nhật ký. | ATT-01, CSH-01 | 🆕 (D-054) |
| BR-18 | Hệ thống ghi nhận cho mỗi ca: **số phút muộn**, **số phút về sớm**, và **số lần** đi muộn/về sớm trong tháng. Khi một nhân viên đạt **3 lần** đi muộn trong tháng (cài đặt được), hệ thống gửi cảnh báo cho Quản lý. Hệ thống **không** tạo khoản phạt tiền nào. | ATT-02, SYS-04 | 🆕 |

### 4.5 Ca thu ngân

![BR-20 xử lý lệch két](images/fig-16-cash-discrepancy.svg)

![BR-40 đóng ca bốn bước](images/fig-68-close-shift-steps.svg)

*Hình 68 — Đóng ca bốn bước. Số tiền là dữ liệu giả lập.*


| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-15 | Mọi chênh lệch tiền khi đóng ca phải ghi lý do. Ghi xong thì **đóng ca được ngay, không cần Quản lý xác nhận**, dù lệch bao nhiêu. Lệch quá **200.000đ** (cài đặt được) thì báo Quản lý ngay. **Dự kiến = đầu ca + bán tiền mặt + thu khác − hoàn tiền mặt − chi khác**; số đếm = tiền để lại két + tiền nộp. Mọi chênh lệch gắn với 1 ca và 1 thu ngân mở ca. | CSH-01 | ✏️ (D-056, D-062) |
| BR-40 | **Để tiền lại két.** Trước khi đếm tiền nộp, thu ngân để lại két khoảng 1.000.000đ cho ca sau, tờ nhỏ trước. Mức cho phép **950.000đ – 1.050.000đ** (cài đặt được). Ngoài mức thì không đi tiếp được; chỉ Quản lý quyết định, có nhập PIN và lý do. Tiền Quản lý bỏ thêm vào két không tính là doanh thu. | CSH-01 | 🆕 (D-062) |
| BR-20 | **Xử lý lệch két:** (1) Mọi khoản lệch, **thiếu hay thừa, không phân biệt số tiền** (D-012), đều tạo hồ sơ "Chờ kiểm tra". (2) Quản lý đối chiếu từ nhiều nguồn: tiền đầu ca, hóa đơn tiền mặt, chuyển khoản với sao kê, trả hàng và hủy hóa đơn, thu chi khác, đếm lại két, camera, lý do của thu ngân. Chưa đủ thông tin thì lưu "Đang kiểm tra". (3) Đủ căn cứ thì **chốt** một kết luận. *Thiếu:* Lỗi thao tác, cửa hàng chịu / Đã tìm thấy tiền / Cần bồi thường, lập biên bản. *Thừa:* Không rõ, ghi vào thu khác của cửa hàng / Quên ghi hóa đơn, đã bổ sung / Khách đưa dư, đã trả lại. (4) Người chốt phải khác người đứng ca; mở lại phải ghi lý do, giữ cả hai lần chốt. (5) Bồi thường chỉ đi theo biên bản, ngoài phần mềm (BR-22); hệ thống **không tự động trừ lương** vì lệch két. (6) Nhân viên có từ **3 lần** lệch trong tháng → cảnh báo Chủ. | CSH-01, PAY-03 | ✏️ (D-010, D-012, D-056) |

### 4.6 Hoa hồng và lương

![Thành phần lương và hoa hồng](images/fig-17-payroll-composition.svg)


| Mã | Quy tắc | Áp dụng | TT |
|---|---|---|---|
| BR-11 | **Hoa hồng tại quầy** trả **100%** cho *nhân viên tư vấn* được chọn trên đơn (mặc định là thu ngân đang đăng nhập); mỗi đơn 1 người tư vấn. Hoa hồng = **doanh thu thuần** của đơn (sau giảm giá, không gồm phí ship) × **% theo nhóm hàng** (mặc định thời trang 2%, mỹ phẩm 3%). Ghi nhận vào kỳ lương của ngày hoàn tất đơn. Đơn bị trả hàng → **giảm hoa hồng** trong kỳ phát sinh trả hàng; phần giảm chỉ trừ vào tổng hoa hồng của kỳ đó, không trừ sang lương theo công — hoa hồng kỳ thấp nhất là 0. | POS-04, PAY-03 | ✏️ |
| BR-16 | **Hoa hồng đơn online** trả 100% cho *nhân viên chốt đơn* (được gán trên đơn, mặc định người tạo đơn), cùng công thức BR-11. Chỉ ghi nhận khi đơn chuyển **Hoàn thành**; đơn Hoàn hàng hoặc Hủy không phát sinh hoa hồng. Người đóng gói không hưởng hoa hồng doanh số. % hoa hồng có thể cấu hình riêng theo kênh. | ORD-02, PAY-03 | 🆕 |
| BR-17 | **Hệ số lương đặc biệt** (mặc định = mức tối thiểu theo BLLĐ 2019, không cho đặt thấp hơn): giờ làm **thêm** đã duyệt ngày thường ≥ **150%**, ngày nghỉ hằng tuần ≥ **200%**, ngày lễ/Tết ≥ **300%**; giờ làm trong khung **22:00–06:00** cộng thêm ≥ **30%**. Danh mục ngày lễ do Chủ/Quản lý khai báo hằng năm. Giờ làm ngoài ca chỉ được tính khi Quản lý duyệt. *Cần đối chiếu văn bản pháp luật hiện hành trước khi viết user story PAY (Tuần 2).* | PAY-01, PAY-03, ATT-02 | 🆕 |
| BR-19 | **Thưởng chuyên cần** (tùy chọn, cấu hình trong chính sách lương; **mặc định tắt — 0đ**, Chủ bật và đặt mức nếu áp dụng, D-013): cộng thêm một khoản cố định khi trong tháng nhân viên **không** có lần đi muộn/về sớm vượt ân hạn và **không** nghỉ không phép. Không đủ điều kiện → không nhận khoản thưởng này; không phát sinh khoản trừ. | PAY-01, PAY-03 | 🆕 (D-009, D-013) |
| BR-12 | **Lương thực nhận** = lương theo công + phụ cấp + hoa hồng + thưởng (gồm thưởng chuyên cần, thưởng khác) − **khấu trừ hợp lệ** (tạm ứng, bồi thường theo BR-22). | PAY-03 | ✏️ |
| BR-13 | Tạm ứng tối đa **50%** lương theo công đã làm trong tháng tính đến ngày ứng, **tính cộng dồn**: tổng các lần ứng trong tháng ≤ 50% (D-042). Ví dụ: công tới 15/12 = 1.200.000đ → trần 600.000đ; đã ứng 400.000đ → lần sau tối đa 200.000đ. | PAY-02 | ✏️ (D-042) |
| BR-22 | **Khấu trừ hợp lệ:** bảng lương chỉ có 2 loại khấu trừ: (a) tạm ứng đã nhận; (b) bồi thường thiệt hại do Chủ nhập thủ công, **bắt buộc** kèm số biên bản, lý do, và hệ thống chặn nếu tổng khấu trừ bồi thường vượt **30%** tiền lương thực trả tháng đó (Điều 102 BLLĐ 2019). Không có loại "phạt". | PAY-03 | 🆕 |
| BR-14 | Bảng lương đã khóa không sửa được; mọi điều chỉnh sau đó đưa vào kỳ sau. | PAY-03 | ✅ |

---

## 5. Ràng buộc (Constraints)

| Mã | Ràng buộc | Nguồn | Ảnh hưởng |
|---|---|---|---|
| C-01 | Cấm phạt tiền, cắt lương thay cho xử lý kỷ luật lao động | BLLĐ 2019, Điều 127 | BR-10, BR-12, BR-18, BR-19 |
| C-02 | Khấu trừ lương chỉ để bồi thường thiệt hại theo quy định; mức khấu trừ hằng tháng ≤ 30% tiền lương thực trả (sau BHXH, thuế TNCN) | BLLĐ 2019, Điều 102, 129 | BR-20, BR-22 |
| C-03 | Xử lý bồi thường phải có trình tự, thủ tục (biên bản, người lao động được trình bày) | BLLĐ 2019, Điều 130 và nội quy lao động | BR-20 |
| C-04 | Mức tối thiểu trả lương làm thêm giờ, làm đêm | BLLĐ 2019, Điều 98 | BR-17 |
| C-05 | Dự án 1 người, 16 tuần; bản đầu chỉ làm chức năng Must | Master Plan | Phạm vi |

> ⚠️ Các điều luật trên được dẫn để định hướng thiết kế. **Trước khi chốt chính sách lương (Tuần 2), PO cần đối chiếu văn bản gốc và nghị định hướng dẫn hiện hành.** Đây không phải tư vấn pháp lý.

## 6. Giả định (Assumptions) — cần xác nhận qua phỏng vấn

| Mã | Giả định | Xác nhận bằng |
|---|---|---|
| A-01 | Giá bán giống nhau ở mọi kênh; phí ship do khách trả, không tính vào doanh thu | Phỏng vấn chủ shop (DOC-06, câu O-07) |
| A-02 | NV toàn thời gian hưởng lương tháng theo ngày công; bán thời gian hưởng lương theo giờ | DOC-06 câu O-12 |
| A-03 | Không tính BHXH, thuế TNCN ở bản đầu (giới hạn có ghi rõ) | DOC-06 câu O-13 |
| A-04 | Mỗi cửa hàng có 1 máy bán hàng và 1 kho | DOC-06 câu O-02 |
| A-05 | Mỗi đơn tại quầy có đúng 1 người tư vấn | DOC-06 câu O-10, S-04 |
| A-06 | ~~Cửa hàng không làm ca qua 22:00~~ Bỏ theo D-050, D-051: ca Chiều kết thúc 22:45. Ca vẫn bắt đầu và kết thúc trong cùng ngày | PO chốt 22/12/2026 |
| A-07 | Shop có dùng tester và hiện chưa theo dõi chi phí tester | DOC-06 câu O-06 |
| A-08 | Shop đặt hàng trước với nhà cung cấp (Zalo, điện thoại) và hàng có thể về thiếu, thừa, hỏng hoặc về nhiều đợt (D-031) | V-16 → V-19 |
| A-09 | Nhà cung cấp của shop nhỏ không gửi dữ liệu giao hàng điện tử (ASN); dữ liệu dự kiến nhận lấy từ đơn đặt do cửa hàng tạo | V-17, V-20 |

## 7. Câu hỏi còn mở (chuyển sang phỏng vấn)

| Mã | Câu hỏi | Ảnh hưởng |
|---|---|---|
| OQ-01 | Ngày lễ nhân viên không đi làm có được trả lương không (với NV lương tháng / theo giờ)? | BR-17, PAY-03 |
| OQ-02 | Mức thưởng chuyên cần thực tế các shop đang dùng? | BR-19 |
| OQ-03 | Shop có chia hoa hồng khi 2 người cùng tư vấn một khách không? | BR-11 (phương án C) |

---

## 8. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người |
|---|---|---|---|
| v1.0 | 13/12/2026 | 15 BR đầu tiên trong DOC-01 | BA |
| v1.1 | 14/12/2026 | Giải quyết 6 câu hỏi mở; thêm BR-16 → BR-22; thêm Constraints, Assumptions; BR-20 không có ngưỡng tự đóng (D-012); thưởng chuyên cần mặc định tắt (D-013) | BA soạn · PO duyệt 14/12/2026 |
| v1.1 | 15/12/2026 | Bổ sung 3 hình minh họa (giờ công BR-10, lệch két BR-20, thành phần lương) — **nội dung quy tắc không đổi** | BA |
| v1.2 | 16/12/2026 | Thêm BR-23 → BR-28 (đặt hàng + nhận hàng theo đơn), giả định A-08, A-09 — D-031 PO duyệt | BA (Claude) |
| v1.3 | 17/12/2026 | Thêm BR-29 (lô hết hạn khi nhận), BR-30 (công bố lịch thiếu người); làm rõ BR-08 (hiệu lực duyệt), BR-26 (chỉ lô còn hạn) — D-032 → D-034 PO duyệt (DOC-09 PO-5 → PO-7) | BA (Claude) |
| v1.4 | 18/12/2026 | Thêm BR-31 (không có ca không chấm công), BR-32 (không chỉnh công sau chốt), BR-33 (checklist dùng chung); làm rõ BR-07 (mở ca thu ngân phải đã vào ca làm), BR-13 (tạm ứng cộng dồn) — D-038 → D-042 PO duyệt (DOC-09 PO-9 → PO-13) | BA (Claude) |
| v1.5 | 16/12/2026 | Sửa BR-09: chấm công chỉ tại máy chấm công đã đăng ký ở quầy, PIN cá nhân + ảnh webcam; bỏ Wi-Fi / GPS 100 m — D-044 PO duyệt | BA (Claude) |
| v1.6 | 22/12/2026 | Thêm BR-34 (bán thời gian 4–8 tiếng), BR-35 (định mức theo khung giờ), BR-36 (đóng két trước khi chấm ra); sửa BR-10, BR-30, BR-33 — D-053, D-054 PO duyệt | BA (Claude) |
| v1.7 | 22/12/2026 | Viết lại BR-33 (việc giao cho từng người), BR-15 (đóng ca lệch không cần PIN Quản lý), BR-20 (kiểm tra nhiều nguồn rồi chốt, cả thiếu và thừa) — D-055, D-056 PO duyệt | BA (Claude) |
| v1.8 | 23/12/2026 | Viết lại BR-05 (đổi trả có hoàn tiền); thêm BR-37 (cách tính tiền hoàn), BR-38 (duyệt, kiểm hàng, hoàn tiền), BR-39 (một cách trả mỗi đơn), BR-40 (để tiền lại két); BR-15 trừ khoản hoàn tiền mặt — D-061 → D-063 PO duyệt | BA (Claude) |
