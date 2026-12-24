# ADR-001 · Frontend Expo một codebase và thư viện UI

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã chốt (PO 20/12/2026)** — D-045; "Expo một codebase" chốt từ D-023 |
| Liên quan | D-023, D-024 (Stitch → Figma → code), D-044 (máy quầy chạy web), NFR-10, NFR-11, DOC-21 design system |

## Bối cảnh

D-023 chọn Expo (React Native + TypeScript, Expo Router) cho web, iOS, Android và để ngỏ thư viện UI. Ba kiểu dùng có nhu cầu khác nhau:

- **Web máy quầy:** cảm ứng, nút ≥ 48 px, chữ ≥ 16 px, chạy Edge toàn màn hình 1366 × 768 trở lên (NFR-10).
- **Web quản trị:** bảng dữ liệu dài, lọc, form nhiều trường.
- **App nhân viên:** màn gọn, đọc lịch, phiếu lương, duyệt nhanh.

Giao diện đi từ Stitch → Figma (D-024), nên thư viện phải nhận **design token** (màu, cỡ chữ, bo góc, khoảng cách) từ DOC-21 dễ dàng, không ép một phong cách sẵn như Material.

## Quyết định (đề xuất)

![Hình 49 — Một codebase Expo, bốn nhóm route](../06-architecture/images/fig-49-expo-route-groups.svg)

1. Giữ **một app Expo** với Expo Router; tách nhóm route theo kiểu dùng (sửa 25/12/2026 theo D-089, khi thêm website cho khách):

   | Ai dùng | Địa chỉ | Thư mục trong `src/app` |
   |---|---|---|
   | Khách mua hàng | `bloomie.vn/`, `/fashion/tops`, `/products/ao-so-mi-linen`, `/cart`, `/checkout` | `(shop)` |
   | Máy ở quầy | `bloomie.vn/pos` | `(internal)/pos` |
   | Chủ, Quản lý | `bloomie.vn/admin/login`, `/admin/products`, `/admin/orders` | `(internal)/admin` |
   | Nhân viên | App điện thoại, không gõ địa chỉ | `(internal)/app` |

   Web xuất **HTML tĩnh** để Google đọc được trang sản phẩm. Vì vậy trang có phần thay đổi trong địa chỉ phải khai báo sẵn danh sách (`generateStaticParams`).
2. Thư viện UI: **NativeWind (Tailwind cho React Native) + component kiểu gluestack-ui chép vào repo** (`components/ui/`), token lấy từ DOC-21.
3. Bảng dữ liệu web quản trị: component bảng tự làm trên token chung (Mức 1 chỉ cần sắp xếp, lọc, phân trang phía server).
4. State phía server: TanStack Query; form: React Hook Form + Zod (cùng schema kiểm dữ liệu với OpenAPI sinh ra).
5. Kiểm tra trước khi chốt: khi tạo app, chạy `npx @expo/agent-cli docs:sync` và kiểm NativeWind + gluestack với **đúng Expo SDK đang cài**. Không hợp → lùi về phương án D.

> Ghi chú độ chắc chắn: tên và khả năng của thư viện ở đây dựa trên hiểu biết chung đến giữa 2026, **chưa kiểm phiên bản cụ thể**. Bước 5 là bắt buộc.

## Phương án đã cân nhắc

| Phương án | Được | Mất |
|---|---|---|
| A. React Native Paper | Ổn định, nhiều component | Phong cách Material, khó khớp thiết kế Stitch / Figma riêng |
| B. Tamagui | Hiệu năng web tốt, token mạnh | Cấu hình biên dịch phức tạp cho một người mới |
| **C. NativeWind + component chép vào repo (chọn)** | Token kiểu Tailwind khớp Figma; code component là của mình, sửa được | Phải tự làm vài component (bảng, lịch tuần) |
| D. Tự làm hết trên `StyleSheet` + file token | Không phụ thuộc | Chậm nhất |

## Hệ quả

- Tốt: một bộ token cho cả ba kiểu dùng; Figma → code ít "dịch".
- Trả giá: lưới lịch tuần (W-72) và bảng dài phải tự làm; kiosk in hóa đơn bằng trình duyệt (NFR-16), không dùng thư viện máy in native.

## Kiểm chứng

- Sprint 1: dựng W-02, W-03 trên web Edge 1366 × 768 và M-01 trên Expo Go; đo mở W-10 < 2 s (NFR-01).
- Không có màn nào phải viết hai lần cho web và app (trừ khác biệt bố cục).
