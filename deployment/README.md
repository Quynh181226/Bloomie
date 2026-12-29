# Chạy Bloomie trên máy phát triển

Dùng JDK 21 (JAVA_HOME), Maven 3.9, Node 24 và Docker Compose v2 trở lên. Chạy từ thư mục gốc dự án.

## Kiểm tra nhanh T031 và T032

```powershell
mvn -B -ntp -f backend/pom.xml verify
node testing/smoke.mjs
```

Chờ Maven thành công trước khi chạy lệnh thứ hai. Không đóng gói lại khi đang chạy JAR. Script dùng project Docker ngẫu nhiên, cổng trống và mật khẩu tạm trong bộ nhớ. Nó khởi động PostgreSQL 16, RabbitMQ, 5 service và Gateway, gọi 5 đường dẫn health qua Gateway, đối chiếu ERD, lịch sử Flyway, số cột, khóa ngoại và quyền schema. Sau đó thử đăng nhập từng vai trò, phân quyền, đăng ký và thu hồi máy quầy, PIN, quên mật khẩu qua hộp thư giả, thử thông báo khi RabbitMQ tắt rồi bật lại, cuối cùng soát log không lộ mật khẩu hay token. `mvn verify` cũng cần Docker, vì kiểm thử của identity chạy trên PostgreSQL thật. Khi kết thúc, script dừng các tiến trình đã mở và xóa volume thử nghiệm riêng. Cơ sở dữ liệu phát triển được giữ độc lập.

## Giữ dữ liệu qua nhiều phiên

1. Cấp `POSTGRES_PASSWORD`, `RABBITMQ_PASSWORD` và 5 mật khẩu [theo schema](../database/README.md) qua biến môi trường từ kho bí mật cục bộ. Lần đầu dùng volume mới, Compose tự chạy bootstrap. Nếu cổng 5432 bận, đặt `DB_PORT` cho Compose và các service cùng một giá trị. Cổng 5672 của RabbitMQ bận thì làm tương tự với `RABBITMQ_PORT`.
2. Chạy `docker compose -f deployment/compose.yaml up -d --wait`.
3. Sau khi build, mở từng service trong IDE hoặc chạy từng JAR trong terminal riêng theo bảng dưới. Mỗi service chỉ cần mật khẩu của chính nó, riêng identity cần thêm hai khóa ở mục dưới, workforce và notification cần thêm `RABBITMQ_PASSWORD`. Nếu identity không ở cổng 8081, đặt `IDENTITY_URL` cho cả 4 service còn lại. Gateway không cần mật khẩu DB. Chỉ chạy trên máy phát triển, đặt `SERVER_ADDRESS=127.0.0.1` cho từng tiến trình. Nếu đổi cổng bằng `SERVER_PORT`, cập nhật URL tương ứng trên Gateway.
4. Kiểm tra bằng `curl.exe http://127.0.0.1:8080/api/identity/health`. Thay identity bằng tên từng service để kiểm tra các tuyến khác.
5. Khi kết thúc, dừng Java bằng Ctrl+C và chạy `docker compose -f deployment/compose.yaml stop`.

| Chạy bằng java -jar | Cổng | Biến URL trên Gateway |
|---|---:|---|
| backend/gateway/target/gateway.jar | 8080 | — |
| backend/identity-service/target/identity-service.jar | 8081 | IDENTITY_URL |
| backend/commerce-service/target/commerce-service.jar | 8082 | COMMERCE_URL |
| backend/workforce-service/target/workforce-service.jar | 8083 | WORKFORCE_URL |
| backend/payroll-service/target/payroll-service.jar | 8084 | PAYROLL_URL |
| backend/notification-service/target/notification-service.jar | 8085 | NOTIFICATION_URL |

Ví dụ nếu cổng 8084 bận, đặt `SERVER_PORT=18084` riêng cho payroll và `PAYROLL_URL=http://127.0.0.1:18084` riêng cho Gateway.

## Đăng nhập

identity-service cần các biến sau. Tạo khóa một lần, giữ trong kho bí mật cục bộ, không ghi vào repo. Đổi `PIN_HMAC_KEY` thì mọi mã PIN đã cấp hết dùng được.

