-- Ảnh webcam lúc bấm Vào ca, Ra ca, dạng data URL. Để tạm trong DB vì chưa dựng MinIO, như task_photo.
-- delete_at tính theo Cài đặt "giữ ảnh" ở lúc chụp (60 ngày); đổi mức chỉ áp cho ảnh chụp sau đó (FR-SYS-12).
CREATE TABLE workforce.attendance_photo (
    attendance_id uuid NOT NULL REFERENCES workforce.attendance_record (id) ON DELETE CASCADE,
    kind varchar(3) NOT NULL CHECK (kind IN ('IN', 'OUT')),
    data text NOT NULL,
    delete_at timestamptz NOT NULL,
    PRIMARY KEY (attendance_id, kind)
);
CREATE INDEX attendance_photo_delete_idx ON workforce.attendance_photo (delete_at);
