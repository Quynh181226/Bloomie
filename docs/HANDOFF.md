# HANDOFF — Bloomie

> Bản gọn, bàn giao giữa GPT, Claude, Codex và PO. Bản cũ nguyên vẹn: [HANDOFF_ARCHIVE_2026-12-29.md](HANDOFF_ARCHIVE_2026-12-29.md).
> **Đầu phiên:** đọc `PROJECT_CONTEXT.md`, `PROGRESS.md`, `DECISION_SUMMARY.md`, file này, rồi mở bản đầy đủ của mảng sắp làm. AI không đọc được repo thì PO dán bốn file đó.
> **Cuối phiên:** sửa mục "Việc cần nhớ theo mảng": thêm việc mới, xóa việc đã xong. Không chép lại nhật ký. Giữ file dưới 13.000 ký tự.

## Phân vai

| AI | Vai trò | Không giao |
|---|---|---|
| GPT Business | Senior BA: soạn nháp phân tích, nghiên cứu đối thủ, persona, câu hỏi | Quyết định business rule |
| Codex | Technical: cấu trúc repo, Markdown, Git; từ Tuần 5 code theo ticket | Tự đổi schema/business rule |
| Visual Paradigm | Mở / kiểm tra file BPMN, UML sinh từ đặc tả (D-025, D-036) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Review chéo, phát hiện mâu thuẫn; chốt phạm vi, business rule; duyệt mọi đầu ra; nghiệm thu sơ đồ (D-036), không vẽ tay; tự commit, push | — |

## Quy tắc mọi AI phải biết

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

Giao diện nay theo Figma đã chốt (D-060); quy tắc 7 và 14 về Stitch chỉ dùng khi PO yêu cầu.

## Mở tài liệu nào khi cần

| Cần | Mở |
|---|---|
| Quy tắc nghiệp vụ, đổi trả | `03-analysis/business-rules.md` (BR-01 → BR-46), `03-analysis/returns-and-refunds.md` |
| Yêu cầu, tiêu chí nghiệm thu, quyền | `03-analysis/`: `SRS.md`, `user-stories.md`, `use-cases/`, `permission-matrix.md`, `RTM.md`, `BRD.md` |
| Quyết định đầy đủ | `DECISION_LOG.md` |
| Quy trình, kịch bản T01 → T08 | `02-discovery/bpmn/to-be/process-specifications.md` · As-is: `02-discovery/bpmn/as-is/` |
| Dữ liệu, trạng thái, trình tự, phân hệ | `05-system/`: `erd.dbml`, `data-dictionary.md`, `state-machines.md`, `sequence-diagrams.md`, `module-catalog.md` |
| Kiến trúc, API, ADR | `06-architecture/hla.md`, `06-architecture/openapi.yaml`, `adr/` |
| Màn, luồng, thiết kế | `04-ui-ux/`: `sitemap.md`, `user-flows.md`, `design-system.md`, `storefront.md`, `store-day-flow.md` · [Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/) |
| Kịch bản test | `10-testing/test-cases.md` (xong story nào chạy kịch bản story đó) |
| Cách chạy, cài đặt | [deployment/README.md](../deployment/README.md), [database/README.md](../database/README.md), `11-devops/tech-guide.md` |
| Màn đã code, giả định, chỗ khác Figma | [frontend/README.md](../frontend/README.md) |
| Backlog, lịch | `07-planning/product-backlog.md`, `00-initiation/replan-deadline-2027-01-15.md` |
| Thuật ngữ, persona, đối thủ | `02-discovery/glossary.md`, `02-discovery/personas.md`, `01-research/` |

Hình mới đánh số từ **fig-79**.

## Việc cần nhớ theo mảng

**Mọi API mới**
- Kiểm quyền bằng `Caller.current().require(...)`. Commerce lấy doanh nghiệp bằng `caller.requireStore()`, quyền dữ liệu chung bằng `requireAnywhere`.
- App gọi qua `api` trong `frontend/src/lib/backend.ts`, theo mẫu `features/auth/api-service.ts`. Dùng lại bảng, tab, hộp thoại trong `frontend/src/components/ui`.
- Đổi DB thì thêm migration mới, không sửa bản đã có.
- Bỏ `mockPlaceId` khi màn đó đã có API. Mục nào hết là trang chờ thì bỏ tên khỏi `WAITING` trong `[section].tsx`. Trang web có phần thay đổi trong địa chỉ phải khai báo `generateStaticParams`.

