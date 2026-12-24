# Bloomie · Product backlog và kế hoạch sprint

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-34 (backlog) + phần đầu DOC-35 (sprint) |
| Phiên bản | v2.0 · 24/12/2026 (D-064 → D-075) |
| Trạng thái | **PO duyệt 24/12/2026 (D-075).** Story point là ước lượng, đo lại ở CP2 31/12 |
| File đi kèm | [`product-backlog.csv`](product-backlog.csv) — dùng để đưa lên Jira và GitHub Projects |
| Nguồn | [RTM](../03-analysis/RTM.md) (DOC-18), [User story](../03-analysis/user-stories.md) (DOC-15), Excel kế hoạch (sheet "Task theo tuần", T031 → T102), [hla.md](../06-architecture/hla.md) |

PO chọn đưa danh sách việc lên **cả Jira và GitHub Projects**, dùng thử rồi giữ một (D-075). Đến 24/12/2026 chưa tạo mục nào trên hai nơi đó (mục 6).

## 1. Kế hoạch 3 sprint

![Hình 50 — Kế hoạch 3 sprint tới Gate 2](images/fig-50-sprint-plan.svg)

| Sprint | Ngày | Mục tiêu sprint | Số mục | SP | Mốc |
|---|---|---|---:|---:|---|
| S1 | 25 → 31/12/2026 | Dựng nền kỹ thuật; đăng nhập, quyền, cài đặt 3 cửa hàng và kho tổng, nhân viên, hàng hóa, đặt và nhận hàng, tồn, khách hàng | 18 | 101 | **CP2 31/12** đo tốc độ |
| S2 | 01 → 07/01/2027 | Bán tại quầy, đổi trả, ca thu ngân, Tổng quan, đơn website, lịch ca, chấm công; bắt đầu trang hàng của website | 15 | 118 | — |
| S3 | 08 → 12/01/2027 | Chốt công, lương, phiếu lương, giao việc, thông báo; phần còn lại của website; dữ liệu mẫu và đưa bản chạy thử lên mạng | 18 | 101 | **Gate 2 12/01** |

Sprint lấy theo **hạn task trong Excel kế hoạch**: story thuộc sprint chứa hạn task muộn nhất của nó, trừ US-WEB-01 xong ở 06/01. Ngày của website là đề xuất (T103 → T108), khớp với lịch từng màn ở [frontend/README.md](../../frontend/README.md).

**Rủi ro:** cả ba sprint đều nặng hơn bản v1.0 vì giữ nguyên lịch (D-064) và thêm website (D-074). Tối 31/12 so số điểm làm được với 101 điểm của S1. Nếu thiếu nhiều thì hỏi PO bỏ hoặc lùi phần nào, không tự cắt.

**Story point:** ước lượng tương đối theo số FR, số AC và giờ trong Excel, theo bậc 2-3-5-8-13. Chỉ dùng để so các story với nhau.

## 2. Epic

Mỗi epic là một nhóm chức năng (khớp phân hệ M01 → M16, DOC-24). E00 là việc nền kỹ thuật không có story nghiệp vụ.

| Epic | Mức 1 | SP | Mức 2 | SP | Website, đổi trả | SP |
|---|---:|---:|---:|---:|---:|---:|
| E00 Nền kỹ thuật | 7 | 36 | 0 | 0 | 0 | 0 |
| E01 Nền tảng | 4 | 26 | 0 | 0 | 0 | 0 |
| E02 Nhân sự | 1 | 8 | 0 | 0 | 0 | 0 |
| E03 Hàng hóa | 3 | 18 | 0 | 0 | 0 | 0 |
| E04 Mua hàng | 0 | 0 | 2 | 10 | 0 | 0 |
| E05 Kho | 1 | 5 | 2 | 8 | 0 | 0 |
| E06 Khách hàng | 0 | 0 | 1 | 5 | 0 | 0 |
| E07 Bán tại quầy | 4 | 29 | 0 | 0 | 1 | 8 |
| E08 Đơn website | 0 | 0 | 1 | 5 | 0 | 0 |
| E09 Ca thu ngân | 1 | 13 | 0 | 0 | 0 | 0 |
| E10 Lịch ca | 3 | 16 | 0 | 0 | 0 | 0 |
| E11 Chấm công | 4 | 34 | 0 | 0 | 0 | 0 |
| E12 Công việc | 0 | 0 | 2 | 10 | 0 | 0 |
| E13 Lương | 3 | 23 | 1 | 3 | 0 | 0 |
| E14 Báo cáo | 1 | 8 | 2 | 7 | 0 | 0 |
| E16 Website | 0 | 0 | 0 | 0 | 9 | 55 |

