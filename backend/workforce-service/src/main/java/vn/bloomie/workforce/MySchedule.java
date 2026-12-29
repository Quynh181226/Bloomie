package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;
import vn.bloomie.workforce.People.Person;

/** Lịch của tôi M-10 và đăng ký ca rảnh M-11 trên app (US-SHF-03, FR-SHF-07). */
@RestController
@RequestMapping("/v1/me")
class MySchedule {
    /** @param name tên ca chính, null khi là ca ngắn hoặc giờ riêng */
    record OwnShift(UUID id, UUID branchId, LocalDate date, String name, @JsonFormat(pattern = "HH:mm") LocalTime start,
                    @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    /**
     * @param published những nơi mình làm đã công bố lịch tuần này
     * @param changes   ngày bị sửa sau khi công bố, từ hôm nay trở đi
     */
    record OwnWeek(List<UUID> published, List<OwnShift> shifts, List<ShiftChanges.Change> changes) {}

    record ChangeRequest(@NotNull UUID branchId, @NotNull LocalDate date) {}

    record FreeDay(@NotNull LocalDate date, @NotNull @JsonFormat(pattern = "HH:mm") LocalTime start,
                   @NotNull @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    record Choice(String name, @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    /** @param lastDay ngày cuối còn gửi và sửa được */
    record Registration(LocalDate weekStart, LocalDate lastDay, boolean open, List<FreeDay> days, List<Choice> templates) {}

    record Request(@NotNull LocalDate weekStart, @NotNull @Size(max = 7) List<@NotNull @Valid FreeDay> days) {}

    private final JdbcClient db;
    private final People people;
    private final ShiftTemplates templates;
    private final ShiftChanges changes;
    private final Clock clock;

    MySchedule(JdbcClient db, People people, ShiftTemplates templates, ShiftChanges changes, Clock clock) {
        this.db = db;
        this.people = people;
        this.templates = templates;
        this.changes = changes;
        this.clock = clock;
    }

    @GetMapping("/schedules/{weekStart}")
    OwnWeek week(@PathVariable LocalDate weekStart) {
        var monday = ScheduleController.monday(weekStart);
        var branches = branches(Permission.PUBLISHED_SCHEDULE, Action.VIEW);
        var caller = Caller.current();
        var known = people.near(caller);
        var person = known.stream().filter(p -> p.userId().equals(caller.userId())).findFirst();
        var shifts = person.map(me -> db.sql("""
                SELECT a.id, w.branch_id, a.work_date AS date,
                       CASE WHEN t.kind = 'MAIN' AND t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS name,
                       a.start_time AS start, a.end_time AS end
                FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id LEFT JOIN shift_template t ON t.id = a.template_id
                WHERE a.employee_id = ? AND w.week_start = ? AND w.status = 'PUBLISHED' ORDER BY a.work_date, a.start_time""")
                .params(me.id(), monday).query(OwnShift.class).list()).orElse(List.of());
        return new OwnWeek(db.sql("SELECT branch_id FROM weekly_schedule WHERE branch_id IN (:branches) AND week_start = :monday AND status = 'PUBLISHED'")
                .param("branches", branches).param("monday", monday).query(UUID.class).list(), shifts,
                person.map(me -> changes.of(me, monday, known)).orElse(List.of()));
    }

    @PostMapping("/shift-changes/seen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void seen(@Valid @RequestBody ChangeRequest r) {
        changes.seen(reader(), r.branchId(), r.date());
    }

    /** "Mình không đổi được": báo người vừa sửa ca, ca chưa đổi gì (D-092). */
    @PostMapping("/shift-changes/decline")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decline(@Valid @RequestBody ChangeRequest r) {
        changes.decline(reader(), r.branchId(), r.date());
    }

    @GetMapping("/availability")
    Registration registration() {
        var me = worker();
        var monday = nextWeek();
        var days = db.sql("""
                SELECT work_date AS date, start_time AS start, end_time AS end FROM shift_availability
                WHERE employee_id = ? AND work_date BETWEEN ? AND ? ORDER BY work_date""")
                .params(me.id(), monday, monday.plusDays(6)).query(FreeDay.class).list();
        var choices = branches(Permission.SHIFT_AVAILABILITY, Action.UPDATE).stream().flatMap(b -> templates.at(b).stream())
                .map(t -> new Choice(t.name(), t.start(), t.end())).filter(c -> longEnough(c.start(), c.end())).distinct().toList();
        return new Registration(monday, lastDay(monday), open(monday), days, choices);
    }

    /** Gửi lần sau thay hết lần trước của tuần đó. Gửi danh sách rỗng là rút đăng ký. */
    @PutMapping("/availability")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void register(@Valid @RequestBody Request r) {
        var me = worker();
        var monday = nextWeek();
        if (!r.weekStart().equals(monday) || !open(monday)) {
            throw Schedules.refused("REGISTRATION_CLOSED", "Đã hết hạn đăng ký tuần này. Cần đổi ca, bạn nhắn Quản lý nhé.");
        }
        var dates = r.days().stream().map(FreeDay::date).distinct().toList();
        if (dates.size() < r.days().size() || dates.stream().anyMatch(d -> d.isBefore(monday) || d.isAfter(monday.plusDays(6)))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Mỗi ngày trong tuần sau chỉ một khung giờ.");
        }
        for (var day : r.days()) {
            if (!day.start().isBefore(day.end())) throw Schedules.timeOrder();
            if (!longEnough(day.start(), day.end())) throw Schedules.refused("FREE_HOURS", "Mỗi ngày cần rảnh ít nhất 4 tiếng.");
        }
        // Bấm gửi hai lần liền thì lần sau chờ lần trước.
        db.sql("SELECT pg_advisory_xact_lock(hashtext(?))").param("availability " + me.id()).query((row, n) -> 0).list();
        db.sql("DELETE FROM shift_availability WHERE employee_id = ? AND work_date BETWEEN ? AND ?").params(me.id(), monday, monday.plusDays(6)).update();
        for (var day : r.days()) {
            db.sql("INSERT INTO shift_availability (id, employee_id, work_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)")
                    .params(UUID.randomUUID(), me.id(), day.date(), day.start(), day.end()).update();
        }
    }

    private Person reader() {
        branches(Permission.PUBLISHED_SCHEDULE, Action.VIEW);
        return people.me(Caller.current()).orElseThrow(Caller::forbidden);
    }

    private Person worker() {
        branches(Permission.SHIFT_AVAILABILITY, Action.UPDATE);
        return people.me(Caller.current()).filter(Person::working).orElseThrow(Caller::forbidden);
    }

    /** Những nơi người đang dùng app có quyền này với dữ liệu của chính mình. */
    private static List<UUID> branches(Permission permission, Action action) {
        var caller = Caller.current();
        caller.requireUse(TokenUse.USER);
        var allowed = caller.branches().stream().sorted().filter(b -> caller.canForUser(permission, action, b, caller.userId())).toList();
        if (allowed.isEmpty()) throw Caller.forbidden();
        return allowed;
    }

    private LocalDate today() {
        return LocalDate.ofInstant(clock.instant(), Shifts.ZONE);
    }

    private LocalDate nextWeek() {
        return today().with(TemporalAdjusters.next(DayOfWeek.MONDAY));
    }

    /** BR-34: hết thứ Bảy trước tuần đó. */
    private static LocalDate lastDay(LocalDate monday) {
        return monday.minusDays(2);
    }

    private boolean open(LocalDate monday) {
        return !today().isAfter(lastDay(monday));
    }

    private static boolean longEnough(LocalTime start, LocalTime end) {
        return Duration.between(start, end).compareTo(ShiftTemplates.SHORTEST) >= 0;
    }
}
