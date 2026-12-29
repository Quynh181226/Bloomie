package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** W-03 · Chấm công ở máy quầy (US-ATT-01, US-ATT-02, FR-ATT-01 đến FR-ATT-08). */
class AttendanceTest extends ApiTest {
    private static final String PHOTO = "data:image/jpeg;base64,AAAA";

    @Autowired ObjectMapper json;
    @Autowired AttendancePhotos photos;

    private UUID morning;

    @BeforeEach
    void vyWorksThisMorning() {
        morning = shift(thisWeek, vy, TODAY, "06:45", "14:45");
    }

    // ───── Thẻ của mình ─────

    @Test
    void theCardShowsTodaysShiftAndWhatToDoNext() {
        at("2026-12-22T06:42");
        assertThat(card(vy)).containsEntry("state", "NOT_IN").containsEntry("shiftId", morning.toString())
                .containsEntry("date", "2026-12-22").containsEntry("start", "06:45").containsEntry("end", "14:45")
                .containsEntry("opensAt", "06:15").containsEntry("checkInAt", null).containsEntry("takePhoto", true);
        in(vy, morning);
        assertThat(card(vy)).containsEntry("state", "WORKING").containsEntry("checkInAt", "2026-12-21T23:42:00Z");
        at("2026-12-22T14:47");
        out(vy, morning);
        assertThat(card(vy)).containsEntry("state", "DONE").containsEntry("checkOutAt", "2026-12-22T07:47:00Z")
                .containsEntry("workedMin", 480);
    }

    @Test
    void theShiftNameComesFromItsTemplate() {
        var template = UUID.randomUUID();
        db.sql("INSERT INTO shift_template (id, branch_id, name, start_time, end_time, kind) VALUES (?, ?, 'Sáng', '06:45', '14:45', 'MAIN')")
                .params(template, store1).update();
        db.sql("UPDATE shift_assignment SET template_id = ? WHERE id = ?").params(template, morning).update();
        assertThat(card(vy)).containsEntry("shiftName", "Sáng");
    }

    @Test
    void withoutAPublishedShiftHereTodayThereIsNothingToPress() {
        assertThat(card(minh)).containsEntry("state", "NO_SHIFT").containsEntry("shiftId", null);
        shift(thisWeek, minh, TODAY.plusDays(1), "06:45", "14:45");
        var elsewhere = shift(schedule(store2, MONDAY, "PUBLISHED"), minh, TODAY, "14:45", "22:45");
        var draft = shift(schedule(store1, MONDAY.minusWeeks(4), "DRAFT"), minh, TODAY, "06:45", "14:45");
        assertThat(card(minh)).containsEntry("state", "NO_SHIFT");
        assertThat(press(minh, elsewhere, "IN", PHOTO).body()).containsEntry("code", "NO_SHIFT");
        assertThat(press(minh, draft, "IN", PHOTO).body()).containsEntry("code", "NO_SHIFT");
        assertThat(records()).isZero();
    }

    @Test
    void earlierThanThirtyMinutesIsTooEarly() {
        at("2026-12-22T06:14:59");
        assertThat(card(vy)).containsEntry("state", "TOO_EARLY").containsEntry("opensAt", "06:15");
        assertThat(press(vy, morning, "IN", PHOTO).body()).containsEntry("code", "TOO_EARLY")
                .containsEntry("detail", "Bạn chấm vào được từ 06:15.");
        at("2026-12-22T06:15");
        assertThat(press(vy, morning, "IN", PHOTO).status()).isEqualTo(201);
    }

    @Test
    void aShiftThatEndedWithoutAClockInIsMissed() {
        at("2026-12-22T14:45");
        assertThat(card(vy)).containsEntry("state", "MISSED");
        assertThat(press(vy, morning, "IN", PHOTO).body()).containsEntry("code", "SHIFT_OVER");
    }

