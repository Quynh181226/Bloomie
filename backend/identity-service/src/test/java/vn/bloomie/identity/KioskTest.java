package vn.bloomie.identity;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** Máy quầy và mã PIN: FR-SYS-05, 06, 10, 11, 16 (D-044, D-078). */
class KioskTest extends ApiTest {

    @Test
    void managerRegistersATerminalAtTheirOwnBranchOnly() {
        var manager = tokenOf(person("MANAGER", store1));
        var here = register(manager, store1);
        assertThat(here.status()).isEqualTo(201);
        assertThat(register(manager, store2).status()).isEqualTo(403);
        assertThat(register(tokenOf(person("STAFF", store1)), store1).status()).isEqualTo(403);
        assertThat(register(tokenOf(person("OWNER", store1)), store2).status()).isEqualTo(201);
        assertThat(register(tokenOf(person("OWNER", store1)), UUID.randomUUID()).status()).isEqualTo(404);

        assertThat(db.sql("SELECT device_token_hash FROM store_terminal WHERE id = ?::uuid").param(here.text("terminalId"))
                .query(String.class).single()).isNotEqualTo(here.text("deviceToken"));
        assertThat(auditCount(UUID.fromString(here.text("terminalId")), "REGISTER")).isEqualTo(1);
    }

    @Test
    void registeredTerminalKnowsWhereItStands() {
        var device = terminalAt(store1);
        var info = call(HttpMethod.GET, "/v1/kiosk/terminal", exchange(device), null);
        assertThat(info.status()).isEqualTo(200);
        assertThat(info.body()).containsEntry("name", "Máy quầy 01").containsEntry("branchId", store1.toString())
                .containsEntry("branchName", "Cửa hàng 1").containsEntry("branchKind", "STORE").containsEntry("canClockIn", true).containsEntry("takePhoto", true);
    }

    @Test
    void clockingInShowsTheRoleAndNeedsAMachineThatAllowsIt() {
        var device = exchange(terminalAt(store1));
        var vy = pin(device, newPin(person("STAFF", store1)), "ATTENDANCE");
        assertThat(vy.body()).containsEntry("role", "STAFF");
        assertThat(claims(vy.text("kioskSessionToken"))).contains("\"purpose\":\"ATTENDANCE\"");
        assertThat(pin(device, newPin(person("MANAGER", store1)), "ATTENDANCE").body()).containsEntry("role", "MANAGER");
        assertThat(pin(device, newPin(person("MANAGER", store2)), "ATTENDANCE").body()).as("quản lý nơi khác sang làm thay")
                .containsEntry("role", "MANAGER");

        var noClock = post("/v1/terminals", tokenOf(person("OWNER", store1)), Map.of("branchId", store1, "name", "Máy 02", "canClockIn", false));
        var refused = pin(exchange(noClock.text("deviceToken")), newPin(person("STAFF", store1)), "ATTENDANCE");
        assertThat(refused.status()).isEqualTo(403);
        assertThat(refused.body()).containsEntry("code", "NO_CLOCK_IN");
    }

    @Test
    void theCounterReadsOnlyTheAttendanceRules() {
        var owner = tokenOf(person("OWNER", store1));
        var device = exchange(terminalAt(store1));
        var kiosk = pin(device, newPin(person("STAFF", store1)), "ATTENDANCE").text("kioskSessionToken");
        try {
            assertThat(call(HttpMethod.PATCH, "/v1/settings", owner, Map.of("values", Map.of("lateGraceMin", 7, "takePhoto", false))).status())
                    .isEqualTo(204);
            var rules = call(HttpMethod.GET, "/v1/attendance-rules", kiosk, null);
            assertThat(rules.status()).isEqualTo(200);
            assertThat(rules.body()).containsExactlyInAnyOrderEntriesOf(Map.of("lateGraceMin", 7, "earlyMin", 30, "lateCount", 3,
                    "photoDays", 60, "takePhoto", false));
            assertThat(call(HttpMethod.GET, "/v1/kiosk/terminal", device, null).body()).containsEntry("takePhoto", false);
        } finally {
            call(HttpMethod.PATCH, "/v1/settings", owner, Map.of("values", Map.of("lateGraceMin", 5, "takePhoto", true)));
        }
        assertThat(call(HttpMethod.GET, "/v1/settings", kiosk, null).status()).isEqualTo(403);
    }

