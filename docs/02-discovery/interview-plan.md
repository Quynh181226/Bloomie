# DOC-06 — Interview Plan & Questionnaire (Kế hoạch & bộ câu hỏi phỏng vấn)

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | DOC-06 |
| Phiên bản | v1.0 |
| Ngày cập nhật | 14/12/2026 |
| Trạng thái | Nháp — chờ PO duyệt |
| Tình trạng phỏng vấn | **Chưa phỏng vấn được.** Chưa liên hệ được người nào (cập nhật mục 8 khi có lịch hẹn) |
| Đầu ra kế tiếp | DOC-07 Biên bản phỏng vấn + Pain Points (`docs/02-discovery/interview-notes/`) |
| Liên quan | DOC-04 Stakeholder Register, DOC-12 Business Rules v1.2 (mục 6, 7); câu bổ sung V-01 → V-20 ở [validation-questions.md](validation-questions.md) |

> **Nguyên tắc trung thực:** Không dùng AI tạo kết quả phỏng vấn rồi trình bày như dữ liệu thật. Nếu không phỏng vấn được, DOC-07 ghi rõ "Chưa phỏng vấn" và mọi pain point giữ nhãn **Giả định**.

---

## 1. Kiến thức nền

| Khái niệm | Ý nghĩa | Ví dụ |
|---|---|---|
| **Requirement Elicitation** | Khai thác yêu cầu từ người liên quan bằng phỏng vấn, quan sát, khảo sát, workshop, phân tích tài liệu | Phỏng vấn chủ shop, xem sổ chấm công thật |
| **Interview** | Trò chuyện có cấu trúc 1–1 để hiểu cách làm việc thực tế | Bán cấu trúc: có kịch bản nhưng được hỏi sâu |
| **Open-ended Question** | Câu hỏi mở, người trả lời kể bằng lời của họ | "Chị kể lại lần gần nhất bị lệch tiền két?" |
| **Closed-ended Question** | Câu hỏi đóng, trả lời có/không hoặc chọn số | "Shop có mấy máy tính tiền?" |
| **Leading Question** | Câu hỏi dẫn dắt, gợi ý sẵn câu trả lời → **tránh** | ❌ "Chị có thấy chấm công bằng app tiện hơn không?" → ✅ "Hiện chị chấm công thế nào? Khó ở đâu?" |
| **Pain Point** | Vấn đề cụ thể gây mất thời gian, tiền hoặc gây tranh cãi trong cách làm hiện tại | "Mất 2 ngày cuối tháng để tính lương bằng Excel" |

**Kỹ thuật dùng trong buổi phỏng vấn:**
- Hỏi về **lần gần nhất** ("Lần gần nhất… chuyện gì xảy ra?") thay vì hỏi chung chung → có câu chuyện thật, có số liệu.
- Hỏi về **cách đang làm**, không hỏi "có muốn tính năng X không".
- Hỏi đào sâu: "Vì sao?", "Sau đó thì sao?", "Mất bao lâu?", "Ai làm?".
- Xin xem **chứng từ thật** (sổ chấm công, file Excel lương, phiếu nhập) nếu được phép — che thông tin cá nhân.

---

## 2. Mục tiêu phỏng vấn

| # | Mục tiêu | Kiểm chứng giả định / BR |
|---|---|---|
| MT-1 | Hiểu quy trình **thực tế** (As-is): bán tại quầy, đơn online, nhập kho, xếp ca, chấm công, đóng ca, tính lương | Đầu vào cho DOC-08 BPMN As-is |
| MT-2 | Xác định và đo lường **pain point** (mất bao lâu, bao nhiêu tiền, bao lần/tháng) | Mục tiêu đo được trong PROJECT_CONTEXT |
| MT-3 | Kiểm chứng 6 quyết định mới (hoa hồng tại quầy, online, ngày lễ, đi muộn, lệch két, tester) | D-006 → D-011, BR-11, 16–22 |
| MT-4 | Kiểm chứng giả định A-01 → A-07 và câu hỏi mở OQ-01 → OQ-03 | DOC-12 mục 6, 7 |
| MT-5 | Hiểu thói quen thiết bị và mức sẵn sàng dùng app của nhân viên | ATT-01, NFR-08; DOC-05 Persona |

