# HANDOFF — Bloomie

> Bàn giao ngữ cảnh giữa GPT, Claude, Codex và giữa các phiên làm việc.
> **Đầu mỗi phiên:** dán `PROJECT_CONTEXT.md` + mục "Bàn giao mới nhất" dưới đây + tài liệu liên quan trực tiếp.
> **Cuối mỗi phiên:** ghi đè mục "Bàn giao mới nhất", chuyển bản cũ xuống "Lịch sử".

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
| Claude Pro | Reviewer & Documentation: review chéo, phát hiện mâu thuẫn, chuẩn hóa tài liệu | Sửa code cùng file với Codex |
| Codex | Technical: cấu trúc repo, Markdown, Git; từ Tuần 5 code theo ticket | Tự đổi schema/business rule |
| Visual Paradigm | Mở / kiểm tra file BPMN, UML do Claude sinh (D-025, D-036) | Tự thêm nghiệp vụ, chính sách |
| PO (bạn) | Chốt phạm vi, business rule; duyệt mọi đầu ra; nghiệm thu sơ đồ Claude sinh (D-036), không vẽ tay; tự commit, push | — |

---

## Bàn giao mới nhất — 18/12/2026 (ngày thật, lịch D-043)

**Trạng thái:** Ngày 18/12 Claude làm trước task **21 → 24/12**: T019 (DOC-26, 27), T027 SRS, T028 RTM, T029 HLA + ADR + OpenAPI, T030 backlog (chưa lên GitHub), T022 design system, T020 + T021 wireframe 32 màn Mức 1, tự review UX (một phần T026). **T023 → T025 bị chặn:** Stitch MCP thiếu biến môi trường `STITCH_API_KEY` trong phiên. Tất cả là **nháp chờ PO duyệt**; kiến trúc là **đề xuất** (ADR-001 → 005). Chưa phỏng vấn người thật.

**Nguồn sự thật hiện tại:**
- Business Rules: `docs/03-analysis/business-rules.md` (**v1.8**, BR-01 → BR-40; v1.8 viết lại BR-05, thêm BR-37 → BR-40 theo D-061 → D-063). Đổi trả: `docs/03-analysis/returns-and-refunds.md`.
- Thuật ngữ: `docs/02-discovery/glossary.md`.
- Quyết định: `docs/DECISION_LOG.md` — D-001 → D-063 **Đã chốt** (D-030 thay bởi D-036; có hai dòng mang mã D-043 — phân hệ và hạn chốt).
- BPMN As-is: `docs/02-discovery/bpmn/as-is/` (DOC-08 v1.2) — 6 sơ đồ `ASIS-*.bpmn` + `.svg`, `review.md`.
- BPMN To-be: `docs/02-discovery/bpmn/to-be/` (DOC-09 v1.4, QT-05A sửa theo D-044) — `process-specifications.md` là nguồn nghiệp vụ và **kịch bản kiểm thử T01 → T08**; `review.md` là kết quả review.
- Phân hệ: `docs/05-system/module-catalog.md` (15 phân hệ M01 → M15, D-043).
- **Mới (nháp):** BRD `03-analysis/BRD.md` (DOC-11) · Use case `03-analysis/use-case-diagram.md` (DOC-13, UC-01 → UC-30) + `use-cases/` (DOC-14, 8 UC lõi) · User story `03-analysis/user-stories.md` (DOC-15, US-xxx, 142 AC) · Quyền `03-analysis/permission-matrix.md/.xlsx` (DOC-16) · `04-ui-ux/sitemap.md` (màn W-xx web, M-xx app) + `user-flows.md` (UF-01 → UF-06) (DOC-19) · `05-system/erd.dbml` + `data-dictionary.md` (DOC-25, 48 bảng).
- **Mới 18/12 (nháp):** SRS `03-analysis/SRS.md` (DOC-17, FR-xxx-nn, NFR-01 → 16) · RTM `03-analysis/RTM.xlsx` + `RTM.md` (DOC-18) · `05-system/state-machines.md` (DOC-26, SM-01 → 13) + `sequence-diagrams.md` (DOC-27, SD-01 → 04) · `06-architecture/hla.md` (DOC-29) + `openapi.yaml` (DOC-30 v0.1) · `docs/adr/` ADR-001 → 005 (DOC-31) · `07-planning/product-backlog.md` + `.csv` (DOC-34) · `04-ui-ux/design-system.md` (DOC-21) + `wireframes.md` (DOC-20) + `stitch-prompts-muc1.md`.
- Câu hỏi mở cho PO: PO-14 → PO-27, DQ-1 → DQ-6 (PO-17 → 21 ở DOC-26/27, PO-22 → 24 ở SRS, PO-25 ở backlog, PO-26 → 27 ở wireframes).
- Hình: dùng tới fig-69 (`05-system/images/fig-41a → 42d`, `03-analysis/images/fig-43, 44`, `06-architecture/images/fig-45 → 49`, `07-planning/images/fig-50`, `04-ui-ux/images/fig-51 → 56`). Số kế tiếp: **fig-70**.
- QT-03 đặt + nhận hàng: `docs/02-discovery/review-qt03-receiving.md` (D-031, E-01 → E-11).
- Persona: `docs/02-discovery/personas.md` v1.2 · Đối thủ: `docs/01-research/competitors.md` + `feature-matrix.xlsx` · Gap: `docs/01-research/gap-analysis.md` · Pain point As-is: `docs/02-discovery/interview-notes/pain-point-analysis.md` (DOC-07).

