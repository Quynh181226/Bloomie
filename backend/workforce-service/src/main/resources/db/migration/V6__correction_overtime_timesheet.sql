-- US-ATT-03: giờ gửi để hiện ở W-74, và gửi lại cho cùng lượt chấm thì yêu cầu cũ thành "Đã thay thế" (UC-20 E3).
-- Ba bảng dưới chưa có dữ liệu vì trước bản này chưa có API nào ghi vào.
ALTER TABLE workforce.attendance_adjustment DROP CONSTRAINT attendance_adjustment_status_check;
ALTER TABLE workforce.attendance_adjustment
    ADD CONSTRAINT attendance_adjustment_status_check CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'REPLACED')),
    ADD COLUMN requested_at timestamptz NOT NULL;
CREATE UNIQUE INDEX attendance_adjustment_pending_idx ON workforce.attendance_adjustment (attendance_id, field) WHERE status = 'PENDING';
CREATE INDEX attendance_adjustment_attendance_idx ON workforce.attendance_adjustment (attendance_id);

-- BR-17: quyết định cho phần ở lại sau ca. overtime_status null là chưa ai quyết; số phút được duyệt ở approved_ot_min.
ALTER TABLE workforce.attendance_record
    ADD COLUMN overtime_status varchar(10) CHECK (overtime_status IN ('APPROVED', 'REJECTED')),
    ADD COLUMN overtime_by uuid,
    ADD COLUMN overtime_at timestamptz,
    ADD COLUMN overtime_note text;

-- BR-44: dòng chờ xác nhận có từ lúc gửi. worked_min và overtime_min là số lúc bấm xác nhận;
-- khác số hiện tại nghĩa là công đã đổi, người đó phải xác nhận lại.
ALTER TABLE workforce.timesheet_confirmation
    ADD COLUMN overtime_min int NOT NULL DEFAULT 0,
    ADD COLUMN sent_at timestamptz NOT NULL;