    @Test
    void twoShiftsInADayAreClockedOneAfterTheOther() {
        var second = shift(thisWeek, vy, TODAY, "14:45", "18:45");
        at("2026-12-22T06:45");
        in(vy, morning);
        at("2026-12-22T14:46");
        assertThat(card(vy)).containsEntry("shiftId", morning.toString()).containsEntry("state", "WORKING");
        out(vy, morning);
        assertThat(card(vy)).containsEntry("shiftId", second.toString()).containsEntry("state", "NOT_IN");
        // Mạng rớt nên máy gửi lại lần Ra ca trước: không được thành vào hay ra của ca sau.
        at("2026-12-22T14:47");
        assertThat(out(vy, morning)).containsEntry("shiftId", morning.toString()).containsEntry("checkOutAt", "2026-12-22T07:46:00Z");
    }

    // ───── Tính giờ (BR-10) ─────

    @Test
    void workedTimeStaysInsideTheShift() {
        assertThat(day("06:15", "14:45")).isEqualTo(List.of(0, 0, 480));
        assertThat(day("06:50:59", "14:45")).as("trong 5 phút ân hạn").isEqualTo(List.of(0, 0, 480));
        assertThat(day("06:51", "14:45")).isEqualTo(List.of(6, 0, 474));
        assertThat(day("06:45", "14:35")).isEqualTo(List.of(0, 10, 470));
        assertThat(day("06:45", "14:40")).as("ra sớm trong ân hạn").isEqualTo(List.of(0, 0, 480));
        assertThat(day("06:45", "14:39:30")).as("tính theo phút hiện trên màn").isEqualTo(List.of(0, 6, 474));
        assertThat(day("06:45", "15:05")).as("chưa duyệt làm thêm").isEqualTo(List.of(0, 0, 480));
        assertThat(day("06:20", "06:30")).as("ra trước cả giờ vào ca").isEqualTo(List.of(0, 495, 0));
    }

    @Test
    void thresholdsComeFromSettings() {
        RULES.putAll(Map.of("lateGraceMin", 10, "earlyMin", 60));
        at("2026-12-22T05:45");
        assertThat(card(vy)).containsEntry("state", "NOT_IN").containsEntry("opensAt", "05:45");
        assertThat(day("06:55", "14:45")).isEqualTo(List.of(0, 0, 480));
        assertThat(day("06:56", "14:45")).isEqualTo(List.of(11, 0, 469));
    }

    // ───── Bấm lại, bấm sai ─────

    @Test
    void aSecondPressKeepsTheFirstTime() {
        at("2026-12-22T06:42");
        in(vy, morning);
        at("2026-12-22T07:30");
        assertThat(in(vy, morning)).containsEntry("checkInAt", "2026-12-21T23:42:00Z").containsEntry("lateMin", 0);
        assertThat(records()).isEqualTo(1);
    }

    @Test
    void clockingOutNeedsAClockIn() {
        assertThat(press(vy, morning, "OUT", PHOTO).body()).containsEntry("code", "NOT_CLOCKED_IN");
    }

    @Test
    void onlyTheirOwnShiftWithThePinForClockingIn() {
        assertThat(press(minh, morning, "IN", PHOTO).body()).containsEntry("code", "NO_SHIFT");
        var body = body(morning, "IN", PHOTO);
        assertThat(post("/v1/kiosk/attendance", pin(vy, store1, "TASKS"), body).status()).isEqualTo(403);
        assertThat(post("/v1/kiosk/attendance", user(vy, "STAFF", store1), body).status()).as("app không chấm công được").isEqualTo(403);
        assertThat(post("/v1/kiosk/attendance", device(store1), body).status()).isEqualTo(403);
        assertThat(get("/v1/kiosk/attendance", user(vy, "STAFF", store1)).status()).isEqualTo(403);
        assertThat(records()).isZero();
    }

