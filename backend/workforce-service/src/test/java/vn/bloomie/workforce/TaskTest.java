package vn.bloomie.workforce;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-TSK-01, US-TSK-02 (FR-TSK-01 → 06, BR-33). */
class TaskTest extends ApiTest {
    private static final String PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

    @BeforeEach
    void shifts() {
        shift(thisWeek, vy, TODAY, "06:45", "14:45");
        shift(thisWeek, vy, TODAY.plusDays(1), "06:45", "14:45");
        shift(thisWeek, minh, TODAY, "14:45", "22:45");
    }

    @Test
    void managerGivesATaskAndOnlyThatPersonSeesIt() {
        assertThat(give(vy, "Kiểm tester kem nền", "12:00").list("tasks")).singleElement().satisfies(t -> assertThat(t)
                .containsEntry("title", "Kiểm tester kem nền").containsEntry("assigneeId", vy.employeeId().toString())
                .containsEntry("dueAt", "2026-12-22T05:00:00Z").containsEntry("shiftEndsAt", "2026-12-22T07:45:00Z")
                .containsEntry("photoRequired", false).containsEntry("hasPhoto", false));

        assertThat(mine(vy)).singleElement().satisfies(t -> assertThat(t)
                .containsEntry("title", "Kiểm tester kem nền").containsEntry("assignerName", "Ngô Thanh Tùng"));
        assertThat(mine(minh)).isEmpty();
    }

    @Test
    void repeatingMakesOneTaskPerDay() {
        var reply = post("/v1/tasks", manager(), task(vy, "Lau kệ", "09:00", TODAY.plusDays(1), TODAY.plusDays(1)));
        assertThat(reply.list("tasks")).as("ngày trùng chỉ tính một lần").hasSize(1);
        shift(thisWeek, vy, TODAY.plusDays(2), "06:45", "14:45");
        assertThat(post("/v1/tasks", manager(), task(vy, "Bật đèn", "07:00", TODAY.plusDays(1), TODAY.plusDays(2))).list("tasks"))
                .extracting(t -> t.get("date")).containsExactly("2026-12-23", "2026-12-24");
    }

    @Test
    void needsAPublishedShiftAndADueTimeInsideIt() {
        // T07-4: lịch chưa công bố.
        var nextWeek = MONDAY.plusWeeks(1);
        shift(schedule(store1, nextWeek, "DRAFT"), vy, nextWeek, "06:45", "14:45");
        assertThat(post("/v1/tasks", manager(), task(vy, "A", "09:00", nextWeek)).body()).containsEntry("code", "NO_SHIFT");
        assertThat(post("/v1/tasks", manager(), task(minh, "A", "15:00", TODAY.plusDays(1))).body()).containsEntry("code", "NO_SHIFT");

        var outside = post("/v1/tasks", manager(), task(vy, "A", "15:00", TODAY));
        assertThat(outside.body()).containsEntry("code", "DUE_OUTSIDE_SHIFT");
        assertThat(outside.text("detail")).contains("Phạm Thảo Vy", "06:45", "14:45", "22/12");
        assertThat(post("/v1/tasks", manager(), task(vy, "A", "09:59", TODAY)).body()).containsEntry("code", "DUE_PASSED");
        // Một ngày hỏng thì không ngày nào được lưu.
        assertThat(post("/v1/tasks", manager(), task(vy, "A", "11:00", TODAY, TODAY.plusDays(3))).status()).isEqualTo(422);
        assertThat(mine(vy)).isEmpty();
    }

    @Test
    void onlyTheManagerOfThatPlaceAssigns() {
        var body = task(vy, "A", "12:00", TODAY);
        assertThat(post("/v1/tasks", user(vy, "STAFF", store1), body).status()).isEqualTo(403);
        assertThat(post("/v1/tasks", user(tung, "MANAGER", store2), body).status()).isEqualTo(403);
        // DOC-16 dòng 45: Chủ chỉ xem.
        assertThat(post("/v1/tasks", user(tung, "OWNER", store2), body).status()).isEqualTo(403);
        assertThat(get(board(MONDAY), user(tung, "OWNER", store2)).status()).isEqualTo(200);
        assertThat(get(board(MONDAY), user(vy, "STAFF", store1)).status()).isEqualTo(403);
        assertThat(get("/v1/tasks?branchId=" + store1, user(vy, "STAFF", store1)).status()).isEqualTo(403);
    }

