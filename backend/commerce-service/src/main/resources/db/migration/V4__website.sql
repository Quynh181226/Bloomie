-- Website cho khách (FR-WEB-01 → 15). Bảng gốc đã có từ V1, ở đây thêm phần còn thiếu để chạy thật.

ALTER TABLE commerce.product
    ADD COLUMN web_name varchar(160),
    ADD COLUMN web_is_new boolean NOT NULL DEFAULT false,
    ADD COLUMN web_reviews_on boolean NOT NULL DEFAULT true,
    ADD COLUMN was_price bigint CHECK (was_price > 0),
    ADD COLUMN web_details jsonb NOT NULL DEFAULT '{}';

ALTER TABLE commerce.sales_order
    ADD COLUMN created_at timestamptz,
    ADD COLUMN account_id uuid REFERENCES commerce.web_account (id),
    ADD COLUMN request_id uuid UNIQUE,
    ADD COLUMN note varchar(300),
    ADD COLUMN ship_province varchar(40),
    ADD COLUMN ship_ward varchar(80),
    ADD COLUMN carrier varchar(60),
    ADD COLUMN paid_at timestamptz,
    ADD COLUMN promo_min bigint,
    ADD COLUMN sold_out varchar(200),
    ADD COLUMN restocked_at timestamptz,
    ADD COLUMN restock_note varchar(300),
    ADD COLUMN refund_reference varchar(40),
    ADD COLUMN refunded_at timestamptz,
    ADD COLUMN refunded_by uuid;
CREATE INDEX sales_order_web_idx ON commerce.sales_order (branch_id, created_at) WHERE channel = 'WEBSITE';
CREATE INDEX sales_order_account_idx ON commerce.sales_order (account_id) WHERE account_id IS NOT NULL;

ALTER TABLE commerce.sales_order_line ADD COLUMN position smallint NOT NULL DEFAULT 0;

ALTER TABLE commerce.sales_line_cost
    ADD COLUMN returned_qty int NOT NULL DEFAULT 0,
    ADD CHECK (returned_qty BETWEEN 0 AND qty);

ALTER TABLE commerce.sales_return
    ADD COLUMN created_at timestamptz,
    ADD COLUMN way varchar(10) CHECK (way IN ('STORE', 'CARRIER')),
    ADD COLUMN photos uuid[] NOT NULL DEFAULT '{}',
    ADD COLUMN refund_bank varchar(80),
    ADD COLUMN refund_account_no varchar(20),
    ADD COLUMN refund_account_name varchar(120),
    ADD COLUMN receive_branch_id uuid,
    ADD COLUMN refunded_by uuid;
CREATE INDEX sales_return_order_idx ON commerce.sales_return (order_id);

ALTER TABLE commerce.web_account
    ADD COLUMN phone varchar(15),
    ADD COLUMN size varchar(10),
    ADD COLUMN shoe varchar(10),
    ADD COLUMN skin varchar(40),
    ADD COLUMN news boolean NOT NULL DEFAULT false,
    ADD COLUMN created_at timestamptz;
CREATE INDEX web_code_account_idx ON commerce.web_code (account_id);
-- Phí giao đặt ở web_settings theo Hà Nội và tỉnh khác, nên địa chỉ ghi thẳng tỉnh, phường.
ALTER TABLE commerce.customer_address
    ALTER COLUMN area_id DROP NOT NULL,
    ADD COLUMN province varchar(40) NOT NULL,
    ADD COLUMN ward varchar(80) NOT NULL;

ALTER TABLE commerce.promo_code
    ADD COLUMN store_id uuid NOT NULL,
    ADD COLUMN industries varchar(10)[] NOT NULL DEFAULT '{}',
    DROP CONSTRAINT promo_code_code_key,
    ADD UNIQUE (store_id, code),
    ADD CHECK (ends_at > starts_at),
    ADD CHECK (kind = 'FREESHIP' OR (percent IS NULL) <> (amount IS NULL));

