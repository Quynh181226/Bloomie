# UC-27 — Tính, duyệt và khóa bảng lương

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.0 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Chủ cửa hàng |
| Actor tham gia | Quản lý (chốt công trước — UC-22) · Nhân viên (nhận phiếu lương — UC-28) |
| Chức năng | PAY-03 (dùng ATT-05, PAY-01, PAY-02, PAY-04, SYS-04) |
| Quy trình | QT-08A (DOC-09), bước P01 → P10 |
| Quy tắc | BR-10 → BR-14, BR-16, BR-17, BR-19, BR-22; ràng buộc C-01, C-02 |

## 1. Mục tiêu

Giảm thời gian tính lương từ 1–2 ngày xuống **dưới 1 giờ / tháng** (PROJECT_CONTEXT mục 5): bảng lương tự tính từ bảng công đã chốt và doanh số theo người, Chủ chỉ rà, điều chỉnh có căn cứ, rồi khóa.

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Cuối kỳ lương (cuối tháng) |
| Tiền điều kiện | P1. Kỳ công đã **chốt** (UC-22 «include»): không còn yêu cầu chỉnh công Chờ duyệt, không còn ca thiếu giờ ra. P2. Mỗi nhân viên có chính sách lương hiệu lực (UC-25) |
| Hậu điều kiện thành công | Bảng lương **Đã khóa** (không sửa được — BR-14); mỗi nhân viên có phiếu lương và thông báo; sau khi chi, bảng **Đã trả** |

## 3. Công thức (BR-12)

**Lương thực nhận = lương theo công + phụ cấp + hoa hồng + thưởng − khấu trừ hợp lệ**

| Thành phần | Cách tính | Quy tắc |
|---|---|---|
| Lương theo công | Bán thời gian: giờ công × đơn giá giờ; toàn thời gian: theo ngày công (giả định A-02) | BR-10 |
| Làm thêm, làm đêm, lễ đã duyệt | Nhân hệ số ≥ 150% / 200% / 300%, đêm cộng thêm | BR-17 |
| Hoa hồng | Tại quầy: người tư vấn; online: người chốt đơn, chỉ đơn Hoàn thành. Doanh thu thuần × % nhóm hàng. Trả hàng giảm hoa hồng **trong kỳ trả**, tối thiểu về 0, không trừ vào lương công | BR-11, BR-16 |
| Thưởng chuyên cần | Mặc định **tắt** (0đ) | BR-19, D-013 |
| Khấu trừ hợp lệ | Chỉ: tạm ứng đã chi; bồi thường có **số biên bản**, tổng ≤ **30%** lương thực trả | BR-13, BR-22, C-02 |
| **Không có** | Phạt đi muộn, trừ lệch két tự động, BHXH / thuế TNCN (bản đầu) | C-01, BR-20, A-03 |

## 4. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Quản lý: chốt công tháng (UC-22) | Bảng công khóa |
| 2 | | Tính bảng lương **Nháp** cho từng nhân viên theo mục 3 |
| 3 | Chủ: rà bảng lương nháp (từng dòng xem được chi tiết: giờ công, đơn hoa hồng) | |
| 4 | Chủ: **Duyệt và khóa** | Khóa bảng; phát hành phiếu lương từng nhân viên; gửi thông báo (→ UC-28) |
| 5 | Chủ: chi lương ngoài phần mềm, đánh dấu **Đã trả** | Lưu trạng thái Đã trả (độc lập với việc nhân viên xác nhận phiếu) |

## 5. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 1 | Còn yêu cầu chỉnh công Chờ duyệt / ca thiếu giờ ra | Không chốt được; Quản lý xử lý (UC-21) rồi tổng hợp lại |
| A2 | 3 | Cần thưởng khác hoặc bồi thường thiệt hại | Chủ nhập khoản điều chỉnh; bồi thường bắt buộc số biên bản + lý do → hệ thống tính lại → bước 3 |
| A3 | 4 | Nhân viên phản hồi sai sau khi khóa | Phiếu không sửa; Chủ tạo khoản điều chỉnh **kỳ sau** (UC-28, BR-14) |

## 6. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Tổng bồi thường > 30% lương thực trả | Chặn lưu khoản (BR-22, C-02) |
| E2 | Chủ tìm loại khoản "phạt" | Không có loại khoản này (C-01) |
| E3 | Sửa bảng đã khóa | Không cho sửa (BR-14) |
| E4 | Tạm ứng vượt trần | Đã chặn lúc xin ứng (UC-26, BR-13 cộng dồn), không xử lý ở đây |

## 7. Ví dụ (số giả lập, khớp T08-2)

| Khoản | Số tiền |
|---|---:|
| Lương theo công 80 giờ × 30.000đ | 2.400.000đ |
| Làm thêm 2 giờ × 30.000đ × 150% | 90.000đ |
| Phụ cấp | 200.000đ |
| Hoa hồng (100.000 + 90.000 − 15.000 do trả hàng) | 175.000đ |
| Thưởng khác | 100.000đ |
| Tạm ứng | −500.000đ |
| **Thực nhận** | **2.465.000đ** |

## 8. Quyền

Chủ là người duy nhất xem và duyệt bảng lương; Quản lý chỉ chốt công (đề xuất PO-14, DOC-16).

## 9. Kiểm thử

T08-1 → T08-10 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-08-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-PAY-03, US-PAY-04.
