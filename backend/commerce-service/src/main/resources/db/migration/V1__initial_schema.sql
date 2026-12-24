-- DOC-25 v2.0 / ADR-004. References outside this schema are UUIDs validated by services.

CREATE TABLE commerce.category (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    industry varchar(10) NOT NULL CHECK (industry IN ('FASHION', 'COSMETIC', 'ACCESSORY')),
    name varchar(80) NOT NULL,
    is_hidden boolean NOT NULL DEFAULT false
);

CREATE TABLE commerce.category_commission (
    category_id uuid,
    effective_from date,
    rate_pct numeric(5,2) NOT NULL,
    PRIMARY KEY (category_id, effective_from)
);

CREATE TABLE commerce.brand (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    name varchar(80) NOT NULL
);

CREATE TABLE commerce.product (
    id uuid PRIMARY KEY,
    category_id uuid NOT NULL,
    brand_id uuid,
    name varchar(160) NOT NULL,
    status varchar(15) NOT NULL CHECK (status IN ('active', 'hidden')),
    web_enabled boolean NOT NULL DEFAULT false,
    web_slug varchar(180) UNIQUE,
    web_description text
);

CREATE TABLE commerce.product_media (
    id uuid PRIMARY KEY,
    product_id uuid NOT NULL,
    color varchar(30),
    url text NOT NULL,
    sort smallint NOT NULL DEFAULT 0
);

CREATE TABLE commerce.product_variant (
    id uuid PRIMARY KEY,
    product_id uuid NOT NULL,
    sku varchar(40) NOT NULL UNIQUE,
    barcode varchar(40) UNIQUE,
    size varchar(10),
    color varchar(30),
    volume varchar(20),
    sale_price bigint NOT NULL,
    min_stock int DEFAULT 0,
    CHECK (sale_price > 0),
    CHECK (min_stock >= 0)
);

CREATE TABLE commerce.stock_lot (
    id uuid PRIMARY KEY,
    variant_id uuid NOT NULL,
    lot_no varchar(40) NOT NULL,
    expiry_date date NOT NULL,
    UNIQUE (variant_id, lot_no)
);

CREATE TABLE commerce.stock_balance (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    lot_id uuid,
    location varchar(10) NOT NULL CHECK (location IN ('SALE', 'TESTER')),
    on_hand int NOT NULL DEFAULT 0,
    reserved int NOT NULL DEFAULT 0,
    version int NOT NULL DEFAULT 0,
    UNIQUE NULLS NOT DISTINCT (branch_id, variant_id, lot_id, location),
    CHECK (reserved BETWEEN 0 AND on_hand),
    CHECK (location = 'SALE' OR reserved = 0)
);

CREATE TABLE commerce.stock_movement (
    id bigserial PRIMARY KEY,
    balance_id uuid NOT NULL,
    type varchar(20) NOT NULL CHECK (type IN ('RECEIVE', 'SALE', 'WEB_SHIP', 'RETURN', 'ADJUST', 'TO_TESTER')),
    qty int NOT NULL,
    ref_type varchar(30),
    ref_id uuid,
    at timestamptz NOT NULL
);

CREATE TABLE commerce.cost_layer (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    lot_id uuid,
    receipt_line_id uuid,
    unit_cost bigint NOT NULL,
    qty_in int NOT NULL,
    qty_left int NOT NULL,
    received_at timestamptz NOT NULL,
    CHECK (qty_in > 0),
    CHECK (qty_left BETWEEN 0 AND qty_in),
    CHECK (unit_cost >= 0)
);

CREATE TABLE commerce.supplier (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    name varchar(160) NOT NULL,
    phone varchar(15)
);

CREATE TABLE commerce.purchase_order (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    supplier_id uuid NOT NULL,
    code varchar(20) NOT NULL UNIQUE,
    status varchar(20) NOT NULL CHECK (status IN ('DRAFT', 'SENT', 'RECEIVED', 'CANCELLED')),
    cancel_reason text,
    reorder_of uuid
);

CREATE TABLE commerce.purchase_order_line (
    id uuid PRIMARY KEY,
    po_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    ordered_qty int NOT NULL,
    received_qty int NOT NULL DEFAULT 0,
    unit_price bigint NOT NULL,
    CHECK (ordered_qty > 0 AND received_qty >= 0 AND unit_price >= 0)
);

