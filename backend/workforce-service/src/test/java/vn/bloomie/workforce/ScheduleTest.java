package vn.bloomie.workforce;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-SHF-01, US-SHF-02 (FR-SHF-01 → 06, BR-30, BR-33 → BR-35). */
class ScheduleTest extends ApiTest {
    private static final LocalDate NEXT = MONDAY.plusWeeks(1);
    private static final LocalDate SATURDAY = NEXT.plusDays(5);
    private Person linh;

    @BeforeEach
    void partTimer() {
        linh = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Bùi Khánh Linh"), "PART_TIME", true);
    }

    // ───── Ca mẫu W-71 ─────

    @Test
    void savesAMainShiftWithItsHeadcount() {
        var id = template("Sáng", "MAIN", "06:45", "14:45", 2, 3);
        assertThat(templates()).singleElement().satisfies(t -> assertThat(t).containsEntry("id", id).containsEntry("name", "Sáng")
                .containsEntry("kind", "MAIN").containsEntry("start", "06:45").containsEntry("end", "14:45")
                .containsEntry("weekday", 2).containsEntry("weekend", 3));
        assertThat(put("/v1/shift-templates/" + id, manager(), draft("Sáng", "MAIN", "07:00", "15:00", 3, 3)).status()).isEqualTo(204);
        assertThat(templates()).singleElement().satisfies(t -> assertThat(t).containsEntry("start", "07:00").containsEntry("weekday", 3));
        assertThat(call(HttpMethod.DELETE, "/v1/shift-templates/" + id, manager(), null).status()).isEqualTo(204);
        assertThat(templates()).isEmpty();
    }

    @Test
    void refusesAShiftThatEndsBeforeItStarts() {
        assertThat(save("Chiều", "MAIN", "14:45", "06:45", 2, 2).body()).containsEntry("code", "TIME_ORDER");
        assertThat(save("Chiều", "MAIN", "08:00", "08:00", 2, 2).body()).containsEntry("code", "TIME_ORDER");
    }

    @Test
    void aMainShiftNeedsAtLeastOnePerson() {
        assertThat(save("Sáng", "MAIN", "06:45", "14:45", 0, 1).body()).containsEntry("code", "HEADCOUNT");
        assertThat(save("Sáng", "MAIN", "06:45", "14:45", 1, null).body()).containsEntry("code", "HEADCOUNT");
        assertThat(save("Sáng", "MAIN", "06:45", "14:45", 1, 1).status()).isEqualTo(201);
    }

    @Test
    void aShortShiftLastsFourToEightHours() {
        assertThat(save("Tối", "SHORT", "18:45", "21:45", null, null).body()).containsEntry("code", "SHORT_HOURS");
        assertThat(save("Tối", "SHORT", "18:45", "22:44", null, null).body()).containsEntry("code", "SHORT_HOURS");
        assertThat(save("Dài", "SHORT", "06:45", "14:46", null, null).body()).containsEntry("code", "SHORT_HOURS");
        assertThat(save("Tối", "SHORT", "18:45", "22:45", 5, 5).status()).isEqualTo(201);
        assertThat(save("Dài", "SHORT", "06:45", "14:45", null, null).status()).isEqualTo(201);
        assertThat(templates()).as("ca ngắn không có định mức riêng").allSatisfy(t -> assertThat(t).containsEntry("weekday", null));
    }

    @Test
    void twoShiftsCannotShareAName() {
        template("Sáng", "MAIN", "06:45", "14:45", 2, 3);
        assertThat(save("sáng", "MAIN", "07:00", "15:00", 2, 3).body()).containsEntry("code", "NAME_TAKEN");
        var other = template("Chiều", "MAIN", "14:45", "22:45", 2, 3);
        assertThat(put("/v1/shift-templates/" + other, manager(), draft("Sáng", "MAIN", "14:45", "22:45", 2, 3)).body()).containsEntry("code", "NAME_TAKEN");
    }

