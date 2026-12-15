# DOC-02 — Competitor Analysis & Benchmark

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-02 |
| Phiên bản | v1.1 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | **Nháp — Evidence-based, chưa xác minh đủ** (29/45 tiêu chí có ít nhất 1 nguồn nói rõ) |
| Phương pháp | Desk research: trang sản phẩm và tài liệu hướng dẫn chính thức (đọc 15/12/2026; nhóm Mua hàng đọc 16/12/2026); MISA có thêm khảo sát tài khoản dùng thử của PO (13/12/2026) |
| Feature Matrix | [`feature-matrix.xlsx`](feature-matrix.xlsx) — 6 sheet: Overview, Competitors, Feature Matrix, UX Benchmark, Evidence, Findings |
| Minh chứng | [`evidence/`](evidence/README.md) |
| Liên quan | DOC-03 [gap-analysis.md](gap-analysis.md), DOC-05 [personas.md](../02-discovery/personas.md) |

> **Giới hạn (D-021):** không dùng thử phần mềm đối thủ; chỉ dùng trang công khai và khảo sát MISA đã có. Ô "?" là giới hạn của nghiên cứu, không phải kết luận.
>
> **Nguyên tắc:** không đánh "không hỗ trợ" (✗) khi chỉ vì chưa tìm thấy. Nội dung chỉ có trong *bản tóm tắt* của trang bị cắt (không đọc được nguyên văn) **không** được dùng làm căn cứ. Bản nháp GPT ban đầu đã được đối chiếu lại với nguồn; các ô thay đổi ghi ở mục 6.

---

## 1. Mục tiêu nghiên cứu

1. Học cách các sản phẩm thương mại tổ chức nghiệp vụ bán lẻ + nhân sự, để Bloomie **không làm lại một phần mềm bán hàng thông thường**.
2. Xác định chức năng nào là **chuẩn thị trường** (phải có) và chức năng nào **có thể** là khác biệt (cần kiểm chứng).
3. Không sao chép giao diện, logo, màu hay tên thương hiệu của đối thủ.

## 2. Đối tượng và tiêu chí

| Sản phẩm | Phân loại | Lý do chọn |
|---|---|---|
| MISA AMIS | Tham chiếu tổng thể | Đã khảo sát 4 phân hệ; mạnh về chấm công – tiền lương |
| KiotViet | Đối thủ trực tiếp | Phần mềm bán lẻ phổ biến, có cả nhân viên – lương |
| Sapo | Đối thủ trực tiếp | Bán đa kênh, tồn kho theo lô |
| Base.vn | Đối thủ gián tiếp (HRM) | Nhân sự, phân ca, quy trình |
| Haravan | Đối thủ trực tiếp | POS, ca bán hàng, omnichannel |

**45 tiêu chí** FM-01 → FM-45 chia 12 nhóm (Hệ thống 4 · Hàng hóa 5 · Kho 5 · Bán hàng 6 · Đơn hàng 4 · Khách hàng 2 · Nhân sự 4 · Chấm công 3 · Thu ngân 2 · Công việc 2 · Tiền lương 3 · Mua hàng 5 — thêm 16/12/2026 theo D-031), mỗi tiêu chí gắn mã chức năng Bloomie (SYS-01, POS-02…).

**Ký hiệu:** ✓ có nguồn nói rõ · △ một phần/khác phạm vi/chỉ mức tiêu đề · ✗ có nguồn xác nhận không hỗ trợ · ? chưa đủ bằng chứng · — ngoài lĩnh vực sản phẩm (Base.vn không có POS/kho) · M = Must của Bloomie (yêu cầu, chưa lập trình).

## 3. Phân tích từng hệ thống (7 góc nhìn)

### 3.1 MISA AMIS

| Góc nhìn | Nội dung | Nguồn |
|---|---|---|
| Business | Hệ sinh thái quản trị nhiều app: Công việc, Chấm công, Tiền lương, Bán hàng đa kênh (eShop)… | EV-01 |
| Process | Chấm công: khai báo ca → phân ca → thu dữ liệu chấm công → bảng công → đơn từ → chốt công → tính lương | EV-01 |
| User | HR/quản lý duyệt đơn; nhân viên tự đăng ký ca, nộp 8 loại đơn (gồm "Cập nhật công", "Đổi ca") | EV-01 |
| UI/UX | App shell dùng chung (topbar + sidebar nhiều cấp + bảng có bộ lọc); POS toàn màn hình, phím tắt F3/F9/F10 | EV-01 |
| System | Lương lấy dữ liệu từ 6 nguồn: Chấm công, Doanh số, KPI, Sản phẩm, Thu nhập khác, Khấu trừ khác; "Tính lương tự động từ bảng công đã chốt" | EV-01, EV-02 |
| Data | Ca (giờ, khung chấm hợp lệ, hệ số lương ngày thường/nghỉ/lễ), đơn từ, thành phần lương có công thức | EV-01 |
| AI | Trợ lý AI, "Thêm ca bằng AI", gợi ý duyệt đơn, giải thích công thức lương | EV-01, EV-02 |

