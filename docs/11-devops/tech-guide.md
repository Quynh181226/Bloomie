# Bloomie · Công nghệ, kiến thức nền và cách cài đặt

| Mục | Nội dung |
|---|---|
| Phiên bản | v1.0 · 25/12/2026 |
| Trạng thái | Nháp, chờ PO xem |
| Dành cho | Người mới vào dự án, hoặc PO khi cần giải thích Bloomie chạy bằng gì |
| Nguồn | `backend/pom.xml`, `frontend/package.json`, `deployment/compose.yaml`, [kiến trúc tổng thể](../06-architecture/hla.md), [ADR](../adr/README.md) |

**Đọc phần nào?**

- Muốn biết Bloomie dùng gì: [phần 1](#1-danh-sách-công-nghệ-và-công-cụ).
- Muốn hiểu Docker, Nginx, API, JWT là gì: [phần 2](#2-kiến-thức-nền).
- Muốn cài và chạy trên máy: [phần 3](#3-cài-đặt-từ-đầu).
- Muốn hiểu các phần nối với nhau ra sao: [phần 4](#4-một-lần-bấm-nút-đi-qua-những-đâu).
- Đang bị lỗi: [phần 5](#5-đọc-log-và-xử-lý-lỗi).

## 1. Danh sách công nghệ và công cụ

![Hình 75 — Công nghệ của Bloomie nằm ở tầng nào](images/fig-75-tech-map.svg)

### 1.1 Phần người dùng thấy (`frontend/`)

| Công nghệ | Phiên bản | Là gì | Bloomie dùng để |
|---|---|---|---|
| Expo | 58 | Bộ công cụ làm app bằng React Native | Viết một lần, chạy được web, iOS, Android ([ADR-001](../adr/ADR-001-frontend-expo-ui.md)) |
| React Native, React | 0.88 và 19.3 | Thư viện dựng màn hình từ các mảnh nhỏ gọi là component | Nút, thẻ hàng, bảng, form |
| React Native Web | 0.21 | Cho component React Native chạy trên trình duyệt | Web quản trị, máy quầy, website cho khách |
| Expo Router | 58 | Biến tên file thành địa chỉ trang | File `app/(shop)/sale.tsx` thành trang `/sale` |
| TypeScript | 6.0 | JavaScript có thêm kiểu dữ liệu | Báo sai ngay lúc viết, ví dụ đưa chữ vào chỗ cần số tiền |
| NativeWind, Tailwind CSS | 4.2 và 3.4 | Viết màu, cỡ chữ, khoảng cách bằng tên ngắn | Giữ đúng màu và khoảng cách của Figma |
| React Hook Form, Zod | 7 và 4 | Quản lý form, kiểm dữ liệu nhập | Báo lỗi ngay dưới ô nhập |
| Expo Camera, Image Manipulator | 58 | Mở camera, thu nhỏ ảnh | Chụp ảnh trong app |
| Expo Secure Store | 58 | Chỗ cất bí mật của điện thoại | Giữ phiên đăng nhập trên app |
| ESLint, trình chạy test của Node | 9 và 24 | Soát lỗi viết code, chạy kiểm tra tự động | `npm run lint`, `npm test` |

### 1.2 Phần xử lý (`backend/`)

| Công nghệ | Phiên bản | Là gì | Bloomie dùng để |
|---|---|---|---|
| Java | 21 | Ngôn ngữ lập trình | Viết toàn bộ phần server |
| Spring Boot | 3.5.16 | Khung làm server bằng Java, có sẵn phần nhận yêu cầu, nối database | Dựng 5 service |
| Spring Cloud Gateway | bộ 2025.0.3 | Cổng chung đứng trước các service | App chỉ cần biết một địa chỉ, cổng 8080 |
| Spring Security, JWT | theo Spring Boot | Kiểm người gọi là ai, được làm gì | Đăng nhập và phân quyền ([ADR-005](../adr/ADR-005-auth-jwt-device-pin.md)) |
| Spring JDBC | theo Spring Boot | Gửi câu lệnh SQL từ Java | Đọc, ghi PostgreSQL |
| Bean Validation | theo Spring Boot | Kiểm dữ liệu app gửi lên | Từ chối giá bằng 0 |
| BouncyCastle (Argon2id) | trong identity | Thư viện mã hóa | Băm mật khẩu, không lưu mật khẩu gốc |
| Spring Mail | theo Spring Boot | Gửi email | Gửi mã quên mật khẩu |
| Actuator | theo Spring Boot | Trang báo tình trạng của service | Hỏi service còn sống không |
| Maven | 3.9 | Tải thư viện, chạy test, đóng gói | Tạo ra file JAR để chạy |

Năm service chia theo việc ([ADR-002](../adr/ADR-002-service-boundaries.md)):

| Service | Lo việc |
|---|---|
| identity | Đăng nhập, vai trò, nhân viên, máy quầy, cài đặt |
| commerce | Hàng hóa, kho, bán hàng, ca thu ngân, đơn website |
| workforce | Lịch ca, chấm công, giao việc |
| payroll | Lương, phiếu lương, tạm ứng |
| notification | Thông báo |

### 1.3 Phần lưu trữ (`database/`)

| Công nghệ | Phiên bản | Là gì | Bloomie dùng để |
|---|---|---|---|
| PostgreSQL | 16 | Hệ quản trị database dạng bảng | Lưu 66 bảng nghiệp vụ, chia 5 schema ([ADR-004](../adr/ADR-004-postgres-schema-per-service.md)) |
| Flyway | theo Spring Boot | Ghi nhớ database đã đổi tới bước nào | Tự tạo và nâng cấp bảng khi service khởi động |

### 1.4 Phần chạy và kiểm tra

| Công nghệ | Là gì | Bloomie dùng để |
|---|---|---|
| Docker, Docker Compose | Chạy phần mềm trong hộp riêng, không phải cài thẳng lên máy | Bật PostgreSQL |
| Testcontainers | Tự bật một database tạm lúc chạy test rồi xóa | Test identity, commerce, workforce trên PostgreSQL thật |
| GitHub Actions | Máy của GitHub tự chạy lệnh khi có người push | Tự build và test, cấu hình ở `.github/workflows/ci.yml` |
| Git, GitHub | Lưu lịch sử thay đổi của code | Giữ code và tài liệu |

### 1.5 Công cụ thiết kế và quản lý

| Công cụ | Dùng để |
|---|---|
| Figma | Bản vẽ màn hình, là chuẩn để code giao diện |
| Jira | Theo dõi công việc, 53 thẻ `BLM-1` đến `BLM-53` |
| Excel | Lịch theo ngày, kịch bản test, bảng truy vết yêu cầu |
| BPMN | Vẽ quy trình cửa hàng |
| PlantUML | Vẽ sơ đồ trạng thái, sơ đồ tuần tự |
| DBML | Mô tả bảng và quan hệ giữa các bảng |
| OpenAPI | Mô tả các địa chỉ API, app gửi gì và nhận gì |

### 1.6 Đã chọn nhưng chưa dựng

Các phần này có trong tài liệu kiến trúc hoặc kế hoạch, **chưa có trong code**.

| Công nghệ | Là gì | Sẽ dùng để | Hiện nay |
|---|---|---|---|
| Nginx | Web server đứng ngoài cùng | HTTPS, phát file web, chuyển yêu cầu vào Gateway | Mới có tên trong kế hoạch |
| RabbitMQ | Hộp thư trung chuyển giữa các service | Báo tin, ví dụ sắp hết hàng ([ADR-003](../adr/ADR-003-events-outbox.md)) | Đã dùng cho thông báo ca làm và công việc (T063) |
| MinIO | Kho chứa file | Giữ ảnh chấm công | Chưa dựng |
| Expo Push | Dịch vụ gửi thông báo tới điện thoại | Báo lịch ca, phiếu lương | Chưa nối |
| EAS Build | Đóng gói app thành file cài | Cài lên điện thoại thật | Chưa dùng |
| Máy chủ trên mạng | Oracle Cloud miễn phí, dự phòng bằng máy PO kèm Cloudflare (D-074) | Đưa bản chạy thử lên mạng | Chưa đăng ký |

## 2. Kiến thức nền

### 2.1 Client, server, API

Client là phần người dùng bấm. Server là phần xử lý phía sau. API là danh sách những việc client được nhờ server làm.

Ví dụ: Quản lý bấm Lưu giá áo. App gửi `PUT /api/commerce/v1/products/{id}` kèm giá mới. Server trả một mã số cho biết kết quả.

| Mã | Nghĩa | Ví dụ ở Bloomie |
|---|---|---|
| 200, 204 | Xong | Đã lưu giá mới |
| 400 | Dữ liệu gửi lên sai | Giá bằng 0 |
| 422 | Đúng dạng nhưng trái quy tắc cửa hàng | Tỷ lệ hoa hồng không hợp lệ |
| 401 | Chưa đăng nhập, hoặc phiên hết hạn | Mở app sau nhiều giờ |
| 403 | Đã đăng nhập nhưng không có quyền | Nhân viên thử đổi giá |
| 500, 503 | Lỗi phía server | Database chưa bật |

Phần đầu của địa chỉ là phương thức: `GET` để xem, `POST` để thêm, `PUT` để sửa, `DELETE` để xóa.

### 2.2 Cổng (port)

Một máy chạy nhiều chương trình cùng lúc. Địa chỉ máy giống địa chỉ tòa nhà, cổng giống số phòng. `localhost` nghĩa là chính máy đang dùng.

| Cổng | Chương trình |
|---:|---|
| 3000 | App web khi nối server (`npm run web:api`) |
| 8080 | Gateway |
| 8081 → 8085 | identity, commerce, workforce, payroll, notification |
| 5432 | PostgreSQL |
| 1025 | Hộp thư thử khi chạy từng service bằng tay |

Hai chương trình không dùng chung một cổng được. `npm run web` (dữ liệu giả) mặc định dùng cổng 8081, trùng identity-service, nên khi nối server hãy dùng `web:api`.

### 2.3 Docker

**Vấn đề nó giải quyết.** Cài PostgreSQL thẳng lên máy thì mỗi máy một phiên bản, gỡ ra khó sạch. Docker đóng sẵn phần mềm cùng mọi thứ nó cần, máy nào chạy cũng giống nhau.

![Hình 77 — Docker đang làm gì trong Bloomie](images/fig-77-docker-in-bloomie.svg)

| Khái niệm | Hiểu nhanh | Trong Bloomie |
|---|---|---|
| Image | Bản đóng gói sẵn, chỉ đọc. Giống khuôn bánh | `postgres:16-alpine`: PostgreSQL 16 trên Alpine, một bản Linux nhỏ gọn |
| Container | Một bản đang chạy từ image. Giống cái bánh làm ra từ khuôn | Container của dịch vụ `postgres` |
| Volume | Ổ chứa dữ liệu nằm ngoài container | `pgdata`. Xóa container, dữ liệu vẫn còn |
| Mở cổng | Nối cổng trên máy với cổng trong container | `127.0.0.1:5432:5432`. Có `127.0.0.1` nên máy khác không vào được |
| Mạng (network) | Các container cùng mạng gọi nhau bằng tên | Chưa cần, vì mới có một container |
| Dockerfile | Công thức làm image của riêng mình | **Chưa có.** Service Java đang chạy thẳng bằng file JAR |
| Compose | Một file mô tả cả nhóm container, bật bằng một lệnh | `deployment/compose.yaml` |
| Healthcheck | Câu hỏi "còn sống không" lặp lại đều đặn | Mỗi 2 giây chạy `pg_isready` |

**Đọc thử `deployment/compose.yaml`** (rút gọn):

```yaml
services:
  postgres:                          # tên dịch vụ
    image: postgres:16-alpine        # dùng image nào
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}
                                     # lấy từ biến môi trường, thiếu thì dừng và báo
    ports:
      - "127.0.0.1:${DB_PORT:-5432}:5432"
                                     # máy : container, mặc định 5432
    volumes:
      - pgdata:/var/lib/postgresql/data
                                     # dữ liệu cất ở volume pgdata
```

**Lệnh hay dùng**

| Lệnh | Tác dụng |
|---|---|
| `docker ps` | Xem container đang chạy |
| `docker ps -a` | Xem cả container đã dừng |
| `docker logs <tên>` | Đọc log của container |
| `docker compose ... stop` | Dừng, giữ dữ liệu |
| `docker compose ... down` | Xóa container, giữ volume |
| `docker compose ... down -v` | Xóa cả volume, **mất hết dữ liệu** |

### 2.4 Nginx

**Nginx và Docker là hai thứ khác nhau.** Docker là cách đóng gói và chạy. Nginx là một chương trình web server. Hai cái hay đi cùng vì người ta thường chạy Nginx trong một container.

Bloomie chưa dùng Nginx. Hình dưới là hướng dự kiến khi lên mạng.

![Hình 78 — Nginx sẽ đứng ở đâu](images/fig-78-nginx-role.svg)

| Khái niệm | Hiểu nhanh | Với Bloomie |
|---|---|---|
| Phát file tĩnh | Trả thẳng HTML, JavaScript, hình cho trình duyệt | Bản web tạo bằng `npm run build:web` |
| Reverse proxy | Đứng trước nhận yêu cầu rồi chuyển vào trong. Giống lễ tân chỉ khách tới đúng phòng | Địa chỉ `/api/` chuyển cho Gateway |
| HTTPS | Mã hóa đường truyền, cần chứng chỉ | Camera trên trình duyệt và mật khẩu đều cần HTTPS khi chạy thật |
| Load balancing | Chia yêu cầu cho nhiều bản chạy giống nhau | Chưa cần, một Gateway là đủ cho 1–3 cửa hàng |

**Có Gateway rồi, sao còn cần Nginx?** Nginx lo việc chung của mọi trang web: chứng chỉ, file tĩnh. Gateway lo việc riêng của Bloomie: kiểm phiên đăng nhập, máy quầy, chọn service.

Cấu hình mẫu để học, **chưa có trong dự án và chưa chạy thử**:

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;          # chỗ để file web

  location /api/ {
    proxy_pass http://gateway:8080;    # chuyển vào Gateway
  }

  location / {
    try_files $uri $uri.html $uri/index.html =404;
  }
}
```

### 2.5 Microservices và Gateway

Thay vì một chương trình lớn, Bloomie chia thành 5 service. Phần thông báo hỏng thì quầy vẫn bán được hàng.

Đổi lại, mỗi service giữ dữ liệu riêng và không đọc bảng của nhau. Vì vậy **bán hàng, trừ tồn và ghi tiền két nằm chung ở commerce**. Ba việc đó phải cùng xong hoặc cùng hủy.

Gateway là cửa chung. Địa chỉ `/api/commerce/v1/catalog` được cắt phần đầu rồi chuyển tới commerce thành `/v1/catalog`.

### 2.6 Database

| Khái niệm | Hiểu nhanh | Ví dụ |
|---|---|---|
| Bảng, dòng, cột | Giống trang tính Excel | Bảng `product`, mỗi dòng một sản phẩm |
| Khóa chính | Mã không trùng của mỗi dòng | `id` của sản phẩm |
| Khóa ngoại | Cột trỏ sang dòng ở bảng khác | Biến thể áo size M trỏ về sản phẩm áo |
| Schema | Ngăn riêng trong cùng một database | 5 ngăn cho 5 service, mỗi ngăn một tài khoản riêng |
| Giao dịch (transaction) | Nhóm việc cùng thành công hoặc cùng hủy | Nhận hàng: ghi phiếu và cộng tồn |
| Khóa dòng (`FOR UPDATE`) | Người đến sau phải chờ | Hai người cùng sửa một phiếu nhận |
| Migration | File SQL đổi cấu trúc bảng, đánh số thứ tự | `V1__initial_schema.sql`, `V2__outbox.sql` |

**Quy tắc quan trọng của Flyway:** file đã chạy thì không sửa nữa. Muốn đổi thì thêm file số tiếp theo.

### 2.7 Đăng nhập, JWT, phân quyền

- **Xác thực** trả lời "bạn là ai". **Phân quyền** trả lời "bạn được làm gì".
- **JWT** là tấm thẻ server ký cho sau khi đăng nhập. Mỗi lần gọi API, app đưa thẻ này ra. Người khác không sửa được nội dung vì chữ ký sẽ sai.
- Thẻ chính sống 15 phút. Hết hạn thì app dùng **refresh token** để xin thẻ mới, người dùng không phải đăng nhập lại.
- **Băm mật khẩu** là biến mật khẩu thành chuỗi không dịch ngược được. Database bị lộ thì vẫn không đọc ra mật khẩu.
- **Máy quầy** có token riêng. Nhân viên nhập PIN 6 số trên máy đã đăng ký.

![Hình 48 — Xác thực](../06-architecture/images/fig-48-auth.svg)

### 2.8 Biến môi trường và bí mật

Mật khẩu và khóa không viết trong code, vì repo này công khai. Chương trình đọc chúng từ biến môi trường lúc khởi động. Đặt biến trong PowerShell: `$env:TÊN = 'giá trị'`. Biến này mất khi đóng cửa sổ.

### 2.9 Build, test, CI

- **Build** là biến code thành thứ chạy được. Backend ra file `.jar`, web ra thư mục `dist`.
- **Test** là code kiểm tra code. Ví dụ: Nhân viên đổi giá phải nhận mã 403.
- **CI** là máy của GitHub tự làm hai việc trên sau mỗi lần push, để lỗi lộ ra sớm.

### 2.10 Hàng đợi tin nhắn (dự kiến)

Tồn kho xuống thấp thì cần báo Quản lý. Nếu commerce gọi thẳng notification mà bên đó đang tắt, tin sẽ mất. RabbitMQ giữ tin lại tới khi bên nhận sẵn sàng.

Bloomie ghi tin vào bảng `outbox` cùng lúc với dữ liệu, rồi mới gửi đi. Cách này không để xảy ra chuyện dữ liệu đã lưu mà tin bị mất.

![Hình 47 — Transactional outbox](../06-architecture/images/fig-47-outbox-events.svg)

## 3. Cài đặt từ đầu

Hướng dẫn cho Windows 11, dùng PowerShell.

### 3.1 Cần cài gì

| Phần mềm | Bản cần | Cài bằng lệnh |
|---|---|---|
| Git | Bản mới | `winget install --id Git.Git -e` |
| JDK | 21 | `winget install --id EclipseAdoptium.Temurin.21.JDK -e` |
| Node.js | 24 | `winget install --id OpenJS.NodeJS.24 -e` |
| Docker Desktop | Có Compose v2 trở lên | `winget install --id Docker.DockerDesktop -e` |
| Maven | 3.9 | Tải file zip ở [maven.apache.org](https://maven.apache.org/download.cgi), giải nén, thêm thư mục `bin` vào `Path` |

PostgreSQL **không cần cài**, Docker lo phần này. Docker Desktop cần WSL 2 và có thể đòi khởi động lại máy.

Cài xong thì mở cửa sổ PowerShell mới, rồi trỏ `JAVA_HOME` về JDK 21:

```powershell
[Environment]::SetEnvironmentVariable('JAVA_HOME', (Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Filter 'jdk-21*' | Select-Object -First 1).FullName, 'User')
```

### 3.2 Kiểm tra đã cài đúng

Mở lại PowerShell rồi chạy từng lệnh.

| Lệnh | Kết quả đúng |
|---|---|
| `mvn -v` | Maven 3.9 và dòng `Java version: 21` |
| `node -v` | Bắt đầu bằng `v24` |
| `docker compose version` | v2 trở lên |
| `docker ps` | Hiện dòng tiêu đề `CONTAINER ID`, không báo lỗi |

`java -version` có thể ra bản khác, vì lệnh này đọc từ `Path` còn Maven đọc từ `JAVA_HOME`. Script chạy thử của Bloomie cũng dùng `JAVA_HOME`. JDK mới hơn 21 vẫn build được, nhưng GitHub Actions chạy bản 21, nên dùng 21 cho giống.

### 3.3 Chạy Bloomie lần đầu

Mở Docker Desktop, chờ nó báo đang chạy. Các lệnh dưới đây chạy từ thư mục gốc dự án.

**Bước 1. Cài thư viện cho app** (chỉ lần đầu, hoặc khi `package-lock.json` đổi):

```powershell
npm --prefix frontend ci
```

**Bước 2. Đóng gói server.** Đúng khi thấy `BUILD SUCCESS`:

```powershell
mvn -B -ntp -f backend/pom.xml package
```

**Bước 3. Bật database, 5 service và Gateway kèm dữ liệu mẫu.** Đúng khi thấy đủ 5 dòng `UP via gateway`, sau đó là tài khoản và mật khẩu thử:

```powershell
node testing/smoke.mjs --keep
```

**Bước 4. Mở cửa sổ PowerShell thứ hai, bật app:**

```powershell
npm --prefix frontend run web:api
```

**Bước 5.** Vào `http://localhost:3000`, đăng nhập bằng tài khoản ở bước 3.

Muốn dừng: bấm Enter ở cửa sổ bước 3 và Ctrl+C ở cửa sổ bước 4. **Dữ liệu thử bị xóa hết khi dừng.**

### 3.4 Các cách chạy khác

| Muốn | Cách làm |
|---|---|
| Chỉ xem giao diện, không cần server | `npm --prefix frontend run web`, dùng dữ liệu giả |
| Giữ dữ liệu qua nhiều ngày | Theo mục "Giữ dữ liệu qua nhiều phiên" ở [deployment/README.md](../../deployment/README.md) |
| Biết màn nào đã nối server | Xem [frontend/README.md](../../frontend/README.md) |

## 4. Một lần bấm nút đi qua những đâu

![Hình 76 — Quản lý đổi giá áo](images/fig-76-request-path.svg)

1. Quản lý sửa giá áo còn 329.000đ rồi bấm Lưu. App kiểm ô nhập, gửi yêu cầu tới Gateway kèm JWT.
2. Gateway kiểm chữ ký và hạn của JWT, gắn cho yêu cầu một mã theo dõi, rồi chuyển tới commerce.
3. Commerce kiểm người này có quyền đổi giá không và giá có hợp lệ không.
4. Commerce mở một giao dịch: ghi giá mới và ghi tin nhật ký vào `outbox`.
5. PostgreSQL lưu xong, mã 204 đi ngược về app. Màn hình hiện giá mới.

App không bao giờ nối thẳng tới database. Dù ai đó sửa app để hiện nút đổi giá, bước 3 vẫn chặn.

Sơ đồ đầy đủ các thành phần, gồm cả phần dự kiến:

![Hình 45 — Kiến trúc tổng thể Bloomie](../06-architecture/images/fig-45-hla-containers.svg)

## 5. Đọc log và xử lý lỗi

### 5.1 Xem log ở đâu

| Phần | Chỗ xem |
|---|---|
| Màn hình web | Trình duyệt, F12, thẻ Console và Network |
| App đang chạy | Cửa sổ lệnh của `npm run web:api` |
| Service chạy bằng `smoke.mjs` | Log chỉ in ra khi service không khởi động được |
| Service chạy bằng `java -jar` hoặc trong IDE | Ngay cửa sổ của service đó, mỗi dòng là một đoạn JSON |
| PostgreSQL | `docker ps` để lấy tên, rồi `docker logs <tên>` |

### 5.2 Tìm lỗi theo thứ tự

1. Mở F12, thẻ Network, bấm lại nút bị lỗi, xem mã trả về.
2. Không có mã nào: Gateway chưa chạy, hoặc app gọi sai địa chỉ.
3. Mã 401 hoặc 403: xem lại đăng nhập và vai trò, server không hỏng.
4. Mã 5xx: hỏi từng service còn sống không:

```powershell
curl.exe http://127.0.0.1:8080/api/commerce/health
```

`{"status":"UP"}` là service đang chạy. Thay `commerce` bằng tên service khác để kiểm tiếp.

### 5.3 Lỗi hay gặp

| Dấu hiệu | Nguyên nhân | Cách xử lý |
|---|---|---|
| `failed to connect to the docker API` | Docker Desktop chưa mở | Mở Docker Desktop, chờ chạy xong rồi thử lại |
| `UnsupportedClassVersionError` | Lệnh `java` đang là bản cũ, ví dụ Java 8 | Chạy bằng `& "$env:JAVA_HOME\bin\java.exe" -jar ...` |
| `release version 21 not supported` khi build | Maven đang dùng JDK cũ hơn 21 | Sửa `JAVA_HOME`, mở lại cửa sổ, kiểm bằng `mvn -v` |
| `EADDRINUSE` hoặc `port is already allocated` | Cổng đang có chương trình khác dùng | Tìm bằng `Get-NetTCPConnection -LocalPort 8080`, tắt chương trình đó |
| `Set POSTGRES_PASSWORD` | Chạy Compose mà chưa đặt mật khẩu | Đặt đủ 6 biến mật khẩu, xem [database/README.md](../../database/README.md) |
| `password authentication failed` | Đổi mật khẩu trong biến nhưng volume vẫn giữ mật khẩu cũ | Dùng lại mật khẩu cũ. Tạo volume mới thì mất dữ liệu |
| `Migration checksum mismatch` | Có người sửa file migration đã chạy | Trả file về như cũ, thêm file số mới |
| Console báo lỗi CORS | Web chạy ở địa chỉ mà Gateway không cho phép | Chạy web đúng cổng 3000, hoặc đặt `WEB_ORIGINS` cho Gateway |
| Không thấy `gateway.jar` | Chưa đóng gói | Chạy lại bước 2 ở mục 3.3 |
| App vẫn hiện dữ liệu giả | Đang chạy `npm run web`, hoặc màn đó chưa nối server | Dùng `web:api`, xem [frontend/README.md](../../frontend/README.md) |

### 5.4 Bài tập nhỏ

1. Bật Bloomie theo mục 3.3. Chạy `docker ps`, tìm tên image và cổng được mở.
2. Đăng nhập bằng Quản lý, mở F12, thẻ Network, đổi giá một sản phẩm. Tìm yêu cầu `PUT` và mã 204.
3. Đăng nhập bằng Nhân viên, vào Hàng hóa. So sánh những gì nhìn thấy với tài khoản Quản lý.
4. Mở `V2__outbox.sql` của commerce, đọc từng cột rồi nối lại với mục 2.10.

## 6. Tài liệu chính thức

[Docker](https://docs.docker.com/get-started/) · [Nginx](https://nginx.org/en/docs/beginners_guide.html) · [Spring Boot](https://docs.spring.io/spring-boot/) · [Spring Cloud Gateway](https://docs.spring.io/spring-cloud-gateway/reference/) · [PostgreSQL 16](https://www.postgresql.org/docs/16/) · [Flyway](https://documentation.red-gate.com/flyway) · [Expo](https://docs.expo.dev/) · [React Native](https://reactnative.dev/docs/getting-started) · [TypeScript](https://www.typescriptlang.org/docs/) · [RabbitMQ](https://www.rabbitmq.com/tutorials) · [GitHub Actions](https://docs.github.com/actions)
