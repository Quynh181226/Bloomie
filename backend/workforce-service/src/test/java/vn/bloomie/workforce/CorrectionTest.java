package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** M-12, W-74, M-40 · Chỉnh công (US-ATT-03, FR-ATT-09 → FR-ATT-11, UC-20, UC-21, SM-05, D-070). */
class CorrectionTest extends ApiTest {
    private static final LocalDate TENTH = LocalDate.of(2026, 12, 10);

    private UUID week;
    private UUID shift;

    @BeforeEach
    void vyForgotToClockOutOnTheTenth() {
        week = schedule(store1, LocalDate.of(2026, 12, 7), "PUBLISHED");
        shift = shift(week, vy, TENTH, "06:45", "14:45");
        clocked(vy, store1, shift, TENTH, "06:45", null);
        at("2026-12-22T10:00");
    }

    // ───── Duyệt và từ chối ─────

    @Test
    void approvingFillsTheMissingTimeAndCountsAgain() {
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        assertThat(day(vy, shift)).as("chờ duyệt thì công chưa đổi").containsEntry("state", "MISSING_OUT").containsEntry("workedMin", 0);
        at("2026-12-22T10:30");
        assertThat(decide(manager(), id, "APPROVE", null).status()).isEqualTo(204);

        assertThat(day(vy, shift)).as("T05-11").containsEntry("state", "DONE").containsEntry("checkOutAt", "2026-12-10T07:45:00Z")
                .containsEntry("workedMin", 480).containsEntry("lateMin", 0).containsEntry("earlyLeaveMin", 0);
        assertThat(only()).containsEntry("status", "APPROVED").containsEntry("oldValue", null).containsEntry("newValue", "2026-12-10T07:45:00Z")
                .containsEntry("reviewedBy", "Ngô Thanh Tùng").containsEntry("reviewedAt", "2026-12-22T03:30:00Z");
    }

