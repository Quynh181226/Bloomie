package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.workforce.People.Person;
import vn.bloomie.workforce.ShiftTemplates.Template;

/**
 * Xếp và công bố lịch tuần W-72 (US-SHF-02, SM-12). Ca có thể sửa cả khi lịch đã công bố, miễn chưa ai chấm công ca đó.
 * Xếp ngoài giờ rảnh vẫn cho lưu, app tự cảnh báo (BR-34).
 */
@Service
class Schedules {
    /** @param name tên ca mẫu, null khi giờ đặt riêng hoặc mẫu đã đổi giờ */
    record Assigned(UUID id, UUID employeeId, LocalDate date, UUID templateId, String name,
                    @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end, boolean clocked) {}

    record Free(UUID employeeId, LocalDate date, @JsonFormat(pattern = "HH:mm") LocalTime start,
                @JsonFormat(pattern = "HH:mm") LocalTime end) {}

    record Week(String status, Instant publishedAt, String understaffReason, List<Person> people, List<Assigned> shifts,
                List<Free> availability, List<Template> templates) {}

    /** Giờ của một ca: từ ca mẫu, hoặc tự nhập. */
    record Hours(UUID templateId, LocalTime start, LocalTime end) {}

    record Copied(int copied, int skipped) {}

    private record Header(UUID id, String status, Instant publishedAt, String understaffReason) {
        boolean published() {
            return "PUBLISHED".equals(status);
        }
    }

    private record Found(UUID branchId, boolean published, Assigned shift) {}

    private record Row(UUID branchId, String status) {}

    private static final LocalTime OPENING = LocalTime.of(6, 45);
    private static final LocalTime CLOSING = LocalTime.of(22, 45);
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM");

    private static final String SELECT = """
            SELECT a.id, a.employee_id, a.work_date AS date, a.template_id,
                   CASE WHEN t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS name,
                   a.start_time AS start, a.end_time AS end,
                   EXISTS (SELECT FROM attendance_record r WHERE r.assignment_id = a.id) AS clocked
            FROM shift_assignment a LEFT JOIN shift_template t ON t.id = a.template_id WHERE\s""";

    private final JdbcClient db;
    private final ShiftTemplates templates;
    private final People people;
    private final Outbox outbox;
    private final ShiftChanges changes;
    private final Clock clock;

    Schedules(JdbcClient db, ShiftTemplates templates, People people, Outbox outbox, ShiftChanges changes, Clock clock) {
        this.db = db;
        this.templates = templates;
        this.people = people;
        this.outbox = outbox;
        this.changes = changes;
        this.clock = clock;
    }

    Week week(Caller caller, UUID branchId, LocalDate monday) {
        caller.require(Permission.WEEKLY_SCHEDULE, Action.VIEW, branchId);
        var header = header(branchId, monday);
        var here = people.at(branchId);
        return new Week(header.map(Header::status).orElse("DRAFT"), header.map(Header::publishedAt).orElse(null),
                header.map(Header::understaffReason).orElse(null), here, header.map(h -> shiftsOf(h.id())).orElse(List.of()),
                here.isEmpty() ? List.of() : db.sql("""
                        SELECT employee_id, work_date AS date, start_time AS start, end_time AS end FROM shift_availability
                        WHERE employee_id IN (:people) AND work_date BETWEEN :from AND :to ORDER BY work_date""")
                        .param("people", here.stream().map(Person::id).toList()).param("from", monday).param("to", monday.plusDays(6))
                        .query(Free.class).list(),
                templates.at(branchId));
    }

