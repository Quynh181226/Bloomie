# Bloomie · Prompt bố cục khác nhau cho 3 màn thử

| Mục | Nội dung |
|---|---|
| Phiên bản | v0.1 · 18/12/2026 |
| Trạng thái | Nháp chờ PO duyệt |
| Dùng cùng | [stitch-pilot-prompts.md](stitch-pilot-prompts.md) (prompt gốc W-02, W-03, W-10) · [stitch-pilot-variants.md](stitch-pilot-variants.md) (3 phương án màu A, B, C) |

[stitch-pilot-variants.md](stitch-pilot-variants.md) cho 3 phương án chủ yếu **khác màu**; bố cục gần giống nhau. File này thêm trục còn lại: **cùng màn, cùng chức năng, khác cách bố trí**. Ba màn W-02 → W-03 → W-10 là một luồng liền nhau ở máy quầy: màn chờ → chấm công → bán hàng.

![Hình 53 — Wireframe máy quầy, bố cục V1 hiện tại](images/fig-53-wire-kiosk.svg)

## Cách làm trong Stitch

1. Sinh màn gốc bằng prompt trong [stitch-pilot-prompts.md](stitch-pilot-prompts.md). Đó là bố cục **V1**.
2. Mở màn gốc, dán từng prompt **V2**, **V3** dưới đây để sinh bản mới. Giữ màu phương án A để chỉ so bố cục.
3. Chọn bố cục trước. Sau đó mới áp màu A / B / C cho bố cục đã chọn.

Nghiệp vụ không đổi giữa các bản: dữ liệu giả lập, tiếng Việt, 1440 × 900, vùng chạm ≥ 48 px, chữ ≥ 16 px. Màn chờ không hiện tên người dùng trước, tiền két, doanh số hay lương (D-044). Không có chấm công trên điện thoại, không có chữ "phạt".

## W-02 · Màn chờ máy quầy

| Bản | Ý tưởng | Hợp khi |
|---|---|---|
| V1 | Lưới 2 × 2 bốn ô bằng nhau (prompt gốc) | Bốn việc dùng gần như ngang nhau |
| V2 | Chấm công là khối rất lớn bên trái; ba việc còn lại xếp dọc bên phải | Đầu ca nhiều người chấm công liên tục |
| V3 | Đồng hồ lớn ở giữa; bốn việc thành thanh nút dưới đáy | Máy đặt xa, nhìn giờ từ xa là chính |

```text
V2 — Dựa trên màn "W-02 · Máy quầy" vừa tạo, giữ nguyên nội dung và màu, đổi bố cục: chia màn hai cột 60/40. Cột trái là một khối "Chấm công" rất lớn, cao gần hết màn, chữ "Chấm công" cỡ lớn, dòng phụ "Vào ca hoặc ra ca", icon đồng hồ. Cột phải xếp dọc ba nút ngang cao 120 px: "Bán hàng" (PIN thu ngân), "Checklist ca", "Quản trị" (đăng nhập mật khẩu). Thanh trên giữ wordmark Bloomie, "LAM Boutique · Máy quầy 01" và giờ "08:27". Không thêm thông tin cá nhân.
```

```text
V3 — Dựa trên màn "W-02 · Máy quầy" vừa tạo, giữ nội dung và màu, đổi bố cục: giữa màn là đồng hồ số rất lớn "08:27" và ngày "Thứ Sáu, 18/12/2026", dưới là dòng nhỏ "LAM Boutique · Máy quầy 01". Bốn việc chuyển thành một thanh nút cố định ở đáy màn, cao 140 px, chia 4 ô bằng nhau, mỗi ô có icon và nhãn: Chấm công (nổi bật màu chính), Bán hàng, Checklist ca, Quản trị. Bỏ thanh trên. Không thêm thông tin cá nhân.
```

## W-03 · Chấm công

| Bản | Ý tưởng | Hợp khi |
|---|---|---|
| V1 | Danh sách tên bên trái, bàn phím PIN bên phải (prompt gốc) | Nhiều nhân viên, cần tìm tên |
| V2 | Lưới ảnh đại diện người có ca hôm nay; chạm ảnh mở hộp PIN | Ít nhân viên, nhận mặt nhanh hơn đọc tên |
| V3 | Từng bước toàn màn: chọn tên → nhập PIN → kết quả | Muốn mỗi màn chỉ một việc, ít bấm nhầm |

