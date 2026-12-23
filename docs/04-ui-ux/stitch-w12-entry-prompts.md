# Bloomie · Prompt Stitch: 5 lối vào màn đóng ca W-12

| Mục | Nội dung |
|---|---|
| Phiên bản | v0.1 · 22/12/2026 |
| Trạng thái | Bản lịch sử. PO đã chọn V1 (D-054). Màu trong prompt đã cũ, bản đang dùng ở [design-system.md](design-system.md) |
| Bối cảnh | D-049 đã bỏ nút "Đóng ca thu ngân" trên W-10; đặc tả chưa ghi lối vào W-12 |

![Hình 59 — Năm lối vào W-12](images/fig-59-w12-entry-options.svg)

| Bản | Lối vào | Điểm mạnh | Điểm yếu |
|---|---|---|---|
| V1 | Màn chờ → Bán hàng → PIN → chọn "Tiếp tục bán" hoặc "Đóng ca" | Chỉ người có PIN thấy; khó bấm nhầm | Mỗi lần vào bán lại thêm một lần chạm |
| V2 | Màn chờ có ô "Đóng ca thu ngân" → PIN | Dễ thấy, ít bước nhất | Màn chờ thêm một ô; ai ở quầy cũng thấy |
| V3 | Màn bán → chạm tên thu ngân ở thanh trên → menu | Không rời màn bán; màn vẫn gọn | Lối vào bị ẩn, người mới khó tìm |
| V4 | Màn bán → "Về máy quầy" → hộp hỏi "Tạm rời" hoặc "Đóng ca" | Hỏi đúng lúc thu ngân rời quầy | Mỗi lần tạm rời thêm một lần chạm |
| V5 | Chấm ra ca làm → máy nhắc còn ca thu ngân đang mở | Tránh quên đóng ca | Chỉ là lời nhắc, cần kèm một lối vào chính |

Lối vào từ Checklist cuối ca không đưa vào so sánh vì W-04 thuộc Mức 2.

## Cách dùng

1. Mở project Stitch đã nạp khối DESIGN.md ([design-system.md](design-system.md) mục 6), chọn khổ Desktop.
2. Mỗi lần sinh một màn: dán **phần chung**, rồi dán một prompt V1 → V5 ngay bên dưới.

## Phần chung

```text
Thiết kế một màn desktop 1440 × 900 cho Bloomie, phần mềm nội bộ của cửa hàng thời trang và mỹ phẩm Bloomie, chạy web toàn màn hình trên máy cảm ứng ở quầy. Tiếng Việt, font Be Vietnam Pro.
Màu: nền #FCFAFA, thẻ trắng #FFFFFF, chữ #19243B, chữ phụ #5E6684, viền #7C899E, nút chính #5E6684 chữ trắng, mục đang chọn #B9DBF4. Riêng nút "Đóng ca thu ngân" dùng #19243B chữ trắng. Bo góc 12 px, viền 1 px, không đổ bóng, không gradient.
Nút cao ít nhất 48 px, chữ ít nhất 16 px. Trạng thái luôn có icon và chữ. Không có sidebar.
Chỉ vẽ đúng những gì được mô tả, không tự thêm tính năng hay số liệu. Không hiện tiền trong két hoặc doanh số. Không dùng chữ "phạt". Mọi dữ liệu là giả lập.
```

## V1 · Chọn việc sau khi nhập PIN

```text
Tên màn: "W-02 V1 · Chọn việc sau PIN".
Thu ngân vừa bấm "Bán hàng" ở màn chờ và nhập đúng PIN. Quầy đang có ca thu ngân mở.
Thanh trên: nút "Về máy quầy" bên trái, "Bloomie · Máy quầy 01" và "14:38" bên phải.
Giữa màn: "Chào Phạm Thảo Vy" cỡ lớn, dòng phụ "Ca thu ngân Quầy 01 mở từ 06:50".
Bên dưới là hai thẻ lớn cạnh nhau, chạm được cả thẻ:
1. "Tiếp tục bán", icon giỏ hàng, dòng phụ "Về màn bán tại quầy". Thẻ này nổi bật nhất.
2. "Đóng ca thu ngân", icon két tiền, dòng phụ "Đếm tiền và in biên bản". Thẻ nền trắng, viền và icon màu #19243B.
```

## V2 · Ô đóng ca trên màn chờ

