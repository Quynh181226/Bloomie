package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** Ai được báo khi lịch và việc thay đổi (US-SYS-04, FR-SHF-05, FR-SHF-06, FR-TSK-04), và nhân viên trả lời ca vừa đổi (D-092). */
class NotifyTest extends ApiTest {
    private static final LocalDate NEXT = MONDAY.plusWeeks(1);
    private static final LocalDate THURSDAY = MONDAY.plusDays(3);

    @Autowired ObjectMapper json;

    // ───── Lịch ─────

    @Test
    void publishingTellsOnlyPeopleWithShifts() throws Exception {
        var draft = schedule(store1, NEXT, "DRAFT");
        shift(draft, vy, NEXT, "06:45", "14:45");
        shift(draft, vy, NEXT.plusDays(1), "06:45", "14:45");
        assertThat(post("/v1/schedules/" + NEXT + "/publish", manager(), Map.of("branchId", store1)).status()).isEqualTo(204);
        var sent = sent("SchedulePublished");
        assertThat(sent).hasSize(1);
        assertThat(sent.getFirst().get("userIds")).hasSize(1);
        assertThat(sent.getFirst().get("userIds").get(0).asText()).isEqualTo(vy.userId().toString());
        assertThat(sent.getFirst().get("weekStart").asText()).isEqualTo(NEXT.toString());
    }

    @Test
    void whoeverDoesItIsNotTold() throws Exception {
        var own = shift(thisWeek, tung, THURSDAY, "06:45", "14:45");
        give(tung, "Kiểm két", THURSDAY);
        move(own, "07:00", "15:00", "");
        var draft = schedule(store1, NEXT, "DRAFT");
        shift(draft, tung, NEXT, "06:45", "14:45");
        post("/v1/schedules/" + NEXT + "/publish", manager(), Map.of("branchId", store1));
        assertThat(sent("ScheduleChanged")).isEmpty();
        assertThat(sent("TaskAssigned")).isEmpty();
        assertThat(sent("SchedulePublished").getFirst().get("userIds")).isEmpty();
    }

    @Test
    void aChangedShiftTellsItsPerson() throws Exception {
        move(vyThursday(), "14:45", "22:45", "Đổi ca với Minh");
        var sent = sent("ScheduleChanged");
        assertThat(sent).hasSize(1);
        assertThat(sent.getFirst().get("userId").asText()).isEqualTo(vy.userId().toString());
        assertThat(sent.getFirst().get("date").asText()).isEqualTo(THURSDAY.toString());

        var change = change(vy);
        assertThat(change).containsEntry("date", THURSDAY.toString()).containsEntry("changedBy", "Ngô Thanh Tùng")
                .containsEntry("reason", "Đổi ca với Minh").containsEntry("seen", false).containsEntry("declined", false)
                .containsEntry("canDecline", true);
        assertThat(before(change)).containsExactly("06:45-14:45");
        assertThat(changes(minh)).isEmpty();
    }

    @Test
    void severalChangesShowWhatThePersonLastKnew() throws Exception {
        var id = vyThursday();
        move(id, "14:45", "22:45", "");
        move(id, "10:00", "18:00", "");
        assertThat(before(change(vy))).as("chưa xem thì vẫn so với ca ban đầu").containsExactly("06:45-14:45");
        assertThat(answer(vy, "seen").status()).isEqualTo(204);
        assertThat(change(vy)).containsEntry("seen", true);
        post("/v1/shifts/" + id + "/remove", manager(), Map.of());
        assertThat(before(change(vy))).as("đã xem thì so với ca đã xem").containsExactly("10:00-18:00");
        assertThat(change(vy)).containsEntry("seen", false).containsEntry("canDecline", false);
    }

    @Test
    void puttingTheShiftBackLeavesNothingToShow() throws Exception {
        var id = vyThursday();
        move(id, "14:45", "22:45", "");
        move(id, "06:45", "14:45", "");
        assertThat(changes(vy)).isEmpty();
    }