    @Test
    void onlyTheirOwnPinTicksATask() {
        var id = id(give(vy, "Kiểm tester", "12:00"));
        // T07-10
        assertThat(done(id, pin(minh, store1), null).body()).containsEntry("code", "NOT_YOUR_TASK");
        assertThat(done(id, manager(), null).status()).isEqualTo(403);
        assertThat(done(id, pin(vy, store1), null).status()).isEqualTo(204);
        assertThat(done(id, pin(vy, store1), null).status()).as("bấm hai lần không hỏng").isEqualTo(204);
        assertThat(mine(vy)).singleElement().satisfies(t -> assertThat(t).containsEntry("doneAt", "2026-12-22T03:00:00Z"));
    }

    @Test
    void photoIsNeededOnlyWhenTheManagerAskedForOne() {
        var body = task(vy, "Dọn phòng thử đồ", "14:30", TODAY);
        body.put("photoRequired", true);
        var id = id(post("/v1/tasks", manager(), body));
        var token = user(vy, "STAFF", store1);
        assertThat(done(id, token, null).body()).containsEntry("code", "PHOTO_REQUIRED");
        assertThat(done(id, token, "data:text/html;base64,PGI+").body()).containsEntry("code", "PHOTO_INVALID");
        assertThat(done(id, token, PHOTO).status()).isEqualTo(204);

        assertThat(mine(vy)).singleElement().satisfies(t -> assertThat(t).containsEntry("hasPhoto", true));
        for (var allowed : List.of(token, manager())) {
            assertThat(get("/v1/tasks/" + id + "/photo", allowed).body()).containsEntry("photo", PHOTO);
        }
        assertThat(get("/v1/tasks/" + id + "/photo", user(minh, "STAFF", store1)).status()).isEqualTo(403);
    }

    @Test
    void managerReturnsAFinishedTaskWithAReason() {
        var body = task(vy, "Bày kệ son mới", "11:00", TODAY);
        body.put("photoRequired", true);
        var id = id(post("/v1/tasks", manager(), body));
        var back = Map.of("reason", "Thiếu bảng giá ở tầng 2", "date", TODAY, "dueTime", "14:00");
        assertThat(post("/v1/tasks/" + id + "/return", manager(), back).body()).containsEntry("code", "NOT_DONE");
        done(id, user(vy, "STAFF", store1), PHOTO);
        assertThat(post("/v1/tasks/" + id + "/return", user(vy, "STAFF", store1), back).status()).isEqualTo(403);
        assertThat(post("/v1/tasks/" + id + "/return", manager(), Map.of("reason", " ", "date", TODAY, "dueTime", "14:00")).status()).isEqualTo(400);
        assertThat(post("/v1/tasks/" + id + "/return", manager(), back).status()).isEqualTo(204);
        // T07-9: ảnh cũ bỏ đi, phải chụp lại.
        assertThat(mine(vy)).singleElement().satisfies(t -> assertThat(t).containsEntry("returnNote", "Thiếu bảng giá ở tầng 2")
                .containsEntry("dueAt", "2026-12-22T07:00:00Z").containsEntry("doneAt", null).containsEntry("hasPhoto", false));
        assertThat(done(id, user(vy, "STAFF", store1), null).body()).containsEntry("code", "PHOTO_REQUIRED");
    }