**Quan sát quan trọng:** trong tài liệu khảo sát của PO, eShop "gần như không dùng chung dữ liệu với 3 phân hệ còn lại" (EV-01 mục 7) — đây là *nhận định của người khảo sát*, chưa phải xác nhận của MISA.
**Bài học:** app shell dùng chung; luồng đơn từ có duyệt; lưới phân ca; bảng lương nhóm cột Thu nhập/Khấu trừ. **Không đưa vào MVP:** kế toán, thuế, BHXH đầy đủ, AI Agent.

### 3.2 KiotViet

| Góc nhìn | Nội dung | Nguồn |
|---|---|---|
| Business | Phần mềm bán lẻ phổ biến, có quản lý nhân viên | EV-12 |
| Process | Xếp ca → chấm công → tính lương | EV-12 ("Sắp xếp ca làm việc linh hoạt"; "Tự động tính lương dựa trên công, phụ cấp, thưởng phạt") |
| Process (mua hàng) | Đặt hàng nhập → nhập hàng từ phiếu đặt, sửa SL thực nhận, nhiều phiếu nhập cho một phiếu đặt → trả hàng nhập | EV-14, EV-15 |
| User | Chủ shop, quản lý, nhân viên | EV-12 |
| UI/UX | Chưa khảo sát giao diện | — |
| System | Lương liên kết công và doanh số: "chính sách hoa hồng đa dạng theo doanh số, sản phẩm" | EV-12 |
| Data | Nhân viên, ca, chấm công, hoa hồng | EV-12 |
| AI | Chưa xác minh | — |

**Phát hiện:** KiotViet **đã công bố** xếp ca, tính lương từ công và hoa hồng theo doanh số ngay trên phần mềm bán lẻ (F-02). Đây là đối thủ cần đối chiếu kỹ nhất. Trang hướng dẫn chấm công (EV-05) chưa đọc được nguyên văn → chưa dùng làm căn cứ.
**Lưu ý pháp lý:** trang chủ KiotViet nhắc "thưởng phạt" trong lương — Bloomie **không** áp dụng phạt tiền (DOC-12 C-01, BR-22).

### 3.3 Sapo

| Góc nhìn | Nội dung | Nguồn |
|---|---|---|
| Business | Bán hàng, tồn kho, đa kênh | EV-07 |
| Process | Đặt hàng nhập → nhập hàng theo đơn (nhập một phần) hoặc nhập không theo đơn, tạo lô → quản lý tồn theo lô/chi nhánh → bán → tự chọn lô FEFO; trả hàng nhập | EV-08, EV-16 → EV-18 |
| User | Chủ cửa hàng, thu ngân, kho | EV-07 |
| UI/UX | Cấu hình bật/tắt quản lý lô, chọn lô tự động | EV-08 |
| System | Đơn hàng liên kết biến động kho theo lô | EV-08 |
| Data | Sản phẩm, SKU, mã lô, NSX, HSD, tồn theo chi nhánh, trường "Có thể bán" | EV-07, EV-08 |
| AI | Chưa xác minh | — |

**Phát hiện:** "Tự động chọn lô xuất kho theo quy tắc FEFO" và "thiết lập số ngày cần cảnh báo trước khi lô hết hạn" (EV-08) → FEFO là **chuẩn thị trường**, không phải lợi thế của Bloomie (F-03).

### 3.4 Base.vn

| Góc nhìn | Nội dung | Nguồn |
|---|---|---|
| Business | Quản trị nhân sự, công việc, quy trình (HRM) — **không** có POS/kho | EV-09 |
| Process | Cài đặt ca → phân ca, sao chép ca → chấm công / tự đề xuất chấm công → chu kỳ tính công | EV-09 (tiêu đề bài) |
| User | HR, quản lý, nhân viên | EV-09 |
| UI/UX, System, Data, AI | Chưa xác minh — mới đọc được tiêu đề bài viết | — |

