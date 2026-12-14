# AGRICOOP – PROBLEM STATEMENT

> **Phát biểu vấn đề – Vì sao cần xây dựng AgriCoop?**

| Thuộc tính | Giá trị |
|---|---|
| **Document ID** | AC-DOC-002 |
| **Tên tài liệu** | Problem Statement – AgriCoop |
| **Phiên bản** | v0.2 – Revised Draft |
| **Ngày cập nhật** | 10/12/2026 |
| **Người soạn** | Business Analyst |
| **Trạng thái** | Draft – **Hypothesis Pending Validation** |
| **Tài liệu liên quan** | AC-DOC-001 · AC-DOC-003 |

---

## Lịch sử phiên bản

| Phiên bản | Ngày | Người thực hiện | Nội dung thay đổi |
|---|---|---|---|
| v0.1 | 09/12/2026 | BA | Bản nháp đầu tiên (nông dân tự ghi chép, tự báo sự cố) |
| **v0.2** | 10/12/2026 | BA | Chuyển sang mô hình HTX-trung tâm: viết lại As-Is (mục 3), BP-02, BP-04; **thêm BP-07, BP-08**; thêm RC-06→RC-07; cập nhật ưu tiên, giải pháp, xác minh |

## Quy ước

| Nhãn | Ý nghĩa |
|---|---|
| **[QĐ]** | Quyết định dự án đã chốt |
| **[GĐ]** | Giả định chưa xác minh – `ASM-xx` (AC-DOC-003 §10) |
| **[CXĐ]** | Câu hỏi mở – `OQ-xx` (AC-DOC-001 §11) |

> ⚠️ **Toàn bộ vấn đề, nguyên nhân, tác động trong tài liệu là GIẢ THUYẾT**, chưa có phỏng vấn hay số liệu thực tế.

**Project Overview** trả lời *"Dự án là gì?"* – **Problem Statement** trả lời *"Vấn đề nào khiến cần dự án này?"*.

---

## 1. Phát biểu vấn đề tổng quát

| Thành phần | Nội dung |
|---|---|
| **Vấn đề** | HTX quản lý dữ liệu sản xuất (thành viên, vùng trồng, mùa vụ, canh tác, sự cố, chi phí, thu hoạch) qua nhiều kênh rời rạc, thủ công; thông tin từ nông dân đến HTX qua điện thoại / Zalo / gặp trực tiếp và không được ghi nhận có hệ thống **[GĐ – ASM-01, ASM-13]** |
| **Ảnh hưởng đến** | Ban quản lý, nhân viên HTX, cán bộ kỹ thuật, chuyên gia, nông dân |
| **Tác động** | Khó theo dõi tiến độ, chậm xử lý sự cố, không biết dữ liệu do ai cung cấp / nhập / đúng sai, không tổng hợp được chi phí – sản lượng |
| **Giải pháp thành công sẽ** | Cho nhân viên HTX một nơi tiếp nhận và nhập liệu thay nông dân, có truy vết nguồn và phân quyền; chuẩn hóa quy trình canh tác – sự cố – tư vấn; cung cấp báo cáo hiệu quả mùa vụ |

---

## 2. Bối cảnh

### 2.1. Mô hình mô phỏng [QĐ]

- Nhiều HTX tại **ba miền**; mỗi HTX khoảng **200–500 hộ**; cây trồng **đa dạng**.
- **Mô hình vận hành:** HTX trung tâm, nhân viên HTX vận hành, nông dân cung cấp thông tin (không bắt buộc tài khoản).

### 2.2. Trục dữ liệu nghiệp vụ

```
Thành viên ─┬─ Vùng trồng/Thửa ─┬─ Mùa vụ (cây + giống + thời gian)
            │                   │      ├─ Kế hoạch & công việc
            │                   │      ├─ Nhật ký canh tác
            │                   │      ├─ Sự cố → Tư vấn kỹ thuật
            │                   │      ├─ Chi phí
            │                   │      └─ Thu hoạch
            └─ Tổ/đội sản xuất  └─ Cán bộ kỹ thuật phụ trách
```

