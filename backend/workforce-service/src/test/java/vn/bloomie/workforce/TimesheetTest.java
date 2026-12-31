package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** W-73, M-12 · Bảng công tháng: gửi, xác nhận, chốt, mở lại (US-ATT-05, FR-ATT-12 → FR-ATT-15, BR-32, BR-44, SM-07). */
class TimesheetTest extends ApiTest {
    private static final LocalDate TENTH = LocalDate.of(2026, 12, 10);
    private static final String LAST_EVENING = "2026-12-31T23:20";

    private UUID week;
    private UUID vyTenth;

    /** Vy hai ngày: ngày 10/12 ca Sáng về sớm 2 giờ, ngày 11/12 đủ 8 giờ. Minh Anh một ngày, muộn 6 phút. */
    @BeforeEach
    void aMonthOfWork() {
        week = schedule(store1, LocalDate.of(2026, 12, 7), "PUBLISHED");
        vyTenth = shift(week, vy, TENTH, "06:45", "14:45");
        clocked(vy, store1, vyTenth, TENTH, "06:45", "12:45");
        clocked(vy, store1, shift(week, vy, TENTH.plusDays(1), "06:45", "14:45"), TENTH.plusDays(1), "06:45", "14:45");
        clocked(minh, store1, shift(week, minh, TENTH, "14:45", "22:45"), TENTH, "14:51", "22:45");
        at(LAST_EVENING);
    }

    // ───── Bảng công ─────

    @Test
    void theTableAddsUpEachPerson() {
        assertThat(row(vy)).containsEntry("workedMin", 840).containsEntry("workDays", 2).containsEntry("lateCount", 0)
                .containsEntry("lateMin", 0).containsEntry("earlyLeaveMin", 120).containsEntry("missing", 0).containsEntry("confirmation", "NOT_SENT");
        assertThat(row(minh)).containsEntry("workedMin", 474).containsEntry("lateCount", 1).containsEntry("lateMin", 6);
        assertThat(period()).containsEntry("status", "OPEN");
        assertThat(period(owner()).status()).as("Chủ chỉ xem").isEqualTo(200);
        assertThat(period(user(vy, "STAFF", store1)).status()).isEqualTo(403);
        assertThat(period(user(managerAt(store2, "Lê Minh"), "MANAGER", store2)).status()).isEqualTo(403);
    }

    @Test
    void theMonthIsVisibleBeforeItIsSent() {
        at("2026-12-15T12:00");
        var mine = mine(vy);
        assertThat(total(mine)).as("AC6").containsEntry("workDays", 2).containsEntry("workedMin", 840).containsEntry("lateMin", 0);
        assertThat(mine.list("days")).hasSize(2);
        assertThat(mine.list("periods")).singleElement().satisfies(p -> assertThat(p).containsEntry("confirmation", "NOT_SENT"));
        assertThat(get("/v1/me/timesheet?month=2026-13", user(vy, "STAFF", store1)).status()).isEqualTo(400);
    }

    @Test
    void hoursBelongToThePlaceTheyWereWorked() {
        worksAt(store2, vy, "FULL_TIME", true);
        var elsewhere = shift(schedule(store2, LocalDate.of(2026, 12, 14), "PUBLISHED"), vy, LocalDate.of(2026, 12, 14), "06:45", "10:45");
        clocked(vy, store2, elsewhere, LocalDate.of(2026, 12, 14), "06:45", "10:45");
        at(LAST_EVENING);
        assertThat(row(vy)).as("D-065").containsEntry("workedMin", 840);
        var both = get("/v1/me/timesheet?month=2026-12", token(vy, Map.of("STAFF", List.of(store1.toString(), store2.toString()))));
        assertThat(total(both)).containsEntry("workedMin", 1080);
        assertThat(both.list("periods")).extracting(p -> p.get("workedMin")).containsExactlyInAnyOrder(840, 240);
    }

    // ───── Gửi ─────