**Bán tại quầy W-11 → W-14 (T054, T055)**
- API chốt đơn `pos/orders` đã có và có test. T054 chỉ cần nối: thay hộp "Thanh toán" ở cuối `features/pos/screen.tsx`, thêm `sell` vào `PosService`.
- Bảng `cash_shift` chưa có chỗ tạo dòng: với server thật, W-10 dừng ở hộp "Chưa mở ca thu ngân" tới khi có T055.
- Chưa có ô khách hàng trong giỏ và cột khách trong lệnh chốt đơn (T048).
- Mở ca thu ngân phải hỏi người đó đã vào ca chưa (BR-07); chặn Ra ca khi ca thu ngân còn mở.
- Quản lý sửa giá nhập thì `cost_layer.unit_cost` đổi theo: phải quyết đơn đã ghi giá vốn có đổi không.
- Có W-10 rồi thì hiện hóa đơn cửa hàng trong tài khoản khách.

**Đổi trả tại quầy (T080)**
- Tiền hoàn đúng R-01 → R-09. App kiểm đủ 9, server kiểm 7 (`RefundsTest`); thêm R-07 cây thứ hai nửa giá và R-08 giữ quà vào `Refunds.java`.

**Công, chấm công (T065 → T067 chờ PO bấm thử)**
- Cách tính ở `WorkTime.java`, gộp theo tháng ở `WorkDays.java`, app ở `src/features/timesheet`.
- T072 cần thêm API `timesheet-periods/{id}/summary` và chặn mở lại kỳ công khi bảng lương đã khóa (`Timesheets.reopen`). Sự kiện `TimesheetPeriodClosed` đã phát.
- Xác nhận công chỉ còn giá trị khi giờ công và giờ làm thêm chưa đổi từ lúc bấm.
- Profile `demo` có sẵn công tháng trước để thử gửi và chốt (`DemoAttendance`).
- Đăng nhập app xong Quản lý và Chủ vẫn vào `/app/tasks`, có M-01 thì đổi.

**M-60 tài khoản (T039)**
- Làm nút Lấy mã PIN mới (khung Quên mã PIN đã chỉ người dùng tới đây; hiện Quản lý cấp ở W-70) và chuyển nút đăng xuất vào đây.

**Mua hàng, kho**
- Chưa chặn người chưa vào ca nhận hàng (UC-07 E5); chấm công đã có nên làm được.
- Ngưỡng hạn dùng khi nhận cố định 60 ngày ở `GoodsReceipts.MIN_DAYS`, chưa đọc `receivingMinDays`. Mức cận hạn của Nhân viên cũng cố định 60 ngày vì họ không đọc được Cài đặt.
- Nhập tồn đầu kỳ chỉ cho hàng có sẵn khi mới dùng Bloomie; hàng mới có tồn qua nhận hàng (D-090).

**Sự kiện, thông báo, nhật ký**
- Thông báo mới: ghi sự kiện có `userId` hoặc `userIds` vào `outbox`, thêm câu chữ và địa chỉ trong `Notice.java`. Service gửi lần đầu thì thêm `common-events` vào pom, khối `rabbitmq` và `bloomie.events.source` vào `application.yml`.
- Chạy tay workforce, notification cần `RABBITMQ_PASSWORD`.
- `AuditRecorded` của workforce và commerce còn chờ trong `outbox` tới khi identity-service có chỗ nhận.
- App đang tự gọi `shifts/clear` khi cho nghỉ việc; sau này chuyển sang `EmployeeDeactivated`.
- Thông báo đẩy cần PO có tài khoản Expo và bản cài trên điện thoại; app đang hỏi server mỗi 60 giây.

**Website**
- Thêm sản phẩm thì đóng gói lại web ([cách làm](../deployment/README.md#đóng-gói-website)). `/closed`, `/offline` là trang tĩnh; địa chỉ lạ trả `+not-found.html` kèm mã 404.
- Khách chỉ thấy đơn đặt lúc đăng nhập hoặc đã tra đúng mã và số điện thoại; không gắn đơn chỉ vì trùng số.

**Khác**
- Ảnh tạm ở `task_photo`, `web_photo`; có kho ảnh riêng thì chuyển.
- Chưa đối chiếu Figma: hộp "Đăng ký máy này", màn đặt mật khẩu lần đầu.
- Trước khi phát hành: xem CI trên GitHub, rà cảnh báo npm. Cổng 8084 trên máy phát triển từng bị ứng dụng khác dùng.
- Hai công cụ cùng sửa một thư mục thì chia rõ file trước.

## Chờ PO

- Website: số tài khoản nhận tiền, hotline, email, địa chỉ, phí giao, máy chủ gửi email.
- Đăng ký Oracle Cloud miễn phí trước 08/01 (D-074); tài khoản Expo; quyền `project` cho GitHub Projects (T030).
- Xem các giả định ở [ADR-005](adr/ADR-005-auth-jwt-device-pin.md) và [frontend/README.md](../frontend/README.md); hàng mới đang đặt mức tồn tối thiểu 5; xem `11-devops/tech-guide.md`.
- Đối chiếu văn bản luật cho BR-17, BR-22 (D-008).

## Việc tiếp theo

Theo bảng "Còn lại trước 15/01" trong [PROGRESS.md](PROGRESS.md).
