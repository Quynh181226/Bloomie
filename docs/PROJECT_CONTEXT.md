# PROJECT CONTEXT — Bloomie

> Phiên bản 2.0 · Cập nhật 24/12/2026 (D-065 → D-075: 3 cửa hàng và kho tổng, 3 vai trò, website, giá vốn theo đợt, qua Gate 1) · Trạng thái: Đang áp dụng
> **Dán file này vào đầu mỗi phiên làm việc với AI.**

## 1. Sản phẩm

**Bloomie** — phần mềm quản lý trọn gói cho cửa hàng bán lẻ **thời trang (quần áo, phụ kiện) + mỹ phẩm/chăm sóc da**: bán tại quầy và trên website, kho, nhân viên, ca làm, chấm công, lương, công việc hằng ngày trên cùng một dữ liệu.

- **Nền tảng:** Máy tính cảm ứng ở quầy chạy bản web toàn màn hình (bán hàng, ca thu ngân, **chấm công bằng PIN + ảnh webcam**, quản trị) · App điện thoại cho nhân viên (lịch, lương, yêu cầu, thông báo; không bán hàng, không chấm công) — D-002, D-044.
- **Quy mô:** 3 cửa hàng ở Hà Nội bán tại quầy và 1 kho tổng chỉ phục vụ đơn website (D-065). Tồn tính riêng từng nơi, mỗi nơi tự đặt và nhận hàng, không chuyển hàng qua lại.
- **Điểm khác biệt:** *Ca làm là trục nối các phân hệ* — chấm công → ca thu ngân → bán hàng ghi doanh số theo người → đóng ca đối chiếu tiền → bảng công + doanh số → bảng lương có hoa hồng.

## 2. Mục đích dự án

Dự án portfolio cho vị trí **Business Analyst** (trọng tâm), làm như sản phẩm thật; có thêm góc nhìn SA, Developer, QA, DA, DevOps. Một người thực hiện, có hỗ trợ của AI.

## 3. Bối cảnh giả lập (dùng xuyên suốt tài liệu)

| Hạng mục | Giá trị (giả định) |
|---|---|
| Thương hiệu | Bloomie (D-059), 3 cửa hàng ở Hà Nội và 1 kho tổng (D-065) |
| Nhân sự | 1 chủ; mỗi nơi có Quản lý và nhân viên riêng. Danh sách người trong app là dữ liệu mẫu |
| Hàng hóa | ~600 mã hàng |
| Kênh | Tại quầy 3 cửa hàng, website giao tận nơi từ kho tổng |
| Giờ mở cửa | 07:00–22:30 (D-050) |
| Ca mẫu | Ca chính: Sáng 6:45–14:45 · Chiều 14:45–22:45 |
| Bán thời gian | 4–8 tiếng mỗi ngày (D-053) |
| Đăng ký giờ rảnh | Ai có ca cũng đăng ký cho tuần sau, từ thứ Hai đến hết thứ Bảy (D-053, D-081) |

## 4. Vấn đề hiện tại (As-is — giả định, chưa phỏng vấn xác nhận)

1. Đơn Facebook/Zalo ghi tay hoặc Excel → sót đơn, không trừ tồn → bán trùng hàng hết.
2. Mỹ phẩm hết hạn nằm trong kho đến khi kiểm kê mới biết.
3. Xếp ca qua nhóm Zalo, chấm công bằng sổ → cuối tháng mất 1–2 ngày tính công, hoa hồng, lương; hay sai, gây tranh cãi.
4. Tiền két cuối ca lệch nhưng không truy được ca nào, ai phụ trách.

## 5. Mục tiêu đo được (sau 3 tháng dùng)

| Mục tiêu | Chỉ số |
|---|---|
| Giảm thời gian tính lương | Từ 1–2 ngày xuống < 1 giờ/tháng |
| Không bán vượt tồn | 0 đơn bán hàng đã hết |
| Giảm hàng hết hạn | 100% lô mỹ phẩm cận hạn được cảnh báo trước 60 ngày |
| Kiểm soát tiền | Mọi chênh lệch két gắn với 1 ca và 1 người đứng quầy |
| Tốc độ bán | 1 đơn tại quầy hoàn tất < 60 giây |

## 6. Người dùng (3 vai trò đăng nhập, D-068)

| Vai trò | Persona giả định | Việc chính |
|---|---|---|
| Chủ cửa hàng (Owner) | Chị Lan, 34 | Xem doanh thu/lợi nhuận, cài giá, chính sách lương, duyệt bảng lương |
| Quản lý (Manager) | Anh Huy, 28 | Xếp ca, duyệt đơn từ, giao việc, nhập hàng, kiểm kho, chốt công |
| Nhân viên (Staff), ở cửa hàng | Bạn Vy, 21, bán thời gian | Chấm công, đứng quầy, mở/đóng ca thu ngân, nhận hàng, việc được giao |
| Nhân viên (Staff), ở kho tổng | Anh Tân, 30 | Nhận hàng, đóng gói và giao đơn website, kiểm hàng quay về |