    @Test
    void sendingWaitsForTheEndOfTheMonth() {
        shift(schedule(store1, LocalDate.of(2026, 12, 28), "PUBLISHED"), vy, LocalDate.of(2026, 12, 31), "14:45", "22:45");
        for (var early : List.of("2026-12-22T10:00", "2026-12-30T23:00", "2026-12-31T22:44")) {
            at(early);
            assertThat(send(manager()).body()).containsEntry("code", "MONTH_NOT_OVER");
        }
    }

    @Test
    void sendingNeedsEveryPunchAndNoWaitingRequest() {
        var forgot = shift(week, vy, TENTH.plusDays(2), "06:45", "14:45");
        clocked(vy, store1, forgot, TENTH.plusDays(2), "06:45", null);
        at(LAST_EVENING);
        assertThat(row(vy)).containsEntry("missing", 1);
        assertThat(send(manager()).body()).containsEntry("code", "TIMESHEET_NOT_READY").containsEntry("missing", 1).containsEntry("pending", 0);
        var id = ask(forgot, "14:45");
        assertThat(send(manager()).body()).containsEntry("pending", 1);
        approve(id);
        assertThat(send(manager()).status()).isEqualTo(204);
        assertThat(row(vy)).containsEntry("confirmation", "WAITING");
        assertThat(sent("TimesheetSent")).singleElement().asString().contains(vy.userId().toString(), minh.userId().toString(), "2026-12");
        assertThat(send(manager()).status()).as("bấm lại không gửi thêm lần nữa").isEqualTo(204);
        assertThat(sent("TimesheetSent")).hasSize(1);
    }

    @Test
    void aShiftNobodyClockedDoesNotBlock() {
        shift(week, minh, TENTH.plusDays(1), "06:45", "14:45");
        assertThat(row(minh)).containsEntry("absent", 1).containsEntry("missing", 0);
        assertThat(send(manager()).status()).isEqualTo(204);
    }

    @Test
    void onlyTheManagerSendsAndCloses() {
        var id = periodId();
        for (var step : List.of("send", "close")) {
            for (var token : List.of(owner(), user(vy, "STAFF", store1), user(managerAt(store2, "Lê Minh"), "MANAGER", store2))) {
                assertThat(post("/v1/timesheet-periods/" + id + "/" + step, token, Map.of()).status()).isEqualTo(403);
            }
        }
    }

    // ───── Xác nhận ─────

    @Test
    void confirmingNeedsTheHoursOnScreenToBeCurrent() {
        assertThat(confirm(vy, 840).body()).containsEntry("code", "TIMESHEET_NOT_SENT");
        send(manager());
        assertThat(confirm(vy, 960).body()).containsEntry("code", "HOURS_CHANGED").containsEntry("workedMin", 840);
        assertThat(confirm(vy, 840).status()).isEqualTo(204);
        assertThat(row(vy)).containsEntry("confirmation", "CONFIRMED");
        assertThat(row(minh)).containsEntry("confirmation", "WAITING");
    }

    @Test
    void aFoundMistakeIsFixedThenConfirmed() {
        send(manager());
        var id = ask(vyTenth, "14:45");
        assertThat(confirm(vy, 840).body()).as("còn yêu cầu chờ").containsEntry("code", "REQUEST_PENDING");
        approve(id);
        assertThat(total(mine(vy))).as("AC5: thêm đúng 2 giờ").containsEntry("workedMin", 960);
        assertThat(row(vy)).containsEntry("confirmation", "WAITING");
        assertThat(confirm(vy, 840).status()).isEqualTo(409);
        assertThat(confirm(vy, 960).status()).isEqualTo(204);
    }

    @Test
    void changedHoursMustBeConfirmedAgain() {
        send(manager());
        confirm(vy, 840);
        var rejected = ask(vyTenth, "14:45");
        post("/v1/attendance-adjustments/" + rejected + "/decision", manager(), Map.of("decision", "REJECT", "note", "Sai"));
        assertThat(row(vy)).as("từ chối thì công không đổi").containsEntry("confirmation", "CONFIRMED");
        approve(ask(vyTenth, "14:45"));
        assertThat(row(vy)).containsEntry("confirmation", "WAITING");
    }

