-- DOC-25 v2.0 / ADR-004. References outside this schema are UUIDs validated by services.

CREATE TABLE identity.store (
    id uuid PRIMARY KEY,
    name varchar(120) NOT NULL,
    created_at timestamptz NOT NULL
);

CREATE TABLE identity.branch (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    name varchar(120) NOT NULL,
    kind varchar(10) NOT NULL CHECK (kind IN ('STORE', 'WAREHOUSE')),
    address text,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE identity.store_terminal (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    name varchar(60) NOT NULL,
    device_token_hash text NOT NULL UNIQUE,
    can_clock_in boolean NOT NULL DEFAULT true,
    registered_by uuid NOT NULL,
    registered_at timestamptz NOT NULL,
    revoked_at timestamptz
);

CREATE TABLE identity.app_user (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    phone varchar(15) NOT NULL UNIQUE,
    email varchar(120) NOT NULL UNIQUE,
    password_hash text NOT NULL,
    failed_login_count smallint NOT NULL DEFAULT 0,
    locked_until timestamptz,
    status varchar(20) NOT NULL CHECK (status IN ('active', 'locked', 'disabled')),
    CHECK (failed_login_count >= 0)
);

CREATE TABLE identity.role (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    code varchar(30) NOT NULL CHECK (code IN ('OWNER', 'MANAGER', 'STAFF')),
    name varchar(60) NOT NULL,
    is_system boolean NOT NULL DEFAULT false,
    UNIQUE (store_id, code)
);

CREATE TABLE identity.role_permission (
    role_id uuid,
    permission_code varchar(60),
    scope varchar(10) NOT NULL CHECK (scope IN ('ALL', 'OWN')),
    PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE identity.user_role (
    user_id uuid,
    role_id uuid,
    branch_id uuid,
    PRIMARY KEY (user_id, role_id, branch_id)
);

CREATE TABLE identity.setting (
    branch_id uuid,
    key varchar(60),
    value jsonb NOT NULL,
    updated_by uuid,
    updated_at timestamptz NOT NULL,
    PRIMARY KEY (branch_id, key)
);

CREATE TABLE identity.audit_log (
    id bigserial PRIMARY KEY,
    branch_id uuid,
    actor_id uuid,
    entity varchar(40) NOT NULL,
    entity_id uuid NOT NULL,
    action varchar(30) NOT NULL,
    old_value jsonb,
    new_value jsonb,
    reason text,
    at timestamptz NOT NULL
);

CREATE TABLE identity.email_code (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL,
    code_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    attempts smallint NOT NULL DEFAULT 0,
    used_at timestamptz,
    CHECK (attempts >= 0)
);

CREATE TABLE identity.employee (
    id uuid PRIMARY KEY,
    user_id uuid UNIQUE,
    branch_id uuid NOT NULL,
    full_name varchar(120) NOT NULL,
    employment_type varchar(10) NOT NULL CHECK (employment_type IN ('FULL_TIME', 'PART_TIME')),
    start_date date NOT NULL,
    status varchar(15) NOT NULL CHECK (status IN ('working', 'left')),
    pin_hash text,
    pin_failed_count smallint NOT NULL DEFAULT 0,
    pin_locked_until timestamptz,
    CHECK (pin_failed_count >= 0)
);

ALTER TABLE identity.branch ADD FOREIGN KEY (store_id) REFERENCES identity.store (id);
ALTER TABLE identity.store_terminal ADD FOREIGN KEY (branch_id) REFERENCES identity.branch (id);
ALTER TABLE identity.store_terminal ADD FOREIGN KEY (registered_by) REFERENCES identity.app_user (id);
ALTER TABLE identity.app_user ADD FOREIGN KEY (store_id) REFERENCES identity.store (id);
ALTER TABLE identity.role ADD FOREIGN KEY (store_id) REFERENCES identity.store (id);
ALTER TABLE identity.role_permission ADD FOREIGN KEY (role_id) REFERENCES identity.role (id);
ALTER TABLE identity.user_role ADD FOREIGN KEY (user_id) REFERENCES identity.app_user (id);
ALTER TABLE identity.user_role ADD FOREIGN KEY (role_id) REFERENCES identity.role (id);
ALTER TABLE identity.user_role ADD FOREIGN KEY (branch_id) REFERENCES identity.branch (id);
ALTER TABLE identity.setting ADD FOREIGN KEY (branch_id) REFERENCES identity.branch (id);
ALTER TABLE identity.setting ADD FOREIGN KEY (updated_by) REFERENCES identity.app_user (id);
ALTER TABLE identity.audit_log ADD FOREIGN KEY (branch_id) REFERENCES identity.branch (id);
ALTER TABLE identity.audit_log ADD FOREIGN KEY (actor_id) REFERENCES identity.app_user (id);
ALTER TABLE identity.email_code ADD FOREIGN KEY (user_id) REFERENCES identity.app_user (id);
ALTER TABLE identity.employee ADD FOREIGN KEY (user_id) REFERENCES identity.app_user (id);
ALTER TABLE identity.employee ADD FOREIGN KEY (branch_id) REFERENCES identity.branch (id);

CREATE INDEX audit_log_entity_idx ON identity.audit_log (entity, entity_id, at DESC);
CREATE INDEX email_code_user_idx ON identity.email_code (user_id, expires_at DESC);

CREATE FUNCTION identity.reject_ledger_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER audit_log_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON identity.audit_log
FOR EACH STATEMENT EXECUTE FUNCTION identity.reject_ledger_change();