    @Test
    void unknownOrRevokedDeviceTokenOpensNothing() {
        assertThat(exchangeReply("bịa").status()).isEqualTo(401);
        var owner = tokenOf(person("OWNER", store1));
        var terminal = register(owner, store1);
        assertThat(exchangeReply(terminal.text("deviceToken")).status()).isEqualTo(200);
        assertThat(post("/v1/terminals/" + terminal.text("terminalId") + "/revoke", tokenOf(person("MANAGER", store2)), null).status())
                .isEqualTo(403);
        assertThat(post("/v1/terminals/" + terminal.text("terminalId") + "/revoke", owner, null).status()).isEqualTo(204);
        assertThat(exchangeReply(terminal.text("deviceToken")).status()).isEqualTo(401);
    }

    @Test
    void pinAloneIdentifiesThePerson() {
        var vy = person("STAFF", store1);
        var pin = newPin(vy);
        var device = exchange(terminalAt(store1));
        var session = pin(device, pin, "SELL");
        assertThat(session.status()).isEqualTo(200);
        assertThat(session.body()).containsEntry("employeeId", vy.employeeId().toString())
                .containsEntry("name", "Phạm Thảo Vy").containsKeys("employeeCode", "expiresAt").doesNotContainKey("approvalToken");
        assertThat(claims(session.text("kioskSessionToken")))
                .contains("\"token_use\":\"kiosk\"", "\"branch_id\":\"" + store1 + "\"", "\"purpose\":\"SELL\"",
                        "\"roles\":{\"STAFF\":[\"" + store1 + "\"]}");
    }

    @Test
    void wrongPinIsNeverALockForOtherPeople() {
        var pin = newPin(person("STAFF", store1));
        var device = exchange(terminalAt(store1));
        for (var i = 0; i < 6; i++) {
            var wrong = pin(device, unusedPin(), "SELL");
            assertThat(wrong.status()).isEqualTo(401);
            assertThat(wrong.body()).containsEntry("code", "PIN_WRONG")
                    .containsEntry("detail", "Mã chưa đúng, bạn nhập lại nhé.").doesNotContainKey("attemptsLeft");
        }
        assertThat(pin(device, pin, "SELL").status()).isEqualTo(200);
    }

    @Test
    void scriptedGuessingIsSlowedPerTerminal() {
        var pin = newPin(person("STAFF", store1));
        var device = exchange(terminalAt(store1));
        for (var i = 0; i < 10; i++) assertThat(pin(device, unusedPin(), "SELL").status()).isEqualTo(401);
        assertThat(pin(device, unusedPin(), "SELL").body()).containsEntry("code", "TOO_MANY_REQUESTS");
        assertThat(pin(exchange(terminalAt(store1)), pin, "SELL").status()).as("máy khác không ảnh hưởng").isEqualTo(200);
        clock.ahead = Duration.ofSeconds(61);
        var again = exchange(terminalAt(store1));
        assertThat(pin(again, pin, "SELL").status()).isEqualTo(200);
    }

    @Test
    void newPinReplacesTheOldOneAndNeedsThePassword() {
        var vy = person("STAFF", store1);
        var first = newPin(vy);
        assertThat(post("/v1/me/pin", tokenOf(vy), Map.of("password", "sai-mat-khau")).status()).isEqualTo(401);
        var second = newPin(vy);
        var device = exchange(terminalAt(store1));
        if (!first.equals(second)) assertThat(pin(device, first, "SELL").status()).isEqualTo(401);
        assertThat(pin(device, second, "SELL").status()).isEqualTo(200);
        assertThat(db.sql("SELECT pin_hmac FROM employee WHERE id = ?").param(vy.employeeId()).query(String.class).single())
                .hasSize(64).doesNotContain(second);
    }