    @Test
    void aClockedShiftCanNoLongerBeEdited() {
        in(vy, morning);
        assertThat(put("/v1/shifts/" + morning, manager(), Map.of("start", "07:00", "end", "15:00")).body()).containsEntry("code", "SHIFT_CLOCKED");
    }

    // ───── Ảnh ─────

    @Test
    void eachPressKeepsItsPhoto() {
        in(vy, morning);
        out(vy, morning);
        assertThat(db.sql("SELECT kind FROM attendance_photo WHERE attendance_id = ? ORDER BY kind").param(record()).query(String.class).list())
                .containsExactly("IN", "OUT");
        assertThat(sent("AttendancePhotoMissing")).isEmpty();
    }

    @Test
    void aBrokenWebcamStillRecordsAndTellsTheManager() {
        for (var broken : new String[] {null, "data:text/html;base64,AAAA"}) {
            db.sql("DELETE FROM attendance_record WHERE assignment_id = ?").param(morning).update();
            at("2026-12-22T06:42");
            assertThat(press(vy, morning, "IN", broken).body()).containsEntry("state", "WORKING").containsEntry("photoMissing", true);
        }
        var told = sent("AttendancePhotoMissing");
        assertThat(told).hasSize(2);
        assertThat(told.getFirst().get("userIds")).hasSize(1);
        assertThat(told.getFirst().get("userIds").get(0).asText()).isEqualTo(tung.userId().toString());
        assertThat(told.getFirst().get("name").asText()).isEqualTo("Phạm Thảo Vy");
        assertThat(told.getFirst().get("at").asText()).isEqualTo("2026-12-21T23:42:00Z");
    }

    @Test
    void withPhotosTurnedOffNothingIsMissing() {
        RULES.put("takePhoto", false);
        assertThat(press(vy, morning, "IN", null).body()).containsEntry("photoMissing", false).containsEntry("takePhoto", false);
        assertThat(sent("AttendancePhotoMissing")).isEmpty();
    }

    @Test
    void photosAreDeletedAfterSixtyDaysButTheTimesStay() {
        in(vy, morning);
        at("2027-02-20T09:59");
        photos.deleteOld();
        assertThat(photoCount()).isEqualTo(1);
        at("2027-02-20T10:00");
        photos.deleteOld();
        assertThat(photoCount()).isZero();
        assertThat(db.sql("SELECT check_in_at IS NOT NULL AND check_in_photo_url IS NULL FROM attendance_record WHERE id = ?")
                .param(record()).query(Boolean.class).single()).isTrue();
    }

    // ───── Muộn lần thứ 3 (FR-ATT-07) ─────

    @Test
    void theThirdLateArrivalInAMonthTellsTheManagerOnce() {
        lateOn(LocalDate.of(2026, 11, 30));
        lateOn(LocalDate.of(2026, 12, 1));
        lateOn(LocalDate.of(2026, 12, 2));
        assertThat(sent("LateRepeated")).as("tháng trước không tính").isEmpty();
        lateOn(LocalDate.of(2026, 12, 3));
        lateOn(LocalDate.of(2026, 12, 4));
        var told = sent("LateRepeated");
        assertThat(told).hasSize(1);
        assertThat(told.getFirst().get("userIds").get(0).asText()).isEqualTo(tung.userId().toString());
        assertThat(told.getFirst().get("name").asText()).isEqualTo("Phạm Thảo Vy");
        assertThat(told.getFirst().get("count").asInt()).isEqualTo(3);
        assertThat(told.getFirst().get("date").asText()).isEqualTo("2026-12-03");
    }

    @Test
    void aManagerIsNotToldAboutThemself() {
        var own = shift(thisWeek, tung, TODAY, "06:45", "14:45");
        press(tung, own, "IN", null);
        assertThat(sent("AttendancePhotoMissing")).isEmpty();
    }

    // ───── Dải dưới màn chờ W-02 ─────

