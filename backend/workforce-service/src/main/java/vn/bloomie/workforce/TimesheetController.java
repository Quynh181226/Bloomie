package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;
import vn.bloomie.workforce.Corrections.Adjustment;
import vn.bloomie.workforce.Corrections.Decision;
import vn.bloomie.workforce.Corrections.Field;
import vn.bloomie.workforce.People.Person;

/** Công của tôi M-12, duyệt chỉnh công M-40 và W-74, bảng công tháng W-73. Chỉ người đăng nhập bằng mật khẩu gọi được. */
@RestController
class TimesheetController {
    record SendRequest(@NotNull UUID shiftId, @NotNull Field field, @NotNull @JsonFormat(pattern = "HH:mm") LocalTime time,
                       @Size(max = 300) String reason) {}

    record DecisionRequest(@NotNull Decision decision, @Size(max = 300) String note) {}

    record ConfirmRequest(@NotNull Integer workedMin, @NotNull Integer overtimeMin, UUID employeeId, @Size(max = 300) String substituteReason) {}

    record ReopenRequest(@Size(max = 300) String reason) {}

    record AdjustmentList(List<Adjustment> adjustments) {}

    record OvertimeList(List<Overtime.Extra> overtime) {}

    private final Corrections corrections;
    private final Overtime overtime;
    private final Timesheets timesheets;
    private final AttendancePhotos photos;
    private final People people;

    TimesheetController(Corrections corrections, Overtime overtime, Timesheets timesheets, AttendancePhotos photos, People people) {
        this.corrections = corrections;
        this.overtime = overtime;
        this.timesheets = timesheets;
        this.photos = photos;
        this.people = people;
    }

    @GetMapping("/v1/me/timesheet")
    Timesheets.Mine mine(@RequestParam YearMonth month) {
        return timesheets.mine(worker(Permission.ATTENDANCE, Action.VIEW), month);
    }

    @PostMapping("/v1/attendance-adjustments")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, UUID> send(@Valid @RequestBody SendRequest r) {
        var me = worker(Permission.ATTENDANCE_CORRECTION, Action.CREATE);
        return Map.of("id", corrections.send(Caller.current(), me, r.shiftId(), r.field(), r.time(), r.reason()));
    }

    @GetMapping("/v1/attendance-adjustments")
    AdjustmentList adjustments(@RequestParam UUID branchId, @RequestParam YearMonth month) {
        return new AdjustmentList(corrections.ofMonth(user(), branchId, month));
    }

    @GetMapping("/v1/attendance-adjustments/waiting")
    AdjustmentList waiting() {
        return new AdjustmentList(corrections.waiting(user()));
    }

    @PostMapping("/v1/attendance-adjustments/{id}/decision")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decide(@PathVariable UUID id, @Valid @RequestBody DecisionRequest r) {
        corrections.decide(user(), id, r.decision(), r.note());
    }

    @GetMapping("/v1/overtime")
    OvertimeList overtime(@RequestParam UUID branchId, @RequestParam YearMonth month) {
        return new OvertimeList(overtime.ofMonth(user(), branchId, month));
    }

    @PostMapping("/v1/overtime/{attendanceId}/decision")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decideOvertime(@PathVariable UUID attendanceId, @Valid @RequestBody DecisionRequest r) {
        overtime.decide(user(), attendanceId, r.decision(), r.note());
    }

    @GetMapping("/v1/attendance/{attendanceId}/photos/{kind}")
    Map<String, String> photo(@PathVariable UUID attendanceId, @PathVariable Attendance.Action kind) {
        var caller = user();
        var owner = photos.owner(attendanceId);
        var userId = people.at(caller, owner.branchId()).stream().filter(p -> p.id().equals(owner.employeeId())).map(Person::userId).findFirst().orElse(null);
        caller.requireForUser(Permission.ATTENDANCE, Action.VIEW, owner.branchId(), userId);
        return Map.of("data", photos.read(attendanceId, kind));
    }

    @GetMapping("/v1/timesheet-periods")
    Timesheets.Period period(@RequestParam UUID branchId, @RequestParam YearMonth month) {
        return timesheets.view(user(), branchId, month);
    }

    @PostMapping("/v1/timesheet-periods/{id}/send")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void sendPeriod(@PathVariable UUID id) {
        timesheets.send(user(), id);
    }

    @PostMapping("/v1/timesheet-periods/{id}/confirmations")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void confirm(@PathVariable UUID id, @Valid @RequestBody ConfirmRequest r) {
        timesheets.confirm(user(), id, r.workedMin(), r.overtimeMin(), r.employeeId(), r.substituteReason());
    }

    @PostMapping("/v1/timesheet-periods/{id}/close")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void close(@PathVariable UUID id) {
        timesheets.close(user(), id);
    }

    @PostMapping("/v1/timesheet-periods/{id}/reopen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reopen(@PathVariable UUID id, @Valid @RequestBody ReopenRequest r) {
        timesheets.reopen(user(), id, r.reason());
    }

    private Person worker(Permission permission, Action action) {
        MySchedule.branches(permission, action);
        return people.me(Caller.current()).orElseThrow(Caller::forbidden);
    }

    private static Caller user() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.USER);
        return caller;
    }
}