**Bài học:** tách *ca mẫu* khỏi *lịch phân ca thực tế*; cho nhân viên *tự đề xuất chấm công* (tương ứng yêu cầu chỉnh công ATT-03). Mọi ô Base chỉ dựa trên tiêu đề → đánh △, trừ "phân ca" (tiêu đề nói rõ "Hướng dẫn phân ca").

### 3.5 Haravan

| Góc nhìn | Nội dung | Nguồn |
|---|---|---|
| Business | Bán hàng đa kênh, POS | EV-13 |
| Process | Mở ca (nhập tiền đầu ca) → bán → nạp/rút trong ca → đóng ca (nhập số tiền đếm được) | EV-10 |
| User | Thu ngân mở/đóng ca; đơn gắn với tài khoản đăng nhập | EV-10 |
| UI/UX | Màn hình POS, danh sách ca | EV-10 |
| System | Đơn hàng POS gắn với ca bán hàng; đổi trả khác chi nhánh | EV-10, EV-11 |
| Data | Ca bán hàng, tiền đầu ca, tiền đếm, phương thức thanh toán; lô-HSD; hồ sơ KH 360° | EV-10, EV-13 |
| AI | Chưa xác minh | — |

**Phát hiện:** ca thu ngân + đếm tiền đã có ở Haravan (F-04). Bloomie khác ở chỗ **nối ca thu ngân với ca làm và hồ sơ xử lý lệch két** (BR-20, D-012) — cần kiểm chứng đối thủ có làm vậy hay không.

## 4. Kết quả Feature Matrix

![Heatmap Feature Matrix theo nhóm tiêu chí](images/fig-03-feature-heatmap.svg)

Chi tiết từng ô: sheet **Feature Matrix** trong [`feature-matrix.xlsx`](feature-matrix.xlsx).

| Sản phẩm | ✓ | △ | ? | — |
|---|---|---|---|---|
| MISA AMIS | 23 | 8 | 14 | 0 |
| KiotViet | 10 | 3 | 32 | 0 |
| Sapo | 13 | 5 | 27 | 0 |
| Base.vn | 1 | 6 | 9 | 29 |
| Haravan | 16 | 9 | 20 | 0 |

> Số ✓ cao/thấp phản ánh **mức độ đã thu thập được nguồn**, không phải chất lượng sản phẩm. KiotViet có nhiều "?" vì trang hướng dẫn chưa đọc được nguyên văn, không phải vì thiếu chức năng.

![Bản đồ định vị theo bằng chứng đã thu thập](images/fig-04-positioning-map.svg)

**Nguồn (Evidence Register):**

