package vn.bloomie.workforce;

import java.time.Duration;
import java.util.List;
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

/**
 * Tên người làm, hỏi identity-service vì service này không đọc được schema đó (ADR-004).
 * Gọi bằng chính token của người đang dùng, nên identity vẫn tự kiểm họ có được xem không.
 */
@Component
class People {
    record Person(UUID id, UUID userId, String name, String employmentType, boolean working) {}

    private final RestClient identity;

    People(RestClient.Builder builder, @Value("${IDENTITY_URL:http://localhost:8081}") String address) {
        var http = new SimpleClientHttpRequestFactory();
        http.setConnectTimeout(Duration.ofSeconds(2));
        http.setReadTimeout(Duration.ofSeconds(3));
        this.identity = builder.baseUrl(address).requestFactory(http).build();
    }

    List<Person> at(UUID branchId) {
        var auth = (JwtAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();
        try {
            return identity.get().uri("/v1/branches/{id}/people", branchId)
                    .headers(h -> h.setBearerAuth(auth.getToken().getTokenValue()))
                    .retrieve().body(new ParameterizedTypeReference<>() {});
        } catch (RestClientException e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "IDENTITY_UNAVAILABLE",
                    "Chưa lấy được danh sách nhân viên, bạn thử lại sau nhé.");
        }
    }
}
