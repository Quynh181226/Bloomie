# AGRICOOP – PROJECT CHARTER

> **Tài liệu khởi tạo dự án – AgriCoop: Smart Agricultural Cooperative Management & Analytics Platform**

| Thuộc tính | Giá trị |
|---|---|
| **Project ID** | AGRICOOP-2026 |
| **Document ID** | AC-DOC-003 |
| **Phiên bản** | v0.2 – Revised Draft |
| **Ngày cập nhật** | 10/12/2026 |
| **Người soạn** | Business Analyst |
| **Trạng thái** | Draft – Proposed Project Baseline (chờ phê duyệt) |
| **Thời lượng** | 24 tuần |
| **Loại dự án** | Academic / Portfolio / Practical Software Project |
| **Phương pháp** | Agile – Scrum (sprint 2 tuần) |
| **Tài liệu liên quan** | AC-DOC-001 · AC-DOC-002 |

---

## Lịch sử phiên bản

| Phiên bản | Ngày | Người thực hiện | Nội dung thay đổi |
|---|---|---|---|
| v0.1 | 09/12/2026 | BA | Bản nháp đầu tiên |
| **v0.2** | 10/12/2026 | BA | Mô hình HTX-trung tâm: cập nhật mục tiêu (BO-07, 08), phạm vi MVP, stakeholder (thêm Cooperative Staff, Farmer không bắt buộc tài khoản), RACI, Assumption (sửa ASM-06, thêm ASM-13→16), rủi ro (sửa R11, thêm R13→R16), ràng buộc |

## Quy ước

| Nhãn | Ý nghĩa |
|---|---|
| **[QĐ]** | Quyết định dự án đã chốt |
| **[GĐ]** | Giả định chưa xác minh – mục 10 |
| **[CXĐ]** | Câu hỏi mở – AC-DOC-001 §11 |

> ⚠️ Charter lập **trước khi khảo sát HTX**. Phạm vi, giả định, rủi ro sẽ được rà soát cuối Week 3 qua quy trình quản lý thay đổi (mục 14). Mô hình vận hành HTX-trung tâm là quyết định thiết kế, **chưa được xác nhận bởi khảo sát**.

---

## 1. Mục đích dự án

Xây dựng **nền tảng quản lý và phân tích dữ liệu** cho nhiều HTX nông nghiệp theo mô hình:

> **HTX là trung tâm quản lý và điều phối. Nhân viên HTX trực tiếp vận hành hệ thống. Nông dân cung cấp thông tin sản xuất, không bắt buộc có tài khoản.** **[QĐ]**

Giải quyết 8 vấn đề giả định (AC-DOC-002):

| Mã | Vấn đề | Ưu tiên |
|---|---|---|
| BP-01 | Dữ liệu sản xuất phân tán | P1 |
| BP-02 | Canh tác không được ghi nhận đầy đủ, đồng nhất | P1 |
| BP-03 | Khó theo dõi kế hoạch, tiến độ | P1 |
| BP-04 | Tiếp nhận, xử lý sự cố chưa chuẩn hóa | P1 |
| BP-05 | Khó tổng hợp chi phí, thu hoạch | P2 |
| BP-06 | Thiếu dữ liệu ra quyết định | P2 |
| BP-07 | Thiếu truy vết nguồn dữ liệu và trách nhiệm | P1 |
| BP-08 | Gánh nặng nhập liệu, rào cản tiếp cận công nghệ | P1 |

Đồng thời là môi trường thực hành toàn bộ vòng đời phần mềm từ BA đến DevOps.

---

## 2. Tầm nhìn

> Trở thành nền tảng hỗ trợ quản lý và kết nối hệ sinh thái HTX nông nghiệp, góp phần thúc đẩy chuyển đổi số và ra quyết định dựa trên dữ liệu.

---

## 3. Mục tiêu dự án

### 3.1. Business Objectives

| Mã | Mục tiêu | Vấn đề | Cách đo (dự kiến) |
|---|---|---|---|
| BO-01 | Tập trung hóa dữ liệu HTX, thành viên, vùng trồng, mùa vụ | BP-01 | % hộ / thửa có hồ sơ đầy đủ |
| BO-02 | Chuẩn hóa ghi nhận hoạt động canh tác | BP-02 | Số bản ghi nhật ký / mùa vụ / thửa |
| BO-03 | Theo dõi kế hoạch và tiến độ | BP-03 | % công việc cập nhật đúng hạn |
| BO-04 | Chuẩn hóa, truy vết sự cố – tư vấn | BP-04 | Thời gian tiếp nhận / xử lý |
| BO-05 | Tổng hợp chi phí, sản lượng theo mùa vụ | BP-05 | Báo cáo chi phí/ha, năng suất/ha |
| BO-06 | Báo cáo, dashboard điều hành | BP-06 | Thời gian lập báo cáo cuối vụ |
| **BO-07** | Truy vết người cung cấp, người nhập, người xác minh cho dữ liệu chính | BP-07 | % bản ghi có đủ truy vết |
| **BO-08** | Giảm gánh nặng nhập liệu cho HTX; không bắt buộc nông dân dùng công nghệ | BP-08 | Độ trễ nhập liệu; thời gian nhập / bản ghi |

