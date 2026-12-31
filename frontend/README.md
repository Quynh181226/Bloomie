# Bloomie frontend

Một app Expo chạy web, Android và iOS (ADR-001). Gồm website cho khách, máy quầy, trang quản trị và app nhân viên. Đăng nhập, máy quầy, Nhân sự, Hàng hóa, Kho, Mua hàng, Cài đặt, Ca làm, Giao việc và website (cả trang khách lẫn trang quản lý) đã nối server. Các màn khác còn dùng **dữ liệu giả**.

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
| Nhân viên | `/app/tasks` (trên điện thoại thì mở app là vào thẳng) |

`npm run build:web` xuất HTML tĩnh. Trang có phần thay đổi trong địa chỉ (`[slug]`, `[section]`) phải khai báo `generateStaticParams`.

## Website cho khách

Xong giao diện cả 32 màn, S-01 → S-49. Quy tắc nằm trong `src/features/shop`: `rules.ts`, `orders.ts`, `returns.ts`, `account.ts`, `search.ts`, `booking.ts`, có kiểm tra tự động. Số điện thoại, giờ mở cửa và địa chỉ cửa hàng nằm một chỗ ở `info.ts`.

Gọi server thật khi chạy `npm run web:api` hoặc đóng gói. Server tự tính giá, phí giao, mã giảm giá và tiền hoàn, web chỉ hiện. Giỏ hàng vẫn nằm trong trình duyệt của khách. [Cách đóng gói](../deployment/README.md#đóng-gói-website).

**Còn là mẫu, kể cả với server thật:** mã QR, số tài khoản, hotline, địa chỉ cửa hàng, bản đồ, phí giao. Ảnh hàng là hình vẽ cho tới khi có ảnh đăng ở W-33. Hóa đơn mua tại cửa hàng chưa hiện trong tài khoản, vì quầy chưa nối server.

Chạy `npm run web` thì dùng dữ liệu giả:

- 102 sản phẩm trong `src/mocks/shop.ts`. 43 món lấy từ Figma, 59 món tự đặt thêm và dùng lại hình đổi màu.
- Giỏ, đơn và tồn kho lưu trong trình duyệt của người xem. Muốn về ban đầu thì xóa dữ liệu trang trong trình duyệt.
- Mã giảm giá BLOOM50 (đơn từ 500.000đ), FREESHIP. Phí giao Hà Nội 20.000đ, tỉnh khác 35.000đ, miễn phí từ 500.000đ (BR-45, số mẫu).
- Mã QR là hình mẫu, không quét được. Bấm **Tôi đã chuyển** là coi như cửa hàng đã nhận tiền.
- 6 món có đánh giá, phần lớn bài tự đặt thêm cho đủ số trên Figma. Ảnh trong các bài mẫu là hình minh họa.
- Tài khoản khách mẫu: `mailan@example.com`, mật khẩu và mã xác nhận ở đầu `src/mocks/shop-accounts.ts`. Không có email nào được gửi đi. Mật khẩu khách tự đặt chỉ lưu trong trình duyệt, dạng đã băm.
- Ảnh khách gửi (đổi trả, đánh giá) được thu nhỏ rồi lưu trong trình duyệt, tối đa 3 ảnh mỗi lần.
- Đơn mẫu để xem các trạng thái mà cửa hàng phải bấm. Vào **Tra cứu đơn**, số điện thoại `0934 000 512`:

| Mã | Trạng thái |
|---|---|
| DO-0148 | Mới, hủy được |
| DO-0145 | Đang đóng gói, đã chuyển khoản, hủy được |
| DO-0146 | Đang giao, không hủy được |
| DO-0131 | Hoàn thành, còn hạn đổi trả. Trả váy thì hoàn 409.000đ như Figma |
| DO-0134 | Hoàn thành, 4 món, đã có 4 phiếu ở dưới |
| DO-0120 | Đã trả một phần, hết hạn đổi trả |
| DO-0147 | Hoàn hàng |
| HD-1102, HD-0987 | Hóa đơn mua tại cửa hàng, phải đăng nhập mới xem được |

- Phiếu đổi trả mẫu, xem ở **Tài khoản → Đổi trả**. Phiếu khách mới gửi đứng ở Chờ duyệt:

| Mã | Trạng thái |
|---|---|
| TH-0035 | Hoàn tất, đã nhận tiền |
| TH-0036 | Từ chối, có lý do |
| TH-0037 | Chờ bổ sung ảnh |
| TH-0038 | Đã duyệt, chờ khách mang hàng tới |
| DH-0020 | Đổi size, đã duyệt |

- Lịch hẹn lưu trong trình duyệt đã đặt. Có sẵn một lịch mẫu của `mailan@example.com` vào ngày mai và vài khung giờ đã khóa; Cửa hàng 1 kín cả thứ Bảy để xem cảnh báo hết chỗ.
- Tin nhắn gửi ở trang Cửa hàng và liên hệ không tới ai (với server thật thì vào hộp thư cửa hàng). Bản đồ là hình minh họa, địa chỉ và số điện thoại là số mẫu.
- `/closed` (web tạm nghỉ) và `/offline` (chưa tải được trang) là hai trang có sẵn để máy chủ web dùng. Chủ tạm đóng website ở W-36.
- Tiền hoàn tính theo BR-37. Chín ví dụ R-01 → R-09 của [quy định đổi trả](../docs/03-analysis/returns-and-refunds.md) là kiểm tra tự động trong `tests/returns.test.ts`.
- **Giả định:** khách có 7 ngày từ lúc được duyệt để mang hàng tới. Danh sách ngân hàng chỉ có tên mẫu.
- **Giả định:** tài khoản thấy mọi đơn và hóa đơn có cùng số điện thoại. Với server thật thì khác: chỉ thấy đơn đặt lúc đã đăng nhập, hoặc đơn đã tra đúng mã và số điện thoại, vì số khách tự gõ chưa được xác thực.
- **Giả định:** mốc 500.000đ tính trên tiền hàng trước khi trừ mã. Mốc chiều cao, cân nặng để gợi ý size cũng là số giả định.
- **Giả định khi đặt lịch:** mỗi giờ đón mấy khách là tùy cửa hàng và lúc đó có mấy người (PO), chung cho cả hai dịch vụ. Quản lý đặt số khách từng giờ ở W-24, chưa đặt thì là 1. Đặt được trong 6 ngày kể cả hôm nay, đặt xong là xác nhận ngay. Đổi hoặc hủy trên web được tới trước giờ hẹn 2 tiếng, sau đó phải gọi. Khách không đăng nhập vẫn đặt được, muốn đổi hoặc hủy thì gọi.
- **Giả định:** Figma chỉ có câu trả lời cho 3 câu hỏi thường gặp. Bốn câu còn lại (hạn mỹ phẩm, chọn size, đổi địa chỉ, giao trong ngày) viết theo quy tắc đang có, chờ PO đọc lại.

Khác Figma:

- Bảng size có đủ XS → XL vì hàng đang bán có các size đó, Figma chỉ vẽ một phần.
- Giờ kín ghi "đã hết chỗ", Figma ghi "đã có người đặt", vì một giờ có thể đón nhiều khách.
- Hộp Đổi giờ hẹn Figma chưa vẽ. Đổi giờ thì giữ nguyên cửa hàng.
- Địa chỉ Cửa hàng 2 và 3 trên website theo Figma S-47 (số 25, số 8), màn Cài đặt quản trị đang ghi số khác (số 34, số 56). Đều là địa chỉ mẫu.
- Phường, xã là ô gõ chữ, vì chưa có danh sách phường xã để chọn.
- Trang khuyến mãi ghi "một mã giảm tiền và một mã freeship" theo BR-46. Figma còn ghi "mỗi đơn dùng một mã".
- Điểm giày cao gót là 4,6, vì 9 đánh giá không ra được 4,5 như hình.
- Đơn chờ chuyển khoản có nhãn riêng và nút sang trang trả tiền, Figma chưa vẽ.
- Hoàn tiền ghi "Chuyển khoản vào tài khoản ngân hàng của bạn". Figma ghi "Về tài khoản bạn đã chuyển", không đúng với đơn trả tiền khi nhận hàng.
- Đổi món có thêm mục Chọn món khác, Figma chỉ vẽ đổi size. Mỗi phiếu một lý do, theo SM-13.
- Đăng ký phải nhập mã gửi qua email (US-WEB-05), Figma chưa vẽ bước này.
- Son chọn theo màu như Figma vẽ, còn BR-02 ghi mỹ phẩm không có màu. Chờ PO chọn.

Bản điện thoại không có website, mở app là vào phần nội bộ.

## Quản lý website W-20, W-22 → W-24, W-33 → W-36

Màn ở `src/features/web-admin`, quy tắc trong `rules.ts`, có kiểm tra tự động. `npm run web` dùng dữ liệu giả trong `src/mocks/web-admin.ts`.

| Màn | Địa chỉ | Làm gì |
|---|---|---|
| W-20 Đơn website | `/admin/orders` | Nhận tiền, đóng gói, giao, hoàn thành, nhập hàng hoàn, hủy |
| W-22 Đổi trả | `/admin/sales` | Hỏi thêm, duyệt, nhận hàng, kiểm hàng, ghi đã chuyển tiền |
| W-23 Đánh giá | `/admin/website/reviews` | Trả lời, ẩn kèm lý do |
| W-24 Lịch hẹn | `/admin/website/bookings` | Chọn người đón, khóa giờ, đặt số khách mỗi giờ |
| W-33 Hàng trên website | `/admin/website` | Ảnh, mô tả, bật tắt bán |
| W-34 Mã giảm giá | `/admin/website/promos` | Thêm, sửa, dừng mã |
| W-35 Trang chủ | `/admin/website/home` | Thứ tự khối, banner |
| W-36 Cài đặt | `/admin/website/settings` | Phí giao, cách trả tiền, tạm đóng |

Đơn và phiếu đổi trả là việc của Kho tổng (D-066). Quản lý, Nhân viên chỉ thấy khi được gán vai trò ở Kho tổng.

Khác Figma:

- W-35 đổi thứ tự bằng nút lên, xuống thay cho kéo thả.
- W-33 có thêm "Nhóm trên website" và "Giá trước khi giảm".
- W-24 có thêm "Số khách mỗi giờ" (PO: tùy cửa hàng và lúc đó có mấy người).
- Báo có hàng lại gửi qua email, vì Bloomie không dùng SMS (D-072).

**Giả định:** khách gửi hàng trả qua vận chuyển quá 14 ngày chưa tới thì phiếu tự đóng.

## Máy quầy W-02

Trong PowerShell, chạy `$env:EXPO_PUBLIC_DEMO_TERMINAL='1'; npm run web` để mô phỏng máy đã đăng ký. Mở `/pos`. Đặt lại bằng `Remove-Item Env:EXPO_PUBLIC_DEMO_TERMINAL` và chạy lại Expo. Cờ này chỉ có tác dụng với dữ liệu giả.

Với server thật: mở `/pos`, bấm **Đăng ký máy này**, Chủ hoặc Quản lý đăng nhập, chọn nơi và đặt tên máy. Xong thì tài khoản đó được đăng xuất và máy thành máy quầy. Chủ thu hồi máy thì lần nhập PIN kế tiếp máy trở về màn chưa đăng ký. Kho tổng không có nút Bán hàng (FR-SYS-16).

Đồng hồ dùng giờ máy, trạng thái mạng do trình duyệt báo. Dòng dưới cùng lấy ca trong lịch đã công bố và tên người đang trong ca, hỏi lại mỗi phút. Quản trị dùng W-00 và tự đăng xuất sau 2 phút không thao tác ở chế độ máy quầy. Bán hàng: chỉ nhập PIN 6 số, máy tự biết là ai (D-078), đúng mã thì vào W-10. Sai thì nhập lại, không khóa. Danh sách máy và nút thu hồi nằm ở W-98.

## Bán tại quầy W-10

Địa chỉ `/pos/sell`, chỉ vào được bằng nút Bán hàng ở màn chờ. Màn ở `src/features/pos`, quy tắc trong `rules.ts`, có kiểm tra tự động. Tồn, giá, lô, ngưỡng giảm và người duyệt do server kiểm lại.

Dữ liệu giả có sẵn ca thu ngân của Phạm Thảo Vy (PIN 246813). Quản lý duyệt giảm giá bằng PIN 112358. Tải lại trang là về ban đầu.

- Ô tìm luôn nhận chữ để quét liên tiếp. Phím tắt: F3 tìm, F4 đơn chờ, F6 giảm giá đơn, F8 người tư vấn, F9 thanh toán, F10 lưu đơn chờ.
- Mỗi máy giữ tối đa 5 đơn chờ. Hàng trong đơn chờ được giữ, bỏ món ra là bán được ngay cho khách khác.
- Đổi giỏ sau khi Quản lý duyệt thì phải duyệt lại.
- Hết phiên PIN thì nhập lại mã, giỏ vẫn còn.

Khác Figma:

- Chân bảng đơn chờ ghi hàng được giữ cho khách. Figma ghi "chưa trừ tồn kho", dễ hiểu là chưa giữ (D-069).
- Thêm dòng "Giảm giá đơn" trong giỏ, vì Figma vẽ hộp giảm giá nhưng chưa có chỗ mở.
- Menu ở tên người bán có thêm bảng Phím tắt.
- Chưa có ô Khách hàng (T048), màn thu tiền và in hóa đơn (T054), nút Mở ca (T055).

**Giả định:** các phím tắt trên; "Hay bán" là 12 hàng bán nhiều nhất trong 30 ngày ở cửa hàng đó; trả thẻ hoặc ví phải ghi mã giao dịch; số hóa đơn chạy liên tục, không về 0001 mỗi ngày.

## Chấm công ở máy quầy W-03

Địa chỉ `/pos/attendance`, mở bằng nút Chấm công ở màn chờ. Chữ và trạng thái trên thẻ nằm trong `src/features/attendance/rules.ts`, có kiểm tra tự động. Giờ muộn, về sớm, giờ công do server tính. Chạy `npm run web` thì chấm trên lịch giả, tải lại trang là về ban đầu.

Nhập PIN, xem thẻ của mình, bấm Vào ca hoặc Ra ca. Webcam chạy ngầm từ lúc mở màn và chụp lúc bấm. Webcam lỗi thì giờ vẫn được ghi, Quản lý nhận thông báo. Mất mạng lúc bấm thì có nút Thử lại, gửi lại không bị ghi hai lần. Ghi xong 5 giây thì về màn chờ. Ca đã chấm thì Quản lý không sửa được ở W-72.

Khác Figma:

- Thêm câu cho người nhập mã khi ca đã hết giờ mà chưa chấm vào: "Ca này đã hết giờ. Bạn liên hệ Quản lý nhé."
- Mất mạng ngay lúc tải thẻ thì khung báo ghi "Chưa xem được ca" thay cho "Chưa ghi được".
- Cài đặt tắt chụp ảnh thì không có dòng "Máy chụp ảnh khi bạn bấm…".

Chưa có: xem lại ảnh (làm cùng W-74), chặn Ra ca khi còn ca thu ngân đang mở (làm cùng T054).

## Hàng hóa W-30, W-31, W-32

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng hàng giả trong `src/mocks/products.ts`, tải lại trang là về ban đầu. Quy tắc nằm trong `src/features/products/rules.ts`, có kiểm tra tự động. Server kiểm lại mọi thứ và app hiện đúng lý do khi bị từ chối. Hình trong bảng là hình minh họa theo tên nhóm, chưa có chỗ tải ảnh thật.

Khác Figma: % hoa hồng mẫu theo BR-11 (thời trang 2%, mỹ phẩm và phụ kiện 3%). Bấm vào một nhóm thì mở hộp sửa, nút Ẩn nhóm nằm trong hộp đó, vì Figma chưa có chỗ đổi hoa hồng (US-PRD-01 AC3).

## Mua hàng W-50, W-51, W-52

Ba tab: Đơn đặt hàng, Phiếu nhận hàng, Nhà cung cấp. Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng dữ liệu giả trong `src/mocks/purchasing.ts`. Quy tắc nằm trong `src/features/purchasing/rules.ts`, có kiểm tra tự động.

**Nhận hàng:** gõ mã đơn hoặc 3 số cuối, chỉ một đơn khớp thì Enter là mở. Máy điền sẵn số đặt, người nhận sửa theo số hàng thật, mỹ phẩm ghi lô và hạn dùng. Thừa, ngoài đơn hoặc hạn dùng dưới 60 ngày (**giả định**, chưa lấy từ Cài đặt) thì máy hỏi nhận hay từ chối. Đếm dở thì lưu nháp, mở lại đếm tiếp.

| | Chủ | Quản lý | Nhân viên |
|---|---|---|---|
| Đơn đặt | Xem | Lập, gửi, hủy, đặt lại phần thiếu | Xem đơn đã gửi, không thấy giá |
| Nhận hàng | Xem | Nhận, sửa giá nhập sau | Nhận, không thấy giá (D-091) |
| Nhà cung cấp | Xem | Thêm, sửa, ngừng dùng | Xem |

Khác Figma:

- Cột Giá nhập chỉ có với Quản lý và Chủ (D-091). Quản lý sửa giá bằng nút "Sửa giá nhập" trên phiếu.
- Chọn đơn bằng ô tìm thay cho ô chọn (D-090).
- Mỗi dòng chỉ hỏi nhận hay từ chối một lần, kể cả khi vừa thừa vừa sắp hết hạn.
- Chưa có nút In phiếu và dòng "Đợt cũ bán trước".

`src/app/(internal)/admin/(app)/[section].tsx` là trang chờ cho mục chưa làm. Làm xong mục nào thì bỏ tên mục đó khỏi `WAITING`, không thì bản web xuất ra thiếu trang con của mục đó.

## Kho W-40, W-41

Ba tab: Tồn kho, Sắp hết, Cận hạn. Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng tồn giả trong `src/mocks/stock.ts`. Quy tắc nằm trong `src/features/stock/rules.ts`, có kiểm tra tự động. Khả dụng = tồn thực − giữ đơn − tester, lô hết hạn không tính.

**Nhập tồn đầu kỳ** cho Chủ và Quản lý: tìm hoặc quét món, điền số đang có và giá vốn, mỹ phẩm thêm lô và hạn dùng. Dành cho hàng có sẵn trên kệ khi shop bắt đầu dùng Bloomie, mỗi món một lần ở mỗi nơi (**giả định**). Hàng mua thêm sau này có số tồn qua nhận hàng theo đơn (D-090), xem phần Mua hàng.

Mức cận hạn lấy từ Cài đặt. Nhân viên không đọc được Cài đặt nên dùng 60 ngày (**giả định**).

Khác Figma:

- Nút "Đặt hàng" và "Tạo đơn đặt từ danh sách" chỉ hiện với Quản lý, vì chỉ Quản lý lập được đơn.
- Câu cảnh báo đổi thành "Mỗi món chỉ nhập một lần ở mỗi nơi", vì server chặn theo từng món.
- Chủ xem Tất cả nơi thì bảng có thêm cột Nơi và màn nhập có thêm ô Nơi có hàng. Ở điện thoại, tên nơi nằm dưới tên món.
- Cột SKU ghi cả tên món. Ô tìm nhận cả số lô.
- Ngày bắt đầu gõ bằng số. Mỗi dòng nhập có nút xóa, ở điện thoại mỗi dòng là một thẻ.

## Cài đặt W-98, W-99

Chỉ Chủ mở được. Bốn tab: Cửa hàng và máy quầy, Vai trò, Ngày lễ, Đổi trả. Quy tắc nằm trong `src/features/settings/rules.ts`, có kiểm tra tự động. Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng mức giả trong `src/mocks/settings.ts`. Mỗi mức dùng chung cho cả Bloomie (**giả định**). Các mức này chưa tác động tới màn khác, vì bán hàng và chấm công chưa code.

Khác Figma:

- W-99 vẽ bảng quyền có ô tích. PO bỏ bảng này (D-087), chỉ còn danh sách người và vai trò ở từng nơi (FR-SYS-07).
- Danh sách máy và địa chỉ theo nơi đang chọn ở góc trái. Chọn Tất cả nơi thì hiện đủ, nên cột Cửa hàng đổi tên thành Nơi đặt.
- Nút bút chì ở Ngày lễ mở hộp sửa, Figma mới vẽ hộp thêm. Ngày gõ bằng số, chưa có lịch để chọn.
- Khoảng số nhập được của từng ô và các mức 3, 7, 14, 30 ngày đổi trả là **giả định**.

## Giao việc W-80, W-04, M-20

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng việc giả trong `src/mocks/tasks.ts`. Quy tắc nằm trong `src/features/tasks/rules.ts`, có kiểm tra tự động. Quản lý giao, sửa, trả lại, bỏ việc. Chủ chỉ xem. Nhân viên tích ở máy quầy bằng PIN của mình, hoặc trên app.

Muốn giao việc thì phải có lịch tuần đã công bố. Lịch lấy từ màn Ca làm bên dưới. Đổi giờ hoặc bỏ ca thì việc nằm ngoài giờ mới tự thành chưa có người làm.

**Giả định:** hạn chót nằm trong giờ ca của người làm; giao lặp lại chỉ trong tuần đã công bố; tab Tất cả việc hiện 60 ngày gần nhất.

Khác Figma:

- App nhân viên mới có tab Lịch và Việc, ba tab khác mờ đi. Nút đăng xuất tạm đặt ở góc trên, chờ M-60.
- Máy quầy có hàng tab chọn ca khi một ngày có nhiều ca.
- Ngày đã qua trong lưới tuần chỉ hiện tên ca, không ghi "chưa giao".

Chưa thử chụp ảnh bằng camera thật, mới thử bằng camera giả trên trình duyệt.

## Ca làm W-71, W-72

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng lịch giả trong `src/mocks/shifts.ts`. Quy tắc nằm trong `src/features/shifts/rules.ts`, có kiểm tra tự động. Quản lý xếp cho nơi mình, Chủ chỉ xem. Lưới tuần dùng chung với Giao việc (`src/features/tasks/week-grid.tsx`).

Quản lý bấm vào ô để xếp ca, chép tuần trước, rồi công bố. Còn thiếu người thì phải ghi lý do. Lịch đã công bố vẫn sửa được, trừ ca đã có người chấm công. Cho một người nghỉ việc ở Nhân sự thì các ca sau ngày nghỉ bị gỡ.

Khác Figma:

- Sửa ca đã công bố thì hộp có câu nhắc hỏi người đó trước (D-092).
- Chưa kéo thả. Bấm vào ô, và có thêm phần chọn nhiều ngày để xếp cùng một giờ.
- Hộp sửa ca và hộp ca mẫu có thêm nút Bỏ ca, Bỏ ca mẫu, hỏi lại trước khi bỏ. Đổi ca bằng nút chọn thay cho ô xổ xuống.
- Công bố được cả khi còn người chưa gửi giờ rảnh.
- Ca mẫu chưa có màu như bảng ô nhập của W-71 (FR-SHF-01), vì Figma và cơ sở dữ liệu đều chưa có.

Chưa thử trên điện thoại thật, mới thử khổ 390 trên trình duyệt.

## Lịch của tôi M-10, Đăng ký ca rảnh M-11

Nằm ở tab Lịch của app nhân viên, địa chỉ `/app/schedule`. Màn ở `src/features/shifts/mine.tsx`, quy tắc chung với Ca làm. Chạy `npm run web:api` thì gọi server thật.

Nhân viên và Quản lý xem ca của mình trong lịch đã công bố, gửi giờ rảnh cho tuần sau, sửa hoặc rút được tới hết thứ Bảy. Mỗi ngày một khung giờ từ 4 tiếng. Giờ đã gửi hiện thành ô viền đứt ở W-72. Chủ không có ca nên không đăng ký (D-081).

Khác Figma:

- Ngày bị đổi thành nghỉ thì không có nút "Mình không đổi được", Figma có vẽ (D-092). Báo rồi thì dòng đó hiện "Đã báo bận".
- Nhãn "Vừa đổi" nền trắng có viền, Figma tô nền.
- Câu tổng số giờ trong tuần hiện cho mọi người, Figma chỉ vẽ ở người bán thời gian.
- Gửi rồi thì bấm thẳng vào ngày để sửa. Nút Cập nhật đăng ký chỉ sáng khi có thay đổi. Bỏ hết các ngày thì nút thành Rút đăng ký.

Chưa thử trên điện thoại thật, nhất là lúc bàn phím hiện lên che ô nhập giờ.

## Chấm công M-12, W-73, W-74, M-40

Màn ở `src/features/timesheet`, quy tắc trong `rules.ts`, có kiểm tra tự động. Chạy `npm run web:api` thì gọi server thật, chạy `npm run web` thì dùng dữ liệu giả trong `src/mocks/timesheet.ts`. Lượt chấm ở máy quầy giả không chảy sang đây, server thật thì có.

| Màn | Địa chỉ | Ai dùng |
|---|---|---|
| M-12 công của tôi | `/app/schedule/attendance` | Người có ca: xem công, xin chỉnh, xác nhận công tháng |
| W-73 bảng công | `/admin/attendance` | Quản lý gửi, chốt; mở lại thì cả Quản lý và Chủ (D-095) |
| W-74 yêu cầu, làm thêm | `/admin/attendance/requests`, `/admin/attendance/overtime` | Quản lý duyệt cho nhân viên, Chủ duyệt cho Quản lý (D-070) |
| M-40 duyệt nhanh | `/app/approvals` | Như trên, mới có phần chỉnh công |

Khác Figma:

- W-73 thêm nút Gửi cho nhân viên và các cột Xác nhận, Giờ làm thêm, Không chấm (D-076).
- M-12 thêm tổng công của tháng và khung Xác nhận công.
- Dòng đang chọn ở W-74 có mũi tên, Figma tô nền.
- Chưa có nút Sang bảng lương, chờ W-92.
- M-40 của Quản lý thay tab Việc như Figma vẽ.

Chưa thử trên điện thoại thật.

## Thông báo M-70

Chuông ở góc trên app nhân viên mở `/app/notifications`. Chuông ở trang quản trị mở hộp danh sách. Màn ở `src/features/notifications`. Chạy `npm run web:api` thì gọi server thật, chạy `npm run web` thì dùng dữ liệu giả trong `src/mocks/notifications.ts`.

Có thông báo khi: công bố lịch, sửa ca đã công bố, có người báo không làm được ca, giao việc, đổi hạn, đổi người, bỏ việc, trả lại việc, xin chỉnh công, duyệt hoặc từ chối chỉnh công và làm thêm, có bảng công chờ xác nhận. Bấm vào thì mở đúng màn và tính là đã đọc. App hỏi server lúc mở và mỗi 60 giây.

Khác Figma:

- Mỗi việc một dòng, ví dụ "Việc mới: Bày kệ khăn mới về, hạn 17:00 T7 26/12". Figma gộp "Bạn có 2 việc mới".
- Trang quản trị có hộp danh sách thông báo, Figma chưa vẽ.
- Chuông ẩn ở chính màn M-70.
- Chưa làm hai khung "Thông báo đã cũ" và "Đăng nhập lại".

Chưa có thông báo đẩy ra màn hình khóa, cần tài khoản Expo và bản cài trên điện thoại. Thông báo phiếu lương chờ màn đó. Chưa báo khi mở đăng ký ca rảnh mỗi thứ Hai (UC-17 bước 2).

## Nhân sự W-70

Gọi server thật khi chạy `npm run web:api`, chạy `npm run web` thì dùng 23 người giả trong `src/mocks/staff.ts`. Quy tắc nằm trong `src/features/staff/rules.ts`, có kiểm tra tự động. Chủ thấy mọi người. Quản lý thấy người ở nơi mình, chỉ thêm và sửa Nhân viên (D-080).

Người mới nhận mã PIN và mật khẩu tạm, hiện một lần. Lần đầu đăng nhập phải tự đặt mật khẩu, tải lại trang giữa chừng thì đăng nhập lại bằng mật khẩu tạm.

Khác Figma:

- Thêm hộp hiện mã PIN và mật khẩu tạm sau khi lưu. Figma chưa vẽ hộp này.
- Ngày vào làm và ngày nghỉ gõ bằng số, giống Ngày lễ.
- Quản lý không thấy tab Chủ và nút Đặt lại mật khẩu (DOC-16 dòng 1).

## Thư mục

| Đường dẫn | Nội dung |
|---|---|
| `src/app` | Các địa chỉ trang: `(shop)` website khách, `(internal)/admin` quản trị, `(internal)/pos` máy quầy, `(internal)/app` app nhân viên |
| `src/features` | Phần xử lý riêng của từng nhóm màn |
| `src/components/ui` | Nút, ô nhập, icon, dòng báo lỗi dùng chung |
| `src/theme/tokens.json` | Bộ màu và bo góc đã chốt (D-060) |
| `src/mocks` | Dữ liệu giả cho `npm run web` |

Trang quản trị chưa code hiện "Màn này chưa code" từ `src/app/(internal)/admin/(app)/[section].tsx`. Thêm file riêng cho mục nào thì file đó tự thay trang tạm.

## Lịch code màn hình

Ngày theo Excel kế hoạch, giữ nguyên theo D-064, trừ các thay đổi ở D-074. Mỗi ngày code giao diện trước bằng dữ liệu giả, API xong thì nối vào.

| Hạn | Màn | Task | Trạng thái |
|---|---|---|---|
| 24/12 | Khung app, W-00 đăng nhập đủ trạng thái, khung quản trị, W-01 tổng quan, trang không có quyền | T031, T035, T077 (phần giao diện) | Xong, sớm hơn lịch |
| 25/12 | Thành phần chung: bảng, popup, tab, ô chọn. Khung máy quầy, W-02 màn chờ | T031 | Đã có bản thử |
| 26/12 | W-99 vai trò và quyền (Chủ, Quản lý, Nhân viên). Nối API vào W-00 (giao diện đã theo email) | T033, T034, T035 | Xong W-00 và W-99, sớm hơn lịch |
| 27/12 | W-98 cài đặt (3 cửa hàng, kho tổng), W-70 nhân sự (chia theo chức vụ, D-079), W-32 nhóm hàng. Khung app nhân viên, M-01, M-60 | T036 → T039 | Xong W-70, W-32, W-98, sớm hơn lịch. Còn M-01, M-60 |
| 28/12 | W-30 danh sách sản phẩm, W-31 tạo và sửa sản phẩm, lô và hạn dùng | T041 → T043 | Xong giao diện, sớm hơn lịch. Số lô và hạn dùng nhập ở Kho, sau này cả khi nhận hàng (W-52) |
| 29/12 | W-50 nhà cung cấp, W-51 đơn đặt hàng, W-52 nhận hàng | T045, T100, T101 | Xong, sớm hơn lịch |
| 30/12 | W-40 tồn kho, W-41 cảnh báo, W-60 khách hàng | T046 → T048 | Xong W-40, W-41, sớm hơn lịch. Còn W-60 |
| 31/12 | W-10 bán tại quầy: tìm, quét, giỏ, đơn chờ. **CP2: đo tốc độ** | T049, T050 | Sẵn sàng bấm thử, sớm hơn lịch. Chưa đo tốc độ |
| 01/01 | W-10: người tư vấn, phím tắt, giảm giá | T051 → T053 | Sẵn sàng bấm thử, sớm hơn lịch |
| 02/01 | W-10 thanh toán và in; W-11 mở ca, W-12 đóng ca, W-13 hóa đơn, W-14 ca thu ngân | T054, T055 | |
| 03/01 | W-01 nối số liệu thật. Đổi trả tại quầy. Tự kiểm tra bán hàng và kho | T077, T080, T058 | |
| 04/01 | W-71 ca mẫu, W-72 lịch tuần | T060, T061 | Xong, sớm hơn lịch |
| 05/01 | M-10 lịch của tôi, M-11 đăng ký ca rảnh, M-70 thông báo | T062, T063 | Xong, sớm hơn lịch. Còn thông báo đẩy ra điện thoại |
| 06/01 | W-03 chấm công máy quầy | T064 | Xong, sớm hơn lịch |
| 07/01 | M-12 lịch sử công, W-74 duyệt chỉnh công, M-40 duyệt nhanh | T065, T066 | Xong, sớm hơn lịch. M-40 mới có phần chỉnh công |
| 08/01 | W-73 bảng công, W-80 giao việc, W-04 việc của ca, M-20 việc của tôi | T067 → T069 | Xong, sớm hơn lịch |
| 09/01 | W-90 chính sách lương, W-91 tạm ứng, M-32 xin tạm ứng | T070, T071 | |
| 10/01 | Không có màn mới, làm phần tính lương | T072, T076 | |
| 11/01 | W-92 bảng lương, W-93 phản hồi, M-31 phiếu lương | T073 → T075 | |
| 12/01 | Sửa lỗi, đưa lên mạng. **Gate 2** | T092 | |
| Chưa có ngày | W-95, W-96, M-30, M-50 | T078 | |

### Website cho khách

Làm song song, xong trước 15/01 (D-074). Ngày dưới đây là **đề xuất**, đã ghi vào Excel (T103 → T108), chỉnh lại sau khi đo tốc độ ngày 31/12.

| Hạn đề xuất | Màn |
|---|---|
| 05/01 | S-01 → S-06: trang chủ, danh mục, tìm kiếm, thương hiệu, khuyến mãi. Xong, đã nối server |
| 06/01 | S-10 → S-12: trang sản phẩm, đánh giá. W-33 hàng trên website. Xong, đã nối server |
| 08/01 | S-20 → S-25: giỏ, đặt hàng, trả tiền, theo dõi đơn. W-20 đơn website, W-36 cài đặt. Xong, đã nối server |
| 09/01 | S-30, S-31, S-33, S-34, S-37: tài khoản khách. Xong, đã nối server |
| 10/01 | S-35 đổi trả, S-36 đánh giá. W-22, W-23, W-34. Xong, đã nối server |
| 11/01 | S-40 → S-49: dịch vụ, đặt lịch, trang thông tin. W-24, W-35. Xong, đã nối server |
