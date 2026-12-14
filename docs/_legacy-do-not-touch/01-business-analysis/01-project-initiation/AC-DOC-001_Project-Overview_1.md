# AGRICOOP – PROJECT OVERVIEW

> **Tổng quan dự án AgriCoop – Smart Agricultural Cooperative Management & Analytics Platform**

| Thuộc tính | Giá trị |
|---|---|
| **Document ID** | AC-DOC-001 |
| **Tên tài liệu** | Project Overview – AgriCoop |
| **Phiên bản** | v0.2 – Revised Draft (điều chỉnh mô hình vận hành) |
| **Ngày cập nhật** | 10/12/2026 |
| **Người soạn** | Business Analyst |
| **Trạng thái** | Draft – Chờ xác minh nghiệp vụ |
| **Giai đoạn** | Week 1 – Business Discovery (Day 1) |
| **Tài liệu liên quan** | AC-DOC-002 Problem Statement · AC-DOC-003 Project Charter |

---

## Lịch sử phiên bản

| Phiên bản | Ngày | Người thực hiện | Nội dung thay đổi |
|---|---|---|---|
| v0.1 | 09/12/2026 | Business Analyst | Bản nháp đầu tiên (giả định nông dân trực tiếp dùng hệ thống) |
| **v0.2** | 10/12/2026 | Business Analyst | **Đổi mô hình vận hành:** HTX là trung tâm; nhân viên HTX trực tiếp vận hành; nông dân là nguồn cung cấp thông tin, không bắt buộc có tài khoản. Cập nhật mục 1, 2, 3, 5, 6, 7, 8, 11 |

### Tóm tắt thay đổi v0.1 → v0.2

| Mục | v0.1 | v0.2 |
|---|---|---|
| Người dùng hệ thống | 5 vai trò, Farmer dùng trực tiếp | 6 vai trò; **thêm Cooperative Staff**; Farmer **không bắt buộc có tài khoản** |
| Vấn đề nghiệp vụ | BP-01 → BP-06 | BP-01 → **BP-08** (thêm: truy vết nguồn & trách nhiệm dữ liệu; gánh nặng nhập liệu & tiếp cận công nghệ); BP-02, BP-04 viết lại |
| Quy trình As-Is | Nông dân tự ghi, tự báo | Nông dân cung cấp thông tin qua nhân viên HTX |
| Dữ liệu | Không phân biệt nguồn | Mỗi bản ghi truy vết: **ai cung cấp – ai nhập – ai xác minh** |
| Giả định | ASM-01→12 | Sửa ASM-06; thêm ASM-13→16 |

---

## Quy ước đánh dấu thông tin

| Nhãn | Ý nghĩa |
|---|---|
| **[QĐ]** | Quyết định dự án đã chốt (tên, công nghệ, kiến trúc, quy mô mô phỏng, **mô hình vận hành HTX-trung tâm**). Là lựa chọn của dự án, **không phải** dữ kiện khảo sát. |
| **[GĐ]** | Giả định (Assumption) chưa xác minh. Mã `ASM-xx` – xem AC-DOC-003, mục 10. |
| **[CXĐ]** | Câu hỏi mở, chưa có thông tin để trả lời. Mã `OQ-xx` – mục 11. |

> ⚠️ **Mô hình mới (nhân viên HTX nhập liệu thay nông dân) là định hướng thiết kế và giả định, chưa được khảo sát xác nhận.** Không thông tin nào trong tài liệu là kết quả khảo sát thực tế.

---

## 1. Giới thiệu dự án

### 1.1. AgriCoop là hệ thống gì?

**AgriCoop** là nền tảng web quản lý vận hành và phân tích sản xuất dành cho **nhiều hợp tác xã (HTX) nông nghiệp** tại Việt Nam. **[QĐ]**

**Mô hình vận hành cốt lõi [QĐ]:**

> **HTX là trung tâm quản lý và điều phối. Nhân viên HTX là người trực tiếp vận hành hệ thống. Nông dân là người cung cấp thông tin sản xuất, không bắt buộc phải có tài khoản hoặc trực tiếp dùng website.**

Hệ thống giúp HTX:

- **Số hóa** thông tin HTX, thành viên, vùng trồng, cây trồng, mùa vụ;
- **Tập trung hóa** dữ liệu sản xuất, có phân quyền theo vai trò;
- **Ghi nhận có truy vết:** mỗi dữ liệu biết ai cung cấp, ai nhập, ai xác minh;
- **Điều phối** nhân viên HTX, cán bộ kỹ thuật và chuyên gia trong cùng quy trình;
- **Phân tích** chi phí, sản lượng, năng suất, hiệu quả mùa vụ;
- **Ứng dụng AI** ở mức hỗ trợ, không thay thế quyết định chuyên môn.

