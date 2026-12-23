# ADR-005 · Xác thực JWT, token máy quầy và PIN

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045 |
| Liên quan | D-044 (chấm công ở máy quầy đã đăng ký), DOC-16 Permission Matrix, NFR-07, NFR-08, FR-SYS-01 → FR-SYS-05, hình 48; chi tiết ở DOC-32 |

## Bối cảnh

Bloomie có ba kiểu danh tính:

1. **Người dùng** đăng nhập web quản trị hoặc app bằng SĐT / email + mật khẩu.
2. **Máy quầy** đã được Chủ đăng ký cho một chi nhánh (D-044). Chỉ máy này được chấm công và bán hàng.
3. **Người đứng ở quầy** chọn tên và nhập PIN trên máy quầy (chấm công, mở ca thu ngân, Quản lý duyệt giảm giá).

Nhiều service phải tự kiểm quyền mà không gọi identity-service mỗi request.

## Quyết định (đề xuất)

![Hình 48 — Xác thực](../06-architecture/images/fig-48-auth.svg)

1. identity-service phát **JWT ký bất đối xứng** (RS256 hoặc EdDSA); gateway và service kiểm bằng khóa công khai (JWKS).
2. **Người dùng:** access token 15 phút + refresh token (app 30 ngày, quản trị 8 giờ — NFR-07). Token chứa `sub`, `roles`, `branch_ids`. Khóa tài khoản / đổi vai trò → thu hồi refresh token.
3. **Máy quầy:** Chủ đăng ký máy ở W-98 → identity-service cấp **token thiết bị** dài hạn gắn `store_terminal`. Token thiết bị chỉ mở các API kiosk (chấm công, bán, ca thu ngân, việc của ca); không có quyền quản trị. Thu hồi máy → mọi phiên trên máy dừng.
4. **PIN:** gửi kèm token thiết bị → phiên quầy ngắn (thu ngân: tới khi đóng ca hoặc 15 phút không thao tác). PIN Quản lý để duyệt chỉ xác thực một lần, không mở phiên. Sai PIN 5 lần liên tiếp → khóa 15 phút (FR-SYS-06). PIN 6 số (*đề xuất*, FR-SYS-05).
5. Mật khẩu và PIN băm **Argon2id**. Khóa ký, mật khẩu DB, khóa MinIO chỉ ở biến môi trường / secret store, không trong repo.
6. Gọi giữa service dùng **token dịch vụ** (client credentials do identity-service phát), không chuyển tiếp token người dùng khi chạy job (ví dụ tính lương).
7. Kiểm quyền hai tầng: gateway (token hợp lệ, đúng loại cho đường dẫn) và service (vai trò + `branch_id` của dữ liệu theo DOC-16).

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
- Sai PIN 5 lần → khóa, ghi nhật ký.
