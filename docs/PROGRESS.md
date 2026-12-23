# PROGRESS — Bloomie

> Cập nhật cuối mỗi ngày. Mới nhất ở trên.
> Theo dõi giờ thực tế và trạng thái task chi tiết: `docs/00-day-logs/Bloomie - Kế hoạch dự án.xlsx`.

**23/12/2026 · D-060 → D-063 · PO chốt giao diện, cách trả tiền, tiền để lại két, đổi trả.** Figma page 1 → 8 đã theo bản chốt: [mở file](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/); bản xem nhanh là `Bloomie-ban-chot.html`. Đã cập nhật quy tắc (v1.8, 40 BR), SRS (107 FR), story (142 AC), quy trình QT-01 và QT-06, UC-09, UC-14, ERD (vẫn 48 bảng), trạng thái SM-13, design-system v0.5, và sinh lại `RTM.xlsx` v1.2, không thiếu liên kết. Tài liệu mới: `docs/03-analysis/returns-and-refunds.md`, hình 65 → 69. Tên cửa hàng trong tài liệu và sơ đồ đã đổi thành Bloomie. **Còn lại:** POS-05 đổi trả chưa có story, FR và mốc giao; đường đổi trả trên Figma mới dò liên kết, chưa bấm thử; các quy tắc tạm của website (trừ 5 → 7) và thời điểm code website chờ PO.

**23/12/2026 · D-057 · Đã thiết kế website cho khách (PO duyệt giao diện cùng ngày, D-060).** Trước đây tài liệu ghi website bán hàng là ngoài phạm vi nên chưa vẽ. Đã thêm trên [Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/): 32 màn website (page 7: 111 khung máy tính, page 8: 112 khung điện thoại), 7 màn quản lý website và 4 khung giao đơn tại máy quầy; tổng là 86 màn. Thêm ngành Phụ kiện vào hàng hóa và máy quầy. Đã bấm thử đường mua hàng, đổi hàng trên bản máy tính; đường mua tới bước Đặt hàng và đăng nhập tới bước nhập mã trên bản điện thoại; đặt lịch; hai tab quản lý website. Các màn còn lại kiểm bằng cách dò liên kết. Hình sản phẩm là hình vẽ thay ảnh chụp. 12 quy tắc BA đặt tạm và thời điểm code chờ PO: `docs/04-ui-ux/storefront.md`. Chưa sửa SRS, story, RTM (vẫn 47 màn), ERD, API.

**22/12/2026 · Đã bấm thử prototype và sửa lỗi dẫn.** Đã bấm thật các đường chính ở cả ba phần: máy quầy (chấm công, bán hàng, giảm giá, đóng két, chấm ra), quản trị (xếp lịch, duyệt công, làm thêm, chốt công, khóa lương, tạm ứng), app (đăng ký ca, duyệt nhanh, việc của tôi, Chủ duyệt). Các màn còn lại kiểm bằng cách dò liên kết, chưa bấm từng nút. Đã sửa nút dẫn sai và thêm 61 khung cho kết quả sau khi bấm; không thêm màn hay chức năng mới. Còn 0 liên kết hỏng, 0 khung thiếu đường vào, không tính bản màn hình nhỏ. Có 79 điểm bắt đầu, gồm nhóm "Trường hợp" và "Nên có". Giới hạn: bàn phím PIN, nút + / −, ô nhập và một số nút phụ (lưu cài đặt, tuần trước, in) là hình tĩnh.

**22/12/2026 · D-055, D-056 · Việc giao cho từng người; đóng két lệch không cần PIN Quản lý.** Đã bỏ checklist chung: Quản lý giao theo tuần, theo ngày hoặc trong ca, sửa lúc nào cũng được. Lệch két thì thu ngân ghi lý do rồi đóng ca; Quản lý đối chiếu nhiều nguồn ở W-14 rồi mới chốt. Đã sửa Figma (W-02, W-04, W-12, W-14, W-80, W-98, M-20, page 6), quy tắc, SRS, story, quy trình QT-06 và QT-07, ERD (48 bảng) và hình. PO đã xác nhận hai luật và các mặc định BA suy ra. Đã sinh lại `RTM.xlsx` v1.1: 139 AC, 106 FR, 47 màn, không thiếu liên kết.

**22/12/2026 · D-053, D-054 · Nhân viên bán thời gian 4–8 tiếng, cách đóng két và bàn giao.** Đã sửa Figma (W-03, W-71, W-72, M-10, M-11, page 6) và tài liệu. Không còn câu nào chờ PO ở page 6.

**22/12/2026 · D-050 → D-052 · Giờ mở cửa 07:00–22:30, ca Sáng 06:45–14:45, ca Chiều 14:45–22:45.** Đã đổi trên Figma, tài liệu và hình. Đã bỏ ca Full.

**22/12/2026 · UI đủ 47 màn và 12 chức năng "Nên có" trên Figma, chờ PO duyệt:** [file Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/), page 6 có luồng một ngày, cách tính, 59 chức năng. Tài liệu: `docs/04-ui-ux/store-day-flow.md`. Chưa vẽ 10 chức năng "để sau".