> Giá trị mục tiêu chưa đặt do thiếu baseline **[OQ-01, OQ-06]**.

### 3.2. Product Objectives

Ứng dụng web có khả năng:

1. Đăng nhập, xác thực, phân quyền RBAC.
2. Quản lý nhiều HTX (multi-tenant).
3. Quản lý thành viên / hộ.
4. Quản lý vùng trồng, thửa.
5. Quản lý cây trồng, giống, mùa vụ.
6. Quản lý kế hoạch, công việc.
7. **Nhập nhật ký canh tác thay nông dân** (người cung cấp / người nhập / người xác minh).
8. **Tiếp nhận và quản lý sự cố thay nông dân.**
9. Quản lý tư vấn chuyên gia.
10. Quản lý chi phí, thu hoạch.
11. Báo cáo, dashboard.
12. **Lưu vết nguồn gốc và lịch sử thay đổi (audit trail).**
13. Tích hợp AI hỗ trợ.

### 3.3. Technical Objectives

| Mã | Mục tiêu |
|---|---|
| TO-01 | Multi-tenant, cách ly dữ liệu |
| TO-02 | RBAC + phạm vi dữ liệu theo trách nhiệm (người nhập ≠ người xác minh) |
| TO-03 | Spring Boot theo kiến trúc **Microservices** (service nghiệp vụ độc lập, triển khai độc lập) |
| TO-04 | React + TypeScript, ưu tiên nhập liệu nhanh cho nhân viên |
| TO-05 | MongoDB, **database per service** |
| TO-06 | AI Service Python FastAPI tách riêng |
| TO-07 | Kiểm thử tự động, CI/CD **cho từng service**, giám sát tập trung |
| **TO-09** | Audit trail cho dữ liệu nghiệp vụ chính |
| TO-10 | API Gateway làm cổng vào duy nhất; xác thực JWT; truyền tenant context |
| TO-11 | Giao tiếp đồng bộ qua REST, bất đồng bộ qua sự kiện (event) giữa các service |

### 3.4. Learning Objectives
BA · SA · DA · Full-stack · AI Integration · Testing · DevOps · Project Management.

---

## 4. Phạm vi

### 4.1. Trong phạm vi

#### Phase 1 – Core (MVP)

| Mã | Phân hệ | Vấn đề | MVP |
|---|---|---|---|
| M01 | Authentication & Authorization (JWT, RBAC; vai trò nhân viên, kỹ thuật, quản lý, admin) | Nền tảng | ✅ Must |
| M02 | Cooperative & Member Management | BP-01 | ✅ Must |
| M03 | Farm & Plot Management | BP-01 | ✅ Must |
| M04 | Crop & Season Management | BP-01, 03 | ✅ Must |
| M05 | Production Planning & Task Management | BP-03 | ✅ Must |
| M06 | Farming Log Management – **nhập thay nông dân, có truy vết nguồn**; xác minh theo cấu hình | BP-02, 07, 08 | ✅ Must |
| M07 | Issue Reporting & Expert Consultation – **HTX tiếp nhận thay nông dân** | BP-04, 07 | ✅ Must |
| M08 | Harvest & Expense Management | BP-05 | ✅ Must |
| M09 | Basic Reporting | BP-06 | ✅ Must |
| M10 | Notification & Reminder (nhắc người dùng nội bộ HTX) | BP-03, 04 | ⚪ Should |

**Năng lực xuyên suốt Phase 1:** trường người cung cấp / kênh cung cấp / người nhập / người xác minh; lịch sử thay đổi; tìm hộ / thửa nhanh; nhập theo mẫu; nhập hàng loạt (mức ưu tiên chốt sau).

#### Phase 2 – Data & AI
M11 Knowledge Management · M12 Analytics & Dashboard · M13 AI: phân loại sự cố, trợ lý tri thức, tóm tắt nhật ký, phân tích ảnh (**prototype**).

