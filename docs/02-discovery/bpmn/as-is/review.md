# DOC-08 — Review 6 sơ đồ BPMN As-is

| Thuộc tính | Giá trị |
|---|---|
| Phạm vi | 6 file `ASIS-*.bpmn` + `.svg` do Claude sinh ngày 16/12/2026 (T009, D-036) |
| Tiêu chí | 14 tiêu chí ở [README mục 5](README.md#5-checklist-nghiệm-thu-mỗi-sơ-đồ) |
| Kết quả | **Không còn lỗi Critical / Major.** 1 Minor chấp nhận, 3 ghi chú ký pháp |
| Người review | BA (Claude) · PO nghiệm thu |

## 1. Kiểm tra tự động

| Sơ đồ | Phần tử | Sequence flow | End | bpmn-moddle | Cấu trúc |
|---|---|---|---|---|---|
| ASIS-01A | 28 | 31 | 4 | 0 cảnh báo | OK |
| ASIS-01B | 36 | 36 | 5 | 0 cảnh báo | OK |
| ASIS-02A | 19 | 22 | 1 | 0 cảnh báo | OK |
| ASIS-02B | 22 | 21 | 5 | 0 cảnh báo | OK |
| ASIS-02C | 11 | 11 | 1 | 0 cảnh báo | OK |
| ASIS-03 | 36 | 37 | 1 | 0 cảnh báo | OK |

"Cấu trúc OK" = đúng 1 Start; mọi phần tử đi tới được từ Start và tới được một End; gateway rẽ nhánh đều có nhãn; Link Event có cặp ném / bắt.

## 2. Đối chiếu với đặc tả

| Sơ đồ | Bước trong đặc tả | Có trong sơ đồ | Thêm khi sinh (chỉ ký pháp) |
|---|---|---|---|
| ASIS-01A | 23 | 23 | 2 gateway gộp (trước S04, trước S06) |
| ASIS-01B | 29 | 29 | Link B (đặc tả đã yêu cầu) |
| ASIS-02A | 18 | 18 | 1 gateway gộp trước End |
| ASIS-02B | 17 | 17 | End "Ghi nhận công của ca xong" vẽ 2 lần (từ G03 và B11) để khỏi dây chéo |
| ASIS-02C | 10 | 10 | 1 gateway gộp trước G01 (vòng sửa bảng công) |
| ASIS-03 | 28 | 28 | 4 gateway gộp (trước P04, P11, P13, P17) — đặc tả mục "Ghi chú mô hình" đã đề xuất; Link C (G04 → sửa bảng lương), Link D (G03 Không → chốt) |

Không có bước nào mang quy tắc To-be (giữ tồn, FEFO, PIN, GPS/selfie, khóa bảng lương, ngưỡng 10%). Ghi chú xanh ở ASIS-01A và ASIS-03 nhắc rõ điều này.

## 3. Phát hiện

| Mã | Mức | Sơ đồ | Nội dung | Xử lý |
|---|---|---|---|---|
| m-01 | Minor | Tất cả | Dữ liệu (sổ, Excel, Zalo) ghi bằng chữ xanh dưới tên task và trong `documentation`, không vẽ phần tử Data Object | Chấp nhận: giữ sơ đồ gọn; dữ liệu vẫn truy được từ đặc tả cột *Dữ liệu* |
| n-01 | Ghi chú | ASIS-01A | Đường chú thích PPH-04 đi qua gần G07 | Không ảnh hưởng nghĩa |
| n-02 | Ghi chú | ASIS-01B, 03 | Sơ đồ rộng (01B hai phần nối Link B; 03 có 28 cột) | Xem ảnh `.svg` phóng to hoặc mở `.bpmn` trong bpmn.io |
| n-03 | Ghi chú | ASIS-02A | Đường A02 → A03 cắt đường G01 → A04 một lần | Không ảnh hưởng nghĩa |

## 4. Việc tiếp theo

1. PO mở thử 1–2 file `.bpmn` trong Visual Paradigm (Import BPMN) hoặc bpmn.io để nghiệm thu.
2. Sau phỏng vấn INT-01 (T006): sửa đặc tả ở những điểm V-05 → V-15 khác thực tế, rồi sinh lại.
