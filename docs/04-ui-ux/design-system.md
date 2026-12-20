# Bloomie · Design system (bản đầu)

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-21 (phần Markdown; phần Figma do PO làm theo D-024) |
| Phiên bản | v0.1 · 18/12/2026 (làm trước lịch 23/12, task T022) |
| Trạng thái | **Nháp chờ PO duyệt** |
| Nguồn | Phong cách đã dùng trong [stitch-pilot-prompts.md](stitch-pilot-prompts.md) (nền ngà, xanh lá đậm, Be Vietnam Pro, bo 12 px); NFR-10 → NFR-12 trong [SRS](../03-analysis/SRS.md); [sitemap](sitemap.md); trạng thái trong [state-machines.md](../05-system/state-machines.md) |
| Dùng cho | Prompt Stitch (T023 → T025), Figma (D-024), code Expo (ADR-001: NativeWind + component trong repo) |

Design system này **không đặt màu mới**: nó lấy bảng màu đã thử ở 3 màn Stitch đầu tiên, đặt tên token, đo tương phản và thêm các màu trạng thái còn thiếu. Màu hình minh họa của bộ tài liệu (xanh navy, cam) là màu tài liệu, không phải màu sản phẩm.

## 1. Nguyên tắc

1. **Nhanh ở quầy trước, đẹp sau.** Màn máy quầy dùng chữ lớn, nút lớn, ít lựa chọn trên một màn (NFR-02, NFR-10).
2. **Một hành động chính mỗi màn.** Chỉ một nút màu `primary` nổi bật; hành động rủi ro (đóng ca, hủy) dùng `accent`.
3. **Trạng thái nói bằng chữ.** Màu chỉ hỗ trợ; luôn có chữ và icon (người mù màu đỏ – lục vẫn đọc được).
4. **Tiền dễ đọc.** Số tiền canh phải, chữ số đều (`tabular-nums`), dạng `1.250.000đ` (NFR-12).
5. **Không lộ dữ liệu ở màn chung.** Màn chờ máy quầy không hiện tên người dùng trước, tiền két, lương (D-044).

## 2. Token

![Hình 51 — Token thiết kế](images/fig-51-design-tokens.svg)

### 2.1 Màu

| Token | Giá trị | Dùng cho | Tương phản |
|---|---|---|---|
| `bg` | #F7F6F2 | Nền trang | — |
| `surface` | #FFFFFF | Thẻ, bảng, ô nhập | — |
| `surface-alt` | #EEF0EC | Nền phụ, dòng đang chọn, giỏ hàng | — |
| `ink` | #202B26 | Chữ chính | 14.6:1 trên trắng |
| `ink-muted` | #5B6660 | Chữ phụ, nhãn | 6.0:1 trên trắng, 5.5:1 trên `bg` |
| `border` | #E1E5DD | Viền thẻ (trang trí) | 1.3:1 — **không dùng** làm viền ô nhập |
| `border-strong` | #8C968F | Viền ô nhập, nút phụ | 3.1:1 |
| `primary` | #215B46 | Nút chính, mục menu đang chọn | chữ trắng 7.9:1 |
| `primary-soft` | #E8F5EE | Nền thành công, ca đã xếp | — |
| `accent` | #B5543A | Hành động cần cân nhắc (đóng ca) | chữ trắng 4.9:1 |
| `danger` / `danger-soft` | #B42318 / #FDECEA | Lỗi, thiếu tiền, từ chối | 6.6:1 / chữ 5.8:1 trên nền |
| `warning` / `warning-soft` | #8A4B08 / #FEF3E2 | Chờ duyệt, thiếu người, thiếu ảnh | chữ 6.2:1 trên nền |
| `info` / `info-soft` | #1F4E8C / #EAF1FB | Thông tin, ca rảnh, đã khóa | chữ 7.3:1 trên nền |
| `focus` | #2F7DE1 | Vòng focus 2 px, cách 2 px | 4.1:1 |

Tương phản đo theo công thức WCAG 2.x (script tính lại được); mức đạt: chữ thường ≥ 4.5:1, thành phần giao diện ≥ 3:1.

