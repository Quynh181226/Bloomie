# ADR-002 · Chia 5 service + API Gateway

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045 |
| Liên quan | D-022 (microservices), D-043 (15 phân hệ), hla.md mục 4, hình 46, SD-01 → SD-04, NFR-03, NFR-04, NFR-15 |

## Bối cảnh

D-022 chọn microservices và để DOC-29 / ADR quyết số service và cách giữ nhất quán giao dịch bán hàng – tồn kho – tiền két. D-043 chia nghiệp vụ thành 15 phân hệ nhưng ghi rõ đó **chưa phải** danh sách service. Một người làm, Mức 1 phải xong 12/01/2027.

Luồng rủi ro nhất là bán tại quầy (SD-01): ghi đơn, trừ tồn theo lô FEFO, ghi tiền vào ca thu ngân, tích điểm khách. Nếu bốn việc này ở bốn service, mỗi đơn cần saga với bước bù trừ khi một bước lỗi.

## Quyết định (đề xuất)

![Hình 46 — Chia 15 phân hệ vào 5 service](../06-architecture/images/fig-46-module-to-service.svg)

5 service sau một API Gateway:

| Service | Phân hệ |
|---|---|
| identity-service | M01 Nền tảng, M02 Nhân sự |
| commerce-service | M03, M04, M05, M06, M07, M08, M09; M14 dashboard Mức 1 |
| workforce-service | M10, M11, M12 |
| payroll-service | M13 |
| notification-service | M15 |

- Gateway: Spring Cloud Gateway, đường dẫn `/api/{identity|commerce|workforce|payroll|notification}/v1/…`.
- Mỗi service là một ứng dụng Spring Boot riêng, Dockerfile riêng, OpenAPI riêng, schema DB riêng (ADR-004).
- Bên trong commerce-service, mỗi phân hệ là một package riêng (`catalog`, `purchasing`, `inventory`, `customer`, `pos`, `online`, `cashshift`) chỉ gọi nhau qua interface, để tách được sau này.
- Gọi đồng bộ giữa service chỉ ở 3 chỗ (hla.md mục 5.1); còn lại dùng sự kiện (ADR-003).

## Phương án đã cân nhắc

| Phương án | Vì sao không chọn |
|---|---|
| A. Modular monolith | Trái D-022 |
| B. 15 service theo phân hệ | Bán hàng thành saga 3–4 service; vận hành 15 tiến trình; không kịp Mức 1 |
| C. Tách thêm inventory-service khỏi commerce | Trừ tồn và ghi đơn mất tính một giao dịch; cần đặt chỗ tồn (reservation) + saga |
| D. Gộp workforce và payroll | Payroll là dữ liệu nhạy cảm nhất; tách giúp giới hạn quyền DB và thể hiện mẫu "kéo dữ liệu + bản chụp" |

## Hệ quả

- Tốt: luồng tiền và tồn đúng bằng giao dịch DB (NFR-03, NFR-04); vẫn có gateway, sự kiện, schema riêng, nhiều service để thể hiện kỹ năng (D-022).
- Trả giá: commerce-service lớn nhất (~60% FR Mức 1); cần kỷ luật package để không thành "monolith trong service".
- Mở ca thu ngân phụ thuộc workforce đang chạy (AR-2) — cần PO duyệt cách xử lý khi lỗi.
- Phương án lùi nếu CP2 31/12 chậm: gộp notification vào workforce, giữ package riêng.

## Kiểm chứng

- Test tích hợp: hai máy cùng bán SKU còn 1 → đúng một đơn thành công (NFR-04).
- Không có bảng nào được hai service cùng ghi.
- Một correlation id tìm được log của cả chuỗi gateway → service → sự kiện (NFR-15).