## 3. Backlog theo thứ tự ưu tiên

Thứ tự: sprint → việc nền trước → epic. Mức 2 vẫn làm trước Gate 2 theo lịch Excel (D-064).

| Mã | Epic | Tiêu đề | Mức | SP | Sprint | Task Excel | Jira |
|---|---|---|---:|---:|---|---|---|
| EN-01 | E00 Nền kỹ thuật | Repo, CI GitHub Actions, khung gateway + 5 service + app Expo | 1 | 5 | S1 | T031 | `BLM-2` |
| EN-02 | E00 Nền kỹ thuật | PostgreSQL 5 schema + Flyway migration theo ERD (ADR-004) | 1 | 5 | S1 | T032 | `BLM-3` |
| EN-03 | E00 Nền kỹ thuật | Thư viện chung: outbox, processed_event, correlation id (ADR-003) | 1 | 5 | S1 | — | `BLM-4` |
| EN-04 | E00 Nền kỹ thuật | Xác thực JWT + token máy quầy + PIN ở gateway (ADR-005) | 1 | 8 | S1 | T033, T034 | `BLM-5` |
| EN-05 | E00 Nền kỹ thuật | App: điều hướng 3 nhóm route + trang chủ khung (ADR-001) | 1 | 3 | S1 | T039 | `BLM-6` |
| US-SYS-01 | E01 Nền tảng | Đăng nhập, đổi / quên mật khẩu | 1 | 8 | S1 | T033, T035 | `BLM-7` |
| US-SYS-02 | E01 Nền tảng | Vai trò và phân quyền theo chi nhánh | 1 | 5 | S1 | T034 | `BLM-8` |
| US-SYS-03 | E01 Nền tảng | Cửa hàng, chi nhánh, cài đặt chung | 1 | 8 | S1 | T036 | `BLM-9` |
| US-HR-01 | E02 Nhân sự | Hồ sơ nhân viên | 1 | 8 | S1 | T037 | `BLM-10` |
| US-PRD-01 | E03 Hàng hóa | Nhóm hàng, thương hiệu | 1 | 5 | S1 | T038 | `BLM-11` |
| US-PRD-02 | E03 Hàng hóa | Sản phẩm có biến thể size / màu | 1 | 8 | S1 | T041, T042 | `BLM-12` |
| US-PRD-03 | E03 Hàng hóa | Mỹ phẩm theo lô + hạn sử dụng | 1 | 5 | S1 | T043 | `BLM-13` |
| US-PUR-01 | E04 Mua hàng | Đặt hàng nhà cung cấp | 2 | 5 | S1 | T100 | `BLM-14` |
| US-PUR-02 | E04 Mua hàng | Nhận hàng theo đơn đặt | 2 | 5 | S1 | T101 | `BLM-15` |
| US-INV-01 | E05 Kho | Phiếu nhập hàng (xác nhận, giá vốn) | 2 | 5 | S1 | T045 | `BLM-16` |
| US-INV-02 | E05 Kho | Tồn theo biến thể / lô, tồn thực và khả dụng | 1 | 5 | S1 | T046 | `BLM-17` |
| US-INV-03 | E05 Kho | Cảnh báo sắp hết hàng, lô cận hạn | 2 | 3 | S1 | T047 | `BLM-18` |
| US-CUS-01 | E06 Khách hàng | Khách hàng, lịch sử mua | 2 | 5 | S1 | T048 | `BLM-19` |
| US-POS-01 | E07 Bán tại quầy | Màn bán tại quầy | 1 | 13 | S2 | T049, T050, T052 | `BLM-20` |
| US-POS-02 | E07 Bán tại quầy | Giảm giá, duyệt khi vượt ngưỡng | 1 | 5 | S2 | T053 | `BLM-21` |
| US-POS-03 | E07 Bán tại quầy | Thanh toán và in hóa đơn | 1 | 8 | S2 | T054 | `BLM-22` |
| US-POS-04 | E07 Bán tại quầy | Gắn nhân viên tư vấn | 1 | 3 | S2 | T051 | `BLM-23` |
| US-POS-05 | E07 Bán tại quầy | Đổi trả tại quầy | Website | 8 | S2 | T080 | `BLM-24` |
| US-ORD-02 | E08 Đơn website | Xử lý đơn website ở kho tổng | 2 | 5 | S2 | T057 | `BLM-25` |
| US-CSH-01 | E09 Ca thu ngân | Mở / đóng ca thu ngân, kiểm tra lệch két | 1 | 13 | S2 | T055 | `BLM-26` |
| US-SHF-01 | E10 Lịch ca | Danh mục ca mẫu | 1 | 3 | S2 | T060 | `BLM-27` |
| US-SHF-02 | E10 Lịch ca | Xếp ca tuần | 1 | 8 | S2 | T061 | `BLM-28` |
| US-SHF-03 | E10 Lịch ca | Đăng ký ca rảnh, xem lịch (app) | 1 | 5 | S2 | T062 | `BLM-29` |
| US-ATT-01 | E11 Chấm công | Vào / ra ca tại máy quầy | 1 | 13 | S2 | T064 | `BLM-30` |
| US-ATT-02 | E11 Chấm công | Tính đi muộn, về sớm, giờ công | 1 | 8 | S2 | T065 | `BLM-31` |
| US-ATT-03 | E11 Chấm công | Yêu cầu chỉnh công | 1 | 5 | S2 | T066 | `BLM-32` |
| US-RPT-01 | E14 Báo cáo | Dashboard bán hàng | 1 | 8 | S2 | T077 | `BLM-33` |
| US-WEB-01 | E16 Website | Xem và tìm hàng | Website | 13 | S2 | T103, T104 | `BLM-34` |
| EN-06 | E00 Nền kỹ thuật | Seed dữ liệu giả lập 1 tháng | 1 | 5 | S3 | T087 | `BLM-35` |
| EN-07 | E00 Nền kỹ thuật | Deploy demo + build app | 1 | 5 | S3 | T092 | `BLM-36` |
| US-SYS-04 | E01 Nền tảng | Thông báo đẩy | 1 | 5 | S3 | T063, T075 | `BLM-37` |
| US-ATT-05 | E11 Chấm công | Bảng công tháng, chốt công | 1 | 8 | S3 | T067 | `BLM-1` |
| US-TSK-01 | E12 Công việc | Giao việc theo tuần cho từng người | 2 | 5 | S3 | T068 | `BLM-38` |
| US-TSK-02 | E12 Công việc | Giao thêm, sửa và xử lý việc dở | 2 | 5 | S3 | T069 | `BLM-39` |
| US-PAY-01 | E13 Lương | Chính sách lương | 1 | 5 | S3 | T070 | `BLM-40` |
| US-PAY-02 | E13 Lương | Tạm ứng | 2 | 3 | S3 | T071 | `BLM-41` |
| US-PAY-03 | E13 Lương | Tính, duyệt và khóa bảng lương | 1 | 13 | S3 | T072, T073, T076 | `BLM-42` |
| US-PAY-04 | E13 Lương | Phiếu lương trên app | 1 | 5 | S3 | T074 | `BLM-43` |
| US-WEB-02 | E16 Website | Giỏ hàng và đặt hàng | Website | 8 | S3 | T105 | `BLM-44` |
| US-WEB-03 | E16 Website | Trả bằng chuyển khoản | Website | 5 | S3 | T105 | `BLM-45` |
| US-WEB-04 | E16 Website | Theo dõi và hủy đơn | Website | 3 | S3 | T105 | `BLM-46` |
| US-WEB-05 | E16 Website | Tài khoản khách | Website | 5 | S3 | T106 | `BLM-47` |
| US-WEB-06 | E16 Website | Yêu cầu đổi trả | Website | 5 | S3 | T107 | `BLM-48` |
| US-WEB-07 | E16 Website | Đánh giá sản phẩm | Website | 3 | S3 | T107 | `BLM-49` |
| US-WEB-08 | E16 Website | Đặt lịch tư vấn | Website | 5 | S3 | T108 | `BLM-50` |
| US-WEB-09 | E16 Website | Vận hành website | Website | 8 | S3 | T107, T108 | `BLM-51` |
| US-RPT-02 | E14 Báo cáo | Doanh số theo nhân viên, chi phí lương | 2 | 5 | Sau 15/01 | T078 | `BLM-52` |
| US-RPT-04 | E14 Báo cáo | Dashboard rút gọn trên app chủ | 2 | 2 | Sau 15/01 | — | `BLM-53` |