**22/12/2026 · Đã dựng UI 32 màn Mức 1 trên Figma, chờ PO duyệt** (theo yêu cầu PO, dựng thẳng, không qua Stitch): [file Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/), màu B2, có trạng thái, hộp thoại, bản màn hình nhỏ và prototype trong từng page. Chi tiết và điểm chờ PO: `04-ui-ux/design-plan.md` mục 7.

**22/12/2026 · D-047 · 9 phối màu cá nhân, B2 mặc định.** Đã cập nhật tài liệu và mẫu thử. Tiếp theo xuất wireframe 32 màn, bắt đầu với 5 màn máy quầy. Stitch MCP đọc được danh sách dự án.

## Tổng quan

| Hạng mục | Trạng thái |
|---|---|
| Phase hiện tại | Phase 1–2 — Research & Business Discovery (Tuần 1: 14–20/12/2026) |
| Gate kế tiếp | Gate 1 — 24/12/2026 · hạn chốt dự án 15/01/2027 (D-043) |
| Tài liệu xong / đang làm | DOC-01 ✅ (37 Must, D-031) · DOC-12 v1.5 ✅ · **DOC-09 ✅ v1.4** · DOC-02, 03, 04, 05, 06, 07, 10 🟨 (nháp) · DOC-08 🟨 v1.2 (6 sơ đồ `.bpmn` đã sinh, chờ nghiệm thu) · DOC-24 🟨 (Module Catalog v1.0 chốt, D-043) · **Mới 16/12, nháp chờ PO duyệt:** DOC-11 BRD, DOC-13 Use Case Diagram, DOC-14 (8 UC lõi), DOC-15 (37 user story), DOC-16 Permission Matrix, DOC-19 Sitemap + User Flow, DOC-25 ERD + Data Dictionary · **Mới 18/12, nháp:** DOC-17 SRS, DOC-18 RTM, DOC-26 State machine, DOC-27 Sequence, DOC-29 HLA, DOC-30 OpenAPI v0.1, DOC-31 ADR-001 → 005, DOC-34 backlog (chưa lên GitHub), DOC-20 wireframe low-fi, DOC-21 design system v0.1 |
| Phỏng vấn | 0 / 1–2 (chưa liên hệ) — hạn 23/12 (T006) |

---

## Chủ nhật, 20/12/2026 · Duyệt ADR, phỏng vấn mô phỏng, kế hoạch thiết kế

| Việc | Kết quả | Đầu ra |
|---|---|---|
| ADR-001 → 005 | PO duyệt → **D-045** | `adr/`, `DECISION_LOG.md` |
| T006 | Bản **phỏng vấn mô phỏng** (không phải người thật), chờ PO đọc lại; PPH giữ trạng thái giả thuyết | `02-discovery/interview-notes/INT-01_chu-shop_MO-PHONG.md` |
| T023 → T026 | Kế hoạch Wireframe → Stitch → Figma, 6 lô màn; đổi màu sang bảng Bloomie, D-047 · 9 phối màu cá nhân, B2 mặc định (v0.3); tìm ra lỗi Stitch: khóa bị dán vào chỗ tên biến trong `.mcp.json` (đã sửa, cần khởi động lại app) | `04-ui-ux/design-plan.md`, fig-57, fig-58 |

---

## Thứ 6, 18/12/2026 (ngày thật, lịch D-043) · Làm trước task 21 → 24/12

> Trạng thái: **Xong phần Claude cho 10 task** (T019, T020, T021, T022, T027, T028, T029; T030 và T026 một phần). **Bị chặn:** T023 → T025 (Stitch MCP thiếu `STITCH_API_KEY` trong phiên). Mọi tài liệu là **nháp chờ PO duyệt**. T006 phỏng vấn là việc của PO.

### Đã làm

