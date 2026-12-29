package vn.bloomie.gateway;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Tầng kiểm thứ nhất của ADR-005: token hợp lệ và đúng loại cho đường dẫn.
 * Vai trò và chi nhánh do từng service kiểm.
 */
@Component
class TokenFilter implements GlobalFilter, Ordered {
    private static final String DEVICE_HEADER = "X-Device-Token";
    private static final Set<String> PUBLIC = Set.of(
            "/api/identity/v1/auth/login", "/api/identity/v1/auth/refresh", "/api/identity/v1/auth/logout",
            "/api/identity/v1/auth/password/forgot", "/api/identity/v1/auth/password/reset");
    /** Website cho khách. commerce-service tự kiểm phiên của khách. */
    private static final String SHOP = "/api/commerce/v1/shop/";
    private static final Pattern HEALTH = Pattern.compile("/api/[a-z]+/health");
    /** Đường dẫn mẹo để gateway và service hiểu khác nhau, ví dụ kiosk/../me. */
    private static final Pattern TRICKY = Pattern.compile("\\.\\.|//|;|\\\\|%2e|%2f|%5c|%3b|%25", Pattern.CASE_INSENSITIVE);
    private static final Pattern KIOSK_PATH = Pattern.compile("/api/[a-z]+/v1/kiosk/.*");
    /** Nơi phiên PIN được vào, ngoài các đường /kiosk/. Không có payroll và notification. */
    private static final List<String> COUNTER_SERVICES = List.of("/api/commerce/", "/api/workforce/");

    private static class Refused extends RuntimeException {
        final HttpStatus status;
        final String code;

        Refused(HttpStatus status, String code, String detail) {
            super(detail, null, false, false);
            this.status = status;
            this.code = code;
        }
    }

    private final ReactiveJwtDecoder tokens;
    private final WebClient identity;
    private final ObjectMapper json;

    TokenFilter(GatewayRoutes.Targets targets, WebClient.Builder web, ObjectMapper json) {
        var address = targets.services().get("identity").toString();
        // Cùng luật với BloomieJwt ở common-security. Token DEVICE không nhận từ ngoài.
        var decoder = NimbusReactiveJwtDecoder.withJwkSetUri(address + "/internal/v1/jwks").build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                new JwtTimestampValidator(Duration.ofSeconds(30)), new JwtIssuerValidator("bloomie-identity"),
                new JwtClaimValidator<String>("token_use", use -> "user".equals(use) || "kiosk".equals(use))));
        this.tokens = decoder;
        this.identity = web.baseUrl(address).build();
        this.json = json;
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        return authorize(exchange.getRequest())
                .map(authorization -> exchange.mutate().request(r -> r.headers(h -> {
                    h.remove(HttpHeaders.AUTHORIZATION);
                    h.remove(DEVICE_HEADER);
                    if (!authorization.isEmpty()) h.setBearerAuth(authorization);
                })).build())
                // Bọc lỗi ở đây để không nuốt nhầm lỗi của service phía sau.
                .map(chain::filter)
                .onErrorResume(Refused.class, e -> Mono.just(refuse(exchange, e)))
                .flatMap(next -> next);
    }

    /** Token gửi tiếp cho service; chuỗi rỗng nghĩa là đường không cần token. */
    private Mono<String> authorize(ServerHttpRequest request) {
        var path = request.getURI().getRawPath();
        if (TRICKY.matcher(path).find()) {
            return Mono.error(new Refused(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Đường dẫn không hợp lệ."));
        }
        if (PUBLIC.contains(path) || path.startsWith(SHOP) || HEALTH.matcher(path).matches()) return Mono.just("");

        var header = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        var deviceToken = request.getHeaders().getFirst(DEVICE_HEADER);
        if (header == null) {
            if (deviceToken == null) return Mono.error(unauthenticated());
            return deviceSession(deviceToken).map(session -> {
                if (!KIOSK_PATH.matcher(path).matches()) throw forbidden();
                return session;
            });
        }
        if (!header.regionMatches(true, 0, "Bearer ", 0, 7)) return Mono.error(unauthenticated());
        var token = header.substring(7).strip();
        return tokens.decode(token)
                .onErrorMap(e -> e instanceof BadJwtException ? unauthenticated() : identityDown())
                .flatMap(jwt -> "kiosk".equals(jwt.getClaimAsString("token_use"))
                        ? checkKiosk(jwt, deviceToken, path).thenReturn(token) : Mono.just(token));
    }

    /** Phiên PIN phải đi cùng đúng máy đã mở nó. Hỏi identity mỗi lần, nên máy vừa thu hồi là dừng ngay. */
    private Mono<Void> checkKiosk(Jwt kiosk, String deviceToken, String path) {
        if (deviceToken == null) return Mono.error(unauthenticated());
        if (!KIOSK_PATH.matcher(path).matches() && COUNTER_SERVICES.stream().noneMatch(path::startsWith)) {
            return Mono.error(forbidden());
        }
        return deviceSession(deviceToken).flatMap(this::decodeDevice).flatMap(terminal ->
                terminal.equals(kiosk.getClaimAsString("terminal_id")) ? Mono.empty() : Mono.error(unauthenticated()));
    }

    /** Vừa nhận trực tiếp từ identity nên chỉ cần đọc, không kiểm chữ ký lại. */
    private Mono<String> decodeDevice(String session) {
        return Mono.fromCallable(() -> json.readTree(java.util.Base64.getUrlDecoder().decode(session.split("\\.")[1]))
                .path("terminal_id").asText());
    }

    private Mono<String> deviceSession(String deviceToken) {
        return identity.post().uri("/internal/v1/device-sessions").header(DEVICE_HEADER, deviceToken)
                .exchangeToMono(reply -> {
                    if (reply.statusCode().is2xxSuccessful()) return reply.bodyToMono(Map.class).map(body -> (String) body.get("token"));
                    var error = reply.statusCode().value() == 401
                            ? new Refused(HttpStatus.UNAUTHORIZED, "TERMINAL_NOT_REGISTERED", "Máy này chưa được đăng ký.") : identityDown();
                    return reply.releaseBody().then(Mono.<String>error(error));
                })
                .timeout(Duration.ofSeconds(3))
                .onErrorMap(e -> e instanceof Refused ? e : identityDown());
    }

    private Mono<Void> refuse(ServerWebExchange exchange, Refused e) {
        var response = exchange.getResponse();
        response.setStatusCode(e.status);
        response.getHeaders().setContentType(MediaType.APPLICATION_PROBLEM_JSON);
        try {
            var body = json.writeValueAsBytes(Map.of("type", "about:blank", "title", e.status.getReasonPhrase(),
                    "status", e.status.value(), "code", e.code, "detail", e.getMessage(),
                    "correlationId", String.valueOf(response.getHeaders().getFirst("X-Correlation-Id"))));
            return response.writeWith(Mono.just(response.bufferFactory().wrap(body)));
        } catch (JsonProcessingException impossible) {
            return Mono.error(impossible);
        }
    }

    private static Refused unauthenticated() {
        return new Refused(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Bạn cần đăng nhập.");
    }

    private static Refused forbidden() {
        return new Refused(HttpStatus.FORBIDDEN, "FORBIDDEN", "Bạn không có quyền làm việc này.");
    }

    private static Refused identityDown() {
        return new Refused(HttpStatus.SERVICE_UNAVAILABLE, "IDENTITY_UNAVAILABLE", "Chưa kiểm tra được phiên đăng nhập, bạn thử lại sau nhé.");
    }
}