    @Test
    void approvedOvertimeAlsoNeedsConfirmingAgain() {
        clocked(minh, store1, shift(week, minh, TENTH.plusDays(1), "06:45", "14:45"), TENTH.plusDays(1), "06:45", "15:45");
        at(LAST_EVENING);
        send(manager());
        assertThat(confirm(minh, 954).status()).isEqualTo(204);
        var record = db.sql("SELECT r.id FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id WHERE a.employee_id = ? AND a.work_date = ?")
                .params(minh.employeeId(), TENTH.plusDays(1)).query(UUID.class).single();
        post("/v1/overtime/" + record + "/decision", manager(), Map.of("decision", "APPROVE"));
        assertThat(row(minh)).containsEntry("overtimeMin", 60).containsEntry("confirmation", "WAITING");
        assertThat(confirm(minh, 954).body()).as("màn cũ chưa thấy giờ làm thêm").containsEntry("code", "HOURS_CHANGED");
    }

    @Test
    void theManagerConfirmsForSomeoneOnlyWithAReasonAndAfterTwoDays() {
        send(manager());
        assertThat(confirmFor(vy, "Vy nghỉ ốm").body()).containsEntry("code", "TOO_SOON");
        at("2027-01-02T23:20");
        assertThat(confirmFor(vy, " ").body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(confirmFor(vy, "Vy nghỉ ốm").status()).isEqualTo(204);
        assertThat(row(vy)).containsEntry("confirmation", "CONFIRMED").containsEntry("substituteReason", "Vy nghỉ ốm");
        assertThat(post(path("confirmations"), user(minh, "STAFF", store1), Map.of("workedMin", 840, "overtimeMin", 0,
                "employeeId", vy.employeeId(), "substituteReason", "Hộ")).status()).as("đồng nghiệp không xác nhận hộ").isEqualTo(403);
    }

    @Test
    void someoneWhoLeftIsConfirmedRightAway() {
        var left = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Bùi Khánh Linh"), "FULL_TIME", false);
        clocked(left, store1, shift(week, left, TENTH, "06:45", "14:45"), TENTH, "06:45", "14:45");
        at(LAST_EVENING);
        send(manager());
        assertThat(row(left)).containsEntry("canSubstitute", true);
        assertThat(post(path("confirmations"), manager(), Map.of("workedMin", 480, "overtimeMin", 0, "employeeId", left.employeeId(),
                "substituteReason", "Đã nghỉ việc")).status()).isEqualTo(204);
    }

    // ───── Chốt và mở lại ─────

    @Test
    void closingListsWhatIsLeft() {
        send(manager());
        confirm(minh, 474);
        assertThat(close().body()).as("AC4").containsEntry("code", "TIMESHEET_NOT_READY").containsEntry("unconfirmed", List.of("Phạm Thảo Vy"));
        ask(vyTenth, "14:45");
        assertThat(close().body()).as("AC1, T08-1").containsEntry("pending", 1);
        assertThat(period()).containsEntry("status", "OPEN");
    }

    @Test
    void aClosedMonthIsLockedAndTellsPayroll() {
        closeAll();
        assertThat(period()).containsEntry("status", "CLOSED").containsEntry("closedBy", "Ngô Thanh Tùng").containsEntry("closedAt", "2026-12-31T16:20:00Z");
        assertThat(post("/v1/attendance-adjustments", user(vy, "STAFF", store1),
                Map.of("shiftId", vyTenth, "field", "CHECK_OUT", "time", "14:45", "reason", "Quên")).body()).as("AC2").containsEntry("code", "TIMESHEET_CLOSED");
        assertThat(sent("TimesheetPeriodClosed")).singleElement().asString().contains("2026-12");
        assertThat(close().body()).containsEntry("code", "TIMESHEET_CLOSED");
        assertThat(confirm(vy, 840).body()).containsEntry("code", "TIMESHEET_CLOSED");
    }

    @Test
    void reopeningIsLoggedAndOnlyChangedPeopleConfirmAgain() {
        closeAll();
        assertThat(reopen(" ").body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(post(path("reopen"), user(vy, "STAFF", store1), Map.of("reason", "Sót giờ")).status()).isEqualTo(403);
        assertThat(reopen("Sót 2 giờ của Vy").status()).as("AC3").isEqualTo(204);
        assertThat(period()).containsEntry("status", "OPEN");
        assertThat(sent("AuditRecorded")).anySatisfy(a -> assertThat(a).contains("TIMESHEET_REOPENED", "Sót 2 giờ của Vy", tung.userId().toString()));
        approve(ask(vyTenth, "14:45"));
        assertThat(row(vy)).containsEntry("confirmation", "WAITING");
        assertThat(row(minh)).containsEntry("confirmation", "CONFIRMED");
        assertThat(close().status()).isEqualTo(409);
        confirm(vy, 960);
        assertThat(close().status()).isEqualTo(204);
        assertThat(reopen("Nhầm").status()).isEqualTo(204);
        assertThat(reopen("Nhầm").body()).containsEntry("code", "TIMESHEET_OPEN");
    }

    /** D-095: Quản lý vắng thì Chủ mở lại được; gửi và chốt vẫn là việc của Quản lý. */
    @Test
    void ownerMayReopenButNotSendOrClose() {
        assertThat(post(path("send"), owner(), Map.of()).status()).isEqualTo(403);
        closeAll();
        assertThat(post(path("reopen"), owner(), Map.of("reason", " ")).body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(post(path("reopen"), owner(), Map.of("reason", "Tùng nghỉ phép")).status()).isEqualTo(204);
        assertThat(period()).containsEntry("status", "OPEN");
        assertThat(sent("AuditRecorded")).anySatisfy(a -> assertThat(a).contains("TIMESHEET_REOPENED", "Tùng nghỉ phép"));
        assertThat(post(path("close"), owner(), Map.of()).status()).isEqualTo(403);
        assertThat(close().status()).isEqualTo(204);
    }

    // ───── Giúp viết ngắn ─────

    private void closeAll() {
        send(manager());
        confirm(vy, 840);
        confirm(minh, 474);
        assertThat(close().status()).isEqualTo(204);
    }

    private Reply period(String token) {
        return get("/v1/timesheet-periods?month=2026-12&branchId=" + store1, token);
    }

    private Map<String, Object> period() {
        return period(manager()).body();
    }

    private String periodId() {
        return (String) period().get("id");
    }

    private String path(String step) {
        return "/v1/timesheet-periods/" + periodId() + "/" + step;
    }

    private Map<String, Object> row(Person person) {
        return period(manager()).list("people").stream().filter(p -> p.get("employeeId").equals(person.employeeId().toString())).findFirst().orElseThrow();
    }

    private Reply send(String token) {
        return post(path("send"), token, Map.of());
    }

    private Reply close() {
        return post(path("close"), manager(), Map.of());
    }

    private Reply reopen(String reason) {
        return post(path("reopen"), manager(), Map.of("reason", reason));
    }

    private Reply confirm(Person person, int workedMin) {
        return post(path("confirmations"), user(person, "STAFF", store1), Map.of("workedMin", workedMin, "overtimeMin", 0));
    }

    private Reply confirmFor(Person person, String reason) {
        return post(path("confirmations"), manager(),
                Map.of("workedMin", 840, "overtimeMin", 0, "employeeId", person.employeeId(), "substituteReason", reason));
    }

    private String ask(UUID shift, String out) {
        var reply = post("/v1/attendance-adjustments", user(vy, "STAFF", store1), Map.of("shiftId", shift, "field", "CHECK_OUT", "time", out, "reason", "Quên"));
        assertThat(reply.status()).as("%s", reply.body()).isEqualTo(201);
        return reply.text("id");
    }

    private void approve(String id) {
        assertThat(post("/v1/attendance-adjustments/" + id + "/decision", manager(), Map.of("decision", "APPROVE")).status()).isEqualTo(204);
    }

    private Reply mine(Person person) {
        return get("/v1/me/timesheet?month=2026-12", user(person, "STAFF", store1));
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> total(Reply mine) {
        return (Map<String, Object>) mine.body().get("total");
    }

    private List<String> sent(String type) {
        return db.sql("SELECT payload::text FROM outbox WHERE type = ? AND branch_id = ?").params(type, store1).query(String.class).list();
    }
}
