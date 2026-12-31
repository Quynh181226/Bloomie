package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.Role;
import vn.bloomie.workforce.People.Person;
import vn.bloomie.workforce.WorkDays.Day;
import vn.bloomie.workforce.WorkDays.Total;

/**
 * Bảng công tháng của một nơi (US-ATT-05, SM-07): Quản lý rà rồi gửi, mỗi người xác nhận, sau đó mới chốt.
 * Mở lại phải kiểm bảng lương chưa khóa (BR-32); payroll-service chưa có bảng lương nên chưa kiểm (T072).
 */
@Service
class Timesheets {
    enum Confirmation { NOT_SENT, WAITING, CONFIRMED }

    /** BR-44 (giả định đã ghi ở đó): quá hai ngày chưa xác nhận thì Quản lý được xác nhận thay. */
    private static final Duration SUBSTITUTE_AFTER = Duration.ofDays(2);

    /** @param canSubstitute Quản lý xác nhận thay được: người đó đã nghỉ việc, hoặc gửi đã quá hai ngày */
    record PersonRow(UUID employeeId, String name, boolean working, @JsonUnwrapped Total total, Confirmation confirmation, Instant sentAt,
                     Instant confirmedAt, String substituteReason, boolean mine, boolean canSubstitute, List<Day> days) {}

    /**
     * @param monthOver đã hết ca cuối của tháng, từ lúc này mới gửi và chốt được
     * @param pending   yêu cầu chỉnh công chờ duyệt
     * @param missing   ca thiếu giờ vào hoặc giờ ra
     */
    record Period(UUID id, UUID branchId, String month, String status, String closedBy, Instant closedAt, boolean monthOver, int pending,
                  int missing, List<PersonRow> people) {}

    /** Bảng công của chính mình ở một nơi. `id` null khi chưa ai mở bảng công tháng đó. */
    record OwnPeriod(UUID id, UUID branchId, String status, Confirmation confirmation, int workedMin, int overtimeMin, boolean confirmedByOther) {}

    /** @param total cộng mọi nơi mình làm trong tháng (D-065) */
    record Mine(String month, Total total, List<Day> days, List<OwnPeriod> periods) {}

    private record Header(UUID id, UUID branchId, LocalDate month, String status, UUID closedBy, Instant closedAt) {
        YearMonth yearMonth() {
            return YearMonth.from(month);
        }
    }

    private record Confirmed(UUID employeeId, int workedMin, int overtimeMin, Instant sentAt, Instant confirmedAt, UUID confirmedBy,
                             String substituteReason) {}

    private final JdbcClient db;
    private final WorkDays workDays;
    private final People people;
    private final Outbox outbox;
    private final Clock clock;

