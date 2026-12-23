# Bloomie · Ma trận truy vết yêu cầu (RTM) v1

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-18 |
| Phiên bản | v1.2 · 23/12/2026 (theo D-061 → D-063) |
| Trạng thái | Nháp chờ PO duyệt |
| File chính | [`RTM.xlsx`](RTM.xlsx) — file này chỉ là bản tóm tắt để đọc nhanh |
| Nguồn | [BRD](BRD.md) (DOC-11), [Use case](use-case-diagram.md) (DOC-13), [User story](user-stories.md) (DOC-15), [SRS](SRS.md) (DOC-17), [Sitemap](../04-ui-ux/sitemap.md) (DOC-19), [Business rules](business-rules.md), [State machine](../05-system/state-machines.md) (DOC-26), kịch bản kiểm thử T01 → T08 trong DOC-09 |

RTM không thêm yêu cầu mới. Mọi dòng được đếm tự động từ các tài liệu nguồn ở trên. Khi một story, FR hoặc màn hình thay đổi, sinh lại RTM thay vì sửa tay từng ô, để hai bên không lệch nhau.

## 1. Chuỗi truy vết

![Hình 44 — Chuỗi truy vết và độ phủ yêu cầu](images/fig-44-rtm-coverage.svg)

Một dòng RTM đi theo chuỗi:

**BRQ** (nhu cầu nghiệp vụ trong BRD) → **Chức năng** (mã trong Module Catalog) → **User story** + số AC → **Use case** → **BR** (quy tắc nghiệp vụ) → **FR** (SRS) → **Màn hình** (sitemap) → **State machine** → **Kịch bản kiểm thử**.

| Tầng | Số lượng | Mức 1 | Mức 2 |
|---|---:|---:|---:|
| BRQ | 13 | — | — |
| User story | 37 | 25 | 12 |
| Tiêu chí nghiệm thu (AC) | 142 | 99 | 43 |
| Yêu cầu chức năng (FR) | 107 | 86 | 21 |
| Màn hình | 47 | 32 | 15 |
| Story có kịch bản DOC-09 | 18 | 12 | 6 |

## 2. Kết quả kiểm tra lỗ hổng

| Kiểm tra | Kết quả |
|---|---|
| Story không có BRQ | 0 |
| Story không có use case | 0 |
| Story không có FR | 0 |
| Story không có màn hình | 0 |
| FR không về được story nào | 0 (28 FR dẫn xuất, ghi rõ story nguồn ở sheet "FR → US") |
| BR (Must) không có story hoặc FR | 0 (BR-05, BR-37, BR-38 thuộc POS-05 Should, chưa gắn) |
| **Story Mức 1 chưa có kịch bản kiểm thử** | **13 / 25** |

13 story Mức 1 chưa có kịch bản kiểm thử: US-SYS-01 → US-SYS-04, US-HR-01, US-PRD-01, US-PRD-02, US-INV-02, US-POS-04, US-SHF-01, US-SHF-03, US-PAY-01, US-RPT-01.

Đây không phải lỗi phân tích: kịch bản T01 → T08 trong DOC-09 chỉ phủ 8 quy trình lõi. Khi viết bộ test case (giai đoạn kiểm thử), mỗi story trên cần ít nhất một test case lấy từ AC của chính nó, và RTM sẽ có thêm cột mã test case.

## 3. Các sheet trong RTM.xlsx

| Sheet | Dùng để |
|---|---|
| Hướng dẫn | Đọc cột, màu và cách sinh lại |
| RTM | 1 dòng = 1 story; lọc theo Mức, nhóm chức năng, BRQ. Dòng Mức 1 tô cam |
| FR → US | 107 FR: Mức, story nguồn, BR liên quan, FR dẫn xuất |
| Màn hình | 47 màn W-xx / M-xx ↔ chức năng ↔ story (chưa gồm website D-057) |
| BR → yêu cầu | 40 BR (BR-01 → BR-40): mỗi BR nằm ở story / FR nào |
| Độ phủ | Bảng đếm như mục 2 |

## 4. Cách dùng khi làm tiếp

- **Thiết kế màn hình (T020 → T025):** lọc sheet "Màn hình" theo Mức 1 để biết đúng 32 màn cần vẽ và story nào phải thỏa.
- **Lập backlog (T030):** mỗi story ở sheet RTM là một mục backlog; FR và AC đi kèm là phần "Definition of Done" của mục đó.
- **Khi PO đổi quyết định:** sửa tài liệu nguồn trước, sau đó sinh lại RTM. Dòng nào đổi Mức hoặc mất liên kết sẽ hiện ở sheet "Độ phủ".

## 5. Giới hạn

- RTM v1 dừng ở mức story / FR / màn hình. Cột API và test case sẽ thêm khi có DOC-30 (API) và bộ test case.
- Số AC Mức 1 / Mức 2 đếm theo Mức của story chứa AC.
- Bộ sinh RTM hiện là script làm việc của AI, chưa đưa vào repo. Nếu PO muốn sinh lại được về sau, có thể đưa script vào `tools/` (cần PO đồng ý vì repo đang chỉ có tài liệu).

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Người soạn |
|---|---|---|---|
| v1.0 | 18/12/2026 | Bản đầu: 122 AC, 103 FR, 47 màn, BR-01 → BR-33 | BA (Claude) |
| v1.1 | 22/12/2026 | Sinh lại theo D-050 → D-056: 139 AC, 106 FR, thêm BR-34 → BR-36. Đổi nhiều nhất ở US-CSH-01 (kiểm tra lệch két), US-TSK-01, US-TSK-02 (giao việc cho từng người), US-SHF-02 (nhân viên bán thời gian) | BA (Claude) |
| v1.2 | 23/12/2026 | Sinh lại theo D-061 → D-063: 142 AC, 107 FR, thêm BR-37 → BR-40. Đổi ở US-POS-03 (một cách trả mỗi đơn) và US-CSH-01 (để tiền lại két) | BA (Claude) |