#### Phase 3 – Quality & Deployment
Functional / API / **Contract Testing giữa các service** / Integration / Security / Performance Testing · Multi-tenant isolation testing · Test phân quyền theo vai trò · Docker · CI/CD **theo từng service** · Monitoring **và tracing tập trung** · Backup & Recovery.
[//]: # (Functional / API / Integration / Security / Performance Testing · Multi-tenant isolation testing · Test phân quyền theo vai trò · Docker · CI/CD · Monitoring · Backup & Recovery.)

> Phân loại Must/Should là đề xuất BA, sẽ chốt bằng MoSCoW sau khảo sát.

### 4.2. Ngoài phạm vi phiên bản đầu

| # | Nội dung | Lý do |
|---|---|---|
| OS-01 | Sàn TMĐT nông sản | Khác bài toán cốt lõi |
| OS-02 | Thanh toán, ngân hàng | Pháp lý, bảo mật |
| OS-03 | Kế toán / ERP đầy đủ | Chỉ ghi chi phí sản xuất |
| OS-04 | IoT, điều khiển tưới tự động | Ngoài nguồn lực |
| OS-05 | Tự huấn luyện AI lớn | Thiếu dữ liệu, hạ tầng |
| OS-06 | Cam kết AI chẩn đoán chính xác tuyệt đối | AI chỉ gợi ý |
| OS-07 | Tích hợp hệ thống nhà nước | Ngoài quyền truy cập |
| OS-08 | Ứng dụng mobile native | Dùng web responsive |
| OS-09 | Offline đầy đủ | Xem sau ASM-07 |
| **OS-10** | **Cổng / ứng dụng tự phục vụ cho nông dân** (nông dân tự đăng nhập nhập liệu) | Mô hình HTX-vận hành; xem lại sau OQ-07 |
| **OS-11** | **Tích hợp Zalo / SMS tự động để nhận hoặc gửi thông tin** | Phụ thuộc bên thứ ba; xem lại sau khảo sát |
| *Chờ quyết định* | Tài khoản chỉ-xem cho nông dân | **[CXĐ – OQ-07]** chưa xếp vào hay ngoài phạm vi |

Các nội dung trên xem xét ở phiên bản sau qua Change Request.

---

## 5. Các bên liên quan

> Phân biệt **stakeholder nghiệp vụ** và **người dùng hệ thống**.

| # | Stakeholder | Nhóm | Vai trò | Có tài khoản? | Ảnh hưởng | Quan tâm |
|---|---|---|---|---|---|---|
| S01 | Project Owner | Dự án | Định hướng, phê duyệt | – | Cao | Cao |
| S02 | Project Manager / Scrum Master | Dự án | Tiến độ, sprint, rủi ro | – | Cao | Cao |
| S03 | Cooperative Manager – Ban quản lý HTX | Nghiệp vụ | Đại diện nghiệp vụ, điều phối, xem báo cáo | Có | Cao | Cao |
| **S16** | **Cooperative Staff – Nhân viên HTX** | Người dùng | **Tiếp nhận thông tin, nhập liệu** | Có | **Cao** | **Cao** |
| S05 | Agricultural Technician – Cán bộ kỹ thuật | Người dùng | Kiểm tra, xác minh, xử lý sự cố | Có | Trung bình | Cao |
| S06 | Agricultural Expert – Chuyên gia | Người dùng | Tư vấn chuyên môn | Có thể có | Trung bình | Trung bình |
| S07 | System Administrator | Người dùng | Quản trị nền tảng, tài khoản | Có | Trung bình | Trung bình |
| S04 | Farmer – Nông dân | **Nguồn thông tin / thụ hưởng** | Thực hiện sản xuất, cung cấp thông tin cho HTX | **Không bắt buộc** | Trung bình (ảnh hưởng gián tiếp: chất lượng thông tin) | Cao |
| S08–S14 | BA, SA, Dev, DA, AI, QA, DevOps | Dự án | Như v0.1 | – | – | – |
| S15 | Nhà cung cấp AI bên ngoài | Bên ngoài | LLM / Vision API | – | Trung bình | Thấp |

> Nông dân **không phải người dùng trực tiếp** nhưng là stakeholder quan trọng: nếu họ không cung cấp thông tin đầy đủ, hệ thống mất giá trị. Phân tích đầy đủ ở **Stakeholder Register – Ngày 2**.
>
> Một người có thể kiêm nhiều vai trò, nhưng trách nhiệm từng vai trò vẫn tách biệt. Nhân viên nhập liệu có thể là chuyên trách hoặc kỹ thuật kiêm nhiệm **[CXĐ – OQ-06]**.

### RACI sơ bộ

| Sản phẩm | PO | PM | BA | SA | Dev | DA | AI | QA | DevOps | HTX |
|---|---|---|---|---|---|---|---|---|---|---|
| Tài liệu BA | A | I | R | C | I | C | I | C | – | C |
| Thiết kế hệ thống | A | I | C | R | C | C | C | C | C | – |
| Mã nguồn | I | A | C | C | R | – | C | C | C | – |
| Dashboard & KPI | A | I | C | C | C | R | – | C | – | C |
| Tính năng AI | A | I | C | C | C | C | R | C | – | – |
| Kiểm thử | I | A | C | C | C | – | – | R | – | – |
| Triển khai | I | A | – | C | C | – | – | C | R | – |
| **Xác nhận quy trình nhập liệu / xác minh** | A | I | R | C | I | I | – | C | – | **C (Quản lý + Nhân viên + Kỹ thuật)** |

*R = Responsible · A = Accountable · C = Consulted · I = Informed*

---

## 6. Sản phẩm bàn giao

| Nhóm | Sản phẩm | Giai đoạn |
|---|---|---|
| Business Analysis | Project Overview · Problem Statement · Project Charter · Stakeholder Register & Analysis (phân biệt stakeholder / system user) · Persona & User Needs Matrix (gồm nhân viên HTX) · Interview Questions & Notes · BRD · Business Process Diagrams (As-Is / To-Be, BPMN swimlane theo vai trò) · Business Rules (nhập liệu, xác minh, phân quyền) · User Stories · Use Case Specifications · Acceptance Criteria · RTM | W1–W5 |
| System Analysis & Design | Architecture Document · Context / Use Case / Activity / Sequence / Class Diagram · MongoDB Collection Design (gồm provenance, audit) · Data Dictionary · API Specification · Authorization Matrix | W6–W8 |
| Development | React FE · Spring Boot BE · MongoDB · Python AI Service · REST API · Auth · File Management | W9–W15 |
| Data & AI | Synthetic Dataset (gắn nhãn) · Cleaning Scripts · KPI Definitions · Reports · Dashboards · AI Specs · AI Evaluation Report | W16–W18 |
| QA | Test Strategy · Test Plan · Test Cases · Bug Reports · Test Execution Report | W19–W21 |
| DevOps | Docker · CI/CD · Deployment Guide · Monitoring Plan · Backup & Recovery Plan | W22–W23 |
| Tổng kết | Final Evaluation · Lessons Learned · Demo | W24 |

---

## 7. Công nghệ [QĐ]

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, Ant Design |
| Backend | Java, Spring Boot, Spring Security, JWT |
| Database | MongoDB (Spring Data MongoDB) |
| AI Service | Python, FastAPI; LLM / Vision / Embedding API |
| Data Analysis | Python, Pandas, MongoDB Aggregation |
| Dashboard | React Dashboard / Power BI |
| Testing | JUnit, Mockito, Postman, Playwright |
| VCS / PM | Git, GitHub, Scrum, Jira / GitHub Projects |
| DevOps | Docker, Docker Compose, GitHub Actions, Linux VPS, Nginx |
| Monitoring | Actuator, Prometheus, Grafana |
| API Gateway | Spring Cloud Gateway **[đề xuất – SA chốt]** |
| Service Discovery / Config | Docker Compose DNS hoặc Spring Cloud Config **[đề xuất – SA chốt]** |
| Messaging | RabbitMQ hoặc Kafka **[đề xuất – SA chốt ở W6–W8]** |
| Distributed Tracing | Micrometer Tracing + Zipkin/Jaeger **[đề xuất]** |

---

## 8. Kiến trúc tổng quan [QĐ]

**Microservices + AI Service**

```mermaid
flowchart LR
    F[Nông dân<br/>không cần tài khoản] -.thông tin qua điện thoại / Zalo / trực tiếp.-> U
    U[Nhân viên HTX, Kỹ thuật,<br/>Quản lý, Chuyên gia, Admin] --> FE[React Frontend]
    FE -->|REST + JWT| GW[API Gateway]

    GW --> IAM[Identity & Tenant Service]
    GW --> COOP[Cooperative & Member Service]
    GW --> FARM[Farm & Crop Service<br/>Plot, Crop, Season]
    GW --> PLAN[Planning & Task Service]
    GW --> LOG[Farming Log Service]
    GW --> ISS[Issue & Consultation Service]
    GW --> FIN[Harvest & Expense Service]
    GW --> RPT[Reporting & Analytics Service]
    GW --> KNOW[Knowledge Service]

    IAM --- DB1[(MongoDB)]
    COOP --- DB2[(MongoDB)]
    FARM --- DB3[(MongoDB)]
    PLAN --- DB4[(MongoDB)]
    LOG --- DB5[(MongoDB)]
    ISS --- DB6[(MongoDB)]
    FIN --- DB7[(MongoDB)]
    RPT --- DB8[(MongoDB)]
    KNOW --- DB9[(MongoDB)]

    PLAN -. event .-> MQ{{Message Broker}}
    LOG -. event .-> MQ
    ISS -. event .-> MQ
    FIN -. event .-> MQ
    MQ -.-> NOTI[Notification Service]
    MQ -.-> RPT

    ISS -->|REST| AI[Python FastAPI<br/>AI Service]
    KNOW -->|REST| AI
    AI --> EXT[External AI Provider]

    GW --> FS[(File Storage)]
    GW --> MON[Monitoring & Logging]
```

### 8.1. Nguyên tắc kiến trúc
- **Mỗi service sở hữu dữ liệu riêng**; không truy cập trực tiếp CSDL của service khác, chỉ gọi qua API hoặc sự kiện.
- **API Gateway** là cổng vào duy nhất: kiểm tra JWT, định tuyến, truyền `tenantId` và `userId` cho các service.
- **Multi-tenant:** mọi dữ liệu nghiệp vụ gắn `tenantId` (mã HTX); mỗi service bắt buộc lọc theo tenant ở tầng truy cập dữ liệu.
- **Provenance và audit trail:** các service Farming Log, Issue, Harvest & Expense lưu người cung cấp, kênh, người nhập, người xác minh và lịch sử thay đổi.
- **Giao tiếp:** đồng bộ qua REST khi cần kết quả ngay; bất đồng bộ qua sự kiện cho thông báo, báo cáo, cập nhật dữ liệu tổng hợp.
- **AI Service tách riêng**, chỉ được gọi bởi các service cần AI, không truy cập CSDL nghiệp vụ trực tiếp.
- **Triển khai:** mỗi service đóng gói Docker riêng, chạy bằng Docker Compose trên VPS ở phiên bản đầu. Kubernetes không nằm trong phạm vi.

### 8.2. Bảng ánh xạ Module nghiệp vụ → Service (đề xuất, SA chốt W6–W8)

| Module | Service dự kiến |
|---|---|
| M01 Auth & Authorization | Identity & Tenant Service (+ API Gateway) |
| M02 Cooperative & Member | Cooperative & Member Service |
| M03 Farm & Plot, M04 Crop & Season | Farm & Crop Service |
| M05 Planning & Task | Planning & Task Service |
| M06 Farming Log | Farming Log Service |
| M07 Issue & Consultation | Issue & Consultation Service |
| M08 Harvest & Expense | Harvest & Expense Service |
| M09 Basic Reporting, M12 Analytics | Reporting & Analytics Service |
| M10 Notification | Notification Service |
| M11 Knowledge | Knowledge Service |
| M13 AI Assistant | AI Service (Python FastAPI) |

> Số service ở trên là **đề xuất ban đầu**. Mỗi service thêm vào làm tăng chi phí vận hành, nên SA có thể gộp bớt (ví dụ Farm & Crop gộp với Planning) khi thiết kế chi tiết.

---

## 9. Tiến độ tổng thể

| Giai đoạn | Tuần | Milestone |
|---|---|---|
| Business Discovery & BA | W1–W3 | MS1 – BRD v1.0 & MVP scope chốt (gồm mô hình vận hành đã xác minh) |
| Business Process Analysis | W4–W5 | MS2 – User Stories, Use Cases, RTM |
| System Analysis & Design | W6–W8 | MS3 – Thiết kế được review |
| Core Backend | W9–W12 | MS4 – API Phase 1 |
| Frontend | W13–W15 | MS5 – MVP end-to-end |
| AI & Data | W16–W18 | MS6 – Dashboard + AI prototype |
| QA & Integration | W19–W21 | MS7 – Không còn lỗi Critical/High |
| DevOps | W22–W23 | MS8 – Triển khai VPS |
| Evaluation | W24 | MS9 – Bàn giao |

### Điều chỉnh kế hoạch BA tuần 1–3 theo mô hình mới

| Ngày | Điều chỉnh |
|---|---|
| 1 | Sửa 3 tài liệu lên v0.2 + README |
| 2 | Stakeholder Register: phân biệt stakeholder / system user |
| 3 | Persona & User Needs: thêm nhân viên HTX, kỹ thuật, quản lý |
| 4 | Interview Questions: thêm tiếp nhận và nhập liệu hộ |
| 5 | Discovery Findings: xác định mô hình vận hành |
| 6–8 | AS-IS / TO-BE / BPMN: ai thu thập, ghi chép, tổng hợp; swimlane theo vai trò |
| 9–11 | Business Rules, Scope, Prioritization: thêm quy tắc nhập liệu, xác minh, phân quyền |
| 12–15 | Requirements, Use Case, User Stories, RTM: đổi Actor và người thực hiện |

---

## 10. Giả định (Assumption Register)

| Mã | Giả định | Loại | Nếu sai thì sao? | Cách xác minh | Hạn | Trạng thái |
|---|---|---|---|---|---|---|
| ASM-01 | HTX quản lý dữ liệu qua nhiều công cụ rời rạc (giấy, Excel, Zalo) | Nghiệp vụ | Giá trị cốt lõi giảm | Phỏng vấn, thu biểu mẫu | W2 | Chưa xác minh |
| ASM-02 | Quy trình As-Is 8 bước như AC-DOC-002 §3 | Nghiệp vụ | Vẽ lại As-Is, To-Be | Phỏng vấn | W2 | Chưa xác minh |
| ASM-03 | "Mùa vụ trên thửa / vùng trồng" là đơn vị quản lý trung tâm | Nghiệp vụ | Mô hình dữ liệu thay đổi lớn | Phỏng vấn | W2 | Chưa xác minh |
| ASM-04 | Khác biệt vùng miền xử lý được bằng cấu hình danh mục | Nghiệp vụ | Thiết kế theo vùng | Nghiên cứu lịch thời vụ | W3 | Chưa xác minh |
| ASM-05 | Ban quản lý, nhân viên HTX dùng được máy tính / điện thoại thông minh | Người dùng | Cần đào tạo, đơn giản hóa UI | Phỏng vấn | W2 | Chưa xác minh |
| ASM-06 *(sửa)* | **Nhiều nông dân khó tự dùng website / ứng dụng** (kỹ năng, thiết bị) nên không bắt buộc có tài khoản | Người dùng | Nếu nông dân dùng tốt, mở cổng tự phục vụ (OS-10) | Phỏng vấn nông dân | W2 | Chưa xác minh |
| ASM-07 | Ngoài đồng Internet chập chờn; người dùng hệ thống thao tác khi có Internet | Kỹ thuật | Cần offline-first | Phỏng vấn | W2 | Chưa xác minh |
| ASM-08 | Dữ liệu ban đầu là synthetic data, gắn nhãn | Dữ liệu | – | – | W16 | Chấp nhận |
| ASM-09 | HTX 200–500 hộ; một hộ nhiều thửa, nhiều mùa vụ | Quy mô | Ảnh hưởng thiết kế, hiệu năng | Nghiên cứu, phỏng vấn | W3 | Một phần [QĐ] |
| ASM-10 | Nếu không tiếp cận HTX thực tế, dùng nguồn thứ cấp có trích dẫn | Phương pháp | Độ tin cậy thấp hơn | – | W1 | Chấp nhận |
| ASM-11 | Dịch vụ AI bên ngoài khả dụng trong ngân sách | Kỹ thuật | Giảm phạm vi AI | Thử API | W16 | Chưa xác minh |
| ASM-12 | Tài khoản do HTX / quản trị viên cấp theo vai trò, không tự đăng ký | Nghiệp vụ | Thêm luồng đăng ký / duyệt | Phỏng vấn | W2 | Chưa xác minh |
| **ASM-13** | Nông dân cung cấp thông tin cho HTX qua điện thoại, Zalo, gặp trực tiếp; nhân viên HTX / kỹ thuật tiếp nhận | Nghiệp vụ | Phải thiết kế lại luồng tiếp nhận | Phỏng vấn nhân viên, nông dân | W2 | Chưa xác minh |
| **ASM-14** | Nhân viên HTX có thời gian và sẵn sàng nhập liệu thay nông dân | Nghiệp vụ | HTX cần thêm nhân sự hoặc giảm phạm vi nhập | Phỏng vấn, đếm khối lượng | W2 | Chưa xác minh |
| **ASM-15** | Số nhân viên HTX hạn chế so với 200–500 hộ → nhập liệu có thể quá tải | Nguồn lực | Cần UX nhập nhanh, nhập hàng loạt, giảm trường bắt buộc | Phỏng vấn | W2 | Chưa xác minh |
| **ASM-16** | Chỉ một số loại dữ liệu cần cán bộ kỹ thuật xác minh; không bắt xác minh mọi bản ghi | Nghiệp vụ | Nếu bắt xác minh tất cả → tăng tải; nếu không xác minh → giảm tin cậy | Phỏng vấn (OQ-08) | W2 | Chưa xác minh |

---

## 11. Ràng buộc

| Mã | Ràng buộc | Loại |
|---|---|---|
| CON-01 | Tối đa 24 tuần | Thời gian |
| CON-02 | Nguồn lực cá nhân / nhóm nhỏ; một người kiêm nhiều vai trò | Nguồn lực |
| CON-03 | Ngân sách hạn chế (VPS, AI API) | Ngân sách |
| CON-04 | Công nghệ đã chốt: React, Spring Boot, MongoDB, FastAPI | Công nghệ |
| CON-05 | Kiến trúc Microservices + AI Service; mỗi service CSDL riêng | Kiến trúc |
| CON-06 | Dữ liệu thực tế khó tiếp cận | Dữ liệu |
| CON-07 | AI phụ thuộc nhà cung cấp ngoài | Bên ngoài |
| CON-08 | Không cam kết độ chính xác AI khi chưa đánh giá | Chất lượng |
| CON-09 | Dữ liệu cá nhân thành viên phải được bảo vệ theo quy định hiện hành | Pháp lý |
| **CON-10** | Nông dân không là người dùng trực tiếp ở MVP; mọi thao tác nghiệp vụ qua tài khoản nội bộ HTX | Mô hình vận hành |
| **CON-11** | Dữ liệu nhập thay phải truy vết được người nhập và nguồn cung cấp | Chất lượng dữ liệu |

---

## 12. Rủi ro ban đầu

> Xác suất / Tác động: 1–3. Mức = X × T. R08 xếp Critical do hậu quả.

| ID | Rủi ro | XS | TĐ | Mức | Giảm thiểu | Theo dõi |
|---|---|---|---|---|---|---|
| R01 | Nghiệp vụ giả định không đúng thực tế (kể cả mô hình nhân viên nhập liệu) | 3 | 3 | **9 Cao** | Phỏng vấn sớm W2; gắn nhãn giả định; rà soát cuối W3 | BA |
| R02 | Phạm vi quá rộng so với 24 tuần | 3 | 3 | **9 Cao** | MoSCoW; AI Phase 2; Change Control | PM |
| R03 | Chậm tiến độ | 2 | 3 | **6 Cao** | Theo dõi sprint; buffer W24 | PM |
| R04 | Thiếu dữ liệu thực tế | 3 | 2 | **6 Cao** | Synthetic data gắn nhãn; nguồn thứ cấp | DA |
| R05 | Thiết kế MongoDB chưa phù hợp | 2 | 3 | **6 Cao** | Review thiết kế | SA |
| R06 | Sai sót phân quyền theo vai trò / trách nhiệm | 2 | 3 | **6 Cao** | Authorization Matrix; test phân quyền | QA |
| R07 | Chất lượng dữ liệu thấp | 2 | 3 | **6 Cao** | Data quality rules, validation | DA |
| R08 | **Rò rỉ dữ liệu giữa HTX** | 1 | 3 | **Critical** | Lọc tenant ở tầng dữ liệu; isolation testing | SA / QA |
| R09 | Tích hợp AI phức tạp, kết quả kém | 2 | 2 | **4 TB** | Từng bước; prototype; AI Evaluation | AI |
| R10 | Chi phí AI vượt ngân sách | 2 | 2 | **4 TB** | Giới hạn gọi; cache | AI / DevOps |
| R11 *(sửa)* | HTX không thể duy trì nhập liệu kịp thời → dữ liệu trễ, thiếu | 2 | 3 | **6 Cao** | UX nhập nhanh; nhập hàng loạt; xác nhận ASM-14, 15 | BA |
| R12 | Lộ dữ liệu cá nhân thành viên | 1 | 3 | **3 TB** | Mã hóa, phân quyền, audit log | SA / DevOps |
| **R13** | Nhân viên HTX quá tải do nhập liệu | 3 | 3 | **9 Cao** | Đo khối lượng ở khảo sát; giảm trường bắt buộc; xác minh chọn lọc | BA / SA |
| **R14** | Dữ liệu qua trung gian sai lệch so với thực tế nông dân cung cấp | 2 | 3 | **6 Cao** | Lưu nguồn và người nhập; cho phép xác minh; audit trail | SA / QA |
| **R15** | Xác minh quá nhiều làm kỹ thuật quá tải, hoặc quá ít làm giảm tin cậy | 2 | 2 | **4 TB** | Quy tắc xác minh cấu hình; chốt qua OQ-08 | BA |
| **R16** | Nông dân thiếu động lực cung cấp thông tin kịp thời cho HTX | 2 | 2 | **4 TB** | Làm rõ lợi ích với nông dân; quy trình tiếp nhận đơn giản | BA |
| **R17** | Microservices quá phức tạp so với nguồn lực cá nhân / nhóm nhỏ và 24 tuần (nhiều service, nhiều pipeline, khó debug) | 3 | 3 | **9 Cao** | Giới hạn số service; dùng chung template service; Docker Compose; chỉ tách khi có lý do nghiệp vụ; SA review ranh giới service | SA / PM |
| **R18** | Chia ranh giới service sai → phụ thuộc chéo, gọi nhau nhiều, khó đổi | 2 | 3 | **6 Cao** | Chia theo ngữ cảnh nghiệp vụ (bounded context); review ở W6–W8 | SA |
| **R19** | Dữ liệu không nhất quán giữa các service (không có transaction chung) | 2 | 3 | **6 Cao** | Thiết kế event, idempotency; xác định rõ service nào là nguồn dữ liệu gốc | SA / Dev |

---

## 13. Tiêu chí thành công

| Nhóm | Tiêu chí |
|---|---|
| Business | Quy trình chính được phân tích, xác nhận; BP-01→BP-08 có kết luận (xác nhận / điều chỉnh / bác bỏ); yêu cầu có mã định danh, truy vết được về vấn đề; MVP được chốt; mô hình vận hành HTX-trung tâm được xác minh hoặc điều chỉnh |
| Product | MVP (M01–M09) chạy end-to-end; mỗi vai trò chỉ truy cập đúng dữ liệu; dữ liệu HTX cách ly; mỗi bản ghi chính truy vết được người nhập và nguồn |
| Data & AI | Dashboard có nguồn gốc rõ; dữ liệu giả lập gắn nhãn; AI đánh giá bằng bộ kiểm thử; AI không tự quyết định chuyên môn |
| Quality | Test case truy vết về yêu cầu; luồng quan trọng được test (gồm nhập thay, xác minh, phân quyền); không còn lỗi Critical/High |
| DevOps | Mỗi service triển khai tự động độc lập; sao lưu / khôi phục dữ liệu; logging, monitoring và tracing tập trung |
| Project | Hoàn thành 24 tuần; mọi thay đổi phạm vi có Change Request |

Ngưỡng định lượng đặt trong Project Plan, Test Plan, AI Specs.

---

## 14. Quản trị & Quản lý thay đổi

- Mọi thay đổi phạm vi, yêu cầu, công nghệ, kiến trúc phải có Change Request (CR).
- Không mở rộng MVP khi chưa đánh giá tác động.
- Phiên bản tài liệu: `v0.1` nháp → `v0.2` đã chỉnh sửa → `v0.9` chờ review cuối → `v1.0` được xác nhận. Bản cũ giữ trong lịch sử phiên bản.

### CR đã ghi nhận

| Change ID | Nội dung | Lý do | Ảnh hưởng | Quyết định |
|---|---|---|---|---|
| **CR-001** | Đổi mô hình người dùng: nhân viên HTX vận hành, nông dân không bắt buộc tài khoản | Giả định nông dân tự dùng website thiếu thực tế **[GĐ]** | Cao: Stakeholder, Persona, As-Is/To-Be, BPMN, Business Rules, Requirements, Use Case, User Stories, DB, Authorization. Trung bình: Dashboard / AI. Không đổi: tên, công nghệ, multi-tenant, quản lý thành viên / vùng trồng / mùa vụ | Chấp nhận (nội bộ dự án); chờ xác minh qua khảo sát |

### Mẫu Change Request

| Trường | Nội dung |
|---|---|
| Change ID | CR-xxx |
| Người đề xuất / Ngày | |
| Nội dung, Lý do | |
| Ảnh hưởng phạm vi / tiến độ / kiến trúc / chi phí | |
| Quyết định | Approved / Rejected / Deferred |
| Người phê duyệt | Project Owner |

### Nhịp Scrum
Sprint Planning (đầu sprint 2 tuần) · Daily Check-in · Sprint Review · Retrospective · Phase Gate Review (MS1–MS9).

---

## 15. Phê duyệt

Bản dự thảo để thống nhất định hướng; phê duyệt chính thức sau khi Project Owner và các bên liên quan xem xét.

| Vai trò | Họ tên | Ngày | Trạng thái |
|---|---|---|---|
| Project Owner | Pending | – | Pending |
| Project Manager | Pending | – | Pending |
| Business Representative (HTX) | Pending | – | Pending |

---

**END OF DOCUMENT – AC-DOC-003**
