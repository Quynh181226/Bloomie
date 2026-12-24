-- W-80, M-20: ghi chú của việc và người giao (ID của app_user, khác schema nên không FK). Bảng chưa có dữ liệu.
ALTER TABLE workforce.task
    ADD COLUMN note varchar(300) NOT NULL DEFAULT '',
    ADD COLUMN created_by uuid NOT NULL;

-- BR-33: lịch đổi, ca bị xóa thì việc còn lại và thành "chưa có người làm".
ALTER TABLE workforce.task DROP CONSTRAINT task_shift_assignment_id_fkey;
ALTER TABLE workforce.task ADD FOREIGN KEY (shift_assignment_id) REFERENCES workforce.shift_assignment (id) ON DELETE SET NULL;

-- Ảnh xác nhận, dạng data URL. Để tạm trong DB vì chưa dựng MinIO; khi có thì chuyển sang và đổi task.photo_url.
CREATE TABLE workforce.task_photo (
    task_id uuid PRIMARY KEY REFERENCES workforce.task (id) ON DELETE CASCADE,
    data text NOT NULL
);

CREATE INDEX task_branch_idx ON workforce.task (branch_id, work_date);
CREATE INDEX task_assignee_idx ON workforce.task (assignee_id, work_date);
