# DOC-03 — Gap Analysis, Value Proposition & Feasibility

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-03 |
| Phiên bản | v1.2 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | **Nháp — Pending Validation** |
| Liên quan | DOC-01 Vision & Scope, DOC-02 [competitors.md](competitors.md) + [feature-matrix.xlsx](feature-matrix.xlsx), DOC-05 [personas.md](../02-discovery/personas.md), DOC-12 Business Rules v1.1 |

> Mọi "hiện trạng" là **giả định** từ bối cảnh cửa hàng Bloomie; mọi nhận định về đối thủ dẫn mã nguồn EV-xx của DOC-02. KPI là **mục tiêu**, chỉ báo cáo "đạt" khi có kết quả kiểm thử/vận hành.

---

## 1. Kiến thức nền

| Khái niệm | Ý nghĩa |
|---|---|
| Gap Analysis | Khoảng cách giữa hiện trạng (AS-IS) và trạng thái mong muốn (TO-BE) |
| Business Gap vs Market Gap | *Business Gap*: khoảng cách trong một doanh nghiệp (cửa hàng Bloomie). *Market Gap*: nhu cầu mà sản phẩm trên thị trường chưa đáp ứng tốt |
| Competitive Advantage / USP | Lợi thế khó sao chép / điểm bán hàng khác biệt |
| Value Proposition | Giá trị cụ thể sản phẩm mang lại cho người dùng |
| Product Positioning | Sản phẩm dành cho ai, khác gì, vì sao chọn |
| Feasibility Analysis | Đánh giá khả thi: nghiệp vụ, kỹ thuật, vận hành, kinh tế, tiến độ, pháp lý |

## 2. Business Gap (Cửa hàng Bloomie — giả định)

![AS-IS và TO-BE](images/fig-06-as-is-to-be.svg)

| ID | AS-IS (giả định) | TO-BE | Tác động | Persona | Quy trình | Chức năng | BR |
|---|---|---|---|---|---|---|---|
| GAP-01 | Đơn Facebook/Zalo ghi tay, rời rạc | Quản lý đơn online tập trung, có trạng thái | Cao | PS-02, PS-03, PS-04 | QT-02 | ORD-01, ORD-02 | — |
| GAP-02 | Bán không kiểm tra tồn khả dụng → bán trùng | Giữ tồn cho đơn online; POS chặn vượt tồn khả dụng | Cao | PS-03, PS-04 | QT-01, QT-02 | INV-02, ORD-01 | BR-06 |
| GAP-03 | Theo dõi HSD thủ công | Lô + HSD, cảnh báo 60 ngày, FEFO, tester riêng | Cao | PS-01, PS-04 | QT-01, QT-03 | PRD-03, INV-03 | BR-02 → BR-04, BR-21 |
| GAP-04 | Xếp ca qua tin nhắn | Lịch ca tập trung, đăng ký ca, cảnh báo thiếu người | Cao | PS-02, PS-03 | QT-04 | SHF-01 → SHF-03 | — |
| GAP-05 | Chấm công bằng sổ | Chấm công tại máy quầy bằng PIN + ảnh webcam (D-044; bản đầu đề xuất app wifi/GPS + selfie) | Cao | PS-02, PS-03 | QT-05 | ATT-01, ATT-02, ATT-05 | BR-09, BR-10 |
| GAP-06 | Sửa công không có dấu vết | Yêu cầu chỉnh công có duyệt, có nhật ký | Cao | PS-02, PS-03 | QT-05 | ATT-03 | — |
| GAP-07 | Giao việc bằng lời | Checklist tự giao khi vào ca + việc lẻ | Trung bình | PS-02, PS-03 | QT-07 | TSK-01, TSK-02 | — |
| GAP-08 | Không rõ ai tư vấn đơn | Gắn nhân viên tư vấn/chốt đơn | Cao | PS-01, PS-03 | QT-01, QT-02 | POS-04 | BR-11, BR-16 |
| GAP-09 | Tính hoa hồng thủ công, tranh cãi | Tự tổng hợp hoa hồng, nhân viên xem tạm tính | Cao | PS-01, PS-03 | QT-08 | PAY-03, PAY-04 | BR-11, BR-16 |
| GAP-10 | Tính lương bằng Excel 1–2 ngày | Lương từ bảng công đã chốt + doanh số; duyệt, khóa | Cao | PS-01, PS-02 | QT-08 | PAY-01 → PAY-04 | BR-12 → BR-14, BR-17 → BR-19, BR-22 |
| GAP-11 | Lệch két không truy được | Mọi chênh lệch gắn 1 ca + 1 thu ngân; mọi khoản thiếu mở hồ sơ | Cao | PS-01, PS-02, PS-03 | QT-06 | CSH-01 | BR-07, BR-15, BR-20 |
| GAP-12 | Báo cáo gom từ nhiều nguồn | Dashboard tập trung, truy xuống giao dịch | Trung bình | PS-01, PS-02 | Xuyên phân hệ | RPT-01, RPT-02 | — |
| GAP-13 | Biến thể size/màu không có mã riêng, ghi tay → nhầm khi nhập, bán, đóng gói | Mỗi biến thể có SKU riêng, chọn biến thể khi bán và soạn đơn | Trung bình | PS-03, PS-04 | QT-01, QT-02 | PRD-02, POS-01 | BR-01 |
| GAP-14 | Nhận hàng NCC không đối chiếu đơn đặt: chỉ ghi một con số, thiếu/hỏng không có chứng từ, không biết hàng đặt còn bao nhiêu chưa về | Đặt hàng NCC có trạng thái; phiếu nhận lưu riêng SL đặt / thực nhận / hỏng / nhập kho, có lý do | Trung bình | PS-02, PS-04 | QT-03 | PUR-01, PUR-02, INV-01 | BR-23 → BR-28 |