    @Transactional
    List<UUID> add(Caller caller, UUID branchId, UUID employeeId, List<LocalDate> days, Hours wanted, String reason) {
        caller.require(Permission.WEEKLY_SCHEDULE, Action.CREATE, branchId);
        var person = worker(people.at(branchId), employeeId);
        var hours = hours(branchId, wanted);
        lock(db);
        return days.stream().distinct().sorted().map(day -> {
            var schedule = open(branchId, day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)));
            check(person, branchId, day, hours, null);
            var was = changes.day(branchId, person.id(), day);
            var id = insert(schedule.id(), person.id(), day, hours);
            if (schedule.published()) {
                log(caller, branchId, "CREATE", null, find(id).shift(), reason);
                changes.tell(caller, branchId, person, day, was, reason);
            }
            return id;
        }).toList();
    }

    @Transactional
    void change(Caller caller, UUID id, Hours wanted, String reason) {
        lock(db);
        var found = editable(caller, id);
        var hours = hours(found.branchId(), wanted);
        var old = found.shift();
        var person = worker(people.at(found.branchId()), old.employeeId());
        check(person, found.branchId(), old.date(), hours, id);
        var was = changes.day(found.branchId(), person.id(), old.date());
        db.sql("UPDATE shift_assignment SET template_id = ?, start_time = ?, end_time = ? WHERE id = ?")
                .params(hours.templateId(), hours.start(), hours.end(), id).update();
        // Việc có hạn ngoài giờ ca mới thì chưa có người làm (BR-33).
        db.sql("""
                UPDATE task SET shift_assignment_id = NULL WHERE shift_assignment_id = ? AND status = 'TODO'
                AND (due_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time NOT BETWEEN ? AND ?""")
                .params(id, hours.start(), hours.end()).update();
        takeBackTasks(id);
        if (found.published()) {
            log(caller, found.branchId(), "UPDATE", old, find(id).shift(), reason);
            changes.tell(caller, found.branchId(), person, old.date(), was, reason);
        }
    }

    /** Việc của ca bị bỏ tự thành "chưa có người làm": khóa ngoại của task đặt về null. */
    @Transactional
    void remove(Caller caller, UUID id, String reason) {
        lock(db);
        var found = editable(caller, id);
        var old = found.shift();
        var was = changes.day(found.branchId(), old.employeeId(), old.date());
        delete(caller, found, reason);
        if (found.published()) {
            people.at(found.branchId()).stream().filter(p -> p.id().equals(old.employeeId())).findFirst()
                    .ifPresent(person -> changes.tell(caller, found.branchId(), person, old.date(), was, reason));
        }
    }

    private void delete(Caller caller, Found found, String reason) {
        db.sql("DELETE FROM shift_assignment WHERE id = ?").param(found.shift().id()).update();
        if (found.published()) log(caller, found.branchId(), "DELETE", found.shift(), null, reason);
    }

    /**
     * Người đã nghỉ việc thì bỏ các ca sau ngày làm cuối, ở mọi nơi (FR-HR-02). Ca đã qua hoặc đã chấm công vẫn giữ.
     * App gọi ngay sau khi cho nghỉ. Khi nào gửi được sự kiện EmployeeDeactivated thì phần nhận sự kiện gọi hàm này.
     */
    @Transactional
    int clear(Caller caller, UUID branchId, UUID employeeId, LocalDate lastDay) {
        caller.require(Permission.EMPLOYEE_PROFILE, Action.UPDATE, branchId);
        if (people.at(branchId).stream().noneMatch(p -> p.id().equals(employeeId) && !p.working())) {
            throw refused("STILL_WORKING", "Người này vẫn đang làm nên ca được giữ nguyên.");
        }
        lock(db);
        var ids = db.sql("""
                SELECT a.id FROM shift_assignment a WHERE a.employee_id = ? AND a.work_date > ? AND a.work_date >= ?
                AND NOT EXISTS (SELECT FROM attendance_record r WHERE r.assignment_id = a.id)""")
                .params(employeeId, lastDay, LocalDate.ofInstant(clock.instant(), Shifts.ZONE)).query(UUID.class).list();
        // Người đã nghỉ không vào app được nữa nên không báo.
        for (var id : ids) delete(caller, find(id), "Nghỉ việc");
        return ids.size();
    }

    /** Chép ca tuần trước vào những ô còn trống. Người đã nghỉ, ca trùng giờ với nơi khác thì bỏ qua. */
    @Transactional
    Copied copy(Caller caller, UUID branchId, LocalDate monday) {
        caller.require(Permission.WEEKLY_SCHEDULE, Action.CREATE, branchId);
        var here = people.at(branchId);
        lock(db);
        if (header(branchId, monday).filter(Header::published).isPresent()) {
            throw refused("ALREADY_PUBLISHED", "Lịch tuần này đã công bố, bạn sửa từng ca nhé.");
        }
        var last = header(branchId, monday.minusWeeks(1)).map(h -> shiftsOf(h.id())).orElse(List.of());
        if (last.isEmpty()) throw refused("NOTHING_TO_COPY", "Tuần trước chưa có ca nào để chép.");
        var schedule = open(branchId, monday);
        var taken = shiftsOf(schedule.id()).stream().map(s -> s.employeeId() + " " + s.date()).collect(Collectors.toCollection(HashSet::new));
        int copied = 0;
        int skipped = 0;
        for (var shift : last) {
            var day = shift.date().plusWeeks(1);
            if (taken.contains(shift.employeeId() + " " + day)) continue;
            var hours = new Hours(shift.templateId(), shift.start(), shift.end());
            try {
                check(worker(here, shift.employeeId()), branchId, day, hours, null);
            } catch (ApiException e) {
                skipped++;
                continue;
            }
            insert(schedule.id(), shift.employeeId(), day, hours);
            copied++;
        }
        return new Copied(copied, skipped);
    }

    @Transactional
    void publish(Caller caller, UUID branchId, LocalDate monday, String reason) {
        caller.require(Permission.WEEKLY_SCHEDULE, Action.APPROVE, branchId);
        var here = people.at(branchId);
        lock(db);
        var header = header(branchId, monday);
        if (header.filter(Header::published).isPresent()) return;
        var shifts = header.map(h -> shiftsOf(h.id())).orElse(List.of());
        if (shifts.isEmpty()) throw refused("EMPTY_WEEK", "Tuần này chưa xếp ca nào.");
        var working = here.stream().filter(Person::working).map(Person::id).collect(Collectors.toSet());
        var short_ = shortStaffed(templates.at(branchId), shifts.stream().filter(s -> working.contains(s.employeeId())).toList(), monday);
        if (short_ && reason.isEmpty()) {
            throw refused("REASON_REQUIRED", "Còn khung giờ thiếu người. Bạn ghi lý do rồi công bố.");
        }
        db.sql("UPDATE weekly_schedule SET status = 'PUBLISHED', published_at = ?, understaff_reason = ? WHERE id = ?")
                .params(Timestamp.from(clock.instant()), short_ ? reason : null, header.get().id()).update();
        var withShifts = shifts.stream().map(Assigned::employeeId).collect(Collectors.toSet());
        outbox.add("SchedulePublished", branchId, Map.of("weekStart", monday, "userIds", here.stream()
                .filter(p -> p.working() && withShifts.contains(p.id()) && !p.userId().equals(caller.userId())).map(Person::userId).toList()));
    }

    /** BR-35: lúc nào số người đang có ca ít hơn định mức của ca chính thì lúc đó thiếu. */
    private static boolean shortStaffed(List<Template> templates, List<Assigned> shifts, LocalDate monday) {
        for (var day = monday; day.isBefore(monday.plusWeeks(1)); day = day.plusDays(1)) {
            var date = day;
            var today = shifts.stream().filter(s -> s.date().equals(date)).toList();
            for (var t : templates) {
                var need = day.getDayOfWeek().getValue() > 5 ? t.weekend() : t.weekday();
                if (need == null) continue;
                // Số người chỉ giảm đúng lúc có ca kết thúc, nên chỉ cần đếm ở đầu ca và các mốc đó.
                var falls = Stream.concat(Stream.of(t.start()), today.stream().map(Assigned::end))
                        .filter(at -> !at.isBefore(t.start()) && at.isBefore(t.end())).toList();
                for (var at : falls) {
                    var have = today.stream().filter(s -> !s.start().isAfter(at) && s.end().isAfter(at)).map(Assigned::employeeId).distinct().count();
                    if (have < need) return true;
                }
            }
        }
        return false;
    }

    private void check(Person person, UUID branchId, LocalDate day, Hours hours, UUID self) {
        if ("PART_TIME".equals(person.employmentType())) checkPartTime(person, day, hours, self);
        db.sql("""
                SELECT a.start_time, a.end_time, w.branch_id FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id
                WHERE a.employee_id = :person AND a.work_date = :day AND a.start_time < :end AND a.end_time > :start
                  AND a.id IS DISTINCT FROM CAST(:self AS uuid) ORDER BY a.start_time LIMIT 1""")
                .param("person", person.id()).param("day", day).param("start", hours.start()).param("end", hours.end()).param("self", self)
                .query((row, n) -> person.name() + " đã có ca " + row.getObject(1, LocalTime.class) + " – " + row.getObject(2, LocalTime.class)
                        + (branchId.equals(row.getObject(3, UUID.class)) ? "" : " ở nơi khác") + " ngày " + DAY.format(day) + ", trùng giờ với ca này.")
                .optional().ifPresent(message -> {
                    throw refused("SHIFT_OVERLAP", message);
                });
    }

    /** BR-34: mỗi ngày 4 đến 8 tiếng, trong khoảng 06:45 – 22:45. */
    private void checkPartTime(Person person, LocalDate day, Hours hours, UUID self) {
        if (hours.start().isBefore(OPENING) || hours.end().isAfter(CLOSING)) {
            throw refused("PART_TIME_HOURS", "Nhân viên bán thời gian làm trong khoảng 06:45 đến 22:45.");
        }
        var length = Duration.between(hours.start(), hours.end());
        var others = db.sql("""
                SELECT COALESCE(sum(EXTRACT(epoch FROM end_time - start_time)), 0)::bigint FROM shift_assignment
                WHERE employee_id = :person AND work_date = :day AND id IS DISTINCT FROM CAST(:self AS uuid)""")
                .param("person", person.id()).param("day", day).param("self", self).query(Long.class).single();
        if (length.compareTo(ShiftTemplates.SHORTEST) < 0 || length.plusSeconds(others).compareTo(ShiftTemplates.LONGEST) > 0) {
            throw refused("PART_TIME_HOURS", "Mỗi ngày nhân viên bán thời gian làm từ 4 đến 8 tiếng.");
        }
    }

    private Hours hours(UUID branchId, Hours wanted) {
        if (wanted.templateId() != null) {
            var template = templates.at(branchId).stream().filter(t -> t.id().equals(wanted.templateId())).findFirst().orElseThrow(Schedules::notFound);
            return new Hours(template.id(), template.start(), template.end());
        }
        if (wanted.start() == null || wanted.end() == null) throw refused("TIME_REQUIRED", "Bạn chọn ca mẫu hoặc nhập giờ bắt đầu và kết thúc.");
        if (!wanted.start().isBefore(wanted.end())) throw timeOrder();
        return wanted;
    }

    private static Person worker(List<Person> here, UUID employeeId) {
        return here.stream().filter(p -> p.id().equals(employeeId) && p.working()).findFirst()
                .orElseThrow(() -> refused("PERSON_NOT_HERE", "Người này không làm ở đây nữa, bạn chọn người khác."));
    }

    /** Ca kèm nơi của lịch, đã kiểm quyền và chưa ai chấm công. */
    private Found editable(Caller caller, UUID id) {
        var found = find(id);
        caller.require(Permission.WEEKLY_SCHEDULE, Action.UPDATE, found.branchId());
        if (found.shift().clocked()) throw refused("SHIFT_CLOCKED", "Ca này đã có người chấm công nên không sửa được nữa.");
        return found;
    }

    private Found find(UUID id) {
        var row = db.sql("SELECT w.branch_id, w.status FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id WHERE a.id = ?")
                .param(id).query(Row.class).optional().orElseThrow(Schedules::notFound);
        return new Found(row.branchId(), "PUBLISHED".equals(row.status()), db.sql(SELECT + "a.id = ?").param(id).query(Assigned.class).single());
    }

    private List<Assigned> shiftsOf(UUID scheduleId) {
        return db.sql(SELECT + "a.schedule_id = ? ORDER BY a.work_date, a.start_time, a.end_time, a.id").param(scheduleId).query(Assigned.class).list();
    }

    private Optional<Header> header(UUID branchId, LocalDate monday) {
        return db.sql("SELECT id, status, published_at, understaff_reason FROM weekly_schedule WHERE branch_id = ? AND week_start = ?")
                .params(branchId, monday).query((row, n) -> new Header(row.getObject(1, UUID.class), row.getString(2),
                        row.getTimestamp(3) == null ? null : row.getTimestamp(3).toInstant(), row.getString(4))).optional();
    }

    private Header open(UUID branchId, LocalDate monday) {
        return header(branchId, monday).orElseGet(() -> {
            var id = UUID.randomUUID();
            db.sql("INSERT INTO weekly_schedule (id, branch_id, week_start, status) VALUES (?, ?, ?, 'DRAFT')").params(id, branchId, monday).update();
            return new Header(id, "DRAFT", null, null);
        });
    }

    private UUID insert(UUID scheduleId, UUID employeeId, LocalDate day, Hours hours) {
        var id = UUID.randomUUID();
        db.sql("INSERT INTO shift_assignment (id, schedule_id, employee_id, work_date, template_id, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .params(id, scheduleId, employeeId, day, hours.templateId(), hours.start(), hours.end()).update();
        takeBackTasks(id);
        return id;
    }

    /** Xếp lại ca cho đúng người thì việc đang chờ người làm của họ trong giờ đó gắn lại vào ca. */
    private void takeBackTasks(UUID shiftId) {
        db.sql("""
                UPDATE task t SET shift_assignment_id = a.id FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id
                WHERE a.id = ? AND t.branch_id = w.branch_id AND t.assignee_id = a.employee_id AND t.work_date = a.work_date
                  AND t.shift_assignment_id IS NULL AND t.status = 'TODO'
                  AND (t.due_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time BETWEEN a.start_time AND a.end_time""")
                .param(shiftId).update();
    }

    /** Sửa lịch đã công bố thì ghi nhật ký (D-070). */
    private void log(Caller caller, UUID branchId, String action, Assigned before, Assigned after, String reason) {
        var shift = after == null ? before : after;
        var audit = new LinkedHashMap<String, Object>();
        audit.put("actorId", caller.userId());
        audit.put("entity", "shift_assignment");
        audit.put("entityId", shift.id());
        audit.put("action", action);
        audit.put("oldValue", before);
        audit.put("newValue", after);
        audit.put("reason", reason);
        outbox.add("AuditRecorded", branchId, audit);
    }

    /**
     * Mọi lần sửa lịch và chấm công chạy lần lượt, để hai Quản lý xếp cùng một người ở hai nơi không lọt ca trùng giờ.
     * ponytail: một khóa cho cả Bloomie, nhiều cửa hàng hơn mà chờ nhau thì khóa theo từng nhân viên.
     */
    static void lock(JdbcClient db) {
        db.sql("SELECT pg_advisory_xact_lock(hashtext('weekly_schedule'))").query((row, n) -> 0).list();
    }

    static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    static ApiException timeOrder() {
        return refused("TIME_ORDER", "Giờ kết thúc phải sau giờ bắt đầu.");
    }

    static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Ca này không còn nữa. Bạn tải lại trang nhé.");
    }
}
