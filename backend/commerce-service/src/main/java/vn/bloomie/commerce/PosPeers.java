package vn.bloomie.commerce;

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

/** Những gì màn bán hàng phải hỏi service khác (ADR-004). Gọi bằng chính phiên PIN của người đang bán. */
@Component
class PosPeers {
    /** @param discountPct giảm trên mức này thì cần Quản lý duyệt (BR-08) */
    record Rules(int discountPct) {}

    record Colleague(UUID id, String name) {}

    private final RestClient identity;
    private final RestClient workforce;

    PosPeers(RestClient.Builder builder, @Value("${IDENTITY_URL:http://localhost:8081}") String identity,
             @Value("${WORKFORCE_URL:http://localhost:8083}") String workforce) {
        var http = new SimpleClientHttpRequestFactory();
        http.setConnectTimeout(Duration.ofSeconds(2));
        http.setReadTimeout(Duration.ofSeconds(3));
        this.identity = builder.clone().baseUrl(identity).requestFactory(http).build();
        this.workforce = builder.clone().baseUrl(workforce).requestFactory(http).build();
    }

    Rules rules() {
        return ask(identity, "/v1/sales-rules", new ParameterizedTypeReference<>() {}, "Chưa đọc được mức giảm giá trong Cài đặt");
    }

    /** Người đã vào ca và chưa ra ca ở cửa hàng này. */
    List<Colleague> onDuty() {
        return ask(workforce, "/v1/kiosk/on-duty", new ParameterizedTypeReference<>() {}, "Chưa lấy được danh sách người đang trong ca");
    }

    private static <T> T ask(RestClient service, String path, ParameterizedTypeReference<T> type, String failure) {
        var auth = (JwtAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();
        try {
            return service.get().uri(path).headers(h -> h.setBearerAuth(auth.getToken().getTokenValue())).retrieve().body(type);
        } catch (RestClientException e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "SERVICE_UNAVAILABLE", failure + ", bạn thử lại sau nhé.");
        }
    }
}