Mỗi bản ghi ở trục trên có thêm **ba vai trò dữ liệu**: *người cung cấp* (thường là nông dân), *người nhập* (nhân viên HTX), *người xác minh* (cán bộ kỹ thuật, nếu cần). **[GĐ – ASM-03, ASM-13]**

### 2.3. Bối cảnh đặc thù

| Yếu tố | Ảnh hưởng thiết kế | Trạng thái |
|---|---|---|
| Khác biệt vùng miền | Danh mục cây trồng, mùa vụ cấu hình theo HTX | [GĐ – ASM-04] |
| Kỹ năng số của nông dân không đồng đều | **Lý do chọn mô hình nhân viên nhập liệu**, giảm yêu cầu với nông dân | [GĐ – ASM-06] |
| Internet ngoài đồng không ổn định | Nhân viên nhập tại văn phòng HTX / sau khi tiếp nhận | [GĐ – ASM-07] |
| Nhiều HTX dùng chung nền tảng | Cách ly dữ liệu bắt buộc | [QĐ] |
| Nhân viên HTX có thể quá tải nhập liệu | Cần thiết kế nhập nhanh, xác minh có chọn lọc | [GĐ – ASM-15] |

---

## 3. Quy trình hiện tại (As-Is – giả định)

> **[GĐ – ASM-02, ASM-13]** Dựng từ hiểu biết chung, cần xác nhận W2.

### 3.1. Luồng tổng quát

```mermaid
flowchart LR
    A[1. Ban quản lý lập kế hoạch<br/>Giấy / Excel] --> B[2. Phổ biến cho hộ<br/>Họp tổ, Zalo, điện thoại]
    B --> C[3. Nông dân canh tác<br/>Ghi nhớ / sổ tay cá nhân]
    C --> D[4. Nông dân báo thông tin<br/>Điện thoại, Zalo, gặp trực tiếp]
    D --> E[5. Nhân viên HTX / kỹ thuật tiếp nhận<br/>Ghi sổ, Excel, hoặc nhớ]
    E --> F{Có sự cố?}
    F -- Có --> G[6. Kỹ thuật kiểm tra, tư vấn<br/>Có thể hỏi chuyên gia]
    G --> C
    F -- Không --> H[7. Thu hoạch, ghi sản lượng]
    H --> I[8. Ban quản lý tổng hợp báo cáo<br/>Thủ công, Excel]
```

### 3.2. Chi tiết và điểm đau giả định

| Bước | Ai làm | Cách làm hiện tại (giả định) | Điểm đau giả định | Liên quan |
|---|---|---|---|---|
| 1. Lập kế hoạch | Ban quản lý | Họp, giấy / Excel | Không gắn từng hộ / thửa | BP-03 |
| 2. Phổ biến | Ban quản lý, tổ trưởng | Họp tổ, Zalo, điện thoại | Không biết hộ nào đã nhận | BP-03 |
| 3. Canh tác | Nông dân | Làm theo kinh nghiệm, ít ghi chép | Thiếu dữ liệu canh tác | BP-02 |
| 4. Báo thông tin | Nông dân | Gọi điện / Zalo / gặp trực tiếp, nhiều đầu mối | Thông tin đến nhiều người, không ai chịu trách nhiệm ghi | BP-04, BP-07, BP-08 |
| 5. Tiếp nhận & ghi nhận | Nhân viên HTX / kỹ thuật | Ghi tay, Excel riêng, hoặc nhớ | Mỗi người một cách; mất / sai thông tin; không biết nguồn | BP-01, BP-02, BP-07 |
| 6. Kiểm tra & tư vấn | Kỹ thuật, chuyên gia | Đến thực địa, tư vấn miệng | Không lưu lịch sử | BP-04 |
| 7. Thu hoạch | Nông dân, HTX | Ghi giấy / Excel | Không gắn với chi phí, mùa vụ | BP-05 |
| 8. Báo cáo | Ban quản lý | Gom từ nhiều nguồn, nhập lại | Tốn thời gian, sai lệch | BP-01, BP-06 |

---

## 4. Các vấn đề hiện tại

> Cấu trúc: Mô tả → Nguyên nhân giả định → Tác động → Nhu cầu → Cách xác minh.

