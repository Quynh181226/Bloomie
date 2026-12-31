# Tóm tắt quyết định — Bloomie

> Bản đọc đầu phiên. Bản đầy đủ, có lý do và ảnh hưởng: [DECISION_LOG.md](DECISION_LOG.md). **Hai bản lệch nhau thì theo bản đầy đủ.**
> **Trước khi làm một mảng, tìm và đọc trọn dòng các mã của mảng đó trong DECISION_LOG** (cột Ảnh hưởng cũng có quy tắc), rồi đọc BR, SRS, story liên quan.
> Có quyết định mới: ghi 1 dòng ở DECISION_LOG, thêm 1 dòng ngắn ở đây.
> Tới **D-095** (30/12/2026). Có **hai dòng cùng mã D-043**: phân hệ và hạn chốt.

## Đã bị thay

Mục "một phần" là nhận xét khi đối chiếu các dòng với nhau; cột Trạng thái trong sổ chưa ghi hết.

| Mã cũ | Theo mã mới |
|---|---|
| D-003 lịch 16 tuần | D-043 (hạn chốt) |
| D-030 vẽ tay BPMN | D-036 |
| D-041 checklist chung của ca | D-055 |
| D-077 chọn tên rồi nhập PIN | D-078 |
| D-084 nhân viên tự hoàn tiền | D-085 |
| D-046 màu chủ đạo | D-047 |
| D-050 giờ ca | D-051 (giờ mở cửa 07:00–22:30 vẫn giữ) |
| D-007 hoa hồng đơn online (một phần) | D-066, D-073: đơn website không có hoa hồng |
| D-016 bốn vai trò (một phần) | D-068: còn 3 vai trò |
| D-024 Stitch → Figma (một phần) | D-060: Figma đã chốt là nguồn giao diện |
| D-025 Visual Paradigm AI sinh sơ đồ (một phần) | D-036: sinh file từ đặc tả |
| D-037 QT-07A checklist, D-044 checklist ở máy quầy (một phần) | D-055: việc giao từng người |
| D-057 quy tắc và thời điểm code website | D-073, D-074 |
| D-058 nút Xanh đêm | Dùng màu chủ đạo `#5E6684` (ghi ở cột Trạng thái của D-058) |
| D-063 người duyệt, cách trả tiền hoàn (một phần) | D-085: Quản lý duyệt, luôn chuyển khoản |

## Phạm vi, lịch, cách làm việc

- D-001: quản lý cửa hàng thời trang và mỹ phẩm, trục là ca làm.
- D-002, D-044: web cho quản lý và máy quầy, app điện thoại cho nhân viên. App không bán hàng, không chấm công.
- D-005, D-014: repo là nguồn duy nhất; `_legacy-do-not-touch` chỉ đọc.
- D-015: chỉ PO commit và push.
- D-019: không mở rộng phạm vi theo đối thủ. D-020: Chủ có dashboard rút gọn trên app (RPT-04).
- D-043 (hạn chốt): CP2 31/12, Gate 2 12/01, **nộp 15/01/2027**; Mức 2, 3 sau đó. D-064: riêng 10 story Mức 2 vẫn làm trước Gate 2.
- D-057, D-074: có website cho khách, code đủ trước 15/01. Chạy thử trên Oracle miễn phí, không được thì máy PO kèm Cloudflare.
- D-075: qua Gate 1; kinh nghiệm của PO thay phỏng vấn; việc đưa lên Jira và GitHub Projects rồi giữ một.

## Kiến trúc, công nghệ

- D-004, D-023: Expo, một codebase cho web, iOS, Android.
- D-022, D-045: Java 21, Spring Boot 3, 5 service sau gateway; RabbitMQ qua outbox; PostgreSQL mỗi service một schema; JWT, token máy quầy, PIN (ADR-001 → 005).
- D-043 (phân hệ): 15 phân hệ M01 → M15. Phiếu nhận hàng thuộc Kho; lương cơ bản ở Nhân sự, chính sách lương ở Lương.
- D-089: địa chỉ web tiếng Anh; `/` cho khách, `/pos` máy quầy, `/admin/login` quản trị.