    Timesheets(JdbcClient db, WorkDays workDays, People people, Outbox outbox, Clock clock) {
        this.db = db;
        this.workDays = workDays;
        this.people = people;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** W-73. Lần đầu xem một tháng thì mở kỳ công của tháng đó, để các bước sau có mã kỳ mà gọi. */
    @Transactional
    Period view(Caller caller, UUID branchId, YearMonth month) {
        caller.require(Permission.TIMESHEET, Action.VIEW, branchId);
        if (month.isAfter(YearMonth.from(today()))) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Tháng này chưa tới.");
        db.sql("INSERT INTO timesheet_period (id, branch_id, month, status) VALUES (?, ?, ?, 'OPEN') ON CONFLICT (branch_id, month) DO NOTHING")
                .params(UUID.randomUUID(), branchId, month.atDay(1)).update();
        var header = db.sql("SELECT * FROM timesheet_period WHERE branch_id = ? AND month = ?").params(branchId, month.atDay(1)).query(Header.class).single();
        return period(caller, header, people.at(branchId));
    }

    Mine mine(Person me, YearMonth month) {
        var days = workDays.ofEmployee(me.id(), month);
        var periods = new ArrayList<OwnPeriod>();
        days.stream().collect(Collectors.groupingBy(Day::branchId, LinkedHashMap::new, Collectors.toList())).forEach((branch, own) -> {
            var total = WorkDays.total(own);
            var header = db.sql("SELECT * FROM timesheet_period WHERE branch_id = ? AND month = ?").params(branch, month.atDay(1)).query(Header.class).optional();
            var confirmed = header.map(h -> confirmations(h.id()).get(me.id())).orElse(null);
            periods.add(new OwnPeriod(header.map(Header::id).orElse(null), branch, header.map(Header::status).orElse("OPEN"), state(confirmed, total),
                    total.workedMin(), total.overtimeMin(), confirmed != null && confirmed.substituteReason() != null));
        });
        return new Mine(month.toString(), WorkDays.total(days), days, periods);
    }

    /** Gửi lại thì chỉ thêm người chưa có dòng, không báo lại người đã nhận. */
    @Transactional
    void send(Caller caller, UUID periodId) {
        var period = open(caller, periodId);
        requireReady(period, List.of(), "gửi");
        var here = people.at(period.branchId());
        var told = new ArrayList<UUID>();
        for (var person : period.people()) {
            var added = db.sql("""
                    INSERT INTO timesheet_confirmation (id, period_id, employee_id, worked_min, overtime_min, sent_at) VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT (period_id, employee_id) DO NOTHING""").params(UUID.randomUUID(), periodId, person.employeeId(),
                    person.total().workedMin(), person.total().overtimeMin(), Timestamp.from(clock.instant())).update();
            if (added == 0) continue;
            here.stream().filter(p -> p.id().equals(person.employeeId()) && p.working() && !p.userId().equals(caller.userId())).map(Person::userId).forEach(told::add);
        }
        if (!told.isEmpty()) outbox.add("TimesheetSent", period.branchId(), Map.of("userIds", told, "month", period.month()));
    }

    /** @param employeeId null là xác nhận công của mình, có mã là Quản lý xác nhận thay */
    @Transactional
    void confirm(Caller caller, UUID periodId, int workedMin, int overtimeMin, UUID employeeId, String typed) {
        Schedules.lock(db);
        var header = header(periodId);
        if (employeeId == null) caller.requireForUser(Permission.TIMESHEET, Action.APPROVE, header.branchId(), caller.userId());
        else caller.require(Permission.TIMESHEET, Action.APPROVE, header.branchId());
        var here = people.at(caller, header.branchId());
        var target = employeeId != null ? employeeId
                : here.stream().filter(p -> p.userId().equals(caller.userId())).map(Person::id).findFirst().orElseThrow(Caller::forbidden);
        requireOpen(header);
        var row = period(caller, header, here).people().stream().filter(p -> p.employeeId().equals(target)).findFirst().orElseThrow(Schedules::notFound);
        if (row.confirmation() == Confirmation.NOT_SENT) throw Approvals.conflict("TIMESHEET_NOT_SENT", "Quản lý chưa gửi bảng công tháng này.");
        String reason = null;
        if (employeeId != null) {
            // Công của mình thì tự xác nhận như mọi người, không đi đường xác nhận thay.
            if (row.mine()) throw Caller.forbidden();
            reason = Approvals.reason(typed);
            if (!row.canSubstitute()) throw Schedules.refused("TOO_SOON", "Chờ " + row.name() + " tự xác nhận. Quá 2 ngày bạn mới xác nhận thay được.");
        }
        if (row.days().stream().flatMap(d -> d.requests().stream()).anyMatch(r -> "PENDING".equals(r.status()))) {
            throw Approvals.conflict("REQUEST_PENDING", "Còn yêu cầu chỉnh công chờ duyệt. Xử lý xong rồi mới xác nhận được.");
        }
        if (row.total().workedMin() != workedMin || row.total().overtimeMin() != overtimeMin) {
            throw Approvals.conflict("HOURS_CHANGED", "Giờ công vừa thay đổi. Bạn xem lại rồi xác nhận nhé.")
                    .with("workedMin", row.total().workedMin()).with("overtimeMin", row.total().overtimeMin());
        }
        if (row.confirmation() == Confirmation.CONFIRMED) return;
        db.sql("""
                UPDATE timesheet_confirmation SET worked_min = ?, overtime_min = ?, confirmed_at = ?, confirmed_by = ?, substitute_reason = ?
                WHERE period_id = ? AND employee_id = ?""")
                .params(workedMin, overtimeMin, Timestamp.from(clock.instant()), caller.userId(), reason, periodId, target).update();
    }

    @Transactional
    void close(Caller caller, UUID periodId) {
        var period = open(caller, periodId);
        requireReady(period, period.people().stream().filter(p -> p.confirmation() != Confirmation.CONFIRMED).map(PersonRow::name).toList(), "chốt");
        db.sql("UPDATE timesheet_period SET status = 'CLOSED', closed_by = ?, closed_at = ? WHERE id = ?")
                .params(caller.userId(), Timestamp.from(clock.instant()), periodId).update();
        outbox.audit(caller, period.branchId(), "timesheet_period", periodId, "TIMESHEET_CLOSED", Map.of("status", "OPEN"), Map.of("status", "CLOSED"), "");
        outbox.add("TimesheetPeriodClosed", period.branchId(), Map.of("periodId", periodId, "month", period.month()));
    }

    /** D-095: Chủ cũng mở lại được khi Quản lý vắng, dù dòng 43 của ma trận chỉ cho Chủ xem. */
    @Transactional
    void reopen(Caller caller, UUID periodId, String typed) {
        Schedules.lock(db);
        var header = header(periodId);
        if (!caller.roles().containsKey(Role.OWNER)) caller.require(Permission.TIMESHEET, Action.APPROVE, header.branchId());
        var reason = Approvals.reason(typed);
        if (!"CLOSED".equals(header.status())) throw Approvals.conflict("TIMESHEET_OPEN", "Công tháng này đang mở.");
        db.sql("UPDATE timesheet_period SET status = 'OPEN', closed_by = NULL, closed_at = NULL WHERE id = ?").param(periodId).update();
        outbox.audit(caller, header.branchId(), "timesheet_period", periodId, "TIMESHEET_REOPENED", Map.of("status", "CLOSED"), Map.of("status", "OPEN"), reason);
    }

    private Period open(Caller caller, UUID periodId) {
        Schedules.lock(db);
        var header = header(periodId);
        caller.require(Permission.TIMESHEET, Action.APPROVE, header.branchId());
        requireOpen(header);
        var period = period(caller, header, people.at(header.branchId()));
        if (!period.monthOver()) throw Schedules.refused("MONTH_NOT_OVER", "Hết ca cuối của tháng thì mới gửi và chốt công được.");
        return period;
    }

    private static void requireOpen(Header header) {
        if ("CLOSED".equals(header.status())) throw Approvals.closed(header.month().getMonthValue());
    }

    /** FR-ATT-13, FR-ATT-15: còn việc thì trả về để màn liệt kê. */
    private static void requireReady(Period period, List<String> unconfirmed, String step) {
        var left = new ArrayList<String>();
        if (period.pending() > 0) left.add(period.pending() + " yêu cầu chờ duyệt");
        if (period.missing() > 0) left.add(period.missing() + " ca thiếu giờ chấm");
        if (!unconfirmed.isEmpty()) left.add(unconfirmed.size() + " người chưa xác nhận công");
        if (left.isEmpty()) return;
        throw Approvals.conflict("TIMESHEET_NOT_READY", "Còn " + String.join(", ", left) + " nên chưa " + step + " được.")
                .with("pending", period.pending()).with("missing", period.missing()).with("unconfirmed", unconfirmed);
    }

    private Header header(UUID id) {
        return db.sql("SELECT * FROM timesheet_period WHERE id = ?").param(id).query(Header.class).optional().orElseThrow(Schedules::notFound);
    }

    private Period period(Caller caller, Header header, List<Person> here) {
        var confirmed = confirmations(header.id());
        var byPerson = workDays.atBranch(header.branchId(), header.yearMonth()).stream()
                .collect(Collectors.groupingBy(Day::employeeId, LinkedHashMap::new, Collectors.toList()));
        var known = here.stream().collect(Collectors.toMap(Person::id, p -> p, (a, b) -> a, LinkedHashMap::new));
        // Thứ tự như danh sách nhân viên, người không còn ở nơi này đứng cuối.
        var order = new ArrayList<>(known.keySet());
        order.retainAll(byPerson.keySet());
        byPerson.keySet().stream().filter(id -> !known.containsKey(id)).forEach(order::add);
        var rows = order.stream().map(id -> row(caller, id, known.get(id), byPerson.get(id), confirmed.get(id))).toList();
        var all = byPerson.values().stream().flatMap(List::stream).toList();
        return new Period(header.id(), header.branchId(), header.yearMonth().toString(), header.status(), Approvals.nameOf(header.closedBy(), here),
                header.closedAt(), over(header.yearMonth(), all),
                (int) all.stream().flatMap(d -> d.requests().stream()).filter(r -> "PENDING".equals(r.status())).count(),
                (int) all.stream().filter(Day::incomplete).count(), rows);
    }

    private PersonRow row(Caller caller, UUID employeeId, Person person, List<Day> days, Confirmed confirmed) {
        var total = WorkDays.total(days);
        var state = state(confirmed, total);
        var working = person != null && person.working();
        var mine = person != null && person.userId().equals(caller.userId());
        return new PersonRow(employeeId, person == null ? "Nhân viên" : person.name(), working, total, state,
                confirmed == null ? null : confirmed.sentAt(), state == Confirmation.CONFIRMED ? confirmed.confirmedAt() : null,
                state == Confirmation.CONFIRMED ? confirmed.substituteReason() : null, mine,
                state == Confirmation.WAITING && !mine
                        && (!working || !clock.instant().isBefore(confirmed.sentAt().plus(SUBSTITUTE_AFTER))), days);
    }

    /** Công đổi sau khi xác nhận thì coi như chưa xác nhận (BR-44). */
    private static Confirmation state(Confirmed confirmed, Total total) {
        if (confirmed == null) return Confirmation.NOT_SENT;
        return confirmed.confirmedAt() != null && confirmed.workedMin() == total.workedMin() && confirmed.overtimeMin() == total.overtimeMin()
                ? Confirmation.CONFIRMED : Confirmation.WAITING;
    }

    private Map<UUID, Confirmed> confirmations(UUID periodId) {
        var found = new HashMap<UUID, Confirmed>();
        db.sql("""
                SELECT employee_id, worked_min, overtime_min, sent_at, confirmed_at, confirmed_by, substitute_reason
                FROM timesheet_confirmation WHERE period_id = ?""").param(periodId).query(Confirmed.class).list().forEach(c -> found.put(c.employeeId(), c));
        return found;
    }

    private boolean over(YearMonth month, List<Day> days) {
        var now = WorkTime.local(clock.instant());
        return !today().isBefore(month.atEndOfMonth()) && days.stream().noneMatch(d -> now.isBefore(d.date().atTime(d.end())));
    }

    private LocalDate today() {
        return LocalDate.ofInstant(clock.instant(), Shifts.ZONE);
    }
}
