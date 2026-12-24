package vn.bloomie.identity;

import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

/** US-SYS-01 AC1, AC2 và vòng đời phiên (NFR-07, ADR-005). */
class LoginTest extends ApiTest {
    private static final String WRONG = "sai-mat-khau-1";

    @Test
    void phoneOrEmailBothOpenTheSameAccount() {
        var owner = person("OWNER", store1);
        for (var login : List.of(owner.phone(), owner.email(), " " + owner.email().toUpperCase() + " ",
                owner.phone().substring(0, 4) + " " + owner.phone().substring(4),
                "+84" + owner.phone().substring(1))) {
            var reply = login(login, PASSWORD);
            assertThat(reply.status()).as(login).isEqualTo(200);
            assertThat(reply.body()).containsEntry("home", "W-01").containsEntry("expiresIn", 900);
            assertThat(call(HttpMethod.GET, "/v1/me", reply.text("accessToken"), null).body())
                    .containsEntry("id", owner.userId().toString());
        }
    }

    @Test
    void homeDependsOnRoleAndClient() {
        var staff = person("STAFF", store1);
        assertThat(login(staff.phone(), PASSWORD).body()).containsEntry("home", "W-02");
        assertThat(login(person("STAFF", warehouse).phone(), PASSWORD).body()).containsEntry("home", "W-40");
        assertThat(post("/v1/auth/login", null, Map.of("login", staff.phone(), "password", PASSWORD, "client", "STAFF_APP"))
                .body()).containsEntry("home", "M-01");
    }

