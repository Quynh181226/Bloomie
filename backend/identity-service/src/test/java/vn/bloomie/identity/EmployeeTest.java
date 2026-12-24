package vn.bloomie.identity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-HR-01, D-080: hồ sơ nhân viên, tài khoản và mã PIN (W-70). */
class EmployeeTest extends ApiTest {

    // ───────── Thêm người ─────────

    @Test
    void managerAddsStaffWhoCanWorkAtOnce() {
        var manager = person("MANAGER", store1);
        var form = form("Mai Phương Thảo", "STAFF", store1);
        var added = post("/v1/employees", tokenOf(manager), form);

        assertThat(added.status()).isEqualTo(201);
        assertThat(employee(added)).containsEntry("fullName", "Mai Phương Thảo").containsEntry("role", "STAFF")
                .containsEntry("branchId", store1.toString()).containsEntry("branchName", "Cửa hàng 1")
                .containsEntry("employmentType", "PART_TIME").containsEntry("startDate", "2026-12-28")
                .containsEntry("status", "ACTIVE");
        assertThat((String) employee(added).get("code")).matches("NV\\d{3,}");
        assertThat(added.text("pin")).matches("\\d{6}");
        assertThat(enterPin(register(manager), added.text("pin")).body()).containsEntry("name", "Mai Phương Thảo");
        assertThat(audited(employee(added).get("id"), "EMPLOYEE_CREATED")).isEqualTo(1);
    }

    @Test
    void codesGoUpOneByOneEvenWhenTwoPeopleSaveTogether() throws Exception {
        var token = tokenOf(person("OWNER", store1));
        try (var pool = Executors.newFixedThreadPool(4)) {
            var numbers = pool.invokeAll(IntStream.range(0, 4).<java.util.concurrent.Callable<Integer>>mapToObj(i -> () ->
                    number(post("/v1/employees", token, form("Người " + i, "STAFF", store1)))).toList()).stream()
                    .map(f -> {
                        try {
                            return f.get();
                        } catch (Exception e) {
                            throw new IllegalStateException(e);
                        }
                    }).sorted().toList();
            var first = numbers.getFirst();
            assertThat(numbers).containsExactly(first, first + 1, first + 2, first + 3);
        }
    }

    @Test
    void newPersonMustReplaceTheTemporaryPasswordBeforeAnythingElse() {
        var owner = person("OWNER", store1);
        var form = form("Mai Phương Thảo", "MANAGER", store1);
        var temporary = post("/v1/employees", tokenOf(owner), form).text("temporaryPassword");

        var first = login((String) form.get("phone"), temporary);
        assertThat(first.status()).isEqualTo(200);
        var token = first.text("accessToken");
        assertThat(call(HttpMethod.GET, "/v1/me", token, null).body()).containsEntry("mustSetPassword", true);
        assertThat(listStatus(token)).isEqualTo(403);
        assertThat(post("/v1/me/pin", token, Map.of("password", temporary)).status()).isEqualTo(403);
        assertThat(change(token, temporary, temporary).body()).containsEntry("code", "PASSWORD_UNCHANGED");

        var ready = change(token, temporary, "matkhaucuathao1");
        assertThat(ready.status()).isEqualTo(200);
        assertThat(call(HttpMethod.GET, "/v1/me", ready.text("accessToken"), null).body()).containsEntry("mustSetPassword", false);
        assertThat(listStatus(ready.text("accessToken"))).isEqualTo(200);
    }

    @Test
    void managerOnlyAddsStaffAtTheirOwnPlace() {
        var token = tokenOf(person("MANAGER", store1));
        for (var form : List.of(form("A", "MANAGER", store1), form("A", "OWNER", store1), form("A", "STAFF", store2))) {
            assertThat(post("/v1/employees", token, form).status()).isEqualTo(403);
            assertThat(db.sql("SELECT count(*) FROM app_user WHERE phone = ?").param(form.get("phone")).query(Integer.class).single()).isZero();
        }
        assertThat(post("/v1/employees", tokenOf(person("STAFF", store1)), form("A", "STAFF", store1)).status()).isEqualTo(403);
        assertThat(post("/v1/employees", tokenOf(person("OWNER", store1)), form("A", "STAFF", UUID.randomUUID())).status()).isEqualTo(404);
    }