| Task | Kết quả | Đầu ra |
|---|---|---|
| T019 DOC-26, 27 | 12 state machine (bảng chuyển trạng thái, ST-1 → 5, SI-1 → 5) + 4 sequence lõi (SD-01 bán quầy, SD-02 chấm công, SD-03 ca thu ngân, SD-04 lương; API-1 → 5); câu hỏi PO-17 → PO-21, DQ-4, DQ-5 | `05-system/state-machines.md` + `.puml`, `sequence-diagrams.md` + `.puml`, fig-41a → 41e, 42a → 42d |
| T027 DOC-17 | SRS: 103 FR (84 Mức 1), NFR-01 → 16, C-06 → C-08, A-10, đặc tả 11 màn chi tiết + 21 màn tóm tắt; PO-22 → PO-24 | `03-analysis/SRS.md`, fig-43 |
| T028 DOC-18 | RTM tự sinh từ tài liệu nguồn: 0 story thiếu BRQ / UC / FR / màn; 13 story Mức 1 chưa có kịch bản test (bổ sung khi viết test case) | `03-analysis/RTM.xlsx`, `RTM.md`, fig-44 |
| T029 DOC-29, 30, 31 | HLA đề xuất 5 service (identity, commerce, workforce, payroll, notification) + gateway; bán + trừ tồn + két trong một giao dịch; outbox RabbitMQ; schema theo service; JWT + token máy quầy + PIN. 5 ADR Đề xuất. OpenAPI v0.1 30 thao tác (validate đạt); DQ-6 | `06-architecture/hla.md`, `openapi.yaml`, `docs/adr/`, fig-45 → 49 |
| T030 DOC-34 | 44 mục (37 story + 7 việc nền), story point đề xuất, 3 sprint theo hạn Excel (S1 78, S2 84, S3 54 SP); phát hiện Excel xếp 10 story Mức 2 trước Gate 2 → PO-25 | `07-planning/product-backlog.md` + `.csv`, fig-50 |
| T022 DOC-21 | Token màu (đo tương phản WCAG), chữ, khoảng cách, component, màu trạng thái; khối DESIGN.md cho Stitch | `04-ui-ux/design-system.md`, fig-51, 52 |
| T020, T021 DOC-20 | Wireframe low-fi 32 màn Mức 1 (5 máy quầy, 19 quản trị, 8 app) | `04-ui-ux/wireframes.md`, fig-53 → 56 |
| T026 (một phần) | Tự review UX 12 mục, không có vấn đề chặn Gate 1; PO-26, PO-27 | `wireframes.md` mục 6 |
| T023 → T025 (chuẩn bị) | Prompt Stitch cho 29 màn còn lại | `04-ui-ux/stitch-prompts-muc1.md` |
| Excel | T019 → T030 cập nhật trạng thái + ghi chú (sửa thẳng XML để không mất định dạng có điều kiện) | `00-day-logs/Bloomie - Kế hoạch dự án.xlsx` |

### Chưa xong / cần PO làm

- [ ] Đặt biến môi trường người dùng `STITCH_API_KEY` trên Windows rồi mở lại app Claude → AI chạy T023 → T025.
- [ ] Duyệt ADR-001 → 005 (ghi D-045 khi duyệt) và trả lời PO-17 → PO-27, DQ-4 → DQ-6.
- [ ] PO-25: chuyển 10 story Mức 2 khỏi lịch trước Gate 2? Cho phép tạo issue / Project trên GitHub không?
- [ ] T006 phỏng vấn (hạn 23/12) — AI không làm thay.
- [ ] Figma: token + prototype sau khi có màn Stitch (D-024).
- [ ] Ghi giờ thực tế; commit (đề xuất ở HANDOFF).

---

## Thứ 4, 16/12/2026 (ngày thật, lịch D-043) · Làm trước toàn bộ task 17 → 20/12

> Trạng thái: **Xong phần Claude cho 10 task** (T009, T012 → T018, T098, T099), hạn gốc 17 → 20/12. Mọi tài liệu mới là **nháp chờ PO duyệt**. Cuối ngày PO chốt **D-044** (chấm công tại máy quầy) và tài liệu đã sửa theo. **Còn:** PO duyệt, trả lời PO-14 → PO-16, ghi giờ thực tế, commit.

### Đã làm

