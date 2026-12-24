# Bloomie · Design system (bản đầu)

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-21 (phần Markdown; phần Figma do PO làm theo D-024) |
| Phiên bản | v0.5 · 23/12/2026 · D-060 bảng màu và chi tiết giao diện PO chốt |
| Trạng thái | **PO đã chốt** bảng màu, thanh tab, nút, menu và màn đăng nhập (D-060). Cỡ chữ và khoảng cách giữ như bản Figma đã duyệt |
| Nguồn | [File Figma](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/) page 1 → 8, PO duyệt 23/12/2026; `Bloomie-ban-chot.html` ở thư mục gốc; NFR-10 → NFR-12 trong [SRS](../03-analysis/SRS.md); [state-machines.md](../05-system/state-machines.md) |
| Dùng cho | Prompt Stitch (T023 → T025), Figma (D-024), code Expo (ADR-001: NativeWind + component trong repo) |

Hình 51, 52 và 58 là bản lịch sử, màu trong đó đã cũ. Khi dựng giao diện chỉ dùng hình 69 và các bảng dưới đây.

![Hình 69 — Màu và chi tiết đã chốt](images/fig-69-final-ui.svg)

*Hình 69 — Bản PO chốt ngày 23/12/2026.*

## 1. Nguyên tắc

1. **Nhanh ở quầy trước, đẹp sau.** Màn máy quầy dùng chữ lớn, nút lớn, ít lựa chọn trên một màn (NFR-02, NFR-10).
2. **Một hành động chính mỗi màn.** Chỉ một nút màu `primary` nổi bật; hành động rủi ro (đóng ca, hủy) cũng dùng màu này nhưng luôn qua bước xác nhận.
3. **Trạng thái nói bằng chữ.** Màu chỉ hỗ trợ; luôn có chữ và icon (người mù màu đỏ – lục vẫn đọc được).
4. **Tiền dễ đọc.** Số tiền canh phải, chữ số đều (`tabular-nums`), dạng `1.250.000đ` (NFR-12).
5. **Không lộ dữ liệu ở màn chung.** Màn chờ máy quầy không hiện tên người dùng trước, tiền két, lương (D-044).

## 2. Token

Bản token đầu tiên còn lưu ở [hình 51](images/fig-51-design-tokens.svg).

### 2.1 Màu

| Token | Giá trị | Dùng cho | Tương phản |
|---|---|---|---|
| `bg` | #F3F3F5 | Nền trang | — |
| `surface` | #FFFFFF | Thẻ, bảng, ô nhập, huy hiệu | — |
| `surface-alt` | #F9F9FA | Nền phụ | — |
| `ink` | #373F44 | Chữ chính | 10.7:1 trên trắng, 9.7:1 trên `bg` |
| `ink-muted` | #5B6370 | Chữ phụ, nhãn | 6.1:1 trên trắng, 5.5:1 trên `bg` |
| `border` | #DCDFE5 | Viền thẻ (trang trí) | Không dùng làm viền ô nhập |
| `line` / `ridge` | #D0D4DE / #C2C7D3 | Đường kẻ, mép | — |
| `border-strong` | #9AA2B1 | Viền ô nhập, nút phụ | 2.6:1 trên trắng, xem ghi chú |
| `head` | #8B93AF | Dải đầu bảng | — |
| `primary` / `on-primary` | #5E6684 / #FFFFFF | Nút chính, gồm cả nút đóng ca, khóa lương | 5.7:1 |
| `primary-soft` | #E4E6EE | Dòng, ô đang chọn; nền nút Thêm | chữ `ink` 8.6:1 |
| `link` / `accent` / `focus` | #454C66 | Liên kết, tab đang mở, vòng focus | 8.5:1 trên trắng |
| `highlight` | #F9DEDE | Hồng trang trí, không mang trạng thái | chữ `ink` 8.4:1 |
| `success` / `success-soft` | #1F6B47 / #EAF1ED | Đạt, đã xong | 6.5:1 trên trắng |
| `danger` / `danger-soft` | #8C1C2E / #F6EAEC | Lỗi, thiếu tiền, từ chối | 9.0:1 trên trắng |
| `warning` / `warning-soft` | #7A5200 / #F5F0E6 | Chờ xử lý | 6.9:1 trên trắng |
| `info` / `info-soft` | #5E6684 / #ECEEF3 | Thông tin, đã khóa | 4.9:1 trên nền |
| `overlay` | #262B3D, 55% | Che nền sau hộp thoại | — |

Màu không dùng nữa: tím `#723DA1`, xanh đêm `#19243B`, các tông xanh da trời và xanh biển (D-058, D-060).