### BP-01 – Dữ liệu sản xuất phân tán
**Mô tả:** Thông tin thành viên, vùng trồng, mùa vụ, sản xuất nằm ở nhiều nơi. **[GĐ]**
**Nguyên nhân:** Chưa có CSDL tập trung; mỗi người một công cụ; chưa thống nhất cấu trúc (tên hộ, mã thửa, đơn vị diện tích).
**Tác động:** Khó tra cứu; trùng lặp / thiếu / mâu thuẫn; không có bức tranh toàn HTX.
**Nhu cầu:** Một nguồn dữ liệu duy nhất, chuẩn hóa, phân quyền.
**Xác minh:** Thu biểu mẫu, file Excel; hỏi "muốn biết hộ X trồng gì, ở thửa nào thì tra ở đâu?".

### BP-02 – Hoạt động canh tác không được ghi nhận đầy đủ, đồng nhất *(viết lại)*
**Mô tả:** Việc bón phân, tưới, phun thuốc, dùng vật tư xảy ra ở từng hộ nhưng **không có quy trình thống nhất để HTX thu nhận và ghi lại**. **[GĐ]**
**Nguyên nhân:** Không có mẫu chuẩn; nông dân ít ghi chép; HTX chưa có đầu mối và công cụ ghi nhận thay nông dân.
**Tác động:** Không truy vết quá trình canh tác khi có sự cố; không đáp ứng truy xuất nguồn gốc nếu cần **[CXĐ – OQ-05]**; thiếu dữ liệu phân tích.
**Nhu cầu:** Nhân viên HTX ghi nhật ký canh tác thay nông dân theo mẫu chuẩn, gắn với mùa vụ và thửa.
**Xác minh:** Hỏi nhân viên / nông dân: thông tin canh tác đến HTX bằng cách nào, ai ghi, ghi ở đâu **[OQ-09]**.

### BP-03 – Khó theo dõi kế hoạch và tiến độ
**Mô tả:** Ban quản lý khó biết hộ nào đã thực hiện công việc đến đâu. **[GĐ]**
**Nguyên nhân:** Kế hoạch không chia thành công việc cho từng hộ / thửa; không có cập nhật trạng thái; thông tin truyền miệng.
**Tác động:** Không phát hiện sớm chậm tiến độ; khó điều phối kỹ thuật; mùa vụ lệch.
**Nhu cầu:** Kế hoạch → công việc → trạng thái (do nhân viên cập nhật dựa trên thông tin từ hộ / kiểm tra thực địa) → nhắc việc.
**Xác minh:** Hỏi 5W1H (mục 8).

### BP-04 – Tiếp nhận và xử lý sự cố, tư vấn chưa chuẩn hóa *(viết lại)*
**Mô tả:** Nông dân báo sự cố qua nhiều kênh và nhiều đầu mối; **chưa có quy trình HTX tiếp nhận, lập hồ sơ, phân công, theo dõi**. **[GĐ]**
**Nguyên nhân:** Nhiều kênh báo; không có hồ sơ sự cố tập trung; không rõ ai chịu trách nhiệm; lịch sử tư vấn không lưu.
**Tác động:** Sự cố bỏ sót / xử lý chậm → lan rộng; không đánh giá được hỗ trợ kỹ thuật; mất tri thức.
**Nhu cầu:** Nhân viên HTX lập hồ sơ sự cố thay nông dân → phân công kỹ thuật → tư vấn → đóng sự cố; kho tri thức.
**Xác minh:** Phỏng vấn nhân viên và kỹ thuật; số sự cố / tháng cao điểm **[CXĐ]**.

### BP-05 – Khó tổng hợp chi phí và thu hoạch
**Mô tả:** Chi phí và sản lượng không tổng hợp theo vùng trồng, mùa vụ. **[GĐ]**
**Nguyên nhân:** Ghi nhận không thống nhất; chi phí không gắn mùa vụ / thửa; thu hoạch và chi phí ở hai nơi.
**Tác động:** Không tính giá thành / ha; khó so sánh mùa vụ, giống.
**Nhu cầu:** Ghi nhận, phân loại chi phí theo mùa vụ; ghi nhận thu hoạch; tổng hợp.
**Xác minh:** Hỏi cách HTX tính chi phí; ranh giới chi phí sản xuất vs kế toán **[CXĐ]**.