> GAP-13 thêm 16/12/2026 (PO-2, DOC-07 mục 10): nền là PPH-19, PPH-28; không thêm chức năng mới — PRD-02, POS-01 đã là Must.
> GAP-14 thêm 16/12/2026 (D-031): nền là PPH-30, PPH-31, OBS-01; thêm chức năng PUR-01, PUR-02.

Mỗi GAP sẽ là một dòng gốc trong RTM (DOC-18): GAP → yêu cầu → use case → màn hình → test case.

## 3. Root Cause (giả thuyết — kiểm chứng Day 03)

![Cây nguyên nhân gốc](images/fig-07-root-cause.svg)

```
Vấn đề cốt lõi: Chủ shop không có số liệu đáng tin về hàng, tiền, người
│
├── Dữ liệu nằm ở nhiều nơi (sổ, Excel, Zalo)
│     └── Mỗi việc dùng một công cụ, không ai nối lại  → GAP-01, 04, 12
├── Không có "chủ thể chịu trách nhiệm" gắn với dữ liệu
│     ├── Doanh số không gắn người tư vấn             → GAP-08, 09
│     └── Tiền két không gắn ca + thu ngân            → GAP-11
├── Tồn kho không phân biệt các trạng thái
│     ├── Không tách tồn thực / giữ / khả dụng        → GAP-02
│     └── Mỹ phẩm không quản lý theo lô               → GAP-03
└── Công và lương tính tay ở cuối kỳ
      ├── Chấm công bằng sổ, sửa không dấu vết        → GAP-05, 06
      └── Lương ghép tay từ công + doanh số           → GAP-10
```

**Nhận xét:** nhiều nhánh có chung gốc là *thiếu một "ca" làm đơn vị gắn người – thời gian – tiền – doanh số*. Đây là cơ sở cho VP-01.

## 4. Market Gap — đối chiếu với đối thủ

| Nhu cầu | Đã có trên thị trường? (có nguồn) | Kết luận |
|---|---|---|
| Tính lương từ chấm công | **Có** — MISA (EV-02), KiotViet (EV-12) | Không phải khoảng trống |
| Hoa hồng theo doanh số | **Có** — KiotViet (EV-12); MISA một phần (EV-03) | Không phải khoảng trống |
| Lô, HSD, FEFO, cảnh báo cận hạn | **Có** — Sapo (EV-08); Haravan có lô-HSD (EV-13) | Không phải khoảng trống |
| Mở/đóng ca thu ngân, đếm tiền | **Có** — Haravan (EV-10) | Không phải khoảng trống |
| Xếp ca, chấm công GPS/Wifi | **Có** — MISA (EV-02), KiotViet xếp ca (EV-12) | Không phải khoảng trống |
| Duyệt giảm giá vượt ngưỡng, giữ tồn đơn online, checklist tự giao theo ca | **Chưa tìm thấy nguồn** (F-05) | *Có thể* là khoảng trống — **chưa kết luận** |
| Một luồng nối ca làm → ca thu ngân → doanh số theo người → lương | **Chưa tìm thấy nguồn** (F-06) | Giả thuyết khác biệt chính — **chưa kết luận** |
| Phù hợp riêng boutique thời trang + mỹ phẩm (biến thể *và* lô trong cùng cửa hàng) | Từng phần có ở Sapo/Haravan; chưa thấy nguồn nói về cả hai cùng lúc | Chưa xác minh — giới hạn tài liệu công khai (D-021) |