CREATE TABLE commerce.goods_receipt (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    po_id uuid,
    supplier_id uuid NOT NULL,
    status varchar(15) NOT NULL CHECK (status IN ('DRAFT', 'CONFIRMED')),
    no_po_reason text,
    received_by uuid NOT NULL,
    deliverer_name varchar(80),
    received_at timestamptz
);

CREATE TABLE commerce.goods_receipt_line (
    id uuid PRIMARY KEY,
    receipt_id uuid NOT NULL,
    po_line_id uuid,
    variant_id uuid NOT NULL,
    lot_no varchar(40),
    expiry_date date,
    received_qty int NOT NULL,
    rejected_qty int NOT NULL DEFAULT 0,
    reject_reason varchar(20) CHECK (reject_reason IN ('DAMAGED', 'WRONG_ITEM', 'EXPIRED', 'NEAR_EXPIRY', 'OVER_ORDER')),
    unit_cost bigint NOT NULL,
    price_diff boolean NOT NULL DEFAULT false,
    decision varchar(10) CHECK (decision IN ('ACCEPT', 'REJECT')),
    CHECK (rejected_qty BETWEEN 0 AND received_qty),
    CHECK (unit_cost >= 0)
);

CREATE TABLE commerce.customer (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    phone varchar(15) UNIQUE,
    name varchar(120),
    email varchar(120)
);

CREATE TABLE commerce.cash_shift (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    terminal_id uuid NOT NULL,
    cashier_id uuid NOT NULL,
    attendance_id uuid NOT NULL,
    opened_at timestamptz NOT NULL,
    opening_cash bigint NOT NULL,
    closed_at timestamptz,
    expected_cash bigint,
    counted_cash bigint,
    difference bigint,
    cash_left bigint,
    cash_deposited bigint,
    float_approved_by uuid,
    diff_reason text,
    handover_to uuid,
    status varchar(10) NOT NULL CHECK (status IN ('OPEN', 'CLOSING', 'CLOSED'))
);

CREATE TABLE commerce.cash_discrepancy_case (
    id uuid PRIMARY KEY,
    cash_shift_id uuid NOT NULL UNIQUE,
    amount bigint NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('PENDING', 'CHECKING', 'CLOSED')),
    conclusion varchar(20),
    conclusion_note text,
    concluded_by uuid,
    concluded_at timestamptz
);

CREATE TABLE commerce.cash_discrepancy_check (
    id uuid PRIMARY KEY,
    case_id uuid NOT NULL,
    source varchar(20) NOT NULL CHECK (source IN ('OPENING_CASH', 'CASH_SALES', 'TRANSFER', 'RETURN_VOID', 'OTHER_CASH', 'RECOUNT', 'CAMERA', 'OTHER')),
    recorded_amount bigint,
    checked_amount bigint,
    note text,
    checked_by uuid,
    checked_at timestamptz
);

CREATE TABLE commerce.sales_order (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    code varchar(20) NOT NULL UNIQUE,
    channel varchar(10) NOT NULL CHECK (channel IN ('POS', 'WEBSITE')),
    status varchar(15) NOT NULL,
    customer_id uuid,
    cash_shift_id uuid,
    sales_employee_id uuid,
    subtotal bigint NOT NULL,
    discount bigint NOT NULL DEFAULT 0,
    discount_approved_by uuid,
    shipping_fee bigint DEFAULT 0,
    shipping_discount bigint DEFAULT 0,
    total bigint NOT NULL,
    ship_name varchar(120),
    ship_phone varchar(15),
    contact_email varchar(120),
    ship_address text,
    area_id uuid,
    tracking_no varchar(40),
    stock_held boolean NOT NULL DEFAULT false,
    cancel_reason text,
    completed_at timestamptz,
    CHECK ((channel = 'POS' AND status IN ('HELD', 'PAID')) OR
           (channel = 'WEBSITE' AND sales_employee_id IS NULL AND status IN ('NEW', 'PACKING', 'SHIPPING', 'COMPLETED', 'CANCELLED', 'RETURNED')))
);

CREATE TABLE commerce.sales_order_line (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    qty int NOT NULL,
    unit_price bigint NOT NULL,
    line_discount bigint NOT NULL DEFAULT 0,
    order_discount_share bigint NOT NULL DEFAULT 0,
    cost_total bigint,
    CHECK (qty > 0)
);

