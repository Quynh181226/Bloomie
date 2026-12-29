package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Caller;
import vn.bloomie.workforce.People.Person;

/**
 * Chấm công ở máy quầy (US-ATT-01, US-ATT-02). Giờ luôn lấy theo máy chủ.
 * Chấm ra khi còn ca thu ngân đang mở (BR-36) chưa chặn vì chưa có ca thu ngân (T054).
 */
@Service
class Attendance {
    enum Action { IN, OUT }

    /** MISSED là ca đã hết giờ mà chưa vào, Quản lý xử lý. */
    enum State { NO_SHIFT, TOO_EARLY, NOT_IN, WORKING, DONE, MISSED }

    /**
     * Thẻ của một người hôm nay ở nơi đặt máy.
     *
     * @param shiftName tên ca mẫu như "Sáng", null khi giờ đặt riêng
     * @param opensAt   được bấm Vào ca từ giờ này
     * @param workedMin giờ công tính bằng phút, có khi đã ra ca
     */
    record Card(State state, LocalDate date, UUID shiftId, String shiftName, @JsonFormat(pattern = "HH:mm") LocalTime start,
                @JsonFormat(pattern = "HH:mm") LocalTime end, @JsonFormat(pattern = "HH:mm") LocalTime opensAt,
                Instant checkInAt, Instant checkOutAt, int lateMin, int earlyLeaveMin, Integer workedMin,
                boolean photoMissing, boolean takePhoto) {}

    /** @param here người đã vào và chưa ra */
    record RunningShift(String name, @JsonFormat(pattern = "HH:mm") LocalTime start, @JsonFormat(pattern = "HH:mm") LocalTime end,
                        List<String> here) {}

    private record Own(UUID id, String name, LocalTime start, LocalTime end, UUID recordId, Instant checkInAt, Instant checkOutAt,
                       int lateMin, int earlyLeaveMin, Integer workedMin, boolean photoMissing) {}

    private record Hours(String name, LocalTime start, LocalTime end) {}

    private final JdbcClient db;
    private final Shifts shifts;
    private final People people;
    private final AttendancePhotos photos;
    private final Outbox outbox;
    private final Clock clock;

