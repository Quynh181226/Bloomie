package vn.bloomie.workforce;

import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.UUID;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** LỊCH VÀ VIỆC GIẢ để chạy thử, chỉ có khi bật profile `demo`. Lịch đã công bố cho tuần trước, tuần này, tuần sau. */
@Component
@Profile("demo")
@Order(1)
class DemoTasks implements ApplicationRunner {
    private final JdbcClient db;
    private final Clock clock;

    DemoTasks(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // Đã có dữ liệu thì không đụng vào.
        if (db.sql("SELECT EXISTS (SELECT FROM weekly_schedule)").query(Boolean.class).single()) return;
        var today = LocalDate.ofInstant(clock.instant(), Shifts.ZONE);
        var store = fixedId("Cửa hàng 1");
        var manager = fixedId("NV002");
        var vy = fixedId("NV003");
        var morning = mainShift(store, "Sáng", "06:45", "14:45");
        var evening = mainShift(store, "Chiều", "14:45", "22:45");
        shortShift(store, "Đầu sáng", "06:45", "10:45");
        shortShift(store, "Trưa", "10:45", "14:45");
        shortShift(store, "Đầu chiều", "14:45", "18:45");
        shortShift(store, "Tối", "18:45", "22:45");
        shortShift(store, "Chiều tối", "16:45", "22:45");

        var monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        for (var week = monday.minusWeeks(1); !week.isAfter(monday.plusWeeks(1)); week = week.plusWeeks(1)) {
            var schedule = UUID.randomUUID();
            db.sql("""
                    INSERT INTO weekly_schedule (id, branch_id, week_start, status, published_at, understaff_reason)
                    VALUES (?, ?, ?, 'PUBLISHED', ?, 'Chủ nhật chưa có người')""")
                    .params(schedule, store, week, at(today.isBefore(week) ? today.minusDays(1) : week.minusDays(1), "18:20")).update();
            for (var day = week; day.isBefore(week.plusDays(6)); day = day.plusDays(1)) {
                assign(schedule, vy, day, morning, "06:45", "14:45");
                assign(schedule, manager, day, evening, "14:45", "22:45");
            }
        }

        template(store, "Kiểm máy in hóa đơn", "START", false);
        template(store, "Đếm tiền đầu ca", "START", false);
        template(store, "Kiểm tester kem nền, thay cây hết", "DURING", true);
        template(store, "Dọn phòng thử đồ", "DURING", true);
        template(store, "Lau kệ, tắt đèn trưng bày", "END", false);

        task(store, vy, today.minusDays(1), "14:00", "Dán lại tem giá kệ son", false);
        task(store, vy, today, "10:00", "Kiểm tester kem nền, thay cây hết", false);
        task(store, vy, today, "14:30", "Dọn phòng thử đồ", true);
        task(store, manager, today, "22:00", "Lau kệ, tắt đèn trưng bày", false);
    }

    /** Cửa hàng mẫu chỉ có hai người đi làm nên mỗi ca cần một người. */
    private UUID mainShift(UUID branch, String name, String start, String end) {
        return shiftTemplate(branch, name, "MAIN", start, end, 1);
    }

    private void shortShift(UUID branch, String name, String start, String end) {
        shiftTemplate(branch, name, "SHORT", start, end, null);
    }

    private UUID shiftTemplate(UUID branch, String name, String kind, String start, String end, Integer headcount) {
        var id = UUID.randomUUID();
        db.sql("""
                INSERT INTO shift_template (id, branch_id, name, kind, start_time, end_time, headcount_weekday, headcount_weekend)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)""")
                .params(id, branch, name, kind, LocalTime.parse(start), LocalTime.parse(end), headcount, headcount).update();
        return id;
    }

    private void assign(UUID schedule, UUID employee, LocalDate day, UUID template, String start, String end) {
        db.sql("INSERT INTO shift_assignment (id, schedule_id, employee_id, work_date, template_id, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), schedule, employee, day, template, LocalTime.parse(start), LocalTime.parse(end)).update();
    }

    private void template(UUID branch, String content, String part, boolean photo) {
        db.sql("INSERT INTO task_template (id, branch_id, content, suggested_part, photo_required) VALUES (?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), branch, content, part, photo).update();
    }

    /** Chủ nhật không ai có ca trong lịch mẫu nên không có việc. */
    private void task(UUID branch, UUID employee, LocalDate day, String due, String title, boolean photo) {
        db.sql("""
                INSERT INTO task (id, branch_id, assignee_id, shift_assignment_id, work_date, title, due_at, photo_required, status, created_by)
                SELECT ?, ?, employee_id, id, work_date, ?, ?, ?, 'TODO', ? FROM shift_assignment WHERE employee_id = ? AND work_date = ?""")
                .params(UUID.randomUUID(), branch, title, at(day, due), photo, fixedId("user NV002"), employee, day).update();
    }

    static Timestamp at(LocalDate day, String time) {
        return Timestamp.from(day.atTime(LocalTime.parse(time)).atZone(Shifts.ZONE).toInstant());
    }

    /** Phải giống DemoData của identity-service để ca và việc trỏ đúng người, đúng cửa hàng. */
    static UUID fixedId(String name) {
        return UUID.nameUUIDFromBytes(("bloomie-demo/" + name).getBytes(StandardCharsets.UTF_8));
    }
}
