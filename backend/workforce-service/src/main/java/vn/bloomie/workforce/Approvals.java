package vn.bloomie.workforce;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.Role;
import vn.bloomie.workforce.People.Person;

/** Quy tắc chung khi duyệt chỉnh công và duyệt làm thêm. */
final class Approvals {
    private Approvals() {}

    /**
     * Không ai tự duyệt. Yêu cầu của nhân viên do Quản lý nơi đó duyệt, của Quản lý thì do Chủ (Q4, D-070, FR-ATT-10).
     *
     * @param here người làm ở nơi đó
     */
    static boolean allowed(Caller caller, UUID branchId, UUID requester, List<Person> here) {
        if (caller.userId().equals(requester) || !caller.can(Permission.ATTENDANCE_CORRECTION_DECISION, Action.APPROVE, branchId)) return false;
        var fromManager = here.stream().anyMatch(p -> p.manager() && p.userId().equals(requester));
        return fromManager ? caller.roles().containsKey(Role.OWNER)
                : caller.roles().containsKey(Role.MANAGER) && caller.roles().get(Role.MANAGER).contains(branchId);
    }

    /** Danh sách người ở một nơi không có Chủ, nên ai không thấy trong đó là Chủ. */
    static String nameOf(UUID userId, List<Person> here) {
        return userId == null ? null : here.stream().filter(p -> p.userId().equals(userId)).map(Person::name).findFirst().orElse("Chủ");
    }

    static String employeeName(UUID employeeId, List<Person> here) {
        return here.stream().filter(p -> p.id().equals(employeeId)).map(Person::name).findFirst().orElse("Nhân viên");
    }

    static String reason(String typed) {
        if (typed == null || typed.isBlank()) throw Schedules.refused("REASON_REQUIRED", "Bạn ghi lý do nhé.");
        return typed.strip();
    }

    /** BR-32. */
    static void requireOpen(JdbcClient db, UUID branchId, LocalDate day) {
        var closed = db.sql("SELECT EXISTS (SELECT FROM timesheet_period WHERE branch_id = ? AND month = ? AND status = 'CLOSED')")
                .params(branchId, day.withDayOfMonth(1)).query(Boolean.class).single();
        if (closed) throw closed(day.getMonthValue());
    }

    static ApiException closed(int month) {
        return conflict("TIMESHEET_CLOSED", "Công tháng " + month + " đã chốt nên không sửa được nữa.");
    }

    static ApiException alreadyDecided(String status, String decidedBy, Instant decidedAt) {
        var message = "REPLACED".equals(status) ? "Người gửi đã gửi yêu cầu khác thay cho yêu cầu này." : "Đã có người xử lý.";
        return conflict("ALREADY_DECIDED", message).with("status", status).with("decidedBy", decidedBy).with("decidedAt", decidedAt);
    }

    static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }
}