| Task | Kết quả | Đầu ra |
|---|---|---|
| T009 DOC-08 | 6 sơ đồ As-is BPMN 2.0 (`.bpmn` + `.svg`) sinh từ đặc tả (D-036); kiểm tra cấu trúc + `bpmn-moddle` 0 cảnh báo; review 15 tiêu chí: 14 ✅, 1 🟨 (Minor m-01: dữ liệu ghi bằng chữ, chưa dùng Data Object) | `02-discovery/bpmn/as-is/ASIS-*.bpmn/.svg`, `review.md`, README v1.2, đặc tả v1.1 |
| T012 DOC-13 | 6 actor, 30 use case UC-01 → UC-30, include / extend, phủ đủ 37 Must | `03-analysis/use-case-diagram.md` + `.puml`, fig-33, 33a → 33d |
| T098 DOC-16 | 59 dòng quyền × 4 vai trò, quy tắc Q1 → Q6, heatmap; câu hỏi **PO-14 → PO-16** | `03-analysis/permission-matrix.md` + `.xlsx`, fig-34 |
| T013 + T014 DOC-14 | 8 use case lõi: UC-09 bán quầy, UC-12 đơn online, UC-07 nhận hàng theo đơn (thay "Nhập hàng" theo D-031), UC-17 xếp lịch, UC-19 chấm công, UC-14 đóng ca thu ngân, UC-27 lương, UC-21 duyệt chỉnh công; ví dụ khớp kịch bản DOC-09 | `03-analysis/use-cases/`, fig-35 |
| T015 DOC-15 | 37 user story, 122 AC Given / When / Then; đề xuất 25 story Mức 1 (xương sống D-043) | `03-analysis/user-stories.md`, fig-36 |
| T099 DOC-11 | 6 vấn đề, 5 mục tiêu (O1 → O5), 13 yêu cầu nghiệp vụ BRQ phủ đủ 37 Must, NFR mức nghiệp vụ, tiêu chí chấp nhận | `03-analysis/BRD.md`, fig-37 |
| T016 + T017 DOC-19 | Sitemap 45 màn (web 32, app 13; 30 màn Mức 1); 6 user flow Mức 1 + trạng thái màn cho wireframe | `04-ui-ux/sitemap.md`, `user-flows.md`, fig-38, 39a, 39b |
| T018 DOC-25 | 49 bảng PostgreSQL theo 10 nhóm phân hệ, 90 khóa ngoại (kiểm tra tự động không lỗi), 11 bất biến dữ liệu, câu hỏi DQ-1 → DQ-3 | `05-system/erd.dbml`, `data-dictionary.md`, fig-40 |
| Rà chéo | Mã kịch bản T0x-y, mã US, BR-xx, link giữa tài liệu đều khớp; không còn "phạt" ngoài câu phủ định | — |
| **D-044** (PO duyệt 16/12) | Máy tính cảm ứng ở quầy chạy web toàn màn hình: bán hàng, **chấm công bằng PIN + ảnh webcam**, checklist, quản trị; app điện thoại không có thu ngân, không chấm công. BR-09 → v1.5 (bỏ Wi-Fi / GPS); QT-05A sinh lại (0 cảnh báo); sửa UC-19, US-ATT-01, US-SYS-03, sitemap v1.1 (thêm W-02 → W-04, 47 màn), UF-01, ERD (+ `store_terminal`, PIN; 50 bảng), DOC-16, BRD v1.1, PROJECT_CONTEXT, glossary, personas, module-catalog, master-plan, Excel (T039, T064, ATT-01, SYS-03) | `DECISION_LOG.md`, `business-rules.md` v1.5 … |
| Excel | 10 task → Hoàn thành + ghi chú; sửa sheet *Tính năng* PAY-01, PAY-03 bỏ "phạt" (trái C-01, BR-12) | `00-day-logs/Bloomie - Kế hoạch dự án.xlsx` |

### Chưa xong / cần PO làm

- [ ] Trả lời **PO-14 → PO-16** (DOC-16 mục câu hỏi): Quản lý không xem lương; Kho không tự xác nhận phiếu nhận; Chủ là người duyệt dự phòng.
- [ ] Duyệt nháp DOC-11, 13, 14, 15, 16, 19, 25; nghiệm thu 6 sơ đồ As-is (mở bằng Visual Paradigm / bpmn.io).
- [ ] Quyết các điểm *đề xuất* trong tài liệu: phân lát 25 story Mức 1 (DOC-15 mục 4); PIN Quản lý trên máy quầy (sitemap mục 3; thu ngân bán trên web là D-002 đã chốt); ẩn số dự kiến khi đếm két (UF-03); DQ-1 → DQ-3 (data dictionary).
- [ ] Ghi giờ thực tế các task trên vào Excel.
- [ ] Commit (đề xuất ở HANDOFF).

### Việc tiếp theo — Thứ 5, 17/12/2026

Task hạn 17 → 20/12 đã xong sớm. Theo Excel, kế tiếp: **21/12** T019 state machine + sequence, T027 SRS · **22/12** T028 RTM v1, T029 kiến trúc + ADR, T030 backlog · **23/12** T020 – T022 wireframe + design system, **T006 phỏng vấn** · **24/12** T023 – T026 Stitch + prototype, Gate 1.

---

## Day 05 — Thứ 6, 18/12/2026 · BPMN To-be QT-05 → QT-08 + Module Catalog

> Trạng thái: **Xong phần Claude.** DOC-09 đủ 8/8 quy trình (12 sơ đồ BPMN 2.0), review không còn lỗi Critical / Major; DOC-24 nháp có Module Catalog + sơ đồ liên kết phân hệ. PO chốt PO-9 → PO-13 theo đề xuất (D-038 → D-042, DOC-12 v1.4). **Còn:** Excel. (D-037 PO duyệt 16/12; phân hệ đã chốt D-043; đã commit.)

