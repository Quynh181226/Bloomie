package vn.bloomie.workforce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.workforce.Attendance.Action;

/** Ảnh lúc chấm công. Chỉ giữ số ngày ghi trong Cài đặt rồi tự xóa, giờ công thì còn. */
@Component
class AttendancePhotos {
    private static final int MAX = 3_000_000;
    private static final Pattern FORMAT = Pattern.compile("data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}");

    record Owner(UUID branchId, UUID employeeId) {}

    private final JdbcClient db;
    private final Clock clock;

    AttendancePhotos(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    /** Trả về false khi không có ảnh dùng được. Lượt chấm vẫn ghi, vì webcam hỏng không phải lỗi của người làm. */
    boolean save(UUID recordId, Action action, String photo, int days) {
        if (photo == null || photo.length() > MAX || !FORMAT.matcher(photo).matches()) return false;
        db.sql("INSERT INTO attendance_photo (attendance_id, kind, data, delete_at) VALUES (?, ?, ?, ?)")
                .params(recordId, action.name(), photo, Timestamp.from(clock.instant().plus(Duration.ofDays(days)))).update();
        db.sql("UPDATE attendance_record SET " + (action == Action.IN ? "check_in_photo_url" : "check_out_photo_url") + " = ? WHERE id = ?")
                .params("/v1/attendance/" + recordId + "/photos/" + action, recordId).update();
        return true;
    }

    /** Người trong ảnh và nơi chấm. */
    Owner owner(UUID recordId) {
        return db.sql("""
                SELECT w.branch_id, a.employee_id FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id
                JOIN weekly_schedule w ON w.id = a.schedule_id WHERE r.id = ?""").param(recordId).query(Owner.class).optional().orElseThrow(Schedules::notFound);
    }

    String read(UUID recordId, Action action) {
        return db.sql("SELECT data FROM attendance_photo WHERE attendance_id = ? AND kind = ?").params(recordId, action.name())
                .query(String.class).optional().orElseThrow(Schedules::notFound);
    }

    @Scheduled(initialDelayString = "PT5M", fixedDelayString = "PT1H")
    @Transactional
    void deleteOld() {
        db.sql("""
                WITH old AS (DELETE FROM attendance_photo WHERE delete_at <= ? RETURNING attendance_id, kind)
                UPDATE attendance_record r SET
                    check_in_photo_url = CASE WHEN EXISTS (SELECT FROM old WHERE attendance_id = r.id AND kind = 'IN') THEN NULL ELSE check_in_photo_url END,
                    check_out_photo_url = CASE WHEN EXISTS (SELECT FROM old WHERE attendance_id = r.id AND kind = 'OUT') THEN NULL ELSE check_out_photo_url END
                WHERE r.id IN (SELECT attendance_id FROM old)""").param(Timestamp.from(clock.instant())).update();
    }
}