**Quy tắc quan trọng mọi AI phải biết:**
0. **Không sửa, xóa hay di chuyển bất cứ file nào trong `docs/_legacy-do-not-touch/`** — chỉ đọc (D-014).
0b. **AI không commit, không push.** PO tự commit và push cuối mỗi ngày; AI chỉ đề xuất tên commit theo mẫu `Day N - <Chủ đề> [Docs] vN.M` (vd `Day 2 - Persona & Competitor Research Docs v2.0`; sửa lại ngày cũ thì tăng số phụ, vd `Day 1 - Project Overview Docs v1.1`). Không thêm dòng `Co-Authored-By` của AI (D-015).
1. **Không có khoản "phạt" trong lương.** Đi muộn chỉ ảnh hưởng giờ công thực tế + thưởng chuyên cần (mặc định tắt); lệch két không tự động trừ lương, mọi khoản thiếu (không có ngưỡng) đều mở hồ sơ cho Quản lý kết luận; khấu trừ chỉ gồm tạm ứng và bồi thường có biên bản (≤ 30%). (BR-10, 12, 18–22; C-01, C-02)
2. Hoa hồng: tại quầy 100% cho người tư vấn; online 100% cho người chốt đơn, chỉ khi đơn Hoàn thành. (BR-11, BR-16)
3. Tester là tồn riêng, không bán, không tính vào tồn khả dụng. (BR-21; chức năng mới INV-07 Should)
4. Mọi số liệu về shop là **giả định**; chưa có phỏng vấn thật. Không bịa kết quả phỏng vấn.
5. **Nhận định về đối thủ phải có mã nguồn EV-xx.** Không đánh ✗ khi chỉ vì chưa tìm thấy. Không tuyên bố FEFO, công–lương, hoa hồng, ca thu ngân là tính năng độc quyền (D-017, D-018).
6. Ca làm (Shift) ≠ Ca thu ngân (Cashier Shift). **Chấm công chỉ tại máy chấm công đã đăng ký ở quầy** (PIN + ảnh webcam), không chấm trên điện thoại, không dùng Wi-Fi / GPS (D-044, BR-09 v1.5).
7. **Công nghệ đã chốt hướng:** backend Java/Spring Boot **microservices** (D-022); frontend **Expo** một codebase cho web + iOS + Android (D-023, không dùng Ant Design); giao diện **Stitch → Figma → code** (D-024).
8. **API key, token không bao giờ ghi vào repo hay tài liệu** — chỉ để trong `.env` (đã có trong `.gitignore`) hoặc cấu hình MCP trên máy.
9. Tài liệu ưu tiên có hình minh họa tự vẽ (SVG trong thư mục `images/` cạnh tài liệu); không dùng ảnh lấy từ web/AI làm minh chứng.
10. **Sơ đồ BPMN do Claude sinh thành file BPMN 2.0 (`.bpmn` + `.svg`) từ đặc tả; PO không vẽ tay** (D-036, thay D-030). Sửa đặc tả trước rồi sinh lại; không dùng draw.io (D-025).
11. **Không tạo mã song song:** pain point = PPH-xx (giả thuyết) / PP-xx (phỏng vấn); nhu cầu = GAP-xx; câu hỏi = O-/S-/V-xx; As-is = ASIS-xx (D-026).
12. **As-is không chứa To-be:** không giữ tồn tự động, FEFO, PIN duyệt, chấm công máy quầy / ảnh webcam, khóa bảng lương, ngưỡng 10%… trong sơ đồ hiện trạng.
13. **Kiến trúc đề xuất (chưa chốt):** 5 service — identity (M01, M02), commerce (M03 → M09, dashboard M14), workforce (M10 → M12), payroll (M13), notification (M15) — sau Spring Cloud Gateway; bán + trừ tồn + két là **một giao dịch** trong commerce; sự kiện qua outbox + RabbitMQ; mỗi service một schema PostgreSQL. Đổi thì viết ADR mới.
14. **Stitch:** khóa chỉ lấy từ biến môi trường `STITCH_API_KEY` (`.mcp.json` dùng `${STITCH_API_KEY}`); không đọc `.env`, không chép khóa vào chat hay tài liệu.

**Cập nhật 20/12:** ADR-001 → 005 đã chốt (D-045). Phỏng vấn T006 hiện là **bản mô phỏng** (INT-01_chu-shop_MO-PHONG.md) — không ghi là phỏng vấn thật. Kế hoạch thiết kế: `04-ui-ux/design-plan.md` D-047 · 9 phối màu cá nhân, B2 mặc định (v0.3). Stitch: `.mcp.json` đã sửa về `${STITCH_API_KEY}`. Hình kế tiếp: **fig-65**.