### Đã làm (Claude review + hoàn thiện nháp GPT Day 05)

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| Đối chiếu nháp GPT | 10 điểm lệch, nặng nhất: còn khoản **"phạt"** trong lương (trái C-01, BR-12, BR-22), coi xử lý lệch két (BR-20), giờ công khi muộn (BR-10), hoa hồng online (BR-16) là "cần chốt" dù đã chốt; thiếu BR-17, BR-19; ví dụ lương sai; Module Catalog thiếu Mua hàng (D-031) | DOC-09 README mục 5.2 |
| DOC-09 đặc tả | QT-05A (20 phần tử) + QT-05B (13), QT-06 (25), QT-07A (12) + QT-07B (9), QT-08A (14) + QT-08B (12); bảng bước, kịch bản T05 → T08 có số; truy vết BR-09 → BR-22; câu hỏi PO-9 → PO-13 | `02-discovery/bpmn/to-be/process-specifications.md` v1.2 |
| Sơ đồ | 7 sơ đồ BPMN 2.0 `.bpmn` + `.svg`, kiểm tra tự động + xem ảnh | `02-discovery/bpmn/to-be/QT-05A … QT-08B` |
| Review | 12 sơ đồ × 15 tiêu chí; 6 lỗi Minor đã sửa, 3 Minor ghi nhận; rà nhất quán xuyên quy trình | `02-discovery/bpmn/to-be/review.md` |
| DOC-24 Module Catalog | 15 phân hệ (PO chốt, D-043) (dữ liệu sở hữu / dùng), 16 luồng dữ liệu F01 → F16, kịch bản Vy – Minh, rà ranh giới, câu hỏi cho DOC-29 | `05-system/module-catalog.md`, `05-system/images/fig-31-module-map.svg` |
| Quyết định | D-037 (QT-05, 07, 08 mỗi quy trình 2 sơ đồ) — PO duyệt 16/12 | `DECISION_LOG.md` |

### Chưa xong / cần PO làm

- [x] PO chốt PO-9 → PO-13 theo đề xuất (18/12): D-038 / BR-31 không có ca không chấm công; D-039 / BR-32 không chỉnh công sau chốt; D-040 / BR-07 mở ca thu ngân phải đã vào ca làm; D-041 / BR-33 checklist dùng chung; D-042 / BR-13 tạm ứng cộng dồn. DOC-12 → v1.4, DOC-09 → v1.3, sinh lại 12 sơ đồ.
- [x] PO chốt cách chia 15 phân hệ (D-043, Module Catalog v1.0).
- [x] PO duyệt D-037 (16/12): QT-05, QT-07, QT-08 mỗi quy trình 2 sơ đồ; DOC-09 giữ 12 sơ đồ, không phải sinh lại.
- [ ] Ghi giờ thực tế Day 04 (T010), Day 05 (T011) vào Excel.
- [x] PO commit (16/12): `Day 4+5 - BPMN To-be QT-01 to QT-08 & Module Catalog (D-032..D-043) [Docs] v5.0`.

### Việc tiếp theo — Thứ 5, 17/12/2026 (lịch D-043)

Lịch đổi sang ngày thật, hạn chốt 15/01/2027 (`00-initiation/replan-deadline-2027-01-15.md`). Ngày 17/12: sinh 6 file `.bpmn` As-is (T009), Use Case Diagram DOC-13 (T012), Permission Matrix DOC-16 (T098); làm được thêm thì sang đặc tả use case (T013, T014).

---

## Day 04 — Thứ 5, 17/12/2026 · BPMN To-be QT-01 → QT-04

> Trạng thái: **Xong.** Đặc tả + 5 sơ đồ BPMN 2.0 do Claude sinh (D-036 — PO không vẽ tay), review không còn lỗi Critical. PO chốt PO-5 → PO-8 (D-032 → D-035).

### Đã làm (Claude review + hoàn thiện nháp GPT)

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| Đối chiếu nháp GPT | 10 điểm lệch: QT-03 còn mô hình cũ (trái D-031), dùng draw.io (trái D-025, D-030), sai thư mục, chỉ đối chiếu BR-01 → BR-15, coi BR-16 là chưa chốt, kiểm tra ca thu ngân quá muộn, hủy đơn bằng gateway, mẫu commit sai | DOC-09 README mục 6 |
| DOC-09 đặc tả | QT-01 (35 phần tử), QT-02 (27), QT-03A (8) + QT-03B (22) phủ BR-23 → BR-28 và E-01 → E-11, QT-04 (14); mỗi quy trình có bảng bước, kịch bản kiểm thử; truy vết BR → bước; liên kết As-is → To-be | `02-discovery/bpmn/to-be/process-specifications.md` |
| Hình minh họa | 4 SVG swimlane tham chiếu To-be (bảng tồn thực / giữ / khả dụng cho QT-02, mô hình số lượng cho QT-03) | `02-discovery/images/fig-27 → fig-30` |
| Hướng dẫn | Ký pháp To-be, checklist 15 tiêu chí, mức lỗi Critical / Major / Minor, prompt review, lịch làm việc | `02-discovery/bpmn/to-be/README.md` |

### Chưa xong / cần PO làm

- [x] PO trả lời PO-5 → PO-8 (17/12): lô đã hết hạn khi nhận bắt buộc từ chối (D-032, BR-29); công bố lịch thiếu người phải ghi lý do (D-033, BR-30); duyệt giảm giá mất hiệu lực khi giỏ đổi (D-034, BR-08); QT-03 tách 03A/03B (D-035). DOC-12 → v1.3; DOC-09 → v1.1; hình fig-27 → fig-30 cập nhật.
- [x] ~~Vẽ tay 5 sơ đồ trong VP~~ → D-036 (17/12): Claude sinh 5 sơ đồ `.bpmn` + `.svg` (QT-01, 02, 03A, 03B, 04), đọc được bằng `bpmn-moddle`, 0 cảnh báo.
- [x] Review theo 15 tiêu chí (`bpmn/to-be/review.md`): không còn Critical → DOC-09 v1.
- [ ] Ghi giờ thực tế Day 04 vào Excel (T010).
- [ ] Việc treo từ Day 03: sơ đồ As-is (DOC-08) chưa có file `.bpmn` — sinh theo D-036; hẹn phỏng vấn.