    @Test
    void movesATaskToAnotherPersonOrDay() {
        var id = id(give(vy, "Dán tem giá", "12:00"));
        assertThat(put("/v1/tasks/" + id, manager(), change(minh, "Dán tem giá", TODAY, "18:00")).status()).isEqualTo(204);
        assertThat(mine(vy)).isEmpty();
        assertThat(mine(minh)).singleElement().satisfies(t -> assertThat(t).containsEntry("dueAt", "2026-12-22T11:00:00Z"));
        assertThat(put("/v1/tasks/" + id, manager(), change(minh, "Dán tem giá", TODAY.plusDays(1), "18:00")).body()).containsEntry("code", "NO_SHIFT");
        assertThat(put("/v1/tasks/" + id, user(tung, "MANAGER", store2), change(minh, "X", TODAY, "18:00")).status()).isEqualTo(403);
        assertThat(put("/v1/tasks/" + UUID.randomUUID(), manager(), change(minh, "X", TODAY, "18:00")).status()).isEqualTo(404);
    }

    @Test
    void fixesTheWordingOfAnOverdueTaskWithoutTouchingItsDueTime() {
        var id = id(give(vy, "Dán tem", "10:30"));
        at("2026-12-22T11:00");
        assertThat(put("/v1/tasks/" + id, manager(), change(vy, "Dán tem áo thun", TODAY, "10:30")).status()).isEqualTo(204);
        assertThat(put("/v1/tasks/" + id, manager(), change(vy, "Dán tem áo thun", TODAY, "10:45")).body()).containsEntry("code", "DUE_PASSED");
        done(id, user(vy, "STAFF", store1), null);
        assertThat(put("/v1/tasks/" + id, manager(), change(vy, "Khác", TODAY, "10:30")).body()).containsEntry("code", "TASK_DONE");
    }

    @Test
    void droppedTaskDisappearsAndCannotBeTicked() {
        var id = id(give(vy, "Dán tem", "12:00"));
        assertThat(post("/v1/tasks/" + id + "/cancel", user(vy, "STAFF", store1), null).status()).isEqualTo(403);
        assertThat(post("/v1/tasks/" + id + "/cancel", manager(), null).status()).isEqualTo(204);
        assertThat(mine(vy)).isEmpty();
        assertThat(done(id, user(vy, "STAFF", store1), null).status()).isEqualTo(404);
        assertThat(get("/v1/tasks?branchId=" + store1, manager()).list("tasks")).isEmpty();
    }

    @Test
    void boardShowsTheWeekAndWhatIsLeftOver() {
        var id = id(give(vy, "Dán tem", "12:00"));
        var board = get(board(MONDAY), manager());
        assertThat(board.body()).containsEntry("published", true);
        assertThat(board.list("people")).extracting(p -> p.get("name")).contains("Phạm Thảo Vy", "Trần Minh Anh");
        assertThat(board.list("shifts")).hasSize(3).first().satisfies(s -> assertThat(s)
                .containsEntry("employeeId", vy.employeeId().toString()).containsEntry("start", "06:45").containsEntry("end", "14:45"));
        assertThat(board.list("tasks")).extracting(t -> t.get("id")).containsExactly(id);
        assertThat(board.list("leftover")).isEmpty();

        // T07-6: hết ca chưa làm, sang tuần sau vẫn còn trong Việc dở.
        at("2026-12-22T14:46");
        assertThat(get(board(MONDAY), manager()).list("leftover")).extracting(t -> t.get("id")).containsExactly(id);
        at("2026-12-29T08:00");
        var next = get(board(MONDAY.plusWeeks(1)), manager());
        assertThat(next.body()).containsEntry("published", false);
        assertThat(next.list("tasks")).isEmpty();
        assertThat(next.list("leftover")).hasSize(1);
        // Vẫn làm nốt được, chỉ là trễ.
        assertThat(done(id, user(vy, "STAFF", store1), null).status()).isEqualTo(204);
        assertThat(get(board(MONDAY.plusWeeks(1)), manager()).list("leftover")).isEmpty();
        assertThat(get(board(TODAY), manager()).status()).as("tuần phải bắt đầu từ thứ Hai").isEqualTo(400);
    }

