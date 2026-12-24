-- Bảng kỹ thuật (ADR-003): sự kiện ghi cùng giao dịch với dữ liệu nghiệp vụ, tiến trình gửi đọc dòng có sent_at null.
CREATE TABLE commerce.outbox (
    event_id uuid PRIMARY KEY,
    type varchar(60) NOT NULL,
    version smallint NOT NULL DEFAULT 1,
    occurred_at timestamptz NOT NULL,
    branch_id uuid,
    correlation_id varchar(40),
    payload jsonb NOT NULL,
    sent_at timestamptz
);
CREATE INDEX outbox_unsent_idx ON commerce.outbox (occurred_at) WHERE sent_at IS NULL;
