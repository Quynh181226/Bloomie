-- W-50, W-51, W-52: những ô Figma có mà V1 chưa có chỗ lưu.
ALTER TABLE commerce.supplier
    ADD COLUMN contact varchar(80),
    ADD COLUMN industry varchar(20) CHECK (industry IN ('FASHION', 'COSMETIC', 'ACCESSORY')),
    ADD COLUMN address varchar(200),
    ADD COLUMN active boolean NOT NULL DEFAULT true;

ALTER TABLE commerce.purchase_order
    ADD COLUMN ordered_on date NOT NULL,
    ADD COLUMN expected_on date,
    ADD COLUMN note varchar(300);

ALTER TABLE commerce.goods_receipt ADD COLUMN code varchar(20) NOT NULL UNIQUE;

-- Một đơn đặt chỉ có một phiếu nhận: nhận xong là xong đơn (BR-23).
CREATE UNIQUE INDEX goods_receipt_order_idx ON commerce.goods_receipt (po_id);

CREATE SEQUENCE commerce.purchase_order_code_seq;
CREATE SEQUENCE commerce.goods_receipt_code_seq;

-- Khóa ngoại dùng khi đọc danh sách đơn, phiếu và khi Quản lý sửa giá một dòng.
CREATE INDEX purchase_order_line_order_idx ON commerce.purchase_order_line (po_id);
CREATE INDEX goods_receipt_line_receipt_idx ON commerce.goods_receipt_line (receipt_id);
CREATE INDEX cost_layer_receipt_line_idx ON commerce.cost_layer (receipt_line_id);
