# Lịch dự án đến hạn chốt 15/01/2027

> Phiên bản 1.0 · Lập 16/12/2026 · Người soạn: BA (Claude) · Trạng thái: **Đã chốt (D-043, PO 16/12/2026)**
> Thay lịch 16 tuần của Master Plan mục 8 (D-003). Task chi tiết theo ngày: `docs/00-day-logs/Bloomie - Kế hoạch dự án.xlsx`, sheet *Task theo tuần*.

## 1. Quyết định

| Hạng mục | Chốt |
|---|---|
| Hạn chốt | **15/01/2027** (thứ Sáu) |
| Cách lập lịch | Theo **ngày thật**, mỗi ngày làm nhiều task. Không dùng "Day ảo" nữa; mỗi ngày commit một lần theo ngày làm thật |
| Thứ tự công việc | Giữ thứ tự Master Plan: tài liệu → DB → giao diện → code → deploy → portfolio. **Không cắt tài liệu** |
| Mục tiêu đến 15/01 | **Mức 1**: luồng xương sống chạy end-to-end, có deploy và video, kèm bộ tài liệu BA + SA + prototype |
| Sau 15/01 | Mức 2 (báo cáo, UAT), Mức 3 và nhóm Nên có: làm tiếp nếu PO tiếp tục dự án |
| Nghỉ | Không đặt ngày nghỉ. Hạn 15/01 nằm trước Tết nên tuần Tết cũ không còn |
| Database | **PostgreSQL (SQL)**, không dùng NoSQL/MongoDB. Bán hàng, tồn kho, ca thu ngân, lương là giao dịch tiền và tồn, cần ràng buộc chặt và giao dịch ACID (Master Plan 5.3) |

## 2. Lộ trình

![Hình 1. Lộ trình 17/12/2026 → 15/01/2027](images/fig-32-deadline-roadmap.svg)

*Hình 1. 5 chặng theo ngày thật, 2 Gate, 1 checkpoint và hạn nộp.*

| Ngày | Việc (mã task trong Excel) | Mốc |
|---|---|---|
| 14 → 16/12 | ✅ BR v1.1, stakeholder, persona, BPMN To-be 8 quy trình (T005, T007, T008, T010, T011) | |
| 17/12 | 6 file `.bpmn` As-is (T009), Use Case Diagram (T012), Permission Matrix (T098) | |
| 18/12 | Đặc tả use case 8 UC lõi (T013, T014) | |
| 19/12 | User story + AC cho 37 Must (T015), BRD (T099) | |
| 20/12 | Sitemap, user flow, **ERD + Data Dictionary** (T016 → T018) | |
| 21/12 | State machine + sequence luồng lõi (T019), SRS (T027) | |
| 22/12 | RTM v1, kiến trúc + ADR + phác API, backlog (T028 → T030) | |
| 23/12 | Wireframe web + app, design system (T020 → T022) | Hạn phỏng vấn thật (T006) |
| 24/12 | Stitch → Figma, prototype (T023 → T026) | **Gate 1** |
| 25 → 27/12 | Repo, CI, CSDL PostgreSQL, đăng nhập, phân quyền, cài đặt, nhân viên, khung app + spike chấm công (T031 → T039) | |
| 28 → 30/12 | Sản phẩm biến thể, lô/HSD, đặt hàng NCC, nhận hàng theo đơn, phiếu nhập, tồn, cảnh báo, khách hàng (T041 → T048, T100, T101) | |
| 31/12 → 03/01 | Bán tại quầy, FEFO, giảm giá + PIN, thanh toán, ca thu ngân, đơn online (T049 → T058) | **CP2 — 31/12** |
| 04 → 08/01 | Xếp ca, app lịch ca, chấm công máy quầy (PIN + webcam, D-044), giờ công, chỉnh công, bảng công, việc theo ca (T060 → T069) | |
| 09 → 11/01 | Chính sách lương, tạm ứng, engine lương + unit test, bảng lương, phiếu lương, thông báo, cập nhật RTM (T070 → T076, T040) | |
| 12/01 | Deploy web, build app, video demo (T092, T094) | **Gate 2 (Mức 1)** |
| 13 → 15/01 | Hướng dẫn sử dụng, case study, README + CV, slide + tập dượt, retrospective (T093, T095 → T097, T102) | **Nộp 15/01** |

