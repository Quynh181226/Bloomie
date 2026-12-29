-- Bảng kỹ thuật (ADR-003 mục 3): sự kiện đã xử lý, RabbitMQ gửi trùng thì bỏ qua.
CREATE TABLE notification.processed_event (
    event_id uuid PRIMARY KEY,
    processed_at timestamptz NOT NULL DEFAULT now()
);
