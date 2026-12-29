package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Ca trong lịch đã công bố, cho phần giao việc. Xếp và công bố lịch ở Schedules. */
@Component
class Shifts {
    static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    /** @param name tên ca mẫu như "Sáng", null khi giờ đặt riêng hoặc mẫu đã đổi giờ */
    record Shift(UUID id, UUID employeeId, LocalDate date, String name,
                 @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    record Published(boolean published, Instant publishedAt) {}

    private final JdbcClient db;

    Shifts(JdbcClient db) {
        this.db = db;
    }

    List<Shift> published(UUID branchId, LocalDate from, LocalDate to) {
        return db.sql("""
                SELECT a.id, a.employee_id, a.work_date AS date,
                       CASE WHEN t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS name,
                       a.start_time AS start, a.end_time AS end
                FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id
                LEFT JOIN shift_template t ON t.id = a.template_id
                WHERE w.branch_id = ? AND w.status = 'PUBLISHED' AND a.work_date BETWEEN ? AND ?
                ORDER BY a.work_date, a.start_time, a.end_time, a.id""")
                .params(branchId, from, to).query(Shift.class).list();
    }

    Published week(UUID branchId, LocalDate monday) {
        return db.sql("SELECT published_at FROM weekly_schedule WHERE branch_id = ? AND week_start = ? AND status = 'PUBLISHED'")
                .params(branchId, monday)
                .query((row, n) -> new Published(true, row.getTimestamp(1) == null ? null : row.getTimestamp(1).toInstant()))
                .optional().orElse(new Published(false, null));
    }
}
