package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.workforce.People.Person;

/**
 * Ca bị sửa sau khi công bố: báo người làm, giữ ca cũ để họ so, nhận "Đã xem" hoặc "Mình không đổi được" (FR-SHF-06, D-092).
 * Trả lời không tự đổi ca. Quản lý xem rồi sửa lịch.
 */
@Component
class ShiftChanges {
    /** @param name tên ca chính, null khi là ca ngắn hoặc giờ riêng */
    record Worked(String name, @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    /**
     * @param before     ca của ngày đó mà người làm biết lần cuối, rỗng là nghỉ
     * @param canDecline còn báo được là mình không làm được, tới lúc ca bắt đầu
     */
    record Change(UUID branchId, LocalDate date, List<Worked> before, String changedBy, Instant changedAt, String reason,
                  boolean seen, boolean declined, boolean canDecline) {}

    private record Stored(UUID branchId, LocalDate date, String previous, UUID changedBy, Instant changedAt, String reason,
                          boolean seen, boolean declined) {}

    private static final String SELECT = """
            SELECT branch_id, work_date AS date, previous::text AS previous, changed_by, changed_at, reason,
                   seen_at IS NOT NULL AS seen, declined_at IS NOT NULL AS declined FROM shift_change WHERE\s""";

    private final JdbcClient db;
    private final ObjectMapper json;
    private final Outbox outbox;
    private final Clock clock;

    ShiftChanges(JdbcClient db, ObjectMapper json, Outbox outbox, Clock clock) {
        this.db = db;
        this.json = json;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Các ca của một người trong một ngày ở một nơi. */
    List<Worked> day(UUID branchId, UUID employeeId, LocalDate date) {
        return db.sql("""
                SELECT CASE WHEN t.kind = 'MAIN' AND t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS name,
                       a.start_time AS start, a.end_time AS end
                FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id LEFT JOIN shift_template t ON t.id = a.template_id
                WHERE w.branch_id = ? AND a.employee_id = ? AND a.work_date = ? ORDER BY a.start_time""")
                .params(branchId, employeeId, date).query(Worked.class).list();
    }

    /** Gọi trong giao dịch sửa ca. Đổi nhiều lần khi người làm chưa xem thì vẫn so với ca họ biết lần cuối. */
    void tell(Caller caller, UUID branchId, Person person, LocalDate date, List<Worked> was, String reason) {
        if (person.userId().equals(caller.userId())) return;
        var previous = find(person, branchId, date).filter(c -> !c.seen()).map(c -> read(c.previous())).orElse(was);
        db.sql("DELETE FROM shift_change WHERE employee_id = ? AND work_date = ? AND branch_id = ?")
                .params(person.id(), date, branchId).update();
        if (!previous.equals(day(branchId, person.id(), date))) {
            db.sql("""
                    INSERT INTO shift_change (employee_id, work_date, branch_id, previous, changed_by, changed_at, reason)
                    VALUES (?, ?, ?, ?::jsonb, ?, ?, ?)""")
                    .params(person.id(), date, branchId, write(previous), caller.userId(), now(), reason.isEmpty() ? null : reason).update();
        }
        outbox.add("ScheduleChanged", branchId, Map.of("userId", person.userId(), "date", date, "weekStart", monday(date)));
    }

    /** Các thay đổi từ hôm nay trở đi trong một tuần. */
    List<Change> of(Person person, LocalDate monday, List<Person> known) {
        return db.sql(SELECT + "employee_id = ? AND work_date BETWEEN greatest(?, ?) AND ? ORDER BY work_date")
                .params(person.id(), monday, LocalDate.ofInstant(clock.instant(), Shifts.ZONE), monday.plusDays(6))
                .query(Stored.class).list().stream()
                .map(c -> new Change(c.branchId(), c.date(), read(c.previous()),
                        known.stream().filter(p -> p.userId().equals(c.changedBy())).map(Person::name).findFirst().orElse("Quản lý"),
                        c.changedAt(), c.reason(), c.seen(), c.declined(),
                        !c.declined() && starts(c.branchId(), person, c.date()).filter(at -> at.isAfter(clock.instant())).isPresent()))
                .toList();
    }

    void seen(Person person, UUID branchId, LocalDate date) {
        find(person, branchId, date).orElseThrow(Schedules::notFound);
        db.sql("UPDATE shift_change SET seen_at = coalesce(seen_at, ?) WHERE employee_id = ? AND work_date = ? AND branch_id = ?")
                .params(now(), person.id(), date, branchId).update();
    }

    /** Báo người vừa sửa ca. Ca vẫn đứng tên người này tới khi Quản lý sửa lịch. */
    @Transactional
    void decline(Person person, UUID branchId, LocalDate date) {
        var change = find(person, branchId, date).orElseThrow(Schedules::notFound);
        if (change.declined()) return;
        var starts = starts(branchId, person, date).orElseThrow(() -> Schedules.refused("NO_SHIFT", "Hôm đó bạn không còn ca nào."));
        if (!starts.isAfter(clock.instant())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "TOO_LATE", "Ca đã bắt đầu rồi, bạn gọi Quản lý nhé.");
        }
        // Bấm hai lần liền thì chỉ lần đầu báo.
        var first = db.sql("""
                UPDATE shift_change SET declined_at = ?, seen_at = coalesce(seen_at, ?)
                WHERE employee_id = ? AND work_date = ? AND branch_id = ? AND declined_at IS NULL""")
                .params(now(), now(), person.id(), date, branchId).update() == 1;
        if (first) {
            outbox.add("ShiftDeclined", branchId, Map.of("userId", change.changedBy(), "name", person.name(), "date", date,
                    "weekStart", monday(date)));
        }
    }

    private Optional<Stored> find(Person person, UUID branchId, LocalDate date) {
        return db.sql(SELECT + "employee_id = ? AND work_date = ? AND branch_id = ?")
                .params(person.id(), date, branchId).query(Stored.class).optional();
    }

    private Optional<Instant> starts(UUID branchId, Person person, LocalDate date) {
        return day(branchId, person.id(), date).stream().findFirst().map(s -> date.atTime(s.start()).atZone(Shifts.ZONE).toInstant());
    }

    static LocalDate monday(LocalDate date) {
        return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    private Timestamp now() {
        return Timestamp.from(clock.instant());
    }

    private String write(List<Worked> shifts) {
        try {
            return json.writeValueAsString(shifts);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private List<Worked> read(String shifts) {
        try {
            return json.readValue(shifts, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