CREATE TABLE commerce.sales_line_cost (
    id uuid PRIMARY KEY,
    order_line_id uuid NOT NULL,
    layer_id uuid NOT NULL,
    qty int NOT NULL,
    unit_cost bigint NOT NULL,
    CHECK (qty > 0 AND unit_cost >= 0)
);

CREATE TABLE commerce.payment (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL,
    cash_shift_id uuid,
    method varchar(10) NOT NULL CHECK (method IN ('CASH', 'QR', 'CARD', 'EWALLET', 'COD')),
    amount bigint NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'FAILED')),
    reference varchar(40),
    confirmed_by uuid
);

CREATE TABLE commerce.sales_return (
    id uuid PRIMARY KEY,
    code varchar(20) NOT NULL UNIQUE,
    order_id uuid NOT NULL,
    place varchar(10) NOT NULL CHECK (place IN ('COUNTER', 'ONLINE')),
    kind varchar(10) NOT NULL CHECK (kind IN ('REFUND', 'EXCHANGE')),
    reason varchar(20) NOT NULL CHECK (reason IN ('CHANGE_MIND', 'NOT_FIT', 'DEFECT', 'WRONG_ITEM')),
    status varchar(20) NOT NULL CHECK (status IN ('DRAFT', 'PENDING', 'NEED_INFO', 'AWAITING_GOODS', 'INSPECTING', 'AWAITING_REFUND', 'DONE', 'REJECTED', 'CANCELLED')),
    amount bigint NOT NULL,
    refund_method varchar(10),
    refund_status varchar(12) NOT NULL CHECK (refund_status IN ('NOT_DUE', 'WAITING', 'PROCESSING', 'REFUNDED', 'FAILED')),
    refund_reference varchar(40),
    cash_shift_id uuid,
    created_by uuid,
    approved_by uuid,
    decision_note text,
    returned_at timestamptz,
    CHECK (approved_by <> created_by)
);

CREATE TABLE commerce.sales_return_line (
    id uuid PRIMARY KEY,
    return_id uuid NOT NULL,
    order_line_id uuid NOT NULL,
    qty int NOT NULL,
    refund_amount bigint NOT NULL,
    exchange_variant_id uuid,
    stock_destination varchar(20) CHECK (stock_destination IN ('SALEABLE', 'RETURN_SUPPLIER', 'HOLD', 'DISPOSE')),
    CHECK (qty > 0)
);

CREATE TABLE commerce.web_account (
    id uuid PRIMARY KEY,
    customer_id uuid NOT NULL UNIQUE,
    email varchar(120) NOT NULL UNIQUE,
    password_hash text NOT NULL,
    email_verified_at timestamptz,
    deleted_at timestamptz
);

CREATE TABLE commerce.web_code (
    id uuid PRIMARY KEY,
    account_id uuid NOT NULL,
    purpose varchar(10) NOT NULL CHECK (purpose IN ('VERIFY', 'RESET')),
    code_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    used_at timestamptz
);

CREATE TABLE commerce.customer_address (
    id uuid PRIMARY KEY,
    customer_id uuid NOT NULL,
    receiver_name varchar(120) NOT NULL,
    phone varchar(15) NOT NULL,
    area_id uuid NOT NULL,
    detail text NOT NULL,
    is_default boolean NOT NULL DEFAULT false
);

CREATE TABLE commerce.cart (
    id uuid PRIMARY KEY,
    account_id uuid,
    guest_token varchar(64) UNIQUE,
    updated_at timestamptz NOT NULL
);

CREATE TABLE commerce.cart_item (
    cart_id uuid,
    variant_id uuid,
    qty int NOT NULL,
    PRIMARY KEY (cart_id, variant_id),
    CHECK (qty > 0)
);

CREATE TABLE commerce.wishlist_item (
    account_id uuid,
    product_id uuid,
    created_at timestamptz NOT NULL,
    PRIMARY KEY (account_id, product_id)
);

CREATE TABLE commerce.restock_request (
    id uuid PRIMARY KEY,
    variant_id uuid NOT NULL,
    email varchar(120) NOT NULL,
    notified_at timestamptz
);