## Vai trò, tài khoản, nhân sự

- D-065: 3 cửa hàng ở Hà Nội và 1 kho tổng chỉ phục vụ website. Không chuyển hàng giữa các nơi. Làm nơi khác thì giờ công tính ở nơi chấm, lương gộp một phiếu.
- D-068: 3 vai trò Chủ, Quản lý, Nhân viên. Nhân viên nào cũng bán, mở và đóng két, nhận hàng, xem tồn.
- D-087: không có bảng chỉnh quyền; cần thì giao việc. Ảnh báo lại do người giao chọn.
- D-070: chỉ Chủ xem lương người khác; Quản lý xin chỉnh công thì Chủ duyệt; ảnh chấm công giữ 60 ngày.
- D-072, D-088: quên mật khẩu dùng mã qua email; đổi mật khẩu phải nhập mật khẩu đang dùng.
- D-079, D-080, D-086: trang Nhân sự chia theo chức vụ, mã NV001; Quản lý thêm Nhân viên ở nơi mình, không thấy mức lương; sửa được họ tên.

## Hàng hóa, kho, mua hàng

- D-011: tester là tồn riêng, không bán, xuất dùng ghi chi phí theo giá vốn.
- D-031, D-035: đặt hàng rồi nhận theo đơn (QT-03A, QT-03B). Cận hạn khi nhận mặc định 60 ngày. Nhận thừa do Quản lý quyết từng lần.
- D-032: lô hết hạn bắt buộc từ chối.
- D-067: giá vốn theo từng đợt nhập, trừ đợt cũ trước; giá nhập một món như nhau ở mọi nơi.
- D-068, D-090: người trong ca nhận hàng và nhập máy là xong, không chờ duyệt; thiếu hoặc hỏng thì sửa số; tìm đơn bằng 3 số cuối.
- D-091: Nhân viên không thấy giá nhập; Quản lý sửa giá sau, có nhật ký.
- D-083: Chủ và Quản lý đều ẩn, hiện được sản phẩm.

## Bán tại quầy, két, đổi trả

- D-006: hoa hồng 100% cho một người tư vấn trên đơn; trả hàng thì giảm hoa hồng trong kỳ, không trừ sang lương công.
- D-034: duyệt giảm giá gắn với giỏ và mức lúc duyệt; giỏ hoặc mức đổi mà vẫn vượt ngưỡng thì nhập PIN Quản lý lại.
- D-048, D-049: W-10 hàng 60%, giỏ 40%; không có nút đóng ca.
- D-061: mỗi đơn một cách trả (tiền mặt, chuyển khoản, thẻ, ví); máy quẹt mô phỏng; hóa đơn có mã vạch.
- D-066: đơn quầy và website chung danh sách, ghi nguồn và nơi bán. Bỏ nhập đơn Facebook, Zalo.
- D-069: đơn chờ giữ hàng, xóa thì nhả ngay; đang đếm két không bán; đếm theo mệnh giá; mất mạng giữ giỏ, không bán; chuyển khoản thì bấm Đã nhận tiền.
- D-078: vào bán hàng chỉ nhập PIN 6 số do máy cấp, không trùng ai, không khóa 15 phút.
- D-040: đã vào ca làm mới mở được ca thu ngân.
- D-054: ca thu ngân còn mở thì chưa ra ca được, trừ khi Quản lý nhập PIN nhận bàn giao; ẩn số dự kiến tới khi đếm xong.
- D-062: để lại két 950.000–1.050.000đ, tờ nhỏ trước; ngoài mức thì Quản lý quyết. W-12 bốn bước.
- D-010, D-012, D-056: két lệch thì ghi lý do rồi đóng ca, không cần PIN Quản lý; mọi khoản thiếu đều mở hồ sơ, thừa cũng kiểm tra; không tự trừ lương; Quản lý chốt sau ở W-14.
- D-063: mua ở quầy đổi ý thì hoàn trong ngày, đổi món trong 7 ngày; mua online 7 ngày từ khi nhận. Tiền hoàn = đã trả − tiền phần giữ lại, tính cả mã giảm và quà.
- D-085: nhân viên kiểm hàng, **Quản lý duyệt** (Quản lý lập thì Chủ duyệt), luôn chuyển khoản, chậm nhất 3 ngày làm việc. Đổi món ngang giá hoặc đắt hơn thì làm ngay.

