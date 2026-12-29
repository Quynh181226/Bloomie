-- W-71: bỏ ca mẫu thì ẩn đi, lịch cũ đã dùng ca đó vẫn còn tên. Hai ca đang dùng ở một nơi không trùng tên.
ALTER TABLE workforce.shift_template ADD COLUMN active boolean NOT NULL DEFAULT true;
CREATE UNIQUE INDEX shift_template_name_idx ON workforce.shift_template (branch_id, lower(name)) WHERE active;

-- Bảng kỹ thuật (ADR-003): sự kiện ghi cùng giao dịch với dữ liệu nghiệp vụ, tiến trình gửi đọc dòng có sent_at null.
CREATE TABLE workforce.outbox (
    event_id uuid PRIMARY KEY,
    type varchar(60) NOT NULL,
    version smallint NOT NULL DEFAULT 1,
    occurred_at timestamptz NOT NULL,
    branch_id uuid,
    correlation_id varchar(40),
    payload jsonb NOT NULL,
    sent_at timestamptz
);
CREATE INDEX outbox_unsent_idx ON workforce.outbox (occurred_at) WHERE sent_at IS NULL;
