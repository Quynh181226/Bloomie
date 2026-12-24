# DOC-01 — Vision & Scope (bản Markdown)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-01 |
| Phiên bản | v1.0 (13/12/2026) — bản Markdown tạo 15/12/2026 |
| Trạng thái | Đã chốt |
| Bản gốc | `docs/_legacy-do-not-touch/Bloomie – Phân tích nghiệp vụ (giai đoạn 0–2).docx` · Bản online: https://claude.ai/artifact/9r3Rrd5yhFVK1iXnvKUbdB |
| Ghi chú | Bản tóm tắt để AI và người đọc tra nhanh. Business Rules mục 7 của bản gốc đã được thay bằng [DOC-12 v1.2](../03-analysis/business-rules.md). Khi khác nhau, bản gốc + DOC-12 là chuẩn. |

## 1. Tầm nhìn

Một hệ thống duy nhất để chủ cửa hàng thời trang – mỹ phẩm nhỏ biết hôm nay bán được bao nhiêu, còn hàng gì, ai đang làm ca, và cuối tháng phải trả mỗi nhân viên bao nhiêu, mà không cần ghép sổ sách, Excel và tin nhắn Zalo.

## 2. Vấn đề hiện tại (giả định)

1. Đơn Facebook/Zalo ghi tay hoặc Excel → sót đơn, không trừ tồn, bán trùng hàng đã hết.
2. Mỹ phẩm hết hạn nằm trong kho đến khi kiểm kê mới biết.
3. Xếp ca qua Zalo, chấm công bằng sổ; cuối tháng mất 1–2 ngày tính công, hoa hồng, lương; hay sai, gây tranh cãi.
4. Tiền két cuối ca lệch nhưng không truy được ca nào, ai phụ trách.

## 3. Mục tiêu đo được (sau 3 tháng dùng)

| Mục tiêu | Chỉ số |
|---|---|
| Giảm thời gian tính lương | 1–2 ngày → < 1 giờ/tháng |
| Không bán vượt tồn | 0 đơn bán hàng đã hết |
| Giảm hàng hết hạn | 100% lô cận hạn được cảnh báo trước 60 ngày |
| Kiểm soát tiền | Mọi chênh lệch két gắn với 1 ca và 1 thu ngân |
| Tốc độ bán hàng | 1 đơn tại quầy < 60 giây |

## 4. Phạm vi

**Trong phạm vi (bản đầu, 37 chức năng Must):** bán tại quầy; đơn online nhập tay; hàng hóa có biến thể và lô/HSD; nhà cung cấp, đặt hàng NCC, nhận hàng theo đơn (D-031), tồn kho; khách hàng; nhân viên, ca làm, xếp ca; chấm công trên app; ca thu ngân; lương theo công + hoa hồng; việc theo ca; dashboard và báo cáo cơ bản.

**Ngoài phạm vi:** API Shopee/TikTok/Lazada; hóa đơn điện tử, kê khai thuế; kế toán tổng hợp; BHXH và thuế TNCN đầy đủ; máy chấm công vân tay/Face ID; trợ lý AI; livestream; ASN, mã kiện/SSCC, pallet, máy PDA, đối chiếu 3 chiều đơn đặt–phiếu nhận–hóa đơn (D-031).

**Thêm sau:** **Website cho khách mua hàng: đã có thiết kế từ 23/12 (D-057), chưa xếp vào mốc giao nào** ([storefront.md](../04-ui-ux/storefront.md)).

## 5. Người dùng

| Vai trò | Persona | Dùng trên | Mối quan tâm lớn nhất |
|---|---|---|---|
| Owner | Chị Lan, 34 | Web, app (dashboard rút gọn — RPT-04, D-020) | Biết số liệu thật mà không phải có mặt |
| Manager | Anh Huy, 28 | Web | Đủ người mỗi ca, không thiếu hàng |
| Staff | Bạn Vy, 21, part-time | Web (POS), app | Chấm công đúng, xem lương + hoa hồng của mình |
| Warehouse | Anh Tân, 30 | Web, app | Nhập nhanh, không nhầm lô/HSD |

Chi tiết: [DOC-05 personas.md](../02-discovery/personas.md) · [DOC-04 stakeholders.md](../02-discovery/stakeholders.md).

## 6. Quy trình To-be (QT-01 → QT-08)

QT-01 Bán tại quầy · QT-02 Đơn online · QT-03 Đặt hàng & nhận hàng (D-031) · QT-04 Xếp ca · QT-05 Chấm công · QT-06 Ca thu ngân · QT-07 Việc theo ca · QT-08 Tính lương tháng. Mô tả chữ ở bản gốc mục 5; sơ đồ BPMN làm ở Day 04–05.

## 7. Danh sách chức năng

52 chức năng theo MoSCoW (34 Must) ở bản gốc mục 6, cộng **INV-07 Quản lý tester (Should)** thêm ngày 14/12/2026 (D-011). **RPT-04 Dashboard rút gọn cho chủ trên app: Could → Must** (D-020, 15/12/2026) → 35 Must. **D-031 (16/12/2026):** thêm **PUR-01 Danh mục nhà cung cấp (Must)**, **PUR-02 Đơn đặt hàng NCC (Must)**, **INV-08 Trả hàng NCC (Should)**; INV-01 đổi thành *Phiếu nhận hàng (theo đơn đặt hoặc không có đơn)* → **tổng 37 Must**.