## Ca làm, chấm công, việc

- D-051, D-052: ca Sáng 06:45–14:45, ca Chiều 14:45–22:45; không có ca Full.
- D-053, D-081: ai có ca cũng đăng ký giờ rảnh thứ Hai → thứ Bảy; bán thời gian 4–8 tiếng mỗi ngày; Quản lý công bố lịch Chủ nhật.
- D-033: công bố lịch thiếu người phải ghi lý do.
- D-092: đổi ca đã công bố thì hỏi trước; người bị đổi báo "Mình không đổi được" một lần; lịch không tự đổi.
- D-044, D-078: chấm công chỉ ở máy quầy đã đăng ký, bằng PIN và ảnh webcam; webcam lỗi vẫn ghi giờ và báo Quản lý.
- D-038: không có ca thì không chấm được. D-039: đã chốt công thì không nhận chỉnh công; lương chưa khóa thì mở lại, đã khóa thì điều chỉnh kỳ sau.
- D-094: ở lại sau ca từ 15 phút mới hiện ở W-74 chờ duyệt làm thêm; không duyệt thì không tính công.
- D-095: kỳ công đã chốt thì Quản lý hoặc Chủ mở lại được, có lý do; gửi và chốt vẫn chỉ Quản lý.
- D-055: Quản lý giao việc cho từng người, đổi lúc nào cũng được; chỉ người được giao tích được; việc dở không trừ lương.

## Lương

- D-008: hệ số làm thêm 150/200/300%, đêm +30%, không thấp hơn luật. *Còn phải đối chiếu văn bản luật.*
- D-009, D-013: đi muộn không phạt tiền, chỉ tính giờ thực tế và chuyên cần; thưởng chuyên cần mặc định tắt.
- D-042: tạm ứng cộng dồn trong tháng ≤ 50% lương theo công tới ngày ứng.
- D-071, D-076: Quản lý tính công trước, nhân viên xem được công lúc nào cũng được và xác nhận, hai bên khớp mới chốt. Bảng lương khóa rồi không mở lại. Bồi thường trừ ≤ 30% mỗi tháng, phần còn lại tự nộp.
- D-073: phụ kiện hoa hồng 3%.
- D-082: đổi mức lương giữa tháng thì áp từ ngày 1 tháng sau; người mới áp ngay từ ngày vào.

## Website

- D-073: chỉ giao tận nơi; phí theo khu vực; chưa trả tiền thì chưa giữ hàng, trả xong mà hết hàng thì hoàn đủ; hủy được trước khi giao; đánh giá hiện ngay; mỗi đơn một mã giảm và một mã freeship; đăng nhập bằng email và mật khẩu; đặt lịch tư vấn da, phối đồ ở 1 trong 3 cửa hàng.
- D-093: Quản lý đặt số khách mỗi giờ hẹn ở W-24, mặc định 1.

## Giao diện

- D-047, D-059, D-060: 9 phối màu, mặc định B2; logo Bloomie do PO thiết kế; Figma page 1 → 8 là bản chốt.

## Tài liệu, nghiên cứu, sơ đồ

- D-017, D-018, D-021: nhận định đối thủ phải có mã EV-xx; không dùng thử đối thủ; không nhận tính năng nào là độc quyền.
- D-026: không tạo bộ mã song song (dùng PPH, PP, GAP, O-/S-/V-, ASIS).
- D-027, D-028, D-029: As-is có 6 sơ đồ, lưu ở `02-discovery/bpmn/as-is/`; đối chiếu két không vẽ As-is.
- D-036, D-037: BPMN sinh từ đặc tả ra `.bpmn` và `.svg`, sửa đặc tả trước; To-be 8 quy trình, 12 sơ đồ.
