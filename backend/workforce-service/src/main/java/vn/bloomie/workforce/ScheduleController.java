package vn.bloomie.workforce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.DayOfWeek;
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
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.workforce.Schedules.Copied;
import vn.bloomie.workforce.Schedules.Hours;
import vn.bloomie.workforce.Schedules.Week;

/** Lịch tuần W-72. Lịch của riêng mình trên app ở MySchedule. */
@RestController
class ScheduleController {
    record AddRequest(@NotNull UUID branchId, @NotNull UUID employeeId, @NotEmpty @Size(max = 7) List<@NotNull LocalDate> days,
                      UUID templateId, LocalTime start, LocalTime end, @Size(max = 300) String reason) {}

    record ChangeRequest(UUID templateId, LocalTime start, LocalTime end, @Size(max = 300) String reason) {}

    record RemoveRequest(@Size(max = 300) String reason) {}

    record ClearRequest(@NotNull UUID branchId, @NotNull UUID employeeId, @NotNull LocalDate lastDay) {}

    record WeekRequest(@NotNull UUID branchId, @Size(max = 300) String reason) {}

    private final Schedules schedules;

    ScheduleController(Schedules schedules) {
        this.schedules = schedules;
    }

    @GetMapping("/v1/schedules/{weekStart}")
    Week week(@PathVariable LocalDate weekStart, @RequestParam UUID branchId) {
        return schedules.week(Caller.current(), branchId, monday(weekStart));
    }

    @PostMapping("/v1/schedules/{weekStart}/copy")
    Copied copy(@PathVariable LocalDate weekStart, @Valid @RequestBody WeekRequest r) {
        return schedules.copy(Caller.current(), r.branchId(), monday(weekStart));
    }

    @PostMapping("/v1/schedules/{weekStart}/publish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void publish(@PathVariable LocalDate weekStart, @Valid @RequestBody WeekRequest r) {
        schedules.publish(Caller.current(), r.branchId(), monday(weekStart), text(r.reason()));
    }

    @PostMapping("/v1/shifts")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, List<UUID>> add(@Valid @RequestBody AddRequest r) {
        return Map.of("ids", schedules.add(Caller.current(), r.branchId(), r.employeeId(), r.days(),
                new Hours(r.templateId(), r.start(), r.end()), text(r.reason())));
    }

    @PutMapping("/v1/shifts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable UUID id, @Valid @RequestBody ChangeRequest r) {
        schedules.change(Caller.current(), id, new Hours(r.templateId(), r.start(), r.end()), text(r.reason()));
    }

    @PostMapping("/v1/shifts/{id}/remove")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id, @Valid @RequestBody RemoveRequest r) {
        schedules.remove(Caller.current(), id, text(r.reason()));
    }

    /** Gỡ ca sắp tới của người vừa nghỉ việc. */
    @PostMapping("/v1/shifts/clear")
    Map<String, Integer> clear(@Valid @RequestBody ClearRequest r) {
        return Map.of("removed", schedules.clear(Caller.current(), r.branchId(), r.employeeId(), r.lastDay()));
    }

    static LocalDate monday(LocalDate day) {
        if (day.getDayOfWeek() != DayOfWeek.MONDAY) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Tuần phải bắt đầu từ thứ Hai.");
        }
        return day;
    }

    private static String text(String typed) {
        return typed == null ? "" : typed.strip();
    }
}
