package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** W-74, tab Làm thêm: giờ ở lại sau ca chỉ tính khi được duyệt (BR-17, FR-ATT-06, D-094). */
class OvertimeTest extends ApiTest {
    private static final LocalDate TENTH = LocalDate.of(2026, 12, 10);

    @Test
    void fifteenMinutesOrMoreWaitForApproval() {
        var week = schedule(store1, LocalDate.of(2026, 12, 7), "PUBLISHED");
        worked(week, vy, TENTH, "14:59");
        worked(week, minh, TENTH, "15:00");
        worked(week, minh, TENTH.plusDays(1), "15:45");
        assertThat(list(manager())).as("D-094: 14 phút thì bỏ qua").extracting(o -> o.get("name"), o -> o.get("extraMin"), o -> o.get("status"))
                .containsExactlyInAnyOrder(org.assertj.core.groups.Tuple.tuple("Trần Minh Anh", 15, "PENDING"),
                        org.assertj.core.groups.Tuple.tuple("Trần Minh Anh", 60, "PENDING"));
        assertThat(mine(minh)).containsEntry("overtimeMin", 0).containsEntry("workedMin", 960);
    }

    @Test
    void approvedTimeIsCountedApartFromShiftHours() {
        var id = vyStayedAnHour();
        assertThat(decide(manager(), id, "APPROVE", null).status()).isEqualTo(204);
        assertThat(mine(vy)).containsEntry("workedMin", 480).containsEntry("overtimeMin", 60);
        assertThat(list(manager()).getFirst()).containsEntry("status", "APPROVED").containsEntry("decidedBy", "Ngô Thanh Tùng");
        assertThat(decide(manager(), id, "REJECT", "Nhầm").body()).containsEntry("code", "ALREADY_DECIDED");
    }

    @Test
    void rejectingNeedsAReasonAndCountsNothing() {
        var id = vyStayedAnHour();
        assertThat(decide(manager(), id, "REJECT", "").body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(decide(manager(), id, "REJECT", "Không có việc cần ở lại").status()).isEqualTo(204);
        assertThat(mine(vy)).containsEntry("overtimeMin", 0);
        assertThat(list(manager()).getFirst()).containsEntry("status", "REJECTED").containsEntry("note", "Không có việc cần ở lại");
    }

    @Test
    void nobodyApprovesTheirOwn() {
        var id = worked(schedule(store1, LocalDate.of(2026, 12, 7), "PUBLISHED"), tung, TENTH, "15:45");
        assertThat(decide(manager(), id, "APPROVE", null).status()).isEqualTo(403);
        assertThat(decide(user(vy, "STAFF", store1), id, "APPROVE", null).status()).isEqualTo(403);
        assertThat(decide(owner(), id, "APPROVE", null).status()).isEqualTo(204);
    }

    @Test
    void aCorrectedClockOutNeedsApprovalAgain() {
        var id = vyStayedAnHour();
        decide(manager(), id, "APPROVE", null);
        var shift = db.sql("SELECT assignment_id FROM attendance_record WHERE id = ?").param(UUID.fromString(id)).query(UUID.class).single();
        var asked = post("/v1/attendance-adjustments", user(vy, "STAFF", store1),
                Map.of("shiftId", shift, "field", "CHECK_OUT", "time", "15:15", "reason", "Bấm muộn")).text("id");
        post("/v1/attendance-adjustments/" + asked + "/decision", manager(), Map.of("decision", "APPROVE"));
        assertThat(mine(vy)).containsEntry("overtimeMin", 0);
        assertThat(list(manager()).getFirst()).containsEntry("status", "PENDING").containsEntry("extraMin", 30);
    }

    @Test
    void aClosedMonthIsNotTouched() {
        var id = vyStayedAnHour();
        db.sql("INSERT INTO timesheet_period (id, branch_id, month, status) VALUES (?, ?, '2026-12-01', 'CLOSED')").params(UUID.randomUUID(), store1).update();
        assertThat(decide(manager(), id, "APPROVE", null).body()).containsEntry("code", "TIMESHEET_CLOSED");
    }

    private String vyStayedAnHour() {
        return worked(schedule(store1, LocalDate.of(2026, 12, 7), "PUBLISHED"), vy, TENTH, "15:45");
    }

    /** Ca Sáng 06:45 – 14:45, vào đúng giờ. */
    private String worked(UUID week, Person person, LocalDate day, String out) {
        var shift = shift(week, person, day, "06:45", "14:45");
        clocked(person, store1, shift, day, "06:45", out);
        at("2026-12-22T10:00");
        return db.sql("SELECT id FROM attendance_record WHERE assignment_id = ?").param(shift).query(UUID.class).single().toString();
    }

    private List<Map<String, Object>> list(String token) {
        return get("/v1/overtime?month=2026-12&branchId=" + store1, token).list("overtime");
    }

    private Reply decide(String token, String id, String decision, String note) {
        return post("/v1/overtime/" + id + "/decision", token,
                note == null ? Map.of("decision", decision) : Map.of("decision", decision, "note", note));
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> mine(Person person) {
        return (Map<String, Object>) get("/v1/me/timesheet?month=2026-12", user(person, "STAFF", store1)).body().get("total");
    }
}