    @Test
    void refusesMissingOrTakenDetails() {
        var token = tokenOf(person("OWNER", store1));
        var vy = person("STAFF", store1);
        for (var field : List.of("fullName", "phone", "email", "role", "branchId", "employmentType", "startDate")) {
            var form = form("A", "STAFF", store1);
            form.remove(field);
            assertThat(post("/v1/employees", token, form).status()).as(field).isEqualTo(400);
        }
        assertThat(add(token, "phone", "12345").body()).containsEntry("code", "PHONE_INVALID");
        assertThat(add(token, "phone", vy.phone()).body()).containsEntry("code", "PHONE_TAKEN");
        assertThat(add(token, "phone", "+84 " + vy.phone().substring(1)).body()).containsEntry("code", "PHONE_TAKEN");
        assertThat(add(token, "email", vy.email().toUpperCase()).body()).containsEntry("code", "EMAIL_TAKEN");
        assertThat(add(token, "fullName", "   ").status()).isEqualTo(400);
    }

    // ───────── Xem danh sách ─────────

    @Test
    void ownerSeesEveryoneAndManagerSeesOnlyTheirPlace() {
        var owner = person("OWNER", store1);
        var manager = person("MANAGER", store1);
        var vy = person("STAFF", store1);
        var thao = person("STAFF", store2);

        assertThat(ids(tokenOf(owner))).containsExactlyInAnyOrder(owner.employeeId(), manager.employeeId(), vy.employeeId(), thao.employeeId());
        assertThat(ids(tokenOf(manager))).containsExactlyInAnyOrder(manager.employeeId(), vy.employeeId());
        assertThat(listStatus(tokenOf(vy))).isEqualTo(403);
        assertThat(list(tokenOf(owner)).toString()).doesNotContainIgnoringCase("rate").doesNotContainIgnoringCase("salary")
                .doesNotContainIgnoringCase("password").doesNotContainIgnoringCase("pin");
    }

    // ───────── Sửa ─────────

    @Test
    void managerEditsContactAndTypeButNotRoleOrPlace() {
        var token = tokenOf(person("MANAGER", store1));
        var vy = person("STAFF", store1);
        var phone = newPhone();
        assertThat(edit(token, vy, change(phone, newEmail(), "PART_TIME", "STAFF", store1)).status()).isEqualTo(204);
        assertThat(login(phone, PASSWORD).status()).isEqualTo(200);
        assertThat(audited(vy.employeeId(), "EMPLOYEE_UPDATED")).isEqualTo(1);

        assertThat(edit(token, vy, change(phone, newEmail(), "PART_TIME", "MANAGER", store1)).status()).isEqualTo(403);
        assertThat(edit(token, vy, change(phone, newEmail(), "PART_TIME", "STAFF", store2)).status()).isEqualTo(403);
        assertThat(edit(token, person("STAFF", store2), change(newPhone(), newEmail(), "PART_TIME", "STAFF", store2)).status()).isEqualTo(403);
        assertThat(edit(token, person("MANAGER", store1), change(newPhone(), newEmail(), "FULL_TIME", "MANAGER", store1)).status()).isEqualTo(403);
    }

    /** Gõ nhầm "Hà" thành "Hạ" lúc thêm người thì Quản lý sửa lại được. */
    @Test
    void managerCorrectsAMistypedName() {
        var token = tokenOf(person("MANAGER", store1));
        var ha = person("STAFF", store1);
        var change = new HashMap<>(change(ha.phone(), ha.email(), "FULL_TIME", "STAFF", store1));
        change.put("fullName", "  Trần Thu Hà ");
        assertThat(edit(token, ha, change).status()).isEqualTo(204);
        assertThat(nameOf(ha)).isEqualTo("Trần Thu Hà");
        assertThat(db.sql("SELECT new_value ->> 'fullName' FROM audit_log WHERE entity_id = ? AND action = 'EMPLOYEE_UPDATED'")
                .param(ha.employeeId()).query(String.class).single()).isEqualTo("Trần Thu Hà");

        change.put("fullName", "   ");
        assertThat(edit(token, ha, change).status()).isEqualTo(400);
        assertThat(nameOf(ha)).isEqualTo("Trần Thu Hà");
    }

    @Test
    void ownerMovesAndPromotes() {
        var owner = person("OWNER", store1);
        var vy = person("STAFF", store1);
        var session = login(vy.phone(), PASSWORD);
        assertThat(edit(tokenOf(owner), vy, change(vy.phone(), vy.email(), "FULL_TIME", "MANAGER", store2)).status()).isEqualTo(204);

        assertThat(post("/v1/auth/refresh", null, Map.of("refreshToken", session.text("refreshToken"))).status()).isEqualTo(401);
        assertThat(ids(tokenOf(vy))).containsExactly(vy.employeeId());
        assertThat(list(tokenOf(vy)).getFirst()).containsEntry("role", "MANAGER").containsEntry("branchId", store2.toString());
    }

