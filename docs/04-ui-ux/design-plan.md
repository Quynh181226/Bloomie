# Bloomie · Kế hoạch thiết kế giao diện (Wireframe → Stitch → Figma)

| Mục | Nội dung |
|---|---|
| Phiên bản | v0.1 · 20/12/2026 |
| Trạng thái | **Nháp chờ PO duyệt** · màu chủ đạo đã chốt (D-047) |
| Task | T023 → T026 (hạn 24/12, Gate 1); đầu vào cho Sprint 1 (25/12) |
| Dựa trên | [wireframes.md](wireframes.md), [design-system.md](design-system.md), [stitch-prompts-muc1.md](stitch-prompts-muc1.md), `Bloomie1.html` (42 + 12 màu), `Bloomie2.html` |

![Hình 57 — Luồng thiết kế](images/fig-57-design-pipeline.svg)

## 1. Đang ở đâu (task 21 → 24/12)

| Task | Trạng thái |
|---|---|
| T019, T020, T021, T022, T027 → T030 | ✅ Nháp xong 18/12 |
| ADR-001 → 005 | ✅ **Đã chốt 20/12 (D-045)** |
| T006 phỏng vấn | 🟨 Bản **mô phỏng** chờ PO đọc lại: `02-discovery/interview-notes/INT-01_chu-shop_MO-PHONG.md` |
| T023 → T025 màn UI | ✅ Dựng thẳng trên Figma thay cho Stitch, **PO duyệt 23/12 (D-060)** |
| T026 Figma + prototype | ✅ Đã nối, **PO duyệt 23/12 (D-060)**. Đường đổi trả mới chỉ dò liên kết, chưa bấm thử |

## 2. D-047 · 9 phối màu cá nhân, B2 mặc định

Từ 23/12 bảng màu chốt là bảng ở [design-system.md](design-system.md) mục 2.1 (D-060). Chín phối màu vẫn là lựa chọn cá nhân trong Cài đặt. Hình 58 là bản lịch sử.

![Hình 58](images/fig-58-bloomie-palette-roles.svg)

## 3. Học được gì từ hai dự án tham khảo

| Nguồn | Nên mượn | Không làm theo |
|---|---|---|
| Web Miền Đá (đặt tour) | Chip lọc có đếm kết quả ("6 dịch vụ"); ô tìm kiếm có giá trị mặc định; timeline từng bước; ghi chú minh bạch "tham khảo"; FAQ gập mở | Đánh giá hư cấu lặp lại; ảnh và alt text dùng chung; nút "Tìm" chỉ lọc nhưng trông như đặt chỗ |
| Prompt Stitch Cookora | Tên màn cố định `Mã | Nhóm / Màn / Viewport`; mỗi lô 4–5 màn; liệt kê **"Must preserve"** từng màn; dặn rõ không sửa design system, không bịa số liệu; thẻ cảnh báo chỉ style cục bộ; bỏ chú thích kỹ thuật khỏi giao diện | Lô quá dài (10+ màn) khiến Stitch tự ý thêm tính năng (Cookora F-E-08 → 11 bị thêm trường lạ) — **luôn rà lại sau mỗi lô** |

Áp vào Bloomie: tên màn dạng `W-10 | Máy quầy / Bán tại quầy / Desktop 1440`, `M-01 | App nhân viên / Hôm nay / Mobile 390`.

## 4. Các bước, ai làm

| Bước | Việc | Bạn | Claude | Stitch / Figma | Ngày |
|---|---|---|---|---|---|
| B0 | ~~Chọn màu chủ đạo~~ ✅ B2 mặc định; đọc bản phỏng vấn mô phỏng | Đọc, sửa | ✅ Đã ghi D-047 | — | 20/12 |
| B1 | ✅ design-system v0.3 + khối DESIGN.md đã đổi màu | — | Cập nhật 22/12 | — | 20/12 |
| B2 | **Wireframe trên Figma** | Tạo file Figma "Bloomie – Wireframe", kéo thả các SVG vào (SVG thành khung vector sửa được) | Xuất 32 file SVG, mỗi màn một khung 1440 × 900 hoặc 390 × 844, đặt tên theo mã màn | Figma | 21/12 |
| B3 | Mở khóa Stitch | **Khởi động lại app Claude** (đã sửa `.mcp.json`, biến `STITCH_API_KEY` có sẵn). Nên **tạo khóa mới** và xóa khóa cũ ở Stitch vì khóa cũ từng bị dán thẳng vào file | Kiểm tra `list_projects` | Stitch | 21/12 |
| B4 | Sinh màn theo 6 lô (mục 5) | Xem từng lô trên stitch.withgoogle.com | Tạo project "Bloomie Mức 1", nạp DESIGN.md, sinh màn | Stitch | 22–23/12 |
| B5 | Review mỗi lô | Duyệt hoặc ghi điểm cần sửa | So với wireframe, BR (không chữ "phạt", PIN, 3 loại tồn), tương phản; sửa bằng `edit_screens` | Stitch | 22–23/12 |
| B6 | Đưa sang Figma + prototype | Đăng nhập Figma trong trình duyệt của app (Claude không đăng nhập thay) | Sau khi bạn đăng nhập: dán màn từ Stitch (Export → Figma), xếp trang, nối prototype theo UF-01 → UF-06 | Figma | 24/12 |
| B7 | Gate 1 | Nghiệm thu, commit | Cập nhật PROGRESS, HANDOFF, Excel | — | 24/12 |

