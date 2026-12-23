# BLOOMIE — MASTER PLAN DỰ ÁN

> Phần mềm quản lý bán hàng, kho, ca làm, chấm công, lương và công việc cho cửa hàng **thời trang + mỹ phẩm** (web quản lý + máy bán hàng tại quầy + app điện thoại cho nhân viên).
>
> Phiên bản: 1.3 · Ngày lập: 13/12/2026 · Cập nhật: 16/12/2026 (Document Register sau Day 03; Visual Paradigm — D-025; hạn chốt 15/01/2027 — D-043) · Người phụ trách: *(tên bạn)* · Trạng thái: Đang áp dụng

---

## MỤC LỤC

0. [Cách dùng tài liệu này](#0-cách-dùng-tài-liệu-này)
1. [Tóm tắt dự án](#1-tóm-tắt-dự-án)
2. [Mục tiêu bảo vệ và demo — 3 mức hoàn thành](#2-mục-tiêu-bảo-vệ-và-demo--3-mức-hoàn-thành)
3. [Nhịp làm việc cường độ cao](#3-nhịp-làm-việc-cường-độ-cao)
4. [Phân vai công cụ AI](#4-phân-vai-công-cụ-ai)
5. [Bộ công cụ và công nghệ](#5-bộ-công-cụ-và-công-nghệ)
6. [Các giai đoạn dự án (Phase 0 → 12)](#6-các-giai-đoạn-dự-án-phase-0--12)
7. [Danh mục tài liệu (Document Register)](#7-danh-mục-tài-liệu-document-register)
8. [Lộ trình 16 tuần](#8-lộ-trình-16-tuần)
9. [Kế hoạch tuần này theo từng ngày (14/12 → 20/12)](#9-kế-hoạch-tuần-này-theo-từng-ngày-1412--2012)
10. [Khung kế hoạch ngày cho các tuần sau](#10-khung-kế-hoạch-ngày-cho-các-tuần-sau)
11. [Cấu trúc repository và nơi lưu tài liệu](#11-cấu-trúc-repository-và-nơi-lưu-tài-liệu)
12. [Mẫu prompt cho từng AI](#12-mẫu-prompt-cho-từng-ai)
13. [Definition of Done](#13-definition-of-done)
14. [Rủi ro và phương án](#14-rủi-ro-và-phương-án)
15. [Nguyên tắc xuyên suốt](#15-nguyên-tắc-xuyên-suốt)
16. [Phụ lục: các file đã có](#16-phụ-lục-các-file-đã-có)

---

## 0. Cách dùng tài liệu này

- Đây là **bản đồ tổng** của dự án. Muốn biết "bước này làm gì, ra tài liệu gì, dùng công cụ nào, AI nào làm, lưu ở đâu" thì tra ở đây.
- **Tra theo câu hỏi:**

| Bạn muốn biết… | Xem mục |
|---|---|
| Hôm nay làm gì? | 9 (tuần này) hoặc 10 (các tuần sau) |
| Tuần X làm gì, xong cái gì? | 8 |
| Tài liệu Y nằm ở đâu, làm ở bước nào, dùng tool gì? | 7 |
| Bước Z cần những đầu ra nào? | 6 |
| Việc này giao cho GPT, Claude hay Codex? | 4 và 12 |
| Thế nào là "xong"? | 13 |
| Phải xong tối thiểu cái gì để bảo vệ được? | 2 |

- **File theo dõi tiến độ hằng ngày** là `Bloomie - Kế hoạch dự án.xlsx` (sheet Task theo tuần). Tài liệu này là kế hoạch; file Excel là nơi tick trạng thái và ghi giờ thực tế.
- Khi thay đổi quyết định lớn (phạm vi, công nghệ, lịch), ghi vào `DECISION_LOG.md` và cập nhật lại mục liên quan ở đây, tăng số phiên bản ở đầu file.

---

## 1. Tóm tắt dự án

| Hạng mục | Nội dung |
|---|---|
| Tên sản phẩm | **Bloomie** |
| Bài toán | Shop thời trang + mỹ phẩm nhỏ (1–3 cửa hàng, 5–30 nhân viên) đang quản lý rời rạc bằng sổ, Excel, nhóm Zalo: sót đơn online, bán trùng hàng hết, mỹ phẩm hết hạn không ai biết, tính công + hoa hồng + lương mất 1–2 ngày và hay sai, tiền két lệch không truy được ca |
| Điểm khác biệt | **"Ca làm việc" là trục nối mọi phân hệ**: vào ca (chấm công) → mở ca thu ngân → bán hàng (doanh số ghi theo người) → đóng ca đối chiếu tiền → giờ công + doanh số → cuối tháng ra bảng lương + hoa hồng. MISA tách thành 4 app rời |
| Người dùng | Chủ cửa hàng · Quản lý cửa hàng · Thu ngân/nhân viên bán hàng · Nhân viên kho |
| Nền tảng | Web (quản lý + máy bán hàng tại quầy) · App điện thoại riêng cho nhân viên |
| Quy mô | Dữ liệu thiết kế sẵn đa chi nhánh, giao diện bản đầu cho 1 cửa hàng |
| Bối cảnh giả lập | "Bloomie", TP.HCM, 12 nhân viên, ~600 mã hàng, 40% doanh thu từ Facebook/Zalo |
| Mục đích | Portfolio cho vị trí **BA** (trọng tâm), có thêm góc nhìn SA, Developer, QA, DA, DevOps |
| Phạm vi bản đầu | 37 chức năng Bắt buộc (34 trong tài liệu phân tích mục 6 + RPT-04 theo D-020 + PUR-01, PUR-02 theo D-031) |

---

## 2. Mục tiêu bảo vệ và demo — 3 mức hoàn thành

Vì chưa chốt ngày bảo vệ cố định, dự án chia thành 3 mức. **Mức 1 phải xong sớm nhất có thể (cuối Tuần 12)** để dù hạn bị kéo sớm vẫn có cái để bảo vệ. Sau đó làm tối đa lên Mức 2, Mức 3.

### Mức 1 — Tối thiểu để bảo vệ được (BẮT BUỘC, Gate 2, hạn 7/3/2027)

- Bộ tài liệu BA hoàn chỉnh: Vision & Scope, BRD, BPMN As-is/To-be, Use case + đặc tả, User story + tiêu chí nghiệm thu, Business Rules, SRS, ERD + Data Dictionary, Permission Matrix, RTM.
- Prototype giao diện bấm thử được (Figma) cho luồng lõi.
- Web chạy được **luồng xương sống end-to-end** với dữ liệu demo:
  `Đăng nhập → Hàng hóa (biến thể + lô) → Nhập kho → Mở ca thu ngân → Bán tại quầy → Đóng ca → Chấm công (vào/ra ca) → Bảng công tháng → Bảng lương có hoa hồng → Phiếu lương`.
- Deploy được lên mạng, có tài khoản demo cho 4 vai trò.
- Video demo 3–5 phút cho luồng trên.

### Mức 2 — Sản phẩm đầy đủ MVP (MỤC TIÊU CHÍNH, hạn 21/3/2027)

- Đủ 37 chức năng Bắt buộc (D-031), gồm máy quầy cảm ứng (bán hàng, chấm công PIN + ảnh webcam — D-044) và app điện thoại nhân viên (lịch ca, việc, phiếu lương, thông báo).
- Dashboard báo cáo, đơn online, giao việc cho từng người (D-055).
- Kiểm thử UAT theo RTM, có Test Report.

### Mức 3 — Làm tối đa (NẾU CÒN THỜI GIAN, hạn 4/4/2027)

- Các chức năng Nên có: đổi trả, kiểm kê, xuất hủy, đơn nghỉ phép, đổi ca, thu chi, nhật ký thao tác.
- Góc DA: dashboard phân tích bằng SQL + Power BI trên dữ liệu 3 tháng giả lập, KPI Dictionary, Insight Report.
- Góc AI: trợ lý hỏi số liệu ("doanh thu hôm qua", "ai đi muộn nhiều nhất") dùng tool calling, tuân thủ phân quyền.
- Góc DevOps: CI/CD đầy đủ, monitoring cơ bản (uptime, log).
- Case study, README, bộ câu hỏi phỏng vấn.

| Gate | Thời điểm | Điều kiện qua cổng |
|---|---|---|
| Gate 1 — Tài liệu & thiết kế | Cuối Tuần 4 (10/1/2027) | Bộ BA + SA + prototype được tự review và Claude review, không còn lỗi Critical |
| Gate 2 — Mức 1 | Cuối Tuần 12 (7/3/2027) | Luồng xương sống chạy end-to-end trên bản deploy, có video |
| Gate 3 — Mức 2 | Cuối Tuần 14 (21/3/2027) | Đủ 37 chức năng Bắt buộc (D-031), UAT đạt ≥ 90% test case |
| Gate 4 — v1.0 | Cuối Tuần 16 (4/4/2027) | Portfolio hoàn chỉnh, demo trơn tru |

> **Ngày nộp (hạn chốt): 15/01/2027** (D-043, PO chốt 16/12/2026). Mục tiêu đến hạn là Mức 1: Gate 1 24/12/2026, Gate 2 12/01/2027. Mức 2–3 làm sau 15/01 nếu tiếp tục. Lịch theo ngày: `docs/00-initiation/replan-deadline-2027-01-15.md`.

---

## 3. Nhịp làm việc cường độ cao

| Hạng mục | Quy ước |
|---|---|
| Quỹ giờ | **~40 giờ/tuần**: Thứ 2–Thứ 6 mỗi ngày 6 giờ, Thứ 7 7 giờ, Chủ nhật 3–4 giờ tổng kết |
| Chia ngày (6 giờ) | Ca 1 (2,5 giờ): việc khó nhất trong ngày · Ca 2 (2,5 giờ): làm tiếp / review · Ca 3 (1 giờ): cập nhật tài liệu, Excel, nhật ký, chuẩn bị việc ngày mai |
| Đầu ngày (10 phút) | Mở mục 9/10, chọn đúng 3 việc chính của ngày |
| Cuối ngày (15 phút) | Cập nhật trạng thái + giờ thực tế trong Excel, 1 dòng Nhật ký làm việc, commit tài liệu |
| Chủ nhật | Tự review tuần, chạy Claude review cả gói tài liệu tuần đó, xử lý task trễ, chốt kế hoạch tuần sau |
| Tết Nguyên Đán | Mùng 1 Tết rơi vào 6/2/2027: cuối Tuần 8 nghỉ, Tuần 9 (8–14/2) chỉ đặt 6–8 giờ việc nhẹ; không đặt Gate quanh Tết |
| Khi trễ | Trễ ≤ 1 ngày: bù vào Chủ nhật. Trễ > 3 ngày: cắt việc "Nên có" của giai đoạn đó, **không** dời Gate 2 |

> Từ 16/12/2026 (D-043): lịch theo ngày thật, mỗi ngày làm nhiều task, không đặt ngày nghỉ; hạn 15/01/2027 nằm trước Tết nên dòng Tết ở trên không còn áp dụng.

---

## 4. Phân vai công cụ AI

Nguyên tắc: **mỗi việc có 1 AI làm chính, 1 AI phản biện, và bạn là người duyệt cuối** (Product Owner). Không cho 2 AI cùng làm một việc rồi chọn bừa.

| Công cụ | Vai trò chính | Làm gì cụ thể trong Bloomie | Không giao |
|---|---|---|---|
| **GPT (Plus/Business)** | BA, SA, PO, nghiên cứu | Nghiên cứu đối thủ, soạn nháp BRD/use case/user story, đề xuất thiết kế hệ thống, sinh dữ liệu demo, phân tích số liệu | Quyết định business rule thay bạn |
| **Claude (Pro)** | Reviewer, tài liệu, kiến trúc | Review tính nhất quán giữa BPMN – Use case – SRS – AC, tìm luồng ngoại lệ thiếu, chuẩn hóa tài liệu, review kiến trúc, review code/PR, viết README/case study, dựng tài liệu dạng doc/bảng | Sửa code cùng lúc với Codex trên cùng file |
| **Codex** | Developer, DevOps | Code theo từng ticket, viết test, sửa lỗi, Docker, CI/CD, script seed dữ liệu | Nhận yêu cầu chung chung kiểu "làm cả hệ thống"; tự đổi schema/business rule |
| **Google Stitch** | Khám phá giao diện | Sinh phương án màn hình từ prompt + design system | Là bản thiết kế chính thức |
| **Figma** | Thiết kế chính thức | Chỉnh giao diện từ Stitch, component, prototype, handoff | — |
| **Bạn** | Product Owner, người chịu trách nhiệm | Chốt phạm vi, business rule, duyệt mọi tài liệu và code trước khi merge | — |

**Luồng phối hợp chuẩn cho mỗi tài liệu:** GPT soạn nháp → Claude review (phân loại lỗi Critical/Major/Minor) → bạn chốt → lưu vào repo `docs/` → ghi `DECISION_LOG.md` nếu có quyết định mới.

**Luồng phối hợp chuẩn cho mỗi user story:** GPT làm rõ yêu cầu → Claude kiểm tra nghiệp vụ → Figma + API contract → Codex code + test → Claude + bạn review PR → GitHub Actions chạy test → merge → nghiệm thu theo AC → cập nhật RTM.

---

## 5. Bộ công cụ và công nghệ

### 5.1 Công cụ quản lý và phân tích

| Công cụ | Dùng để | Dùng ở Phase |
|---|---|---|
| File Excel `Bloomie - Kế hoạch dự án.xlsx` | Theo dõi task, giờ, tiến độ, rủi ro hằng ngày | Tất cả |
| GitHub (repo `bloomie`) | Nguồn sự thật duy nhất: code + tài liệu Markdown + quyết định | Tất cả |
| GitHub Projects hoặc Jira | Backlog, Epic, Story, Sprint, Bug (chọn 1, khuyên GitHub Projects cho gọn) | 4 trở đi |
| draw.io (diagrams.net) — **từ Day 03 thay bằng Visual Paradigm cho BPMN, use case (D-025); PO vẽ tay theo hình tham chiếu, không dùng VP AI (D-030)** | BPMN, use case, sequence, activity, state, context, kiến trúc | 2, 3, 5, 6 |
| dbdiagram.io | ERD | 5 |
| Google Forms + Sheets | Khảo sát chủ shop/nhân viên (nếu làm) | 2 |
| Claude Docs / Google Docs / Word | Tài liệu dài để người khác đọc (BRD, SRS, case study) | 3, 12 |

### 5.2 Thiết kế

| Công cụ | Dùng để | Phase |
|---|---|---|
| Google Stitch | Sinh phương án giao diện từ design system + prompt | 4 |
| Figma (+ FigJam) | Sitemap, user flow, wireframe, giao diện chính thức, prototype | 4 |
| Lucide Icons | Bộ icon thống nhất | 4, 8 |

### 5.3 Công nghệ phát triển (đề xuất cho Bloomie)

| Lớp | Công nghệ | Lý do chọn |
|---|---|---|
| Frontend (web + iOS + Android) | **Expo** (React Native + TypeScript, Expo Router, Expo SDK; react-native-web cho bản web) — **một codebase cho cả 3 nền tảng** (D-023) | Expo Go xem nhanh trên điện thoại bằng QR; EAS Build build iOS/Android trên cloud (không cần Mac, không cần Android Studio/Xcode); EAS Update cập nhật OTA; có sẵn API camera, vị trí, thông báo đẩy |
| ~~Web riêng React + Vite + Ant Design~~ | Thay bằng Expo web (D-023) | Ant Design là thư viện web, không dùng được trong React Native → chọn thư viện UI cho RN ở Tuần 4 (ADR) |
| Backend | Java 21 + Spring Boot 3 (Web, Security + JWT, Data JPA, Validation), kiến trúc **microservices** (D-022) — số service, API gateway, giao tiếp giữa service chốt ở DOC-29/ADR Tuần 4 | PO chọn microservices để thể hiện kỹ năng kiến trúc phân tán; ngôn ngữ backend giữ Java/Spring Boot cho tới khi PO đổi |
| Database | **PostgreSQL** | Bán hàng, kho, lương là dữ liệu giao dịch cần ràng buộc chặt và giao dịch ACID (trừ tồn + ghi doanh số + cộng tiền ca phải cùng thành công); ERD quan hệ trình bày rõ khi bảo vệ BA/SA |
| Cache/hàng đợi | Redis (giai đoạn sau, cho phiên đăng nhập và tác vụ nền) | Chỉ thêm khi cần |
| Lưu ảnh | Local storage khi dev, S3-compatible (MinIO/Cloudflare R2) khi deploy | Ảnh webcam chấm công (D-044), ảnh sản phẩm |
| API docs | OpenAPI/Swagger | Hợp đồng API giữa web/app và backend |
| Kiểm thử | JUnit 5 + Mockito, Testcontainers, Vitest, Playwright, Postman | Unit, integration, E2E, API |
| DevOps | Docker, Docker Compose, GitHub Actions, Nginx, VPS Linux, Let's Encrypt | Deploy demo thật |
| Dữ liệu & phân tích (Mức 3) | SQL, Python (Pandas, Faker), Power BI | Dashboard DA, dữ liệu giả lập 3 tháng |
| AI trong sản phẩm (Mức 3) | API LLM + tool calling gọi API nghiệp vụ của Bloomie | Trợ lý hỏi số liệu, tôn trọng phân quyền; có chi phí API riêng |

> Ghi chú: đề xuất ban đầu là modular monolith. **Ngày 15/12/2026 PO chốt microservices (D-022).** Vì nghiệp vụ là giao dịch tiền và tồn kho, thiết kế ở Tuần 4 phải trả lời: một giao dịch bán hàng chạm Sales + Inventory + Cash nằm trong cùng service hay cần saga/outbox; mỗi service một schema PostgreSQL riêng. Rủi ro độ phức tạp ghi ở R16.

### 5.4 Mức độ ưu tiên học/công nghệ

| Mức | Công nghệ |
|---|---|
| P0 — bắt buộc cho Mức 1–2 | Git/GitHub, draw.io, Figma, Stitch, Expo (React Native + TS, Expo Router, EAS), Spring Boot (microservices, API gateway), PostgreSQL, Swagger, Postman, Docker Compose, GitHub Actions, Nginx |
| P1 — cho Mức 3 | Playwright, Testcontainers, Redis, Power BI, Python/Pandas/Faker, LLM API + tool calling, Uptime Kuma |
| P2 — chỉ khi dư thời gian | Prometheus/Grafana, k6, OWASP ZAP, message broker (nếu ADR chọn giao tiếp bất đồng bộ) |

---

## 6. Các giai đoạn dự án (Phase 0 → 12)

Mỗi Phase ghi rõ: **mục tiêu · đầu ra · công cụ · AI làm chính / review · tuần thực hiện**. Mã tài liệu (DOC-xx) tra ở mục 7.

### Phase 0 — Khởi tạo dự án ✅ (đã xong 7–13/12)

- **Mục tiêu:** chốt đề tài, lý do tồn tại, phạm vi sơ bộ.
- **Đầu ra:** Project Context, Vision & Scope, danh sách chức năng MoSCoW, quy tắc nghiệp vụ v1, kế hoạch Excel.
- **Công cụ:** Claude Docs, Excel. **AI:** Claude.

### Phase 1 — Nghiên cứu sản phẩm & đối thủ (Tuần 1)

- **Mục tiêu:** hiểu thị trường và học cách các phần mềm khác tổ chức nghiệp vụ, để Bloomie có điểm khác biệt.
- **Phân tích mỗi hệ thống theo 7 góc:** Business (giải quyết bài toán gì) · Process (bắt đầu/kết thúc ra sao) · User (ai làm, ai duyệt) · UI/UX (vì sao màn hình như vậy) · System (phân hệ nối nhau thế nào) · Data (thu thập dữ liệu gì) · AI (AI tham gia ở đâu).
- **Hệ thống tham khảo:** MISA AMIS (đã khảo sát: Công việc, Chấm công, Tiền lương, eShop), KiotViet, Sapo, Base.vn (phần HRM/Workflow), Haravan (POS). Chỉ dùng thông tin công khai hoặc tài khoản dùng thử của bạn.
- **Đầu ra:** DOC-02 Benchmark & Feature Matrix, DOC-03 Gap Analysis & Value Proposition.
- **Công cụ:** Excel/Sheets, trình duyệt. **AI:** GPT làm chính, Claude review.

### Phase 2 — Business Discovery (Tuần 1)

- **Mục tiêu:** hiểu người dùng thật và quy trình hiện tại.
- **Đầu ra:** DOC-04 Stakeholder Register + ma trận quyền lực/quan tâm, DOC-05 Persona (4), DOC-06 Kế hoạch phỏng vấn + bộ câu hỏi, DOC-07 Biên bản phỏng vấn + Pain Points, DOC-08 BPMN As-is, DOC-09 BPMN To-be (QT-01 → QT-08), DOC-10 Glossary.
- **Công cụ:** Google Forms (nếu khảo sát), draw.io. **AI:** GPT soạn câu hỏi/nháp, Claude review BPMN với business rule.
- **Lưu ý bắt buộc:** nếu không phỏng vấn được người thật, ghi rõ "giả định" trong tài liệu. **Không** tự bịa kết quả khảo sát rồi trình bày như dữ liệu thật.

### Phase 3 — Business Analysis (Tuần 1–3)

- **Mục tiêu:** đặc tả yêu cầu đủ rõ để thiết kế và code không phải đoán.
- **Đầu ra:** DOC-11 BRD, DOC-12 Business Rules (BR-xx), DOC-13 Use Case Diagram, DOC-14 Use Case Specifications, DOC-15 User Stories + Acceptance Criteria (Given/When/Then), DOC-16 Permission Matrix (vai trò × chức năng), DOC-17 SRS (FR + NFR + đặc tả màn hình), DOC-18 RTM v1.
- **Công cụ:** draw.io, Claude Docs/Word, Excel (RTM). **AI:** GPT soạn, Claude review chéo BPMN ↔ Use case ↔ SRS ↔ AC.

### Phase 4 — UI/UX Design (Tuần 3–4)

- **Mục tiêu:** có giao diện chính thức và prototype bấm thử cho luồng lõi.
- **Các bước:** Persona (đã có) → Information Architecture/Sitemap → User Flow → Wireframe low-fi → **Stitch** sinh phương án → **Figma** chỉnh thành hi-fi + Design System + component → Prototype → tự test với 2–3 người (usability) → handoff.
- **Đầu ra:** DOC-19 Sitemap + User Flow, DOC-20 Wireframe, DOC-21 Design System Bloomie, DOC-22 Figma hi-fi + Prototype, DOC-23 Ghi chú usability test.
- **Phải có thêm các trạng thái:** đang tải, trống, lỗi, không có quyền, xác nhận xóa, thông báo thành công; giao diện app điện thoại.
- **Công cụ:** Figma/FigJam, Stitch. **AI:** GPT viết prompt màn hình từ SRS, Stitch sinh, Claude review giao diện với yêu cầu.

### Phase 5 — System Analysis (Tuần 3)

- **Đầu ra:** DOC-24 System Context Diagram, DOC-25 ERD + Data Dictionary, DOC-26 State Machine (đơn online, ca thu ngân, bảng lương, đơn từ), DOC-27 Sequence Diagram (thanh toán POS, chấm công, tính lương), DOC-28 Activity Diagram (tính lương, chốt công).
- **Công cụ:** draw.io, dbdiagram.io. **AI:** GPT thiết kế, Claude review.

### Phase 6 — Solution Architecture (Tuần 4)

- **Đầu ra:** DOC-29 High-Level Architecture (microservices theo D-022; ranh giới dự kiến từ các module Identity, Catalog, Inventory, Sales, Shift & Cash, Attendance, Payroll, Task, Report, Notification), DOC-30 API Specification (OpenAPI), DOC-31 ADR (các quyết định: DB, kiến trúc, mobile, auth…), DOC-32 Security & RBAC design, DOC-33 Deployment Diagram.
- **Công cụ:** draw.io, Swagger Editor. **AI:** GPT đề xuất, Claude review kiến trúc.

### Phase 7 — Product Planning (Tuần 3–4)

- **Đầu ra:** DOC-34 Epic list + Product Backlog (user story có story point), DOC-35 Sprint Plan (sprint 1 tuần), DOC-36 Definition of Done, DOC-37 Release Plan (Gate 1–4).
- **Công cụ:** GitHub Projects/Jira, Excel. **AI:** GPT chia nhỏ, Claude kiểm tra phụ thuộc.

### Phase 8 — Project Setup (đầu Tuần 5)

- **Đầu ra:** repo monorepo (`apps/web`, `apps/mobile`, `backend`, `docs`), Docker Compose (PostgreSQL), quy ước code (ESLint, Prettier, Checkstyle), CI chạy lint + test + build, `AGENTS.md` (hướng dẫn Codex), `CLAUDE.md` (hướng dẫn Claude), `.env.example`, nhánh `main/develop/feature/*`.
- **AI:** Codex làm chính, Claude review cấu hình.

### Phase 9 — Development (Tuần 5–13)

- **Thứ tự module:** Nền tảng (auth, RBAC, chi nhánh, nhân viên, audit log) → Hàng hóa & kho → Bán tại quầy + ca thu ngân → Đơn online → Ca làm + xếp ca → App + chấm công → Bảng công + việc theo ca → Lương + phiếu lương + thông báo → Báo cáo → Nên có.
- **Quy tắc:** mỗi ticket = 1 user story có AC; Codex làm theo ticket; mỗi PR có test; không merge code chưa hiểu.
- **Đầu ra:** code + test + Swagger + DOC-38 Seed data (1 tháng dữ liệu demo).

### Phase 10 — Quality Assurance (xuyên suốt, tập trung Tuần 14–15)

- **Đầu ra:** DOC-39 Test Plan, DOC-40 Test Case (theo RTM), DOC-41 Bug Report log, DOC-42 UAT Report, DOC-43 Test Summary Report.
- **Loại test:** unit (JUnit, Vitest) · integration (Testcontainers) · API (Postman) · E2E luồng xương sống (Playwright) · UAT theo vai trò.
- **AI:** GPT viết test case từ AC, Codex viết test tự động, Claude kiểm tra độ phủ.

### Phase 11 — DevOps & Deployment (Tuần 12 và 15)

- **Đầu ra:** Dockerfile, Docker Compose production, GitHub Actions deploy, Nginx + HTTPS + domain, backup database hằng ngày, DOC-44 Hướng dẫn triển khai + vận hành (runbook).
- **Môi trường:** Local → Staging (Tuần 12, cho Gate 2) → Production demo (Tuần 15).
- **AI:** Codex làm, Claude review bảo mật.

### Phase 12 — Portfolio & Bảo vệ (Tuần 16)

- **Đầu ra:** DOC-45 README, DOC-46 Case Study (bài toán → phân tích → giải pháp → kết quả), DOC-47 Video demo, DOC-48 Slide bảo vệ, DOC-49 Bộ câu hỏi phỏng vấn + câu trả lời, tài khoản demo 4 vai trò.
- **AI:** Claude viết case study/README, GPT luyện phỏng vấn.

---

## 7. Danh mục tài liệu (Document Register)

Trạng thái: ⬜ chưa làm · 🟨 đang làm · ✅ xong. Đường dẫn tính từ thư mục gốc repo.

| Mã | Tài liệu | Phase | Tuần | Công cụ | AI làm / review | Lưu tại | TT |
|---|---|---|---|---|---|---|---|
| DOC-01 | Vision & Scope + chức năng MoSCoW + BR v1 | 0 | 0 | Claude Docs | Claude / bạn | `docs/00-initiation/` (link Claude Doc) | ✅ |
| DOC-02 | Benchmark & Feature Matrix | 1 | 1 | Excel | GPT / Claude | `docs/01-research/feature-matrix.xlsx` | 🟨 Nháp v1.1 (29/45 tiêu chí có nguồn; thêm nhóm Mua hàng 16/12, D-031) |
| DOC-03 | Gap Analysis & Value Proposition | 1 | 1 | Markdown | GPT / Claude | `docs/01-research/gap-analysis.md` | 🟨 Nháp v1.0 |
| DOC-04 | Stakeholder Register + Power/Interest | 2 | 1 | Markdown, draw.io | GPT / Claude | `docs/02-discovery/stakeholders.md` | 🟨 Nháp v1.0 (chưa phỏng vấn xác nhận) |
| DOC-05 | 4 Persona | 2 | 1 | Figma/Markdown | GPT / Claude | `docs/02-discovery/personas.md` | 🟨 Nháp v1.0 (giả định) |
| DOC-06 | Kế hoạch + bộ câu hỏi phỏng vấn | 2 | 1 | Markdown, Forms | GPT / Claude | `docs/02-discovery/interview-plan.md` | 🟨 Nháp v1.0 (chưa hẹn phỏng vấn) |
| DOC-07 | Biên bản phỏng vấn + Pain Points | 2 | 1 | Markdown | Bạn / GPT tổng hợp | `docs/02-discovery/interview-notes/` (`pain-point-analysis.md`, `INT-0x_*.md`) | 🟨 Nháp v1.0 (chưa phỏng vấn — giả thuyết) |
| DOC-08 | BPMN As-is | 2 | 1 | Visual Paradigm — PO vẽ tay theo hình tham chiếu (D-025, D-030) | Claude đặc tả + hình / bạn vẽ, nghiệm thu | `docs/02-discovery/bpmn/as-is/` | 🟨 v1.2: 6 sơ đồ `.bpmn` + `.svg` Claude sinh (D-036), chờ PO nghiệm thu |
| DOC-09 | BPMN To-be QT-01 → QT-08 | 2 | 1 | BPMN 2.0 `.bpmn` + `.svg` do Claude sinh, mở bằng Visual Paradigm (D-025, D-036) | Claude đặc tả + sinh sơ đồ + review / PO duyệt | `docs/02-discovery/bpmn/to-be/` | ✅ v1.3 (18/12): 8 quy trình, 12 sơ đồ, review không còn Critical; PO-5 → PO-13 đã chốt |
| DOC-10 | Business Glossary | 2 | 1 | Markdown | GPT / Claude | `docs/02-discovery/glossary.md` | 🟨 Nháp v1.0 (42 thuật ngữ) |
| DOC-11 | BRD | 3 | 2 | Docs/Word | GPT / Claude | `docs/03-analysis/BRD.md` | 🟨 v1.0 nháp (16/12) |
| DOC-12 | Business Rules BR-xx | 3 | 1–2 | Markdown | Bạn chốt / Claude review | `docs/03-analysis/business-rules.md` | ✅ v1.1 — PO duyệt 14/12 (giả định chờ phỏng vấn) |
| DOC-13 | Use Case Diagram | 3 | 1 | Visual Paradigm (D-025) | Bạn / Claude review | `docs/03-analysis/` (ảnh + nguồn VP) | 🟨 v1.0 nháp: `use-case-diagram.md` + `.puml`, 30 UC (16/12) |
| DOC-14 | Use Case Specifications | 3 | 2 | Markdown | GPT / Claude | `docs/03-analysis/use-cases/UC-xx.md` | 🟨 v1.0 nháp: 8 UC lõi (16/12) |
| DOC-15 | User Stories + AC | 3 | 2 | Markdown → GitHub Projects | GPT / Claude | `docs/03-analysis/user-stories.md` | 🟨 v1.4 nháp: 37 story, 142 AC (23/12) |
| DOC-16 | Permission Matrix | 3 | 1 | Excel | GPT / Claude | `docs/03-analysis/permission-matrix.xlsx` | 🟨 v1.0 nháp, chờ PO-14 → PO-16 (16/12) |
| DOC-17 | SRS | 3 | 3 | Docs/Word | GPT / Claude | `docs/03-analysis/SRS.md` | 🟨 v1.2 nháp: 107 FR, NFR-01 → 16, đặc tả 32 màn Mức 1 (23/12) |
| DOC-18 | RTM | 3, 10 | 3 → 15 | Excel | Claude / bạn | `docs/03-analysis/RTM.xlsx` | 🟨 v1.2 nháp + `RTM.md`: 37 story ↔ 107 FR ↔ 47 màn, 0 lỗ hổng (23/12) |
| DOC-19 | Sitemap + User Flow | 4 | 3 | FigJam | GPT / Claude | Figma + `docs/04-ui-ux/` | 🟨 v1.0 nháp: `sitemap.md`, `user-flows.md` (16/12) |
| DOC-20 | Wireframe | 4 | 4 | Figma | Bạn / Claude | Figma | 🟨 low-fi 32 màn Mức 1 (SVG): `docs/04-ui-ux/wireframes.md` (18/12); Figma chưa |
| DOC-21 | Design System Bloomie | 4 | 4 | Figma, Markdown | Claude / bạn | Figma + `docs/04-ui-ux/design-system.md` | 🟨 v0.1 nháp Markdown: token, component, khối DESIGN.md (18/12); Figma chưa |
| DOC-22 | Giao diện hi-fi + Prototype | 4 | 4 | Stitch → Figma | Stitch / Claude review | Figma | ⬜ prompt sẵn `docs/04-ui-ux/stitch-prompts-muc1.md`; chặn: thiếu `STITCH_API_KEY` trong phiên (18/12) |
| DOC-23 | Ghi chú usability test | 4 | 4 | Markdown | Bạn | `docs/04-ui-ux/usability.md` | ⬜ |
| DOC-24 | System Context Diagram | 5 | 3 | SVG (Claude sinh) | GPT / Claude | `docs/05-system/` | 🟨 Module Catalog v1.0 đã chốt (D-043, 18/12) + fig-31; System Context Diagram Tuần 3 |
| DOC-25 | ERD + Data Dictionary | 5 | 3 | dbdiagram.io | GPT / Claude | `docs/05-system/erd.dbml`, `data-dictionary.md` | 🟨 v1.0 nháp: 49 bảng (16/12) |
| DOC-26 | State Machine Diagrams | 5 | 3 | draw.io | GPT / Claude | `docs/05-system/state-machines.md` + `.puml` (D-025: không dùng draw.io) | 🟨 v1.0 nháp: 12 SM (18/12) |
| DOC-27 | Sequence Diagrams | 5 | 3 | draw.io | GPT / Claude | `docs/05-system/sequence-diagrams.md` + `.puml` | 🟨 v1.0 nháp: SD-01 → 04 (18/12) |
| DOC-28 | Activity Diagrams | 5 | 3 | draw.io | GPT / Claude | `docs/05-system/act-*.drawio` | ⬜ |
| DOC-29 | High-Level Architecture | 6 | 4 | draw.io | GPT / Claude | `docs/06-architecture/hla.md` | 🟨 v1.0 nháp: 5 service + gateway (18/12) |
| DOC-30 | API Specification | 6 | 4 | Swagger | GPT / Claude | `docs/06-architecture/openapi.yaml` | 🟨 v0.2 phác: 30 thao tác Mức 1, đã validate (18/12) |
| DOC-31 | ADR (quyết định kiến trúc) | 6 | 4 | Markdown | GPT / Claude | `docs/adr/ADR-xxx.md` | 🟨 ADR-001 → 005 Đề xuất (18/12) |
| DOC-32 | Security & RBAC Design | 6 | 4 | Markdown | GPT / Claude | `docs/06-architecture/security.md` | ⬜ |
| DOC-33 | Deployment Diagram | 6 | 4 | draw.io | GPT / Claude | `docs/06-architecture/deployment.drawio` | ⬜ |
| DOC-34 | Epic + Product Backlog | 7 | 3 | GitHub Projects | GPT / Claude | GitHub Projects | 🟨 dữ liệu sẵn `docs/07-planning/product-backlog.md` + `.csv` (18/12); chưa tạo trên GitHub |
| DOC-35 | Sprint Plan | 7 | 4 → 15 | GitHub Projects + Excel | Bạn | GitHub Projects | ⬜ |
| DOC-36 | Definition of Done | 7 | 4 | Markdown | Claude | `docs/07-planning/dod.md` (xem mục 13) | 🟨 |
| DOC-37 | Release Plan | 7 | 4 | Markdown | Bạn | `docs/07-planning/release-plan.md` | ⬜ |
| DOC-38 | Seed data demo | 9 | 13 | Script | Codex / Claude | `backend/src/main/resources/seed/` | ⬜ |
| DOC-39 | Test Plan | 10 | 5 | Markdown | GPT / Claude | `docs/10-testing/test-plan.md` | ⬜ |
| DOC-40 | Test Cases | 10 | 6 → 14 | Excel | GPT / Claude | `docs/10-testing/test-cases.xlsx` | ⬜ |
| DOC-41 | Bug log | 10 | 6 → 15 | GitHub Issues | Bạn | GitHub Issues | ⬜ |
| DOC-42 | UAT Report | 10 | 15 | Markdown | Bạn / Claude | `docs/10-testing/uat-report.md` | ⬜ |
| DOC-43 | Test Summary Report | 10 | 15 | Markdown | Claude | `docs/10-testing/test-summary.md` | ⬜ |
| DOC-44 | Runbook triển khai + vận hành | 11 | 12, 15 | Markdown | Codex / Claude | `docs/11-devops/runbook.md` | ⬜ |
| DOC-45 | README | 12 | 16 | Markdown | Claude | `README.md` | ⬜ |
| DOC-46 | Case Study | 12 | 16 | Docs | Claude / bạn | `docs/12-portfolio/case-study.md` | ⬜ |
| DOC-47 | Video demo | 12 | 12, 16 | Loom/OBS | Bạn | Link trong README | ⬜ |
| DOC-48 | Slide bảo vệ | 12 | 16 | Slides | Claude / bạn | `docs/12-portfolio/` | ⬜ |
| DOC-49 | Bộ câu hỏi phỏng vấn | 12 | 16 | Markdown | GPT / Claude | `docs/12-portfolio/interview-qa.md` | ⬜ |
| — | Project Context, Decision Log, Progress, Handoff | Tất cả | Liên tục | Markdown | Bạn | `docs/PROJECT_CONTEXT.md`, `DECISION_LOG.md`, `PROGRESS.md`, `HANDOFF.md` | ✅ Tạo 14/12 |

---

## 8. Lộ trình 16 tuần

> **Đã thay bằng D-043 (16/12/2026):** lịch theo ngày thật đến hạn chốt 15/01/2027, xem `docs/00-initiation/replan-deadline-2027-01-15.md`. Bảng dưới giữ để tham chiếu thứ tự và nội dung công việc.

Bắt đầu Thứ 2, 14/12/2026 · Kết thúc Chủ nhật, 4/4/2027 · ~40 giờ/tuần.

| Tuần | Ngày | Trọng tâm | Đầu ra chính | AI/công cụ chính | Mốc |
|---|---|---|---|---|---|
| 1 | 14–20/12 | Nghiên cứu + Discovery + bắt đầu Analysis | DOC-02 → DOC-10, DOC-13, DOC-16, BR chốt | GPT + Claude, draw.io | |
| 2 | 21–27/12 | Business Analysis | DOC-11 BRD, DOC-14 Use case spec, DOC-15 User story + AC | GPT + Claude | |
| 3 | 28/12–3/1 | SRS + System Analysis + Planning | DOC-17 SRS, DOC-19, DOC-24 → DOC-28, DOC-18 RTM v1, DOC-34 Backlog | GPT + Claude, dbdiagram, FigJam | |
| 4 | 4–10/1 | UI/UX + Kiến trúc | DOC-20 → DOC-23, DOC-29 → DOC-33, DOC-35 → DOC-37 | Stitch → Figma, Claude review | **Gate 1** |
| 5 | 11–17/1 | Setup + Nền tảng | Repo, CI, Docker; auth, RBAC, chi nhánh, nhân viên, audit log; DOC-39 | Codex + Claude | |
| 6 | 18–24/1 | Hàng hóa & kho | Biến thể, lô/hạn dùng, nhà cung cấp + đơn đặt hàng NCC, nhận hàng theo đơn (D-031), tồn, cảnh báo, khách hàng | Codex | +~2 ngày cho PUR-01/02 (ước lượng) |
| 7 | 25–31/1 | Bán tại quầy + ca thu ngân | POS, giảm giá + PIN, thanh toán QR, in hóa đơn, mở/đóng ca | Codex + Claude | |
| 8 | 1–7/2 | Đơn online + ca làm | Đơn online + giữ tồn, danh mục ca, lưới xếp ca *(làm đến khoảng 4/2, sau đó nghỉ Tết)* | Codex | |
| 9 | 8–14/2 | **Tết** — nhẹ | Review tài liệu, cập nhật RTM, test thủ công những gì đã có | Bạn | |
| 10 | 15–21/2 | App nhân viên + chấm công | App: đăng nhập, lịch ca, đăng ký ca; máy quầy: vào/ra ca bằng PIN + ảnh webcam (D-044); tính muộn/giờ công | Codex | |
| 11 | 22–28/2 | Bảng công + việc + lương (1) | Chỉnh công, bảng công tháng, giao việc, chính sách lương, tạm ứng | Codex | |
| 12 | 1–7/3 | Lương (2) + deploy staging | Engine tính lương + test, bảng lương duyệt/khóa, phiếu lương app, thông báo; deploy staging; video Mức 1 | Codex + Claude | **Gate 2 (Mức 1)** |
| 13 | 8–14/3 | Báo cáo + hoàn thiện MVP | Dashboard, doanh số NV, lợi nhuận gộp; seed data; dọn lỗi | Codex | |
| 14 | 15–21/3 | Kiểm thử + Nên có | Test case theo RTM, Playwright luồng lõi, UAT vòng 1; đổi trả, kiểm kê, nghỉ phép (nếu kịp) | GPT + Codex + Claude | **Gate 3 (Mức 2)** |
| 15 | 22–28/3 | Mức 3 + Production | Dashboard DA/Power BI hoặc trợ lý AI (chọn 1); sửa lỗi; deploy production + HTTPS + backup | Codex + Claude | |
| 16 | 29/3–4/4 | Portfolio + bảo vệ | README, case study, video, slide, câu hỏi phỏng vấn, tài khoản demo | Claude + GPT | **Gate 4 (v1.0)** |

---

## 9. Kế hoạch tuần này theo từng ngày (14/12 → 20/12)

**Mục tiêu tuần:** xong toàn bộ Business Discovery và phần đầu Business Analysis, để Tuần 2 chỉ còn viết đặc tả.
**Tổng:** ~41 giờ.

### Thứ 2 — 14/12 · Khởi động hạ tầng tài liệu + chốt luật nghiệp vụ (6 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 1,0 | Tạo repo GitHub `bloomie`, khung thư mục `docs/` (mục 11), README tạm, `PROJECT_CONTEXT.md`, `DECISION_LOG.md`, `PROGRESS.md` | Repo có cấu trúc | GitHub, Codex hoặc tự làm | Push lên GitHub, có 4 file |
| 1,0 | Chốt 6 câu hỏi mở (hoa hồng, đơn online, ngày lễ, phạt muộn, lệch két, tester) → cập nhật BR | DOC-12 BR v1.1 | Bạn chốt, Claude cập nhật tài liệu | Không còn câu hỏi mở nào trong BR |
| 1,0 | Glossary ~30 thuật ngữ (SKU, biến thể, lô, FEFO, tồn khả dụng, ca thu ngân, chốt công…) | DOC-10 | GPT soạn, Claude review | Mỗi thuật ngữ có định nghĩa + ví dụ |
| 1,5 | Stakeholder Register + ma trận quyền lực/quan tâm | DOC-04 | GPT soạn, Claude review, draw.io | Có bảng + hình 2×2 |
| 1,5 | Kế hoạch phỏng vấn + 15–20 câu hỏi cho chủ shop, 8–10 câu cho nhân viên; nhắn hẹn 1–2 người | DOC-06 | GPT soạn, Claude review | Có lịch hẹn ít nhất 1 người |

### Thứ 3 — 15/12 · Persona + nghiên cứu đối thủ (6 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 2,0 | 4 persona: mục tiêu, nỗi đau, thói quen thiết bị, câu trích dẫn đặc trưng | DOC-05 | GPT soạn, Claude review | Mỗi persona liên kết với vai trò hệ thống |
| 2,5 | Feature Matrix: MISA (có ghi chú khảo sát), KiotViet, Sapo, Base HRM, Haravan × ~40 chức năng của Bloomie | DOC-02 | GPT nghiên cứu web công khai, Excel | Mỗi ô có ✓/✗/một phần + nguồn |
| 1,5 | Gap Analysis + Value Proposition (vì sao Bloomie khác: ca làm là trục; hoa hồng + lương tự động; FEFO mỹ phẩm) | DOC-03 | GPT soạn, Claude phản biện | 1 trang, 3 điểm khác biệt có bằng chứng từ matrix |

### Thứ 4 — 16/12 · Phỏng vấn + BPMN As-is (6 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 1,0 | Phỏng vấn chủ shop #1 (ghi âm nếu được đồng ý) | Ghi âm/ghi chép | Bạn | Đủ câu hỏi chính |
| 1,0 | Viết biên bản + rút Pain Points (đánh dấu rõ: thực tế / giả định) | DOC-07 | Bạn viết, GPT gom nhóm pain point | Mỗi pain point gắn 1 chức năng xử lý |
| 4,0 | BPMN As-is: (1) bán tại quầy + đơn Facebook, (2) xếp ca + chấm công sổ, (3) tính lương cuối tháng bằng Excel | DOC-08 (3 sơ đồ) | Visual Paradigm (D-025, D-030), Claude review | Có swimlane theo vai trò, điểm đau đánh dấu đỏ |

> Không phỏng vấn được hôm nay → đổi sang Thứ 6 hoặc Thứ 7, làm BPMN trước.

### Thứ 5 — 17/12 · BPMN To-be (1) (6 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 4,0 | To-be QT-01 Bán tại quầy, QT-02 Đơn online, QT-03 Đặt hàng & nhận hàng (D-031), QT-04 Xếp ca | DOC-09 (4 sơ đồ) | Visual Paradigm (D-025, D-030) | Có nhánh ngoại lệ: hết tồn, lô hết hạn, giảm giá vượt ngưỡng, hủy đơn, nhận thiếu/thừa/hỏng, nhập không có đơn |
| 1,0 | Claude review 4 sơ đồ với BR-01 → BR-15 | Danh sách lỗi | Claude | Lỗi phân loại Critical/Major/Minor |
| 1,0 | Sửa theo review, commit | DOC-09 v1 | Visual Paradigm | Không còn lỗi Critical |

### Thứ 6 — 18/12 · BPMN To-be (2) + bức tranh hệ thống (6 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 4,0 | To-be QT-05 Chấm công, QT-06 Ca thu ngân, QT-07 Việc theo ca, QT-08 Tính lương | DOC-09 (4 sơ đồ còn lại) | Visual Paradigm, Claude review | Có ngoại lệ: quên chấm, ngoài bán kính, lệch két > 200k, bảng lương đã khóa |
| 2,0 | Module Catalog + sơ đồ phân hệ liên kết qua "ca làm" (bản nháp context) | Nháp DOC-24 | draw.io, GPT | Mỗi module ghi dữ liệu sở hữu + dữ liệu dùng chung |

### Thứ 7 — 19/12 · Use case + phân quyền (7 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI | Xong khi |
|---|---|---|---|---|
| 2,0 | Use Case Diagram tổng (4 actor, ~30 use case, include/extend) | DOC-13 | Visual Paradigm (D-025), Claude review | Mọi chức năng Bắt buộc có use case tương ứng |
| 2,0 | Permission Matrix: 4 vai trò × ~50 quyền (xem/thêm/sửa/xóa/duyệt) | DOC-16 | Excel, GPT nháp, Claude review | Khớp BR và phần phân quyền trong tài liệu phân tích |
| 3,0 | Đặc tả 2 use case mẫu chuẩn: UC Bán tại quầy, UC Đóng ca thu ngân (luồng chính, luồng thay thế, ngoại lệ, tiền/hậu điều kiện, BR liên quan) | DOC-14 (2 UC đầu) | GPT soạn, Claude review | Dùng làm khuôn cho các UC còn lại ở Tuần 2 |

### Chủ nhật — 20/12 · Tổng kết tuần (4 giờ)

| Giờ | Việc | Đầu ra | Công cụ / AI |
|---|---|---|---|
| 1,5 | Claude review cả gói Tuần 1 (tính nhất quán BR ↔ BPMN ↔ Use case ↔ phân quyền) | Danh sách vấn đề | Claude |
| 1,0 | Sửa vấn đề Critical/Major | Tài liệu v1 | Bạn |
| 0,5 | Discovery Report 1 trang (đã biết gì, quyết định gì, còn giả định gì) | `docs/02-discovery/discovery-report.md` | Claude |
| 1,0 | Cập nhật Excel (trạng thái, giờ), Decision Log, Progress; chọn 3 việc ưu tiên Thứ 2 Tuần 2 | Excel + `PROGRESS.md` | Bạn |

**Kết quả phải có cuối tuần 1:** DOC-02, 03, 04, 05, 06, 07 (ít nhất 1 cuộc phỏng vấn hoặc ghi "chưa phỏng vấn được"), 08, 09, 10, 12 v1.1, 13, 16, 2 UC đầu của DOC-14.

---

## 10. Khung kế hoạch ngày cho các tuần sau

Mỗi Chủ nhật, dùng khung dưới đây để lập bảng ngày cho tuần kế tiếp (giống mục 9), rồi nhập task vào Excel.

### Tuần 2 (21–27/12) — Business Analysis

| Ngày | Việc chính |
|---|---|
| T2 | Đặc tả UC nhóm Bán hàng còn lại (đơn online, đổi giá, khách hàng) |
| T3 | Đặc tả UC Kho + Hàng hóa (biến thể, lô, nhập, cảnh báo) |
| T4 | Đặc tả UC Ca làm + Chấm công + Chỉnh công |
| T5 | Đặc tả UC Lương + Tạm ứng + Phiếu lương + Việc theo ca |
| T6 | User story + AC (Given/When/Then) cho 37 chức năng Bắt buộc (phần 1) |
| T7 | User story + AC (phần 2); BRD bản nháp |
| CN | Claude review cả bộ; hoàn thiện BRD; tổng kết tuần |

### Tuần 3 (28/12–3/1) — SRS + System Analysis

| Ngày | Việc chính |
|---|---|
| T2 | ERD + Data Dictionary (đa chi nhánh, biến thể, lô, ca, công, lương) |
| T3 | State machine (đơn online, ca thu ngân, bảng lương, đơn từ) + sequence (thanh toán POS, chấm công, tính lương) |
| T4 | Sitemap web + app, user flow 4 luồng chính |
| T5 | SRS phần yêu cầu chức năng + NFR |
| T6 | SRS phần đặc tả màn hình (trường, validate, thông báo lỗi) — nhóm Bán hàng & Kho |
| T7 | SRS đặc tả màn hình nhóm Nhân sự & Lương; RTM v1; Product Backlog trên GitHub Projects |
| CN | Claude review SRS ↔ ERD ↔ AC; tổng kết |

### Tuần 4 (4–10/1) — UI/UX + Kiến trúc · **Gate 1**

| Ngày | Việc chính |
|---|---|
| T2 | Wireframe web luồng lõi (POS, xếp ca, bảng công, bảng lương) |
| T3 | Design System Bloomie trong Figma; Stitch sinh màn hình nhóm Bán hàng & Kho |
| T4 | Stitch nhóm Nhân sự & Lương + app nhân viên; chỉnh trên Figma |
| T5 | Prototype + usability test với 2–3 người; trạng thái lỗi/trống/không quyền |
| T6 | Kiến trúc HLA, ADR-001 → 005, Security & RBAC, Deployment diagram |
| T7 | OpenAPI cho module Nền tảng + Bán hàng; Sprint Plan, DoD, Release Plan |
| CN | **Gate 1 review**: Claude review toàn bộ gói; chỉ qua khi không còn lỗi Critical |

### Tuần 5 → 15 — Phát triển theo sprint 1 tuần

| Ngày | Khuôn mẫu |
|---|---|
| T2 | Sprint planning (30 phút): chọn ticket từ backlog theo mục 8; GPT làm rõ AC; Codex lập kế hoạch ticket đầu |
| T3–T5 | Mỗi ngày 2–3 ticket: Codex code + test → bạn chạy thử → Claude review PR → merge |
| T6 | Tích hợp web + app, test luồng của tuần, sửa lỗi |
| T7 | Hoàn thiện ticket còn lại, cập nhật Swagger + RTM, demo nội bộ (quay màn hình 2 phút) |
| CN | Sprint review + retro, cập nhật Excel, DECISION_LOG, PROGRESS |

### Tuần 16 — Portfolio

| Ngày | Việc chính |
|---|---|
| T2 | README + hướng dẫn chạy + tài khoản demo |
| T3 | Case study (bài toán → phân tích → giải pháp → kết quả → bài học) |
| T4 | Quay + dựng video demo 5 phút |
| T5 | Slide bảo vệ 12–15 trang |
| T6 | Bộ 30 câu hỏi phỏng vấn (BA, SA, Dev) + câu trả lời |
| T7 | Tập dượt bảo vệ 2 lần, sửa slide |
| CN | Chốt v1.0, tag release trên GitHub |

---

## 11. Cấu trúc repository và nơi lưu tài liệu

Repo là **nguồn sự thật duy nhất**. Tài liệu dài (BRD, SRS, case study) có thể soạn ở Claude Docs/Word cho dễ đọc, nhưng phải lưu bản Markdown hoặc link vào repo.

```
bloomie/
├── README.md
├── AGENTS.md                 # hướng dẫn cho Codex (quy ước code, lệnh test, phạm vi được sửa)
├── CLAUDE.md                 # hướng dẫn cho Claude khi review
├── .env.example
├── docker-compose.yml
├── docs/
│   ├── PROJECT_CONTEXT.md    # tóm tắt dự án, đưa cho mọi AI đầu phiên
│   ├── DECISION_LOG.md       # quyết định + lý do + ngày
│   ├── PROGRESS.md           # tiến độ hiện tại, việc tiếp theo
│   ├── HANDOFF.md            # bàn giao giữa các AI / giữa các phiên
│   ├── 00-initiation/        # DOC-01
│   ├── 01-research/          # DOC-02, 03
│   ├── 02-discovery/         # DOC-04 → 10, bpmn/, interview-notes/
│   ├── 03-analysis/          # DOC-11 → 18, use-cases/
│   ├── 04-ui-ux/             # DOC-19 → 23 (link Figma)
│   ├── 05-system/            # DOC-24 → 28
│   ├── 06-architecture/      # DOC-29, 30, 32, 33
│   ├── 07-planning/          # DOC-34 → 37
│   ├── 10-testing/           # DOC-39 → 43
│   ├── 11-devops/            # DOC-44
│   ├── 12-portfolio/         # DOC-46 → 49
│   └── adr/                  # ADR-001-database.md, ADR-002-architecture.md…
├── services/                 # Spring Boot microservices (D-022) — danh sách service chốt ở DOC-29
├── apps/
│   └── bloomie/              # Expo: web + iOS + Android, một codebase (D-023)
├── tests/
│   ├── e2e/                  # Playwright
│   └── api/                  # Postman collection
└── .github/workflows/        # CI/CD
```

**Quy ước đặt tên:**
- Sơ đồ: `loai-ten.drawio`, ví dụ `to-be-qt01-ban-tai-quay.drawio`.
- Use case: `UC-01-ban-tai-quay.md`.
- Nhánh git: `feature/POS-01-man-ban-hang`, `fix/PAY-03-hoa-hong-tra-hang`.
- Commit: `feat(POS-01): ...`, `docs(DOC-09): ...`, `fix(...)`, `test(...)`.
- Mỗi tài liệu có dòng đầu: mã DOC, phiên bản, ngày cập nhật, trạng thái (Nháp / Đã review / Đã chốt).

---

## 12. Mẫu prompt cho từng AI

Đầu mỗi phiên làm việc với bất kỳ AI nào: dán `PROJECT_CONTEXT.md` + tài liệu liên quan trực tiếp.

### 12.1 GPT — soạn tài liệu phân tích

```
Đóng vai Senior Business Analyst cho dự án Bloomie (bối cảnh đính kèm).
Nhiệm vụ: soạn [tên tài liệu, ví dụ: đặc tả use case UC-05 Đóng ca thu ngân].
Đầu vào: [BR liên quan, BPMN liên quan, user story liên quan].
Yêu cầu:
1. Theo đúng khuôn [dán khuôn UC mẫu].
2. Chỉ dùng business rule đã có; điểm nào thiếu thông tin thì liệt kê thành "Câu hỏi cần PO xác nhận", không tự đặt luật mới.
3. Phân biệt rõ dữ kiện đã chốt và giả định.
4. Liệt kê luồng ngoại lệ đầy đủ.
```

### 12.2 GPT — phân tích một chức năng tham khảo (MISA, KiotViet…)

```
Đóng vai Senior BA + System Analyst. Phân tích chức năng trong ảnh/mô tả sau của [hệ thống]:
1. Mục đích nghiệp vụ 2. Người dùng 3. Luồng chính và ngoại lệ 4. Business rules quan sát được
5. Dữ liệu vào/ra 6. Yêu cầu chức năng và phi chức năng 7. Điểm mạnh/hạn chế
8. Có nên áp dụng cho Bloomie (cửa hàng thời trang + mỹ phẩm, trục là ca làm) không, điều chỉnh thế nào
9. Điểm chưa đủ thông tin.
Không sao chép nguyên chức năng; tách rõ quan sát và giả định.
```

### 12.3 Claude — review tài liệu

```
Đóng vai Senior BA, Solution Architect và QA Lead. Review tài liệu sau của Bloomie.
Không tự thay đổi phạm vi dự án.
Kiểm tra: mâu thuẫn giữa các yêu cầu; business rule thiếu; luồng ngoại lệ chưa xử lý;
tính khả thi; rủi ro dữ liệu, bảo mật, phân quyền; khả năng kiểm thử;
tính nhất quán giữa BPMN, Use case, SRS và Acceptance Criteria.
Phân loại vấn đề: Critical / Major / Minor. Mỗi vấn đề: vị trí, mô tả, đề xuất sửa.
Cuối cùng: danh sách câu hỏi cần Product Owner xác nhận.
```

### 12.4 Codex — giao một ticket

```
Implement [MÃ TICKET]: [tên], ví dụ POS-02 Giảm giá + duyệt PIN.
Đọc trước: docs/03-analysis/use-cases/UC-xx.md, docs/03-analysis/business-rules.md (BR-08),
docs/06-architecture/openapi.yaml, docs/10-testing/test-cases.xlsx (dòng POS-02).
Yêu cầu:
1. Xem cấu trúc repo hiện tại.
2. Đề xuất kế hoạch + danh sách file sẽ sửa, CHỜ tôi duyệt rồi mới code.
3. Chỉ làm trong phạm vi ticket; không đổi schema/business rule ngoài phạm vi.
4. Viết unit test + integration test theo AC.
5. Chạy test, lint, build.
6. Báo cáo: thay đổi, kết quả test, rủi ro còn lại.
```

### 12.5 Claude — review pull request

```
Review PR này của Bloomie cho ticket [mã]. Đối chiếu với AC và BR đính kèm.
Kiểm tra: đúng nghiệp vụ, thiếu ngoại lệ, lỗ hổng phân quyền (kiểm tra ở server?),
giao dịch dữ liệu (trừ tồn + ghi doanh thu + cộng tiền ca có cùng transaction?),
test có phủ AC không, code khó bảo trì. Phân loại Critical/Major/Minor.
```

### 12.6 Stitch — sinh màn hình

Dán design system Bloomie trước (đã có trong tài liệu prompt Stitch), sau đó mỗi màn hình theo khuôn:

```
[Mã màn hình] [Tên] — dùng design system Bloomie, app shell [tên phân hệ].
Sidebar: [mục, mục active].
Header: [tiêu đề, nút].
Thanh lọc: [các bộ lọc].
Nội dung chính: [bố cục trái/giữa/phải, thành phần, dữ liệu mẫu tiếng Việt cụ thể].
Trạng thái đặc biệt: [trống / lỗi / quá hạn…].
```

---

## 13. Definition of Done

### Một tài liệu được coi là xong khi

- [ ] Có mã DOC, phiên bản, ngày, trạng thái ở đầu file.
- [ ] Đã qua Claude review, không còn lỗi Critical; lỗi Major đã sửa hoặc ghi lý do giữ.
- [ ] Mọi giả định được đánh dấu "Giả định".
- [ ] Đã lưu vào đúng thư mục trong repo và commit.
- [ ] Đã cập nhật trạng thái ở mục 7 và trong Excel.

### Một user story / ticket được coi là xong khi

- [ ] Code đáp ứng toàn bộ Acceptance Criteria.
- [ ] Có unit test; logic tiền (giá, giảm giá, hoa hồng, lương) có test với số liệu tính tay.
- [ ] Phân quyền kiểm tra ở backend.
- [ ] Swagger cập nhật; giao diện đúng Figma (sai lệch nhỏ được ghi chú).
- [ ] CI xanh (lint, test, build).
- [ ] Đã tự chạy thử trên giao diện thật; Claude đã review PR.
- [ ] RTM cập nhật: yêu cầu → UC → màn hình → test case → trạng thái.

### Một sprint được coi là xong khi

- [ ] Có bản chạy được với các ticket của sprint.
- [ ] Có clip demo 2 phút.
- [ ] Excel, `PROGRESS.md`, `DECISION_LOG.md` đã cập nhật.

---

## 14. Rủi ro và phương án

| Mã | Rủi ro | Mức | Phương án |
|---|---|---|---|
| R01 | Phạm vi lớn so với 1 người | Cao | Giữ đúng 3 mức hoàn thành; Mức 1 trước tiên; mọi ý tưởng mới ghi "Để sau" |
| R02 | Chưa quen app điện thoại; webcam / in K80 trên máy quầy | Trung bình | Bỏ wifi/GPS (D-044); spike nhỏ webcam + in K80 trên trình duyệt khi dựng khung |
| R03 | Tính lương/hoa hồng sai | Trung bình | 5 trường hợp tính tay trước khi code; unit test bắt buộc |
| R04 | Nghiệp vụ dựa trên giả định | Trung bình | Phỏng vấn 1–2 chủ shop thật Tuần 1; ghi rõ giả định |
| R05 | Giao diện Stitch thiếu nhất quán | Thấp | Dán design system trước; chuẩn hóa trên Figma |
| R06 | Tết làm giảm thời gian | Trung bình | Tuần 9 chỉ việc nhẹ; Gate không đặt quanh Tết |
| R07 | AI sinh code/tài liệu sai mà không phát hiện | Cao | Mọi đầu ra AI qua review của AI thứ hai + bạn; không merge code chưa hiểu |
| R08 | Mất ngữ cảnh giữa các AI | Trung bình | `PROJECT_CONTEXT.md` + `HANDOFF.md` đưa vào đầu mỗi phiên |
| R09 | Chi phí deploy/API | Thấp | VPS nhỏ cho demo; tính năng AI chỉ ở Mức 3, đặt giới hạn chi |

---

## 15. Nguyên tắc xuyên suốt

1. Không code khi chưa hiểu nghiệp vụ và chưa có Acceptance Criteria.
2. Không để AI tự quyết business rule; bạn là người chốt.
3. Không đưa công nghệ vào chỉ để làm đẹp CV; mỗi lựa chọn có ADR giải thích.
4. Mỗi chức năng có đủ: yêu cầu → thiết kế → code → test → truy vết trong RTM.
5. Luôn giữ một phiên bản chạy được.
6. Không trình bày dữ liệu giả lập là dữ liệu thật.
7. Không merge code do AI viết khi chưa đọc hiểu và chạy thử.
8. Giải thích được mọi thứ đưa vào CV.
9. Ưu tiên chiều sâu của luồng "ca làm → lương" hơn số lượng chức năng.

---

## 16. Phụ lục: các file đã có

| File | Nội dung | Vị trí |
|---|---|---|
| Bloomie – Phân tích nghiệp vụ (giai đoạn 0–2) | Vision & Scope, vai trò, sơ đồ vòng đời ca làm, 8 quy trình To-be dạng chữ, 52 chức năng MoSCoW, 15 quy tắc nghiệp vụ, NFR, lộ trình, câu hỏi mở | Claude Doc: https://claude.ai/artifact/9r3Rrd5yhFVK1iXnvKUbdB |
| Phân tích 4 phân hệ MISA AMIS và bộ prompt Stitch | Chức năng tham khảo từ MISA (Công việc, Chấm công, Tiền lương, eShop), design system Bloomie, 10 prompt màn hình | Claude Doc: https://claude.ai/artifact/D82yV3VPcMrCyJKRsxmSDW |
| Bloomie - Kế hoạch dự án.xlsx | Tổng quan, 57 tính năng, task theo tuần, kế hoạch tuần, nhật ký, rủi ro, tài nguyên | File Excel — cập nhật 16/12/2026 theo D-043: 6 tuần (07/12/2026 → 15/01/2027), 57 tính năng, 102 task |