    @Test
    void peopleWithSeveralRolesKeepThemAll() {
        var token = tokenOf(person("OWNER", store1));
        var vy = person("STAFF", store1, store2);
        assertThat(edit(token, vy, change(newPhone(), vy.email(), "FULL_TIME", "STAFF", store1)).status()).isEqualTo(204);
        assertThat(edit(token, vy, change(vy.phone(), vy.email(), "FULL_TIME", "MANAGER", store1)).body())
                .containsEntry("code", "SEVERAL_ROLES");
        assertThat(db.sql("SELECT count(*) FROM user_role WHERE user_id = ?").param(vy.userId()).query(Integer.class).single()).isEqualTo(2);
    }

    @Test
    void editRefusesTakenPhoneAndEmail() {
        var token = tokenOf(person("OWNER", store1));
        var vy = person("STAFF", store1);
        var mai = person("STAFF", store1);
        assertThat(edit(token, vy, change(mai.phone(), vy.email(), "FULL_TIME", "STAFF", store1)).body()).containsEntry("code", "PHONE_TAKEN");
        assertThat(edit(token, vy, change(vy.phone(), mai.email(), "FULL_TIME", "STAFF", store1)).body()).containsEntry("code", "EMAIL_TAKEN");
    }

    // ───────── Nghỉ việc, đặt lại mật khẩu ─────────

    @Test
    void leavingLocksAccountAndPinButKeepsTheRecord() {
        var manager = person("MANAGER", store1);
        var vy = person("STAFF", store1);
        var device = register(manager);
        var pin = post("/v1/me/pin", tokenOf(vy), Map.of("password", PASSWORD)).text("pin");
        var session = login(vy.phone(), PASSWORD);
        assertThat(enterPin(device, pin).status()).isEqualTo(200);

        var token = tokenOf(manager);
        assertThat(leave(token, vy, "2025-12-31").body()).containsEntry("code", "END_BEFORE_START");
        assertThat(leave(token, vy, "2026-12-31").status()).isEqualTo(204);

        assertThat(login(vy.phone(), PASSWORD).body()).containsEntry("code", "ACCOUNT_DISABLED");
        assertThat(post("/v1/auth/refresh", null, Map.of("refreshToken", session.text("refreshToken"))).status()).isEqualTo(401);
        assertThat(enterPin(device, pin).status()).isEqualTo(401);
        assertThat(list(token)).anySatisfy(e -> assertThat(e).containsEntry("id", vy.employeeId().toString())
                .containsEntry("status", "INACTIVE").containsEntry("endDate", "2026-12-31"));
        assertThat(audited(vy.employeeId(), "EMPLOYEE_LEFT")).isEqualTo(1);
        assertThat(leave(token, vy, "2026-12-31").status()).isEqualTo(404);
        assertThat(edit(token, vy, change(vy.phone(), vy.email(), "FULL_TIME", "STAFF", store1)).status()).isEqualTo(404);
    }

    @Test
    void nobodyEndsTheirOwnJobAndManagersCannotEndAnotherManagers() {
        var owner = person("OWNER", store1);
        assertThat(leave(tokenOf(owner), owner, "2026-12-31").body()).containsEntry("code", "NOT_YOURSELF");
        assertThat(leave(tokenOf(person("MANAGER", store1)), person("MANAGER", store1), "2026-12-31").status()).isEqualTo(403);
        assertThat(leave(tokenOf(person("MANAGER", store1)), person("STAFF", store2), "2026-12-31").status()).isEqualTo(403);
        assertThat(login(owner.phone(), PASSWORD).status()).isEqualTo(200);
    }

    @Test
    void ownerResetsAPasswordAndTheOldOneStopsWorking() {
        var owner = person("OWNER", store1);
        var vy = person("STAFF", store1);
        var session = login(vy.phone(), PASSWORD);
        var path = "/v1/employees/" + vy.employeeId() + "/password";
        // DOC-16 dòng 1: Quản lý không sửa tài khoản. Nhân viên quên mật khẩu thì tự lấy mã qua email (D-072).
        assertThat(post(path, tokenOf(person("MANAGER", store1)), null).status()).isEqualTo(403);

        var temporary = post(path, tokenOf(owner), null).text("temporaryPassword");
        assertThat(login(vy.phone(), PASSWORD).status()).isEqualTo(401);
        assertThat(post("/v1/auth/refresh", null, Map.of("refreshToken", session.text("refreshToken"))).status()).isEqualTo(401);
        var token = login(vy.phone(), temporary).text("accessToken");
        assertThat(call(HttpMethod.GET, "/v1/me", token, null).body()).containsEntry("mustSetPassword", true);
        assertThat(audited(vy.employeeId(), "PASSWORD_RESET")).isEqualTo(1);
        assertThat(db.sql("SELECT coalesce(string_agg(coalesce(old_value::text, '') || coalesce(new_value::text, ''), ''), '') FROM audit_log")
                .query(String.class).single()).doesNotContain(temporary);
    }

