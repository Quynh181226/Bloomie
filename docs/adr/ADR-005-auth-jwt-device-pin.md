# ADR-005 · Xác thực JWT, token máy quầy và PIN

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045 |
| Liên quan | D-044 (chấm công ở máy quầy đã đăng ký), DOC-16 Permission Matrix, NFR-07, NFR-08, FR-SYS-01 → FR-SYS-05, hình 48; chi tiết ở DOC-32 |

## Bối cảnh

Bloomie có ba kiểu danh tính:

1. **Người dùng** đăng nhập web quản trị hoặc app bằng SĐT / email + mật khẩu.
2. **Máy quầy** đã được Chủ đăng ký cho một chi nhánh (D-044). Chỉ máy này được chấm công và bán hàng.
3. **Người đứng ở quầy** nhập PIN trên máy quầy (chấm công, mở ca thu ngân, Quản lý duyệt giảm giá).

Nhiều service phải tự kiểm quyền mà không gọi identity-service mỗi request.

## Quyết định (đề xuất)

![Hình 48 — Xác thực](../06-architecture/images/fig-48-auth.svg)

1. identity-service phát **JWT ký bất đối xứng** (RS256 hoặc EdDSA); gateway và service kiểm bằng khóa công khai (JWKS).
2. **Người dùng:** access token 15 phút + refresh token (app 30 ngày, quản trị 8 giờ — NFR-07). Token chứa `sub`, `roles`, `branch_ids`. Khóa tài khoản / đổi vai trò → thu hồi refresh token.
3. **Máy quầy:** Chủ đăng ký máy ở W-98 → identity-service cấp **token thiết bị** dài hạn gắn `store_terminal`. Token thiết bị chỉ mở các API kiosk (chấm công, bán, ca thu ngân, việc của ca); không có quyền quản trị. Thu hồi máy → mọi phiên trên máy dừng.
4. **PIN:** gửi kèm token thiết bị → phiên quầy ngắn (thu ngân: tới khi đóng ca hoặc 15 phút không thao tác). PIN Quản lý để duyệt chỉ xác thực một lần, không mở phiên. PIN 6 số do máy cấp, không ai trùng ai, nên chỉ cần PIN là biết người nào; sai thì nhập lại, không khóa theo người (D-078, FR-SYS-05, FR-SYS-06). Để chống dò mã nếu lộ token thiết bị, server giới hạn tần suất gọi theo từng máy (NFR-07), người dùng bình thường không gặp.
5. Mật khẩu băm **Argon2id**. PIN lưu **HMAC-SHA256** với khóa bí mật để tra được người theo mã (D-078). Khóa ký, khóa HMAC, mật khẩu DB, khóa MinIO chỉ ở biến môi trường / secret store, không trong repo.
6. Gọi giữa service dùng **token dịch vụ** (client credentials do identity-service phát), không chuyển tiếp token người dùng khi chạy job (ví dụ tính lương).
7. Kiểm quyền hai tầng: gateway (token hợp lệ, đúng loại cho đường dẫn) và service (vai trò + `branch_id` của dữ liệu theo DOC-16).

## Chi tiết khi code (24/12/2026, T033, T034)

- **Vai trò trong token** ghi kèm nơi: `roles: {"MANAGER": ["<cửa hàng 1>"], "STAFF": ["<cửa hàng 2>"]}`. Hai danh sách rời `roles`, `branch_ids` không cho biết ai là Quản lý ở đâu.
- **Mã doanh nghiệp** `store_id` có trong token người dùng và phiên PIN, vì service khác không đọc được schema identity để biết người gọi thuộc doanh nghiệp nào. Token cũ chưa có mục này thì trả 401 để app tự đổi token mới.
- **Refresh token** dùng một lần rồi đổi mã mới, lưu bản băm ở bảng kỹ thuật `refresh_token`. Mã cũ xuất hiện lại thì cả phiên dừng. Thời hạn tính từ lúc đăng nhập.
- **Máy quầy:** Gateway đổi token thiết bị ở identity-service lấy token 60 giây, service phía sau chỉ kiểm chữ ký. Phiên PIN phải đi cùng đúng máy đã mở nó, nên thu hồi máy là dừng ngay. Phiên PIN chỉ có quyền Nhân viên tại nơi đặt máy và không vào được payroll-service.
- **Bảng quyền DOC-16** nằm trong `backend/common-security`, vì service khác không đọc được schema identity (ADR-004). Kiểm thử đối chiếu từng dòng với tài liệu. Bảng `role_permission` chưa dùng tới.
- **Mã duyệt của Quản lý** sống 2 phút, có `jti`. Service nhận mã phải ghi lại `jti` để chỉ dùng một lần (làm ở US-POS-02).
- **Token dịch vụ** (mục 6) chưa làm, thêm khi có lời gọi đầu tiên giữa hai service. Gateway đã chặn loại token này từ bên ngoài.

