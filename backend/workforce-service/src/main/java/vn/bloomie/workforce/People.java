package vn.bloomie.workforce;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;

/**
 * Tên người làm, hỏi identity-service vì service này không đọc được schema đó (ADR-004).
 * Gọi bằng chính token của người đang dùng, nên identity vẫn tự kiểm họ có được xem không.
 */
@Component
class People {
    /**
     * @param homePlace nơi làm chính của người từ nơi khác sang, còn lại null
     * @param manager   là Quản lý ở nơi đang hỏi
     */
    record Person(UUID id, UUID userId, String name, String employmentType, String homePlace, boolean working, boolean manager) {}

    private record Settings(Map<String, Object> values) {}

    private final RestClient identity;

    People(RestClient.Builder builder, @Value("${IDENTITY_URL:http://localhost:8081}") String address) {
        var http = new SimpleClientHttpRequestFactory();
        http.setConnectTimeout(Duration.ofSeconds(2));
        http.setReadTimeout(Duration.ofSeconds(3));
        this.identity = builder.baseUrl(address).requestFactory(http).build();
    }

    /** Mọi người ở những nơi mình làm. */
    List<Person> near(Caller caller) {
        return caller.branches().stream().flatMap(branch -> at(branch).stream()).toList();
    }

    /** Người đăng nhập bằng mật khẩu. Token không có mã nhân viên nên dò theo tài khoản ở những nơi họ làm. */
    Optional<Person> me(Caller caller) {
        return near(caller).stream().filter(p -> p.userId().equals(caller.userId())).findFirst();
    }

    List<Person> at(UUID branchId) {
        return ask("/v1/branches/" + branchId + "/people", new ParameterizedTypeReference<>() {}, "Chưa lấy được danh sách nhân viên");
    }

    /** Người đang gọi không làm ở nơi đó thì từ chối luôn, khỏi hỏi identity-service. */
    List<Person> at(Caller caller, UUID branchId) {
        if (!caller.roles().containsKey(Role.OWNER) && !caller.branches().contains(branchId)) throw Caller.forbidden();
        return at(branchId);
    }

    /** Số phút ân hạn (BR-10). Quản lý và Chủ đọc thẳng Cài đặt, vì mức dưới đây chỉ trả cho máy quầy. */
    int lateGrace() {
        Settings settings = ask("/v1/settings", new ParameterizedTypeReference<>() {}, "Chưa đọc được Cài đặt");
        return ((Number) settings.values().get("lateGraceMin")).intValue();
    }

    /** Mức chấm công trong Cài đặt của Bloomie. */
    AttendanceRules attendanceRules() {
        return ask("/v1/attendance-rules", new ParameterizedTypeReference<>() {}, "Chưa đọc được Cài đặt");
    }

    private <T> T ask(String path, ParameterizedTypeReference<T> type, String failure) {
        var auth = (JwtAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();
        try {
            return identity.get().uri(path).headers(h -> h.setBearerAuth(auth.getToken().getTokenValue())).retrieve().body(type);
        } catch (RestClientException e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "IDENTITY_UNAVAILABLE", failure + ", bạn thử lại sau nhé.");
        }
    }
}
