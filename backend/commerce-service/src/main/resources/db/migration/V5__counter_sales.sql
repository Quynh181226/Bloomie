-- Bán tại quầy W-10 (FR-POS-01 → 11, SM-02).

ALTER TABLE commerce.sales_order
    ADD COLUMN terminal_id uuid,
    ADD COLUMN cashier_id uuid,
    ADD COLUMN order_discount bigint NOT NULL DEFAULT 0 CHECK (order_discount >= 0),
    ADD COLUMN discount_approval_id uuid;
CREATE INDEX sales_order_held_idx ON commerce.sales_order (terminal_id) WHERE status = 'HELD';
CREATE INDEX sales_order_pos_idx ON commerce.sales_order (branch_id, completed_at) WHERE channel = 'POS';

ALTER TABLE commerce.payment ADD COLUMN cash_received bigint CHECK (cash_received >= amount);

/* Quản lý đã nhập PIN duyệt một mức giảm cho đúng một giỏ (BR-08, D-034). `token_id` là jti, mỗi mã chỉ dùng một lần. */
CREATE TABLE commerce.discount_approval (
    id uuid PRIMARY KEY,
    token_id uuid NOT NULL UNIQUE,
    terminal_id uuid NOT NULL,
    cashier_id uuid NOT NULL,
    approved_by uuid NOT NULL,
    cart_hash char(64) NOT NULL,
    subtotal bigint NOT NULL,
    discount bigint NOT NULL,
    approved_at timestamptz NOT NULL,
    CHECK (approved_by <> cashier_id)
);
-- Một lượt duyệt chỉ cho một đơn.
CREATE UNIQUE INDEX sales_order_approval_idx ON commerce.sales_order (discount_approval_id);
ALTER TABLE commerce.sales_order ADD FOREIGN KEY (discount_approval_id) REFERENCES commerce.discount_approval (id);

CREATE SEQUENCE commerce.pos_order_no;
CREATE SEQUENCE commerce.pos_held_no;
