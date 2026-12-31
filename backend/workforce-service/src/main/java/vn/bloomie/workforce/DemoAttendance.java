package vn.bloomie.workforce;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * GIỜ CHẤM CÔNG GIẢ của tháng trước và những ngày đã qua của tháng này, chỉ có khi bật profile `demo`.
 * Tháng trước đã hết nên thử được cả đường: xin chỉnh công, duyệt, gửi bảng công, xác nhận, chốt.
 */
@Component
@Profile("demo")
@Order(2)
class DemoAttendance implements ApplicationRunner {
    private final JdbcClient db;
    private final Clock clock;

    DemoAttendance(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        var store = DemoTasks.fixedId("Cửa hàng 1");
        var today = LocalDate.ofInstant(clock.instant(), Shifts.ZONE);
        var month = YearMonth.from(today).minusMonths(1);
        // Tháng trước đã có lượt chấm thì không đụng vào.
        if (db.sql("""
                SELECT EXISTS (SELECT FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id
                    JOIN weekly_schedule w ON w.id = a.schedule_id WHERE w.branch_id = ? AND a.work_date BETWEEN ? AND ?)""")
                .params(store, month.atDay(1), month.atEndOfMonth()).query(Boolean.class).single()) return;
        var vy = DemoTasks.fixedId("NV003");
        var manager = DemoTasks.fixedId("NV002");

        for (var day = month.atDay(1); !day.isAfter(month.atEndOfMonth()); day = day.plusDays(1)) {
            if (day.getDayOfWeek() == DayOfWeek.SUNDAY) continue;
            var schedule = schedule(store, day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)));
            assign(schedule, store, vy, day, "Sáng", "06:45", "14:45");
            assign(schedule, store, manager, day, "Chiều", "14:45", "22:45");
        }
        var own = clock(vy, month.atDay(1), today.minusDays(1), "06:43", "14:46", month);
        var boss = clock(manager, month.atDay(1), today.minusDays(1), "14:43", "22:46", month);

        punch(own.get(2), "06:43", null, 0, 0);
        punch(own.get(7), "06:51", "14:46", 6, 474);
        punch(own.get(11), "06:43", "15:45", 0, 480);
        punch(boss.get(2), "14:43", null, 0, 0);
    }

    private UUID schedule(UUID store, LocalDate monday) {
        db.sql("""
                INSERT INTO weekly_schedule (id, branch_id, week_start, status, published_at, understaff_reason)
                SELECT ?, ?, ?, 'PUBLISHED', ?, 'Chủ nhật chưa có người'
                WHERE NOT EXISTS (SELECT FROM weekly_schedule WHERE branch_id = ? AND week_start = ?)""")
                .params(UUID.randomUUID(), store, monday, DemoTasks.at(monday.minusDays(1), "18:20"), store, monday).update();
        return db.sql("SELECT id FROM weekly_schedule WHERE branch_id = ? AND week_start = ?").params(store, monday).query(UUID.class).single();
    }

    private void assign(UUID schedule, UUID store, UUID employee, LocalDate day, String shift, String start, String end) {
        db.sql("""
                INSERT INTO shift_assignment (id, schedule_id, employee_id, work_date, template_id, start_time, end_time)
                SELECT ?, ?, ?, ?, (SELECT id FROM shift_template WHERE branch_id = ? AND name = ? AND kind = 'MAIN' LIMIT 1), ?, ?
                WHERE NOT EXISTS (SELECT FROM shift_assignment WHERE employee_id = ? AND work_date = ?)""")
                .params(UUID.randomUUID(), schedule, employee, day, store, shift, LocalTime.parse(start), LocalTime.parse(end), employee, day).update();
    }

    private record Slot(UUID id, LocalDate day) {}

    /** Chấm đủ hai lượt cho các ca chưa ai chấm. Trả về các ca trong tháng, ca gần nhất đứng đầu. */
    private List<Slot> clock(UUID employee, LocalDate from, LocalDate to, String in, String out, YearMonth month) {
        var kept = new ArrayList<Slot>();
        for (var slot : db.sql("""
                SELECT a.id, a.work_date AS day FROM shift_assignment a
                WHERE a.employee_id = ? AND a.work_date BETWEEN ? AND ? AND a.start_time IN ('06:45', '14:45')
                  AND a.end_time - a.start_time = interval '8 hours' AND NOT EXISTS (SELECT FROM attendance_record r WHERE r.assignment_id = a.id)
                ORDER BY a.work_date DESC""").params(employee, from, to).query(Slot.class).list()) {
            punch(slot, in, out, 0, 480);
            if (YearMonth.from(slot.day()).equals(month)) kept.add(slot);
        }
        return kept;
    }

    private void punch(Slot slot, String in, String out, int late, int worked) {
        db.sql("""
                INSERT INTO attendance_record (id, assignment_id, check_in_at, check_out_at, late_min, early_leave_min, worked_min) VALUES (?, ?, ?, ?, ?, 0, ?)
                ON CONFLICT (assignment_id) DO UPDATE SET check_in_at = excluded.check_in_at, check_out_at = excluded.check_out_at,
                    late_min = excluded.late_min, worked_min = excluded.worked_min""")
                .params(UUID.randomUUID(), slot.id(), DemoTasks.at(slot.day(), in), out == null ? null : DemoTasks.at(slot.day(), out), late, worked).update();
    }
}
