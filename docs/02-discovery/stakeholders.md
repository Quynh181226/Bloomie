# DOC-04 — Stakeholder Register & Power/Interest Matrix

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-04 |
| Phiên bản | v1.1 |
| Ngày cập nhật | 16/12/2026 |
| Trạng thái | Nháp — **đánh giá ban đầu, chưa xác nhận qua phỏng vấn** |
| Sơ đồ | [`stakeholder-matrix.drawio`](stakeholder-matrix.drawio) (mở bằng draw.io / diagrams.net) |
| Liên quan | DOC-01 mục 3, DOC-05 Persona (Day 02), DOC-06 Interview Plan |

> ⚠️ Tất cả đánh giá về mục tiêu, khó khăn, quyền lực, mức quan tâm trong tài liệu này là **giả định** dựa trên bối cảnh cửa hàng Bloomie. Cập nhật lại sau buổi phỏng vấn (DOC-07); cột "Nguồn" sẽ đổi từ *Giả định* sang *Phỏng vấn dd/mm*.

---

## 1. Kiến thức nền

| Khái niệm | Ý nghĩa |
|---|---|
| **Stakeholder Identification** | Liệt kê mọi cá nhân/nhóm **bị ảnh hưởng bởi** hoặc **có ảnh hưởng tới** hệ thống — kể cả người không đăng nhập. |
| **Stakeholder Analysis** | Với mỗi bên: họ muốn gì, sợ gì, quyền lực tới đâu, quan tâm bao nhiêu → quyết định cách làm việc với họ. |
| **Power/Interest Matrix** | Lưới 2×2. *Power* = khả năng quyết định/chặn dự án (ngân sách, phê duyệt, phạm vi). *Interest* = mức độ hệ thống ảnh hưởng tới công việc hằng ngày của họ. |
| **Stakeholder Engagement** | Chiến lược tương tác theo ô: *Manage Closely* (quản lý chặt) · *Keep Satisfied* (giữ hài lòng) · *Keep Informed* (thông tin đầy đủ) · *Monitor* (theo dõi). |

## 2. Xác định bên liên quan

| Nhóm | Stakeholder | Dùng hệ thống |
|---|---|---|
| Trực tiếp (4 vai trò đăng nhập) | Chủ cửa hàng · Quản lý cửa hàng · Thu ngân/Nhân viên bán hàng · Nhân viên kho | Có |
| Gián tiếp | Khách hàng · Nhà cung cấp · Đơn vị vận chuyển | Không — chỉ là dữ liệu hoặc nhận kết quả (hóa đơn, mã vận đơn) |
| Bên trong dự án | Product Owner/BA (bạn) · Người hướng dẫn/hội đồng đánh giá portfolio | Không — ảnh hưởng tới phạm vi và tiêu chí thành công |

Ghi chú: một người có thể có nhiều vai trò (Quản lý vẫn đứng quầy thu ngân). Phân tích dưới đây theo **vai trò**, không theo cá nhân.

## 3. Stakeholder Register

Thang điểm: **Quyền lực (P)** và **Quan tâm (I)** từ 1 (thấp) đến 5 (cao). Ngưỡng chia ô: ≥ 3 là Cao.

