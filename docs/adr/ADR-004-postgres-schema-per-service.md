# ADR-004 · Một cụm PostgreSQL, mỗi service một schema

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045 |
| Liên quan | ADR-002, DOC-25 ERD (49 bảng), NFR-03, NFR-05, NFR-13, DQ-6 |

## Bối cảnh

Microservices thường "mỗi service một database" để không service nào đọc lén dữ liệu của service khác. Nhưng Bloomie chạy demo trên một máy, một người vận hành, sao lưu hằng ngày (NFR-05).

## Quyết định (đề xuất)

1. **Một cụm PostgreSQL 16**, 5 schema: `identity`, `commerce`, `workforce`, `payroll`, `notification`.
2. Mỗi service có **user DB riêng**, chỉ có quyền trên schema của mình (`GRANT` theo schema). Service không đọc được schema khác — ranh giới được DB ép, không chỉ dựa vào kỷ luật.
3. Migration bằng **Flyway**, thư mục migration nằm trong từng service.
4. Khóa ngoại chỉ trong cùng schema. Tham chiếu sang schema khác là cột `uuid` không có FOREIGN KEY (DQ-6, hla.md mục 4).
5. Tiền `bigint`, thời gian `timestamptz`, khóa chính `uuid` như ERD.
6. Sao lưu một lần cho cả cụm: `pg_dump` hằng ngày, giữ 7 bản; diễn tập khôi phục một lần trước Gate 2.

Vị trí của database trong kiến trúc: xem cụm PostgreSQL ở hình 45.

![Hình 45 — Kiến trúc tổng thể](../06-architecture/images/fig-45-hla-containers.svg)

## Phương án đã cân nhắc

| Phương án | Vì sao không chọn |
|---|---|
| Mỗi service một cụm PostgreSQL | 5 tiến trình DB trên máy demo; 5 lần sao lưu |
| Một schema chung cho tất cả | Mất ranh giới; dễ JOIN chéo service rồi không tách được |

## Hệ quả

- Tốt: ranh giới thật (quyền DB), vận hành như một DB; tách thành cụm riêng sau này chỉ là đổi chuỗi kết nối.
- Trả giá: một cụm hỏng thì cả hệ thống dừng (chấp nhận ở quy mô 1 cửa hàng, NFR-05 99%).
- Báo cáo không JOIN chéo schema được → dashboard Mức 1 chỉ dùng dữ liệu commerce; báo cáo lương Mức 2 qua report-service.

## Kiểm chứng

- User `payroll_app` chạy `SELECT` vào `commerce.sales_order` → bị từ chối.
- Khôi phục bản sao lưu vào máy trống trong ≤ 4 giờ (NFR-05 RTO).
