-- DOC-25 v2.0 / ADR-004. References outside this schema are UUIDs validated by services.

CREATE TABLE payroll.salary_policy (
    id uuid PRIMARY KEY,
    employee_id uuid NOT NULL,
    effective_from date NOT NULL,
    pay_type varchar(10) NOT NULL CHECK (pay_type IN ('HOURLY', 'DAILY', 'MONTHLY')),
    rate bigint NOT NULL,
    allowance bigint NOT NULL DEFAULT 0,
    ot_weekday_pct smallint NOT NULL DEFAULT 150,
    ot_weekend_pct smallint NOT NULL DEFAULT 200,
    ot_holiday_pct smallint NOT NULL DEFAULT 300,
    attendance_bonus bigint NOT NULL DEFAULT 0,
    CHECK (ot_weekday_pct >= 150 AND ot_weekend_pct >= 200 AND ot_holiday_pct >= 300)
);

CREATE TABLE payroll.advance_request (
    id uuid PRIMARY KEY,
    employee_id uuid NOT NULL,
    month date NOT NULL,
    amount bigint NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'PAID')),
    approved_by uuid
);

CREATE TABLE payroll.payroll_run (
    id uuid PRIMARY KEY,
    store_id uuid NOT NULL,
    month date NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('DRAFT', 'LOCKED', 'PAID')),
    locked_by uuid,
    locked_at timestamptz,
    paid_at timestamptz,
    UNIQUE (store_id, month)
);

CREATE TABLE payroll.payslip (
    id uuid PRIMARY KEY,
    payroll_run_id uuid NOT NULL,
    employee_id uuid NOT NULL,
    worked_min int NOT NULL,
    net_pay bigint NOT NULL,
    status varchar(12) NOT NULL CHECK (status IN ('ISSUED', 'CONFIRMED', 'DISPUTED')),
    UNIQUE (payroll_run_id, employee_id)
);

CREATE TABLE payroll.payslip_item (
    id uuid PRIMARY KEY,
    payslip_id uuid NOT NULL,
    kind varchar(15) NOT NULL CHECK (kind IN ('BASE', 'OVERTIME', 'ALLOWANCE', 'COMMISSION', 'BONUS', 'ADVANCE', 'COMPENSATION', 'ADJUSTMENT')),
    amount bigint NOT NULL,
    doc_no varchar(40),
    note text,
    CHECK (kind <> 'COMPENSATION' OR doc_no IS NOT NULL)
);

CREATE TABLE payroll.payslip_feedback (
    id uuid PRIMARY KEY,
    payslip_id uuid NOT NULL,
    message text NOT NULL,
    reply text,
    replied_by uuid
);

CREATE TABLE payroll.compensation (
    id uuid PRIMARY KEY,
    employee_id uuid NOT NULL,
    doc_no varchar(40) NOT NULL UNIQUE,
    month date NOT NULL,
    total bigint NOT NULL,
    deducted bigint NOT NULL,
    self_pay bigint NOT NULL DEFAULT 0,
    self_pay_due date,
    self_paid_at timestamptz,
    CHECK (deducted >= 0 AND self_pay >= 0 AND deducted + self_pay = total)
);

ALTER TABLE payroll.payslip ADD FOREIGN KEY (payroll_run_id) REFERENCES payroll.payroll_run (id);
ALTER TABLE payroll.payslip_item ADD FOREIGN KEY (payslip_id) REFERENCES payroll.payslip (id);
ALTER TABLE payroll.payslip_feedback ADD FOREIGN KEY (payslip_id) REFERENCES payroll.payslip (id);

CREATE INDEX salary_policy_employee_idx ON payroll.salary_policy (employee_id, effective_from DESC);