---

## Day 03 — Thứ 4, 16/12/2026 · Requirement Elicitation & BPMN As-is

> Trạng thái: **Tài liệu xong, còn việc chuyển tiếp.** DOC-07, DOC-08 (đặc tả + hình), rà soát QT-03 và D-025 → D-031 đã chốt, commit 16/12. **Chưa xong và mang sang:** PO vẽ 6 sơ đồ VP + review + xuất file (D-030), phỏng vấn chủ shop (18–19/12), cập nhật Excel kế hoạch Day 01 → 03 (giờ thực tế do PO ghi). Không đánh dấu các việc này là xong khi chưa có file / biên bản thật.

### Đã làm (Claude review + hoàn thiện nháp GPT)

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| Đối chiếu Day 01–02 | Nháp GPT dùng mã mới AP-01→16, BN-01→15, Q01–Q30 trùng nghĩa PPH, GAP, O-/S- → giữ mã cũ, chỉ thêm PPH-25→29, V-05→V-15; thư mục đề xuất `03-analysis/bpmn/` lệch Register → dùng `02-discovery/bpmn/as-is/` | DOC-07 Phụ lục A, D-026 |
| DOC-07 | Tình trạng khảo sát (chưa phỏng vấn); đối chiếu 30 câu nháp → O/S/V; 18 pain point theo bước As-is (5 PPH mới); 5 Whys × 3 vấn đề; traceability đã kiểm mã chức năng với DOC-01 mục 6; BN → GAP; mẫu biên bản INT-01 | `02-discovery/interview-notes/pain-point-analysis.md`, `INT-01_chu-shop_TEMPLATE.md` |
| DOC-08 | Đặc tả 3 quy trình / 6 sơ đồ (01A, 01B, 02A, 02B, 02C, 03): mỗi bước một lane, pool khách/vận chuyển thu gọn, đủ nhánh ngoại lệ, bỏ ngưỡng To-be; 6 prompt Visual Paradigm AI + prompt kiểm tra R-01, sửa R-02; checklist 14 tiêu chí | `02-discovery/bpmn/as-is/` (README, process-specifications, visual-paradigm-prompts) |
| Hình minh họa | 7 SVG: bằng chứng → yêu cầu, 5 sơ đồ swimlane tham chiếu As-is, phụ thuộc 3 quy trình + mô phỏng lương | `02-discovery/images/fig-18 → fig-24` |
| Bổ trợ | V-05→V-15 và PPH-25→29 vào danh sách kiểm chứng | `validation-questions.md` v1.1 |
| Quản trị | D-025 (Visual Paradigm thay draw.io — PO yêu cầu); D-026 → D-029, PO-1 → PO-4 PO duyệt 16/12 (thêm GAP-13 vào DOC-03 v1.1, PPH-25 → 29 vào DOC-05 v1.1); Register DOC-07, 08, 09, 13; Master Plan v1.2 | `DECISION_LOG.md`, `master-plan.md`, `HANDOFF.md` |
| Review | Lỗi nháp GPT đã sửa + câu hỏi cho PO | `02-discovery/review-day03.md` |

### Chưa xong / cần PO làm

- [x] Duyệt D-026 → D-029 và 4 câu hỏi trong DOC-07 mục 10 (16/12/2026).
- [x] **D-031** PO duyệt mô hình B (16/12): PUR-01, PUR-02 (Must) → 37 Must; INV-08 (Should); BR-23 → BR-28 (DOC-12 v1.2); GAP-14; PPH-30, PPH-31; glossary K-06 sửa, K-08 → K-13; vision-and-scope, PROJECT_CONTEXT, master-plan tuần 6 cập nhật.
- [x] Benchmark nhóm Mua hàng (16/12): DOC-02 v1.1 + feature-matrix — FM-41 → FM-45, EV-14 → EV-22; KiotViet, Sapo có đủ đặt hàng nhập / nhận theo đơn / trả hàng nhập (F-08).
- [x] Rà soát QT-03 so với nghiệp vụ nhận hàng theo PO: ghi OBS-01 (DOC-07), V-16 → V-20, hình fig-25, fig-26; sửa cột công cụ Master Plan (draw.io → Visual Paradigm).
- [x] Kiểm tra Visual Paradigm (16/12): CE và gói Online hiện tại không có AI sinh BPMN → D-030: PO vẽ tay theo hình tham chiếu fig-19 → fig-23.
- [ ] PO vẽ tay 6 sơ đồ trong Visual Paradigm theo đặc tả và hình tham chiếu (D-030); kiểm tra theo checklist DOC-08 README mục 5.
- [ ] Gửi ảnh sơ đồ cho GPT/Claude review; sửa trực tiếp trong Visual Paradigm (prompt R-02 chỉ là tài liệu tham khảo).
- [ ] Xuất ảnh + nguồn vào `docs/02-discovery/bpmn/as-is/` (Codex sắp xếp nếu cần).
- [ ] Hẹn phỏng vấn chủ shop 18–19/12 (treo từ Day 01).
- [ ] Cập nhật file Excel kế hoạch (Day 01 → Day 03).