### 2.2 Chữ

Font **Be Vietnam Pro** (thiết kế cho tiếng Việt, dấu không bị cắt). Dự phòng: `Segoe UI`, `Roboto`, sans-serif.

| Token | Cỡ / dòng | Độ đậm | Dùng cho |
|---|---|---|---|
| `display` | 32 / 44 | 700 | Số tiền cần thanh toán, kết quả chấm công |
| `title` | 24 / 33 | 700 | Tiêu đề màn |
| `heading` | 18 / 25 | 600 | Tiêu đề khối |
| `body-kiosk` | 18 / 25 | 400 | Nội dung máy quầy |
| `body` | 16 / 22 | 400 | Nội dung web quản trị, app |
| `caption` | 13 / 18 | 400 | Chú thích, SKU, thời gian (không dùng cho thông tin bắt buộc ở máy quầy) |

Máy quầy: không chữ nào nhỏ hơn 16 px (NFR-10).

### 2.3 Khoảng cách, bo góc, vùng chạm

- Thang khoảng cách: 4 · 8 · 12 · 16 · 24 · 32 · 48.
- Bo góc: 6 (ô nhỏ, huy hiệu vuông), 12 (thẻ, nút, ô nhập), 999 (huy hiệu tròn).
- Vùng chạm: **≥ 48 × 48** ở máy quầy, ≥ 44 × 44 trên app; khoảng cách giữa hai nút chạm ≥ 8.
- Bóng đổ: không dùng. Tách lớp bằng nền `bg` / `surface` và viền.

### 2.4 Bố cục theo kiểu dùng (ADR-001, hình 49)

| Kiểu | Khung | Lưới | Mật độ |
|---|---|---|---|
| `(kiosk)` | 1440 × 900, giữ thao tác chính trong 1280 × 800; tối thiểu 1366 × 768 | Không sidebar; thanh trên 80 px có "Về máy quầy" | Thoáng, `body-kiosk` |
| `(admin)` | ≥ 1280 rộng | Menu trái 220 px theo vai trò, nội dung 12 cột | Vừa, bảng 48 px / dòng |
| `(staff)` | 390 × 844 | 4 tab dưới: Hôm nay, Lịch, Thu nhập, Tôi (Quản lý: thêm Duyệt) | Gọn, một cột |

## 3. Thành phần

![Hình 52 — Thành phần và trạng thái](images/fig-52-components.svg)

| Thành phần | Biến thể | Trạng thái bắt buộc | Ghi chú |
|---|---|---|---|
| Nút | primary, secondary, accent, ghost | mặc định, nhấn, focus, vô hiệu, đang xử lý (spinner + giữ chữ) | Nút thanh toán ghi luôn số tiền: "Thanh toán 638.000đ" |
| Ô nhập | chữ, số tiền, tìm kiếm, chọn | mặc định, focus, lỗi (viền + chữ lỗi dưới ô), vô hiệu | Ô tiền tự thêm dấu chấm; bàn phím số trên cảm ứng |
| Bàn phím PIN | 3 × 4 | nhấn, khóa (sau 5 lần sai) | Chấm che PIN, không hiện số (FR-SYS-05, FR-SYS-06) |
| Thẻ hàng | thời trang, mỹ phẩm (có HSD) | hết hàng (mờ + chữ "Hết hàng") | Hiện tồn khả dụng, không hiện tồn thực |
| Dòng giỏ hàng | — | vượt tồn (viền `danger` + "còn N") | Nút −, +, xóa ≥ 44 px |
| Huy hiệu trạng thái | theo mục 4 | — | Chữ + icon |
| Bảng | thường, có chọn dòng | rỗng (gợi ý việc cần làm), đang tải, lỗi | Số canh phải |
| Lưới lịch tuần | ca đã xếp, ca rảnh, ô thiếu người | kéo thả (web), chỉ đọc (app) | W-72, M-10 |
| Thông báo | toast (3 s), banner (giữ đến khi xử lý) | thành công, lỗi, cảnh báo, thông tin | Lỗi nói lý do + việc cần làm (NFR-10) |
| Hộp thoại xác nhận | thường, nguy hiểm | — | Dùng cho đóng ca, khóa bảng lương, công bố lịch |

