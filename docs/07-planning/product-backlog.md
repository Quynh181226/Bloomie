# Bloomie · Product backlog và kế hoạch sprint

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-34 (backlog) + phần đầu DOC-35 (sprint) |
| Phiên bản | v1.0 · 18/12/2026 (làm trước lịch 22/12, task T030) |
| Trạng thái | **Nháp chờ PO duyệt** — story point và sprint là *đề xuất* |
| File đi kèm | [`product-backlog.csv`](product-backlog.csv) — dùng để nhập GitHub Projects khi PO đồng ý |
| Nguồn | [RTM](../03-analysis/RTM.md) (DOC-18), [User story](../03-analysis/user-stories.md) (DOC-15), Excel kế hoạch (sheet "Task theo tuần", T031 → T102), [hla.md](../06-architecture/hla.md) |

Register ghi DOC-34 nằm trên **GitHub Projects**. Tạo issue và project là thao tác đăng lên GitHub, nên bản này chỉ chuẩn bị dữ liệu; **chưa tạo gì trên GitHub** cho tới khi PO đồng ý (mục 6).

## 1. Kế hoạch 3 sprint

![Hình 50 — Kế hoạch 3 sprint tới Gate 2](images/fig-50-sprint-plan.svg)

| Sprint | Ngày | Mục tiêu sprint | SP đề xuất | Mốc |
|---|---|---|---:|---|
| S1 | 25 → 31/12/2026 | Dựng nền kỹ thuật (gateway, 5 service, DB, xác thực); đăng nhập, phân quyền, cài đặt, nhân viên, hàng hóa, tồn | 78 | **CP2 31/12** đo tốc độ |
| S2 | 01 → 07/01/2027 | Bán tại quầy đủ luồng (SD-01), ca thu ngân (SD-03), lịch ca, chấm công máy quầy (SD-02) | 84 | — |
| S3 | 08 → 12/01/2027 | Chốt công, lương (SD-04), phiếu lương app, thông báo, dashboard, seed + deploy demo | 54 | **Gate 2 12/01** |

Sprint lấy theo **hạn task trong Excel kế hoạch**: story thuộc sprint chứa hạn task muộn nhất của nó. S2 nặng nhất (bán quầy + chấm công). Sau CP2, chia tốc độ thật (SP / ngày) để xem S2, S3 có vừa không; không vừa thì hạ US-SYS-04 (thông báo) và US-RPT-01 xuống bản rút gọn trước.

**Story point (đề xuất):** ước lượng tương đối theo số FR, số AC và giờ trong Excel, làm tròn lên bậc 2-3-5-8-13. Chỉ dùng để so các story với nhau; PO có thể sửa trực tiếp trong CSV.

## 2. Epic

Mỗi epic là một nhóm chức năng (khớp phân hệ M01 → M14, DOC-24). E00 là việc nền kỹ thuật không có story nghiệp vụ.

| Epic | Story Mức 1 | SP Mức 1 | Story Mức 2 | SP Mức 2 |
|---|---:|---:|---:|---:|
| E00 Nền kỹ thuật | 7 | 36 | 0 | 0 |
| E01 Nền tảng | 4 | 26 | 0 | 0 |
| E02 Nhân sự | 1 | 8 | 0 | 0 |
| E03 Hàng hóa | 3 | 18 | 0 | 0 |
| E04 Mua hàng | 0 | 0 | 2 | 10 |
| E05 Kho | 1 | 5 | 2 | 8 |
| E06 Khách hàng | 0 | 0 | 1 | 5 |
| E07 Bán tại quầy | 4 | 29 | 0 | 0 |
| E08 Đơn online | 0 | 0 | 2 | 10 |
| E09 Ca thu ngân | 1 | 13 | 0 | 0 |
| E10 Lịch ca | 3 | 16 | 0 | 0 |
| E11 Chấm công | 4 | 34 | 0 | 0 |
| E12 Việc theo ca | 0 | 0 | 2 | 10 |
| E13 Lương | 3 | 23 | 1 | 3 |
| E14 Báo cáo | 1 | 8 | 2 | 7 |

## 3. Backlog theo thứ tự ưu tiên

Thứ tự: sprint → việc nền trước → epic. Mức 2 xếp sau 15/01 (D-043).