    @Test
    void onlyTheManagerOfThatPlaceArranges() {
        var body = draft("Sáng", "MAIN", "06:45", "14:45", 2, 3);
        for (var token : List.of(user(vy, "STAFF", store1), user(tung, "MANAGER", store2), user(tung, "OWNER", store2))) {
            assertThat(post("/v1/shift-templates", token, body).status()).isEqualTo(403);
            assertThat(post("/v1/shifts", token, at(store1, hours(vy, "06:45", "14:45", NEXT))).status()).isEqualTo(403);
            assertThat(post("/v1/schedules/" + NEXT + "/copy", token, Map.of("branchId", store1)).status()).isEqualTo(403);
            assertThat(post("/v1/schedules/" + NEXT + "/publish", token, Map.of("branchId", store1)).status()).isEqualTo(403);
        }
        // DOC-16 dòng 36: Chủ xem, Nhân viên không thấy bản nháp.
        assertThat(get(path(NEXT), user(tung, "OWNER", store2)).status()).isEqualTo(200);
        assertThat(get(path(NEXT), user(vy, "STAFF", store1)).status()).isEqualTo(403);
    }

    // ───── Xếp ca W-72 ─────

    @Test
    void arrangesOnePersonForSeveralDays() {
        var morning = template("Sáng", "MAIN", "06:45", "14:45", 2, 3);
        assertThat(post("/v1/shifts", manager(), fromTemplate(vy, morning, NEXT, NEXT.plusDays(1))).status()).isEqualTo(201);
        assertThat(arrange(minh, "09:00", "17:00", NEXT).status()).isEqualTo(201);
        var week = week(NEXT);
        assertThat(week.body()).containsEntry("status", "DRAFT").containsEntry("publishedAt", null);
        assertThat(week.list("shifts")).hasSize(3);
        assertThat(week.list("shifts").getFirst()).containsEntry("employeeId", vy.employeeId().toString()).containsEntry("name", "Sáng")
                .containsEntry("templateId", morning).containsEntry("start", "06:45").containsEntry("clocked", false);
        assertThat(week.list("shifts")).filteredOn(s -> s.get("start").equals("09:00")).singleElement()
                .satisfies(s -> assertThat(s).containsEntry("name", null));
        assertThat(week.list("people")).extracting(p -> p.get("name")).contains("Bùi Khánh Linh");
        assertThat(week.list("templates")).hasSize(1);
        assertThat(get(path(NEXT.plusDays(1)), manager()).status()).as("tuần phải bắt đầu từ thứ Hai").isEqualTo(400);
    }

    @Test
    void draftStaysHiddenFromTheTaskBoard() {
        arrange(vy, "06:45", "14:45", NEXT);
        assertThat(get("/v1/task-board?branchId=" + store1 + "&weekStart=" + NEXT, manager()).body()).containsEntry("published", false);
    }

    @Test
    void refusesTwoShiftsAtTheSameTimeEvenAcrossPlaces() {
        arrange(vy, "14:45", "22:45", NEXT);
        var clash = arrange(vy, "18:45", "22:45", NEXT);
        assertThat(clash.body()).containsEntry("code", "SHIFT_OVERLAP");
        assertThat(clash.text("detail")).contains("Phạm Thảo Vy", "14:45 – 22:45", "28/12");
        assertThat(arrange(vy, "06:45", "14:45", NEXT).status()).as("hai ca nối nhau thì được").isEqualTo(201);

        worksAt(store2, minh, "FULL_TIME", true);
        assertThat(post("/v1/shifts", user(tung, "MANAGER", store2), at(store2, hours(minh, "06:45", "14:45", NEXT))).status()).isEqualTo(201);
        assertThat(arrange(minh, "14:00", "22:00", NEXT).text("detail")).contains("nơi khác");
        // Một ngày trùng thì không ngày nào được lưu.
        assertThat(arrange(minh, "06:45", "14:45", NEXT.plusDays(1), NEXT).status()).isEqualTo(422);
        assertThat(week(NEXT).list("shifts")).noneMatch(s -> s.get("employeeId").equals(minh.employeeId().toString()));
    }

