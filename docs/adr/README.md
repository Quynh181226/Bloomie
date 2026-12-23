# Bloomie · Nhật ký quyết định kiến trúc (ADR)

| Mục | Nội dung |
|---|---|
| Mã tài liệu | DOC-31 |
| Phiên bản | v1.0 · 18/12/2026 (task T029) |
| Trạng thái | 5 ADR **Đã chốt** (PO duyệt 20/12/2026, D-045) |
| Tổng quan | [hla.md](../06-architecture/hla.md) (DOC-29), hình 45 → 48 |

ADR ghi **quyết định kỹ thuật**; quyết định nghiệp vụ vẫn ở [DECISION_LOG](../DECISION_LOG.md). Khi PO duyệt một ADR: đổi trạng thái thành "Đã chốt (PO dd/mm/yyyy)" và thêm một dòng D-xxx vào DECISION_LOG trỏ tới ADR. ADR đã chốt không sửa nội dung; muốn đổi thì viết ADR mới "thay thế ADR-xxx".

| ADR | Tên | Trạng thái | Liên quan |
|---|---|---|---|
| [ADR-001](ADR-001-frontend-expo-ui.md) | Frontend Expo một codebase và thư viện UI | Đã chốt (PO 20/12/2026) | D-023, D-024, DOC-21 |
| [ADR-002](ADR-002-service-boundaries.md) | Chia 5 service + API Gateway | Đã chốt (PO 20/12/2026) | D-022, D-043, hình 46 |
| [ADR-003](ADR-003-events-outbox.md) | Sự kiện RabbitMQ qua transactional outbox | Đã chốt (PO 20/12/2026) | API-5, hình 47 |
| [ADR-004](ADR-004-postgres-schema-per-service.md) | Một cụm PostgreSQL, mỗi service một schema | Đã chốt (PO 20/12/2026) | DOC-25, NFR-05 |
| [ADR-005](ADR-005-auth-jwt-device-pin.md) | Xác thực JWT, token máy quầy và PIN | Đã chốt (PO 20/12/2026) | D-044, NFR-07, hình 48 |

![Hình 45 — Kiến trúc tổng thể](../06-architecture/images/fig-45-hla-containers.svg)

Mẫu một ADR: **Bối cảnh** → **Quyết định** → **Phương án đã cân nhắc** → **Hệ quả** (tốt, phải trả giá) → **Kiểm chứng** (làm sao biết quyết định đúng).