**Kết luận trung thực:** hầu hết chức năng riêng lẻ của Bloomie **đã có** trên thị trường. Bloomie không cạnh tranh bằng "tính năng mới", mà bằng **mức độ liên kết** và **độ vừa vặn** với một phân khúc hẹp. Giả thuyết này cần kiểm chứng bằng phỏng vấn (V-04, H-06); không dùng thử đối thủ (D-021).

## 5. Value Proposition

### VP-01 — Shift-centric Retail Operations (quản lý lấy ca làm trục)

![Luồng vận hành lấy ca làm trục](images/fig-05-shift-centric-flow.svg)

- **Giá trị:** chủ shop truy vết được từ lịch ca → giờ công → việc đã làm → tiền két → doanh số → lương của từng người.
- **Bằng chứng thị trường:** các mảnh đã có riêng lẻ (MISA công–lương, KiotViet xếp ca + hoa hồng, Haravan ca bán hàng); **chưa thấy** nguồn về luồng nối liền (F-06).
- **Lưu ý nghiệp vụ:** *Ca làm* ≠ *Ca thu ngân* (Glossary C-01, T-01). Nhân viên kho có ca làm nhưng không mở ca thu ngân; một ca làm có thể có nhiều ca thu ngân khi đổi người đứng két (BR-07).
- **Cần kiểm chứng:** chủ shop có thật sự cần truy vết xuyên suốt không (O-18), đối thủ có làm được không (DOC-02 mục 5 — giới hạn ở tài liệu công khai, D-021).

### VP-02 — Transparent Payroll & Commission (lương, hoa hồng minh bạch)

- **Giá trị:** nhân viên thấy thu nhập hình thành từ đâu (giờ công, đơn đã tư vấn); chủ giảm thời gian tổng hợp.
- **Khác biệt cần chứng minh:** minh bạch *đến từng đơn/từng ca* + chính sách **không phạt tiền**, chỉ khấu trừ hợp lệ có căn cứ (BR-12, BR-18 → BR-22). Đối thủ (KiotViet) quảng bá "thưởng phạt" trong lương (EV-12).
- **Ví dụ minh họa** (không phải chính sách đã chốt): Vy làm 100 giờ × 25.000đ = 2.500.000đ; doanh thu thuần thời trang 20.000.000đ × 2% = 400.000đ hoa hồng (BR-11); phụ cấp 300.000đ → **3.200.000đ** trước khấu trừ hợp lệ (tạm ứng). Thưởng chuyên cần mặc định tắt (D-013). Không có khoản phạt đi muộn, không tự trừ lệch két.

### VP-03 — Fashion & Cosmetics Inventory (biến thể + lô trong một cửa hàng)

- **Giá trị:** cùng một hệ thống quản lý quần áo theo *sản phẩm → biến thể → SKU* và mỹ phẩm theo *sản phẩm → SKU → lô → HSD*, có FEFO và tester riêng.
- **Bằng chứng thị trường:** Sapo có FEFO (EV-08) → đây là **yêu cầu cần có**, **không** phải tính năng độc quyền (D-018).
![Ví dụ FEFO](images/fig-09-fefo-example.svg)

- **Ví dụ FEFO** (ngày giả lập 14/12/2026, kem dưỡng 50ml, khách mua 10):

| Lô | HSD | Tồn | Xuất |
|---|---|---|---|
| LOT-01 | 01/12/2026 | 5 | 0 — đã hết hạn, chặn bán (BR-03) |
| LOT-02 | 20/01/2027 | 8 | 8 — cận hạn (< 60 ngày), ưu tiên |
| LOT-03 | 15/06/2027 | 12 | 2 |

## 6. Product Positioning

> **Dành cho** chủ cửa hàng thời trang + mỹ phẩm nhỏ (1–3 cửa hàng, 5–30 nhân viên) **đang phải ghép** sổ, Excel và Zalo để quản lý hàng, tiền và người, **Bloomie là** phần mềm vận hành bán lẻ **lấy ca làm việc làm trục**, nối bán hàng – kho – chấm công – thu ngân – lương trên một dữ liệu. **Khác với** phần mềm bán hàng thuần (mạnh POS/kho) và phần mềm HRM thuần (mạnh công/lương), Bloomie **gắn mọi con số với một ca và một người chịu trách nhiệm**, và trả lương minh bạch không dùng phạt tiền.

Định vị này là **đề xuất**, phụ thuộc kết quả kiểm chứng F-05, F-06.

## 7. Value Proposition Canvas