    @Test
    void aPartTimerWorksFourToEightHoursADay() {
        assertThat(arrange(linh, "18:45", "21:45", SATURDAY).body()).containsEntry("code", "PART_TIME_HOURS");
        assertThat(arrange(linh, "06:45", "14:46", SATURDAY).body()).containsEntry("code", "PART_TIME_HOURS");
        assertThat(arrange(linh, "06:00", "12:00", SATURDAY).body()).as("ngoài 06:45 – 22:45").containsEntry("code", "PART_TIME_HOURS");
        assertThat(arrange(linh, "06:45", "10:45", SATURDAY).status()).isEqualTo(201);
        assertThat(arrange(linh, "14:45", "19:00", SATURDAY).body()).as("cả ngày quá 8 tiếng").containsEntry("code", "PART_TIME_HOURS");
        assertThat(arrange(linh, "14:45", "18:45", SATURDAY).status()).isEqualTo(201);
        assertThat(arrange(vy, "18:45", "21:45", SATURDAY).status()).as("toàn thời gian không bị giới hạn này").isEqualTo(201);
    }

    @Test
    void refusesPeopleWhoLeftAndBrokenHours() {
        var gone = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Đã Nghỉ"), "FULL_TIME", false);
        assertThat(arrange(gone, "06:45", "14:45", NEXT).body()).containsEntry("code", "PERSON_NOT_HERE");
        assertThat(arrange(vy, "14:45", "06:45", NEXT).body()).containsEntry("code", "TIME_ORDER");
        assertThat(post("/v1/shifts", manager(), Map.of("branchId", store1, "employeeId", vy.employeeId(), "days", List.of(NEXT))).body())
                .containsEntry("code", "TIME_REQUIRED");
        assertThat(post("/v1/shifts", manager(), fromTemplate(vy, UUID.randomUUID().toString(), NEXT)).status()).isEqualTo(404);
    }

    @Test
    void changesAndRemovesAShift() {
        var evening = template("Chiều", "MAIN", "14:45", "22:45", 1, 1);
        arrange(vy, "06:45", "14:45", NEXT);
        var id = shiftId(NEXT, vy);
        assertThat(put("/v1/shifts/" + id, manager(), Map.of("start", "07:45", "end", "15:45")).status()).as("không tự trùng với chính nó").isEqualTo(204);
        assertThat(put("/v1/shifts/" + id, user(tung, "MANAGER", store2), Map.of("templateId", evening)).status()).isEqualTo(403);
        assertThat(put("/v1/shifts/" + id, manager(), Map.of("templateId", evening)).status()).isEqualTo(204);
        assertThat(week(NEXT).list("shifts")).singleElement().satisfies(s -> assertThat(s).containsEntry("name", "Chiều").containsEntry("start", "14:45"));
        assertThat(post("/v1/shifts/" + id + "/remove", manager(), Map.of()).status()).isEqualTo(204);
        assertThat(week(NEXT).list("shifts")).isEmpty();
        assertThat(post("/v1/shifts/" + id + "/remove", manager(), Map.of()).status()).isEqualTo(404);
    }

    @Test
    void changingATemplateLeavesArrangedShiftsAlone() {
        var morning = template("Sáng", "MAIN", "06:45", "14:45", 1, 1);
        post("/v1/shifts", manager(), fromTemplate(vy, morning, NEXT));
        put("/v1/shift-templates/" + morning, manager(), draft("Sáng", "MAIN", "08:00", "16:00", 1, 1));
        assertThat(week(NEXT).list("shifts")).singleElement().satisfies(s -> assertThat(s).containsEntry("start", "06:45")
                .as("giờ đã khác mẫu thì hiện giờ, không hiện tên").containsEntry("name", null));
    }