    @Test
    void anExtraShiftIsAChangeButADraftIsNot() throws Exception {
        var days = Map.of("branchId", store1, "employeeId", vy.employeeId(), "start", "06:45", "end", "14:45");
        var added = new HashMap<String, Object>(days);
        added.put("days", List.of(THURSDAY, NEXT));
        assertThat(post("/v1/shifts", manager(), added).status()).isEqualTo(201);
        assertThat(sent("ScheduleChanged")).hasSize(1);
        assertThat(before(change(vy))).isEmpty();
    }

    // ───── Mình không đổi được (D-092) ─────

    @Test
    void whoeverCannotWorkTellsTheManagerAndKeepsTheShift() throws Exception {
        move(vyThursday(), "14:45", "22:45", "");
        answer(vy, "seen");
        assertThat(answer(vy, "decline").status()).isEqualTo(204);
        assertThat(answer(vy, "decline").status()).as("bấm hai lần chỉ báo một lần").isEqualTo(204);
        var sent = sent("ShiftDeclined");
        assertThat(sent).hasSize(1);
        assertThat(sent.getFirst().get("userId").asText()).isEqualTo(tung.userId().toString());
        assertThat(sent.getFirst().get("name").asText()).isEqualTo("Phạm Thảo Vy");
        assertThat(change(vy)).containsEntry("declined", true).containsEntry("canDecline", false);
        assertThat(own(vy).list("shifts")).singleElement().satisfies(s -> assertThat(s).containsEntry("start", "14:45"));
    }

    @Test
    void aNewChangeCanBeAnsweredAgain() throws Exception {
        var id = vyThursday();
        move(id, "14:45", "22:45", "");
        answer(vy, "decline");
        move(id, "10:00", "18:00", "");
        assertThat(change(vy)).containsEntry("declined", false).containsEntry("seen", false).containsEntry("canDecline", true);
    }

    @Test
    void decliningEndsWhenTheShiftStarts() throws Exception {
        move(vyThursday(), "14:45", "22:45", "");
        at("2026-12-24T14:45");
        assertThat(change(vy)).containsEntry("canDecline", false);
        assertThat(answer(vy, "decline").body()).containsEntry("code", "TOO_LATE");
        assertThat(sent("ShiftDeclined")).isEmpty();
    }

    @Test
    void onlyTheirOwnChange() throws Exception {
        move(vyThursday(), "14:45", "22:45", "");
        assertThat(answer(minh, "seen").status()).isEqualTo(404);
        assertThat(answer(minh, "decline").status()).isEqualTo(404);
        assertThat(change(vy)).containsEntry("seen", false);
    }

    // ───── Việc ─────

    @Test
    void aNewTaskTellsItsPersonOnce() throws Exception {
        vyThursday();
        shift(thisWeek, vy, THURSDAY.plusDays(1), "06:45", "14:45");
        give(vy, "Dán tem", THURSDAY, THURSDAY.plusDays(1));
        var sent = sent("TaskAssigned");
        assertThat(sent).hasSize(1);
        assertThat(sent.getFirst().get("userId").asText()).isEqualTo(vy.userId().toString());
        assertThat(sent.getFirst().get("dates")).hasSize(2);
    }

    @Test
    void anotherPersonTellsBoth() throws Exception {
        vyThursday();
        shift(thisWeek, minh, THURSDAY, "06:45", "14:45");
        var id = give(vy, "Dán tem", THURSDAY);
        edit(id, minh, "10:00", "Dán tem");
        assertThat(sent("TaskReassigned")).singleElement().satisfies(e -> {
            assertThat(e.get("userId").asText()).isEqualTo(vy.userId().toString());
            assertThat(e.get("title").asText()).isEqualTo("Dán tem");
        });
        assertThat(sent("TaskAssigned")).hasSize(2).last().satisfies(e ->
                assertThat(e.get("userId").asText()).isEqualTo(minh.userId().toString()));
        assertThat(sent("TaskMoved")).isEmpty();
    }