**Ghi chú viền ô nhập.** #9AA2B1 chưa tới mức 3:1 mà WCAG khuyên cho viền ô nhập. PO chọn tông này, nên mỗi ô nhập phải có nhãn chữ và ô biểu tượng đậm (#5E6684) để vẫn nhận ra ô.

**Phối màu cá nhân (D-047).** Người dùng đổi được ở Cài đặt → Giao diện → Màu sắc. Mặc định là bảng trên. Chín mã chỉ đổi nút chính và nền phụ, không đổi bố cục hay màu trạng thái.

| Mã | primary | on-primary | surface-alt | Tương phản chữ nút |
|---|---|---|---|---|
| B2 | #5E6684 | #FFFFFF | #FAFCFB | 5.7:1 |
| B4 | #5E6684 | #FFFFFF | #F4E4EB | 5.7:1 |
| B3 | #5E6684 | #FFFFFF | #F5DCE0 | 5.7:1 |
| A4 | #E4A0B7 | #101525 | #F4E4EB | 8.7:1 |
| A1 | #E4A0B7 | #101525 | #E9EAEC | 8.7:1 |
| B1 | #5E6684 | #FFFFFF | #E9EAEC | 5.7:1 |
| A2 | #E4A0B7 | #101525 | #FAFCFB | 8.7:1 |
| C1 | #8C97A8 | #101525 | #E9EAEC | 6.2:1 |
| D1 | #7C899E | #101525 | #E9EAEC | 5.1:1 |

**Chế độ tối** cần chọn lại màu, vì các giá trị cũ dựa trên `#19243B` đã bỏ. Bản đầu chỉ làm chế độ sáng.

Tương phản tính theo công thức WCAG 2.x; mức đạt: chữ thường ≥ 4.5:1, thành phần giao diện ≥ 3:1.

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
| Máy quầy `/pos` | 1440 × 900, giữ thao tác chính trong 1280 × 800; tối thiểu 1366 × 768 | Không sidebar; thanh trên 80 px có "Về máy quầy" | Thoáng, `body-kiosk` |
| Quản trị `/admin` | ≥ 1280 rộng | Menu trái 220 px theo vai trò, nội dung 12 cột | Vừa, bảng 48 px / dòng |
| App nhân viên | 390 × 844 | 4 tab dưới: Hôm nay, Lịch, Thu nhập, Tôi (Quản lý: thêm Duyệt) | Gọn, một cột |

## 3. Thành phần

### 3.1 Chi tiết PO đã chọn (D-060)