Khách mua trên website có tài khoản riêng, tách khỏi nhân viên. Nhà cung cấp, đơn vị giao hàng không đăng nhập.

## 7. Phạm vi

**Trong phạm vi (bản đầu):** 36 chức năng bắt buộc, thêm đổi trả và 15 chức năng website (D-074): bán tại quầy; đơn website; hàng hóa có biến thể và lô/hạn dùng; nhà cung cấp, đặt hàng NCC, nhận hàng theo đơn, tồn kho; khách hàng; nhân viên, ca làm, xếp ca; chấm công tại máy; ca thu ngân; lương theo công + hoa hồng; việc theo ca; dashboard và báo cáo cơ bản.

**Ngoài phạm vi:** nhập đơn Facebook, Zalo (D-066); API Shopee/TikTok/Lazada; hóa đơn điện tử, kê khai thuế; kế toán tổng hợp; BHXH và thuế TNCN đầy đủ; máy chấm công vân tay/Face ID; trợ lý AI (chỉ ở Mức 3); livestream.

**Website cho khách mua hàng** code xong trước 15/01/2027 (D-074), chi tiết ở [storefront.md](04-ui-ux/storefront.md).

## 8. Công nghệ (hướng đã chốt D-022 → D-024; chi tiết chốt bằng ADR, Tuần 4)

Expo (React Native + TS) cho web + iOS + Android (D-023) · Java 21 + Spring Boot 3 **microservices** (D-022) · PostgreSQL · UI: Stitch → Figma (D-024) · Docker Compose · GitHub Actions · Nginx.

## 9. Mốc chính

| Gate | Hạn | Điều kiện |
|---|---|---|
| Gate 1 — Tài liệu & thiết kế | 24/12/2026 | Bộ BA + SA + prototype qua review, không còn lỗi Critical |
| CP2 — Đo tốc độ code | 31/12/2026 | Xong nền tảng + hàng hóa + kho; chưa đạt → thu về lát cắt demo |
| Gate 2 — Mức 1 | 12/01/2027 | Luồng xương sống chạy end-to-end trên bản deploy, có video |
| **Nộp — hạn chốt** | **15/01/2027** | Portfolio hoàn chỉnh (README, case study, slide, video) |

Lịch theo ngày thật, mỗi ngày nhiều task (D-043, thay D-003): `docs/00-initiation/replan-deadline-2027-01-15.md`. Gate 1 qua ngày 24/12/2026 (D-075). Mức 3 làm sau 15/01 nếu tiếp tục.

## 10. Nguyên tắc làm việc

1. Không code khi chưa hiểu nghiệp vụ và chưa có Acceptance Criteria.
2. **AI không tự quyết business rule** — PO (chủ dự án) là người chốt.
3. PO duyệt cuối mọi tài liệu và code.
4. Phân biệt rõ **dữ kiện / giả định / quyết định**. Không trình bày dữ liệu giả lập như dữ liệu thật.
5. Chính sách lương, kỷ luật, bồi thường phải phù hợp Bộ luật Lao động 2019 — **không phạt tiền, không tự động trừ lương** (xem DOC-12).

## 11. Tài liệu tham chiếu

| Tài liệu | Vị trí |
|---|---|
| Master Plan | `docs/00-initiation/master-plan.md` (bản làm việc) · bản gốc: `docs/_legacy-do-not-touch/Bloomie - Master Plan.md` |
| DOC-01 Phân tích nghiệp vụ giai đoạn 0–2 | `docs/_legacy-do-not-touch/Bloomie – Phân tích nghiệp vụ (giai đoạn 0–2).docx` · Bản online: https://claude.ai/artifact/9r3Rrd5yhFVK1iXnvKUbdB |
| Phân tích MISA AMIS + prompt Stitch | `docs/_legacy-do-not-touch/Phân tích 4 phân hệ MISA AMIS và bộ prompt Stitch.docx` · Bản online: https://claude.ai/artifact/D82yV3VPcMrCyJKRsxmSDW |
| Business Rules v1.9 (BR-01 → BR-46) | `docs/03-analysis/business-rules.md` |
| Đổi trả và hoàn tiền | `docs/03-analysis/returns-and-refunds.md` |
| Glossary | `docs/02-discovery/glossary.md` |
| Kế hoạch Excel | `docs/00-day-logs/Bloomie - Kế hoạch dự án.xlsx` |
