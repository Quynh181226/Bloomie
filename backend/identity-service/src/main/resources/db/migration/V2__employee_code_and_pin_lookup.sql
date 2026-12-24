-- D-078: PIN xác định một người duy nhất và không khóa theo người.
-- D-079: mã nhân viên hiện trên thẻ chấm công và danh sách nhân sự.
ALTER TABLE identity.employee
    ADD COLUMN code varchar(10) NOT NULL UNIQUE,
    ADD COLUMN pin_hmac char(64) UNIQUE,
    DROP COLUMN pin_hash,
    DROP COLUMN pin_failed_count,
    DROP COLUMN pin_locked_until;