| Phần | Cách làm |
|---|---|
| Khung trang quản trị | Menu và thanh trên nền #F9F9FA, nội dung nền #EAEAEC, góc trên trái bo 32. Thanh trên có nút ba gạch, chuông và tên người dùng |
| Menu quản trị | Nối liền nội dung: mục đang mở cùng nền #EAEAEC, bo góc trái, hai góc lượn ở mép phải |
| Nút trên trang | Nổi, trơn, có gờ đáy 5 px, bo 16, cao 48. Gờ: #454C66 (chính), #C5CAD7 (trắng), đỏ (từ chối) |
| Nút Thanh toán (W-10) | Cao 80 px, hai dòng: chữ ở trên, số tiền ở dưới |
| Nút trong bảng | Cao 34, bo 11, gờ 3 px. Sửa và Xóa là nút biểu tượng 48 × 36 |
| Hộp thoại | Bo 16, nút phẳng bo 16. Nút Hủy nền #EFF2F5, viền #DCE1E7 |
| Bảng | Đầu bảng #8B93AF chữ trắng, có kẻ cột, dòng xen kẽ nền trắng và #F9F9FA |
| Thanh tab | Chữ gạch chân, không viền. Tab đang mở: chữ #454C66 đậm, gạch #5E6684 dày 3 px |
| Đơn chờ (W-10) | Dòng chữ "(2) đơn chờ ▾" ở đầu giỏ. Bấm thì thả danh sách |
| Nút Thêm | Dấu cộng trong vòng tròn mờ (#E4E6EE) |
| Thùng rác | Nền trắng, viền và hình màu `danger` |
| Logo menu | Mở rộng: logo đầy đủ, tên chi nhánh ở bên phải, dưới logo. Thu gọn: một cánh hoa trần, dưới có "CN 1" |
| Thông báo, huy hiệu | Nền trắng, viền và chữ theo màu trạng thái. Không tô nền màu |
| Màn đăng nhập | Mái hiên thẳng, mép vỏ sò, sọc xanh xám và trắng. Biển Bloomie treo dây. Chữ Bloomie chìm ở chân. Cánh hoa lớn tràn mép trái, cánh hoa rơi bên phải, bấm thì đổi bên |
| Nút trên màn đăng nhập | Vân chéo ở bên phải. Rê chuột thì vân lướt qua một lượt |
| Ô nhập trên màn đăng nhập | Ô biểu tượng nền đậm ở đầu ô |
| Logo | `assets/bloomie-logo.svg`, `assets/bloomie-mark.svg` (D-059). Không vẽ lại, không đổi màu |

### 3.2 Thành phần chung

Bản vẽ đầu tiên còn lưu ở [hình 52](images/fig-52-components.svg).

| Thành phần | Biến thể | Trạng thái bắt buộc | Ghi chú |
|---|---|---|---|
| Nút | primary, secondary, ghost | mặc định, nhấn, focus, vô hiệu, đang xử lý (spinner + giữ chữ) | Nút thanh toán ghi luôn số tiền, hai dòng: "Thanh toán", "638.000đ" |
| Ô nhập | chữ, số tiền, tìm kiếm, chọn | mặc định, focus, lỗi (viền + chữ lỗi dưới ô), vô hiệu | Ô tiền tự thêm dấu chấm; bàn phím số trên cảm ứng |
| Bàn phím PIN | 3 × 4 | nhấn, đang kiểm tra, mã sai | Chấm che PIN, không hiện số (FR-SYS-05, FR-SYS-06) |
| Thẻ hàng | thời trang, mỹ phẩm (có HSD) | hết hàng (mờ + chữ "Hết hàng") | Hiện tồn khả dụng, không hiện tồn thực |
| Dòng giỏ hàng | — | vượt tồn (viền `danger` + "còn N") | Nút −, +, xóa ≥ 44 px |
| Huy hiệu trạng thái | theo mục 4 | — | Nền trắng, viền và chữ theo màu trạng thái, có icon |
| Bảng | thường, có chọn dòng | rỗng (gợi ý việc cần làm), đang tải, lỗi | Số canh phải |
| Lưới lịch tuần | ca đã xếp, ca rảnh, ô thiếu người | kéo thả (web), chỉ đọc (app) | W-72, M-10 |
| Thông báo | toast (3 s), banner (giữ đến khi xử lý) | thành công, lỗi, cảnh báo, thông tin | Lỗi nói lý do + việc cần làm (NFR-10) |
| Hộp thoại xác nhận | thường, nguy hiểm | — | Dùng cho đóng ca, khóa bảng lương, công bố lịch |

## 4. Màu cho trạng thái nghiệp vụ

Khớp các state machine trong DOC-26. Một trạng thái luôn dùng cùng màu ở mọi màn. Màu nằm ở chữ và viền, nền để trắng.

| Nhóm màu | Trạng thái |
|---|---|
| `success` (thành công / đang hoạt động) | Ca thu ngân OPEN, đơn PAID / COMPLETED, đã vào ca, yêu cầu APPROVED, lịch đã công bố |
| `warning` (chờ người xử lý) | PENDING, thiếu ảnh chấm công, thiếu người, đơn chờ (HELD), chênh lệch nhỏ |
| `danger` (sai / bị từ chối) | Thiếu tiền, REJECTED, CANCELLED, mã PIN sai, vượt tồn |
| `info` (đã khóa / chỉ đọc) | Kỳ công CLOSED, bảng lương LOCKED, PAID (lương) |
| `ink-muted` (chưa bắt đầu) | DRAFT, nháp |

## 5. Nội dung chữ (microcopy)

- Xưng hô trung tính, câu ngắn: "Đã vào ca lúc 06:42", không "Bạn đã chấm công thành công!".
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
- bg #F3F3F5 · surface #FFFFFF · surface-alt #F9F9FA
- ink #373F44 · ink-muted #5B6370 · border #DCDFE5 · border-strong #9AA2B1 (inputs)
- primary #5E6684 with WHITE text #FFFFFF, for every main button. Selected rows #E4E6EE.
- link, active tab and focus ring #454C66 · table header band #8B93AF
- highlight #F9DEDE (decorative only) · success #1F6B47 · danger #8C1C2E · warning #7A5200 · info #5E6684
- Status badges and messages: white background, coloured border and text. No tinted boxes.
- No purple, no navy #19243B, no sky or sea blue, no neon, no gradients on working screens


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
| Chọn màu chế độ tối, nếu cần | PO | Khi có nhu cầu |
| Đổi token sang `tailwind.config` của NativeWind | AI | Sprint 1 (EN-05) |

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v0.4 | 23/12/2026 | D-047 9 phối màu cá nhân; D-058 bỏ màu tím |
| v0.5 | 23/12/2026 | D-060: thay bảng màu, thêm mục 3.1, khối DESIGN.md theo bản chốt, hình 69 |
| v0.6 | 23/12/2026 | Bổ sung vào mục 3.1 và hình 69 các lựa chọn lần 1, lần 2 bị thiếu: khung trang, menu nối liền, nút có gờ, bảng, hộp thoại |