### 1.2. Mô tả ngắn

> *Dành cho* ban quản lý và nhân viên HTX nông nghiệp (200–500 hộ) đang quản lý sản xuất qua nhiều công cụ rời rạc **[GĐ – ASM-01]**, *AgriCoop là* nền tảng quản lý HTX đa tenant *giúp* nhân viên HTX ghi nhận thông tin từ nông dân vào một hệ thống tập trung, có truy vết và phân quyền, *để* ban quản lý theo dõi sản xuất và ra quyết định dựa trên dữ liệu.

### 1.3. Thông tin nền tảng đã chốt [QĐ]

| Tiêu chí | Quyết định |
|---|---|
| Tên sản phẩm | AgriCoop |
| Mô hình | Nền tảng quản lý HTX – Multi-tenant |
| **Mô hình vận hành** | **HTX-trung tâm; nhân viên HTX nhập liệu; nông dân là nguồn thông tin** |
| Phạm vi địa lý | Nhiều HTX, Bắc – Trung – Nam |
| Quy mô mô phỏng | 200–500 hộ/HTX |
| Cây trồng | Đa dạng |
| Công nghệ | React + TypeScript, Spring Boot, MongoDB, Python FastAPI |
| Kiến trúc | **Microservices** (API Gateway + các service nghiệp vụ + AI Service), mỗi service có CSDL MongoDB riêng |
| Loại dự án | Academic / Portfolio / Practical |

---

## 2. Bối cảnh kinh doanh

### 2.1. Vai trò của HTX nông nghiệp

HTX kết nối các hộ nông dân trong sản xuất, cung ứng vật tư, hỗ trợ kỹ thuật và phối hợp tiêu thụ. Một HTX quản lý **nhiều hộ, nhiều vùng trồng, nhiều loại cây, nhiều mùa vụ**.

### 2.2. Thông tin cần quản lý

| Nhóm | Ví dụ |
|---|---|
| Tổ chức & thành viên | Hồ sơ HTX, danh sách hộ, tổ/đội sản xuất |
| Vùng trồng | Thửa đất, diện tích, vị trí |
| Cây trồng & giống | Loại cây, giống |
| Kế hoạch sản xuất | Lịch mùa vụ, công việc theo giai đoạn |
| Nhật ký canh tác | Làm đất, gieo trồng, bón phân, tưới, phun thuốc |
| Chi phí | Vật tư, nhân công, máy móc |
| Sự cố cây trồng | Sâu bệnh, thời tiết, thiếu dinh dưỡng |
| Tư vấn kỹ thuật | Kiểm tra thực địa, khuyến nghị, kết quả |
| Thu hoạch | Sản lượng, chất lượng, năng suất |

### 2.3. Quy trình hiện tại (As-Is – giả định)

> **[GĐ – ASM-02]** Chưa khảo sát. Chi tiết tại AC-DOC-002, mục 3.

1. Ban quản lý lập kế hoạch mùa vụ (giấy / Excel).
2. Phổ biến tới hộ qua họp tổ, Zalo, điện thoại.
3. Nông dân canh tác; ghi chép rời rạc hoặc không ghi.
4. Nông dân **báo thông tin / sự cố** cho nhân viên HTX hoặc cán bộ kỹ thuật qua điện thoại, Zalo, gặp trực tiếp. **[GĐ – ASM-13]**
5. Cán bộ kỹ thuật kiểm tra, tư vấn, có thể hỏi chuyên gia.
6. Thu hoạch, ghi sản lượng.
7. Ban quản lý tổng hợp báo cáo thủ công cuối vụ.

### 2.4. Mô hình vận hành mới (To-Be định hướng) [QĐ]

```mermaid
flowchart LR
    F[Nông dân<br/>Cung cấp thông tin<br/>không cần tài khoản] -->|Điện thoại / Zalo / Gặp trực tiếp| S[Nhân viên HTX<br/>Tiếp nhận & nhập liệu]
    S --> SYS[(AgriCoop)]
    SYS --> T[Cán bộ kỹ thuật<br/>Kiểm tra / Xác minh / Xử lý sự cố]
    T --> SYS
    T -.hỏi ý kiến.-> E[Chuyên gia]
    SYS --> M[Ban quản lý<br/>Theo dõi, báo cáo, điều phối]
    M -->|Kế hoạch, chỉ đạo| S
```

