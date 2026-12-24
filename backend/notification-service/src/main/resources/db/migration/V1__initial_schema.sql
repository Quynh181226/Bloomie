-- DOC-25 v2.0 / ADR-004. References outside this schema are UUIDs validated by services.

CREATE TABLE notification.notification (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL,
    type varchar(40) NOT NULL,
    title varchar(160) NOT NULL,
    deep_link varchar(200),
    read_at timestamptz,
    created_at timestamptz NOT NULL
);

CREATE INDEX notification_inbox_idx ON notification.notification (user_id, created_at DESC);