CREATE TABLE commerce.shipping_area (
    id uuid PRIMARY KEY,
    name varchar(80) NOT NULL,
    fee bigint NOT NULL,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE commerce.promo_code (
    id uuid PRIMARY KEY,
    code varchar(30) NOT NULL UNIQUE,
    kind varchar(10) NOT NULL CHECK (kind IN ('DISCOUNT', 'FREESHIP')),
    percent numeric(5,2),
    amount bigint,
    min_order bigint NOT NULL DEFAULT 0,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    max_uses int,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE commerce.promo_use (
    id uuid PRIMARY KEY,
    promo_id uuid NOT NULL,
    order_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    released_at timestamptz
);

CREATE TABLE commerce.product_review (
    id uuid PRIMARY KEY,
    product_id uuid NOT NULL,
    order_line_id uuid NOT NULL UNIQUE,
    rating smallint NOT NULL,
    content text,
    status varchar(10) NOT NULL CHECK (status IN ('VISIBLE', 'HIDDEN')),
    hidden_reason text,
    reply text,
    replied_by uuid,
    created_at timestamptz NOT NULL,
    CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE commerce.booking (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    service varchar(10) NOT NULL CHECK (service IN ('SKIN', 'STYLING')),
    customer_name varchar(120) NOT NULL,
    phone varchar(15) NOT NULL,
    email varchar(120),
    starts_at timestamptz NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('BOOKED', 'DONE', 'CANCELLED', 'NO_SHOW')),
    note text
);

ALTER TABLE commerce.category_commission ADD FOREIGN KEY (category_id) REFERENCES commerce.category (id);
ALTER TABLE commerce.product ADD FOREIGN KEY (category_id) REFERENCES commerce.category (id);
ALTER TABLE commerce.product ADD FOREIGN KEY (brand_id) REFERENCES commerce.brand (id);
ALTER TABLE commerce.product_media ADD FOREIGN KEY (product_id) REFERENCES commerce.product (id);
ALTER TABLE commerce.product_variant ADD FOREIGN KEY (product_id) REFERENCES commerce.product (id);
ALTER TABLE commerce.stock_lot ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.stock_balance ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.stock_balance ADD FOREIGN KEY (lot_id) REFERENCES commerce.stock_lot (id);
ALTER TABLE commerce.stock_movement ADD FOREIGN KEY (balance_id) REFERENCES commerce.stock_balance (id);
ALTER TABLE commerce.cost_layer ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.cost_layer ADD FOREIGN KEY (lot_id) REFERENCES commerce.stock_lot (id);
ALTER TABLE commerce.cost_layer ADD FOREIGN KEY (receipt_line_id) REFERENCES commerce.goods_receipt_line (id);
ALTER TABLE commerce.purchase_order ADD FOREIGN KEY (supplier_id) REFERENCES commerce.supplier (id);
ALTER TABLE commerce.purchase_order ADD FOREIGN KEY (reorder_of) REFERENCES commerce.purchase_order (id);
ALTER TABLE commerce.purchase_order_line ADD FOREIGN KEY (po_id) REFERENCES commerce.purchase_order (id);
ALTER TABLE commerce.purchase_order_line ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.goods_receipt ADD FOREIGN KEY (po_id) REFERENCES commerce.purchase_order (id);
ALTER TABLE commerce.goods_receipt ADD FOREIGN KEY (supplier_id) REFERENCES commerce.supplier (id);
ALTER TABLE commerce.goods_receipt_line ADD FOREIGN KEY (receipt_id) REFERENCES commerce.goods_receipt (id);
ALTER TABLE commerce.goods_receipt_line ADD FOREIGN KEY (po_line_id) REFERENCES commerce.purchase_order_line (id);
ALTER TABLE commerce.goods_receipt_line ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.cash_discrepancy_case ADD FOREIGN KEY (cash_shift_id) REFERENCES commerce.cash_shift (id);
ALTER TABLE commerce.cash_discrepancy_check ADD FOREIGN KEY (case_id) REFERENCES commerce.cash_discrepancy_case (id);
ALTER TABLE commerce.sales_order ADD FOREIGN KEY (customer_id) REFERENCES commerce.customer (id);
ALTER TABLE commerce.sales_order ADD FOREIGN KEY (cash_shift_id) REFERENCES commerce.cash_shift (id);
ALTER TABLE commerce.sales_order ADD FOREIGN KEY (area_id) REFERENCES commerce.shipping_area (id);
ALTER TABLE commerce.sales_order_line ADD FOREIGN KEY (order_id) REFERENCES commerce.sales_order (id);
ALTER TABLE commerce.sales_order_line ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.sales_line_cost ADD FOREIGN KEY (order_line_id) REFERENCES commerce.sales_order_line (id);
ALTER TABLE commerce.sales_line_cost ADD FOREIGN KEY (layer_id) REFERENCES commerce.cost_layer (id);
ALTER TABLE commerce.payment ADD FOREIGN KEY (order_id) REFERENCES commerce.sales_order (id);
ALTER TABLE commerce.payment ADD FOREIGN KEY (cash_shift_id) REFERENCES commerce.cash_shift (id);
ALTER TABLE commerce.sales_return ADD FOREIGN KEY (order_id) REFERENCES commerce.sales_order (id);
ALTER TABLE commerce.sales_return ADD FOREIGN KEY (cash_shift_id) REFERENCES commerce.cash_shift (id);
ALTER TABLE commerce.sales_return_line ADD FOREIGN KEY (return_id) REFERENCES commerce.sales_return (id);
ALTER TABLE commerce.sales_return_line ADD FOREIGN KEY (order_line_id) REFERENCES commerce.sales_order_line (id);
ALTER TABLE commerce.sales_return_line ADD FOREIGN KEY (exchange_variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.web_account ADD FOREIGN KEY (customer_id) REFERENCES commerce.customer (id);
ALTER TABLE commerce.web_code ADD FOREIGN KEY (account_id) REFERENCES commerce.web_account (id);
ALTER TABLE commerce.customer_address ADD FOREIGN KEY (customer_id) REFERENCES commerce.customer (id);
ALTER TABLE commerce.customer_address ADD FOREIGN KEY (area_id) REFERENCES commerce.shipping_area (id);
ALTER TABLE commerce.cart ADD FOREIGN KEY (account_id) REFERENCES commerce.web_account (id);
ALTER TABLE commerce.cart_item ADD FOREIGN KEY (cart_id) REFERENCES commerce.cart (id);
ALTER TABLE commerce.cart_item ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.wishlist_item ADD FOREIGN KEY (account_id) REFERENCES commerce.web_account (id);
ALTER TABLE commerce.wishlist_item ADD FOREIGN KEY (product_id) REFERENCES commerce.product (id);
ALTER TABLE commerce.restock_request ADD FOREIGN KEY (variant_id) REFERENCES commerce.product_variant (id);
ALTER TABLE commerce.promo_use ADD FOREIGN KEY (promo_id) REFERENCES commerce.promo_code (id);
ALTER TABLE commerce.promo_use ADD FOREIGN KEY (order_id) REFERENCES commerce.sales_order (id);
ALTER TABLE commerce.promo_use ADD FOREIGN KEY (customer_id) REFERENCES commerce.customer (id);
ALTER TABLE commerce.product_review ADD FOREIGN KEY (product_id) REFERENCES commerce.product (id);
ALTER TABLE commerce.product_review ADD FOREIGN KEY (order_line_id) REFERENCES commerce.sales_order_line (id);

CREATE UNIQUE INDEX cash_shift_active_terminal ON commerce.cash_shift (terminal_id) WHERE status <> 'CLOSED';
CREATE UNIQUE INDEX promo_use_active_customer ON commerce.promo_use (promo_id, customer_id) WHERE released_at IS NULL;
CREATE INDEX stock_lot_fefo ON commerce.stock_lot (variant_id, expiry_date);
CREATE INDEX cost_layer_fifo ON commerce.cost_layer (branch_id, variant_id, lot_id, received_at) WHERE qty_left > 0;
CREATE INDEX stock_movement_balance_idx ON commerce.stock_movement (balance_id, at);
CREATE INDEX sales_order_line_order_idx ON commerce.sales_order_line (order_id);
CREATE INDEX payment_order_idx ON commerce.payment (order_id);

CREATE FUNCTION commerce.reject_ledger_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER stock_movement_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON commerce.stock_movement
FOR EACH STATEMENT EXECUTE FUNCTION commerce.reject_ledger_change();