Nếu một ngày làm xong sớm, làm tiếp task của ngày sau. Nếu chậm, dồn sang ngày kế tiếp nhưng không dời Gate.

## 3. Hai mốc kiểm tra

| Mốc | Ngày | Kiểm tra | Nếu không đạt |
|---|---|---|---|
| **Gate 1** | 24/12 | Bộ BA + SA + prototype xong, Claude review không còn lỗi Critical | Chuyển lỗi Major còn lại thành task, vẫn bắt đầu code 25/12 |
| **CP2** | 31/12 | Đã xong nền tảng + hàng hóa + kho, đang làm bán tại quầy. Đây là lần đầu đo được tốc độ code thật | Thu về **lát cắt demo**: bán tại quầy → đóng ca → doanh số, hoa hồng (giữ PostgreSQL + Spring Boot nếu kịp, không thì dữ liệu giả lập). Phần ca – công – lương trình bày bằng tài liệu + prototype |

Rủi ro chính ghi trong Excel, sheet *Rủi ro*, mã R07: tốc độ code chưa có số đo. Tốc độ 3–4 ngày kế hoạch mỗi ngày mới đo trên việc tài liệu (Day 01 → 05 xong trong 14 → 16/12).

## 4. Những gì để sau 15/01

T044 nhập hàng từ Excel, T059 in tem mã vạch, T077 → T079 báo cáo (RPT-01 → 03, thuộc Mức 2), T080 → T086 nhóm Nên có, T087 dữ liệu demo 1 tháng, T088 → T091 UAT và kiểm tra NFR. Trong Excel các task này để trống cột *Tuần* và *Hạn*, ghi chú "Sau 15/01 (D-043)".

## 5. Thay đổi đã áp dụng

| Nơi | Thay đổi |
|---|---|
| `DECISION_LOG.md` | Thêm D-043; D-003 → "Thay thế bởi D-043" |
| `PROJECT_CONTEXT.md` mục 9 | Mốc mới: Gate 1 24/12, CP2 31/12, Gate 2 12/01, nộp 15/01 |
| `master-plan.md` | Ghi chú ở mục 2, 3 và 8 trỏ về tài liệu này |
| Excel *Tổng quan* | 6 tuần (07/12/2026 → 15/01/2027), hạn chốt 15/01, 40 giờ/tuần |
| Excel *Task theo tuần* | Dời hạn mọi task theo mục 2; thêm T098 → T102; đánh dấu xong T005, T007, T008, T010, T011 (T009 đang làm); sửa T070, T072 bỏ khoản "phạt" (BR-12); T015 đổi 34 → 37 Must |
| Excel *Tính năng* | Thêm PUR-01, PUR-02 (D-031); RPT-04 → Bắt buộc (D-020); cập nhật cột *Tuần dự kiến xong* |
| Excel *Kế hoạch tuần*, *Rủi ro* | Mục tiêu tuần 1 → 6 theo lịch mới; R06 (Tết) đã xử lý; thêm R07 |

Cột *Giờ thực tế* trong Excel vẫn do PO tự ghi. *Giờ ước tính* giữ theo kế hoạch cũ, nên các tuần sẽ hiện vượt 40 giờ. Đó là phần được bù bằng tốc độ làm nhiều task mỗi ngày.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v0.1 | 16/12/2026 | Đề xuất 3 phương án A, B, C | BA (Claude) |
| v1.0 | 16/12/2026 | PO chốt: giữ đủ thứ tự Master Plan, lịch theo ngày thật, nhiều task mỗi ngày, mục tiêu Mức 1 trước 15/01 (D-043) | BA (Claude) |
