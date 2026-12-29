package vn.bloomie.workforce;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;
import vn.bloomie.workforce.People.Person;
import vn.bloomie.workforce.Shifts.Shift;

/**
 * Việc giao cho từng người (US-TSK-01, US-TSK-02, BR-33).
 * "Quá hạn" và "chưa hoàn thành khi hết ca" tính từ giờ lúc đọc, nên không cần việc chạy nền và cột status chỉ có
 * TODO, DONE, CANCELLED. Giao, đổi, bỏ, trả lại đều báo người làm qua Outbox (FR-TSK-04).
 */
@Service
class Tasks {
    /**
     * @param shiftEndsAt null khi người làm không còn ca đó: việc chưa có người làm (FR-TSK-06)
     * @param createdBy   tài khoản đã giao việc
     */
    record Task(UUID id, UUID branchId, UUID assigneeId, LocalDate date, String title, String note, Instant dueAt,
                Instant shiftEndsAt, boolean photoRequired, boolean hasPhoto, Instant doneAt, String returnNote, UUID createdBy) {}

    record NewTask(UUID branchId, UUID assigneeId, List<LocalDate> days, LocalTime dueTime, String title, String note,
                   boolean photoRequired) {}

    record Change(UUID assigneeId, LocalDate date, LocalTime dueTime, String title, String note, boolean photoRequired) {}

    private record Slot(UUID shiftId, Instant dueAt) {}

    /** Ngày cũ nhất hiện trong "Tất cả việc" và "Đã xong". Giả định, PO chưa chốt. */
    private static final Duration HISTORY = Duration.ofDays(60);
    private static final int MOST = 500;
    private static final int MAX_PHOTO = 3_000_000;
    private static final Pattern PHOTO = Pattern.compile("data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM");

    private static final String SELECT = """
            SELECT t.id, t.branch_id, t.assignee_id, t.work_date, t.title, t.note, t.due_at, x.ends_at, t.photo_required,
                   t.photo_url IS NOT NULL AS has_photo, t.done_at, t.return_note, t.created_by
            FROM task t LEFT JOIN LATERAL (
                SELECT (s.work_date + s.end_time) AT TIME ZONE 'Asia/Ho_Chi_Minh' AS ends_at FROM shift_assignment s
                WHERE s.id = t.shift_assignment_id AND s.employee_id = t.assignee_id AND s.work_date = t.work_date) x ON true
            WHERE t.status <> 'CANCELLED' AND\s""";

    private final JdbcClient db;
    private final Shifts shifts;
    private final People people;
    private final Outbox outbox;
    private final Clock clock;

    Tasks(JdbcClient db, Shifts shifts, People people, Outbox outbox, Clock clock) {
        this.db = db;
        this.shifts = shifts;
        this.people = people;
        this.outbox = outbox;
        this.clock = clock;
    }

    List<Task> between(UUID branchId, LocalDate from, LocalDate to) {
        return db.sql(SELECT + "t.branch_id = ? AND t.work_date BETWEEN ? AND ? ORDER BY t.due_at, t.id")
                .params(branchId, from, to).query(Tasks::read).list();
    }

    /** Việc dở: hết ca chưa làm, hoặc không còn người làm. Để đây tới khi Quản lý xử lý (FR-TSK-03). */
    List<Task> leftover(UUID branchId) {
        return db.sql(SELECT + "t.branch_id = ? AND t.status = 'TODO' AND (x.ends_at IS NULL OR x.ends_at <= ?) ORDER BY t.due_at, t.id LIMIT ?")
                .params(branchId, now(), MOST).query(Tasks::read).list();
    }

    List<Task> all(UUID branchId) {
        return db.sql(SELECT + "t.branch_id = ? AND (t.status = 'TODO' OR t.due_at > ?) ORDER BY t.due_at DESC, t.id LIMIT ?")
                .params(branchId, since(), MOST).query(Tasks::read).list();
    }

    List<Task> of(UUID employeeId) {
        return db.sql(SELECT + "t.assignee_id = ? AND (t.status = 'TODO' AND x.ends_at IS NOT NULL OR t.done_at > ?) ORDER BY t.due_at, t.id LIMIT ?")
                .params(employeeId, since(), MOST).query(Tasks::read).list();
    }

    @Transactional
    List<Task> add(Caller caller, NewTask wanted) {
        caller.require(Permission.TASK_ASSIGNMENT, Action.CREATE, wanted.branchId());
        var person = worker(wanted.branchId(), wanted.assigneeId());
        var days = wanted.days().stream().distinct().sorted().toList();
        var group = days.size() > 1 ? UUID.randomUUID() : null;
        var added = days.stream().map(day -> {
            var slot = slot(wanted.branchId(), person, day, wanted.dueTime());
            var id = UUID.randomUUID();
            db.sql("""
                    INSERT INTO task (id, branch_id, assignee_id, shift_assignment_id, work_date, title, note, due_at,
                                      photo_required, repeat_group, status, created_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'TODO', ?)""")
                    .params(id, wanted.branchId(), person.id(), slot.shiftId(), day, wanted.title(), wanted.note(),
                            Timestamp.from(slot.dueAt()), wanted.photoRequired(), group, caller.userId()).update();
            return find(id);
        }).toList();
        tell(caller, person, "TaskAssigned", added.getFirst(), days);
        return added;
    }

