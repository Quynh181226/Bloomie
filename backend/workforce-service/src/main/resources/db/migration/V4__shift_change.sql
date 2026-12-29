-- Bảng kỹ thuật: ca của một người trước lần đổi gần nhất, để màn M-10 hiện "Trước" và nhận câu trả lời (D-092).
-- Mỗi người, mỗi ngày, mỗi nơi một dòng. Lịch sử đầy đủ nằm ở nhật ký.
CREATE TABLE workforce.shift_change (
    employee_id uuid NOT NULL,
    work_date date NOT NULL,
    branch_id uuid NOT NULL,
    previous jsonb NOT NULL,
    changed_by uuid NOT NULL,
    changed_at timestamptz NOT NULL,
    reason varchar(300),
    seen_at timestamptz,
    declined_at timestamptz,
    PRIMARY KEY (employee_id, work_date, branch_id)
);