    @Test
    void meTellsRolesPerPlace() {
        var person = person("MANAGER", store1);
        grant(person.userId(), "STAFF", store2);
        var me = call(HttpMethod.GET, "/v1/me", tokenOf(person), null).body();
        assertThat(me).containsEntry("name", "Phạm Thảo Vy").doesNotContainKeys("passwordHash", "pinHmac");
        assertThat(me.get("roles")).asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.LIST)
                .containsExactlyInAnyOrder(
                        Map.of("role", "MANAGER", "branchId", store1.toString(), "branchName", "Cửa hàng 1", "branchKind", "STORE"),
                        Map.of("role", "STAFF", "branchId", store2.toString(), "branchName", "Cửa hàng 2", "branchKind", "STORE"));
    }

    /** Service khác không đọc được bảng của identity, nên doanh nghiệp phải nằm trong token (ADR-004). */
    @Test
    void tokenNamesTheBusiness() {
        assertThat(claims(tokenOf(person("STAFF", store1)))).contains("\"store_id\":\"" + store + "\"");
    }

    /** Chủ chọn được mọi nơi; người khác chỉ nơi mình làm, nơi chính đứng đầu (FR-SYS-16). */
    @Test
    void meListsThePlacesToChooseFrom() {
        var manager = person("MANAGER", store2);
        grant(manager.userId(), "STAFF", store1);
        assertThat(places(manager)).containsExactly(
                Map.of("id", store2.toString(), "name", "Cửa hàng 2", "kind", "STORE"),
                Map.of("id", store1.toString(), "name", "Cửa hàng 1", "kind", "STORE"));

        var owner = person("OWNER", store1);
        db.sql("INSERT INTO branch VALUES (?, ?, 'Cửa hàng cũ', 'STORE', null, false)").params(UUID.randomUUID(), store).update();
        assertThat(places(owner)).extracting(place -> place.get("name"))
                .containsExactly("Cửa hàng 1", "Cửa hàng 2", "Kho tổng");
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> places(Person person) {
        return (List<Map<String, Object>>) call(HttpMethod.GET, "/v1/me", tokenOf(person), null).body().get("places");
    }

    @Test
    void fifthWrongPasswordLocksForFifteenMinutes() {
        var staff = person("STAFF", store1);
        for (var left = 4; left >= 1; left--) {
            var reply = login(staff.phone(), WRONG);
            assertThat(reply.status()).isEqualTo(401);
            assertThat(reply.body()).containsEntry("code", "WRONG_CREDENTIALS").containsEntry("attemptsLeft", left);
        }
        // Đổi sang email vẫn tính chung một tài khoản.
        var fifth = login(staff.email(), WRONG);
        assertThat(fifth.status()).isEqualTo(429);
        assertThat(fifth.body()).containsEntry("code", "ACCOUNT_LOCKED");
        assertThat(Instant.parse(fifth.text("lockedUntil"))).isCloseTo(Instant.now().plusSeconds(900), within(20, java.time.temporal.ChronoUnit.SECONDS));

        assertThat(login(staff.phone(), PASSWORD).status()).as("đúng mật khẩu nhưng đang khóa").isEqualTo(429);
        clock.ahead = Duration.ofMinutes(16);
        assertThat(login(staff.phone(), WRONG).body()).as("hết khóa thì đếm lại từ đầu").containsEntry("attemptsLeft", 4);
        assertThat(login(staff.phone(), PASSWORD).status()).isEqualTo(200);
    }

    @Test
    void aCorrectPasswordClearsEarlierMistakes() {
        var staff = person("STAFF", store1);
        for (var i = 0; i < 4; i++) login(staff.phone(), WRONG);
        assertThat(login(staff.phone(), PASSWORD).status()).isEqualTo(200);
        assertThat(login(staff.phone(), WRONG).body()).containsEntry("attemptsLeft", 4);
    }

    @Test
    void unknownAccountAnswersExactlyLikeAWrongPassword() {
        var unknown = "khong-co-" + UUID.randomUUID() + "@bloomie.example";
        for (var left = 4; left >= 1; left--) {
            assertThat(login(unknown, WRONG).body()).containsEntry("code", "WRONG_CREDENTIALS").containsEntry("attemptsLeft", left);
        }
        var fifth = login(unknown, WRONG);
        assertThat(fifth.status()).isEqualTo(429);
        assertThat(fifth.body()).containsEntry("code", "ACCOUNT_LOCKED").containsKey("lockedUntil");
    }

    @Test
    void guessingInParallelStillLocks() throws Exception {
        var staff = person("STAFF", store1);
        try (var pool = Executors.newFixedThreadPool(12)) {
            Callable<Reply> guess = () -> login(staff.phone(), WRONG);
            var replies = pool.invokeAll(java.util.Collections.nCopies(12, guess));
            var wrong = 0;
            for (var r : replies) if (r.get().status() == 401) wrong++;
            assertThat(wrong).isEqualTo(4);
        }
    }

    @Test
    void disabledAccountCannotSignInNorKeepItsSession() {
        var staff = person("STAFF", store1);
        var session = login(staff.phone(), PASSWORD);
        db.sql("UPDATE app_user SET status = 'disabled' WHERE id = ?").param(staff.userId()).update();
        assertThat(login(staff.phone(), PASSWORD).body()).containsEntry("code", "ACCOUNT_DISABLED");
        assertThat(login(staff.phone(), WRONG).body()).as("không lộ trạng thái khi sai mật khẩu")
                .containsEntry("code", "WRONG_CREDENTIALS");
        assertThat(refresh(session.text("refreshToken")).status()).isEqualTo(401);
    }

    @Test
    void refreshGivesANewPairAndRetiresTheOldOne() {
        var staff = person("STAFF", store1);
        var first = login(staff.phone(), PASSWORD);
        var second = refresh(first.text("refreshToken"));
        assertThat(second.status()).isEqualTo(200);
        assertThat(second.text("refreshToken")).isNotEqualTo(first.text("refreshToken"));
        assertThat(call(HttpMethod.GET, "/v1/me", second.text("accessToken"), null).status()).isEqualTo(200);

        // Mã cũ xuất hiện lại nghĩa là có người chép trộm: dừng cả phiên.
        assertThat(refresh(first.text("refreshToken")).status()).isEqualTo(401);
        assertThat(refresh(second.text("refreshToken")).status()).isEqualTo(401);
    }

    @Test
    void refreshPicksUpNewRoles() {
        var staff = person("STAFF", store1);
        var session = login(staff.phone(), PASSWORD);
        grant(staff.userId(), "MANAGER", store2);
        assertThat(claims(refresh(session.text("refreshToken")).text("accessToken")))
                .contains("\"MANAGER\":[\"" + store2 + "\"]");
    }

    @Test
    void adminSessionLastsEightHoursAndAppSessionThirtyDays() {
        var staff = person("STAFF", store1);
        var admin = login(staff.phone(), PASSWORD);
        var app = post("/v1/auth/login", null, Map.of("login", staff.phone(), "password", PASSWORD, "client", "STAFF_APP"));
        clock.ahead = Duration.ofHours(7);
        admin = refresh(admin.text("refreshToken"));
        assertThat(admin.status()).isEqualTo(200);
        clock.ahead = Duration.ofHours(8).plusMinutes(1);
        assertThat(refresh(admin.text("refreshToken")).status()).isEqualTo(401);
        clock.ahead = Duration.ofDays(29);
        app = refresh(app.text("refreshToken"));
        assertThat(app.status()).isEqualTo(200);
        clock.ahead = Duration.ofDays(30).plusMinutes(1);
        assertThat(refresh(app.text("refreshToken")).status()).isEqualTo(401);
    }

    @Test
    void accessTokenStopsAfterFifteenMinutes() {
        var token = tokenOf(person("STAFF", store1));
        assertThat(call(HttpMethod.GET, "/v1/me", token, null).status()).isEqualTo(200);
        clock.ahead = Duration.ofMinutes(16);
        assertThat(call(HttpMethod.GET, "/v1/me", token, null).status()).isEqualTo(401);
    }

    @Test
    void logoutEndsThatSessionOnly() {
        var staff = person("STAFF", store1);
        var here = login(staff.phone(), PASSWORD);
        var elsewhere = login(staff.phone(), PASSWORD);
        assertThat(post("/v1/auth/logout", null, Map.of("refreshToken", here.text("refreshToken"))).status()).isEqualTo(204);
        assertThat(refresh(here.text("refreshToken")).status()).isEqualTo(401);
        assertThat(refresh(elsewhere.text("refreshToken")).status()).isEqualTo(200);
    }

    @Test
    void secretsAreNeverStoredInTheClear() {
        var staff = person("STAFF", store1);
        var token = login(staff.phone(), PASSWORD).text("refreshToken");
        assertThat(db.sql("SELECT password_hash FROM app_user WHERE id = ?").param(staff.userId()).query(String.class).single())
                .startsWith("$argon2id$");
        assertThat(db.sql("SELECT token_hash FROM refresh_token WHERE user_id = ?").param(staff.userId()).query(String.class).single())
                .isNotEqualTo(token);
        assertThat(claims(tokenOf(staff))).doesNotContain(staff.phone(), staff.email());
    }

    @Test
    void incompleteRequestIsRefusedWithoutEchoingIt() {
        var reply = post("/v1/auth/login", null, Map.of("login", "0900000000", "password", "", "client", "ADMIN_WEB"));
        assertThat(reply.status()).isEqualTo(400);
        assertThat(reply.body()).containsEntry("code", "INVALID_REQUEST");
        assertThat(reply.body().toString()).doesNotContain("0900000000");
        assertThat(post("/v1/auth/login", null, Map.of("login", "a", "password", "b", "client", "TOASTER")).status()).isEqualTo(400);
    }

    private Reply refresh(String token) {
        return post("/v1/auth/refresh", null, Map.of("refreshToken", token));
    }

    private static String claims(String jwt) {
        return new String(Base64.getUrlDecoder().decode(jwt.split("\\.")[1]), java.nio.charset.StandardCharsets.UTF_8);
    }
}