> Mức độ xác minh (bản ghi nào cần cán bộ kỹ thuật xác nhận) **chưa chốt** – không mặc định mọi nhật ký đều phải xác minh vì sẽ tăng khối lượng việc cho HTX **[CXĐ – OQ-08]**.

---

## 3. Vấn đề kinh doanh (tóm tắt)

> Toàn bộ là **giả thuyết [GĐ]**. Chi tiết tại AC-DOC-002.

| Mã | Vấn đề | Ưu tiên giả định |
|---|---|---|
| BP-01 | Dữ liệu sản xuất phân tán, thiếu thống nhất | Cao |
| BP-02 | Hoạt động canh tác không được ghi nhận đầy đủ, đồng nhất | Cao |
| BP-03 | Khó theo dõi kế hoạch và tiến độ sản xuất | Cao |
| BP-04 | Tiếp nhận và xử lý sự cố, tư vấn chưa chuẩn hóa | Cao |
| BP-05 | Khó tổng hợp chi phí và thu hoạch | Trung bình |
| BP-06 | Thiếu dữ liệu tổng hợp hỗ trợ ra quyết định | Trung bình |
| **BP-07** *(mới)* | Thiếu truy vết nguồn dữ liệu và trách nhiệm (ai cung cấp, ai nhập, ai xác minh) | Cao |
| **BP-08** *(mới)* | Gánh nặng nhập liệu cho HTX và rào cản tiếp cận công nghệ của nông dân | Cao |

---

## 4. Mục đích & Tầm nhìn

**Mục đích:** giúp HTX chuyển từ quản lý rời rạc, thủ công sang quản lý tập trung, có dữ liệu và có truy vết, với **gánh nặng vận hành đặt hợp lý lên đội ngũ HTX thay vì nông dân**.

**Tầm nhìn:**
> Trở thành nền tảng quản lý và phân tích dữ liệu thống nhất cho hệ sinh thái HTX nông nghiệp, giúp HTX số hóa sản xuất, tăng kết nối giữa các bên và ra quyết định dựa trên dữ liệu.

---

## 5. Mục tiêu dự án

### 5.1. Business Objectives

| Mã | Mục tiêu | Vấn đề |
|---|---|---|
| BO-01 | Tập trung hóa dữ liệu HTX, thành viên, vùng trồng, cây trồng, mùa vụ | BP-01 |
| BO-02 | Chuẩn hóa việc ghi nhận hoạt động canh tác | BP-02 |
| BO-03 | Tăng khả năng theo dõi kế hoạch và tiến độ | BP-03 |
| BO-04 | Chuẩn hóa, truy vết quy trình sự cố – tư vấn | BP-04 |
| BO-05 | Tổng hợp chi phí, sản lượng theo vùng trồng / mùa vụ | BP-05 |
| BO-06 | Cung cấp báo cáo, dashboard phục vụ điều hành | BP-06 |
| **BO-07** | Bảo đảm mỗi dữ liệu truy vết được nguồn cung cấp, người nhập, người xác minh | BP-07 |
| **BO-08** | Giảm gánh nặng nhập liệu cho HTX; không bắt buộc nông dân dùng công nghệ | BP-08 |

> Chỉ số định lượng chưa đặt vì chưa có baseline **[CXĐ – OQ-01]**.

### 5.2. Technical Objectives