## 4. Màu cho trạng thái nghiệp vụ

Khớp các state machine trong DOC-26. Một trạng thái luôn dùng cùng màu ở mọi màn.

| Nhóm màu | Trạng thái |
|---|---|
| `primary` (thành công / đang hoạt động) | Ca thu ngân OPEN, đơn PAID / COMPLETED, đã vào ca, yêu cầu APPROVED, lịch đã công bố |
| `warning` (chờ người xử lý) | PENDING, thiếu ảnh chấm công, thiếu người, đơn chờ (HELD), chênh lệch nhỏ |
| `danger` (sai / bị từ chối) | Thiếu tiền, REJECTED, CANCELLED, PIN bị khóa, vượt tồn |
| `info` (đã khóa / chỉ đọc) | Kỳ công CLOSED, bảng lương LOCKED, PAID (lương) |
| `ink-muted` (chưa bắt đầu) | DRAFT, nháp |

## 5. Nội dung chữ (microcopy)

- Xưng hô trung tính, câu ngắn: "Đã vào ca lúc 08:27", không "Bạn đã chấm công thành công!".
- Lỗi = chuyện gì + làm gì: "Áo sơ mi Trắng / M chỉ còn 0 cái — sửa giỏ để tiếp tục".
- Không dùng chữ "phạt" ở bất kỳ màn nào (C-01).
- Ngày `dd/MM/yyyy`, giờ 24 giờ, tiền `1.250.000đ` (NFR-12).

## 6. Khối DESIGN.md cho Stitch

Khi Stitch MCP dùng được, nạp khối này bằng `create_design_system_from_design_md` để mọi màn sinh ra cùng phong cách. Không chứa khóa API.

```markdown
# Bloomie Design System
Product: internal retail app for a small fashion + cosmetics boutique in Vietnam. UI language: Vietnamese.
Platforms: touch kiosk web (1440x900, keep primary actions inside 1280x800), admin web (>=1280 wide, left menu 220px), staff mobile app (390x844, 4 bottom tabs).

## Colors
- bg #F7F6F2 · surface #FFFFFF · surface-alt #EEF0EC
- ink #202B26 · ink-muted #5B6660 · border #E1E5DD · border-strong #8C968F (inputs)
- primary #215B46 (one main action per screen) · primary-soft #E8F5EE
- accent #B5543A (risky actions such as closing a cash shift)
- danger #B42318 / #FDECEA · warning #8A4B08 / #FEF3E2 · info #1F4E8C / #EAF1FB · focus ring #2F7DE1

## Typography
Be Vietnam Pro. display 32/44 bold, title 24/33 bold, heading 18/25 semibold, body-kiosk 18/25, body 16/22, caption 13/18. Kiosk text never below 16px. Money right-aligned, tabular numbers, format 1.250.000đ.

## Shape and spacing
Radius 12 for cards, buttons, inputs; 999 for status pills. Spacing scale 4/8/12/16/24/32/48. No drop shadows; separate layers with background and 1px borders. Touch targets >= 48x48 on kiosk, >= 44x44 on mobile.

## Rules
- Status always shown as text + icon, never color only.
- No marketing hero, gradients, or browser chrome. No sidebar on kiosk screens.
- Kiosk idle screen shows no personal data, cash or salary.
- Never use the word "phạt" (fine/penalty).
- All names, prices, times are sample data.
```

## 7. Việc tiếp theo

| Việc | Ai | Khi |
|---|---|---|
| Duyệt bảng màu và token (mục 2) | PO | Trước khi sinh màn Stitch |
| Nạp khối DESIGN.md vào Stitch, sinh màn theo [stitch-prompts-muc1.md](stitch-prompts-muc1.md) | AI (khi Stitch MCP chạy được) | T023 → T025 |
| Đưa token vào Figma (Variables) và dựng component | PO | D-024 |
| Đổi token sang `tailwind.config` của NativeWind | AI | Sprint 1 (EN-05) |