### BP-06 – Thiếu thông tin tổng hợp hỗ trợ ra quyết định
**Mô tả:** Thiếu báo cáo, chỉ số để đánh giá. **[GĐ]**
**Nguyên nhân:** Hệ quả BP-01→BP-05; chưa có KPI; chưa có trực quan hóa.
**Tác động:** Khó so sánh năng suất; khó phát hiện bất thường; quyết định theo kinh nghiệm.
**Nhu cầu:** Báo cáo, dashboard, phân tích; về sau AI hỗ trợ.
**Xác minh:** "Cuối vụ cần báo cáo gì, cho ai, mất bao lâu?" **[OQ-01]**.

### BP-07 – Thiếu truy vết nguồn dữ liệu và trách nhiệm *(mới)*
**Mô tả:** Khi nhân viên nhập thay nông dân, **không rõ thông tin do ai cung cấp, ai nhập, khi nào, ai xác minh, đã sửa gì**. **[GĐ]**
**Nguyên nhân:** Thông tin qua nhiều tầng trung gian; không có quy tắc phân trách nhiệm; không lưu lịch sử chỉnh sửa.
**Tác động:** Dữ liệu sai không biết sửa ở đâu, hỏi ai; khó tin cậy báo cáo, dashboard, AI; tranh chấp trách nhiệm.
**Nhu cầu:** Mỗi bản ghi lưu người cung cấp, kênh cung cấp, người nhập, người xác minh (nếu có), thời gian và lịch sử thay đổi.
**Xác minh:** Hỏi hiện tại khi số liệu sai thì truy ngược thế nào **[OQ-08, OQ-09]**.

### BP-08 – Gánh nặng nhập liệu và rào cản tiếp cận công nghệ *(mới)*
**Mô tả:** Nông dân có thể khó tự dùng phần mềm; chuyển việc ghi nhận sang HTX làm **tăng khối lượng công việc cho nhân viên HTX**. **[GĐ]**
**Nguyên nhân:** Kỹ năng số không đồng đều, thiết bị / Internet hạn chế **[ASM-06, ASM-07]**; 200–500 hộ/HTX nhưng số nhân viên có thể ít **[ASM-15]**.
**Tác động:** Nhập chậm, dồn việc, bỏ sót; nhân viên quá tải; dữ liệu không kịp thời; nếu bắt xác minh mọi bản ghi sẽ tăng thêm tải.
**Nhu cầu:** Giao diện nhập nhanh (mẫu, giá trị mặc định, nhập hàng loạt, tìm hộ / thửa nhanh); xác minh có chọn lọc.
**Xác minh:** Số nhân viên, số hộ / nhân viên, thời gian rảnh dành cho nhập liệu **[OQ-06]**.

---

## 5. Ưu tiên vấn đề (giả định)

> Điểm 1–5: Tác động, Tần suất, Mức nền tảng cho vấn đề khác. Là **ước lượng của BA**, chấm lại sau khảo sát.

| Mã | Vấn đề | Tác động | Tần suất | Nền tảng | Tổng | Ưu tiên |
|---|---|---|---|---|---|---|
| BP-01 | Dữ liệu phân tán | 4 | 5 | 5 | **14** | P1 |
| BP-04 | Sự cố & tư vấn chưa chuẩn hóa | 5 | 4 | 3 | **12** | P1 |
| BP-07 | Thiếu truy vết nguồn & trách nhiệm | 4 | 4 | 4 | **12** | P1 |
| BP-08 | Gánh nặng nhập liệu & rào cản công nghệ | 4 | 5 | 3 | **12** | P1 |
| BP-03 | Khó theo dõi tiến độ | 4 | 4 | 3 | **11** | P1 |
| BP-02 | Canh tác không được ghi nhận | 3 | 5 | 3 | **11** | P1 |
| BP-05 | Khó tổng hợp chi phí & thu hoạch | 4 | 2 | 2 | **8** | P2 |
| BP-06 | Thiếu dữ liệu ra quyết định | 4 | 2 | 1 | **7** | P2 |

