package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.workforce.People.Person;

/** Yêu cầu chỉnh công (US-ATT-03, SM-05): nhân viên gửi trên app, Quản lý hoặc Chủ duyệt. */
@Service
class Corrections {
    enum Field { CHECK_IN, CHECK_OUT }

    enum Decision { APPROVE, REJECT }

    /**
     * @param oldValue  giờ trước khi sửa, null là trống
     * @param photos    lượt chấm nào có ảnh: IN, OUT
     * @param canDecide người đang xem duyệt được
     */
    record Adjustment(UUID id, UUID attendanceId, UUID branchId, UUID employeeId, String name, LocalDate date, String shiftName,
                      @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end,
                      Instant checkInAt, Instant checkOutAt, Field field, Instant oldValue, Instant newValue, String reason,
                      Instant requestedAt, String status, String reviewedBy, Instant reviewedAt, String reviewNote,
                      List<String> photos, boolean mine, boolean canDecide) {}

    private record Row(UUID id, UUID attendanceId, UUID branchId, UUID employeeId, LocalDate date, String shiftName, LocalTime start,
                       LocalTime end, Instant checkInAt, Instant checkOutAt, Field field, Instant oldValue, Instant newValue, String reason,
                       Instant requestedAt, String status, UUID requestedBy, UUID reviewedBy, Instant reviewedAt, String reviewNote,
                       boolean photoIn, boolean photoOut) {}

    private record Asked(UUID branchId, LocalDate date, LocalTime end, Instant checkInAt, Instant checkOutAt) {}

    private static final String SELECT = """
            SELECT q.id, q.attendance_id, w.branch_id, a.employee_id, a.work_date AS date,
                   CASE WHEN t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS shift_name,
                   a.start_time AS start, a.end_time AS end, r.check_in_at, r.check_out_at, q.field, q.old_value, q.new_value, q.reason,
                   q.requested_at, q.status, q.requested_by, q.reviewed_by, q.reviewed_at, q.review_note,
                   r.check_in_photo_url IS NOT NULL AS photo_in, r.check_out_photo_url IS NOT NULL AS photo_out
            FROM attendance_adjustment q JOIN attendance_record r ON r.id = q.attendance_id
            JOIN shift_assignment a ON a.id = r.assignment_id JOIN weekly_schedule w ON w.id = a.schedule_id
            LEFT JOIN shift_template t ON t.id = a.template_id
            """;

    private final JdbcClient db;
    private final People people;
    private final Outbox outbox;
    private final Clock clock;