-- Bài mẫu không có đơn gốc. Bài khách viết luôn có, server tự kiểm.
ALTER TABLE commerce.product_review
    ALTER COLUMN order_line_id DROP NOT NULL,
    ADD COLUMN author varchar(120) NOT NULL,
    ADD COLUMN variant_name varchar(80) NOT NULL DEFAULT '',
    ADD COLUMN photos uuid[] NOT NULL DEFAULT '{}';
CREATE INDEX product_review_product_idx ON commerce.product_review (product_id);

ALTER TABLE commerce.booking
    ADD COLUMN account_id uuid REFERENCES commerce.web_account (id),
    ADD COLUMN assignee_id uuid,
    ADD COLUMN assignee_name varchar(120),
    ADD COLUMN created_at timestamptz;
CREATE INDEX booking_time_idx ON commerce.booking (branch_id, starts_at);

/* Hàng đang giữ cho dòng đơn hoặc dòng đổi món, theo đúng lô sẽ xuất. */
CREATE TABLE commerce.stock_hold (
    line_id uuid,
    balance_id uuid REFERENCES commerce.stock_balance (id),
    qty int NOT NULL CHECK (qty > 0),
    PRIMARY KEY (line_id, balance_id)
);

/* Các mốc của đơn website và phiếu đổi trả. `actor_id` trống là khách tự làm. */
CREATE TABLE commerce.web_event (
    id bigserial PRIMARY KEY,
    ref_id uuid NOT NULL,
    status varchar(20) NOT NULL,
    at timestamptz NOT NULL,
    actor_id uuid,
    note varchar(300)
);
CREATE INDEX web_event_ref_idx ON commerce.web_event (ref_id, id);

CREATE TABLE commerce.web_session (
    token_hash char(64) PRIMARY KEY,
    account_id uuid NOT NULL REFERENCES commerce.web_account (id),
    expires_at timestamptz NOT NULL
);
CREATE INDEX web_session_account_idx ON commerce.web_session (account_id);

/* Đếm lượt thử để chặn dò mật khẩu, mã email và mã đơn. Dòng cũ hơn một ngày thì xóa. */
CREATE TABLE commerce.web_attempt (
    id bigserial PRIMARY KEY,
    key varchar(160) NOT NULL,
    at timestamptz NOT NULL
);
CREATE INDEX web_attempt_key_idx ON commerce.web_attempt (key, at);

CREATE TABLE commerce.web_photo (
    id uuid PRIMARY KEY,
    type varchar(20) NOT NULL,
    data bytea NOT NULL,
    created_at timestamptz NOT NULL
);

CREATE TABLE commerce.web_message (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    name varchar(120) NOT NULL,
    phone varchar(15) NOT NULL,
    text varchar(2000) NOT NULL,
    created_at timestamptz NOT NULL
);

/* W-35 và W-36. Chưa có dòng nào thì dùng mức mặc định trong WebSettings. */
CREATE TABLE commerce.web_settings (
    store_id uuid PRIMARY KEY,
    settings jsonb,
    home jsonb,
    updated_at timestamptz NOT NULL
);

/* Số khách đón được ở mỗi giờ, tùy cửa hàng và số người đứng ca. Chưa đặt là 1. */
CREATE TABLE commerce.booking_slot (
    branch_id uuid,
    time time,
    seats smallint NOT NULL CHECK (seats BETWEEN 0 AND 20),
    PRIMARY KEY (branch_id, time)
);

CREATE TABLE commerce.booking_block (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    day date NOT NULL,
    from_time time NOT NULL,
    to_time time NOT NULL,
    reason varchar(120) NOT NULL,
    created_by uuid NOT NULL,
    CHECK (to_time >= from_time)
);
CREATE INDEX booking_block_day_idx ON commerce.booking_block (branch_id, day);

CREATE SEQUENCE commerce.web_order_no START 149;
CREATE SEQUENCE commerce.web_refund_no START 39;
CREATE SEQUENCE commerce.web_exchange_no START 21;