| Mã | Epic | Tiêu đề | Mức | SP | Sprint | Task Excel |
|---|---|---|---:|---:|---|---|
| EN-01 | E00 Nền kỹ thuật | Repo, CI GitHub Actions, khung gateway + 5 service + app Expo | 1 | 5 | S1 | T031 |
| EN-02 | E00 Nền kỹ thuật | PostgreSQL 5 schema + Flyway migration theo ERD (ADR-004) | 1 | 5 | S1 | T032 |
| EN-03 | E00 Nền kỹ thuật | Thư viện chung: outbox, processed_event, correlation id (ADR-003) | 1 | 5 | S1 | — |
| EN-04 | E00 Nền kỹ thuật | Xác thực JWT + token máy quầy + PIN ở gateway (ADR-005) | 1 | 8 | S1 | T033, T034 |
| EN-05 | E00 Nền kỹ thuật | App: điều hướng 3 nhóm route + trang chủ khung (ADR-001) | 1 | 3 | S1 | T039 |
| US-SYS-01 | E01 Nền tảng | Đăng nhập, đổi / quên mật khẩu | 1 | 8 | S1 | T033, T035 |
| US-SYS-02 | E01 Nền tảng | Vai trò và phân quyền theo chi nhánh | 1 | 5 | S1 | T034 |
| US-SYS-03 | E01 Nền tảng | Cửa hàng, chi nhánh, cài đặt chung | 1 | 8 | S1 | T036 |
| US-HR-01 | E02 Nhân sự | Hồ sơ nhân viên | 1 | 8 | S1 | T037 |
| US-PRD-01 | E03 Hàng hóa | Nhóm hàng, thương hiệu | 1 | 5 | S1 | T038 |
| US-PRD-02 | E03 Hàng hóa | Sản phẩm có biến thể size / màu | 1 | 8 | S1 | T041, T042 |
| US-PRD-03 | E03 Hàng hóa | Mỹ phẩm theo lô + hạn sử dụng | 1 | 5 | S1 | T043 |
| US-INV-02 | E05 Kho | Tồn theo biến thể / lô, tồn thực và khả dụng | 1 | 5 | S1 | T046 |
| US-POS-01 | E07 Bán tại quầy | Màn bán tại quầy | 1 | 13 | S2 | T049, T050, T052 |
| US-POS-02 | E07 Bán tại quầy | Giảm giá, duyệt khi vượt ngưỡng | 1 | 5 | S2 | T053 |
| US-POS-03 | E07 Bán tại quầy | Thanh toán và in hóa đơn | 1 | 8 | S2 | T054 |
| US-POS-04 | E07 Bán tại quầy | Gắn nhân viên tư vấn | 1 | 3 | S2 | T051 |
| US-CSH-01 | E09 Ca thu ngân | Mở / đóng ca thu ngân, kiểm tra lệch két | 1 | 13 | S2 | T055 |
| US-SHF-01 | E10 Lịch ca | Danh mục ca mẫu | 1 | 3 | S2 | T060 |
| US-SHF-02 | E10 Lịch ca | Xếp ca tuần | 1 | 8 | S2 | T061 |
| US-SHF-03 | E10 Lịch ca | Đăng ký ca rảnh, xem lịch (app) | 1 | 5 | S2 | T062 |
| US-ATT-01 | E11 Chấm công | Vào / ra ca tại máy quầy | 1 | 13 | S2 | T064 |
| US-ATT-02 | E11 Chấm công | Tính đi muộn, về sớm, giờ công | 1 | 8 | S2 | T065 |
| US-ATT-03 | E11 Chấm công | Yêu cầu chỉnh công | 1 | 5 | S2 | T066 |
| EN-06 | E00 Nền kỹ thuật | Seed dữ liệu giả lập 1 tháng | 1 | 5 | S3 | T087 |
| EN-07 | E00 Nền kỹ thuật | Deploy demo + build app | 1 | 5 | S3 | T092 |
| US-SYS-04 | E01 Nền tảng | Thông báo đẩy | 1 | 5 | S3 | T063, T075 |
| US-ATT-05 | E11 Chấm công | Bảng công tháng, chốt công | 1 | 8 | S3 | T067 |
| US-PAY-01 | E13 Lương | Chính sách lương | 1 | 5 | S3 | T070 |
| US-PAY-03 | E13 Lương | Tính, duyệt và khóa bảng lương | 1 | 13 | S3 | T072, T073, T076 |
| US-PAY-04 | E13 Lương | Phiếu lương trên app | 1 | 5 | S3 | T074 |
| US-RPT-01 | E14 Báo cáo | Dashboard bán hàng | 1 | 8 | S3 | T077 |
| US-PUR-01 | E04 Mua hàng | Đặt hàng nhà cung cấp | 2 | 5 | Sau 15/01 | T100 |
| US-PUR-02 | E04 Mua hàng | Nhận hàng theo đơn đặt | 2 | 5 | Sau 15/01 | T101 |
| US-INV-01 | E05 Kho | Phiếu nhập hàng (xác nhận, giá vốn) | 2 | 5 | Sau 15/01 | T045 |
| US-INV-03 | E05 Kho | Cảnh báo sắp hết hàng, lô cận hạn | 2 | 3 | Sau 15/01 | T047 |
| US-CUS-01 | E06 Khách hàng | Khách hàng, lịch sử mua | 2 | 5 | Sau 15/01 | T048 |
| US-ORD-01 | E08 Đơn online | Tạo đơn online, giữ tồn | 2 | 5 | Sau 15/01 | T056 |
| US-ORD-02 | E08 Đơn online | Trạng thái đơn online | 2 | 5 | Sau 15/01 | T057 |
| US-TSK-01 | E12 Việc theo ca | Giao việc theo tuần cho từng người | 2 | 5 | Sau 15/01 | T068 |
| US-TSK-02 | E12 Việc theo ca | Giao thêm, sửa và xử lý việc dở | 2 | 5 | Sau 15/01 | T069 |
| US-PAY-02 | E13 Lương | Tạm ứng | 2 | 3 | Sau 15/01 | T071 |
| US-RPT-02 | E14 Báo cáo | Doanh số theo nhân viên, chi phí lương | 2 | 5 | Sau 15/01 | T078 |
| US-RPT-04 | E14 Báo cáo | Dashboard rút gọn trên app chủ | 2 | 2 | Sau 15/01 | — |