## 3. Đối tượng

| Nhóm | Hồ sơ mong muốn | Số người | Stakeholder |
|---|---|---|---|
| Chủ cửa hàng | Chủ shop thời trang và/hoặc mỹ phẩm, 1–3 cửa hàng, có bán Facebook/Zalo, ≥ 4 nhân viên | 1–2 | SH-01 (và SH-02 nếu chủ kiêm quản lý) |
| Nhân viên | Thu ngân/bán hàng (ưu tiên part-time) hoặc nhân viên kho của shop tương tự | 1–2 | SH-03, SH-04 |

**Nguồn tìm người:** người quen làm/chủ shop; shop thời trang–mỹ phẩm gần nhà; nhóm Facebook chủ shop online; bạn bè đang làm part-time bán hàng.

## 4. Hình thức và thời lượng

| Hạng mục | Chủ cửa hàng | Nhân viên |
|---|---|---|
| Phương pháp | Phỏng vấn 1–1, bán cấu trúc | Phỏng vấn 1–1, bán cấu trúc |
| Thời lượng | 45–60 phút | 20–30 phút |
| Hình thức | Trực tiếp tại shop (ưu tiên — quan sát được quầy) hoặc gọi video | Trực tiếp hoặc gọi điện ngoài giờ làm |
| Ghi nhận | Ghi chép theo mẫu mục 7; ghi âm **chỉ khi được đồng ý** | Như trên |
| Thời điểm | Ngoài giờ cao điểm (sáng 9–11h ngày thường) | Ngoài ca làm |
| Bảo mật | Ẩn danh trong tài liệu (Chủ shop A, Nhân viên B); không ghi tên shop, SĐT, lương cá nhân cụ thể | |

## 5. Kịch bản buổi phỏng vấn (chủ cửa hàng, 60 phút)

![Quy trình và kịch bản phỏng vấn 60 phút](images/fig-12-interview-process.svg)


| Phút | Phần | Nội dung |
|---|---|---|
| 0–5 | Mở đầu | Cảm ơn; giới thiệu: "Em đang làm dự án học tập về phần mềm quản lý cửa hàng, muốn hiểu cách anh/chị đang làm thực tế. Không có câu trả lời đúng/sai, em không bán gì." Xin phép ghi âm. Cam kết ẩn danh. |
| 5–10 | Khởi động | Phần A (O-01 → O-03) |
| 10–25 | Bán hàng & kho | Phần B, C (O-04 → O-08) |
| 25–45 | Nhân sự, ca, lương | Phần D (O-09 → O-14) |
| 45–52 | Tiền & công cụ | Phần E (O-15 → O-17) |
| 52–58 | Ưu tiên | Phần F (O-18 → O-20) |
| 58–60 | Kết thúc | Tóm tắt 3 ý chính nghe được để người được phỏng vấn xác nhận; hỏi có thể liên hệ lại/giới thiệu nhân viên; cảm ơn |

Nếu thiếu thời gian: ưu tiên các câu đánh dấu ⭐.

## 6. Bộ câu hỏi

Loại: **M** = mở · **Đ** = đóng. Cột "Kiểm chứng" trỏ tới giả định/BR trong DOC-12.

### 6.1 Chủ cửa hàng (20 câu)

**A. Tổng quan cửa hàng**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-01 | Anh/chị kể giúp em về cửa hàng: mở được bao lâu, bán những nhóm hàng nào, thời trang và mỹ phẩm chiếm khoảng bao nhiêu phần doanh thu? | M | Bao nhiêu nhân viên, toàn thời gian/bán thời gian? | Bối cảnh |
| O-02 | Cửa hàng có mấy điểm bán, mấy máy tính tiền và mấy chỗ để hàng (kho)? Có dự định mở thêm không? | Đ | | A-04 |
| O-03 | Mỗi người trong cửa hàng phụ trách những việc gì? Có ai kiêm nhiều việc không (ví dụ kho kiêm bán, quản lý kiêm thu ngân)? | M | | Vai trò, DOC-04 |