**Nhận xét:** BP-01 là vấn đề gốc. BP-07, BP-08 là vấn đề **phát sinh từ chính mô hình mới** và quyết định thiết kế UX / dữ liệu / phân quyền; nếu bỏ qua, nhân viên HTX sẽ là điểm nghẽn.

```mermaid
flowchart TD
    BP01[BP-01 Dữ liệu phân tán] --> BP02[BP-02 Canh tác không ghi nhận]
    BP01 --> BP03[BP-03 Khó theo dõi tiến độ]
    BP01 --> BP04[BP-04 Sự cố chưa chuẩn hóa]
    BP08[BP-08 Gánh nặng nhập liệu] --> BP02
    BP08 --> BP07[BP-07 Thiếu truy vết nguồn]
    BP07 --> BP06[BP-06 Thiếu dữ liệu ra quyết định]
    BP02 --> BP05[BP-05 Chi phí - thu hoạch]
    BP03 --> BP06
    BP04 --> BP06
    BP05 --> BP06
```

---

## 6. Tác động kinh doanh

| Đối tượng | Tác động | Vấn đề |
|---|---|---|
| Ban quản lý | Khó tổng hợp, điều phối; quyết định thiếu căn cứ | BP-01, 03, 05, 06 |
| **Nhân viên HTX** | Tiếp nhận thông tin lộn xộn, quá tải, dễ bị quy trách nhiệm khi dữ liệu sai | BP-07, 08 |
| Nông dân | Thông tin báo đi không rõ được ghi nhận / xử lý chưa; không có lịch sử sản xuất | BP-02, 04 |
| Cán bộ kỹ thuật | Khó quản lý yêu cầu hỗ trợ; có thể bị bắt xác minh quá nhiều | BP-03, 04, 08 |
| Chuyên gia | Thiếu thông tin đầu vào, không tra cứu lịch sử | BP-04 |
| Sản xuất | Khó đánh giá, cải thiện hiệu quả | BP-05, 06 |

> Chưa có số liệu định lượng; sẽ đo baseline khi khảo sát.

---

## 7. Giả thuyết nguyên nhân gốc rễ

| Mã | Nguyên nhân giả định | Gây ra | Loại |
|---|---|---|---|
| RC-01 | Chưa có nền tảng quản lý thống nhất | BP-01→06 | Công cụ |
| RC-02 | Quy trình ghi nhận, cập nhật dữ liệu chưa chuẩn hóa | BP-01, 02, 05 | Quy trình |
| RC-03 | Thiếu cơ chế phân công, theo dõi trách nhiệm | BP-03, 04 | Quy trình |
| RC-04 | Thiếu KPI và báo cáo tập trung | BP-06 | Quản trị |
| RC-05 | Kỹ năng và điều kiện công nghệ của nông dân hạn chế | BP-02, 08 | Con người |
| **RC-06** | HTX chưa có vai trò / đầu mối được giao nhiệm vụ tiếp nhận và ghi nhận thông tin từ nông dân | BP-02, 04, 07 | Tổ chức |
| **RC-07** | Chưa có quy tắc phân biệt người cung cấp – người nhập – người xác minh | BP-07 | Quy trình |

> **Lưu ý BA:** RC-05, RC-06 **không giải quyết chỉ bằng phần mềm**; có thể cần phân công nhân sự và đào tạo nhân viên HTX.

---

## 8. Ví dụ phân tích: từ phàn nàn đến nhu cầu

> *"Chúng tôi không biết chính xác các hộ đã thực hiện công việc chăm sóc mùa vụ đến đâu."*

❌ Sai: đề xuất ngay "làm quản lý công việc + dashboard".
✅ Hỏi 5W1H:

| Câu hỏi | Cần tìm hiểu |
|---|---|
| Who? | Ai cần theo dõi? **Ai là người cập nhật trạng thái – nông dân, nhân viên hay kỹ thuật?** |
| What? | Công việc nào? Mọi việc hay mốc quan trọng? |
| When? | Cập nhật khi nào? Ngay hay cuối ngày? |
| Where? | Theo hộ, thửa, tổ hay mùa vụ? |
| Why? | Nhắc hộ chậm, điều phối kỹ thuật, hay báo cáo cấp trên? |
| How? | Hiện đang theo dõi bằng cách nào? Thất bại ở đâu? Thông tin từ hộ đến HTX bằng kênh nào? |

