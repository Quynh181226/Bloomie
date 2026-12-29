# HANDOFF — Bloomie

> Bàn giao ngữ cảnh giữa GPT, Codex, PO và giữa các phiên làm việc.
> **Đầu mỗi phiên:** dán `PROJECT_CONTEXT.md` + mục "Bàn giao mới nhất" dưới đây + tài liệu liên quan trực tiếp.
> **Cuối mỗi phiên:** ghi đè mục "Bàn giao mới nhất", chuyển bản cũ xuống "Lịch sử".

**25/12/2026 · Chấm công W-03 đã nối server (T064).** API ở `Attendance.java`, `AttendanceController.java`, `AttendancePhotos.java` của workforce, mức chấm công đọc từ `identity/v1/attendance-rules`. App ở `frontend/src/features/attendance`. **Việc sau cần nhớ:** (1) ảnh nằm tạm trong bảng `attendance_photo`, tự xóa theo Cài đặt, chưa có API xem ảnh, làm cùng W-74 (T066); (2) T054 mở ca thu ngân phải hỏi người đó đã vào ca chưa (BR-07) và chặn Ra ca khi ca thu ngân còn mở; (3) hai thông báo thiếu ảnh và đi muộn đang mở lịch tuần W-72, có W-73 bảng công thì đổi địa chỉ trong `Notice.java`; (4) khung Quên mã PIN chỉ người dùng vào Tôi, bấm Lấy mã PIN mới, nút đó làm cùng M-60; (5) nhận hàng chưa chặn người chưa vào ca (UC-07 E5).

**25/12/2026 · Thông báo M-70 đã nối server (T063).** Gửi: `Outbox.java`, `ShiftChanges.java` của workforce và module `backend/common-events`. Nhận: `EventListener.java`, `Notice.java`, `Inbox.java` của notification. App: `frontend/src/features/notifications`. **Việc sau cần nhớ:** (1) thêm loại thông báo mới thì ghi sự kiện có `userId` hoặc `userIds` vào `outbox`, rồi thêm câu chữ và địa chỉ màn trong `Notice.java`; service nào gửi lần đầu thì thêm `common-events` vào pom và khối `rabbitmq`, `bloomie.events.source` vào `application.yml`; (2) chạy tay thì hai service workforce và notification cần `RABBITMQ_PASSWORD`; (3) `AuditRecorded` vẫn nằm chờ trong `outbox` tới khi identity-service có chỗ nhận; (4) chưa có thông báo đẩy ra ngoài app, cần PO có tài khoản Expo và bản cài trên điện thoại; app đang hỏi server mỗi 60 giây.

