-- ADR-005: phiên đăng nhập phải thu hồi được. Mỗi lần đăng nhập là một family; mỗi mã dùng một lần rồi đổi mã mới.
CREATE TABLE identity.refresh_token (
    token_hash char(64) PRIMARY KEY,
    family_id uuid NOT NULL,
    user_id uuid NOT NULL REFERENCES identity.app_user (id),
    client varchar(10) NOT NULL CHECK (client IN ('ADMIN_WEB', 'STAFF_APP')),
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    revoked_at timestamptz
);

CREATE INDEX refresh_token_family_idx ON identity.refresh_token (family_id);
CREATE INDEX refresh_token_user_idx ON identity.refresh_token (user_id);