### Rủi ro

- R04 (nghiệp vụ dựa trên giả định) tăng: 3 ngày chưa có phỏng vấn. Day 04–05 vẫn làm To-be theo giả định; sau INT-01 phải quay lại sửa As-is.
- Visual Paradigm CE/Online hiện không đáp ứng luồng AI đã dự kiến; theo D-030, PO vẽ tay trong BPMN editor dựa trên hình tham chiếu fig-19 → fig-23.

---

## Day 02 — Thứ 3, 15/12/2026 · Persona & Competitor Research

### Đã làm

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| 01. Kiểm tra đầu vào | Đối chiếu nháp GPT với DOC-12 v1.1, D-006 → D-015; tạo bản Markdown của Vision & Scope | `00-initiation/vision-and-scope.md` |
| 02. Persona | 4 persona đủ 17 trường + JTBD + empathy map; 24 pain point giả thuyết (PPH); ma trận persona × phân hệ; 10 giả định PA | DOC-05 `02-discovery/personas.md`, `validation-questions.md` |
| 03. Competitor Research | 5 hệ thống × 7 góc nhìn; đọc lại 12 trang công khai + khảo sát MISA của PO → 13 nguồn EV | DOC-02 `01-research/competitors.md`, `evidence/` |
| 04. Feature Matrix | 40 tiêu chí × 5 đối thủ, 6 sheet; 25/40 tiêu chí có ít nhất 1 nguồn nói rõ; 0 ô ✗ | DOC-02 `01-research/feature-matrix.xlsx` |
| 05. Gap & Value | 12 Business Gap, Market Gap theo nguồn, root cause, 3 VP, định vị, canvas, 5 KPI, feasibility 6 mặt, 10 vấn đề kỹ thuật, 6 rủi ro mới (R10 → R15) | DOC-03 `01-research/gap-analysis.md` |
| Review | 0 Critical (2 Critical trong nháp GPT đã sửa), 4 Major, 4 Minor | `01-research/review-day02.md` |
| Hình minh họa | 10 hình SVG tự vẽ theo màu design system: persona, ma trận persona × phân hệ, heatmap Feature Matrix, bản đồ định vị, luồng lấy ca làm trục, AS-IS → TO-BE, nguyên nhân gốc, VPC, FEFO, ma trận rủi ro | `02-discovery/images/`, `01-research/images/` |
| Bổ sung Day 01 (v1.1) | 8 hình: tổng quan dự án (README), Power/Interest, quy trình phỏng vấn, ca làm ≠ ca thu ngân, các loại tồn kho, giờ công BR-10, lệch két BR-20, thành phần lương — nội dung tài liệu không đổi | `00-initiation/images/`, `02-discovery/images/fig-11 → 14`, `03-analysis/images/` |
| Công nghệ | D-022 microservices, D-023 Expo (web + iOS + Android), D-024 Stitch → Figma; thêm rủi ro R16 | `master-plan.md` 5.3, `PROJECT_CONTEXT.md`, `README.md` |
| Quản trị | D-016 → D-024 (PO duyệt 15/12); Document Register; HANDOFF | `DECISION_LOG.md`, `master-plan.md`, `HANDOFF.md` |

### Phát hiện chính

- KiotViet đã công bố xếp ca, tính lương từ công, hoa hồng theo doanh số; Sapo có FEFO tự động; Haravan có ca bán hàng → các chức năng riêng lẻ của Bloomie **không mới**.
- Khác biệt khả dĩ: luồng nối *ca làm → ca thu ngân → doanh số theo người → lương* và một số chức năng chưa thấy nguồn (duyệt giảm giá, giữ tồn online, checklist theo ca) — **chưa kết luận**.

### Chưa xong / cần PO làm

- [x] Duyệt D-016 → D-019 — PO duyệt 15/12/2026.
- [x] Owner dùng web + app → D-020: RPT-04 lên Must, MVP 35 Must.
- [x] Không dùng thử đối thủ (D-021); F-05, F-06 kiểm chứng qua phỏng vấn.
- [ ] (Tùy chọn) Đọc thêm tài liệu công khai cho 15 tiêu chí chưa có nguồn; chụp ảnh trang công khai vào `evidence/`.
- [ ] Hẹn phỏng vấn (treo từ Day 01).
- [ ] Cập nhật file Excel kế hoạch (Day 01 + Day 02).

### Chuẩn bị môi trường code (khi tới Tuần 5 — không làm bây giờ)