    @Test
    void rejectingNeedsAReasonAndChangesNothing() {
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        assertThat(decide(manager(), id, "REJECT", "  ").body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(only()).containsEntry("status", "PENDING");
        assertThat(decide(manager(), id, "REJECT", "Camera thấy bạn về lúc 13:00").status()).isEqualTo(204);

        assertThat(day(vy, shift)).as("T05-12").containsEntry("state", "MISSING_OUT").containsEntry("checkOutAt", null);
        assertThat(request(day(vy, shift))).containsEntry("status", "REJECTED").containsEntry("reviewNote", "Camera thấy bạn về lúc 13:00");
    }

    @Test
    void aCorrectedArrivalIsStillLateOrNot() {
        var late = shift(week, vy, TENTH.plusDays(1), "06:45", "14:45");
        clocked(vy, store1, late, TENTH.plusDays(1), "07:15", "14:45");
        at("2026-12-22T10:00");
        assertThat(day(vy, late)).containsEntry("lateMin", 30).containsEntry("workedMin", 450);
        // BR-10: 06:50 còn trong 5 phút ân hạn, 06:51 là muộn 6 phút.
        decide(manager(), ask(vy, late, "CHECK_IN", "06:51"), "APPROVE", null);
        assertThat(day(vy, late)).containsEntry("lateMin", 6).containsEntry("workedMin", 474);
        decide(manager(), ask(vy, late, "CHECK_IN", "06:50"), "APPROVE", null);
        assertThat(day(vy, late)).containsEntry("lateMin", 0).containsEntry("workedMin", 480);
    }

    @Test
    void timeOutsideTheShiftIsNotCounted() {
        decide(manager(), ask(vy, shift, "CHECK_OUT", "15:30"), "APPROVE", null);
        assertThat(day(vy, shift)).as("UC-20 E2").containsEntry("workedMin", 480).containsEntry("checkOutAt", "2026-12-10T08:30:00Z");
    }

    @Test
    void aShiftNobodyClockedNeedsBothTimes() {
        var forgot = shift(week, vy, TENTH.plusDays(1), "06:45", "14:45");
        assertThat(day(vy, forgot)).containsEntry("state", "ABSENT").containsEntry("workedMin", 0);
        var in = ask(vy, forgot, "CHECK_IN", "06:45");
        var out = ask(vy, forgot, "CHECK_OUT", "14:45");
        assertThat(day(vy, forgot)).containsEntry("state", "ABSENT");
        decide(manager(), out, "APPROVE", null);
        assertThat(day(vy, forgot)).containsEntry("state", "MISSING_IN").containsEntry("workedMin", 0);
        decide(manager(), in, "APPROVE", null);
        assertThat(day(vy, forgot)).containsEntry("state", "DONE").containsEntry("workedMin", 480);
    }

    // ───── Điều kiện gửi ─────

    @Test
    void onlyTheirOwnFinishedShift() {
        assertThat(send(minh, shift, "CHECK_OUT", "14:45", "Quên").status()).as("ca của người khác").isEqualTo(404);
        var today = shift(thisWeek, vy, TODAY, "06:45", "14:45");
        assertThat(send(vy, today, "CHECK_IN", "06:45", "Quên").body()).containsEntry("code", "SHIFT_NOT_OVER");
        at("2026-12-22T14:45");
        assertThat(send(vy, today, "CHECK_OUT", "15:00", "Quên").body()).as("giờ chưa tới").containsEntry("code", "TIME_IN_FUTURE");
        assertThat(send(vy, today, "CHECK_IN", "06:45", "Quên").status()).isEqualTo(201);
        var draft = shift(schedule(store1, LocalDate.of(2026, 11, 30), "DRAFT"), vy, LocalDate.of(2026, 12, 1), "06:45", "14:45");
        assertThat(send(vy, draft, "CHECK_IN", "06:45", "Quên").status()).isEqualTo(404);
        assertThat(post("/v1/attendance-adjustments", pin(vy, store1, "ATTENDANCE"), body(shift, "CHECK_OUT", "14:45", "Quên")).status())
                .as("máy quầy không gửi được").isEqualTo(403);
    }

    @Test
    void aReasonAndAnOrderlyTimeAreRequired() {
        assertThat(send(vy, shift, "CHECK_OUT", "14:45", " ").body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(send(vy, shift, "CHECK_OUT", "06:45", "Quên").body()).containsEntry("code", "TIME_ORDER");
        assertThat(waiting(manager())).isEmpty();
    }

    @Test
    void askingAgainReplacesTheWaitingRequest() {
        var first = ask(vy, shift, "CHECK_OUT", "14:00");
        var second = ask(vy, shift, "CHECK_OUT", "14:45");
        assertThat(waiting(manager())).as("UC-20 E3").extracting(r -> r.get("id")).containsExactly(second);
        assertThat(decide(manager(), first, "APPROVE", null).body()).containsEntry("code", "ALREADY_DECIDED").containsEntry("status", "REPLACED");
        assertThat(list()).extracting(r -> r.get("status")).containsExactlyInAnyOrder("REPLACED", "PENDING");
    }

    @Test
    void aClosedMonthTakesNoRequests() {
        db.sql("INSERT INTO timesheet_period (id, branch_id, month, status) VALUES (?, ?, '2026-12-01', 'CLOSED')").params(UUID.randomUUID(), store1).update();
        assertThat(send(vy, shift, "CHECK_OUT", "14:45", "Quên").body()).as("T05-13").containsEntry("code", "TIMESHEET_CLOSED");
    }

    // ───── Ai được duyệt ─────

    @Test
    void aManagersOwnRequestGoesToTheOwner() {
        var own = shift(week, tung, TENTH, "14:45", "22:45");
        clocked(tung, store1, own, TENTH, "14:45", null);
        var second = managerAt(store1, "Đặng Thu Hương");
        at("2026-12-22T10:00");
        var id = ask(tung, "MANAGER", own, "CHECK_OUT", "22:45");
        assertThat(waiting(manager())).as("D-070").isEmpty();
        assertThat(list()).singleElement().satisfies(r -> assertThat(r).containsEntry("mine", true).containsEntry("canDecide", false));
        assertThat(decide(manager(), id, "APPROVE", null).status()).as("không tự duyệt").isEqualTo(403);
        assertThat(decide(user(second, "MANAGER", store1), id, "APPROVE", null).status()).as("Quản lý khác cũng không").isEqualTo(403);
        assertThat(waiting(owner())).extracting(r -> r.get("id")).contains(id);
        assertThat(decide(owner(), id, "APPROVE", null).status()).isEqualTo(204);
        assertThat(only()).containsEntry("reviewedBy", "Chủ").containsEntry("status", "APPROVED");
    }

    @Test
    void staffRequestsAreDecidedByTheirManager() {
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        assertThat(decide(user(vy, "STAFF", store1), id, "APPROVE", null).status()).isEqualTo(403);
        assertThat(decide(user(minh, "STAFF", store1), id, "APPROVE", null).status()).isEqualTo(403);
        assertThat(decide(user(managerAt(store2, "Lê Minh"), "MANAGER", store2), id, "APPROVE", null).status()).as("Quản lý nơi khác").isEqualTo(403);
        assertThat(waiting(owner())).extracting(r -> r.get("id")).as("FR-ATT-10").doesNotContain(id);
        assertThat(decide(owner(), id, "APPROVE", null).status()).isEqualTo(403);
        assertThat(waiting(user(minh, "STAFF", store1))).isEmpty();
        assertThat(get("/v1/attendance-adjustments?month=2026-12&branchId=" + store1, user(vy, "STAFF", store1)).status()).isEqualTo(403);
    }

    @Test
    void theSecondDeciderSeesWhoWasFirst() {
        var huong = user(managerAt(store1, "Đặng Thu Hương"), "MANAGER", store1);
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        at("2026-12-22T09:12");
        decide(manager(), id, "APPROVE", null);
        assertThat(decide(huong, id, "REJECT", "Không đúng").body()).containsEntry("code", "ALREADY_DECIDED")
                .containsEntry("status", "APPROVED").containsEntry("decidedBy", "Ngô Thanh Tùng").containsEntry("decidedAt", "2026-12-22T02:12:00Z");
        assertThat(day(vy, shift)).containsEntry("state", "DONE");
    }

    @Test
    void onlyOneOfTwoSimultaneousDecisionsCounts() {
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        var token = manager();
        var replies = Stream.of("APPROVE", "REJECT")
                .map(d -> CompletableFuture.supplyAsync(() -> decide(token, id, d, "Lý do").status())).toList().stream()
                .map(CompletableFuture::join).toList();
        assertThat(replies).containsExactlyInAnyOrder(204, 409);
    }

    // ───── Báo và nhật ký ─────

    @Test
    void theManagerAndThenTheRequesterAreTold() {
        var id = ask(vy, shift, "CHECK_OUT", "14:45");
        assertThat(sent("RequestSubmitted")).singleElement().asString().contains(tung.userId().toString(), "Phạm Thảo Vy", "2026-12-10");
        decide(manager(), id, "REJECT", "Sai giờ");
        assertThat(sent("RequestDecided")).singleElement().asString().contains(vy.userId().toString(), "\"approved\": false", "Sai giờ", "2026-12-10");
        assertThat(sent("AuditRecorded")).singleElement().asString().contains(tung.userId().toString(), "CORRECTION_REJECTED");
    }

    // ───── Ảnh ─────

    @Test
    void thePhotoIsForTheDeciderAndThePersonInIt() {
        var path = "/v1/attendance/" + day(vy, shift).get("attendanceId") + "/photos/IN";
        assertThat(get(path, manager()).body()).containsEntry("data", "data:image/jpeg;base64,AAAA");
        assertThat(get(path, user(vy, "STAFF", store1)).status()).isEqualTo(200);
        assertThat(get(path, user(minh, "STAFF", store1)).status()).isEqualTo(403);
        assertThat(get(path.replace("/IN", "/OUT"), manager()).status()).as("chưa ra ca nên chưa có").isEqualTo(404);
        assertThat(only(ask(vy, shift, "CHECK_OUT", "14:45"))).containsEntry("photos", List.of("IN"));
    }

    // ───── Giúp viết ngắn ─────

    private static Map<String, Object> body(UUID shift, String field, String time, String reason) {
        return Map.of("shiftId", shift, "field", field, "time", time, "reason", reason);
    }

    private Reply send(Person person, UUID shift, String field, String time, String reason) {
        return post("/v1/attendance-adjustments", user(person, "STAFF", store1), body(shift, field, time, reason));
    }

    private String ask(Person person, UUID shift, String field, String time) {
        return ask(person, "STAFF", shift, field, time);
    }

    private String ask(Person person, String role, UUID shift, String field, String time) {
        var reply = post("/v1/attendance-adjustments", user(person, role, store1), body(shift, field, time, "Quên bấm"));
        assertThat(reply.status()).as("%s", reply.body()).isEqualTo(201);
        return reply.text("id");
    }

    private Reply decide(String token, String id, String decision, String note) {
        return post("/v1/attendance-adjustments/" + id + "/decision", token,
                note == null ? Map.of("decision", decision) : Map.of("decision", decision, "note", note));
    }

    private List<Map<String, Object>> list() {
        return get("/v1/attendance-adjustments?month=2026-12&branchId=" + store1, manager()).list("adjustments");
    }

    private Map<String, Object> only() {
        assertThat(list()).hasSize(1);
        return list().getFirst();
    }

    private Map<String, Object> only(String id) {
        return list().stream().filter(r -> r.get("id").equals(id)).findFirst().orElseThrow();
    }

    private List<Map<String, Object>> waiting(String token) {
        return get("/v1/attendance-adjustments/waiting", token).list("adjustments");
    }

    private Map<String, Object> day(Person person, UUID shift) {
        return get("/v1/me/timesheet?month=2026-12", user(person, "STAFF", store1)).list("days").stream()
                .filter(d -> d.get("shiftId").equals(shift.toString())).findFirst().orElseThrow();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> request(Map<String, Object> day) {
        return ((List<Map<String, Object>>) day.get("requests")).getFirst();
    }

    private List<String> sent(String type) {
        return db.sql("SELECT payload::text FROM outbox WHERE type = ? AND branch_id = ?").params(type, store1).query(String.class).list();
    }
}