Nếu B3 vẫn lỗi: bạn dán prompt từng lô vào Stitch web; Claude chuẩn bị sẵn prompt theo mẫu Cookora và review ảnh bạn gửi lại.

## 5. Sáu lô Stitch (32 màn Mức 1)

| Lô | Màn | Viewport |
|---|---|---|
| 1 · Máy quầy | W-02 màn chờ, W-03 chấm công PIN, W-10 bán tại quầy, W-11 mở ca thu ngân, W-12 đóng ca | Desktop 1440 cảm ứng |
| 2 · Quản trị bán hàng | W-00 đăng nhập, W-01 tổng quan, W-13 hóa đơn, W-14 ca thu ngân + kiểm tra lệch két | Desktop 1440 |
| 3 · Hàng hóa, kho | W-30, W-31, W-32, W-40 | Desktop 1440 |
| 4 · Nhân sự, ca, công | W-70, W-71, W-72, W-73, W-74 | Desktop 1440 |
| 5 · Lương, báo cáo, cài đặt | W-90, W-92, W-93, W-95, W-98, W-99 | Desktop 1440 |
| 6 · App nhân viên | M-01, M-10, M-11, M-12, M-31, M-40, M-60, M-70 | Mobile 390 (chia 2 lần × 4 màn) |

Mỗi prompt: phần chung của nhóm + "Must preserve" (nội dung, nút, trạng thái) + "Không bịa tính năng, không đổi design system, dữ liệu là giả lập".

## 6. Việc bạn cần làm ngay

1. Stitch MCP đã đọc được danh sách dự án trong Codex. Kiểm tra riêng Claude nếu dùng.
2. Xem các token còn lại trong design-system v0.3 (màu chủ đạo đã chốt).
3. Đọc bản phỏng vấn mô phỏng, sửa chỗ chưa giống.

## 7. Kết quả trên Figma (23/12/2026)

[Mở file Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/). Tên người, số tiền và giờ trong file là dữ liệu giả lập. Bước B2 → B6 ở mục 4 được thay bằng cách dựng thẳng này.

| Page | Nội dung | Số khung |
|---|---|---|
| 0 · Bìa và mục lục | Danh sách 86 màn, các luồng bấm thử, cách mở các trường hợp | 1 |
| 1 · Nền tảng | Bảng màu đã chốt, chữ, khoảng cách, bo góc | 1 |
| 2 · Component | Nút, ô nhập, huy hiệu, menu, bàn phím PIN, icon… | 1 |
| 3 · Máy quầy | Bán hàng, trả tiền bằng thẻ, đóng ca bốn bước, đổi trả, chấm công | 136 và 6 mẫu giấy in |
| 4 · Quản trị | 36 màn, trong đó 7 màn quản lý website; W-22 đổi trả | 219 |
| 5 · App nhân viên | 12 màn và đăng nhập, 2 chức năng "Nên có"; duyệt hoàn tiền | 111 |
| 6 · Luồng một ngày và chức năng | Giờ trong ngày, ra ca, chức năng, cách tính tiền hoàn, trạng thái đổi trả | 10 |
| 7 · Website cho khách | 32 màn, máy tính 1440 (D-057) | 116 |
| 8 · Website trên điện thoại | Cùng 32 màn, 390 | 117 |
| 9 · Để sau | Một ý chưa làm: chọn size ngay ở danh mục | 1 |

Số khung gồm cả bản màn hình nhỏ; các bản này để xem bố cục, chưa nối prototype. Prototype của Figma không nối giữa các page, nên UF-04, UF-05, UF-06 bấm thử theo từng page. Lỗi, danh sách trống và trạng thái bị chặn có điểm bắt đầu riêng tên "Trường hợp · …"; chức năng chưa thuộc bản đầu tên "Nên có · …".

**Chờ PO quyết:**

1. ✅ W-10: hàng hóa bên trái, giỏ bên phải. PO chốt 22/12 (D-048), SRS đã sửa theo.
2. ✅ Bỏ nút "Đóng ca thu ngân" trên W-10 (D-049). ✅ Vào W-12 từ màn chờ, Bán hàng, nhập PIN, kèm lời nhắc khi chấm ra (D-054). Bản Stitch để tham khảo: [stitch-w12-entry-prompts.md](stitch-w12-entry-prompts.md).
3. ✅ W-12 ẩn số tiền dự kiến tới khi thu ngân đếm xong (D-054).
4. ✅ M-11 đăng ký từ thứ Hai đến hết thứ Bảy, bằng ca có sẵn hoặc giờ riêng (D-053).
5. Phân quyền dùng 4 vai trò theo ma trận DOC-16; prompt Stitch cũ có thêm vai trò Bán hàng.
6. ✅ Giờ mở cửa, giờ ca, đóng két và bàn giao (D-050 → D-054): [store-day-flow.md](store-day-flow.md).
7. ✅ Giao diện website và toàn bộ page 1 → 8: PO duyệt 23/12 (D-060). ⏳ Còn chờ PO xác nhận các quy tắc tạm và thời điểm code: [storefront.md](storefront.md) mục 5.
8. ✅ Đăng nhập, tab, đơn chờ, nút Thêm, thùng rác, logo, chi nhánh: PO chọn 23/12 (D-060), xem [design-system.md](design-system.md) mục 3.1.