| ID | Sản phẩm | Nguồn | Mức đọc |
|---|---|---|---|
| EV-01 | MISA | Khảo sát tài khoản dùng thử của PO, 13/12/2026 (`_legacy-do-not-touch/Phân tích 4 phân hệ MISA AMIS…docx`) | Quan sát trực tiếp, nhiều phân hệ chưa có dữ liệu |
| EV-02 | MISA | https://amis.misa.vn/amis-cham-cong/ | Đầy đủ |
| EV-03 | MISA | https://amis.misa.vn/ld/phan-mem-cham-cong-thong-minh-misa-amis-hrm | Đầy đủ |
| EV-04 | MISA | https://amis.misa.vn/giai-phap/linh-vuc-ban-le | Bị cắt ~69% — không dùng cho lô/HSD |
| EV-05 | KiotViet | https://www.kiotviet.vn/huong-dan-su-dung-kiotviet/retail-nhan-vien/quan-ly-cham-cong/ | Chỉ đọc được menu — chưa dùng |
| EV-06 | Sapo | https://help.sapo.vn/thiet-lap-cau-hinh-ban-hang | Chỉ đọc được menu — chưa dùng |
| EV-07 | Sapo | https://support.sapo.vn/faqs-sapo-pos | Đầy đủ |
| EV-08 | Sapo | https://www.sapo.vn/blog/sapo-ra-mat-tinh-nang-quan-ly-san-pham-theo-lo-date | Đầy đủ |
| EV-09 | Base.vn | https://help.base.vn/support/solutions | Chỉ tiêu đề bài |
| EV-10 | Haravan | https://help.haravan.com/docs/pos/shift-management/quan-ly-ca-ban-hang/ | Đầy đủ |
| EV-11 | Haravan | https://help.haravan.com/docs/pos/settings/thiet-lap-cau-hinh-ban-hang/ | Đầy đủ |
| EV-12 | KiotViet | https://www.kiotviet.vn/ | Đầy đủ (không tính nhận xét khách hàng) |
| EV-13 | Haravan | https://www.haravan.com/ | Đầy đủ |
| EV-14 | KiotViet | https://www.kiotviet.vn/huong-dan-su-dung-kiotviet/retail-giao-dich/dat-hang-nhap/ | Đầy đủ |
| EV-15 | KiotViet | https://www.kiotviet.vn/huong-dan-su-dung-kiotviet/retail-giao-dich/tra-hang-nhap/ | Phần giới thiệu + bước đầu |
| EV-16 | Sapo | https://help.sapo.vn/nhap-hang-tu-don-dat-hang-nhap-tren-sapo-omniai | Đầy đủ |
| EV-17 | Sapo | https://help.sapo.vn/nhap-hang-tu-nha-cung-cap-tren-sapo-omniai | Đầy đủ |
| EV-18 | Sapo | https://www.sapo.vn/cap-nhat-tinh-nang/quan-ly-kho-hieu-qua | Đầy đủ |
| EV-19 | Haravan | https://docs.haravan.com/docs/omni-apis/inventory-purchase-orders | Đầy đủ — tài liệu API |
| EV-20 | Haravan | https://docs.haravan.com/docs/omni-apis/inventory-purchase-receives/ | Đầy đủ — tài liệu API |
| EV-21 | Haravan | https://docs.haravan.com/docs/omni-apis/inventory-purchase-returns | Đầy đủ — tài liệu API |
| EV-22 | MISA (eShop) | https://www.misaeshop.vn/220/quan-ly-mua-hang-va-nha-cung-cap-tren-phan-mem-quan-ly-cua-hang/ | Đầy đủ — bài năm 2018 |

Ngày truy cập EV-02 → EV-13: 15/12/2026; EV-14 → EV-22: 16/12/2026.

### 4.1 Nhóm Mua hàng (thêm 16/12/2026 theo D-031)

| ID | Tiêu chí | MISA | KiotViet | Sapo | Base.vn | Haravan | Bloomie |
|---|---|---|---|---|---|---|---|
| FM-41 | Danh mục nhà cung cấp | ✓ EV-22 | ✓ EV-14, EV-15 | ✓ EV-17 | — | △ EV-19 | PUR-01 (M) |
| FM-42 | Đơn đặt hàng nhà cung cấp | △ EV-22 | ✓ EV-14 | ✓ EV-16 | — | △ EV-19 | PUR-02 (M) |
| FM-43 | Nhận hàng theo đơn đặt: sửa SL thực nhận, nhận nhiều đợt, đơn "nhập một phần" | ? | ✓ EV-14 | ✓ EV-16 | — | △ EV-20 | INV-01, BR-23 (M) |
| FM-44 | Ghi hàng hỏng/từ chối kèm lý do ngay khi nhận | ? | ? | ? | — | ? | INV-01, BR-25 (M) |
| FM-45 | Trả hàng nhà cung cấp (theo phiếu nhập hoặc không theo phiếu) | ✓ EV-22 | ✓ EV-15 | ✓ EV-18 | — | △ EV-21 | INV-08 (S) |

![Nghiệp vụ mua hàng ở KiotViet và Sapo so với Bloomie](images/fig-27-purchasing-benchmark.svg)

*Hình 27 — Bước nào đối thủ đã có (có nguồn), bước nào Bloomie thêm. Không sao chép giao diện đối thủ.*

**Trích dẫn chính:**
- KiotViet (EV-14): khi nhập từ phiếu đặt, "chỉnh sửa lại số lượng thực nhận (nếu có chênh lệch)"; "Một phiếu đặt hàng có thể tạo nhiều phiếu nhập hàng", trạng thái tự chuyển "Nhập một phần hoặc Hoàn thành".
- Sapo (EV-16): nhập từ đơn đặt giúp "đối chiếu số lượng thực tế với số lượng đã đặt"; trạng thái Đơn nháp → Chờ nhập → Nhập một phần. Nhập không cần đơn đặt vẫn được (EV-17).
- KiotViet (EV-15), Sapo (EV-18): trả hàng nhập có hai cách — theo phiếu nhập và không theo phiếu.

