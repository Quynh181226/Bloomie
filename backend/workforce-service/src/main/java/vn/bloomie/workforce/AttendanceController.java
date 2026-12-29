package vn.bloomie.workforce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;
import vn.bloomie.workforce.Attendance.Card;
import vn.bloomie.workforce.Attendance.RunningShift;

/** Chấm công W-03 và dải ca ở màn chờ W-02. Chỉ máy quầy gọi được, app điện thoại không chấm công (BR-09). */
@RestController
class AttendanceController {
    record PressRequest(@NotNull UUID shiftId, @NotNull Attendance.Action action, String photo) {}

    record TodayShifts(List<RunningShift> shifts) {}

    private final Attendance attendance;

    AttendanceController(Attendance attendance) {
        this.attendance = attendance;
    }

    @GetMapping("/v1/kiosk/attendance")
    Card card() {
        return attendance.card(person());
    }

    @PostMapping("/v1/kiosk/attendance")
    @ResponseStatus(HttpStatus.CREATED)
    Card press(@Valid @RequestBody PressRequest r) {
        return attendance.press(person(), r.shiftId(), r.action(), r.photo());
    }

    @GetMapping("/v1/kiosk/shifts")
    TodayShifts today() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.DEVICE);
        return new TodayShifts(attendance.today(caller.branchId()));
    }

    /** Phiên PIN xin riêng để chấm công: identity-service đã kiểm máy này được chấm công (FR-SYS-11). */
    private static Caller person() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.KIOSK);
        if (!"ATTENDANCE".equals(caller.purpose())) throw Caller.forbidden();
        caller.requireForUser(Permission.CLOCK_IN, Action.CREATE, caller.branchId(), caller.userId());
        return caller;
    }
}