**Việc tiếp theo:**
0. **Lịch (D-043):** Gate 1 24/12, CP2 31/12, Gate 2 (Mức 1) 12/01, nộp 15/01.
1. **PO đặt `STITCH_API_KEY`** (biến môi trường người dùng Windows) và mở lại app → AI nạp DESIGN.md, sinh 29 màn theo `stitch-prompts-muc1.md` (T023 → T025), so với wireframe; PO đưa sang Figma, ghép prototype (T026, Gate 1).
2. **PO duyệt ADR-001 → 005** → ghi D-045; sửa ERD theo DQ-6 (DOC-25 v1.1).
3. **PO-25:** chuyển 10 story Mức 2 khỏi lịch trước Gate 2 trong Excel; cho phép AI tạo issue + Project GitHub từ `product-backlog.csv` (hay PO tự nhập).
4. PO trả lời PO-14 → PO-27, DQ-1 → DQ-6; duyệt nháp DOC-11 → DOC-34 đã liệt kê.
5. **T006 phỏng vấn trước 23/12** → điền INT-01, cập nhật PPH, sửa As-is / To-be nếu khác.
6. 25/12 bắt đầu Sprint 1: T031 repo + CI + khung (EN-01 → EN-05), T032 DB.

---

## Lịch sử

| Ngày | Phiên | Tóm tắt |
|---|---|---|
| 18/12/2026 | Ngày thật — Claude | Làm trước task 21 → 24/12: DOC-26 12 SM + DOC-27 4 sequence (T019); SRS 103 FR (T027); RTM.xlsx + RTM.md (T028); HLA 5 service + ADR-001 → 005 + OpenAPI v0.1 (T029); backlog 44 mục + CSV (T030, chưa lên GitHub); design system v0.1 (T022); wireframe 32 màn Mức 1 + tự review UX (T020, T021, T026 một phần); prompt Stitch 29 màn; T023 → T025 bị chặn (thiếu STITCH_API_KEY); fig-41a → fig-56; PO-17 → PO-27, DQ-4 → DQ-6 |
| 16/12/2026 | Ngày thật — Claude | Làm trước task 17 → 20/12: As-is 6 `.bpmn` (T009); DOC-13 (T012); DOC-16 + PO-14 → PO-16 (T098); DOC-14 8 UC (T013, T014); DOC-15 37 US / 122 AC (T015); DOC-11 BRD (T099); DOC-19 sitemap + user flow (T016, T017); DOC-25 ERD 49 bảng (T018); hình fig-33 → fig-40; Excel cập nhật, bỏ "phạt" ở PAY-01/03; PO chốt D-044 (chấm công máy quầy), sửa đồng bộ BR-09 v1.5, QT-05A, UC-19, sitemap, UF-01, ERD |
| 18/12/2026 | Day 05 — Claude | D-036: Claude sinh sơ đồ BPMN 2.0 thay PO vẽ tay (D-030 hết hiệu lực); 5 sơ đồ Day 04 + 7 sơ đồ Day 05 (QT-05A/B, QT-06, QT-07A/B, QT-08A/B, D-037 đề xuất); review 12 sơ đồ; đối chiếu nháp GPT Day 05 (bỏ "phạt", áp BR-10/16/17/19/20); PO-9 → PO-13; DOC-24 nháp Module Catalog + fig-31; PO chốt PO-9 → PO-13 → D-038 → D-042, DOC-12 v1.4, DOC-09 v1.3 |
| 17/12/2026 | Day 04 — Claude | Review nháp GPT Day 04 (10 điểm lệch: QT-03 trái D-031, draw.io trái D-025/D-030…); DOC-09 đặc tả QT-01 → QT-04 (QT-03 tách 03A/03B), hình fig-27 → fig-30, checklist 15 tiêu chí, câu hỏi PO-5 → PO-8 → PO chốt D-032 → D-035, DOC-12 v1.3 |
| 16/12/2026 | Day 03 — Claude | DOC-07 pain-point-analysis + mẫu INT-01; DOC-08 đặc tả 6 sơ đồ As-is, prompt tham khảo, checklist; hình fig-18 → fig-26; D-025 → D-031 (D-030 vẽ tay VP; D-031 đặt hàng + nhận theo đơn → 37 Must, BR-23 → BR-28, GAP-14, PPH-30/31); benchmark Mua hàng FM-41 → FM-45; review Day 03 + review QT-03. Commit: Day 1 v1.2, Day 2 v2.1, Day 3 v3.1 |
| 15/12/2026 | Day 02 — Claude | DOC-05 personas, DOC-02 competitors + feature-matrix.xlsx (đối chiếu 13 nguồn), DOC-03 gap-analysis, validation-questions, vision-and-scope.md; review Day 02 |
| 14/12/2026 | Day 01 — Claude | Khởi tạo repo và bộ tài liệu nền; DOC-12 v1.1, DOC-10, DOC-04, DOC-06; review Day 01 |
