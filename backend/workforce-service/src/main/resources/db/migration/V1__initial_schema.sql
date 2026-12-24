-- DOC-25 v2.0 / ADR-004. References outside this schema are UUIDs validated by services.

CREATE TABLE workforce.shift_template (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    name varchar(30) NOT NULL,
    kind varchar(5) NOT NULL CHECK (kind IN ('MAIN', 'SHORT')),
    start_time time NOT NULL,
    end_time time NOT NULL,
    headcount_weekday smallint,
    headcount_weekend smallint,
    CHECK (end_time > start_time),
    CHECK (headcount_weekday >= 1 AND headcount_weekend >= 1)
);

CREATE TABLE workforce.weekly_schedule (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    week_start date NOT NULL,
    status varchar(12) NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED')),
    understaff_reason text,
    published_at timestamptz,
    UNIQUE (branch_id, week_start)
);

CREATE TABLE workforce.shift_availability (
    id uuid PRIMARY KEY,
    employee_id uuid NOT NULL,
    work_date date NOT NULL,
    start_time time NOT NULL,
    end_time time NOT NULL,
    UNIQUE (employee_id, work_date),
    CHECK (end_time > start_time)
);

CREATE TABLE workforce.shift_assignment (
    id uuid PRIMARY KEY,
    schedule_id uuid NOT NULL,
    employee_id uuid NOT NULL,
    work_date date NOT NULL,
    template_id uuid,
    start_time time NOT NULL,
    end_time time NOT NULL,
    CHECK (end_time > start_time)
);

CREATE TABLE workforce.attendance_record (
    id uuid PRIMARY KEY,
    assignment_id uuid NOT NULL UNIQUE,
    check_in_at timestamptz,
    check_in_terminal_id uuid,
    check_in_photo_url text,
    check_out_at timestamptz,
    check_out_terminal_id uuid,
    check_out_photo_url text,
    photo_missing boolean NOT NULL DEFAULT false,
    late_min int DEFAULT 0,
    early_leave_min int DEFAULT 0,
    worked_min int,
    approved_ot_min int DEFAULT 0
);

CREATE TABLE workforce.attendance_adjustment (
    id uuid PRIMARY KEY,
    attendance_id uuid NOT NULL,
    requested_by uuid NOT NULL,
    field varchar(10) NOT NULL CHECK (field IN ('CHECK_IN', 'CHECK_OUT')),
    old_value timestamptz,
    new_value timestamptz NOT NULL,
    reason text NOT NULL,
    status varchar(12) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    reviewed_by uuid,
    review_note text,
    reviewed_at timestamptz
);

CREATE TABLE workforce.timesheet_period (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    month date NOT NULL,
    status varchar(10) NOT NULL CHECK (status IN ('OPEN', 'CLOSED')),
    closed_by uuid,
    closed_at timestamptz,
    UNIQUE (branch_id, month)
);

CREATE TABLE workforce.timesheet_confirmation (
    id uuid PRIMARY KEY,
    period_id uuid NOT NULL,
    employee_id uuid NOT NULL,
    worked_min int NOT NULL,
    confirmed_at timestamptz,
    confirmed_by uuid,
    substitute_reason text,
    UNIQUE (period_id, employee_id)
);

CREATE TABLE workforce.task_template (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    content varchar(160) NOT NULL,
    suggested_part varchar(10) CHECK (suggested_part IN ('START', 'DURING', 'END')),
    photo_required boolean NOT NULL DEFAULT false,
    active boolean NOT NULL DEFAULT true
);

CREATE TABLE workforce.task (
    id uuid PRIMARY KEY,
    branch_id uuid NOT NULL,
    assignee_id uuid,
    shift_assignment_id uuid,
    work_date date NOT NULL,
    title varchar(160) NOT NULL,
    due_at timestamptz NOT NULL,
    photo_required boolean NOT NULL DEFAULT false,
    repeat_group uuid,
    status varchar(10) NOT NULL CHECK (status IN ('TODO', 'DONE', 'MISSED', 'CANCELLED')),
    done_at timestamptz,
    photo_url text,
    return_note text
);

ALTER TABLE workforce.shift_assignment ADD FOREIGN KEY (schedule_id) REFERENCES workforce.weekly_schedule (id);
ALTER TABLE workforce.shift_assignment ADD FOREIGN KEY (template_id) REFERENCES workforce.shift_template (id);
ALTER TABLE workforce.attendance_record ADD FOREIGN KEY (assignment_id) REFERENCES workforce.shift_assignment (id);
ALTER TABLE workforce.attendance_adjustment ADD FOREIGN KEY (attendance_id) REFERENCES workforce.attendance_record (id);
ALTER TABLE workforce.timesheet_confirmation ADD FOREIGN KEY (period_id) REFERENCES workforce.timesheet_period (id);
ALTER TABLE workforce.task ADD FOREIGN KEY (shift_assignment_id) REFERENCES workforce.shift_assignment (id);

CREATE INDEX shift_assignment_employee_idx ON workforce.shift_assignment (employee_id, work_date);
