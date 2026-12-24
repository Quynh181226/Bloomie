package vn.bloomie.workforce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;
import vn.bloomie.workforce.People.Person;
import vn.bloomie.workforce.Shifts.Shift;
import vn.bloomie.workforce.Tasks.Change;
import vn.bloomie.workforce.Tasks.NewTask;
import vn.bloomie.workforce.Tasks.Task;

/** Giao việc (W-80), việc của ca ở máy quầy (W-04), việc của tôi trên app (M-20). */
@RestController
class TaskController {
    record AddRequest(@NotNull UUID branchId, @NotNull UUID assigneeId, @NotEmpty @Size(max = 31) List<@NotNull LocalDate> days,
                      @NotNull LocalTime dueTime, @NotBlank @Size(max = 160) String title, @Size(max = 300) String note,
                      boolean photoRequired) {}

    record ChangeRequest(@NotNull UUID assigneeId, @NotNull LocalDate date, @NotNull LocalTime dueTime,
                         @NotBlank @Size(max = 160) String title, @Size(max = 300) String note, boolean photoRequired) {}

    record ReturnRequest(@NotBlank @Size(max = 300) String reason, @NotNull LocalDate date, @NotNull LocalTime dueTime) {}

    record DoneRequest(String photo) {}

    record TaskList(List<Task> tasks) {}

    record Board(boolean published, Instant publishedAt, List<Person> people, List<Shift> shifts, List<Task> tasks,
                 List<Task> leftover) {}

    record AllTasks(List<Person> people, List<Task> tasks) {}

    record CounterTask(UUID id, UUID assigneeId, String title, String note, Instant dueAt, Instant shiftEndsAt,
                       boolean photoRequired, boolean hasPhoto, Instant doneAt) {}

    record CounterPerson(UUID id, String name) {}

    record CounterBoard(List<CounterPerson> people, List<Shift> shifts, List<CounterTask> tasks) {}

    record OwnTask(UUID id, LocalDate date, String title, String note, Instant dueAt, boolean photoRequired, boolean hasPhoto,
                   Instant doneAt, String returnNote, String assignerName) {}

    record OwnTasks(List<OwnTask> tasks) {}

    private final Tasks tasks;
    private final Shifts shifts;
    private final People people;
    private final Clock clock;

    TaskController(Tasks tasks, Shifts shifts, People people, Clock clock) {
        this.tasks = tasks;
        this.shifts = shifts;
        this.people = people;
        this.clock = clock;
    }

    /** Một tuần của một nơi: lịch, người, việc, và việc dở của mọi ngày trước. */
    @GetMapping("/v1/task-board")
    Board board(@RequestParam UUID branchId, @RequestParam LocalDate weekStart) {
        Caller.current().require(Permission.TASK_ASSIGNMENT, Action.VIEW, branchId);
        if (weekStart.getDayOfWeek() != DayOfWeek.MONDAY) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Tuần bắt đầu từ thứ Hai.");
        }
        var sunday = weekStart.plusDays(6);
        var week = shifts.week(branchId, weekStart);
        return new Board(week.published(), week.publishedAt(), people.at(branchId), shifts.published(branchId, weekStart, sunday),
                tasks.between(branchId, weekStart, sunday), tasks.leftover(branchId));
    }

    @GetMapping("/v1/tasks")
    AllTasks all(@RequestParam UUID branchId) {
        Caller.current().require(Permission.TASK_ASSIGNMENT, Action.VIEW, branchId);
        return new AllTasks(people.at(branchId), tasks.all(branchId));
    }

    @PostMapping("/v1/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    TaskList add(@Valid @RequestBody AddRequest r) {
        return new TaskList(tasks.add(Caller.current(), new NewTask(r.branchId(), r.assigneeId(), r.days(), r.dueTime(),
                r.title().strip(), text(r.note()), r.photoRequired())));
    }

    @PutMapping("/v1/tasks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable UUID id, @Valid @RequestBody ChangeRequest r) {
        tasks.change(Caller.current(), id, new Change(r.assigneeId(), r.date(), r.dueTime(), r.title().strip(), text(r.note()),
                r.photoRequired()));
    }

    @PostMapping("/v1/tasks/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@PathVariable UUID id) {
        tasks.cancel(Caller.current(), id);
    }

    @PostMapping("/v1/tasks/{id}/return")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void giveBack(@PathVariable UUID id, @Valid @RequestBody ReturnRequest r) {
        tasks.giveBack(Caller.current(), id, r.reason().strip(), r.date(), r.dueTime());
    }

    @PostMapping("/v1/tasks/{id}/done")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void done(@PathVariable UUID id, @RequestBody DoneRequest r) {
        tasks.done(Caller.current(), id, r.photo());
    }

    @GetMapping("/v1/tasks/{id}/photo")
    Map<String, String> photo(@PathVariable UUID id) {
        return Map.of("photo", tasks.photo(Caller.current(), id));
    }

    /** Người đăng nhập bằng mật khẩu. Token không có mã nhân viên nên dò theo tài khoản ở những nơi họ làm. */
    @GetMapping("/v1/me/tasks")
    OwnTasks mine() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.USER);
        var known = caller.roles().values().stream().flatMap(java.util.Set::stream).distinct()
                .flatMap(branch -> people.at(branch).stream()).toList();
        var me = known.stream().filter(p -> p.userId().equals(caller.userId())).findFirst();
        return new OwnTasks(me.map(p -> tasks.of(p.id())).orElse(List.of()).stream().map(t -> new OwnTask(t.id(), t.date(),
                t.title(), t.note(), t.dueAt(), t.photoRequired(), t.hasPhoto(), t.doneAt(), t.returnNote(),
                known.stream().filter(p -> p.userId().equals(t.createdBy())).map(Person::name).findFirst().orElse("Quản lý"))).toList());
    }

    /** Máy quầy xem việc hôm nay của nơi đặt máy, chưa cần PIN. */
    @GetMapping("/v1/kiosk/tasks")
    CounterBoard counter() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.DEVICE);
        var today = LocalDate.ofInstant(clock.instant(), Shifts.ZONE);
        return new CounterBoard(people.at(caller.branchId()).stream().map(p -> new CounterPerson(p.id(), p.name())).toList(),
                shifts.published(caller.branchId(), today, today),
                tasks.between(caller.branchId(), today, today).stream().filter(t -> t.shiftEndsAt() != null || t.doneAt() != null)
                        .map(t -> new CounterTask(t.id(), t.assigneeId(), t.title(), t.note(), t.dueAt(), t.shiftEndsAt(),
                                t.photoRequired(), t.hasPhoto(), t.doneAt())).toList());
    }

    private static String text(String typed) {
        return typed == null ? "" : typed.strip();
    }
}
