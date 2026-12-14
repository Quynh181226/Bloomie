# 01 – Project Initiation (Ngày 1)

**Chủ đề:** Xác định bài toán dự án AgriCoop · **Phiên bản:** v0.2 · **Cập nhật:** 10/12/2026 · **Giai đoạn:** Week 1 – Business Discovery

## Mô hình vận hành (đã điều chỉnh ở v0.2) [QĐ]

> HTX là trung tâm quản lý và điều phối. **Nhân viên HTX trực tiếp vận hành hệ thống.** Nông dân cung cấp thông tin sản xuất, **không bắt buộc có tài khoản**.

Mọi nội dung nghiệp vụ vẫn là **giả thuyết [GĐ]** cho đến khi khảo sát xác minh.

## Deliverables – 3/3 (v0.2)

- [x] [AC-DOC-001_Project-Overview.md](AC-DOC-001_Project-Overview.md) – v0.2
- [x] [AC-DOC-002_Problem-Statement.md](AC-DOC-002_Problem-Statement.md) – v0.2
- [x] [AC-DOC-003_Project-Charter.md](AC-DOC-003_Project-Charter.md) – v0.2

## Thay đổi v0.1 → v0.2 (CR-001)

| Tài liệu | Thay đổi chính |
|---|---|
| AC-DOC-001 | Người dùng: thêm **Cooperative Staff**, Farmer không bắt buộc tài khoản; sơ đồ mô hình vận hành mới; BP-07, BP-08; BO-07, BO-08; OQ-06→OQ-09 |
| AC-DOC-002 | As-Is viết lại (nông dân → nhân viên HTX tiếp nhận); BP-02, BP-04 viết lại; **thêm BP-07, BP-08**; RC-06, RC-07; ưu tiên chấm lại; giải pháp "HTX vận hành" |
| AC-DOC-003 | Stakeholder (thêm S16, Farmer không bắt buộc tài khoản); phạm vi M06, M07; OS-10, OS-11; ASM-06 sửa, ASM-13→16; CON-10, CON-11; R11 sửa, R13→R16; điều chỉnh kế hoạch BA ngày 2–15; CR-001 |
| README | Cập nhật checklist, phiên bản, trạng thái |

**Không thay đổi:** tên và định hướng AgriCoop, công nghệ, kiến trúc multi-tenant, quản lý thành viên / vùng trồng / mùa vụ, mục tiêu chi phí – sản lượng – báo cáo, định hướng AI.

## Checklist nghiệm thu – 10/10

| # | Hạng mục | Kết quả | Vị trí |
|---|---|---|---|
| 1 | Hiểu mô hình dự án AgriCoop | ✅ | 001 §1 |
| 2 | Bối cảnh kinh doanh & As-Is | ✅ | 001 §2, 002 §3 |
| 3 | 8 vấn đề nghiệp vụ BP-01→BP-08 | ✅ | 002 §4 |
| 4 | Nguyên nhân, tác động giả định | ✅ | 002 §4, 6, 7 |
| 5 | Project Overview | ✅ v0.2 | AC-DOC-001 |
| 6 | Problem Statement | ✅ v0.2 | AC-DOC-002 |
| 7 | Project Charter | ✅ v0.2 | AC-DOC-003 |
| 8 | In Scope / Out of Scope | ✅ | 003 §4 |
| 9 | Giả định, ràng buộc, rủi ro | ✅ ASM-01→16, CON-01→11, R01→R16 | 003 §10–12 |
| 10 | Nhất quán giữa 3 tài liệu | ✅ bảng dưới | – |

## Kiểm tra nhất quán

| Mục | 001 | 002 | 003 |
|---|---|---|---|
| Mô hình vận hành HTX-trung tâm | ✅ | ✅ | ✅ |
| Danh sách BP-01→BP-08 | ✅ | ✅ | ✅ |
| BO-01→BO-08 ánh xạ BP | ✅ | – | ✅ |
| Module M01→M13 và phase | ✅ | ✅ | ✅ |
| Vai trò: Staff có tài khoản; Farmer không bắt buộc | ✅ | ✅ | ✅ |
| ASM-xx / OQ-xx tham chiếu tồn tại | ✅ | ✅ | ✅ |

## 4 quyết định nghiệp vụ chưa chốt (đưa vào Discovery)

| Mã | Câu hỏi | Giả định tạm |
|---|---|---|
| OQ-06 | Nhân viên nhập liệu chuyên trách hay kỹ thuật kiêm nhiệm? | Vai trò tách biệt; một người có thể kiêm |
| OQ-07 | Nông dân có tài khoản chỉ-xem không? | Không cấp ở MVP (chờ quyết định) |
| OQ-08 | Dữ liệu nào nhân viên tự nhập, dữ liệu nào cần kỹ thuật xác minh? | Chỉ xác minh có chọn lọc (ASM-16) |
| OQ-09 | Khi nông dân báo qua điện thoại / Zalo / trực tiếp, HTX ghi nhận và chịu trách nhiệm thế nào? | Nhân viên HTX tiếp nhận và nhập (ASM-13) |

## Mã định danh

| Tiền tố | Ý nghĩa | Tại |
|---|---|---|
| BP | Business Problem | 002 |
| BO / TO | Business / Technical Objective | 001, 003 |
| M | Module | 001 §7 |
| ASM | Assumption | 003 §10 |
| CON | Constraint | 003 §11 |
| R | Risk | 003 §12 |
| RC | Root Cause | 002 §7 |
| OQ | Open Question | 001 §11 |
| OS | Out of Scope | 003 §4.2 |
| CR | Change Request | 003 §14 |

## Bước tiếp theo

**Ngày 2 – Stakeholder Register mới:** phân biệt stakeholder và system user (gồm nhân viên HTX), sau đó Ngày 3 Persona & User Needs, Ngày 4 Interview Questions (có câu hỏi về tiếp nhận và nhập liệu hộ), Ngày 5 tổng hợp và xác minh mô hình.
