package vn.bloomie.identity;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-SYS-03 (FR-SYS-10, FR-SYS-12, FR-SYS-13), W-98 và W-99. */
class SettingsTest extends ApiTest {

    @Test
    void newBusinessStartsWithTheApprovedLevels() {
        var body = settings(tokenOf(person("OWNER", store1))).body();
        assertThat(values(body)).containsEntry("discountPct", 10).containsEntry("nearExpiryDays", 60)
                .containsEntry("receivingMinDays", 60).containsEntry("cashGap", 200_000).containsEntry("lateGraceMin", 5)
                .containsEntry("earlyMin", 30).containsEntry("lateCount", 3).containsEntry("gapCount", 3)
                .containsEntry("storeRefund", 0).containsEntry("storeExchange", 7).containsEntry("chargeFirstDelivery", false);
        assertThat(body).containsEntry("shopName", "Bloomie").containsEntry("holidays", List.of());
    }

    @Test
    void ownerChangesOneLevelAndTheLogKeepsOldAndNew() {
        var owner = person("OWNER", store1);
        var token = tokenOf(owner);
        assertThat(change(token, Map.of("values", Map.of("discountPct", 8, "cashGap", 200_000))).status()).isEqualTo(204);

        assertThat(values(settings(token).body())).containsEntry("discountPct", 8).containsEntry("nearExpiryDays", 60);
        // cashGap gửi lên nhưng không đổi nên không có trong nhật ký.
        assertThat(log("SETTINGS_CHANGED", owner)).containsExactly("{\"discountPct\": 10} {\"discountPct\": 8}");
    }

    @Test
    void savingNothingNewWritesNoLog() {
        var owner = person("OWNER", store1);
        assertThat(change(tokenOf(owner), Map.of("values", Map.of("discountPct", 10), "shopName", "Bloomie")).status()).isEqualTo(204);
        assertThat(log("SETTINGS_CHANGED", owner)).isEmpty();
    }

    @Test
    void changesShopNameAndAddress() {
        var owner = person("OWNER", store1);
        var token = tokenOf(owner);
        assertThat(change(token, Map.of("shopName", " Bloomie 2 ", "addresses", Map.of(store2, "Số 34 đường Mẫu 2"))).status()).isEqualTo(204);
        var body = settings(token).body();
        assertThat(body).containsEntry("shopName", "Bloomie 2");
        assertThat(body.get("addresses")).isEqualTo(Map.of(store1.toString(), "", store2.toString(), "Số 34 đường Mẫu 2", warehouse.toString(), ""));
        assertThat(log("SETTINGS_CHANGED", owner).getFirst()).contains("Bloomie 2", "Số 34 đường Mẫu 2");

        assertThat(change(token, Map.of("shopName", " ")).status()).isEqualTo(422);
        assertThat(change(token, Map.of("addresses", Map.of(UUID.randomUUID(), "x"))).status()).isEqualTo(404);
    }

    @Test
    void refusesValuesOutOfRangeOrOfTheWrongKind() {
        var token = tokenOf(person("OWNER", store1));
        for (var bad : List.<Map<String, Object>>of(Map.of("discountPct", 101), Map.of("discountPct", "8"), Map.of("discountPct", 8.5),
                Map.of("takePhoto", 1), Map.of("khong-co", 1), Map.of("floatGap", 1_000_000),
                Map.of("storeRefund", 14), Map.of("webExchange", 3))) {
            assertThat(change(token, Map.of("values", bad)).body()).as("%s", bad).containsEntry("code", "SETTING_INVALID");
        }
        assertThat(values(settings(token).body())).containsEntry("discountPct", 10).containsEntry("floatGap", 50_000);
        assertThat(change(token, Map.of("values", Map.of("storeRefund", 14, "storeExchange", 14))).status()).isEqualTo(204);
    }

    @Test
    void onlyTheOwnerChangesSettings() {
        var manager = tokenOf(person("MANAGER", store1));
        var vy = tokenOf(person("STAFF", store1));
        // DOC-16 dòng 4: Quản lý chỉ xem ngưỡng, Nhân viên không xem.
        assertThat(settings(manager).status()).isEqualTo(200);
        assertThat(settings(vy).status()).isEqualTo(403);
        for (var token : List.of(manager, vy)) {
            assertThat(change(token, Map.of("values", Map.of("discountPct", 50))).status()).isEqualTo(403);
            assertThat(post("/v1/settings/holidays", token, holiday("Quốc khánh", "2027-09-01", "2027-09-02", 300)).status()).isEqualTo(403);
            assertThat(call(HttpMethod.GET, "/v1/role-assignments", token, null).status()).isEqualTo(403);
        }
        assertThat(values(settings(manager).body())).containsEntry("discountPct", 10);
    }

