package vn.bloomie.identity;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-SYS-02 AC1, AC2 (FR-SYS-07, dòng 2 của DOC-16). */
class RoleAssignmentTest extends ApiTest {

    @Test
    void ownerGivesRolesPerPlaceAndTheOldSessionEnds() {
        var owner = person("OWNER", store1);
        var vy = person("STAFF", store1);
        var session = login(vy.phone(), PASSWORD);

        assertThat(assign(owner, vy, role("MANAGER", store1), role("STAFF", store2)).status()).isEqualTo(204);

        assertThat(post("/v1/auth/refresh", null, Map.of("refreshToken", session.text("refreshToken"))).status()).isEqualTo(401);
        assertThat(call(HttpMethod.GET, "/v1/me", tokenOf(vy), null).body().toString())
                .contains("role=MANAGER, branchId=" + store1, "role=STAFF, branchId=" + store2);
        var log = db.sql("SELECT old_value::text || new_value::text FROM audit_log WHERE entity_id = ? AND actor_id = ? AND action = 'ROLES_CHANGED'")
                .params(vy.userId(), owner.userId()).query(String.class).single();
        assertThat(log).contains("STAFF", "MANAGER", store1.toString(), store2.toString());
    }

    @Test
    void onlyTheOwnerAssignsRoles() {
        var vy = person("STAFF", store1);
        assertThat(assign(person("MANAGER", store1), vy, role("MANAGER", store1)).status()).isEqualTo(403);
        // D-080 chỉ cho Quản lý gán Nhân viên lúc thêm người mới, không cho đổi vai trò của người đã có.
        assertThat(assign(person("MANAGER", store1), vy, role("STAFF", store1)).status()).isEqualTo(403);
        assertThat(assign(vy, vy, role("OWNER", store1)).status()).isEqualTo(403);
        assertThat(login(vy.phone(), PASSWORD).body()).containsEntry("home", "W-02");
    }

    @Test
    void ownerCannotLoseTheirOwnOwnerRoleByMistake() {
        var owner = person("OWNER", store1);
        assertThat(assign(owner, owner, role("STAFF", store1)).body()).containsEntry("code", "OWNER_REQUIRED");
        assertThat(assign(owner, owner, role("OWNER", store1), role("STAFF", store1)).status()).isEqualTo(204);
    }

    @Test
    void refusesEmptyRepeatedOrForeignPlaces() {
        var owner = person("OWNER", store1);
        var vy = person("STAFF", store1);
        assertThat(assign(owner, vy).status()).isEqualTo(400);
        assertThat(assign(owner, vy, role("STAFF", UUID.randomUUID())).status()).isEqualTo(404);
        assertThat(assign(owner, vy, role("STAFF", store1), role("STAFF", store1)).status()).isEqualTo(204);
        assertThat(login(vy.phone(), PASSWORD).status()).isEqualTo(200);
    }

    @SafeVarargs
    private Reply assign(Person by, Person to, Map<String, Object>... roles) {
        return call(HttpMethod.PUT, "/v1/users/" + to.userId() + "/roles", tokenOf(by), Map.of("roles", List.of(roles)));
    }

    private static Map<String, Object> role(String role, UUID branch) {
        return Map.of("role", role, "branchId", branch);
    }
}