## 4. Thay đổi so với bản v1.0

| Thay đổi | Vì sao |
|---|---|
| Bỏ US-ORD-01 và T056 | Không nhập đơn Facebook, Zalo (D-066) |
| US-ORD-02 (T057) làm cho đơn website | Kho tổng xử lý đơn website ở W-20 |
| T077 Tổng quan có hạn 03/01 | Trước đó Mức 1 mà chưa có ngày (PO-25, D-074) |
| T080 Đổi trả có hạn 03/01 | Thay chỗ đơn Facebook, Zalo (D-074) |
| Thêm US-WEB-01 → US-WEB-09, T103 → T108 | Code đủ website trước 15/01 (D-074) |
| 9 story Mức 2 còn lại nằm trong S1 → S3 | PO giữ nguyên lịch Excel (D-064) |

Hai story chưa có ngày: US-RPT-02 (T078) và US-RPT-04.

## 5. Definition of Ready / Done (tóm tắt — chi tiết DOC-36)

- **Ready:** story có AC (DOC-15), FR (SRS), màn hình (sitemap); thiết kế màn đã có (Stitch / Figma) nếu story có giao diện; API của story có trong [openapi.yaml](../06-architecture/openapi.yaml).
- **Done:** mọi AC Mức 1 có test tự động (NFR-14); review code; CI xanh; RTM cập nhật mã test; chạy được trên web máy quầy / app như sitemap; không còn lỗi mức Cao.