```text
V2 — Dựa trên màn "W-03 · Chấm công" vừa tạo, giữ nội dung và màu, đổi bố cục: toàn màn là lưới 4 cột thẻ người có ca hôm nay, mỗi thẻ có ảnh đại diện tròn lớn, tên, giờ ca (ví dụ "Phạm Thảo Vy · 08:30 – 15:00"). Trên lưới có ô tìm tên. Vẽ trạng thái đã chạm thẻ Phạm Thảo Vy: một hộp nổi giữa màn, nền phía sau mờ, trong hộp có tên, 6 chấm PIN, bàn phím số 3 cột, nút "Xác nhận chấm công" và dòng "Máy tự chụp ảnh khi chấm công". Không hiện camera.
```

```text
V3 — Dựa trên màn "W-03 · Chấm công" vừa tạo, giữ nội dung và màu, đổi thành dạng từng bước. Đầu màn có thanh tiến trình 3 bước: "1 Chọn tên · 2 Nhập PIN · 3 Xong", đang ở bước 2. Giữa màn chỉ có một cột rộng 560 px: tên "Phạm Thảo Vy" và giờ ca ở trên, 6 chấm PIN, bàn phím số rất lớn, nút "Xác nhận chấm công" và nút phụ "← Chọn lại tên". Dòng nhỏ dưới cùng: "Máy tự chụp ảnh khi chấm công". Không hiện camera.
```

## W-10 · Bán tại quầy

| Bản | Ý tưởng | Hợp khi |
|---|---|---|
| V1 | Lưới thẻ hàng có ảnh bên trái, giỏ bên phải (prompt gốc) | Hay chọn hàng bằng mắt (thời trang) |
| V2 | Quét trước: ô quét to trên cùng, giỏ chiếm phần lớn màn | Hầu hết hàng có mã vạch, thu ngân quét liên tục |
| V3 | Ba cột: nhóm hàng · danh sách hàng dạng dòng · giỏ | Nhiều SKU, cần lọc nhanh theo nhóm |

```text
V2 — Dựa trên màn "W-10 · Bán tại quầy" vừa tạo, giữ nội dung, dữ liệu và màu, đổi bố cục theo kiểu quét mã trước: trên cùng là ô "Quét mã vạch hoặc gõ tên / SKU" rộng toàn màn, cao 72 px, icon máy quét. Dưới là giỏ hàng chiếm 65% bên trái dạng bảng lớn: tên + biến thể, số lượng với nút − và +, đơn giá, thành tiền, nút xóa; hai dòng giả lập Áo sơ mi Linen · Trắng / M 349.000 ₫ và Kem chống nắng · 50 ml 289.000 ₫. Cột phải 35%: khách hàng (SĐT), người tư vấn, Tạm tính 638.000 ₫, Giảm giá 0 ₫, Cần thanh toán 638.000 ₫ cỡ lớn, nút "Lưu đơn chờ" và nút chính "Thanh toán 638.000 ₫". Gợi ý hàng chỉ là một dải nhỏ "Hay bán" dưới ô quét.
```

```text
V3 — Dựa trên màn "W-10 · Bán tại quầy" vừa tạo, giữ nội dung, dữ liệu và màu, đổi thành ba cột. Cột 1 hẹp (200 px): danh sách nhóm hàng dạng nút dọc — Tất cả, Áo, Váy, Quần, Son, Chăm sóc da, Chống nắng. Cột 2: ô tìm ở trên, danh sách hàng dạng dòng (ảnh nhỏ 48 px, tên, biến thể, giá, tồn khả dụng, nút "+" lớn bên phải). Cột 3 (420 px): giỏ hàng như bản gốc với người tư vấn, hai dòng hàng, tổng tiền và nút "Thanh toán 638.000 ₫" ghim dưới. Thanh trên giữ "Ca thu ngân đang mở · Vy" và "Đơn chờ (1/5)".
```

## Chọn bản thế nào

Khi so 3 bản của mỗi màn, PO nên hỏi:

1. Thu ngân mới làm có biết bấm đâu đầu tiên trong 3 giây không?
2. Bán một đơn 3 món, tiền mặt, mất bao nhiêu lần chạm (mục tiêu ≤ 60 giây — NFR-02)?
3. Đứng cách màn 1 m có đọc được số tiền và kết quả chấm công không?
4. Ba màn W-02 → W-03 → W-10 có giống một bộ (cùng vị trí nút về, cùng kiểu thẻ) không?

Chọn xong bố cục, áp màu A / B / C, rồi cập nhật [design-system.md](design-system.md) nếu màu khác phương án A.
