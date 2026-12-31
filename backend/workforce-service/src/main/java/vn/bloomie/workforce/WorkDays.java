package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Từng ca đã xếp trong tháng kèm giờ chấm và công. M-12, W-73 và W-74 cùng đọc ở đây nên số luôn khớp nhau. */
@Component
class WorkDays {
    /**
     * UPCOMING chưa vào và ca chưa hết, WORKING đang trong ca. Ca đã hết: MISSING_IN, MISSING_OUT là thiếu một lượt chấm,
     * ABSENT là không chấm lượt nào.
     */
    enum State { UPCOMING, WORKING, DONE, MISSING_IN, MISSING_OUT, ABSENT }

    enum Decision { PENDING, APPROVED, REJECTED }

    /** Yêu cầu chỉnh công của ca đó, mới nhất đứng đầu, không gồm yêu cầu đã bị thay. */
    record Request(String field, Instant time, String reason, String status, String reviewNote, Instant requestedAt) {}

    /**
     * @param workedMin      công trong ca, 0 khi còn thiếu lượt chấm
     * @param extraMin       phút ở lại sau ca, 0 khi dưới 15 phút
     * @param overtimeStatus null khi không có phần ở lại
     * @param overtimeMin    phần ở lại đã được duyệt
     */
    record Day(UUID shiftId, UUID attendanceId, UUID branchId, UUID employeeId, LocalDate date, String shiftName,
               @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end,
               Instant checkInAt, Instant checkOutAt, State state, int lateMin, int earlyLeaveMin, int workedMin, boolean photoMissing,
               int extraMin, Decision overtimeStatus, int overtimeMin, String overtimeNote, List<Request> requests) {
        boolean incomplete() {
            return state == State.MISSING_IN || state == State.MISSING_OUT;
        }
    }

    /**
     * @param workDays số ngày có công
     * @param missing  ca thiếu giờ vào hoặc giờ ra
     * @param absent   ca không chấm lượt nào
     */
    record Total(int workDays, int workedMin, int overtimeMin, int lateCount, int lateMin, int earlyLeaveMin, int missing, int absent) {}

    private record Row(UUID shiftId, UUID attendanceId, UUID branchId, UUID employeeId, LocalDate date, String shiftName, LocalTime start,
                       LocalTime end, Instant checkInAt, Instant checkOutAt, int lateMin, int earlyLeaveMin, int workedMin,
                       boolean photoMissing, String overtimeStatus, int overtimeMin, String overtimeNote) {}

    private record Asked(UUID attendanceId, String field, Instant time, String reason, String status, String reviewNote, Instant requestedAt) {}

    private static final String SELECT = """
            SELECT a.id AS shift_id, r.id AS attendance_id, w.branch_id, a.employee_id, a.work_date AS date,
                   CASE WHEN t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS shift_name,
                   a.start_time AS start, a.end_time AS end, r.check_in_at, r.check_out_at, coalesce(r.late_min, 0) AS late_min,
                   coalesce(r.early_leave_min, 0) AS early_leave_min, coalesce(r.worked_min, 0) AS worked_min,
                   coalesce(r.photo_missing, false) AS photo_missing, r.overtime_status,
                   coalesce(r.approved_ot_min, 0) AS overtime_min, r.overtime_note
            FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id
            LEFT JOIN shift_template t ON t.id = a.template_id LEFT JOIN attendance_record r ON r.assignment_id = a.id
            WHERE w.status = 'PUBLISHED' AND a.work_date BETWEEN ? AND ? AND %s = ? ORDER BY a.work_date, a.start_time, a.id""";

    private final JdbcClient db;
    private final Clock clock;

    WorkDays(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    List<Day> atBranch(UUID branchId, YearMonth month) {
        return read("w.branch_id", branchId, month);
    }

    /** Mọi nơi người đó làm trong tháng (D-065). */
    List<Day> ofEmployee(UUID employeeId, YearMonth month) {
        return read("a.employee_id", employeeId, month);
    }

    static Total total(Collection<Day> days) {
        return new Total((int) days.stream().filter(d -> d.workedMin() > 0).map(Day::date).distinct().count(),
                days.stream().mapToInt(Day::workedMin).sum(), days.stream().mapToInt(Day::overtimeMin).sum(),
                (int) days.stream().filter(d -> d.lateMin() > 0).count(), days.stream().mapToInt(Day::lateMin).sum(),
                days.stream().mapToInt(Day::earlyLeaveMin).sum(), (int) days.stream().filter(Day::incomplete).count(),
                (int) days.stream().filter(d -> d.state() == State.ABSENT).count());
    }

    private List<Day> read(String column, UUID id, YearMonth month) {
        var rows = db.sql(SELECT.formatted(column)).params(month.atDay(1), month.atEndOfMonth(), id).query(Row.class).list();
        var records = rows.stream().map(Row::attendanceId).filter(r -> r != null).toList();
        var asked = new HashMap<UUID, List<Request>>();
        if (!records.isEmpty()) {
            db.sql("""
                    SELECT attendance_id, field, new_value AS time, reason, status, review_note, requested_at FROM attendance_adjustment
                    WHERE attendance_id IN (:records) AND status <> 'REPLACED' ORDER BY requested_at DESC, id""")
                    .param("records", records).query(Asked.class).list().forEach(a -> asked.computeIfAbsent(a.attendanceId(), r -> new ArrayList<>())
                            .add(new Request(a.field(), a.time(), a.reason(), a.status(), a.reviewNote(), a.requestedAt())));
        }
        var now = WorkTime.local(clock.instant());
        return rows.stream().map(r -> day(r, now, asked.getOrDefault(r.attendanceId(), List.of()))).toList();
    }

    private static Day day(Row r, LocalDateTime now, List<Request> requests) {
        var end = r.date().atTime(r.end());
        var extra = r.checkOutAt() == null || r.checkInAt() == null ? 0 : WorkTime.extra(end, WorkTime.local(r.checkOutAt()));
        var overtime = extra == 0 ? null : r.overtimeStatus() == null ? Decision.PENDING : Decision.valueOf(r.overtimeStatus());
        return new Day(r.shiftId(), r.attendanceId(), r.branchId(), r.employeeId(), r.date(), r.shiftName(), r.start(), r.end(),
                r.checkInAt(), r.checkOutAt(), state(r, now.isBefore(end)), r.lateMin(), r.earlyLeaveMin(), r.workedMin(), r.photoMissing(),
                extra, overtime, r.overtimeMin(), r.overtimeNote(), requests);
    }

    private static State state(Row r, boolean running) {
        if (r.checkInAt() != null && r.checkOutAt() != null) return State.DONE;
        if (running) return r.checkInAt() == null ? State.UPCOMING : State.WORKING;
        if (r.checkInAt() != null) return State.MISSING_OUT;
        return r.checkOutAt() != null ? State.MISSING_IN : State.ABSENT;
    }
}