## 6. Khi đưa lên Jira và GitHub Projects

- Nơi tạo: repo hiện tại `Quynh181226/Bloomie` cho GitHub, dự án Bloomie (`BLM`) cho Jira.
- Số mục: **53** (25 story Mức 1, 11 Mức 2, 10 website và đổi trả, 7 việc nền), nhãn theo cột Nhãn trong CSV, 3 mốc S1 → S3.
- **Jira: đã tạo đủ 53 thẻ ngày 24/12/2026** (`BLM-1` → `BLM-53`), mã từng thẻ ở mục 3. 51 thẻ đã xếp vào 3 sprint (18, 15, 18), chưa bấm bắt đầu sprint nào; `BLM-52`, `BLM-53` ở backlog, làm sau 15/01. Điểm ghi trong nội dung thẻ.
- **GitHub: chưa tạo.**
- PO cần cấp thêm quyền Project cho GitHub.
- Repo là công khai, nên mỗi mục chỉ ghi nội dung công việc, không ghi thông tin cá nhân.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 18/12/2026 | 44 mục, 3 sprint | PO |
| v2.0 | 24/12/2026 | Theo D-064 → D-075: bỏ US-ORD-01, thêm đổi trả và 9 story website, T077 và T080 có ngày; 53 mục | PO |
| v2.1 | 24/12/2026 | Thêm mã thẻ Jira cho 53 mục | PO |