    @Test
    void losingTheShiftLeavesTheTaskWithoutAnyone() {
        var id = id(give(vy, "Dán tem", "12:00"));
        db.sql("DELETE FROM shift_assignment WHERE employee_id = ? AND work_date = ?").params(vy.employeeId(), TODAY).update();
        assertThat(get(board(MONDAY), manager()).list("leftover")).singleElement().satisfies(t -> assertThat(t)
                .containsEntry("id", id).containsEntry("shiftEndsAt", null).containsEntry("assigneeId", vy.employeeId().toString()));
        assertThat(mine(vy)).isEmpty();
        assertThat(done(id, user(vy, "STAFF", store1), null).status()).isEqualTo(404);
        assertThat(put("/v1/tasks/" + id, manager(), change(minh, "Dán tem", TODAY, "18:00")).status()).isEqualTo(204);
        assertThat(get(board(MONDAY), manager()).list("leftover")).isEmpty();
    }

    @Test
    void counterMachineListsTodayOfItsOwnPlace() {
        give(vy, "Kiểm tester", "12:00");
        post("/v1/tasks", manager(), task(vy, "Ngày mai", "12:00", TODAY.plusDays(1)));
        var here = get("/v1/kiosk/tasks", device(store1));
        assertThat(here.list("tasks")).extracting(t -> t.get("title")).containsExactly("Kiểm tester");
        assertThat(here.list("shifts")).hasSize(2);
        assertThat(here.list("people")).extracting(p -> p.get("name")).contains("Phạm Thảo Vy");
        assertThat(get("/v1/kiosk/tasks", device(store2)).list("tasks")).isEmpty();
        assertThat(get("/v1/kiosk/tasks", manager()).status()).isEqualTo(403);
    }

    @Test
    void templatesAreOnlyAShortcut() {
        var body = Map.of("branchId", store1, "content", "Kiểm máy in hóa đơn", "part", "START", "photoRequired", false);
        assertThat(post("/v1/task-templates", user(vy, "STAFF", store1), body).status()).isEqualTo(403);
        var id = post("/v1/task-templates", manager(), body).text("id");
        assertThat(templates()).singleElement().satisfies(t -> assertThat(t).containsEntry("content", "Kiểm máy in hóa đơn").containsEntry("part", "START"));
        assertThat(get(board(MONDAY), manager()).list("tasks")).as("không tự giao").isEmpty();

        assertThat(put("/v1/task-templates/" + id, manager(), Map.of("branchId", store1, "content", "Kiểm máy in", "part", "END", "photoRequired", true)).status()).isEqualTo(204);
        assertThat(templates()).singleElement().satisfies(t -> assertThat(t).containsEntry("content", "Kiểm máy in").containsEntry("photoRequired", true));
        assertThat(call(HttpMethod.DELETE, "/v1/task-templates/" + id, user(tung, "MANAGER", store2), null).status()).isEqualTo(403);
        assertThat(call(HttpMethod.DELETE, "/v1/task-templates/" + id, manager(), null).status()).isEqualTo(204);
        assertThat(templates()).isEmpty();
    }

    private List<Map<String, Object>> templates() {
        return get("/v1/task-templates?branchId=" + store1, manager()).list("templates");
    }

    private Reply give(Person person, String title, String due) {
        return post("/v1/tasks", manager(), task(person, title, due, TODAY));
    }

    private Map<String, Object> task(Person person, String title, String due, LocalDate... days) {
        return new HashMap<>(Map.of("branchId", store1, "assigneeId", person.employeeId(), "title", title, "note", "",
                "dueTime", due, "days", List.of(days), "photoRequired", false));
    }

    private static Map<String, Object> change(Person person, String title, LocalDate day, String due) {
        return Map.of("assigneeId", person.employeeId(), "title", title, "note", "", "date", day, "dueTime", due, "photoRequired", false);
    }

    private List<Map<String, Object>> mine(Person person) {
        return get("/v1/me/tasks", user(person, "STAFF", store1)).list("tasks");
    }

    private Reply done(String id, String token, String photo) {
        return post("/v1/tasks/" + id + "/done", token, photo == null ? Map.of() : Map.of("photo", photo));
    }

    private String board(LocalDate week) {
        return "/v1/task-board?branchId=" + store1 + "&weekStart=" + week;
    }

    private static String id(Reply reply) {
        assertThat(reply.status()).as("%s", reply.body()).isEqualTo(201);
        return (String) reply.list("tasks").getFirst().get("id");
    }
}