**B. Bán hàng**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-04 ⭐ | Anh/chị kể lại hôm qua (hoặc ngày bán gần nhất) từ lúc khách vào tới lúc thu tiền xong: ai làm gì, ghi lại ở đâu? | M | Lúc đông khách thì khác thế nào? | QT-01, BPMN As-is |
| O-05 ⭐ | Một đơn Facebook/Zalo đi từ lúc khách nhắn tới lúc giao xong như thế nào? Lần gần nhất bị sót đơn hoặc bán trùng hàng đã hết là khi nào, chuyện gì xảy ra? | M | Mất bao nhiêu đơn/tháng? Xử lý với khách thế nào? | QT-02, BR-06 |
| O-06 ⭐ | Với mỹ phẩm, anh/chị theo dõi hạn sử dụng thế nào? Hàng tester (mẫu thử) được lấy từ đâu và ghi chép ra sao? Lần gần nhất phát hiện hàng hết hạn trong kho? | M | Giá trị hàng hết hạn/tester mỗi tháng khoảng bao nhiêu? | BR-03, BR-04, BR-21, A-07 |
| O-07 | Giá bán tại quầy và online có khác nhau không? Phí ship ai trả? Nhân viên được giảm giá tối đa bao nhiêu, vượt thì ai duyệt? | M | | A-01, BR-08 |

**C. Kho**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-08 | Khi nhà cung cấp giao hàng, cửa hàng kiểm và ghi nhận thế nào? Kiểm kê bao lâu một lần, lần gần nhất lệch bao nhiêu và xử lý ra sao? | M | Có ghi số lô/HSD không? | QT-03, BR-02 |

**D. Nhân sự, ca làm, chấm công, lương**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-09 ⭐ | Hiện ai xếp ca, xếp bằng cách nào, nhân viên biết lịch qua đâu? Khi nhân viên muốn đổi ca thì làm sao? Chấm công bằng gì? | M | Mất bao lâu mỗi tuần để xếp ca? | QT-04, QT-05 |
| O-10 ⭐ | Hoa hồng bán hàng đang tính thế nào? Khi hai người cùng tư vấn một khách, hoặc với đơn online, ai được tính? Đã bao giờ có tranh cãi về hoa hồng chưa? | M | Kể lần tranh cãi gần nhất | BR-11, BR-16, A-05, OQ-03 |
| O-11 | Cửa hàng mở/đóng cửa lúc mấy giờ? Có ca nào sau 22h không? Ngày lễ, Tết có mở cửa không, nhân viên đi làm hôm đó được trả thế nào? | M | Nhân viên nghỉ lễ có được trả lương không? | BR-17, A-06, OQ-01 |
| O-12 | Mỗi nhóm nhân viên được trả lương theo giờ, theo ngày hay theo tháng? Có phụ cấp, thưởng chuyên cần, cho tạm ứng không? | M | Tạm ứng tối đa bao nhiêu? | A-02, BR-13, BR-19, OQ-02 |
| O-13 | Cửa hàng có đóng BHXH và khấu trừ thuế TNCN cho nhân viên không? | Đ | | A-03 |
| O-14 | Ai là người quyết định mức lương, hoa hồng? Khi nhân viên đi muộn thì hiện cửa hàng xử lý thế nào? | M | | DOC-04 (P của SH-02), BR-18 |

**E. Tiền và công cụ**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-15 ⭐ | Cuối ca hoặc cuối ngày, tiền trong két được đếm và đối chiếu thế nào? Lần gần nhất bị lệch là bao nhiêu, ai chịu trách nhiệm, xử lý ra sao? | M | Có biết lệch ở ca nào không? | BR-15, BR-20 |
| O-16 ⭐ | Cuối tháng tính lương mất bao lâu, dùng công cụ gì? Bước nào mất thời gian hoặc hay sai nhất? | M | Có nhân viên nào thắc mắc lương chưa? | Mục tiêu "< 1 giờ/tháng" |
| O-17 | Cửa hàng đã từng dùng phần mềm nào (KiotViet, Sapo, MISA, Excel…)? Điều gì giữ anh/chị tiếp tục dùng hoặc khiến anh/chị bỏ? | M | | DOC-02, DOC-03 |