    /** Sửa nội dung, đổi người, dời ngày. Giao lại việc dở cũng đi qua đây. */
    @Transactional
    void change(Caller caller, UUID id, Change wanted) {
        var task = lockOpen(caller, id, Action.UPDATE);
        var due = at(wanted.date(), wanted.dueTime());
        var held = task.shiftEndsAt() != null;
        var other = !wanted.assigneeId().equals(task.assigneeId());
        var moved = !held || other
                || !wanted.date().equals(task.date()) || !due.equals(task.dueAt());
        if (moved) {
            var person = worker(task.branchId(), wanted.assigneeId());
            var slot = slot(task.branchId(), person, wanted.date(), wanted.dueTime());
            db.sql("""
                    UPDATE task SET assignee_id = ?, shift_assignment_id = ?, work_date = ?, due_at = ?,
                                    return_note = CASE WHEN assignee_id = ? THEN return_note END
                    WHERE id = ?""")
                    .params(person.id(), slot.shiftId(), wanted.date(), Timestamp.from(slot.dueAt()), person.id(), id).update();
        }
        db.sql("UPDATE task SET title = ?, note = ?, photo_required = ? WHERE id = ?")
                .params(wanted.title(), wanted.note(), wanted.photoRequired(), id).update();
        if (!moved) return;
        // Người cũ đã mất ca đó thì không còn việc này trong app nên không báo.
        if (other && held) tell(caller, assignee(task), "TaskReassigned", task, List.of(task.date()));
        var now = find(id);
        tell(caller, assignee(now), other ? "TaskAssigned" : "TaskMoved", now, List.of(now.date()));
    }

    @Transactional
    void cancel(Caller caller, UUID id) {
        var task = lockOpen(caller, id, Action.REMOVE);
        db.sql("UPDATE task SET status = 'CANCELLED' WHERE id = ?").param(id).update();
        if (task.shiftEndsAt() != null) tell(caller, assignee(task), "TaskCancelled", task, List.of(task.date()));
    }

    /** Kết quả chưa đạt: việc về lại người làm kèm lý do và hạn mới, ảnh cũ bỏ đi (QT-07B W06). */
    @Transactional
    void giveBack(Caller caller, UUID id, String reason, LocalDate date, LocalTime dueTime) {
        var task = lock(id);
        caller.require(Permission.TASK_CHANGE, Action.UPDATE, task.branchId());
        if (task.doneAt() == null) throw refused("NOT_DONE", "Việc này chưa xong nên chưa trả lại được.");
        var person = worker(task.branchId(), task.assigneeId());
        var slot = slot(task.branchId(), person, date, dueTime);
        db.sql("DELETE FROM task_photo WHERE task_id = ?").param(id).update();
        db.sql("""
                UPDATE task SET status = 'TODO', done_at = NULL, photo_url = NULL, return_note = ?, work_date = ?,
                                shift_assignment_id = ?, due_at = ? WHERE id = ?""")
                .params(reason, date, slot.shiftId(), Timestamp.from(slot.dueAt()), id).update();
        tell(caller, person, "TaskReturned", find(id), List.of(date));
    }

    /** Chỉ người được giao tích được, bằng app hoặc bằng PIN của mình ở máy quầy (FR-TSK-02). */
    @Transactional
    void done(Caller caller, UUID id, String photo) {
        var task = lock(id);
        if (!isAssignee(caller, task)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NOT_YOUR_TASK", "Việc này giao cho người khác. Làm thay thì nhờ Quản lý đổi người.");
        }
        caller.requireForUser(Permission.OWN_TASK, Action.UPDATE, task.branchId(), caller.userId());
        if (task.doneAt() != null) return;
        if (task.shiftEndsAt() == null) throw notFound();
        if (photo != null && (photo.length() > MAX_PHOTO || !PHOTO.matcher(photo).matches())) {
            throw refused("PHOTO_INVALID", "Ảnh này không dùng được, bạn chụp lại nhé.");
        }
        if (photo == null && task.photoRequired()) throw refused("PHOTO_REQUIRED", "Việc này cần ảnh mới tích được.");
        if (photo != null) db.sql("INSERT INTO task_photo (task_id, data) VALUES (?, ?)").params(id, photo).update();
        db.sql("UPDATE task SET status = 'DONE', done_at = ?, photo_url = ? WHERE id = ?")
                .params(now(), photo == null ? null : "/v1/tasks/" + id + "/photo", id).update();
    }