    @Test
    void showsRegisteredFreeHours() {
        db.sql("INSERT INTO shift_availability (id, employee_id, work_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), linh.employeeId(), SATURDAY, LocalTime.of(17, 0), LocalTime.of(22, 45)).update();
        assertThat(week(NEXT).list("availability")).singleElement().satisfies(a -> assertThat(a)
                .containsEntry("employeeId", linh.employeeId().toString()).containsEntry("date", SATURDAY.toString())
                .containsEntry("start", "17:00").containsEntry("end", "22:45"));
        assertThat(week(MONDAY).list("availability")).isEmpty();
    }

    // ───── Chép tuần trước ─────

    @Test
    void copiesLastWeekWithoutTouchingEitherWeek() {
        shift(thisWeek, vy, MONDAY, "06:45", "14:45");
        shift(thisWeek, vy, MONDAY.plusDays(1), "06:45", "14:45");
        shift(thisWeek, minh, MONDAY, "14:45", "22:45");
        var gone = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Đã Nghỉ"), "FULL_TIME", false);
        shift(thisWeek, gone, MONDAY, "06:45", "14:45");
        arrange(minh, "09:00", "17:00", NEXT);

        var copy = copy(NEXT);
        assertThat(copy.status()).isEqualTo(200);
        assertThat(copy.body()).containsEntry("copied", 2).containsEntry("skipped", 1);
        assertThat(week(NEXT).list("shifts")).hasSize(3).anyMatch(s -> s.get("start").equals("09:00"));

        // US-SHF-02 AC4: sửa tuần mới không đổi tuần cũ.
        put("/v1/shifts/" + shiftId(NEXT, vy), manager(), Map.of("start", "10:00", "end", "18:00"));
        assertThat(week(MONDAY).list("shifts")).filteredOn(s -> s.get("employeeId").equals(vy.employeeId().toString()))
                .allSatisfy(s -> assertThat(s).containsEntry("start", "06:45"));
        assertThat(copy(NEXT).body()).as("chép lại không nhân đôi").containsEntry("copied", 0);
        assertThat(copy(NEXT.plusWeeks(3)).body()).containsEntry("code", "NOTHING_TO_COPY");
        assertThat(copy(MONDAY).body()).containsEntry("code", "ALREADY_PUBLISHED");
    }

    // ───── Công bố ─────

    @Test
    void publishingShortStaffedNeedsAReason() {
        template("Chiều", "MAIN", "14:45", "22:45", 1, 2);
        assertThat(publish(NEXT, "x").body()).containsEntry("code", "EMPTY_WEEK");
        for (var i = 0; i < 7; i++) arrange(vy, "14:45", "22:45", NEXT.plusDays(i));
        // BR-35: thứ Bảy cần 2, Linh chỉ làm tới 18:45. Chủ nhật đủ.
        arrange(linh, "14:45", "18:45", SATURDAY);
        arrange(linh, "14:45", "22:45", NEXT.plusDays(6));

        var refused = publish(NEXT, " ");
        assertThat(refused.body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(week(NEXT).body()).containsEntry("status", "DRAFT");
        assertThat(publish(NEXT, "Long nghỉ phép").status()).isEqualTo(204);
        assertThat(week(NEXT).body()).containsEntry("status", "PUBLISHED").containsEntry("understaffReason", "Long nghỉ phép")
                .containsEntry("publishedAt", "2026-12-22T03:00:00Z");
        assertThat(publish(NEXT, "Lý do khác").status()).as("bấm hai lần không hỏng").isEqualTo(204);
        assertThat(week(NEXT).body()).containsEntry("understaffReason", "Long nghỉ phép");
        assertThat(get("/v1/task-board?branchId=" + store1 + "&weekStart=" + NEXT, manager()).body()).containsEntry("published", true);
        assertThat(events("SchedulePublished")).isEqualTo(1);
    }

    @Test
    void enoughPeopleNeedsNoReason() {
        template("Chiều", "MAIN", "14:45", "22:45", 1, 1);
        // Hai ca ngắn nối nhau thay được một người cả ca.
        for (var i = 0; i < 7; i++) {
            arrange(linh, "14:45", "18:45", NEXT.plusDays(i));
            arrange(minh, "18:45", "22:45", NEXT.plusDays(i));
        }
        assertThat(publish(NEXT, null).status()).isEqualTo(204);
        assertThat(week(NEXT).body()).containsEntry("understaffReason", null);
    }

    @Test
    void peopleWhoLeftDoNotCountAsStaff() {
        template("Sáng", "MAIN", "06:45", "14:45", 1, 1);
        var gone = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Đã Nghỉ"), "FULL_TIME", false);
        var draft = schedule(store1, NEXT, "DRAFT");
        for (var i = 0; i < 7; i++) shift(draft, gone, NEXT.plusDays(i), "06:45", "14:45");
        assertThat(publish(NEXT, null).body()).containsEntry("code", "REASON_REQUIRED");
    }

    // ───── Sửa lịch đã công bố ─────

    @Test
    void changingAPublishedShiftIsLogged() {
        var id = shift(thisWeek, vy, TODAY.plusDays(1), "06:45", "14:45");
        assertThat(put("/v1/shifts/" + id, manager(), Map.of("start", "14:45", "end", "22:45", "reason", "Đổi ca với Minh")).status()).isEqualTo(204);
        assertThat(db.sql("SELECT payload ->> 'reason' FROM outbox WHERE type = 'AuditRecorded' AND payload ->> 'entityId' = ?")
                .param(id.toString()).query(String.class).list()).containsExactly("Đổi ca với Minh");
        assertThat(events("ScheduleChanged")).isEqualTo(1);
        arrange(vy, "06:45", "14:45", NEXT);
        assertThat(events("ScheduleChanged")).as("sửa bản nháp thì không báo ai").isEqualTo(1);
    }

    @Test
    void aShiftSomeoneClockedIntoIsLocked() {
        var id = shift(thisWeek, vy, TODAY, "06:45", "14:45");
        db.sql("INSERT INTO attendance_record (id, assignment_id, check_in_at) VALUES (?, ?, now())").params(UUID.randomUUID(), id).update();
        assertThat(put("/v1/shifts/" + id, manager(), Map.of("start", "14:45", "end", "22:45")).body()).containsEntry("code", "SHIFT_CLOCKED");
        assertThat(post("/v1/shifts/" + id + "/remove", manager(), Map.of()).body()).containsEntry("code", "SHIFT_CLOCKED");
        assertThat(week(MONDAY).list("shifts")).singleElement().satisfies(s -> assertThat(s).containsEntry("clocked", true));
    }

    @Test
    void tasksFollowTheShift() {
        var id = shift(thisWeek, vy, TODAY.plusDays(1), "06:45", "14:45");
        post("/v1/tasks", manager(), Map.of("branchId", store1, "assigneeId", vy.employeeId(), "title", "Dán tem", "dueTime", "10:00",
                "days", List.of(TODAY.plusDays(1)), "photoRequired", false));
        // BR-33: ca mới không trùm giờ hạn nữa thì việc chưa có người làm.
        put("/v1/shifts/" + id, manager(), Map.of("start", "14:45", "end", "22:45"));
        assertThat(leftover()).hasSize(1);
        put("/v1/shifts/" + id, manager(), Map.of("start", "08:00", "end", "16:00"));
        assertThat(leftover()).as("xếp lại đúng giờ thì việc về lại người đó").isEmpty();
        post("/v1/shifts/" + id + "/remove", manager(), Map.of());
        assertThat(leftover()).hasSize(1);
        arrange(vy, "06:45", "14:45", TODAY.plusDays(1));
        assertThat(leftover()).isEmpty();
    }

    // ───── Người nghỉ việc (FR-HR-02) ─────

    @Test
    void whoeverLeavesLosesTheShiftsAfterTheirLastDay() {
        var gone = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Đã Nghỉ"), "FULL_TIME", false);
        var past = shift(thisWeek, gone, MONDAY, "06:45", "14:45");
        var clocked = shift(thisWeek, gone, TODAY, "06:45", "14:45");
        db.sql("INSERT INTO attendance_record (id, assignment_id, check_in_at) VALUES (?, ?, now())").params(UUID.randomUUID(), clocked).update();
        var lastDay = shift(thisWeek, gone, TODAY.plusDays(1), "06:45", "14:45");
        shift(thisWeek, gone, TODAY.plusDays(2), "06:45", "14:45");
        shift(schedule(store2, NEXT, "DRAFT"), gone, NEXT, "06:45", "14:45");
        var other = shift(thisWeek, vy, TODAY.plusDays(2), "06:45", "14:45");

        assertThat(clear(manager(), gone, TODAY.plusDays(1)).body()).as("cả lịch nháp ở nơi khác").containsEntry("removed", 2);
        assertThat(week(MONDAY).list("shifts")).extracting(s -> s.get("id"))
                .containsExactlyInAnyOrder(past.toString(), clocked.toString(), lastDay.toString(), other.toString());
        assertThat(events("AuditRecorded")).as("chỉ ghi nhật ký ca đã công bố").isEqualTo(1);

        assertThat(clear(user(tung, "OWNER", store2), gone, MONDAY.minusDays(1)).body()).as("ca đã qua và ca đã chấm công vẫn giữ")
                .containsEntry("removed", 1);
        assertThat(week(MONDAY).list("shifts")).extracting(s -> s.get("id")).contains(past.toString(), clocked.toString());
    }

    @Test
    void someoneStillWorkingKeepsTheirShifts() {
        shift(thisWeek, vy, TODAY.plusDays(1), "06:45", "14:45");
        assertThat(clear(manager(), vy, TODAY).body()).containsEntry("code", "STILL_WORKING");
        assertThat(clear(user(vy, "STAFF", store1), vy, TODAY).status()).isEqualTo(403);
        assertThat(week(MONDAY).list("shifts")).hasSize(1);
    }

    // ───── Giúp viết ngắn ─────

    private Reply clear(String token, Person person, LocalDate lastDay) {
        return post("/v1/shifts/clear", token, Map.of("branchId", store1, "employeeId", person.employeeId(), "lastDay", lastDay));
    }

    private List<Map<String, Object>> leftover() {
        return get("/v1/task-board?branchId=" + store1 + "&weekStart=" + MONDAY, manager()).list("leftover");
    }

    private int events(String type) {
        return db.sql("SELECT count(*) FROM outbox WHERE type = ? AND branch_id = ?").params(type, store1).query(Integer.class).single();
    }

    private static Map<String, Object> hours(Person person, String start, String end, LocalDate... days) {
        return new HashMap<>(Map.of("employeeId", person.employeeId(), "start", start, "end", end, "days", List.of(days)));
    }

    private static Map<String, Object> at(UUID branch, Map<String, Object> body) {
        body.put("branchId", branch);
        return body;
    }

    private Reply arrange(Person person, String start, String end, LocalDate... days) {
        return post("/v1/shifts", manager(), at(store1, hours(person, start, end, days)));
    }

    private Map<String, Object> fromTemplate(Person person, String template, LocalDate... days) {
        return Map.of("branchId", store1, "employeeId", person.employeeId(), "templateId", template, "days", List.of(days));
    }

    private String shiftId(LocalDate day, Person person) {
        return (String) week(day).list("shifts").stream().filter(s -> s.get("date").equals(day.toString())
                && s.get("employeeId").equals(person.employeeId().toString())).findFirst().orElseThrow().get("id");
    }

    private static String monday(LocalDate day) {
        return day.minusDays(day.getDayOfWeek().getValue() - 1L).toString();
    }

    private String path(LocalDate week) {
        return "/v1/schedules/" + week + "?branchId=" + store1;
    }

    private Reply week(LocalDate day) {
        return get(path(LocalDate.parse(monday(day))), manager());
    }

    private Reply copy(LocalDate week) {
        return post("/v1/schedules/" + week + "/copy", manager(), Map.of("branchId", store1));
    }

    private Reply publish(LocalDate week, String reason) {
        return post("/v1/schedules/" + week + "/publish", manager(),
                reason == null ? Map.of("branchId", store1) : Map.of("branchId", store1, "reason", reason));
    }

    private Map<String, Object> draft(String name, String kind, String start, String end, Integer weekday, Integer weekend) {
        var body = new HashMap<String, Object>(Map.of("branchId", store1, "name", name, "kind", kind, "start", start, "end", end));
        body.put("weekday", weekday);
        body.put("weekend", weekend);
        return body;
    }

    private Reply save(String name, String kind, String start, String end, Integer weekday, Integer weekend) {
        return post("/v1/shift-templates", manager(), draft(name, kind, start, end, weekday, weekend));
    }

    private String template(String name, String kind, String start, String end, Integer weekday, Integer weekend) {
        var reply = save(name, kind, start, end, weekday, weekend);
        assertThat(reply.status()).as("%s", reply.body()).isEqualTo(201);
        return reply.text("id");
    }

    private List<Map<String, Object>> templates() {
        return get("/v1/shift-templates?branchId=" + store1, manager()).list("templates");
    }
}