    @Test
    void managerIssuesPinsForStaffButNotForManagersOrTheOwner() {
        var manager = person("MANAGER", store1);
        var token = tokenOf(manager);
        var staff = person("STAFF", store1);
        var issued = post("/v1/employees/" + staff.employeeId() + "/pin", token, null);
        assertThat(issued.status()).isEqualTo(200);
        assertThat(pin(exchange(terminalAt(store1)), issued.text("pin"), "SELL").status()).isEqualTo(200);
        assertThat(auditCount(staff.employeeId(), "PIN_ISSUED")).isEqualTo(1);

        assertThat(post("/v1/employees/" + person("STAFF", store2).employeeId() + "/pin", token, null).status()).isEqualTo(403);
        // Cầm PIN của Chủ là duyệt được thay Chủ.
        var owner = person("OWNER", store1);
        assertThat(post("/v1/employees/" + owner.employeeId() + "/pin", token, null).status()).isEqualTo(403);
        assertThat(post("/v1/employees/" + manager.employeeId() + "/pin", tokenOf(owner), null).status()).isEqualTo(200);
        assertThat(post("/v1/employees/" + UUID.randomUUID() + "/pin", tokenOf(owner), null).status()).isEqualTo(404);
    }

    @Test
    void onlyAManagerOfThisBranchOrTheOwnerCanApprove() {
        var device = exchange(terminalAt(store1));
        for (var approver : new Person[] {person("MANAGER", store1), person("OWNER", store2)}) {
            var reply = pin(device, newPin(approver), "MANAGER_APPROVAL");
            assertThat(reply.status()).isEqualTo(200);
            assertThat(reply.body()).doesNotContainKey("kioskSessionToken");
            assertThat(claims(reply.text("approvalToken"))).contains("\"token_use\":\"approval\"", "\"jti\":");
            assertThat(call(HttpMethod.GET, "/v1/me", reply.text("approvalToken"), null).status()).as("không phải phiên").isEqualTo(401);
        }
        assertThat(pin(device, newPin(person("MANAGER", store2)), "MANAGER_APPROVAL").status()).isEqualTo(403);
        assertThat(pin(device, newPin(person("STAFF", store1)), "MANAGER_APPROVAL").status()).isEqualTo(403);
    }

    @Test
    void warehouseHasNoSalesCounter() {
        var pin = newPin(person("STAFF", warehouse));
        var device = exchange(terminalAt(warehouse));
        assertThat(pin(device, pin, "SELL").body()).containsEntry("code", "NO_SALES_COUNTER");
        assertThat(pin(device, pin, "TASKS").status()).isEqualTo(200);
    }

    @Test
    void ownerWithoutAStaffRoleDoesNotSell() {
        assertThat(pin(exchange(terminalAt(store1)), newPin(person("OWNER", store1)), "SELL").status()).isEqualTo(403);
    }

    @Test
    void peopleWhoLeftCannotUseTheirPin() {
        var gone = person("STAFF", store1);
        var pin = newPin(gone);
        db.sql("UPDATE employee SET status = 'left' WHERE id = ?").param(gone.employeeId()).update();
        assertThat(pin(exchange(terminalAt(store1)), pin, "SELL").status()).isEqualTo(401);
    }

    @Test
    void kioskSessionRenewsWhileInUseAndDiesWhenIdle() {
        var session = pin(exchange(terminalAt(store1)), newPin(person("STAFF", store1)), "SELL").text("kioskSessionToken");
        clock.ahead = Duration.ofMinutes(14);
        var renewed = post("/v1/kiosk/pin-sessions/renew", session, null);
        assertThat(renewed.status()).isEqualTo(200);
        clock.ahead = Duration.ofMinutes(16);
        assertThat(post("/v1/kiosk/pin-sessions/renew", session, null).status()).as("15 phút không thao tác").isEqualTo(401);
        assertThat(post("/v1/kiosk/pin-sessions/renew", renewed.text("kioskSessionToken"), null).status()).isEqualTo(200);
    }