    Attendance(JdbcClient db, Shifts shifts, People people, AttendancePhotos photos, Outbox outbox, Clock clock) {
        this.db = db;
        this.shifts = shifts;
        this.people = people;
        this.photos = photos;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Ca đang làm dở trước, rồi tới ca sắp làm, rồi ca vừa xong. */
    Card card(Caller caller) {
        var rules = people.attendanceRules();
        var own = own(caller);
        return own.stream().filter(s -> s.checkInAt() != null && s.checkOutAt() == null).findFirst()
                .or(() -> own.stream().filter(s -> s.checkInAt() == null && now().isBefore(at(s.end()))).findFirst())
                .or(() -> own.stream().filter(s -> s.checkOutAt() != null).reduce((a, b) -> b))
                .or(() -> own.stream().reduce((a, b) -> b))
                .map(s -> card(s, rules))
                .orElseGet(() -> new Card(State.NO_SHIFT, today(), null, null, null, null, null, null, null, 0, 0, null, false, rules.takePhoto()));
    }

    /**
     * Bấm Vào ca hoặc Ra ca cho đúng ca đang hiện trên thẻ. Gửi lại lần nữa (bấm hai lần, mạng rớt) thì giữ lần đầu.
     *
     * @param photo null khi webcam lỗi: vẫn ghi giờ và báo Quản lý
     */
    @Transactional
    Card press(Caller caller, UUID shiftId, Action action, String photo) {
        var rules = people.attendanceRules();
        // Cùng khóa với phần xếp lịch: ca đang chấm thì không ai sửa được nửa chừng.
        Schedules.lock(db);
        var shift = find(caller, shiftId);
        if (action == Action.IN ? shift.checkInAt() != null : shift.checkOutAt() != null) return card(shift, rules);
        var recordId = action == Action.IN ? clockIn(caller, shift, rules) : clockOut(caller, shift, rules);
        var missing = !photos.save(recordId, action, photo, rules.photoDays()) && rules.takePhoto();
        var late = action == Action.IN && late(shift, rules) > 0 ? lateThisMonth(caller.employeeId()) : 0;
        if (missing) db.sql("UPDATE attendance_record SET photo_missing = true WHERE id = ?").param(recordId).update();
        if (missing || late == rules.lateCount()) tellManagers(caller, missing, late == rules.lateCount() ? late : 0);
        return card(find(caller, shiftId), rules);
    }

    private UUID clockIn(Caller caller, Own shift, AttendanceRules rules) {
        switch (state(shift, rules)) {
            case TOO_EARLY -> throw Schedules.refused("TOO_EARLY", "Bạn chấm vào được từ " + opensAt(shift, rules).toLocalTime() + ".");
            case MISSED -> throw Schedules.refused("SHIFT_OVER", "Ca này đã hết giờ. Bạn liên hệ Quản lý nhé.");
            default -> { }
        }
        var id = UUID.randomUUID();
        db.sql("INSERT INTO attendance_record (id, assignment_id, check_in_at, check_in_terminal_id, late_min) VALUES (?, ?, ?, ?, ?)")
                .params(id, shift.id(), Timestamp.from(clock.instant()), caller.terminalId(), late(shift, rules)).update();
        return id;
    }

    /** BR-10: trong ân hạn thì tính theo giờ ca, quá ân hạn thì tính theo giờ bấm. Ngoài giờ ca không tính. */
    private UUID clockOut(Caller caller, Own shift, AttendanceRules rules) {
        if (shift.checkInAt() == null) throw Schedules.refused("NOT_CLOCKED_IN", "Bạn chưa vào ca này.");
        var left = now().isBefore(at(shift.end())) ? minutes(now(), at(shift.end())) : 0;
        var early = left > rules.lateGraceMin() ? left : 0;
        var worked = Math.max(0, minutes(at(shift.start()), at(shift.end())) - shift.lateMin() - early);
        db.sql("UPDATE attendance_record SET check_out_at = ?, check_out_terminal_id = ?, early_leave_min = ?, worked_min = ? WHERE id = ?")
                .params(Timestamp.from(clock.instant()), caller.terminalId(), early, worked, shift.recordId()).update();
        return shift.recordId();
    }

    private void tellManagers(Caller caller, boolean photoMissing, int late) {
        var here = people.at(caller.branchId());
        var managers = here.stream().filter(p -> p.manager() && p.working() && !p.userId().equals(caller.userId())).map(Person::userId).toList();
        var name = here.stream().filter(p -> p.id().equals(caller.employeeId())).map(Person::name).findFirst().orElse("Nhân viên");
        if (managers.isEmpty()) return;
        if (photoMissing) {
            outbox.add("AttendancePhotoMissing", caller.branchId(), Map.of("userIds", managers, "name", name, "at", clock.instant(),
                    "weekStart", ShiftChanges.monday(today())));
        }
        if (late > 0) {
            outbox.add("LateRepeated", caller.branchId(), Map.of("userIds", managers, "name", name, "count", late, "date", today(),
                    "weekStart", ShiftChanges.monday(today())));
        }
    }

    private int lateThisMonth(UUID employeeId) {
        return db.sql("""
                SELECT count(*) FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id
                WHERE a.employee_id = ? AND r.late_min > 0 AND a.work_date BETWEEN ? AND ?""")
                .params(employeeId, today().withDayOfMonth(1), today()).query(Integer.class).single();
    }

    /** Dải dưới màn chờ W-02: các khung giờ hôm nay và ai đang trong ca. */
    List<RunningShift> today(UUID branchId) {
        var names = new HashMap<UUID, String>();
        people.at(branchId).forEach(p -> names.put(p.id(), p.name()));
        var working = db.sql("""
                SELECT a.id FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id
                WHERE a.work_date = ? AND r.check_in_at IS NOT NULL AND r.check_out_at IS NULL""").param(today()).query(UUID.class).set();
        var byHours = new LinkedHashMap<Hours, List<String>>();
        shifts.published(branchId, today(), today()).forEach(s -> {
            var here = byHours.computeIfAbsent(new Hours(s.name(), s.start(), s.end()), h -> new ArrayList<>());
            if (working.contains(s.id())) here.add(names.getOrDefault(s.employeeId(), "Nhân viên"));
        });
        return byHours.entrySet().stream().map(e -> new RunningShift(e.getKey().name(), e.getKey().start(), e.getKey().end(), e.getValue())).toList();
    }

    private Card card(Own s, AttendanceRules rules) {
        return new Card(state(s, rules), today(), s.id(), s.name(), s.start(), s.end(), opensAt(s, rules).toLocalTime(), s.checkInAt(),
                s.checkOutAt(), s.lateMin(), s.earlyLeaveMin(), s.workedMin(), s.photoMissing(), rules.takePhoto());
    }

    private State state(Own s, AttendanceRules rules) {
        if (s.checkOutAt() != null) return State.DONE;
        if (s.checkInAt() != null) return State.WORKING;
        if (!now().isBefore(at(s.end()))) return State.MISSED;
        return now().isBefore(opensAt(s, rules)) ? State.TOO_EARLY : State.NOT_IN;
    }

    private int late(Own shift, AttendanceRules rules) {
        var late = minutes(at(shift.start()), now());
        return late > rules.lateGraceMin() ? late : 0;
    }

    private Own find(Caller caller, UUID shiftId) {
        return own(caller).stream().filter(s -> s.id().equals(shiftId)).findFirst()
                .orElseThrow(() -> Schedules.refused("NO_SHIFT", "Hôm nay bạn không có ca này. Bạn liên hệ Quản lý nhé."));
    }

    private List<Own> own(Caller caller) {
        return db.sql("""
                SELECT a.id, CASE WHEN t.start_time = a.start_time AND t.end_time = a.end_time THEN t.name END AS name,
                       a.start_time AS start, a.end_time AS end, r.id AS record_id, r.check_in_at, r.check_out_at,
                       coalesce(r.late_min, 0) AS late_min, coalesce(r.early_leave_min, 0) AS early_leave_min, r.worked_min,
                       coalesce(r.photo_missing, false) AS photo_missing
                FROM shift_assignment a JOIN weekly_schedule w ON w.id = a.schedule_id
                LEFT JOIN shift_template t ON t.id = a.template_id LEFT JOIN attendance_record r ON r.assignment_id = a.id
                WHERE w.branch_id = ? AND w.status = 'PUBLISHED' AND a.employee_id = ? AND a.work_date = ? ORDER BY a.start_time""")
                .params(caller.branchId(), caller.employeeId(), today()).query(Own.class).list();
    }

    private LocalDateTime opensAt(Own shift, AttendanceRules rules) {
        return at(shift.start()).minusMinutes(rules.earlyMin());
    }

    /** Bỏ phần giây: 06:50:59 vẫn là 06:50. */
    private LocalDateTime now() {
        return LocalDateTime.ofInstant(clock.instant(), Shifts.ZONE).truncatedTo(ChronoUnit.MINUTES);
    }

    private LocalDate today() {
        return now().toLocalDate();
    }

    private LocalDateTime at(LocalTime time) {
        return today().atTime(time);
    }

    private static int minutes(LocalDateTime from, LocalDateTime to) {
        return (int) Duration.between(from, to).toMinutes();
    }
}