- [ ] **Expo MCP:** đã có trong cấu hình nhưng **chưa đăng nhập** → khi cần, chạy `/mcp` trong Claude Code để xác thực.
- [ ] **Stitch MCP:** đã kết nối, dùng được ngay ở Tuần 4 (sinh màn hình → xuất Figma).
- [ ] Figma: cài Figma MCP (Dev Mode) nếu muốn AI đọc thiết kế khi code.
- [ ] API key (Expo/EAS token, Stitch, LLM…): để trong `.env` hoặc cấu hình MCP của máy, **không commit**.
- [ ] Tạo `CLAUDE.md` / `AGENTS.md` ở gốc repo trỏ tới tài liệu chính thức Expo (docs.expo.dev, Expo Router, EAS) và quy ước Stitch → Figma, để agent code đọc sẵn.

### Day 03 — Thứ 4, 16/12/2026

1. Phỏng vấn chủ shop #1 nếu hẹn được → DOC-07; nếu không, ghi "chưa phỏng vấn".
2. DOC-08 BPMN As-is: bán tại quầy + đơn Facebook; xếp ca + chấm công sổ; tính lương Excel.
3. Dùng `validation-questions.md` làm kịch bản ưu tiên.

---

## Day 01 — Thứ 2, 14/12/2026 · Project Kickoff & Business Discovery

### Đã làm

| Nhóm | Kết quả | Đầu ra |
|---|---|---|
| 01. Khởi tạo dự án | Đổi remote sang repo `Bloomie`; tạo khung `docs/` theo Master Plan mục 11; giữ nguyên tài liệu gốc trong `_legacy-do-not-touch/` (D-014) | `README.md`, `PROJECT_CONTEXT.md`, `DECISION_LOG.md`, `PROGRESS.md`, `HANDOFF.md`, `.gitignore` |
| 02. Business Rules | Chốt 6 câu hỏi mở (PO duyệt) (có kiểm tra ràng buộc BLLĐ 2019: không phạt tiền, không tự trừ lương); sửa BR-07, 10, 11, 12, 15; thêm BR-16 → BR-22; thêm Constraints C-01 → C-05, Assumptions A-01 → A-07 | DOC-12 v1.1 · D-006 → D-011 |
| 03. Glossary | 42 thuật ngữ (30 bắt buộc + 12 bổ sung), 6 nhóm, có ví dụ, bảng thuật ngữ dễ nhầm | DOC-10 v1.0 |
| 04. Stakeholder | 9 stakeholder (4 trực tiếp, 3 gián tiếp, 2 nội bộ), register đủ cột, ma trận Power/Interest, chiến lược tương tác | DOC-04 v1.0 + `stakeholder-matrix.drawio` |
| 05. Elicitation | Mục tiêu, kịch bản 60 phút, 20 câu chủ shop + 10 câu nhân viên (gắn với giả định/BR), mẫu biên bản, cách tổng hợp pain point, tin nhắn mẫu | DOC-06 v1.0 |
| Review | Tự review chéo 4 tài liệu: 0 Critical, 3 Major, 4 Minor | `docs/02-discovery/review-day01.md` |
| Register | Cập nhật trạng thái Document Register trong Master Plan (v1.1) | `00-initiation/master-plan.md` |

### Chưa xong / cần PO làm

- [x] **Duyệt 6 quyết định D-006 → D-011** — PO duyệt cả 6 ngày 14/12/2026.
- [x] Quyết 3 câu hỏi trong `review-day01.md` — D-006→D-011 duyệt; ngưỡng lệch két = không có (D-012); thưởng chuyên cần mặc định tắt (D-013).
- [ ] **Liên hệ 1–2 người để hẹn phỏng vấn** (dùng tin nhắn mẫu DOC-06 mục 9) — chưa làm.
- [ ] Mở `stakeholder-matrix.drawio` bằng draw.io kiểm tra bố cục, export PNG nếu cần đưa vào slide.
- [ ] Cập nhật file Excel: trạng thái task Day 01 + giờ thực tế + 1 dòng nhật ký.
- [ ] Đối chiếu văn bản pháp luật gốc cho BR-17, BR-22 trước Tuần 2.
- [ ] Ghi chú ở đầu Claude Doc DOC-01 rằng BR đã được thay bằng DOC-12 v1.1 (review M-1).

### Rủi ro / vướng mắc

- R04 (nghiệp vụ dựa trên giả định): chưa có lịch phỏng vấn → nếu đến 16/12 chưa hẹn được, dời phỏng vấn sang 18–19/12 và làm BPMN As-is trước.

### Day 02 — Thứ 3, 15/12/2026 (theo Master Plan mục 9)

1. DOC-05 — 4 Persona (2 giờ), liên kết với SH-01 → SH-04.
2. DOC-02 — Feature Matrix: MISA, KiotViet, Sapo, Base HRM, Haravan × ~40 chức năng (2,5 giờ).
3. DOC-03 — Gap Analysis + Value Proposition (1,5 giờ).
4. Việc treo từ Day 01: nhắn hẹn phỏng vấn.