**F. Ưu tiên và kết thúc**

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| O-18 ⭐ | Trong tất cả những việc mình vừa nói, việc nào tốn thời gian hoặc gây đau đầu nhất cho anh/chị? Vì sao? | M | | Ưu tiên pain point |
| O-19 | Những con số nào anh/chị xem hằng ngày hoặc hằng tuần? Đang xem ở đâu? | M | | RPT-01, RPT-02 |
| O-20 | Còn điều gì em chưa hỏi mà anh/chị thấy quan trọng không? Anh/chị có thể giới thiệu em nói chuyện với một bạn nhân viên không? | M | | Tuyển người phỏng vấn tiếp |

### 6.2 Nhân viên (10 câu)

| Mã | Câu hỏi | Loại | Hỏi đào sâu | Kiểm chứng |
|---|---|---|---|---|
| S-01 ⭐ | Bạn kể giúp mình một ca làm bình thường gần nhất, từ lúc đến cửa hàng đến lúc về? | M | | QT-05 → QT-07 |
| S-02 | Bạn nhận lịch ca bằng cách nào? Khi bận muốn đổi ca thì bạn làm gì? | M | Bao lâu trước thì biết lịch? | QT-04, SHF-03, SHF-04 |
| S-03 ⭐ | Bạn chấm công bằng cách nào? Có lần nào quên chấm hoặc bị tính sai giờ không, xử lý ra sao? | M | | ATT-01, ATT-03 |
| S-04 | Khi bán tại quầy, ai được ghi là người bán? Có lúc nào nhiều người cùng tư vấn một khách không, khi đó tính thế nào? | M | | BR-11, A-05 |
| S-05 | Khi tính tiền, thao tác nào mất thời gian nhất? Lúc đông khách thì sao? | M | Một đơn mất khoảng bao lâu? | NFR-01, mục tiêu < 60 giây |
| S-06 ⭐ | Bạn nhận và giao lại két tiền thế nào? Lần gần nhất bị lệch tiền là chuyện gì? | M | Ai chịu, xử lý ra sao? | BR-15, BR-20 |
| S-07 ⭐ | Bạn biết lương và hoa hồng của mình bằng cách nào, vào lúc nào? Đã bao giờ thấy sai chưa? | M | | PAY-04, DOC-04 (I của SH-03) |
| S-08 | Các việc trong ca như mở cửa, dọn kệ, kiểm hàng được giao cho bạn bằng cách nào? | M | | QT-07, TSK-01 |
| S-09 | Bạn đang dùng điện thoại Android hay iPhone? Điện thoại có thường bật định vị/wifi khi đi làm không? | Đ | | NFR-08, BR-09 |
| S-10 | Nếu được thay đổi một điều trong cách làm việc ở cửa hàng, bạn sẽ đổi điều gì? | M | Vì sao? | Ưu tiên pain point |

**Câu đã loại vì dẫn dắt (ghi lại để học):**
- ❌ "Chị có muốn phần mềm tự tính lương không?" → ai cũng trả lời "có", không cho thông tin.
- ❌ "Chấm công bằng app có tiện hơn sổ không?" → gợi ý sẵn đáp án.
- ❌ "Phạt đi muộn bao nhiêu thì hợp lý?" → mặc định có phạt tiền (trái DOC-12, C-01).

---

## 7. Mẫu ghi nhận phỏng vấn

Mỗi buổi lưu thành 1 file: `docs/02-discovery/interview-notes/INT-0x_<vai-tro>_<ddmmyyyy>.md`.