    @Test
    void anotherTimeTellsThePersonButNewWordsDoNot() throws Exception {
        vyThursday();
        var id = give(vy, "Dán tem", THURSDAY);
        edit(id, vy, "10:00", "Dán tem giá");
        assertThat(sent("TaskMoved")).isEmpty();
        edit(id, vy, "12:00", "Dán tem giá");
        assertThat(sent("TaskMoved")).singleElement().satisfies(e -> {
            assertThat(e.get("title").asText()).isEqualTo("Dán tem giá");
            assertThat(e.get("taskId").asText()).isEqualTo(id);
        });
    }

    @Test
    void cancelledAndReturnedTasksTellThePerson() throws Exception {
        shift(thisWeek, vy, TODAY, "06:45", "14:45");
        var cancelled = give(vy, "Lau kệ", TODAY);
        var returned = give(vy, "Dán tem", TODAY);
        post("/v1/tasks/" + cancelled + "/cancel", manager(), Map.of());
        assertThat(sent("TaskCancelled")).hasSize(1);
        post("/v1/tasks/" + returned + "/done", user(vy, "STAFF", store1), Map.of());
        assertThat(post("/v1/tasks/" + returned + "/return", manager(), Map.of("reason", "Sai giá", "date", TODAY, "dueTime", "13:00")).status())
                .isEqualTo(204);
        assertThat(sent("TaskReturned")).singleElement().satisfies(e -> assertThat(e.get("title").asText()).isEqualTo("Dán tem"));
    }

    @Test
    void aTaskWithoutAWorkerTellsNobodyWhenCancelled() throws Exception {
        var shift = vyThursday();
        var id = give(vy, "Dán tem", THURSDAY);
        post("/v1/shifts/" + shift + "/remove", manager(), Map.of());
        post("/v1/tasks/" + id + "/cancel", manager(), Map.of());
        assertThat(sent("TaskCancelled")).isEmpty();
    }

    // ───── Giúp viết ngắn ─────

    private UUID vyThursday() {
        return shift(thisWeek, vy, THURSDAY, "06:45", "14:45");
    }

    private void move(UUID shift, String start, String end, String reason) {
        assertThat(put("/v1/shifts/" + shift, manager(), Map.of("start", start, "end", end, "reason", reason)).status()).isEqualTo(204);
    }

    private Reply own(Person person) {
        return get("/v1/me/schedules/" + MONDAY, user(person, "STAFF", store1));
    }

    private List<Map<String, Object>> changes(Person person) {
        return own(person).list("changes");
    }

    private Map<String, Object> change(Person person) {
        assertThat(changes(person)).hasSize(1);
        return changes(person).getFirst();
    }

    @SuppressWarnings("unchecked")
    private static List<String> before(Map<String, Object> change) {
        return ((List<Map<String, Object>>) change.get("before")).stream().map(s -> s.get("start") + "-" + s.get("end")).toList();
    }

    private Reply answer(Person person, String step) {
        return post("/v1/me/shift-changes/" + step, user(person, "STAFF", store1), Map.of("branchId", store1, "date", THURSDAY));
    }

    private String give(Person person, String title, LocalDate... days) {
        var made = post("/v1/tasks", manager(), Map.of("branchId", store1, "assigneeId", person.employeeId(), "title", title,
                "dueTime", days[0].equals(TODAY) ? "12:00" : "10:00", "days", List.of(days), "photoRequired", false));
        assertThat(made.status()).isEqualTo(201);
        return (String) made.list("tasks").getFirst().get("id");
    }

    private void edit(String task, Person person, String dueTime, String title) {
        assertThat(put("/v1/tasks/" + task, manager(), Map.of("assigneeId", person.employeeId(), "date", THURSDAY, "dueTime", dueTime,
                "title", title, "photoRequired", false)).status()).isEqualTo(204);
    }

    private List<JsonNode> sent(String type) throws Exception {
        var found = new java.util.ArrayList<JsonNode>();
        for (var payload : db.sql("SELECT payload::text FROM outbox WHERE type = ? AND branch_id = ? ORDER BY occurred_at, ctid")
                .params(type, store1).query(String.class).list()) found.add(json.readTree(payload));
        return found;
    }
}
