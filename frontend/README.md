# Bloomie frontend

Một app Expo chạy web, Android và iOS (ADR-001). Gồm website cho khách, máy quầy, trang quản trị và app nhân viên. Đăng nhập, máy quầy, Nhân sự và Hàng hóa đã nối server (T035, T037, T041). Các màn khác còn dùng **dữ liệu giả**.

## Chạy

```powershell
npm install
npm run web
```

`npm run web` chạy không cần server, mọi thứ là dữ liệu giả. Tài khoản mẫu nằm trong `src/mocks/accounts.ts`, tải lại trang là phải đăng nhập lại.

`npm run web:api` gọi server thật ở địa chỉ trong `server.env`. Cách bật server: [deployment/README.md](../deployment/README.md#bấm-thử-app-với-server-thật).

Bản đóng gói không bao giờ dùng tài khoản giả: không đặt `EXPO_PUBLIC_API_URL` thì web gọi `/api` cùng địa chỉ với trang. Bản điện thoại bắt buộc phải đặt biến này.

| Lệnh | Việc |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu dữ liệu |
| `npm test` | Chạy kiểm tra tự động |
| `npm run build:web` | Đóng gói bản web |

Chạy và đóng gói web bằng các lệnh `npm run` ở trên, đừng gọi thẳng `npx expo`. Các lệnh này có `--stack-size=4000`: dựng một trang cần khoảng 1.000 KB ngăn xếp, mức mặc định của Node là 984 KB nên thỉnh thoảng báo lỗi "Stack overflow".

## Địa chỉ (D-089)

| Ai dùng | Địa chỉ |
|---|---|
| Khách mua hàng | `/`, `/new`, `/sale`, `/fashion/tops`, `/accessories/bags`, `/beauty/makeup`, `/products/ao-so-mi-linen`, `/cart`, `/checkout` |
| Máy ở quầy | `/pos` |
| Chủ, Quản lý | `/admin/login`, `/admin/dashboard`, `/admin/products` |

`npm run build:web` xuất HTML tĩnh. Trang có phần thay đổi trong địa chỉ (`[slug]`, `[section]`) phải khai báo `generateStaticParams`.

## Website cho khách

Xong lượt 1: S-01, S-02, S-10, S-11, S-20, S-21, S-22, S-23. Trang chưa làm hiện "Trang này chưa làm", danh sách ở `src/features/shop/pending.ts`. Quy tắc nằm trong `src/features/shop/rules.ts`, có kiểm tra tự động.

**Tất cả là dữ liệu giả**, kể cả khi chạy `npm run web:api`:

- 102 sản phẩm trong `src/mocks/shop.ts`. 43 món lấy từ Figma, 59 món tự đặt thêm và dùng lại hình đổi màu.
- Giỏ, đơn và tồn kho lưu trong trình duyệt của người xem. Muốn về ban đầu thì xóa dữ liệu trang trong trình duyệt.
- Mã giảm giá BLOOM50, FREESHIP. Phí giao Hà Nội 20.000đ, tỉnh khác 35.000đ, miễn phí từ 500.000đ (BR-45, số mẫu).
- Mã QR là hình mẫu, không quét được. Bấm **Tôi đã chuyển** là coi như cửa hàng đã nhận tiền.
- **Giả định:** mốc 500.000đ tính trên tiền hàng trước khi trừ mã. Mốc chiều cao, cân nặng để gợi ý size cũng là số giả định.

Khác Figma:

- Phường, xã là ô gõ chữ, vì chưa có danh sách phường xã để chọn.
- Ô tìm kiếm mới dẫn sang trang chờ, làm ở lượt 2 (S-03).
- Son chọn theo màu như Figma vẽ, còn BR-02 ghi mỹ phẩm không có màu. Chờ PO chọn.

Bản điện thoại không có website, mở app là vào phần nội bộ.

## Máy quầy W-02

Trong PowerShell, chạy `$env:EXPO_PUBLIC_DEMO_TERMINAL='1'; npm run web` để mô phỏng máy đã đăng ký. Mở `/pos`. Đặt lại bằng `Remove-Item Env:EXPO_PUBLIC_DEMO_TERMINAL` và chạy lại Expo. Cờ này chỉ có tác dụng với dữ liệu giả.

Với server thật: mở `/pos`, bấm **Đăng ký máy này**, Chủ hoặc Quản lý đăng nhập, chọn nơi và đặt tên máy. Xong thì tài khoản đó được đăng xuất và máy thành máy quầy. Chủ thu hồi máy thì lần nhập PIN kế tiếp máy trở về màn chưa đăng ký. Kho tổng không có nút Bán hàng (FR-SYS-16).

Đồng hồ dùng giờ máy, trạng thái mạng do trình duyệt báo. Giờ ca vẫn là dữ liệu giả trong `src/mocks/kiosk.ts`. Quản trị dùng W-00 và tự đăng xuất sau 2 phút không thao tác ở chế độ máy quầy. Bán hàng: chỉ nhập PIN 6 số, máy tự biết là ai (D-078), đúng mã thì báo màn W-10 chưa làm. Sai thì nhập lại, không khóa. Chấm công (W-03) và việc của ca (W-04) mới có hộp báo. Danh sách máy và nút thu hồi đã có giao diện ở W-98, chưa nối server (T036).

## Hàng hóa W-30, W-31, W-32

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng hàng giả trong `src/mocks/products.ts`, tải lại trang là về ban đầu. Quy tắc nằm trong `src/features/products/rules.ts`, có kiểm tra tự động. Server kiểm lại mọi thứ và app hiện đúng lý do khi bị từ chối. Hình trong bảng là hình minh họa theo tên nhóm, chưa có chỗ tải ảnh thật.

Khác Figma: % hoa hồng mẫu theo BR-11 (thời trang 2%, mỹ phẩm và phụ kiện 3%). Bấm vào một nhóm thì mở hộp sửa, nút Ẩn nhóm nằm trong hộp đó, vì Figma chưa có chỗ đổi hoa hồng (US-PRD-01 AC3).

## Cài đặt W-98, W-99

Chỉ Chủ mở được. Bốn tab: Cửa hàng và máy quầy, Vai trò, Ngày lễ, Đổi trả. Quy tắc nằm trong `src/features/settings/rules.ts`, có kiểm tra tự động. Mức ban đầu nằm trong `src/mocks/settings.ts`, tải lại trang là về ban đầu. Có API (T034, T036) thì viết bản gọi API theo kiểu `SettingsService` và đổi ở `src/features/settings/service.ts`. Các mức này chưa tác động tới màn khác, và thu hồi máy mới chỉ bỏ khỏi danh sách.

Khác Figma:

- W-99 vẽ bảng quyền có ô tích. PO bỏ bảng này (D-087), chỉ còn danh sách người và vai trò ở từng nơi (FR-SYS-07).
- Danh sách máy và địa chỉ theo nơi đang chọn ở góc trái. Chọn Tất cả nơi thì hiện đủ, nên cột Cửa hàng đổi tên thành Nơi đặt.
- Nút bút chì ở Ngày lễ mở hộp sửa, Figma mới vẽ hộp thêm. Ngày gõ bằng số, chưa có lịch để chọn.
- Khoảng số nhập được của từng ô và các mức 3, 7, 14, 30 ngày đổi trả là **giả định**.

## Nhân sự W-70

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng 23 người giả trong `src/mocks/staff.ts`. Quy tắc nằm trong `src/features/staff/rules.ts`, có kiểm tra tự động. Chủ thấy mọi người. Quản lý thấy người ở nơi mình, chỉ thêm và sửa Nhân viên (D-080).

Người mới nhận mã PIN và mật khẩu tạm, hiện một lần. Lần đầu đăng nhập phải tự đặt mật khẩu, tải lại trang giữa chừng thì đăng nhập lại bằng mật khẩu tạm.

Khác Figma:

- Thêm hộp hiện mã PIN và mật khẩu tạm sau khi lưu. Figma chưa vẽ hộp này.
- Hộp nghỉ việc bỏ câu “ca sắp tới bị gỡ” vì chưa có lịch ca. Làm T061 xong thì thêm lại.
- Ngày vào làm và ngày nghỉ gõ bằng số, giống Ngày lễ.
- Quản lý không thấy tab Chủ và nút Đặt lại mật khẩu (DOC-16 dòng 1).

## Thư mục

| Đường dẫn | Nội dung |
|---|---|
| `src/app` | Các địa chỉ trang: `(shop)` website khách, `(internal)/admin` quản trị, `(internal)/pos` máy quầy, `(internal)/app` app nhân viên |
| `src/features` | Phần xử lý riêng của từng nhóm màn |
| `src/components/ui` | Nút, ô nhập, icon, dòng báo lỗi dùng chung |
| `src/theme/tokens.json` | Bộ màu và bo góc đã chốt (D-060) |
| `src/mocks` | Dữ liệu giả, bỏ dần khi có API |

Trang quản trị chưa code hiện "Màn này chưa code" từ `src/app/(internal)/admin/(app)/[section].tsx`. Thêm file riêng cho mục nào thì file đó tự thay trang tạm.

## Lịch code màn hình

Ngày theo Excel kế hoạch, giữ nguyên theo D-064, trừ các thay đổi ở D-074. Mỗi ngày code giao diện trước bằng dữ liệu giả, API xong thì nối vào.

| Hạn | Màn | Task | Trạng thái |
|---|---|---|---|
| 24/12 | Khung app, W-00 đăng nhập đủ trạng thái, khung quản trị, W-01 tổng quan, trang không có quyền | T031, T035, T077 (phần giao diện) | Xong, sớm hơn lịch |
| 25/12 | Thành phần chung: bảng, popup, tab, ô chọn. Khung máy quầy, W-02 màn chờ | T031 | Đã có bản thử |
| 26/12 | W-99 vai trò và quyền (Chủ, Quản lý, Nhân viên). Nối API vào W-00 (giao diện đã theo email) | T033, T034, T035 | Xong W-00 và giao diện W-99, sớm hơn lịch |
| 27/12 | W-98 cài đặt (3 cửa hàng, kho tổng), W-70 nhân sự (chia theo chức vụ, D-079), W-32 nhóm hàng. Khung app nhân viên, M-01, M-60 | T036 → T039 | Xong W-70 cả API, giao diện W-32 và W-98, sớm hơn lịch |
| 28/12 | W-30 danh sách sản phẩm, W-31 tạo và sửa sản phẩm, lô và hạn dùng | T041 → T043 | Xong giao diện, sớm hơn lịch. Số lô và hạn dùng nhập khi nhận hàng (W-52) |
| 29/12 | W-50 nhà cung cấp, W-51 đơn đặt hàng, W-52 nhận hàng | T045, T100, T101 | |
| 30/12 | W-40 tồn kho, W-41 cảnh báo, W-60 khách hàng | T046 → T048 | |
| 31/12 | W-10 bán tại quầy: tìm, quét, giỏ, đơn chờ. **CP2: đo tốc độ** | T049, T050 | |
| 01/01 | W-10: người tư vấn, phím tắt, giảm giá | T051 → T053 | |
| 02/01 | W-10 thanh toán và in; W-11 mở ca, W-12 đóng ca, W-13 hóa đơn, W-14 ca thu ngân | T054, T055 | |
| 03/01 | W-01 nối số liệu thật. Đổi trả tại quầy. Tự kiểm tra bán hàng và kho | T077, T080, T058 | |
| 04/01 | W-71 ca mẫu, W-72 lịch tuần | T060, T061 | |
| 05/01 | M-10 lịch của tôi, M-11 đăng ký ca rảnh, M-70 thông báo | T062, T063 | |
| 06/01 | W-03 chấm công máy quầy | T064 | |
| 07/01 | M-12 lịch sử công, W-74 duyệt chỉnh công, M-40 duyệt nhanh | T065, T066 | |
| 08/01 | W-73 bảng công, W-80 giao việc, W-04 việc của ca, M-20 việc của tôi | T067 → T069 | |
| 09/01 | W-90 chính sách lương, W-91 tạm ứng, M-32 xin tạm ứng | T070, T071 | |
| 10/01 | Không có màn mới, làm phần tính lương | T072, T076 | |
| 11/01 | W-92 bảng lương, W-93 phản hồi, M-31 phiếu lương | T073 → T075 | |
| 12/01 | Sửa lỗi, đưa lên mạng. **Gate 2** | T092 | |
| Chưa có ngày | W-95, W-96, M-30, M-50 | T078 | |

### Website cho khách

Làm song song, xong trước 15/01 (D-074). Ngày dưới đây là **đề xuất**, đã ghi vào Excel (T103 → T108), chỉnh lại sau khi đo tốc độ ngày 31/12.

| Hạn đề xuất | Màn |
|---|---|
| 05/01 | S-01 → S-06: trang chủ, danh mục, tìm kiếm, thương hiệu, khuyến mãi. Xong giao diện S-01, S-02 |
| 06/01 | S-10 → S-12: trang sản phẩm, đánh giá. W-33 hàng trên website. Xong giao diện S-10, S-11 |
| 08/01 | S-20 → S-25: giỏ, đặt hàng, trả tiền, theo dõi đơn. W-20 đơn website, W-36 cài đặt. Xong giao diện S-20 → S-23 |
| 09/01 | S-30, S-31, S-33, S-34, S-37: tài khoản khách |
| 10/01 | S-35 đổi trả, S-36 đánh giá. W-22, W-23, W-34 |
| 11/01 | S-40 → S-49: dịch vụ, đặt lịch, trang thông tin. W-24, W-35 |