| ID | Stakeholder | Loại | Vai trò | Trách nhiệm | Mục tiêu | Nhu cầu với hệ thống | Khó khăn hiện tại (giả định) | P | I | Ô ma trận | Chiến lược tương tác | Nguồn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SH-01 | Chủ cửa hàng (Owner) — persona *Chị Lan* | Trực tiếp | Người ra quyết định, người trả tiền phần mềm | Đặt giá, chính sách lương; duyệt bảng lương; theo dõi lãi/lỗ | Biết số liệu thật mà không cần có mặt; giảm thất thoát; giữ chân nhân viên | Dashboard doanh thu/lợi nhuận; báo cáo doanh số theo NV; duyệt/khóa bảng lương; cảnh báo lệch két, hàng cận hạn | Số liệu rời rạc sổ – Excel – Zalo; không truy được lệch két; tính lương mất 1–2 ngày | 5 | 5 | **Manage Closely** | Phỏng vấn sâu (DOC-06); duyệt BR + chính sách lương; demo prototype mỗi Gate; xin xác nhận trước khi chốt phạm vi | Giả định |
| SH-02 | Quản lý cửa hàng (Manager) — *Anh Huy* | Trực tiếp | Vận hành hằng ngày | Xếp ca, duyệt đơn từ, giao việc, nhập hàng, kiểm kho, chốt công, kiểm tra lệch két | Đủ người mỗi ca; không thiếu hàng; cuối tháng chốt công nhanh | Lưới xếp ca + cảnh báo thiếu người; duyệt chỉnh công; tạo phiếu nhập; giao việc theo tuần | Xếp ca qua Zalo, nhân viên đổi ca tự phát; tổng hợp công thủ công | 4 | 5 | **Manage Closely** | Phỏng vấn; review BPMN To-be QT-04, 05, 07, 08; usability test lưới xếp ca | Giả định |
| SH-03 | Thu ngân / Nhân viên bán hàng (Staff) — *Bạn Vy* | Trực tiếp | Người dùng đông nhất | Chấm công, mở/đóng ca thu ngân, bán hàng, tạo đơn online, làm việc được giao | Chấm công đúng; xem được lương + hoa hồng của mình; bán nhanh | POS nhanh (< 60 giây/đơn); app chấm công dễ; xem thu nhập tạm tính; phiếu lương minh bạch | Không biết hoa hồng tạm tính; tranh cãi giờ công, lệch két | 2 | 5 | **Keep Informed** | Phỏng vấn ngắn (8–10 câu); usability test POS + app; giải thích rõ quy tắc hoa hồng, đi muộn, lệch két (không phạt tiền) | Giả định |
| SH-04 | Nhân viên kho (Warehouse) — *Anh Tân* | Trực tiếp | Người dùng nghiệp vụ kho | Nhận hàng, nhập kho theo lô, đóng gói đơn online, kiểm kê, quản lý tester | Nhập nhanh; không nhầm lô/HSD; không đóng nhầm đơn | Phiếu nhập có lô/HSD; danh sách đơn cần đóng gói; cảnh báo cận hạn; quét mã vạch | Hàng hết hạn phát hiện muộn; tồn trên sổ khác tồn thực | 2 | 4 | **Keep Informed** | Phỏng vấn ngắn; review QT-02, QT-03; test thử phiếu nhập | Giả định |
| SH-05 | Khách hàng | Gián tiếp | Người mua (tại quầy & online) | Thanh toán; cung cấp SĐT/địa chỉ | Thanh toán nhanh; đơn online đúng, đủ, đúng hẹn; được tích điểm | POS nhanh; hóa đơn rõ; không bị báo "hết hàng" sau khi đã chốt | Đơn online bị sót hoặc bán trùng hàng đã hết | 1 | 3 | **Keep Informed** | Không tương tác trực tiếp ở MVP; đại diện qua Chủ + nhân viên; bảo vệ dữ liệu cá nhân (SĐT, địa chỉ) | Giả định |
| SH-06 | Nhà cung cấp | Gián tiếp | Cung cấp hàng | Giao hàng, xuất hóa đơn, cung cấp số lô/HSD | Đối chiếu đơn nhập, thanh toán đúng hạn | Đơn đặt hàng + phiếu nhận ghi rõ SL đặt / thực nhận / hỏng để đối chiếu (D-031) | Đối chiếu công nợ thủ công | 2 | 1 | **Monitor** | Không tham gia; chỉ thu thập mẫu phiếu giao hàng thực tế để thiết kế phiếu nhập | Giả định |
| SH-07 | Đơn vị vận chuyển (GHN, GHTK…) | Gián tiếp | Giao đơn online, thu hộ COD | Giao hàng, trả tiền COD, hoàn hàng | Mã vận đơn, thông tin người nhận chính xác | Mã vận đơn trên đơn; trạng thái giao | Thông tin địa chỉ sai, đối soát COD thủ công | 1 | 1 | **Monitor** | Ngoài phạm vi API ở MVP (ORD-03 là Could); theo dõi định dạng dữ liệu để chuẩn bị giai đoạn 2 | Giả định |
| SH-08 | Product Owner / BA (bạn) | Nội bộ dự án | Chủ dự án | Chốt phạm vi, business rule; duyệt tài liệu, code | Portfolio BA hoàn chỉnh, demo được | — | Thời gian giới hạn, một người làm | 5 | 5 | **Manage Closely** | Tự quản lý qua Master Plan, Decision Log, Gate | Thực tế |
| SH-09 | Người hướng dẫn / Hội đồng đánh giá / Nhà tuyển dụng | Nội bộ dự án | Người đánh giá kết quả | Chấm điểm, phỏng vấn | Thấy năng lực BA rõ ràng, có bằng chứng | Bộ tài liệu nhất quán, demo end-to-end | — | 4 | 2 | **Keep Satisfied** | Báo cáo tại các Gate; giữ tài liệu truy vết (RTM); case study | Giả định |

