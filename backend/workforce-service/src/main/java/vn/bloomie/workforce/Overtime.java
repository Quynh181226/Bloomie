package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.workforce.Corrections.Decision;
import vn.bloomie.workforce.People.Person;

/** Giờ ở lại sau ca, tab Làm thêm của W-74. Không duyệt thì không tính công (BR-17, FR-ATT-06, D-094). */
@Service
class Overtime {
    /** @param id mã lượt chấm công */
    record Extra(UUID id, UUID employeeId, String name, LocalDate date, String shiftName, @JsonFormat(pattern = "HH:mm") LocalTime start,
                 @JsonFormat(pattern = "HH:mm") LocalTime end, Instant checkOutAt, int extraMin, WorkDays.Decision status, String decidedBy,
                 Instant decidedAt, String note, boolean mine, boolean canDecide) {}

    private record Made(UUID by, Instant at) {}

    private record Row(UUID branchId, UUID employeeId, LocalDate date, LocalTime end, Instant checkInAt, Instant checkOutAt, String overtimeStatus,
                       UUID overtimeBy, Instant overtimeAt) {}

    private final JdbcClient db;
    private final WorkDays days;
    private final People people;
    private final Outbox outbox;
    private final Clock clock;

    Overtime(JdbcClient db, WorkDays days, People people, Outbox outbox, Clock clock) {
        this.db = db;
        this.days = days;
        this.people = people;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Chờ duyệt đứng trước, trong mỗi nhóm thì ca mới nhất đứng trước. */
    List<Extra> ofMonth(Caller caller, UUID branchId, YearMonth month) {
        caller.require(Permission.ATTENDANCE_CORRECTION_DECISION, Action.APPROVE, branchId);
        var here = people.at(branchId);
        return days.atBranch(branchId, month).reversed().stream().filter(d -> d.extraMin() > 0)
                .sorted((a, b) -> Boolean.compare(a.overtimeStatus() != WorkDays.Decision.PENDING, b.overtimeStatus() != WorkDays.Decision.PENDING))
                .map(d -> {
                    var owner = userOf(d.employeeId(), here);
                    var made = made(d.attendanceId());
                    return new Extra(d.attendanceId(), d.employeeId(), Approvals.employeeName(d.employeeId(), here), d.date(), d.shiftName(), d.start(),
                            d.end(), d.checkOutAt(), d.extraMin(), d.overtimeStatus(), Approvals.nameOf(made.by(), here), made.at(), d.overtimeNote(),
                            caller.userId().equals(owner),
                            d.overtimeStatus() == WorkDays.Decision.PENDING && Approvals.allowed(caller, branchId, owner, here));
                }).toList();
    }

    @Transactional
    void decide(Caller caller, UUID attendanceId, Decision decision, String typed) {
        Schedules.lock(db);
        var row = db.sql("""
                SELECT w.branch_id, a.employee_id, a.work_date AS date, a.end_time AS end, r.check_in_at, r.check_out_at, r.overtime_status,
                       r.overtime_by, r.overtime_at
                FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id JOIN weekly_schedule w ON w.id = a.schedule_id
                WHERE r.id = ?""").param(attendanceId).query(Row.class).optional().orElseThrow(Schedules::notFound);
        var here = people.at(caller, row.branchId());
        var worker = userOf(row.employeeId(), here);
        if (!Approvals.allowed(caller, row.branchId(), worker, here)) throw Caller.forbidden();
        if (row.overtimeStatus() != null) throw Approvals.alreadyDecided(row.overtimeStatus(), Approvals.nameOf(row.overtimeBy(), here), row.overtimeAt());
        Approvals.requireOpen(db, row.branchId(), row.date());
        var extra = row.checkInAt() == null || row.checkOutAt() == null ? 0
                : WorkTime.extra(row.date().atTime(row.end()), WorkTime.local(row.checkOutAt()));
        if (extra == 0) throw Schedules.notFound();
        var approved = decision == Decision.APPROVE;
        var note = approved ? null : Approvals.reason(typed);
        db.sql("UPDATE attendance_record SET approved_ot_min = ?, overtime_status = ?, overtime_by = ?, overtime_at = ?, overtime_note = ? WHERE id = ?")
                .params(approved ? extra : 0, approved ? "APPROVED" : "REJECTED", caller.userId(), Timestamp.from(clock.instant()), note, attendanceId).update();
        outbox.audit(caller, row.branchId(), "attendance_record", attendanceId, approved ? "OVERTIME_APPROVED" : "OVERTIME_REJECTED",
                Map.of("overtimeMin", 0), Map.of("overtimeMin", approved ? extra : 0), Objects.requireNonNullElse(note, ""));
        if (worker != null) {
            outbox.add("OvertimeDecided", row.branchId(), Map.of("userId", worker, "approved", approved, "date", row.date(), "minutes", extra,
                    "note", Objects.requireNonNullElse(note, "")));
        }
    }

    private Made made(UUID attendanceId) {
        return db.sql("SELECT overtime_by AS by, overtime_at AS at FROM attendance_record WHERE id = ?").param(attendanceId).query(Made.class).single();
    }

    private static UUID userOf(UUID employeeId, List<Person> here) {
        return here.stream().filter(p -> p.id().equals(employeeId)).map(Person::userId).findFirst().orElse(null);
    }
}