---

## 9. Giải pháp đề xuất

### 9.1. Tổng quan

AgriCoop là **nền tảng web multi-tenant, HTX-trung tâm**, kiến trúc **Microservices + AI Service** **[QĐ]**, gồm các nhóm năng lực:

| Năng lực | Mô tả | Giải quyết |
|---|---|---|
| Dữ liệu nền | HTX, thành viên, vùng trồng / thửa, cây trồng, giống | BP-01 |
| Mùa vụ & kế hoạch | Mùa vụ theo thửa, kế hoạch, công việc, nhắc việc cho nhân viên / kỹ thuật | BP-03 |
| **Nhật ký canh tác nhập thay nông dân** | Mẫu chuẩn, nhập nhanh; ghi người cung cấp / người nhập | BP-02, 08 |
| **Tiếp nhận sự cố tại HTX** | Nhân viên lập hồ sơ thay nông dân → phân công → tư vấn → đóng | BP-04 |
| **Truy vết nguồn & lịch sử** | Người cung cấp, người nhập, người xác minh, audit trail | BP-07 |
| Chi phí & thu hoạch | Ghi nhận, phân loại, tính năng suất | BP-05 |
| Báo cáo & phân tích | Báo cáo cơ bản (P1), dashboard (P2) | BP-06 |
| AI hỗ trợ (P2) | Phân loại sự cố, trợ lý tri thức, tóm tắt nhật ký | BP-04, 06 |

### 9.2. Truy vết Vấn đề → Nhu cầu → Năng lực

| Problem | Business Need | Capability | Module | Phase |
|---|---|---|---|---|
| BP-01 | Tập trung dữ liệu | Cooperative, Member, Plot, Crop | M02–M04 | 1 |
| BP-02 | Ghi nhận canh tác chuẩn hóa | Farming Log (nhập thay) | M06 | 1 |
| BP-03 | Theo dõi tiến độ | Season, Planning & Task, Notification | M04, M05, M10 | 1 |
| BP-04 | Chuẩn hóa xử lý sự cố | Issue Reporting & Consultation, Knowledge | M07, M11 | 1 / 2 |
| BP-05 | Chi phí – sản lượng | Harvest & Expense | M08 | 1 |
| BP-06 | Thông tin ra quyết định | Reporting, Analytics, AI | M09, M12, M13 | 1 / 2 |
| BP-07 | Truy vết & trách nhiệm | Provenance fields, audit trail, verification | M06, M07, M01 | 1 |
| BP-08 | Giảm gánh nặng nhập liệu | Nhập nhanh, mẫu, nhập hàng loạt, xác minh có chọn lọc | M06, M07, M08 | 1 |

### 9.3. Nguyên tắc giải pháp

1. Giải quyết BP-01 trước.
2. Cách ly dữ liệu giữa HTX là bắt buộc.
3. Người dùng chỉ thao tác trong **phạm vi được cấp quyền**; người nhập và người xác minh có thể là hai người khác nhau.
4. **Không mặc định mọi bản ghi phải xác minh**, tránh tăng tải cho HTX; quy tắc xác minh cấu hình được sau khi xác nhận OQ-08.
5. AI chỉ hỗ trợ, không tự phê duyệt.
6. **Thiết kế quanh nhân viên HTX**: nhập nhanh, ít bước.
7. Nông dân không bắt buộc có tài khoản; việc cấp tài khoản chỉ-xem để ngỏ **[OQ-07]**.

### 9.4. Phương án thay thế

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Excel + Zalo, chuẩn hóa mẫu | Rẻ, quen | Không tổng hợp, truy vết, phân quyền | Không đáp ứng |
| Phần mềm nông trại có sẵn | Nhanh | Không hợp mô hình HTX đa hộ, multi-tenant | Không chọn |
| Nông dân tự dùng app | Dữ liệu từ nguồn, ít trung gian | Rào cản công nghệ, phụ thuộc kỹ năng số **[ASM-06]** | **Không chọn cho MVP**; xem lại sau OQ-07 |
| **AgriCoop – HTX vận hành, kiến trúc Microservices** | Phù hợp thực tế, kiểm soát chất lượng dữ liệu; service độc lập, dễ mở rộng và dễ nhân rộng nhiều HTX | Tăng tải nhân viên; thêm tầng trung gian; hệ thống phân tán phức tạp hơn | **Chọn** – giảm tải bằng UX và xác minh chọn lọc; kiểm soát độ phức tạp bằng MVP và số service vừa phải |