    @Test
    void revokingATerminalStopsItsSessions() {
        var owner = tokenOf(person("OWNER", store1));
        var terminal = register(owner, store1);
        var session = pin(exchange(terminal.text("deviceToken")), newPin(person("STAFF", store1)), "SELL").text("kioskSessionToken");
        post("/v1/terminals/" + terminal.text("terminalId") + "/revoke", owner, null);
        assertThat(post("/v1/kiosk/pin-sessions/renew", session, null).status()).isEqualTo(401);
    }

    @Test
    void userKioskAndDeviceTokensAreNotInterchangeable() {
        var vy = person("STAFF", store1);
        var device = exchange(terminalAt(store1));
        var kiosk = pin(device, newPin(vy), "SELL").text("kioskSessionToken");
        assertThat(call(HttpMethod.GET, "/v1/me", kiosk, null).status()).isEqualTo(403);
        assertThat(call(HttpMethod.GET, "/v1/me", device, null).status()).isEqualTo(403);
        assertThat(pin(tokenOf(vy), "123456", "SELL").status()).as("trình duyệt thường không nhập PIN được").isEqualTo(403);
        assertThat(pin(null, "123456", "SELL").status()).isEqualTo(401);
        var managerAtKiosk = pin(device, newPin(person("MANAGER", store1)), "SELL").text("kioskSessionToken");
        assertThat(register(managerAtKiosk, store1).status()).as("phiên PIN không có quyền quản trị").isEqualTo(403);
    }

    @Test
    void publishesOnlyThePublicKey() {
        var keys = call(HttpMethod.GET, "/internal/v1/jwks", (String) null, null);
        assertThat(keys.status()).isEqualTo(200);
        var key = ((java.util.List<?>) keys.body().get("keys")).getFirst();
        assertThat(((Map<?, ?>) key).keySet()).isEqualTo(java.util.Set.of("kty", "e", "n", "kid"));
    }

    private Reply register(String token, UUID branch) {
        return post("/v1/terminals", token, Map.of("branchId", branch, "name", "Máy quầy 01"));
    }

    private String terminalAt(UUID branch) {
        return register(tokenOf(person("OWNER", store1)), branch).text("deviceToken");
    }

    /** Gateway đổi token thiết bị lấy token ngắn hạn như thế này. */
    private Reply exchangeReply(String deviceToken) {
        var headers = new HttpHeaders();
        headers.set("X-Device-Token", deviceToken.replaceAll("[^\\x20-\\x7e]", "x"));
        return call(HttpMethod.POST, "/internal/v1/device-sessions", headers, null);
    }

    private String exchange(String deviceToken) {
        return exchangeReply(deviceToken).text("token");
    }

    private Reply pin(String token, String pin, String purpose) {
        return post("/v1/kiosk/pin-sessions", token, Map.of("pin", pin, "purpose", purpose));
    }

    private String newPin(Person person) {
        var reply = post("/v1/me/pin", tokenOf(person), Map.of("password", PASSWORD));
        assertThat(reply.status()).isEqualTo(200);
        assertThat(reply.text("pin")).matches("\\d{6}");
        return reply.text("pin");
    }

    /** Một mã chắc chắn chưa cấp cho ai: mã vừa bị thay. */
    private String unusedPin() {
        var someone = person("STAFF", store2);
        var old = newPin(someone);
        newPin(someone);
        return old;
    }

    private long auditCount(UUID entity, String action) {
        return db.sql("SELECT count(*) FROM audit_log WHERE entity_id = ? AND action = ? AND actor_id IS NOT NULL")
                .params(entity, action).query(Long.class).single();
    }

    private static String claims(String jwt) {
        return new String(Base64.getUrlDecoder().decode(jwt.split("\\.")[1]), StandardCharsets.UTF_8);
    }
}
