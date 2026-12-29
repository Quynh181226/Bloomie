package vn.bloomie.identity;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** Tên người làm ở một nơi, để workforce ghép vào ca và việc (W-04, W-80, M-20). */
class ColleaguesTest extends ApiTest {

    @Test
    void namesEveryoneWhoWorksThereButNotTheOwner() {
        var owner = person("OWNER", store1);
        var tung = person("MANAGER", store1);
        var vy = person("STAFF", store1);
        var thao = person("STAFF", store2);
        grant(thao.userId(), "STAFF", store1);
        var elsewhere = person("STAFF", store2);
        var gone = person("STAFF", store1);
        db.sql("UPDATE employee SET status = 'left' WHERE id = ?").param(gone.employeeId()).update();

        var list = ask(tokenOf(vy), store1);
        assertThat(list).extracting(p -> p.get("id")).containsExactlyInAnyOrder(tung.employeeId().toString(),
                vy.employeeId().toString(), thao.employeeId().toString(), gone.employeeId().toString());
        assertThat(list).filteredOn(p -> p.get("id").equals(gone.employeeId().toString()))
                .first().satisfies(p -> assertThat(p).containsEntry("working", false).containsEntry("name", "Phạm Thảo Vy")
                        .containsEntry("userId", gone.userId().toString()).containsEntry("employmentType", "FULL_TIME")
                        .containsEntry("homePlace", null)
                        .containsOnlyKeys("id", "userId", "name", "employmentType", "homePlace", "working", "manager"));
        assertThat(list).filteredOn(p -> Boolean.TRUE.equals(p.get("manager"))).extracting(p -> p.get("id"))
                .containsExactly(tung.employeeId().toString());
        assertThat(list).filteredOn(p -> p.get("id").equals(thao.employeeId().toString()))
                .first().satisfies(p -> assertThat(p.get("homePlace")).as("người nơi khác sang").isNotNull());
        assertThat(ask(tokenOf(owner), store2)).extracting(p -> p.get("id")).contains(elsewhere.employeeId().toString());
    }

    @Test
    void onlyForPlacesTheCallerWorksAt() {
        var vy = tokenOf(person("STAFF", store1));
        assertThat(status(vy, store2)).isEqualTo(403);
        assertThat(status(tokenOf(person("OWNER", store1)), UUID.randomUUID())).isEqualTo(404);
    }

    @Test
    void counterMachineAsksForItsOwnPlaceOnly() {
        var token = post("/v1/terminals", tokenOf(person("OWNER", store1)), Map.of("branchId", store1, "name", "Quầy 01")).text("deviceToken");
        var headers = new HttpHeaders();
        headers.set("X-Device-Token", token);
        var session = call(HttpMethod.POST, "/internal/v1/device-sessions", headers, null).text("token");
        assertThat(status(session, store1)).isEqualTo(200);
        assertThat(status(session, store2)).isEqualTo(403);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> ask(String token, UUID branch) {
        return http.exchange(path(branch), HttpMethod.GET, bearer(token), List.class).getBody();
    }

    private int status(String token, UUID branch) {
        return http.exchange(path(branch), HttpMethod.GET, bearer(token), String.class).getStatusCode().value();
    }

    private static HttpEntity<Void> bearer(String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return new HttpEntity<>(headers);
    }

    private static String path(UUID branch) {
        return "/v1/branches/" + branch + "/people";
    }
}