---

## 10. Lợi ích kỳ vọng [GĐ]

### Vận hành

| Lợi ích | KPI đề xuất |
|---|---|
| Giảm phân tán dữ liệu | % hộ / thửa có hồ sơ đầy đủ |
| Theo dõi hoạt động | % công việc cập nhật đúng hạn |
| Cải thiện xử lý sự cố | Thời gian từ tiếp nhận đến đóng sự cố |
| Chuẩn hóa nhật ký | Số bản ghi / mùa vụ / thửa |
| **Nhập liệu kịp thời** | Độ trễ từ lúc nông dân cung cấp đến lúc nhập |
| **Truy vết dữ liệu** | % bản ghi có đủ người cung cấp / người nhập |

### Quản lý

| Lợi ích | KPI đề xuất |
|---|---|
| Rút ngắn báo cáo | Thời gian tổng hợp cuối vụ (so với OQ-01) |
| Đánh giá hiệu quả | Có báo cáo chi phí / ha, năng suất / ha |
| Điều phối kỹ thuật | Số sự cố / cán bộ; tỷ lệ quá hạn |
| **Chất lượng dữ liệu** | Tỷ lệ bản ghi bị sửa / bị từ chối khi xác minh |

### Dữ liệu
Nguồn tập trung, chuẩn hóa, có lịch sử và nguồn gốc; nền cho Analytics & AI; hỗ trợ truy xuất nguồn gốc **[OQ-05]**.

---

## 11. Kế hoạch xác minh

| Giả thuyết | Phương pháp | Đối tượng | Bằng chứng | Thời điểm |
|---|---|---|---|---|
| BP-01 | Phỏng vấn, thu biểu mẫu | Ban quản lý | Công cụ đang dùng, mẫu file | W2 |
| BP-02 | Phỏng vấn, quan sát | **Nhân viên HTX**, nông dân | Cách thông tin canh tác đến HTX; ai ghi | W2 |
| BP-03 | Phỏng vấn 5W1H | Ban quản lý, tổ trưởng | Cách theo dõi tiến độ | W2 |
| BP-04 | Phỏng vấn, xem lịch sử tin nhắn (nếu được phép) | Nhân viên, kỹ thuật, chuyên gia | Số sự cố, thời gian xử lý | W2 |
| BP-05 | Phỏng vấn, thu sổ chi phí | Ban quản lý, nông dân | Cách tính chi phí, sản lượng | W2–3 |
| BP-06 | Phỏng vấn | Ban quản lý | Báo cáo cần có | W2–3 |
| **BP-07** | Phỏng vấn, tình huống "số liệu sai" | Ban quản lý, nhân viên, kỹ thuật | Cách truy ngược nguồn | W2 |
| **BP-08** | Phỏng vấn, đếm khối lượng | Ban quản lý, nhân viên | Số nhân viên, hộ / nhân viên, thời gian nhập | W2 |

**Kết luận một giả thuyết:** Xác nhận / Điều chỉnh / Bác bỏ. Nếu không tiếp cận được HTX thực tế, dùng nguồn thứ cấp có trích dẫn và giữ nhãn [GĐ] **[ASM-10]**.

---

## 12. Kết luận

AgriCoop giải quyết bài toán **quản lý dữ liệu, điều phối sản xuất, hỗ trợ kỹ thuật và phân tích hiệu quả** theo mô hình **HTX-trung tâm**, trong đó nhân viên HTX vận hành hệ thống và nông dân cung cấp thông tin. Trong 8 vấn đề, **BP-01** là gốc; **BP-07, BP-08** là hai vấn đề mới cần được thiết kế quan tâm đặc biệt.

Toàn bộ nội dung là giả thuyết; tài liệu sẽ lên **v0.3** sau khi khảo sát xác nhận các câu hỏi OQ-06 → OQ-09.

---

**END OF DOCUMENT – AC-DOC-002**