    @Test
    void anotherBusinessIsInvisible() {
        var vy = person("STAFF", store1);
        freshBusiness();
        var stranger = tokenOf(person("OWNER", store1));
        assertThat(ids(stranger)).doesNotContain(vy.employeeId());
        assertThat(edit(stranger, vy, change(vy.phone(), vy.email(), "FULL_TIME", "STAFF", store1)).status()).isEqualTo(404);
        assertThat(leave(stranger, vy, "2026-12-31").status()).isEqualTo(404);
        assertThat(post("/v1/employees/" + vy.employeeId() + "/password", stranger, null).status()).isEqualTo(404);
    }

    // ───────── Phụ ─────────

    private Map<String, Object> form(String name, String role, UUID branch) {
        return new HashMap<>(Map.of("fullName", name, "phone", newPhone(), "email", newEmail(), "role", role,
                "branchId", branch, "employmentType", "PART_TIME", "startDate", "2026-12-28"));
    }

    private Reply add(String token, String field, String value) {
        var form = form("A", "STAFF", store1);
        form.put(field, value);
        return post("/v1/employees", token, form);
    }

    private static Map<String, Object> change(String phone, String email, String type, String role, UUID branch) {
        return Map.of("fullName", "Phạm Thảo Vy", "phone", phone, "email", email, "employmentType", type, "role", role, "branchId", branch);
    }

    private String nameOf(Person who) {
        return db.sql("SELECT full_name FROM employee WHERE id = ?").param(who.employeeId()).query(String.class).single();
    }

    private Reply edit(String token, Person who, Map<String, Object> change) {
        return call(HttpMethod.PUT, "/v1/employees/" + who.employeeId(), token, change);
    }

    private Reply leave(String token, Person who, String lastDay) {
        return post("/v1/employees/" + who.employeeId() + "/leave", token, Map.of("lastDay", lastDay));
    }

    private Reply change(String token, String current, String next) {
        return call(HttpMethod.PUT, "/v1/me/password", token, Map.of("currentPassword", current, "newPassword", next, "client", "ADMIN_WEB"));
    }

    private String register(Person manager) {
        return post("/v1/terminals", tokenOf(manager), Map.of("branchId", store1, "name", "Quầy 01")).text("deviceToken");
    }

    /** Gateway đổi token thiết bị lấy token ngắn hạn rồi mới chuyển vào đây, xem KioskTest. */
    private Reply enterPin(String device, String pin) {
        var headers = new HttpHeaders();
        headers.set("X-Device-Token", device);
        var token = call(HttpMethod.POST, "/internal/v1/device-sessions", headers, null).text("token");
        return post("/v1/kiosk/pin-sessions", token, Map.of("pin", pin, "purpose", "SELL"));
    }

    private List<Map<String, Object>> list(String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return http.exchange("/v1/employees", HttpMethod.GET, new HttpEntity<>(headers),
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}).getBody();
    }

    private int listStatus(String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return http.exchange("/v1/employees", HttpMethod.GET, new HttpEntity<>(headers), String.class).getStatusCode().value();
    }

    private List<UUID> ids(String token) {
        return list(token).stream().map(e -> UUID.fromString((String) e.get("id"))).toList();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> employee(Reply reply) {
        return (Map<String, Object>) reply.body().get("employee");
    }

    private static int number(Reply reply) {
        return Integer.parseInt(((String) employee(reply).get("code")).substring(2));
    }

    private int audited(Object id, String action) {
        return db.sql("SELECT count(*) FROM audit_log WHERE entity_id = ? AND action = ?")
                .params(UUID.fromString(id.toString()), action).query(Integer.class).single();
    }

    private static String newPhone() {
        return "0" + ThreadLocalRandom.current().nextInt(100_000_000, 1_000_000_000);
    }

    private static String newEmail() {
        return "moi" + ThreadLocalRandom.current().nextLong(Long.MAX_VALUE) + "@bloomie.example";
    }
}
