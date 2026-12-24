-- US-HR-01: ngày nghỉ việc. D-080: người mới có mật khẩu tạm, phải tự đặt mật khẩu ở lần đăng nhập đầu.
ALTER TABLE identity.employee
    ADD COLUMN end_date date,
    ADD CHECK (end_date >= start_date);
ALTER TABLE identity.app_user
    ADD COLUMN must_set_password boolean NOT NULL DEFAULT false;