- TO-01 Multi-tenant, cách ly dữ liệu giữa HTX.
- TO-02 Xác thực, RBAC và giới hạn phạm vi dữ liệu theo trách nhiệm (người nhập, người xác minh).
- TO-03 Backend Java Spring Boot theo **kiến trúc Microservices**: tách service theo nghiệp vụ, giao tiếp qua REST và sự kiện (event).
[//]: # (- TO-03 Backend Spring Boot, Modular Monolith.)
- TO-04 Frontend React + TypeScript, **ưu tiên thao tác nhập liệu nhanh cho nhân viên**.
- TO-05 MongoDB, **mỗi service sở hữu CSDL riêng** (database per service).
[//]: # (- TO-05 MongoDB.)
- TO-06 AI Service Python + FastAPI.
- TO-07 Dashboard phân tích.
- TO-08 Kiểm thử tự động, CI/CD.
- **TO-09** Lưu vết nguồn gốc và lịch sử thay đổi (audit trail) cho dữ liệu nghiệp vụ chính.
- TO-10 API Gateway là cổng vào duy nhất: xác thực JWT, định tuyến, truyền mã HTX (tenant) tới các service.

---

## 6. Đối tượng liên quan và người dùng hệ thống

> Phân biệt **người liên quan nghiệp vụ** và **người trực tiếp dùng hệ thống**.

| # | Đối tượng | Vai trò trong AgriCoop | Có tài khoản? | Nhu cầu chính (giả định) |
|---|---|---|---|---|
| 1 | **Cooperative Manager** – Ban quản lý HTX | Quản lý, điều phối, xem báo cáo | Có | Nắm tiến độ, chi phí, sản lượng; phân công |
| 2 | **Cooperative Staff** – Nhân viên HTX *(mới)* | **Tiếp nhận thông tin từ nông dân, nhập liệu** nhật ký, sự cố, chi phí, thu hoạch | Có | Nhập nhanh, ít lỗi, tra cứu hộ / thửa dễ |
| 3 | **Agricultural Technician** – Cán bộ kỹ thuật | Kiểm tra thực địa, xác minh, xử lý sự cố | Có | Danh sách sự cố / vùng được phân công; ghi kết quả kiểm tra |
| 4 | **Agricultural Expert** – Chuyên gia | Tư vấn chuyên môn | Có thể có **[CXĐ – OQ-04]** | Ca tư vấn đủ thông tin, lịch sử |
| 5 | **System Administrator** | Quản lý nền tảng, HTX, tài khoản | Có | Cấu hình, giám sát |
| 6 | **Farmer** – Nông dân | **Cung cấp thông tin** và thực hiện sản xuất | **Không bắt buộc** **[CXĐ – OQ-07]** | Được hỗ trợ kịp thời, không phải học công nghệ |

**Ghi chú về Farmer:** nông dân **vẫn là đối tượng trung tâm của nghiệp vụ** (chủ thể sản xuất, được hưởng lợi), chỉ thay đổi **cách tương tác** với AgriCoop. Việc có cấp tài khoản chỉ-xem hay không là câu hỏi mở (OQ-07).

**Ghi chú về Staff / Technician:** chưa rõ nhân viên nhập liệu là người chuyên trách hay cán bộ kỹ thuật kiêm nhiệm **[CXĐ – OQ-06]**. Hệ thống thiết kế vai trò tách biệt; một người có thể được gán nhiều vai trò.

> Danh sách đầy đủ stakeholder sẽ làm ở Stakeholder Register – Ngày 2.

---

## 7. Phạm vi sơ bộ

### 7.1. Các phân hệ

| # | Phân hệ | Phase | Vấn đề |
|---|---|---|---|
| M01 | Authentication & Authorization | 1 | Nền tảng |
| M02 | Cooperative & Member Management | 1 | BP-01 |
| M03 | Farm & Plot Management | 1 | BP-01 |
| M04 | Crop & Season Management | 1 | BP-01, BP-03 |
| M05 | Production Planning & Task Management | 1 | BP-03 |
| M06 | Farming Log Management (**nhập thay nông dân, có người cung cấp / người nhập / người xác minh**) | 1 | BP-02, BP-07, BP-08 |
| M07 | Issue Reporting & Expert Consultation (**HTX tiếp nhận sự cố thay nông dân**) | 1 | BP-04, BP-07 |
| M08 | Harvest & Expense Management | 1 | BP-05 |
| M09 | Basic Reporting | 1 | BP-06 |
| M10 | Notification & Reminder (nhắc nhân viên / cán bộ / quản lý) | 1 | BP-03, BP-04 |
| M11 | Agricultural Knowledge Management | 2 | BP-04 |
| M12 | Data Analytics & Dashboard | 2 | BP-06 |
| M13 | AI Agricultural Assistant | 2 | BP-04, BP-06 |

### 7.2. Ngoài phạm vi phiên bản đầu (tóm tắt)

TMĐT nông sản, thanh toán, ERP kế toán, IoT điều khiển, tự huấn luyện AI lớn, cam kết AI chẩn đoán tuyệt đối; **cổng/ứng dụng tự phục vụ cho nông dân và gửi tin tự động qua Zalo/SMS** (xem lại sau OQ-07). Chi tiết: AC-DOC-003 §4.2.

---

## 8. Giá trị kỳ vọng [GĐ]

| Đối tượng | Giá trị |
|---|---|
| **Ban quản lý** | Một nguồn dữ liệu; theo dõi tiến độ; giảm thời gian tổng hợp báo cáo; biết dữ liệu do ai nhập, ai xác minh |
| **Nhân viên HTX** | Một nơi nhập và tra cứu thay cho nhiều file, nhiều kênh; quy trình tiếp nhận rõ ràng |
| **Cán bộ kỹ thuật** | Sự cố và vùng trồng được phân công rõ; ghi nhận kết quả; tra cứu ca tương tự |
| **Chuyên gia** | Ca tư vấn đủ thông tin; lưu và tái sử dụng tri thức |
| **Nông dân** | Được hỗ trợ kỹ thuật có theo dõi; có lịch sử sản xuất do HTX lưu; **không phải học công nghệ mới** |
| **Hệ sinh thái** | Dữ liệu chuẩn hóa làm nền cho Analytics & AI; nhân rộng nhiều HTX |

---

## 9. Định hướng phát triển

1. **Core trước, AI sau.**
2. **AI là trợ lý**, quyết định chuyên môn thuộc về cán bộ kỹ thuật / chuyên gia.
3. **Mở rộng được** nhiều HTX, nhiều cây trồng, nhiều vùng miền.
4. **Dữ liệu mô phỏng được gắn nhãn** **[GĐ – ASM-08]**.
5. **Thiết kế quanh người vận hành thật (nhân viên HTX):** nhập liệu nhanh, giảm bước, tránh tăng việc không cần thiết.

---

## 10. Định nghĩa thành công cấp định hướng

- Quản lý nhiều HTX, dữ liệu cách ly hoàn toàn;
- Nhân viên HTX ghi nhận được nhật ký, sự cố, chi phí, thu hoạch **thay nông dân** với đầy đủ truy vết nguồn;
- Vận hành luồng **tiếp nhận sự cố → phân công → kiểm tra/tư vấn → đóng sự cố**;
- Tổng hợp chi phí, thu hoạch theo mùa vụ; có dashboard từ dữ liệu có nguồn gốc rõ;
- Có thể kiểm thử, triển khai, vận hành.

Tiêu chí định lượng đặt sau (AC-DOC-003 §13).

---

## 11. Câu hỏi mở

| Mã | Câu hỏi | Hỏi ai | Hạn |
|---|---|---|---|
| OQ-01 | HTX mất bao lâu để tổng hợp báo cáo cuối vụ? | Ban quản lý | W2 |
| OQ-02 | HTX đang dùng công cụ nào (sổ, Excel, Zalo, phần mềm)? | Ban quản lý, kỹ thuật | W2 |
| OQ-03 | *(đã thay bởi OQ-06→OQ-09 theo mô hình mới)* | – | – |
| OQ-04 | Chuyên gia là nội bộ hay bên ngoài, phục vụ một hay nhiều HTX? Có cần tài khoản? | Ban quản lý, chuyên gia | W2 |
| OQ-05 | HTX có cần dữ liệu truy xuất nguồn gốc / chứng nhận (VietGAP…) không? | Ban quản lý | W2 |
| **OQ-06** | Nhân viên nhập liệu là nhân viên HTX chuyên trách hay cán bộ kỹ thuật kiêm nhiệm? Khối lượng nhập dự kiến / người? | Ban quản lý | W2 |
| **OQ-07** | Nông dân có cần tài khoản chỉ-xem, hay hoàn toàn không cần? | Ban quản lý, nông dân | W2 |
| **OQ-08** | Loại dữ liệu nào nhân viên tự nhập được, loại nào bắt buộc cán bộ kỹ thuật xác minh? | Ban quản lý, kỹ thuật | W2 |
| **OQ-09** | Khi nông dân cung cấp thông tin qua điện thoại / gặp trực tiếp / Zalo, HTX hiện ghi nhận và cập nhật thế nào? Ai chịu trách nhiệm? | Nhân viên HTX, kỹ thuật | W2 |

---

## 12. Tóm tắt – Trả lời 5 câu hỏi Ngày 1

| Câu hỏi | Trả lời ngắn |
|---|---|
| AgriCoop là gì? | Nền tảng web multi-tenant quản lý & phân tích sản xuất HTX, **do nhân viên HTX vận hành** |
| Giải quyết vấn đề nào? | 8 vấn đề giả định BP-01 → BP-08 |
| Ai gặp vấn đề? | Ban quản lý, nhân viên HTX, cán bộ kỹ thuật, chuyên gia, nông dân |
| Giá trị gì? | Dữ liệu tập trung, có truy vết; theo dõi sản xuất; xử lý sự cố có theo dõi; báo cáo hiệu quả mùa vụ |
| Làm / không làm? | Làm: 13 phân hệ, 3 phase. Không làm: TMĐT, thanh toán, ERP, IoT, cổng tự phục vụ cho nông dân, AI chẩn đoán tuyệt đối |

---

**END OF DOCUMENT – AC-DOC-001**
