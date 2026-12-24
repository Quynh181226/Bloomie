# UC-19 — Chấm công vào / ra ca

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.1 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Nhân viên (mọi người có ca, gồm cả Quản lý) |
| Actor tham gia | Quản lý (nhận cảnh báo đi muộn) |
| Chức năng | ATT-01, ATT-02 |
| Quy trình | QT-05A (DOC-09), bước C01 → C09 |
| Quy tắc | BR-09 (v1.5), BR-10, BR-17, BR-18, BR-31; ràng buộc C-01 · quyết định D-044 |
| Thiết bị | **Máy chấm công ở quầy** (máy tính cảm ứng chạy bản web toàn màn hình, màn W-03). Không chấm trên điện thoại |

## 1. Mục tiêu

Nhân viên chấm công **tại máy quầy của cửa hàng** bằng mã PIN cá nhân, hệ thống tự tính đi muộn, về sớm và **giờ công theo phút** — thay cho sổ chấm công (PPH-09, PPH-14) — và không phát sinh khoản phạt tiền nào (C-01).

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Tới giờ vào ca / hết ca |
| Tiền điều kiện | Máy quầy đã được Chủ / Quản lý **đăng ký làm máy chấm công** của chi nhánh; nhân viên đã có mã PIN; có **ca được phân** trong lịch đã công bố hôm nay (BR-31) |
| Hậu điều kiện thành công | Lượt vào và ra lưu giờ thực tế, mã máy chấm công, ảnh webcam; tính số phút muộn, về sớm, giờ công; Quản lý / Bloomie biết nhân viên "đã vào ca" (mở ca thu ngân BR-07) |
| Hậu điều kiện thất bại | Không ghi lượt chấm; công không đổi; nhân viên thấy lý do |

## 3. Luồng chính

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Tại máy quầy bấm **Chấm công**, nhập **mã PIN** của mình | Kiểm tra **máy đã đăng ký** + **PIN đúng**; hiện thẻ của người đó: tên, mã nhân viên, chức vụ, nơi làm, ca đã công bố hôm nay, giờ vào, giờ ra (BR-09, D-078) |
| 2 | Xem đúng tên mình, bấm **Vào ca** | Tự chụp **ảnh webcam** (BR-09) |
| 3 | | Kiểm tra không sớm hơn giờ bắt đầu ca **quá 30 phút** (BR-09) |
| 4 | | Ghi giờ vào thực tế. Trễ **quá 5 phút** ân hạn → đánh dấu đi muộn, số phút muộn (BR-10, BR-18). Báo "đã vào ca" |
| 5 | Hết ca: tại máy quầy bấm **Chấm công**, nhập PIN, bấm **Ra ca** | Kiểm tra máy + PIN như bước 1; đã có giờ vào nên hiện nút **Ra ca**; chụp ảnh webcam lúc bấm |
| 6 | | Ghi giờ ra; tính về sớm; **giờ công = từ max(giờ bắt đầu ca, giờ vào) tới min(giờ kết thúc ca, giờ ra)**, theo phút (BR-10) |

*Giờ bắt đầu và kết thúc ca là giờ được xếp của từng người, kể cả ca ngắn 4–8 tiếng (D-053).*

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 4 | Lần đi muộn này là lần thứ **3** trong tháng (cài đặt được) | Gửi cảnh báo Quản lý; **không** tạo khoản trừ (BR-18, C-01) |
| A2 | 6 | Ra sau giờ kết thúc ca, có **làm thêm đã duyệt** | Tính thêm phần làm thêm theo hệ số BR-17 (≥ 150% ngày thường) |
| A3 | 5 | Quên bấm Ra ca | Ca thiếu giờ ra, chưa có giờ công → nhân viên gửi chỉnh công (UC-20), Quản lý duyệt (UC-21) |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Không có ca được phân hôm nay | Từ chối "Bạn không có ca hôm nay"; làm đột xuất thì Quản lý thêm ca vào lịch trước (BR-31, D-038) |
| E2 | Sai PIN | Báo "Mã chưa đúng, bạn nhập lại nhé"; không khóa, không ghi lượt (D-078) |
| E2b | Mở trang chấm công trên điện thoại hoặc máy chưa đăng ký | Không có chức năng chấm công; báo "Chỉ chấm công tại máy quầy của cửa hàng" (D-044) |
| E2c | Webcam lỗi, không chụp được ảnh | **Vẫn ghi lượt**, gắn cờ "thiếu ảnh", báo Quản lý xem lại (D-044) |
| E3 | Bấm Vào ca sớm hơn 30 phút | Từ chối "Chưa tới giờ vào ca" |
| E4 | Ra ca không hợp lệ (sai PIN) | Báo lý do, chưa ghi giờ ra; chấm lại |
| E5 | Bấm Vào ca hai lần | Lượt thứ hai không ghi đè lượt đầu |
| E5b | Nhập nhầm mã, hiện tên người khác | Bấm **Không phải tôi** để nhập lại; không ghi lượt nào |
| E6 | Chấm ra khi ca thu ngân của mình còn mở | Chưa ghi giờ ra. Nhắc đóng két trước, hoặc để Quản lý nhập PIN nhận bàn giao (BR-36, D-054) |

## 6. Ví dụ (ca Sáng 06:45–14:45, ân hạn 5 phút — khớp T05-2, T05-3, T05-7)

| Vào | Ra | Muộn | Về sớm | Giờ công |
|---|---|---|---|---|
| 06:15 | 14:45 | Không | Không | 06:45 → 14:45 = **480 phút** |
| 06:50 | 14:45 | Không (trong ân hạn) | Không | 06:45 → 14:45 = **480 phút** |
| 06:51 | 14:45 | **6 phút** | Không | 06:51 → 14:45 = **474 phút** |
| 06:45 | 14:35 | Không | **10 phút** | 06:45 → 14:35 = **470 phút** |

## 7. Yêu cầu phi chức năng liên quan

Ảnh webcam lưu dạng ảnh nén, chỉ Quản lý / Chủ xem (DOC-16); không thu tọa độ, không theo dõi vị trí nhân viên. Mã PIN lưu dạng băm, không lưu bản rõ. Màn chấm công phải dùng được bằng **cảm ứng**, nút lớn, xong trong khoảng 10 giây. Vì không còn Wi-Fi / GPS, spike T039 không cần nữa (D-044).

**Rủi ro chấm hộ** (biết PIN của người khác): giảm bằng ảnh webcam mỗi lượt, Quản lý xem lại; nhân viên lấy mã PIN mới trên app (M-60).

## 8. Kiểm thử

T05-1 → T05-10, T05-14 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-05-ca-sáng-0830150000-ân-hạn-5-phút-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-ATT-01, US-ATT-02.
