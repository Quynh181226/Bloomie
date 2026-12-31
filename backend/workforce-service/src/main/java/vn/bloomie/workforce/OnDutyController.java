package vn.bloomie.workforce;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Caller;
import vn.bloomie.security.TokenUse;

/** Ai đang trong ca ở nơi đặt máy. commerce-service hỏi khi chọn người tư vấn (FR-POS-08). */
@RestController
class OnDutyController {
    record Colleague(UUID id, String name) {}

    private final JdbcClient db;
    private final People people;
    private final Clock clock;

    OnDutyController(JdbcClient db, People people, Clock clock) {
        this.db = db;
        this.people = people;
        this.clock = clock;
    }

    @GetMapping("/v1/kiosk/on-duty")
    List<Colleague> onDuty() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.KIOSK);
        var here = db.sql("""
                SELECT a.employee_id FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id
                JOIN weekly_schedule w ON w.id = a.schedule_id
                WHERE w.branch_id = ? AND a.work_date = ? AND r.check_in_at IS NOT NULL AND r.check_out_at IS NULL""")
                .params(caller.branchId(), LocalDate.now(clock.withZone(ZoneId.of("Asia/Ho_Chi_Minh")))).query(UUID.class).set();
        if (here.isEmpty()) return List.of();
        return people.at(caller.branchId()).stream().filter(p -> here.contains(p.id())).map(p -> new Colleague(p.id(), p.name())).toList();
    }
}
