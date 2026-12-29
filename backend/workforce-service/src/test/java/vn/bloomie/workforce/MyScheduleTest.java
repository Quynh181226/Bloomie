package vn.bloomie.workforce;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** US-SHF-03 (FR-SHF-07, BR-34, D-081): xem lịch của mình và đăng ký giờ rảnh trên app. */
class MyScheduleTest extends ApiTest {
    private static final LocalDate NEXT = MONDAY.plusWeeks(1);
    private static final LocalDate TUESDAY = NEXT.plusDays(1);

    // ───── Lịch của tôi M-10 ─────

    @Test
    void seesOnlyTheirOwnShiftsInAPublishedWeek() {
        template(store1, "Sáng", "MAIN", "06:45", "14:45");
        template(store1, "Tối", "SHORT", "18:45", "22:45");
        post("/v1/shifts", manager(), Map.of("branchId", store1, "employeeId", vy.employeeId(), "days", List.of(TODAY), "templateId", idOf("Sáng")));
        post("/v1/shifts", manager(), Map.of("branchId", store1, "employeeId", vy.employeeId(), "days", List.of(TODAY.plusDays(1)), "templateId", idOf("Tối")));
        shift(thisWeek, minh, TODAY, "06:45", "14:45");

        var week = get("/v1/me/schedules/" + MONDAY, staff(vy));
        assertThat(week.status()).isEqualTo(200);
        assertThat(week.body().get("published")).isEqualTo(List.of(store1.toString()));
        assertThat(week.list("shifts")).hasSize(2);
        assertThat(week.list("shifts").getFirst()).containsEntry("date", TODAY.toString()).containsEntry("branchId", store1.toString())
                .containsEntry("name", "Sáng").containsEntry("start", "06:45").containsEntry("end", "14:45");
        assertThat(week.list("shifts").getLast()).as("ca ngắn chỉ ghi giờ").containsEntry("name", null).containsEntry("start", "18:45");
    }

    @Test
    void aDraftStaysHiddenUntilPublished() {
        shift(schedule(store1, NEXT, "DRAFT"), vy, NEXT, "06:45", "14:45");
        var draft = get("/v1/me/schedules/" + NEXT, staff(vy));
        assertThat(draft.list("shifts")).isEmpty();
        assertThat(draft.body().get("published")).isEqualTo(List.of());

        assertThat(post("/v1/schedules/" + NEXT + "/publish", manager(), Map.of("branchId", store1)).status()).isEqualTo(204);
        assertThat(get("/v1/me/schedules/" + NEXT, staff(vy)).list("shifts")).hasSize(1);
        assertThat(get("/v1/me/schedules/" + NEXT.plusDays(1), staff(vy)).status()).as("tuần phải bắt đầu từ thứ Hai").isEqualTo(400);
    }

    @Test
    void someoneAtTwoPlacesSeesBoth() {
        worksAt(store2, vy, "FULL_TIME", true);
        shift(thisWeek, vy, TODAY, "06:45", "14:45");
        shift(schedule(store2, MONDAY, "PUBLISHED"), vy, TODAY, "14:45", "18:45");
        var both = token(vy, Map.of("STAFF", List.of(store1.toString(), store2.toString())));
        assertThat(get("/v1/me/schedules/" + MONDAY, both).list("shifts")).extracting(s -> s.get("branchId"))
                .containsExactly(store1.toString(), store2.toString());
    }

    @Test
    void theCounterHasNoPersonalSchedule() {
        assertThat(get("/v1/me/schedules/" + MONDAY, pin(vy, store1)).status()).isEqualTo(403);
        assertThat(get("/v1/me/availability", pin(vy, store1)).status()).isEqualTo(403);
    }

    // ───── Đăng ký ca rảnh M-11 ─────

    @Test
    void sendsFreeHoursAndTheManagerSeesThem() {
        assertThat(send(vy, free(NEXT, "06:45", "14:45"), free(TUESDAY, "13:00", "19:00")).status()).isEqualTo(204);

        var mine = get("/v1/me/availability", staff(vy));
        assertThat(mine.body()).containsEntry("weekStart", NEXT.toString()).containsEntry("lastDay", "2026-12-26").containsEntry("open", true);
        assertThat(mine.list("days")).extracting(d -> d.get("date") + " " + d.get("start") + "-" + d.get("end"))
                .containsExactly("2026-12-28 06:45-14:45", "2026-12-29 13:00-19:00");
        assertThat(get("/v1/schedules/" + NEXT + "?branchId=" + store1, manager()).list("availability")).hasSize(2)
                .allSatisfy(a -> assertThat(a).containsEntry("employeeId", vy.employeeId().toString()));
    }

    @Test
    void sendingAgainReplacesTheWholeWeekOfThatPersonOnly() {
        send(minh, free(NEXT, "06:45", "14:45"));
        send(vy, free(NEXT, "06:45", "14:45"), free(TUESDAY, "13:00", "19:00"));
        assertThat(send(vy, free(TUESDAY, "14:45", "22:45")).status()).isEqualTo(204);
        assertThat(get("/v1/me/availability", staff(vy)).list("days")).singleElement()
                .satisfies(d -> assertThat(d).containsEntry("date", TUESDAY.toString()).containsEntry("start", "14:45"));
        assertThat(get("/v1/me/availability", staff(minh)).list("days")).hasSize(1);
        assertThat(send(vy).status()).as("rút hết đăng ký").isEqualTo(204);
        assertThat(get("/v1/me/availability", staff(vy)).list("days")).isEmpty();
    }