**25/12/2026 · Website cho khách và quản trị website đã nối server (T103 → T108).** API khách ở `ShopController.java`, API quản trị ở `WebAdminController.java` của commerce, migration `V4__website.sql`, dữ liệu mẫu ở `DemoWebsite.java`. App ở `frontend/src/features/shop` và `frontend/src/features/web-admin`. **Việc sau cần nhớ:** (1) thêm sản phẩm mới thì đóng gói lại web để có trang HTML của món đó ([cách làm](../deployment/README.md#đóng-gói-website)); (2) `/closed` và `/offline` là trang tĩnh, máy chủ web trả về khi bảo trì hoặc lỗi, địa chỉ lạ trả `+not-found.html` kèm mã 404; (3) trang web có phần thay đổi trong địa chỉ phải khai báo `generateStaticParams`; (4) tiền hoàn phải ra đúng R-01 → R-09, app kiểm đủ 9, server kiểm 7 (`RefundsTest`); R-07 cây thứ hai nửa giá và R-08 giữ quà chỉ có ở quầy, T080 làm thêm vào `Refunds.java`; (5) khách chỉ thấy đơn đặt lúc đăng nhập hoặc đơn đã tra đúng mã và số điện thoại, không gắn đơn chỉ vì trùng số; (6) W-10 nối server rồi mới hiện được hóa đơn cửa hàng trong tài khoản khách; (7) ảnh nằm tạm trong bảng `web_photo`, có chỗ chứa ảnh riêng thì chuyển; (8) trước khi mở bán thật cần PO cho: số tài khoản nhận tiền, hotline, email cửa hàng, địa chỉ, phí giao, máy chủ gửi email.

**24/12/2026 · T037 Nhân sự W-70 đã xong cả API và giao diện.** API ở `Employees.java`, màn ở `frontend/src/features/staff`. **Việc sau cần nhớ:** W-99 nối API thì dùng `userId` trong danh sách nhân viên. Chưa làm: ảnh đại diện (FR-HR-04, Figma chưa vẽ). Hộp sửa có ô Họ tên, Figma đã vẽ thêm (D-086). Giả định cần PO xem ở [ADR-005](adr/ADR-005-auth-jwt-device-pin.md).

**25/12/2026 · Ca làm W-71, W-72 đã nối server (T060, T061).** API ở `Schedules.java`, `ScheduleController.java`, `ShiftTemplates.java` của workforce, app ở `frontend/src/features/shifts`. **Việc sau cần nhớ:** (1) lịch của tôi và giờ rảnh (M-10, M-11, T062) đã xong, API ở `MySchedule.java`, màn ở `mine.tsx`; dòng "Vừa đổi" và nút "Mình không đổi được" theo D-092; (2) thông báo đã có (T063), xem mục ở trên; (3) nhật ký sửa lịch đang nằm chờ trong `outbox` (`AuditRecorded`), chưa chuyển sang identity-service; (4) app tự gọi `shifts/clear` sau khi cho nghỉ việc, có phần gửi sự kiện thì chuyển sang `EmployeeDeactivated`; (5) T064 chấm công ghi `attendance_record` là ca tự khóa, không sửa được nữa (đã có). Chưa có: màu ca mẫu (FR-SHF-01, Figma và ERD chưa có), kéo thả.

**25/12/2026 · Cài đặt (W-98, W-99) và Giao việc (W-80, W-04, M-20) đã nối server.** API ở `Settings.java`, `RoleAssignments.java`, `Colleagues.java` của identity và `Tasks.java`, `TaskTemplates.java` của workforce. App ở `frontend/src/features/settings` và `frontend/src/features/tasks`. **Việc sau cần nhớ:** (1) thông báo khi giao, đổi, dời, bỏ, trả lại việc đã có (T063); (2) M-60 có rồi thì chuyển nút đăng xuất trong app vào đó; (3) các mức trong Cài đặt mới có chấm công dùng, T051, T055 đọc từ `setting`; (4) ảnh việc nằm tạm trong bảng `task_photo`, có chỗ chứa ảnh riêng thì chuyển. Chưa có: thêm cửa hàng hoặc kho mới (US-SYS-03 AC4, Figma chưa vẽ), xóa ngày lễ. Giả định và chỗ khác Figma: [frontend/README.md](../frontend/README.md).

**25/12/2026 · Mua hàng W-50, W-51, W-52 đã nối server (T045, T100, T101).** API ở `Suppliers.java`, `PurchaseOrders.java`, `GoodsReceipts.java`, `PurchasingController.java` của commerce, migration V3, app ở `frontend/src/features/purchasing`. **Việc sau cần nhớ:** (1) T064 có chấm công rồi thì chặn người chưa vào ca lập phiếu (UC-07 E5), hiện chưa chặn; (2) ngưỡng hạn dùng khi nhận đang cố định 60 ngày trong `GoodsReceipts.MIN_DAYS`, chưa đọc `receivingMinDays` ở Cài đặt; (3) nhật ký hủy đơn và sửa giá đang nằm chờ trong `outbox` của commerce; (4) Quản lý sửa giá thì `cost_layer.unit_cost` đổi theo, T051 bán hàng đã ghi giá vốn lên dòng đơn thì phải quyết đơn cũ có đổi không; (5) làm xong mục nào còn là trang chờ thì bỏ tên mục đó khỏi `WAITING` trong `[section].tsx`, không thì bản web xuất ra thiếu trang con.

**25/12/2026 · Kho W-40, W-41 và nhập tồn đầu kỳ đã nối server (T046, T047, FR-PRD-07).** API ở `Stock.java`, `StockController.java` của commerce, app ở `frontend/src/features/stock`. **Việc sau cần nhớ:** (1) Nhân viên không đọc được Cài đặt nên mức cận hạn của họ đang cố định 60 ngày; (2) hàng mới có số tồn qua nhận hàng (D-090); nhập tồn đầu kỳ chỉ cho hàng có sẵn khi mới dùng Bloomie, server đang chặn theo từng món ở từng nơi.

**24/12/2026 · Hàng hóa W-30, W-31, W-32 đã nối server (T038, T041, T042).** API ở `backend/commerce-service`, app ở `frontend/src/features/products/api-service.ts`. **Việc sau cần nhớ:** (1) nhật ký đổi giá, đổi hoa hồng đang nằm ở bảng `outbox` của commerce, chưa có phần gửi sang identity-service (ADR-003); (2) API mới của commerce lấy doanh nghiệp bằng `caller.requireStore()`, quyền với dữ liệu chung bằng `requireAnywhere`; (3) hàng mới chưa có tồn cho tới khi nhận hàng (T045, D-090); (4) W-10 cần thêm API tìm hàng nhanh `variants/search`. *Giả định:* hàng mới có mức tồn tối thiểu 5.

Bảng, tab, ô chọn, ô nhập, hộp thoại dùng chung trong `frontend/src/components/ui` đã theo đúng Figma quản trị, màn sau dùng lại. Chi tiết và chỗ khác Figma: [frontend/README.md](../frontend/README.md).

**24/12/2026 · T031 và T032 đã kiểm tra cục bộ.** Xem [hướng dẫn chạy](../deployment/README.md) và [DB](../database/README.md). Maven và `node testing/smoke.mjs` đạt với Java 21, Gateway và 5 service. DB kiểm tra đã được dọn, chưa nạp dữ liệu mẫu. Thêm migration mới sau V1 khi thay đổi DB. Cổng 8084 trên máy phát triển đang được ứng dụng khác dùng lúc kiểm tra. Bài kiểm tra tự chọn cổng trống.

**T033, T034 đã xong phía server (24/12/2026).** Code ở `backend/identity-service`, `backend/common-security` (bảng quyền, dùng cho mọi service) và `TokenFilter` của Gateway; giả định cần PO xem ở [ADR-005](adr/ADR-005-auth-jwt-device-pin.md). API mới phải gọi `Caller.current().require(...)` để kiểm quyền.

**T035 đã xong (24/12/2026):** W-00 và W-02 gọi server thật, bật bằng `node testing/smoke.mjs --keep` và `npm --prefix frontend run web:api`. Màn mới gọi API qua `api` trong `frontend/src/lib/backend.ts`, theo mẫu `features/auth/api-service.ts`. **Việc sau cần nhớ:** W-10 phải giữ `kioskSessionToken` khi nhập PIN, hiện app mới dùng tên người. M-60 chưa có nên nhân viên chưa tự lấy được PIN, Quản lý cấp ở W-70. Nơi lấy từ server dò sang số liệu mẫu bằng `mockPlaceId`, bỏ khi màn đó có API. **Chưa đối chiếu Figma:** hộp “Đăng ký máy này” và màn đặt mật khẩu lần đầu (đã bỏ hai ô PIN theo D-078).

[W-02](../frontend/README.md) đã theo Figma. Bán hàng: chỉ nhập PIN, không chọn tên, không khóa (D-078). PIN không ai trùng ai: máy cấp, lưu HMAC trong `employee.pin_hmac` (migration V2 của identity). Trang Nhân sự W-70 chia theo chức vụ (D-079); W-03, W-10 chưa làm. Kiểm tra CI sau khi đẩy mã và rà soát các cảnh báo npm trước khi phát hành.

**24/12/2026 · D-065 → D-075 · PO trả lời hết câu hỏi mở và cho qua Gate 1.** 3 cửa hàng ở Hà Nội và 1 kho tổng cho website; còn 3 vai trò; bỏ đơn Facebook, Zalo; đơn chờ giữ hàng; quên mật khẩu qua email; chốt quy tắc website và code website trước 15/01. **Đã sửa theo:** quy tắc v1.9 (46 BR), SRS v1.3 (131 FR), story v1.5 (46 story, 182 AC), phân quyền v2.0, BRD v2.0, use case, quy trình To-be và 12 sơ đồ, ERD v2.0 (66 bảng), trạng thái, kiến trúc, sitemap v2.0, RTM v2.0 (không thiếu liên kết), backlog v2.0 (53 mục), Excel kế hoạch, hình 70 → 72. **App:** quên mật khẩu qua email, 3 vai trò, ô chọn nơi cho Chủ, Tổng quan theo từng nơi (dữ liệu giả, kiểm tra tự động đạt). **Figma:** đã sửa theo, gồm cả phần website. **Kịch bản test:** đã viết cho 13 story Mức 1 còn thiếu, xem `docs/10-testing/test-cases.md`. **T006 đã xong:** PO chốt `INT-02_kinh-nghiem-PO.md`; bổ sung D-076: Quản lý tính công trước, nhân viên tự xem và kiểm công của mình.

**24/12/2026 · Bắt đầu code frontend.** Khung Expo trong `frontend/` (không phải `apps/bloomie` như dự kiến cũ), bộ màu và thành phần chung theo D-060, W-00 đăng nhập đủ trạng thái, khung quản trị theo vai trò, W-01 tổng quan. Tất cả chạy bằng **dữ liệu giả**, chưa nối API. Đã đóng gói được bản web và Android; chưa chạy trên máy điện thoại thật. Lịch code từng màn: `frontend/README.md`.

**23/12/2026 · D-060 → D-063 · PO chốt giao diện, cách trả tiền, tiền để lại két, đổi trả.** Figma page 1 → 8 đã theo bản chốt: [mở file](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/); bản xem nhanh là `Bloomie-ban-chot.html`. Đã cập nhật quy tắc (v1.8, 40 BR), SRS (107 FR), story (142 AC), quy trình QT-01 và QT-06, UC-09, UC-14, ERD (vẫn 48 bảng), trạng thái SM-13, design-system v0.5, và sinh lại `RTM.xlsx` v1.2, không thiếu liên kết. Tài liệu mới: `docs/03-analysis/returns-and-refunds.md`, hình 65 → 69. Tên cửa hàng trong tài liệu và sơ đồ đã đổi thành Bloomie. **Còn lại:** POS-05 đổi trả chưa có story, FR và mốc giao; đường đổi trả trên Figma mới dò liên kết, chưa bấm thử; các quy tắc tạm của website (trừ 5 → 7) và thời điểm code website chờ PO.

**23/12/2026 · D-057 · Đã thiết kế website cho khách (PO duyệt giao diện cùng ngày, D-060).** Trước đây tài liệu ghi website bán hàng là ngoài phạm vi nên chưa vẽ. Đã thêm trên [Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/): 32 màn website (page 7: 111 khung máy tính, page 8: 112 khung điện thoại), 7 màn quản lý website và 4 khung giao đơn tại máy quầy; tổng là 86 màn. Thêm ngành Phụ kiện vào hàng hóa và máy quầy. Đã bấm thử đường mua hàng, đổi hàng trên bản máy tính; đường mua tới bước Đặt hàng và đăng nhập tới bước nhập mã trên bản điện thoại; đặt lịch; hai tab quản lý website. Các màn còn lại kiểm bằng cách dò liên kết. Hình sản phẩm là hình vẽ thay ảnh chụp. 12 quy tắc BA đặt tạm và thời điểm code chờ PO: `docs/04-ui-ux/storefront.md`. Chưa sửa SRS, story, RTM (vẫn 47 màn), ERD, API.

**22/12/2026 · Đã bấm thử prototype và sửa lỗi dẫn.** Đã bấm thật các đường chính ở cả ba phần: máy quầy (chấm công, bán hàng, giảm giá, đóng két, chấm ra), quản trị (xếp lịch, duyệt công, làm thêm, chốt công, khóa lương, tạm ứng), app (đăng ký ca, duyệt nhanh, việc của tôi, Chủ duyệt). Các màn còn lại kiểm bằng cách dò liên kết, chưa bấm từng nút. Đã sửa nút dẫn sai và thêm 61 khung cho kết quả sau khi bấm; không thêm màn hay chức năng mới. Còn 0 liên kết hỏng, 0 khung thiếu đường vào, không tính bản màn hình nhỏ. Có 79 điểm bắt đầu, gồm nhóm "Trường hợp" và "Nên có". Giới hạn: bàn phím PIN, nút + / −, ô nhập và một số nút phụ (lưu cài đặt, tuần trước, in) là hình tĩnh.

**22/12/2026 · D-055, D-056 · Việc giao cho từng người; đóng két lệch không cần PIN Quản lý.** Đã bỏ checklist chung: Quản lý giao theo tuần, theo ngày hoặc trong ca, sửa lúc nào cũng được. Lệch két thì thu ngân ghi lý do rồi đóng ca; Quản lý đối chiếu nhiều nguồn ở W-14 rồi mới chốt. Đã sửa Figma (W-02, W-04, W-12, W-14, W-80, W-98, M-20, page 6), quy tắc, SRS, story, quy trình QT-06 và QT-07, ERD (48 bảng) và hình. PO đã xác nhận hai luật và các mặc định BA suy ra. Đã sinh lại `RTM.xlsx` v1.1: 139 AC, 106 FR, 47 màn, không thiếu liên kết.

**22/12/2026 · D-053, D-054 · Nhân viên bán thời gian 4–8 tiếng, cách đóng két và bàn giao.** Đã sửa Figma (W-03, W-71, W-72, M-10, M-11, page 6) và tài liệu. Không còn câu nào chờ PO ở page 6.

**22/12/2026 · D-050 → D-052 · Giờ mở cửa 07:00–22:30, ca Sáng 06:45–14:45, ca Chiều 14:45–22:45.** Đã đổi trên Figma, tài liệu và hình. Đã bỏ ca Full.

**22/12/2026 · UI đủ 47 màn và 12 chức năng "Nên có" trên Figma, chờ PO duyệt:** [file Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/), page 6 có luồng một ngày, cách tính, 59 chức năng. Tài liệu: `docs/04-ui-ux/store-day-flow.md`. Chưa vẽ 10 chức năng "để sau".

**22/12/2026 · Đã dựng UI 32 màn Mức 1 trên Figma, chờ PO duyệt** (theo yêu cầu PO, dựng thẳng, không qua Stitch): [file Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/), màu B2, có trạng thái, hộp thoại, bản màn hình nhỏ và prototype trong từng page. Chi tiết và điểm chờ PO: `04-ui-ux/design-plan.md` mục 7.

**22/12/2026 · D-047 · 9 phối màu cá nhân, B2 mặc định.** Đã cập nhật tài liệu và mẫu thử. Tiếp theo xuất wireframe 32 màn, bắt đầu với 5 màn máy quầy. Stitch MCP đọc được danh sách dự án.

## Phân vai

| AI | Vai trò | Không giao |
|---|---|---|
| GPT Business | Senior BA: soạn nháp phân tích, nghiên cứu đối thủ, persona, câu hỏi | Quyết định business rule |
| Codex | Technical: cấu trúc repo, Markdown, Git; từ Tuần 5 code theo ticket | Tự đổi schema/business rule |
| Visual Paradigm | Mở / kiểm tra file BPMN, UML sinh từ đặc tả (D-025, D-036) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Review chéo, phát hiện mâu thuẫn; chốt phạm vi, business rule; duyệt mọi đầu ra; nghiệm thu sơ đồ (D-036), không vẽ tay; tự commit, push | — |

---

## Bàn giao mới nhất — 24/12/2026

**Trạng thái:** Gate 1 đã qua (D-075). Tài liệu đã theo D-065 → D-075. Sprint 1 đã có khung server và DB (T031, T032), đã kiểm tra tích hợp cục bộ. W-02 đã hiển thị trên Chrome 1366 × 768 với dữ liệu giả. Còn chờ review và CI trên GitHub. Hai công cụ cùng sửa một thư mục thì chia rõ file trước khi làm.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.13**, BR-01 → BR-46). Đổi trả: `docs/03-analysis/returns-and-refunds.md`.
- Thuật ngữ: `docs/02-discovery/glossary.md`.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-087 **Đã chốt** (D-030 thay bởi D-036; D-084 thay bởi D-085; D-077 thay bởi D-078; có hai dòng mang mã D-043 — phân hệ và hạn chốt).
- BPMN As-is: `docs/02-discovery/bpmn/as-is/` (DOC-08 v1.2) — 6 sơ đồ `ASIS-*.bpmn` + `.svg`, `review.md`.
- BPMN To-be: `docs/02-discovery/bpmn/to-be/` (DOC-09 v1.4, QT-05A sửa theo D-044) — `process-specifications.md` là nguồn nghiệp vụ và **kịch bản kiểm thử T01 → T08**; `review.md` là kết quả review.
- Phân hệ: `docs/05-system/module-catalog.md` (15 phân hệ M01 → M15, D-043).
- **Mới (nháp):** BRD `03-analysis/BRD.md` (DOC-11) · Use case `03-analysis/use-case-diagram.md` (DOC-13, UC-01 → UC-30) + `use-cases/` (DOC-14, 8 UC lõi) · User story `03-analysis/user-stories.md` (DOC-15, 46 story, 183 AC) · Quyền `03-analysis/permission-matrix.md/.xlsx` (DOC-16) · `04-ui-ux/sitemap.md` (màn W-xx web, M-xx app) + `user-flows.md` (UF-01 → UF-06) (DOC-19) · `05-system/erd.dbml` + `data-dictionary.md` (DOC-25, 66 bảng).
- **Mới 18/12 (nháp):** SRS `03-analysis/SRS.md` (DOC-17, FR-xxx-nn, NFR-01 → 16) · RTM `03-analysis/RTM.xlsx` + `RTM.md` (DOC-18) · `05-system/state-machines.md` (DOC-26, SM-01 → 13) + `sequence-diagrams.md` (DOC-27, SD-01 → 04) · `06-architecture/hla.md` (DOC-29) + `openapi.yaml` (DOC-30 v0.1) · `docs/adr/` ADR-001 → 005 (DOC-31) · `07-planning/product-backlog.md` + `.csv` (DOC-34) · `04-ui-ux/design-system.md` (DOC-21) + `wireframes.md` (DOC-20) + `stitch-prompts-muc1.md`.
- Câu hỏi mở cho PO: không còn, đã trả lời hết 24/12 (D-065 → D-075).
- Công nghệ, kiến thức nền, cách cài đặt: `docs/11-devops/tech-guide.md` (v1.0, 25/12, chờ PO xem).
- Hình: dùng tới fig-78. Số kế tiếp: **fig-79**.
- QT-03 đặt + nhận hàng: `docs/02-discovery/review-qt03-receiving.md` (D-031, E-01 → E-11).
- Persona: `docs/02-discovery/personas.md` v1.2 · Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` · Gap: `docs/01-research/gap-analysis.md` · Pain point As-is: `docs/02-discovery/interview-notes/pain-point-analysis.md` (DOC-07).

**Quy tắc quan trọng mọi AI phải biết:**
0. **Không sửa, xóa hay di chuyển bất cứ file nào trong `docs/_legacy-do-not-touch/`** — chỉ đọc (D-014).
0b. **AI không commit, không push.** PO tự commit và push cuối mỗi ngày; AI chỉ đề xuất tên commit theo mẫu `Day N - <Chủ đề> [Docs] vN.M` (vd `Day 2 - Persona & Competitor Research Docs v2.0`; sửa lại ngày cũ thì tăng số phụ, vd `Day 1 - Project Overview Docs v1.1`). Không thêm dòng `Co-Authored-By` của AI (D-015).
1. **Không có khoản "phạt" trong lương.** Đi muộn chỉ ảnh hưởng giờ công thực tế + thưởng chuyên cần (mặc định tắt); lệch két không tự động trừ lương, mọi khoản thiếu (không có ngưỡng) đều mở hồ sơ cho Quản lý kết luận; khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (≤ 30%). (BR-10, 12, 18–22; C-01, C-02)
2. Hoa hồng: tại quầy 100% cho người tư vấn; đơn website không có hoa hồng; phụ kiện 3% (D-073).
3. Tester là tồn riêng, không bán, không tính vào tồn khả dụng. (BR-21; chức năng mới INV-07 Should)
4. Mọi số liệu về shop là **giả định**; không có phỏng vấn thật, INT-02 là kinh nghiệm của PO. Không bịa kết quả phỏng vấn.
5. **Nhận định về đối thủ phải có mã nguồn EV-xx.** Không đánh ✗ khi chỉ vì chưa tìm thấy. Không tuyên bố FEFO, công–lương, hoa hồng, ca thu ngân là tính năng độc quyền (D-017, D-018).
6. Ca làm (Shift) ≠ Ca thu ngân (Cashier Shift). **Chấm công chỉ tại máy chấm công đã đăng ký ở quầy** (PIN + ảnh webcam), không chấm trên điện thoại, không dùng Wi-Fi / GPS (D-044, BR-09 v1.5).
7. **Công nghệ đã chốt hướng:** backend Java/Spring Boot **microservices** (D-022); frontend **Expo** một codebase cho web + iOS + Android (D-023, không dùng Ant Design); giao diện **Stitch → Figma → code** (D-024).
8. **API key, token không bao giờ ghi vào repo hay tài liệu** — chỉ để trong `.env` (đã có trong `.gitignore`) hoặc cấu hình MCP trên máy.
9. Tài liệu ưu tiên có hình minh họa tự vẽ (SVG trong thư mục `images/` cạnh tài liệu); không dùng ảnh lấy từ web/AI làm minh chứng.
10. **Sơ đồ BPMN sinh thành file BPMN 2.0 (`.bpmn` + `.svg`) từ đặc tả; PO không vẽ tay** (D-036, thay D-030). Sửa đặc tả trước rồi sinh lại; không dùng draw.io (D-025).
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, chấm công máy quầy / ảnh webcam, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.
13. **Kiến trúc đã chốt (D-045):** 5 service — identity (M01, M02), commerce (M03 → M09, dashboard M14), workforce (M10 → M12), payroll (M13), notification (M15) — sau Spring Cloud Gateway; bán + trừ tồn + két là **một giao dịch** trong commerce; sự kiện qua outbox + RabbitMQ; mỗi service một schema PostgreSQL. Đổi thì viết ADR mới.
14. **Stitch:** khóa chỉ lấy từ biến môi trường `STITCH_API_KEY` (`.mcp.json` dùng `${STITCH_API_KEY}`); không đọc `.env`, không chép khóa vào chat hay tài liệu.

**Cập nhật 20/12:** ADR-001 → 005 đã chốt (D-045). Phỏng vấn T006 hiện là **bản mô phỏng** (INT-01_chu-shop_MO-PHONG.md) — không ghi là phỏng vấn thật. Kế hoạch thiết kế: `04-ui-ux/design-plan.md` D-047 · 9 phối màu cá nhân, B2 mặc định (v0.3). Stitch: `.mcp.json` đã sửa về `${STITCH_API_KEY}`.

**Việc tiếp theo:**
0. **Lịch (D-043):** CP2 31/12 (đo tốc độ), Gate 2 (Mức 1) 12/01, nộp 15/01. Lịch từng màn: `frontend/README.md`.
1. T006 đã đóng: INT-02 v1.0 (24/12).
2. Review bộ khung server, cơ sở dữ liệu, W-02 trước khi PO commit.
3. 26/12: nối API đăng nhập, quên mật khẩu qua email, phân quyền (T033 → T035).
4. T030: Jira đã đủ 53 thẻ (`BLM-1` → `BLM-53`, 24/12). Còn GitHub Project, cần PO cấp quyền `project`. Đã xếp 3 sprint, PO bấm bắt đầu S1 ngày 25/12.
5. Figma đã theo D-066, D-068, D-073 ở page 3, 4, 5, 6, 7, 8. PO xem lại phần website. Khung nhận tại cửa hàng nằm ở page “Để sau”.
6. [Kịch bản test](10-testing/test-cases.md) (DOC-40, 94 kịch bản) PO đã duyệt 24/12/2026, chưa chạy. Các chỗ tài liệu chưa khớp đã chốt hết (D-080 → D-088). Code xong story nào thì chạy kịch bản của story đó. Figma M-11, W-72, W-90, page 6 đã theo D-081, D-082.
7. PO đăng ký Oracle Cloud miễn phí trước 08/01 (D-074).

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 24/12/2026 | Ngày thật | Qua Gate 1; D-064 → D-075; sửa đồng bộ tài liệu, RTM, backlog, Excel; app: đăng nhập, khung quản trị, Tổng quan |
| 18/12/2026 | Ngày thật | Làm trước task 21 → 24/12: DOC-26 12 SM + DOC-27 4 sequence (T019); SRS 103 FR (T027); RTM.xlsx + RTM.md (T028); HLA 5 service + ADR-001 → 005 + OpenAPI v0.1 (T029); backlog 44 mục + CSV (T030, chưa lên GitHub); design system v0.1 (T022); wireframe 32 màn Mức 1 + tự review UX (T020, T021, T026 một phần); prompt Stitch 29 màn; T023 → T025 bị chặn (thiếu STITCH_API_KEY); fig-41a → fig-56; PO-17 → PO-27, DQ-4 → DQ-6 |
| 16/12/2026 | Ngày thật | Làm trước task 17 → 20/12: As-is 6 `.bpmn` (T009); DOC-13 (T012); DOC-16 + PO-14 → PO-16 (T098); DOC-14 8 UC (T013, T014); DOC-15 37 US / 122 AC (T015); DOC-11 BRD (T099); DOC-19 sitemap + user flow (T016, T017); DOC-25 ERD 49 bảng (T018); hình fig-33 → fig-40; Excel cập nhật, bỏ "phạt" ở PAY-01/03; PO chốt D-044 (chấm công máy quầy), sửa đồng bộ BR-09 v1.5, QT-05A, UC-19, sitemap, UF-01, ERD |
| 18/12/2026 | Day 05 | D-036: sinh sơ đồ BPMN 2.0 thay PO vẽ tay (D-030 hết hiệu lực); 5 sơ đồ Day 04 + 7 sơ đồ Day 05 (QT-05A/B, QT-06, QT-07A/B, QT-08A/B, D-037 đề xuất); review 12 sơ đồ; đối chiếu nháp GPT Day 05 (bỏ "phạt", áp BR-10/16/17/19/20); PO-9 → PO-13; DOC-24 nháp Module Catalog + fig-31; PO chốt PO-9 → PO-13 → D-038 → D-042, DOC-12 v1.4, DOC-09 v1.3 |
| 17/12/2026 | Day 04 | Review nháp GPT Day 04 (10 điểm lệch: QT-03 trái D-031, draw.io trái D-025/D-030…); DOC-09 đặc tả QT-01 → QT-04 (QT-03 tách 03A/03B), hình fig-27 → fig-30, checklist 15 tiêu chí, câu hỏi PO-5 → PO-8 → PO chốt D-032 → D-035, DOC-12 v1.3 |
| 16/12/2026 | Day 03 | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, prompt tham khảo, checklist; hình fig-18 → fig-26; D-025 → D-031 (D-030 vẽ tay VP; D-031 đặt hàng + nhận theo đơn → 37 Must, BR-23 → BR-28, GAP-14, PPH-30/31); benchmark Mua hàng FM-41 → FM-45; review Day 03 + review QT-03. Commit: Day 1 v1.2, Day 2 v2.1, Day 3 v3.1 |
| 15/12/2026 | Day 02 | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