| Biến | Nội dung |
|---|---|
| `JWT_PRIVATE_KEY` | Khóa RSA ký token, bắt buộc |
| `PIN_HMAC_KEY` | Khóa của mã PIN và mã email, bắt buộc |
| `SMTP_HOST`, `SMTP_PORT` | Máy chủ gửi mail, mặc định `localhost:1025` |
| `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_SECURE`, `MAIL_FROM` | Đặt `SMTP_SECURE=true` khi dùng máy chủ mail thật |

Tạo `JWT_PRIVATE_KEY`:

```powershell
$env:JWT_PRIVATE_KEY = node -p "crypto.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'der'}).toString('base64')"
```

Tạo `PIN_HMAC_KEY`:

```powershell
$env:PIN_HMAC_KEY = node -p "crypto.randomBytes(32).toString('base64')"
```

Muốn có sẵn tài khoản mẫu, đặt `SPRING_PROFILES_ACTIVE=demo` và `DEMO_PASSWORD` (ít nhất 8 ký tự, có chữ và số) cho identity-service ở lần chạy đầu, khi DB chưa có cửa hàng nào. Có 5 người như `frontend/src/mocks/accounts.ts`: `0900000001` là Chủ, `0900000002` là Quản lý, ba số còn lại là Nhân viên. Bật thêm profile `demo` cho commerce-service thì có 102 sản phẩm, đơn website, phiếu đổi trả, lịch hẹn và tài khoản khách `mailan@example.com`, commerce cũng cần `DEMO_PASSWORD`. Mọi tài khoản mẫu dùng chung mật khẩu này. Không dùng profile này với dữ liệu thật.

commerce-service gửi email cho khách nên dùng chung các biến `SMTP_...`, `MAIL_FROM` ở trên, và thêm:

| Biến | Nội dung |
|---|---|
| `SHOP_ADDRESS` | Địa chỉ website, gắn vào liên kết trong email. Mặc định `http://localhost:3000` |
| `SHOP_INBOX` | Hộp thư nhận lời nhắn của khách. Mặc định là địa chỉ mẫu `cskh@bloomie.example` |

## Bấm thử app với server thật

Một lệnh bật đủ PostgreSQL, RabbitMQ, 5 service, Gateway và hộp thư giả, kèm dữ liệu mẫu. Cần Docker, Java 21 và đã đóng gói bằng `mvn package`. Địa chỉ, mật khẩu và một mã PIN mẫu hiện ở cửa sổ lệnh, mã quên mật khẩu cũng hiện ở đó.

```powershell
node testing/smoke.mjs --keep
```

Mở cửa sổ lệnh thứ hai để chạy app, rồi vào `http://localhost:3000`:

```powershell
npm --prefix frontend run web:api
```

Bấm Enter ở cửa sổ đầu để dừng. **Dữ liệu thử xóa hết khi dừng.**

Khi web và Gateway ở hai địa chỉ khác nhau, đặt `WEB_ORIGINS` cho Gateway là địa chỉ của web, nhiều địa chỉ thì cách nhau bằng dấu phẩy.

## Đóng gói website

Chạy khi server đang bật. Lệnh lấy hàng đang bán ghi sẵn vào trang, nên khách mở trang là thấy ngay.

```powershell
$env:EXPO_PUBLIC_API_URL = 'http://localhost:8080'; npm --prefix frontend run build:web
```

Server lúc đóng gói khác địa chỉ khách dùng thì đặt thêm `SHOP_SNAPSHOT_URL`. Thêm sản phẩm mới thì đóng gói lại để có trang HTML của món đó. Giá, tồn và nội dung món cũ không cần, trang tự hỏi server.

Website đang tạm đóng (W-36) thì trang tự hiện thông báo nghỉ. Máy chủ web trả `/offline` khi lỗi, địa chỉ lạ trả `+not-found.html` kèm mã 404.

## Giao diện và CI

Xem [hướng dẫn Expo và máy quầy W-02](../frontend/README.md). Màn nào đã nối API ghi trong hướng dẫn đó. Compose có PostgreSQL và RabbitMQ (dùng cho thông báo, T063). MinIO chưa dùng.

[GitHub Actions](../.github/workflows/ci.yml) chạy độc lập hai nhóm kiểm tra khi push hoặc mở/cập nhật pull request. Backend chạy Maven và bài kiểm tra tích hợp ở trên. Frontend cài theo lockfile, kiểm tra TypeScript, chạy test và đóng gói web.