## 4. Lệch giữa Excel và phạm vi Mức 1 (cần PO quyết)

Excel kế hoạch đang có hạn trước Gate 2 cho **10 story Mức 2** (56 giờ). Ngược lại, US-RPT-01 (Mức 1) có task T077 nhưng **chưa có ngày**.

| Story Mức 2 | Tiêu đề | Task | Sprint theo Excel | Giờ |
|---|---|---|---|---:|
| US-PUR-01 | Đặt hàng nhà cung cấp | T100 | S1 | 5 |
| US-PUR-02 | Nhận hàng theo đơn đặt | T101 | S1 | 7 |
| US-INV-01 | Phiếu nhập hàng (xác nhận, giá vốn) | T045 | S1 | 8 |
| US-INV-03 | Cảnh báo sắp hết hàng, lô cận hạn | T047 | S1 | 3 |
| US-CUS-01 | Khách hàng, lịch sử mua | T048 | S1 | 3 |
| US-ORD-01 | Tạo đơn online, giữ tồn | T056 | S2 | 8 |
| US-ORD-02 | Trạng thái đơn online | T057 | S2 | 6 |
| US-TSK-01 | Giao việc theo tuần cho từng người | T068 | S3 | 6 |
| US-TSK-02 | Giao thêm, sửa và xử lý việc dở | T069 | S3 | 6 |
| US-PAY-02 | Tạm ứng | T071 | S3 | 4 |

**PO-25:** Chuyển 10 story trên sang sau 15/01 và đặt T077 vào S3 (10 → 11/01)? *Đề xuất:* có. Lý do: D-043 chốt mục tiêu đến 15/01 là Mức 1; S2 đã 84 SP. Nếu tốc độ ở CP2 tốt, kéo lại từng story vào S3 theo thứ tự CUS-01, INV-03, ORD-01. Nếu PO đồng ý, AI cập nhật cột "Hạn hoàn thành" trong Excel.

## 5. Definition of Ready / Done (tóm tắt — chi tiết DOC-36)

- **Ready:** story có AC (DOC-15), FR (SRS), màn hình (sitemap); thiết kế màn đã có (Stitch / Figma) nếu story có giao diện; API của story có trong [openapi.yaml](../06-architecture/openapi.yaml).
- **Done:** mọi AC Mức 1 có test tự động (NFR-14); review code; CI xanh; RTM cập nhật mã test; chạy được trên web máy quầy / app như sitemap; không còn lỗi mức Cao.

## 6. Khi đưa lên GitHub Projects

Chờ PO trả lời hai câu:

1. Tạo issue + Project trong repo nào (repo hiện tại hay repo code riêng)?
2. Có cho AI chạy `gh` để tạo **44 issue** (25 story Mức 1, 12 Mức 2, 7 việc nền), 15 nhãn epic + nhãn `muc-1` / `muc-2`, 3 milestone S1 → S3 và một Project dạng bảng không?

Dữ liệu sẵn ở `product-backlog.csv` (cột Nhãn ngăn bằng dấu `;`). Có thể tự nhập tay vào GitHub Projects từ CSV nếu PO muốn tự làm.