```markdown
# INT-0x — Biên bản phỏng vấn

| Thuộc tính | Giá trị |
|---|---|
| Mã | INT-0x |
| Ngày, giờ | dd/mm/yyyy, hh:mm–hh:mm |
| Người được phỏng vấn | (ẩn danh) Chủ shop A / Nhân viên B |
| Hồ sơ | Loại shop, số nhân viên, số năm, kênh bán |
| Hình thức | Trực tiếp / Video / Điện thoại |
| Ghi âm | Có (đã xin phép) / Không |
| Người phỏng vấn | |

## Câu trả lời
| Mã câu | Trả lời (ghi gần nguyên văn) | Số liệu/ví dụ cụ thể | Ghi chú quan sát |
|---|---|---|---|
| O-01 | | | |

## Pain Points
| Mã | Pain point | Bằng chứng (câu nói / số liệu) | Tần suất | Mức ảnh hưởng (1–5) | Chức năng xử lý |
|---|---|---|---|---|---|
| PP-01 | | | | | |

## Kết quả kiểm chứng
| Giả định / BR | Xác nhận / Bác bỏ / Chưa rõ | Bằng chứng |
|---|---|---|
| A-01 | | |

## Điều bất ngờ / chưa có trong phạm vi
-

## Việc cần làm sau phỏng vấn
- [ ] Cập nhật DOC-12, DOC-04, DECISION_LOG nếu có thay đổi
```

## 8. Cách tổng hợp Pain Points (đầu vào DOC-07)

1. **Gom thẻ:** mỗi pain point ghi 1 dòng, kèm mã phỏng vấn và câu nói làm bằng chứng.
2. **Nhóm theo quy trình:** Bán hàng · Đơn online · Kho · Ca/chấm công · Thu ngân · Lương · Báo cáo (affinity mapping).
3. **Chấm điểm:** *Tần suất* (1 = vài tháng/lần … 5 = hằng ngày) × *Mức ảnh hưởng* (1 = phiền … 5 = mất tiền/mất nhân viên) → điểm ưu tiên.
4. **Gắn chức năng:** mỗi pain point → mã chức năng (POS-xx, ATT-xx, PAY-xx…). Pain point không gắn được chức năng nào → xem xét bổ sung phạm vi hoặc ghi "Ngoài phạm vi".
5. **Gắn nhãn nguồn:** *Thực tế (INT-0x)* hoặc *Giả định*. Không trộn lẫn.
6. **Cập nhật:** giả định được xác nhận/bác bỏ → DOC-12 mục 6; quyết định thay đổi → DECISION_LOG.

## 9. Kế hoạch liên hệ

| # | Người cần liên hệ | Nhóm | Kênh | Ngày liên hệ | Lịch hẹn | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | *(điền)* | Chủ shop | | | Mục tiêu: 16/12 (Thứ 4) | ⬜ Chưa liên hệ |
| 2 | *(điền)* | Nhân viên | | | Trong tuần 1 | ⬜ Chưa liên hệ |

Dự phòng: không hẹn được trước 16/12 → dời sang Thứ 6–Thứ 7 (18–19/12), làm BPMN As-is trước theo giả định (Master Plan mục 9).

**Tin nhắn mẫu (bạn tự gửi, chỉnh cho tự nhiên):**

> Chào anh/chị, em là [tên], đang làm dự án học tập về phần mềm quản lý cho cửa hàng thời trang – mỹ phẩm. Em muốn xin khoảng 45 phút để nghe anh/chị chia sẻ cách cửa hàng đang quản lý bán hàng, ca làm và tính lương — em không bán sản phẩm gì, thông tin sẽ được ẩn danh. Anh/chị có thể dành thời gian vào [ngày/giờ] hoặc thời điểm nào thuận tiện không ạ? Em cảm ơn ạ!

## 10. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v1.0 | 14/12/2026 | Bản đầu: mục tiêu, kịch bản, 20 câu chủ shop, 10 câu nhân viên, mẫu ghi nhận, cách tổng hợp pain point |
| v1.0 | 15/12/2026 | Bổ sung hình quy trình phỏng vấn (SVG) — nội dung không đổi |