![Value Proposition Canvas](images/fig-08-value-proposition-canvas.svg)

| Customer Profile | | Value Map | |
|---|---|---|---|
| **Jobs** | Bán hàng, quản lý tồn, xếp ca, chấm công, tính lương, kiểm soát doanh thu | **Products & Services** | Web quản trị, POS, app nhân viên |
| **Pains** | Lệch tồn, dữ liệu rời rạc, nhầm lịch, tranh cãi hoa hồng, hàng hết hạn, lệch két không truy được | **Pain Relievers** | Giữ tồn + tồn khả dụng, FEFO + cảnh báo, chốt công, hồ sơ lệch két theo ca, nhật ký thay đổi |
| **Gains** | Tiết kiệm thời gian, số liệu tin cậy, thu nhập minh bạch, giảm thất thoát | **Gain Creators** | Dashboard truy xuống giao dịch, hoa hồng tạm tính, lịch ca tập trung, liên kết theo ca |

## 8. Success Metrics (mục tiêu, chưa phải kết quả)

| KPI | Mục tiêu | Cách đo |
|---|---|---|
| KPI-01 | Bán tại quầy < 60 giây/đơn | Đo từ lúc quét món đầu đến khi in hóa đơn (usability test, UAT) |
| KPI-02 | 0 đơn bán vượt tồn | Test đồng thời 2 máy bán món cuối; đối soát tồn |
| KPI-03 | 100% lô cận hạn được cảnh báo trước 60 ngày | Đối chiếu danh sách lô < 60 ngày với cảnh báo |
| KPI-04 | Tính lương tháng < 1 giờ | Đo từ khi chốt công đến khi bảng lương sẵn sàng duyệt |
| KPI-05 | 100% chênh lệch két truy được ca + thu ngân | Kiểm tra mọi hồ sơ lệch có ca, người, giao dịch |

## 9. Feasibility (sơ bộ)

| Khía cạnh | Đánh giá | Giải thích |
|---|---|---|
| Business | Có tiềm năng, **chưa xác thực** | Bài toán hợp lý, nhưng đối thủ đã có nhiều mảnh (mục 4); cần phỏng vấn |
| Technical | Khả thi có điều kiện | Giao dịch tồn kho/tiền đồng thời, engine lương cần test kỹ (TC-01 → TC-10); microservices (D-022) khiến TC-01 → TC-03 khó hơn nếu tồn kho và bán hàng tách service; Expo web (D-023) cần thử hiệu năng POS và bảng dữ liệu lớn |
| Operational | Cần xác thực | Phụ thuộc nhân viên chịu chấm công tại máy quầy bằng PIN + ảnh webcam (PA-04, V-03, D-044) |
| Economic | Chưa đủ dữ liệu | Dự án portfolio; chưa tính chi phí/lợi ích thực |
| Schedule | Có rủi ro | 1 người, 37 Must (D-031), 16 tuần (R01, R11) |
| Legal | Cần rà soát | Lương/khấu trừ (đã xử lý ở DOC-12 C-01 → C-04); dữ liệu cá nhân: ảnh webcam chấm công, lương (D-044 bỏ vị trí GPS) — cần đồng ý và giới hạn quyền xem (R14) |

### Vấn đề kỹ thuật cần ghi nhận (chưa chọn giải pháp)

| ID | Tình huống | Hướng nghiên cứu |
|---|---|---|
| TC-01 | Hai máy bán cùng món cuối | Transaction, khóa dòng tồn |
| TC-02 | Bấm "Thanh toán" nhiều lần | Idempotency key |
| TC-03 | Đơn online giữ hàng rồi hủy | Giải phóng tồn giữ (BR-06) |
| TC-04 | Chấm công khi mất mạng | Retry, chống bản ghi trùng |
| TC-05 | Sửa công sau khi khóa lương | Điều chỉnh sang kỳ sau (BR-14) |
| TC-06 | Đổi % hoa hồng giữa tháng | Hiệu lực theo ngày (effective date) |
| TC-07 | Xem phiếu lương người khác | Kiểm tra quyền ở server (NFR-03) |
| TC-08 | Ca qua nửa đêm | Ngày giờ, múi giờ, hệ số đêm (BR-17) |
| TC-09 | Chuyển khoản chưa xác nhận | Trạng thái thanh toán |
| TC-10 | Hàng hoàn về hỏng/hết hạn | Xử lý hàng hoàn (nhập lại / xuất hủy) |

## 10. Risk Register (bổ sung cho Master Plan mục 14)

![Ma trận rủi ro](images/fig-10-risk-matrix.svg)