## 4. Power/Interest Matrix

![Power/Interest Matrix](images/fig-11-power-interest.svg)


<details><summary>Bản chữ (ASCII)</summary>

```
 Quyền lực
   cao │  KEEP SATISFIED           │  MANAGE CLOSELY
       │  SH-09 Người đánh giá     │  SH-01 Chủ cửa hàng
       │                           │  SH-02 Quản lý
       │                           │  SH-08 PO/BA
   ────┼───────────────────────────┼────────────────────────
       │  MONITOR                  │  KEEP INFORMED
       │  SH-06 Nhà cung cấp       │  SH-03 Thu ngân/Bán hàng
       │  SH-07 Đơn vị vận chuyển  │  SH-04 Nhân viên kho
  thấp │                           │  SH-05 Khách hàng
       └───────────────────────────┴────────────────────────
          thấp                Mức quan tâm                cao
```

</details>

Bản vẽ draw.io: [`stakeholder-matrix.drawio`](stakeholder-matrix.drawio).

## 5. Chiến lược tương tác theo ô

| Ô | Stakeholder | Tần suất | Kênh | Nội dung |
|---|---|---|---|---|
| Manage Closely | SH-01, SH-02 | Mỗi tuần trong Tuần 1–4; mỗi Gate sau đó | Phỏng vấn, demo prototype, gửi tài liệu duyệt | BR, chính sách lương, BPMN To-be, prototype |
| Keep Satisfied | SH-09 | Mỗi Gate | Báo cáo tiến độ, demo | Tóm tắt kết quả, rủi ro |
| Keep Informed | SH-03, SH-04, SH-05 | Tuần 1 (phỏng vấn), Tuần 4 (usability test), Tuần 14 (UAT) | Phỏng vấn ngắn, thử giao diện | POS, app chấm công, phiếu lương, phiếu nhập |
| Monitor | SH-06, SH-07 | Khi cần | Thu thập mẫu chứng từ | Phiếu giao hàng, mã vận đơn |

## 6. Điểm cần xác nhận khi phỏng vấn

1. Nhân viên có thực sự quan tâm cao (I = 5) tới việc xem hoa hồng tạm tính không? → DOC-06, câu S-07.
2. Quản lý có quyền quyết định chính sách lương không, hay chỉ Chủ? → ảnh hưởng P của SH-02. DOC-06, câu O-14.
3. Nhân viên kho có tham gia bán hàng không (vai trò chồng lấn)? → DOC-06, câu O-03.

## 7. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 14/12/2026 | Bản đầu: 9 stakeholder, ma trận ban đầu (giả định) |
| v1.0 | 15/12/2026 | Bổ sung hình ma trận Power/Interest (SVG) — nội dung không đổi |
| v1.1 | 16/12/2026 | SH-06: kỳ vọng đối chiếu dựa trên đơn đặt + phiếu nhận (D-031); NCC vẫn không đăng nhập |