    String photo(Caller caller, UUID id) {
        var task = find(id);
        if (!caller.can(Permission.TASK_ASSIGNMENT, Action.VIEW, task.branchId()) && !isAssignee(caller, task)) throw Caller.forbidden();
        return db.sql("SELECT data FROM task_photo WHERE task_id = ?").param(id).query(String.class).optional().orElseThrow(Tasks::notFound);
    }

    private Person assignee(Task task) {
        return people.at(task.branchId()).stream().filter(p -> p.id().equals(task.assigneeId())).findFirst().orElse(null);
    }

    /** Tự giao cho mình thì không báo. */
    private void tell(Caller caller, Person person, String event, Task task, List<LocalDate> dates) {
        if (person == null || person.userId().equals(caller.userId())) return;
        outbox.add(event, task.branchId(), Map.of("userId", person.userId(), "taskId", task.id(), "title", task.title(),
                "dueAt", task.dueAt(), "dates", dates));
    }

    private boolean isAssignee(Caller caller, Task task) {
        if (caller.use() == TokenUse.KIOSK) return task.assigneeId().equals(caller.employeeId());
        return people.at(task.branchId()).stream()
                .anyMatch(p -> p.id().equals(task.assigneeId()) && p.userId().equals(caller.userId()));
    }

    private Person worker(UUID branchId, UUID employeeId) {
        return people.at(branchId).stream().filter(p -> p.id().equals(employeeId) && p.working()).findFirst()
                .orElseThrow(() -> refused("PERSON_NOT_HERE", "Người này không làm ở đây nữa, bạn chọn người khác."));
    }

    /** Việc luôn gắn với một ca đã công bố của người làm, hạn nằm trong giờ ca đó. */
    private Slot slot(UUID branchId, Person person, LocalDate day, LocalTime dueTime) {
        var own = shifts.published(branchId, day, day).stream().filter(s -> s.employeeId().equals(person.id())).toList();
        if (own.isEmpty()) {
            throw refused("NO_SHIFT", person.name() + " không có ca ngày " + DAY.format(day) + " trong lịch đã công bố.");
        }
        var shift = own.stream().filter(s -> !dueTime.isBefore(s.start()) && !dueTime.isAfter(s.end())).findFirst()
                .orElseThrow(() -> refused("DUE_OUTSIDE_SHIFT", person.name() + " làm " + hours(own) + " ngày " + DAY.format(day)
                        + ". Chọn hạn trong giờ đó."));
        var due = at(day, dueTime);
        if (!due.isAfter(clock.instant())) throw refused("DUE_PASSED", "Hạn này đã qua, bạn chọn giờ khác.");
        return new Slot(shift.id(), due);
    }

    private static String hours(List<Shift> own) {
        return String.join(" và ", own.stream().map(s -> s.start() + " – " + s.end()).toList());
    }

    private Task lockOpen(Caller caller, UUID id, Action action) {
        var task = lock(id);
        caller.require(Permission.TASK_CHANGE, action, task.branchId());
        if (task.doneAt() != null) throw refused("TASK_DONE", "Việc này vừa xong rồi. Cần làm lại thì bấm Trả lại.");
        return task;
    }

    private Task lock(UUID id) {
        db.sql("SELECT id FROM task WHERE id = ? FOR UPDATE").param(id).query(UUID.class).optional().orElseThrow(Tasks::notFound);
        return find(id);
    }

    private Task find(UUID id) {
        return db.sql(SELECT + "t.id = ?").param(id).query(Tasks::read).optional().orElseThrow(Tasks::notFound);
    }

    private static Instant at(LocalDate day, LocalTime time) {
        return day.atTime(time).atZone(Shifts.ZONE).toInstant();
    }

    private Timestamp now() {
        return Timestamp.from(clock.instant());
    }

    private Timestamp since() {
        return Timestamp.from(clock.instant().minus(HISTORY));
    }

    private static Task read(ResultSet row, int n) throws SQLException {
        return new Task(row.getObject("id", UUID.class), row.getObject("branch_id", UUID.class),
                row.getObject("assignee_id", UUID.class), row.getObject("work_date", LocalDate.class),
                row.getString("title"), row.getString("note"), instant(row, "due_at"), instant(row, "ends_at"),
                row.getBoolean("photo_required"), row.getBoolean("has_photo"), instant(row, "done_at"),
                row.getString("return_note"), row.getObject("created_by", UUID.class));
    }

    private static Instant instant(ResultSet row, String column) throws SQLException {
        var value = row.getTimestamp(column);
        return value == null ? null : value.toInstant();
    }

    private static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Việc này không còn nữa. Bạn tải lại trang nhé.");
    }
}