**Phát hiện F-08:** đặt hàng NCC → nhận theo đơn (sửa SL thực nhận, nhận nhiều đợt) → trả hàng NCC là **chuẩn thị trường** ở đối thủ trực tiếp, đúng như nghiệp vụ thực tế PO mô tả (OBS-01). D-031 chỉ đưa Bloomie lên **mức tối thiểu phải có**, không phải điểm khác biệt. Riêng FM-44 (ghi hỏng/từ chối kèm lý do ngay khi nhận, tách khỏi SL thực nhận) chưa thấy nguồn nào → ứng viên khác biệt nhỏ, **chưa kết luận** đối thủ thiếu.

> Haravan chỉ có nguồn ở mức tài liệu API (có đối tượng đơn đặt, phiếu nhập gắn đơn đặt, phiếu trả hàng nhập) nên đánh △. MISA dùng bài về MISA eShop (sản phẩm bán lẻ cùng hãng, bài năm 2018). Trích dẫn nguyên văn cho từng nguồn: sheet **Evidence**.

## 5. Còn phải xác minh

| Ưu tiên | Tiêu chí | Lý do | Cách làm |
|---|---|---|---|
| 1 | FM-17 duyệt giảm giá, FM-22 giữ tồn online, FM-36 checklist theo ca, FM-20 gắn NV tư vấn | Ứng viên khác biệt — **chưa nguồn nào nhắc tới** | Đọc hướng dẫn công khai chi tiết (không dùng thử — D-021); nếu vẫn không có nguồn, giữ "?" |
| 2 | KiotViet: toàn bộ nhóm Kho, Thu ngân | Đối thủ trực tiếp nhưng mới có trang chủ | Mở lại EV-05 và trang hướng dẫn kho/ca bán hàng của KiotViet |
| 3 | Sapo, Haravan: nhóm Nhân sự, Chấm công, Lương | Chưa biết có hay không | Tìm trang hướng dẫn nhân viên/chấm công |
| 4 | FM-01, 04, 06, 27, 28, 30, 32, 33, 40 | Chưa có nguồn nói rõ ở đối thủ nào | Đọc hướng dẫn chi tiết |
| 4b | FM-44 ghi hỏng/từ chối khi nhận; FM-43 ở MISA; Haravan nhóm Mua hàng ở mức màn hình | Chưa nguồn / chỉ có API | Đọc hướng dẫn nhập hàng chi tiết của từng hãng |
| 5 | Ảnh chụp minh chứng | Chưa có | Lưu vào `evidence/` theo quy ước |

## 6. Điều chỉnh so với bản nháp GPT

| Ô | Nháp GPT | Sau đối chiếu nguồn | Lý do |
|---|---|---|---|
| KiotViet FM-38, FM-39 | △ / ? | ✓ / ✓ | Trang chủ KiotViet nói rõ tính lương từ công và hoa hồng theo doanh số (EV-12) |
| KiotViet FM-28, FM-31, FM-33, FM-40 | ✓ / △ / ✓ / △ | ? / ? / △ / △ | Trang hướng dẫn chấm công không đọc được nguyên văn |
| Sapo FM-02, FM-12, FM-19, FM-23 | ✓ / ✓ / △ / ✓ | △ / △ / ? / ? | Nguồn chỉ nói một phần hoặc thuộc trang bị cắt |
| Haravan FM-08 → FM-11, FM-16, FM-19, FM-24 → FM-26 | ? | ✓ | Trang chủ và hướng dẫn Haravan nói rõ (EV-11, EV-13) |
| MISA FM-08, FM-09 | △ | ? | Chỉ có trong phần bị cắt của EV-04 |
| MISA FM-30, FM-32 | ✓ | ✓ (giữ) | Khảo sát tài khoản dùng thử: "nhân viên tự đăng ký ca", đơn "Cập nhật công" (EV-01) |
| Base (FM-05 → FM-26, FM-34, FM-35) | ? | — | Base.vn là HRM, không có POS/kho — không so sánh |

## 7. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 15/12/2026 | Bản đầu từ nháp GPT; Claude đối chiếu lại 13 nguồn, sửa các ô không đủ căn cứ |
| v1.1 | 16/12/2026 | Thêm nhóm Mua hàng FM-41 → FM-45 (D-031), nguồn EV-14 → EV-22, phát hiện F-08, hình 27; heatmap cập nhật |