    @Test
    void closesAtTheEndOfSaturday() {
        at("2026-12-26T23:59");
        assertThat(send(vy, free(NEXT, "06:45", "14:45")).status()).isEqualTo(204);
        at("2026-12-27T00:00");
        assertThat(send(vy, free(NEXT, "14:45", "22:45")).body()).containsEntry("code", "REGISTRATION_CLOSED");
        var sunday = get("/v1/me/availability", staff(vy));
        assertThat(sunday.body()).containsEntry("open", false).containsEntry("weekStart", NEXT.toString());
        assertThat(sunday.list("days")).as("bản đã gửi vẫn còn").singleElement().satisfies(d -> assertThat(d).containsEntry("start", "06:45"));

        at("2026-12-28T00:00");
        assertThat(send(vy, free(NEXT, "14:45", "22:45")).body()).as("app mở từ tuần trước").containsEntry("code", "REGISTRATION_CLOSED");
        assertThat(get("/v1/me/availability", staff(vy)).body()).containsEntry("open", true).containsEntry("weekStart", "2027-01-04");
    }

    @Test
    void eachDayNeedsAtLeastFourHours() {
        assertThat(send(vy, free(NEXT, "06:45", "14:45"), free(TUESDAY, "13:00", "15:30")).body()).containsEntry("code", "FREE_HOURS");
        assertThat(send(vy, free(TUESDAY, "13:00", "16:59")).body()).containsEntry("code", "FREE_HOURS");
        assertThat(send(vy, free(TUESDAY, "19:00", "13:00")).body()).containsEntry("code", "TIME_ORDER");
        assertThat(get("/v1/me/availability", staff(vy)).list("days")).as("một ngày sai thì không lưu ngày nào").isEmpty();
        assertThat(send(vy, free(TUESDAY, "13:00", "17:00")).status()).isEqualTo(204);
    }

    @Test
    void oneSpanADayInsideThatWeek() {
        assertThat(send(vy, free(NEXT, "06:45", "10:45"), free(NEXT, "14:45", "18:45")).status()).isEqualTo(400);
        assertThat(send(vy, free(NEXT.plusDays(7), "06:45", "14:45")).status()).isEqualTo(400);
        assertThat(send(vy, free(TODAY, "06:45", "14:45")).status()).isEqualTo(400);
    }

    @Test
    void everyoneWithShiftsRegistersButNotTheOwner() {
        assertThat(put("/v1/me/availability", manager(), body(free(NEXT, "06:45", "14:45"))).status()).as("Quản lý").isEqualTo(204);
        assertThat(put("/v1/me/availability", user(tung, "OWNER", store1), body(free(NEXT, "06:45", "14:45"))).status()).isEqualTo(403);
        var gone = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Đã Nghỉ"), "FULL_TIME", false);
        assertThat(send(gone, free(NEXT, "06:45", "14:45")).status()).isEqualTo(403);
    }

    @Test
    void offersTheShiftsOfThePlacesTheyWorkAt() {
        template(store1, "Tối", "SHORT", "18:45", "22:45");
        template(store1, "Sáng", "MAIN", "06:45", "14:45");
        template(store1, "Ca lẻ", "MAIN", "10:00", "13:00");
        template(store2, "Ca nơi khác", "MAIN", "08:00", "16:00");
        assertThat(get("/v1/me/availability", staff(vy)).body().get("templates")).as("ca dưới 4 tiếng không đăng ký được, không lộ định mức")
                .isEqualTo(List.of(Map.of("name", "Sáng", "start", "06:45", "end", "14:45"), Map.of("name", "Tối", "start", "18:45", "end", "22:45")));
    }

    private String staff(Person person) {
        return user(person, "STAFF", store1);
    }

    private Reply send(Person person, Map<?, ?>... days) {
        return put("/v1/me/availability", staff(person), body(days));
    }

    private static Map<String, Object> body(Map<?, ?>... days) {
        return Map.of("weekStart", NEXT, "days", Arrays.asList(days));
    }

    private static Map<String, Object> free(LocalDate date, String start, String end) {
        return Map.of("date", date, "start", start, "end", end);
    }

    private void template(UUID branch, String name, String kind, String start, String end) {
        db.sql("""
                INSERT INTO shift_template (id, branch_id, name, kind, start_time, end_time, headcount_weekday, headcount_weekend)
                VALUES (?, ?, ?, ?, ?::time, ?::time, ?, ?)""")
                .params(UUID.randomUUID(), branch, name, kind, start, end, kind.equals("MAIN") ? 1 : null, kind.equals("MAIN") ? 1 : null).update();
    }

    private UUID idOf(String name) {
        return db.sql("SELECT id FROM shift_template WHERE branch_id = ? AND name = ?").params(store1, name).query(UUID.class).single();
    }
}