- **Ở máy người dùng (T035):** access token chỉ trong bộ nhớ. Refresh token trên web nằm trong `sessionStorage`: tải lại trang vẫn còn, đóng tab là hết, máy dùng chung không giữ phiên của ai. Trên điện thoại nằm trong Keychain hoặc Keystore. Token thiết bị nằm trong `localStorage` của máy quầy. Hai chỗ lưu trên web đều đọc được nếu trang bị chèn mã lạ (XSS), nên không nhúng script ngoài vào web quản trị.
- **Web khác địa chỉ với Gateway** thì khai ở `WEB_ORIGINS`. Để trống là không cho trang nào khác gọi vào.

- **Người mới và người vừa được đặt lại mật khẩu** nhận mật khẩu tạm, chỉ hiện một lần. Đăng nhập bằng mật khẩu tạm thì token không có vai trò nào, chỉ đổi được mật khẩu.

- **Khách mua trên website (T106)** không dùng JWT và không có mặt trong identity-service. Tài khoản nằm ở `web_account` của commerce, đăng nhập xong nhận một mã phiên ngẫu nhiên, gửi ở header `X-Customer-Token`. Server chỉ lưu bản băm ở bảng kỹ thuật `web_session`, nên mã khách không bao giờ mở được API nội bộ. Đăng ký và quên mật khẩu dùng mã 6 số qua email (D-072). Đặt mật khẩu mới thì mọi phiên cũ dừng.
- **Khách không đăng nhập** xem hoặc sửa đơn phải gửi kèm số điện thoại đặt hàng. Dò mật khẩu, mã email và mã đơn đều bị chặn theo số lần (`web_attempt`).

*Giả định, PO chỉnh được:* chỉ Chủ đặt lại mật khẩu cho người khác, Nhân viên quên thì tự lấy mã qua email (DOC-16 dòng 1); mật khẩu tạm không tự hết hạn; mỗi máy quầy nhập sai PIN 10 lần trong một phút thì chờ một phút; mỗi tài khoản nhận tối đa 5 mã email một giờ, mỗi mã đoán sai 5 lần là bỏ; Quản lý không cấp được PIN cho Quản lý khác và Chủ, vì PIN đó dùng để duyệt.

## Phương án đã cân nhắc

| Phương án | Vì sao không chọn |
|---|---|
| Session cookie phía server | App di động và nhiều service cần token tự kiểm |
| Keycloak / máy chủ OAuth2 riêng | Thêm một hệ thống phải vận hành; luồng PIN + máy quầy vẫn phải tự viết. Có thể thay sau vì client chỉ dùng chuẩn Bearer |
| JWT ký đối xứng (HS256) | Mọi service phải giữ khóa bí mật chung → lộ một chỗ là lộ tất cả |

## Hệ quả

- Tốt: service kiểm quyền độc lập; máy lạ không chấm công được (D-044).
- Trả giá: tự viết phần đăng ký máy và PIN; cần danh sách thu hồi refresh token / thiết bị.

## Kiểm chứng

- Gọi API chấm công từ trình duyệt không có token thiết bị → 401.
- Nhân viên dùng token người dùng gọi API lương của người khác → 403 (DOC-16).
- Sai PIN nhiều lần → báo sai, nhập lại được ngay; gọi dồn dập bằng script → 429.