    Corrections(JdbcClient db, People people, Outbox outbox, Clock clock) {
        this.db = db;
        this.people = people;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** W-74: việc chờ duyệt đứng trước, rồi tới việc mới nhất. */
    List<Adjustment> ofMonth(Caller caller, UUID branchId, YearMonth month) {
        caller.require(Permission.ATTENDANCE_CORRECTION_DECISION, Action.APPROVE, branchId);
        var here = people.at(branchId);
        return db.sql(SELECT + "WHERE w.branch_id = ? AND a.work_date BETWEEN ? AND ? ORDER BY q.status <> 'PENDING', q.requested_at DESC, q.id")
                .params(branchId, month.atDay(1), month.atEndOfMonth()).query(Row.class).list().stream().map(r -> show(r, caller, here)).toList();
    }

    /** M-40: việc người này duyệt được, ở mọi nơi họ phụ trách. */
    List<Adjustment> waiting(Caller caller) {
        var known = new HashMap<UUID, List<Person>>();
        return db.sql(SELECT + "WHERE q.status = 'PENDING' ORDER BY q.requested_at, q.id").query(Row.class).list().stream()
                .filter(r -> caller.can(Permission.ATTENDANCE_CORRECTION_DECISION, Action.APPROVE, r.branchId()))
                .map(r -> show(r, caller, known.computeIfAbsent(r.branchId(), people::at))).filter(Adjustment::canDecide).toList();
    }

    @Transactional
    UUID send(Caller caller, Person me, UUID shiftId, Field field, LocalTime time, String typed) {
        var reason = Approvals.reason(typed);
        Schedules.lock(db);
        var shift = db.sql("""
                SELECT w.branch_id, a.work_date AS date, a.end_time AS end, r.check_in_at, r.check_out_at
                FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id LEFT JOIN attendance_record r ON r.assignment_id = a.id
                WHERE a.id = ? AND a.employee_id = ? AND w.status = 'PUBLISHED'""")
                .params(shiftId, me.id()).query(Asked.class).optional().orElseThrow(Schedules::notFound);
        Approvals.requireOpen(db, shift.branchId(), shift.date());
        var now = WorkTime.local(clock.instant());
        var wanted = shift.date().atTime(time);
        if (now.isBefore(shift.date().atTime(shift.end()))) throw Schedules.refused("SHIFT_NOT_OVER", "Ca này chưa hết giờ, bạn gửi sau khi hết ca nhé.");
        if (wanted.isAfter(now)) throw Schedules.refused("TIME_IN_FUTURE", "Giờ này chưa tới.");
        var other = field == Field.CHECK_IN ? shift.checkOutAt() : shift.checkInAt();
        requireOrder(field, wanted, other);

        // Ca không chấm lượt nào thì chưa có dòng chấm công để gắn yêu cầu.
        db.sql("INSERT INTO attendance_record (id, assignment_id) VALUES (?, ?) ON CONFLICT (assignment_id) DO NOTHING")
                .params(UUID.randomUUID(), shiftId).update();
        var recordId = db.sql("SELECT id FROM attendance_record WHERE assignment_id = ?").param(shiftId).query(UUID.class).single();
        db.sql("UPDATE attendance_adjustment SET status = 'REPLACED' WHERE attendance_id = ? AND field = ? AND status = 'PENDING'")
                .params(recordId, field.name()).update();
        var id = UUID.randomUUID();
        db.sql("""
                INSERT INTO attendance_adjustment (id, attendance_id, requested_by, field, old_value, new_value, reason, status, requested_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)""")
                .params(id, recordId, caller.userId(), field.name(), stamp(field == Field.CHECK_IN ? shift.checkInAt() : shift.checkOutAt()),
                        stamp(instant(wanted)), reason, stamp(clock.instant())).update();
        tellManagers(caller, shift);
        return id;
    }

    /** Yêu cầu của Quản lý do Chủ duyệt. Chưa có cách hỏi tài khoản của Chủ nên Chủ thấy ở màn Duyệt, chưa có thông báo. */
    private void tellManagers(Caller caller, Asked shift) {
        var here = people.at(shift.branchId());
        if (here.stream().anyMatch(p -> p.manager() && p.userId().equals(caller.userId()))) return;
        var managers = here.stream().filter(p -> p.manager() && p.working()).map(Person::userId).toList();
        if (managers.isEmpty()) return;
        outbox.add("RequestSubmitted", shift.branchId(), Map.of("userIds", managers, "name", Approvals.nameOf(caller.userId(), here), "date", shift.date()));
    }

    /** Duyệt thì sửa giờ và tính lại công, từ chối thì công giữ nguyên. */
    @Transactional
    void decide(Caller caller, UUID id, Decision decision, String typed) {
        var grace = decision == Decision.APPROVE ? people.lateGrace() : 0;
        Schedules.lock(db);
        var row = db.sql(SELECT + "WHERE q.id = ?").param(id).query(Row.class).optional().orElseThrow(Schedules::notFound);
        var here = people.at(caller, row.branchId());
        if (!Approvals.allowed(caller, row.branchId(), row.requestedBy(), here)) throw Caller.forbidden();
        if (!"PENDING".equals(row.status())) throw Approvals.alreadyDecided(row.status(), Approvals.nameOf(row.reviewedBy(), here), row.reviewedAt());
        Approvals.requireOpen(db, row.branchId(), row.date());
        var note = decision == Decision.REJECT ? Approvals.reason(typed) : null;
        var current = row.field() == Field.CHECK_IN ? row.checkInAt() : row.checkOutAt();
        if (decision == Decision.APPROVE) apply(row, grace);
        // Giờ cũ lấy lúc duyệt: người đó có thể vừa bấm Ra ca sau khi gửi yêu cầu.
        db.sql("UPDATE attendance_adjustment SET status = ?, old_value = ?, reviewed_by = ?, review_note = ?, reviewed_at = ? WHERE id = ?")
                .params(decision == Decision.APPROVE ? "APPROVED" : "REJECTED", stamp(current), caller.userId(), note, stamp(clock.instant()), id).update();

        var before = new LinkedHashMap<String, Object>();
        before.put(row.field().name(), current);
        outbox.audit(caller, row.branchId(), "attendance_record", row.attendanceId(),
                decision == Decision.APPROVE ? "CORRECTION_APPROVED" : "CORRECTION_REJECTED", before, Map.of(row.field().name(), row.newValue()),
                note == null ? row.reason() : note);
        outbox.add("RequestDecided", row.branchId(), Map.of("userId", row.requestedBy(), "approved", decision == Decision.APPROVE,
                "date", row.date(), "note", Objects.requireNonNullElse(note, "")));
    }

    private void apply(Row row, int grace) {
        var in = row.field() == Field.CHECK_IN ? row.newValue() : row.checkInAt();
        var out = row.field() == Field.CHECK_OUT ? row.newValue() : row.checkOutAt();
        if (in != null && out != null) requireOrder(Field.CHECK_OUT, WorkTime.local(out), in);
        var start = row.date().atTime(row.start());
        var end = row.date().atTime(row.end());
        var late = in == null ? 0 : WorkTime.late(start, WorkTime.local(in), grace);
        var early = out == null ? 0 : WorkTime.earlyLeave(end, WorkTime.local(out), grace);
        db.sql("UPDATE attendance_record SET check_in_at = ?, check_out_at = ?, late_min = ?, early_leave_min = ?, worked_min = ? WHERE id = ?")
                .params(stamp(in), stamp(out), late, early, in == null || out == null ? null : WorkTime.worked(start, end, late, early), row.attendanceId())
                .update();
        // Giờ ra đổi thì phần ở lại cũng đổi, người duyệt xem lại từ đầu.
        if (row.field() == Field.CHECK_OUT) {
            db.sql("""
                    UPDATE attendance_record SET approved_ot_min = 0, overtime_status = NULL, overtime_by = NULL, overtime_at = NULL, overtime_note = NULL
                    WHERE id = ?""").param(row.attendanceId()).update();
        }
    }

    private static void requireOrder(Field field, LocalDateTime wanted, Instant other) {
        if (other == null) return;
        var against = WorkTime.local(other);
        if (field == Field.CHECK_IN ? !wanted.isBefore(against) : !wanted.isAfter(against)) {
            throw Schedules.refused("TIME_ORDER", "Giờ ra phải sau giờ vào.");
        }
    }

    private static Adjustment show(Row r, Caller caller, List<Person> here) {
        return new Adjustment(r.id(), r.attendanceId(), r.branchId(), r.employeeId(), Approvals.employeeName(r.employeeId(), here), r.date(),
                r.shiftName(), r.start(), r.end(), r.checkInAt(), r.checkOutAt(), r.field(), r.oldValue(), r.newValue(), r.reason(), r.requestedAt(),
                r.status(), Approvals.nameOf(r.reviewedBy(), here), r.reviewedAt(), r.reviewNote(),
                Stream.of(r.photoIn() ? "IN" : null, r.photoOut() ? "OUT" : null).filter(Objects::nonNull).toList(),
                r.requestedBy().equals(caller.userId()), "PENDING".equals(r.status()) && Approvals.allowed(caller, r.branchId(), r.requestedBy(), here));
    }

    private static Instant instant(LocalDateTime local) {
        return local.atZone(Shifts.ZONE).toInstant();
    }

    private static Timestamp stamp(Instant at) {
        return at == null ? null : Timestamp.from(at);
    }
}