```text
Tên màn: "W-02 V2 · Màn chờ có ô Đóng ca".
Đây là màn chờ của máy quầy, chưa có ai đăng nhập nên không hiện tên nhân viên.
Thanh trên: chữ "Bloomie" bên trái, "Bloomie · Máy quầy 01" và "14:38" bên phải.
Hàng trên có hai ô lớn: "Chấm công" (nền #5E6684 chữ trắng, dòng phụ "Vào ca hoặc ra ca bằng mã PIN") và "Bán hàng" (dòng phụ "Nhập PIN thu ngân để bắt đầu").
Hàng dưới có ba ô nhỏ hơn: "Đóng ca thu ngân" (icon két tiền màu #19243B, dòng phụ "Cần PIN thu ngân"), "Checklist ca", "Quản trị" (dòng phụ "Đăng nhập bằng mật khẩu").
Chân màn: huy hiệu "Đang có mạng".
```

## V3 · Menu ở tên thu ngân trên màn bán

```text
Tên màn: "W-10 V3 · Menu ca thu ngân".
Màn bán tại quầy. Thanh trên: nút "Về máy quầy", tiêu đề "Bán tại quầy", bên phải là nút "Phạm Thảo Vy · Ca đang mở" có mũi tên xuống, rồi "14:38".
Cột trái 60%: ô "Quét mã vạch hoặc gõ tên, SKU", nút "Đơn chờ (1/5)", chip Tất cả, Thời trang, Mỹ phẩm, lưới 6 thẻ hàng có hình, tên, giá, tồn.
Cột phải 40%: "Giỏ hàng" đang trống, nút "Lưu đơn chờ" và "Thanh toán" ở đáy đều mờ.
Vẽ trạng thái đã chạm vào tên thu ngân: một menu rộng 320 px mở ngay dưới nút đó. Đầu menu ghi "Ca thu ngân Quầy 01 · mở từ 06:50". Bên dưới có hai mục cao 56 px: "Khóa màn hình bán" (icon ổ khóa) và "Đóng ca thu ngân" (icon két tiền, chữ #19243B). Phần còn lại của màn vẫn nhìn rõ.
```

## V4 · Hỏi khi rời màn bán

```text
Tên màn: "W-10 V4 · Hỏi khi rời quầy".
Nền là màn bán tại quầy với lưới hàng bên trái, giỏ hàng trống bên phải, phủ lớp tối mờ.
Thu ngân vừa bấm "Về máy quầy". Giữa màn là hộp thoại rộng 560 px:
Tiêu đề "Bạn muốn rời quầy thế nào?".
Hai lựa chọn dạng hàng lớn, xếp dọc, chạm được cả hàng:
1. "Tạm rời", icon ổ khóa, dòng phụ "Ca thu ngân vẫn mở. Quay lại bằng PIN.". Đây là lựa chọn nổi bật nhất.
2. "Đóng ca thu ngân", icon két tiền màu #19243B, dòng phụ "Đếm tiền và in biên bản.".
Dưới cùng có nút chữ "Ở lại màn bán".
```

## V5 · Nhắc khi chấm ra ca làm

```text
Tên màn: "W-03 V5 · Nhắc còn ca thu ngân".
Màn kết quả sau khi Phạm Thảo Vy chấm ra ca làm bằng PIN. Thanh trên: "Chấm công" bên trái, "Bloomie · Máy quầy 01" và "14:47" bên phải.
Giữa màn là một thẻ rộng 640 px:
Phần trên: icon dấu tích xanh, "Ra ca 14:47" cỡ rất lớn, dòng phụ "Phạm Thảo Vy · Ca sáng 06:45 – 14:45".
Phần dưới là khối nhắc nền #FBF8E7, icon đồng hồ và chữ #8A4B08: "Ca thu ngân Quầy 01 của bạn vẫn đang mở".
Cuối thẻ có hai nút: nút phụ "Để sau" và nút "Đóng ca thu ngân" màu #19243B chữ trắng.
Giọng nhắc nhẹ nhàng, không dùng màu đỏ.
```

## Khi so các bản

1. Thu ngân mới có tìm ra chỗ đóng ca trong 5 giây không?
2. Quay lại bán sau khi tạm rời mất mấy lần chạm?
3. Có dễ bấm nhầm lúc đông khách không?
4. Người không phải thu ngân có thấy hoặc bấm được không?

**PO chốt 22/12/2026 (D-054):** lối vào chính từ màn chờ (Bán hàng, nhập PIN) cộng lời nhắc khi chấm ra. Ca thu ngân còn mở thì chưa chấm ra được, trừ khi Quản lý nhận bàn giao.