Điểm = Khả năng (1–5) × Ảnh hưởng (1–5). R01 → R09 giữ mã của Master Plan; R10 trở đi là mới.

| Mã | Rủi ro | K | A | Điểm | Phương án |
|---|---|---|---|---|---|
| R01 | Mở rộng phạm vi (vd thêm chức năng thấy ở đối thủ) | 5 | 5 | 25 | Giữ 37 Must (35 + PUR-01/02 theo D-031); mọi đề xuất mới qua Decision Log (D-019) |
| R10 | Sai lệch tồn kho do giao dịch đồng thời | 4 | 5 | 20 | TC-01 → TC-03; test tích hợp |
| R03 | Tính lương/hoa hồng sai | 4 | 5 | 20 | 5 ca tính tay; unit test (Master Plan) |
| R04 | Chưa có người dùng thật xác thực | 4 | 4 | 16 | Phỏng vấn Day 03; giữ nhãn Giả định |
| R11 | Không kịp tiến độ (1 người, 16 tuần) | 4 | 4 | 16 | Ưu tiên luồng xương sống Mức 1 |
| R12 | Lộ dữ liệu nhân viên (lương, vị trí, ảnh) | 3 | 5 | 15 | Phân quyền server, giới hạn dữ liệu |
| R14 | Chính sách lương/dữ liệu cá nhân không phù hợp pháp luật | 3 | 5 | 15 | DOC-12 C-01 → C-04; rà soát trước Tuần 2 |
| R13 | Nhân viên không muốn bị chụp ảnh khi chấm công | 3 | 4 | 12 | Usability test; giải thích mục đích |
| R07 | AI tạo yêu cầu/kết luận không có căn cứ | 3 | 4 | 12 | Bắt buộc mã nguồn EV-xx; review chéo (đã áp dụng ở DOC-02) |
| R15 | Mạng cửa hàng không ổn định | 3 | 4 | 12 | Kiểm chứng V-02; NFR-02 (Should) |
| R16 | Kiến trúc microservices làm tăng độ phức tạp (giao dịch phân tán, triển khai nhiều service) với 1 người, 16 tuần | 4 | 4 | 16 | Giới hạn số service theo ranh giới nghiệp vụ; giữ giao dịch tiền + tồn trong cùng service hoặc dùng saga/outbox; Docker Compose cho dev (D-022, ADR Tuần 4) |

## 11. Đối chiếu phạm vi MVP

- **Không thêm chức năng Must nào** từ benchmark (D-019). Các tính năng thấy ở đối thủ (AI, sàn TMĐT, hóa đơn điện tử, BHXH/TNCN, tích điểm) giữ nguyên Could/Won't như DOC-01.
- Chức năng **INV-07 Tester (Should)** đã thêm ở Day 01 (D-011).
- **RPT-04 Dashboard chủ trên app: Could → Must** (D-020) — quyết định của PO khi xử lý mâu thuẫn R2-03, không phải do benchmark; MVP thành 35 Must.
- GAP-01 → GAP-13 trỏ về chức năng Must đã có. **GAP-14** (thêm 16/12/2026, D-031) là GAP duy nhất đòi chức năng mới: PUR-01, PUR-02 (Must) → MVP thành **37 Must**. Nguồn là nghiệp vụ nhận hàng theo đơn đặt do PO cung cấp (OBS-01); benchmark bổ sung 16/12 (DOC-02 mục 4.1, F-08) xác nhận KiotViet, Sapo đều có đặt hàng nhập + nhận theo đơn + trả hàng nhập → đây là chuẩn thị trường còn thiếu, không phải mở rộng theo đối thủ — D-019 vẫn giữ.

## 12. Giả định và câu hỏi cho PO

1. Chấp nhận kết luận "Bloomie khác biệt bằng mức liên kết, không bằng tính năng mới"? (D-018)
2. ~~Dùng thử KiotViet/Haravan để xác minh F-05, F-06?~~ → Không (D-021): F-05, F-06 giữ là giả thuyết, kiểm chứng qua phỏng vấn.
3. Giữ ví dụ lương VP-02 làm ca tính tay số 1 cho unit test (R03)?

## 13. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 15/12/2026 | Bản đầu từ nháp GPT; Claude thêm Market Gap theo nguồn, root cause, đối chiếu DOC-12 v1.1, đổi mã rủi ro theo Master Plan |
| v1.1 | 16/12/2026 | Thêm GAP-13 (biến thể size/màu) theo PO-2 Day 03 |
| v1.2 | 16/12/2026 | Thêm GAP-14 (nhận hàng không đối chiếu đơn đặt) theo D-031 |