    @Test
    void theCounterSeesTodaysShiftsAndWhoIsIn() {
        shift(thisWeek, minh, TODAY, "06:45", "14:45");
        shift(thisWeek, minh, TODAY.plusDays(1), "06:45", "14:45");
        shift(thisWeek, tung, TODAY, "14:45", "22:45");
        in(vy, morning);
        var shifts = get("/v1/kiosk/shifts", device(store1)).list("shifts");
        assertThat(shifts).hasSize(2);
        assertThat(shifts.getFirst()).containsEntry("start", "06:45").containsEntry("end", "14:45").containsEntry("here", List.of("Phạm Thảo Vy"));
        assertThat(shifts.getLast()).containsEntry("start", "14:45").containsEntry("here", List.of());
        out(vy, morning);
        assertThat(get("/v1/kiosk/shifts", device(store1)).list("shifts").getFirst()).containsEntry("here", List.of());
        assertThat(get("/v1/kiosk/shifts", manager()).status()).isEqualTo(403);
    }

    // ─────

    private Map<String, Object> card(Person person) {
        var reply = get("/v1/kiosk/attendance", pin(person, store1, "ATTENDANCE"));
        assertThat(reply.status()).as(String.valueOf(reply.body())).isEqualTo(200);
        return reply.body();
    }

    private Map<String, Object> in(Person person, UUID shift) {
        return pressed(person, shift, "IN");
    }

    private Map<String, Object> out(Person person, UUID shift) {
        return pressed(person, shift, "OUT");
    }

    private Map<String, Object> pressed(Person person, UUID shift, String action) {
        var reply = press(person, shift, action, PHOTO);
        assertThat(reply.status()).as(String.valueOf(reply.body())).isEqualTo(201);
        return reply.body();
    }

    private Reply press(Person person, UUID shift, String action, String photo) {
        return post("/v1/kiosk/attendance", pin(person, store1, "ATTENDANCE"), body(shift, action, photo));
    }

    private static Map<String, Object> body(UUID shift, String action, String photo) {
        var body = new HashMap<String, Object>(Map.of("shiftId", shift, "action", action));
        body.put("photo", photo);
        return body;
    }

    /** Muộn, về sớm và giờ công của một ngày làm ca sáng. */
    private List<Object> day(String in, String out) {
        db.sql("DELETE FROM attendance_record WHERE assignment_id = ?").param(morning).update();
        at("2026-12-22T" + in);
        in(vy, morning);
        at("2026-12-22T" + out);
        var card = out(vy, morning);
        return List.of(card.get("lateMin"), card.get("earlyLeaveMin"), card.get("workedMin"));
    }

    private void lateOn(LocalDate date) {
        var monday = ShiftChanges.monday(date);
        var week = db.sql("SELECT id FROM weekly_schedule WHERE branch_id = ? AND week_start = ?").params(store1, monday)
                .query(UUID.class).optional().orElseGet(() -> schedule(store1, monday, "PUBLISHED"));
        at(date + "T06:51");
        in(vy, shift(week, vy, date, "06:45", "14:45"));
    }

    private UUID record() {
        return db.sql("SELECT id FROM attendance_record WHERE assignment_id = ?").param(morning).query(UUID.class).single();
    }

    private long records() {
        return db.sql("SELECT count(*) FROM attendance_record r JOIN shift_assignment a ON a.id = r.assignment_id WHERE a.employee_id IN (?, ?)")
                .params(vy.employeeId(), minh.employeeId()).query(Long.class).single();
    }

    private long photoCount() {
        return db.sql("SELECT count(*) FROM attendance_photo WHERE attendance_id = ?").param(record()).query(Long.class).single();
    }

    private List<JsonNode> sent(String type) {
        return db.sql("SELECT payload::text FROM outbox WHERE branch_id = ? AND type = ? ORDER BY occurred_at").params(store1, type)
                .query(String.class).list().stream().map(this::read).toList();
    }

    private JsonNode read(String text) {
        try {
            return json.readTree(text);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