    @Test
    void keepsTheHolidayListInOrderAndAboveTheLegalRate() {
        var owner = person("OWNER", store1);
        var token = tokenOf(owner);
        var id = post("/v1/settings/holidays", token, holiday("Quốc khánh", "2027-09-01", "2027-09-02", 300)).text("id");
        assertThat(post("/v1/settings/holidays", token, holiday("Tết Dương lịch", "2027-01-01", "2027-01-01", 300)).status()).isEqualTo(201);

        assertThat(post("/v1/settings/holidays", token, holiday("Nghỉ bù", "2027-09-02", "2027-09-03", 300)).body()).containsEntry("code", "HOLIDAY_CLASH");
        assertThat(post("/v1/settings/holidays", token, holiday("Thấp", "2027-10-01", "2027-10-01", 299)).status()).isEqualTo(422);
        assertThat(post("/v1/settings/holidays", token, holiday("Ngược", "2027-10-02", "2027-10-01", 300)).status()).isEqualTo(422);

        assertThat(call(HttpMethod.PUT, "/v1/settings/holidays/" + id, token, holiday("Quốc khánh", "2027-09-02", "2027-09-03", 400)).status()).isEqualTo(204);
        assertThat(call(HttpMethod.PUT, "/v1/settings/holidays/" + UUID.randomUUID(), token, holiday("Lạ", "2027-10-01", "2027-10-01", 300)).status()).isEqualTo(404);
        assertThat(settings(token).body().get("holidays").toString())
                .containsSubsequence("Tết Dương lịch", "Quốc khánh", "2027-09-02", "2027-09-03", "400");
        assertThat(log("HOLIDAY_CHANGED", owner)).hasSize(3).last().asString().contains("300", "400");
    }

    @Test
    void listsTerminalsInUseOfThePlacesTheCallerManages() {
        var owner = tokenOf(person("OWNER", store1));
        var manager = tokenOf(person("MANAGER", store1));
        var mine = register(manager, store1, "Quầy 01");
        var other = register(owner, store2, "Quầy 02");
        assertThat(terminals(owner)).contains("Quầy 01", "Quầy 02", store2.toString(), "registeredAt");
        assertThat(terminals(manager)).contains("Quầy 01").doesNotContain("Quầy 02");
        assertThat(call(HttpMethod.GET, "/v1/terminals", tokenOf(person("STAFF", store1)), null).status()).isEqualTo(403);

        assertThat(post("/v1/terminals/" + mine + "/revoke", owner, null).status()).isEqualTo(204);
        assertThat(terminals(owner)).doesNotContain("Quầy 01").contains(other);
    }

    @Test
    void listsWhoHoldsWhichRoleWithoutPeopleWhoLeft() {
        var owner = person("OWNER", store1);
        var vy = person("STAFF", store1);
        grant(vy.userId(), "MANAGER", store2);
        var gone = person("STAFF", store1);
        db.sql("UPDATE app_user SET status = 'disabled' WHERE id = ?").param(gone.userId()).update();
        var list = list("/v1/role-assignments", tokenOf(owner));
        assertThat(list).contains(owner.userId().toString(), vy.userId().toString(), "role=MANAGER, branchId=" + store2,
                "role=STAFF, branchId=" + store1).doesNotContain(gone.userId().toString());
    }

    private Reply settings(String token) {
        return call(HttpMethod.GET, "/v1/settings", token, null);
    }

    private Reply change(String token, Map<String, Object> body) {
        return call(HttpMethod.PATCH, "/v1/settings", token, body);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> values(Map<String, Object> body) {
        return (Map<String, Object>) body.get("values");
    }

    private static Map<String, Object> holiday(String name, String from, String to, int rate) {
        return Map.of("name", name, "from", from, "to", to, "rate", rate);
    }

    private String register(String token, UUID place, String name) {
        return post("/v1/terminals", token, Map.of("branchId", place, "name", name)).text("terminalId");
    }

    private String terminals(String token) {
        return list("/v1/terminals", token);
    }

    private String list(String path, String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return String.valueOf(http.exchange(path, HttpMethod.GET, new HttpEntity<>(headers), List.class).getBody());
    }

    private List<String> log(String action, Person by) {
        return db.sql("SELECT coalesce(old_value::text, '') || ' ' || new_value::text FROM audit_log WHERE action = ? AND actor_id = ? ORDER BY id")
                .params(action, by.userId()).query(String.class).list();
    }
}
