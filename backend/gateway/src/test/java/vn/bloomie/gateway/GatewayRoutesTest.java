package vn.bloomie.gateway;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;
import java.util.function.Consumer;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.reactive.server.WebTestClient;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "bloomie.web-origins=http://web.test")
class GatewayRoutesTest {
    private static final RSAKey KEY = newKey();
    private static final String TERMINAL = UUID.randomUUID().toString();
    private static final String DEVICE = "token-may-quay";
    private static HttpServer upstream;

    /** Một máy chủ giả đóng cả vai identity-service (khóa công khai, đổi token máy) lẫn service phía sau. */
    @DynamicPropertySource
    static void registerUpstream(DynamicPropertyRegistry registry) throws IOException {
        upstream = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        upstream.createContext("/internal/v1/jwks", exchange ->
                answer(exchange, 200, new JWKSet(KEY.toPublicJWK()).toString()));
        upstream.createContext("/internal/v1/device-sessions", exchange -> {
            var known = DEVICE.equals(exchange.getRequestHeaders().getFirst("X-Device-Token"));
            answer(exchange, known ? 200 : 401, known ? "{\"token\":\"" + token("device", c -> {}) + "\"}" : "{}");
        });
        upstream.createContext("/", exchange -> {
            var headers = exchange.getRequestHeaders();
            answer(exchange, 200, exchange.getRequestURI() + " " + headers.getFirst("X-Correlation-Id")
                    + " auth=" + headers.getFirst("Authorization") + " device=" + headers.getFirst("X-Device-Token"));
        });
        upstream.start();
        for (var service : new String[] {"identity", "commerce", "workforce", "payroll"}) {
            registry.add("bloomie.services." + service, () -> "http://127.0.0.1:" + upstream.getAddress().getPort());
        }
    }

    private static void answer(HttpExchange exchange, int status, String text) throws IOException {
        try (exchange) {
            var body = text.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", text.startsWith("{") ? "application/json" : "text/plain");
            exchange.sendResponseHeaders(status, body.length);
            exchange.getResponseBody().write(body);
        }
    }

    @AfterAll
    static void stopUpstream() {
        upstream.stop(0);
    }

    @Autowired
    WebTestClient client;

    @Test
    void forwardsVersionAndQueryWithFreshCorrelationId() {
        var token = token("user", c -> {});
        var result = client.get().uri("/api/commerce/v1/orders?page=1")
                .header("X-Correlation-Id", "untrusted").header("Authorization", "Bearer " + token)
                .exchange().expectStatus().isOk().expectBody(String.class).returnResult();
        var id = UUID.fromString(result.getResponseHeaders().getFirst("X-Correlation-Id"));
        assertThat(result.getResponseBody()).isEqualTo("/v1/orders?page=1 " + id + " auth=Bearer " + token + " device=null");
    }

    @Test
    void exposesOnlyAggregateHealth() {
        client.get().uri("/api/commerce/health").exchange().expectStatus().isOk()
                .expectBody(String.class).value(body -> assertThat(body).startsWith("/actuator/health "));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/commerce/actuator/env", "/api/other/v1/orders", "/api/commerce/health/details",
            "/api/identity/internal/v1/jwks", "/internal/v1/jwks"})
    void refusesUnknownRoutes(String path) {
        client.get().uri(path).exchange().expectStatus().isNotFound().expectBody().returnResult();
    }

    @Test
    void signInNeedsNoTokenAndIgnoresAStaleOne() {
        assertThat(ok("/api/identity/v1/auth/login", "cu-het-han", null)).contains("/v1/auth/login", "auth=null", "device=null");
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/commerce/v1/orders", "/api/workforce/v1/kiosk/attendance", "/api/identity/v1/me",
            "/api/identity/v1/authx", "/api/identity/v1/auth/../me", "/api/identity/v1/auth/%2e%2e/me"})
    void refusesCallersWithoutAToken(String path) {
        client.get().uri(java.net.URI.create(base() + path)).exchange().expectStatus().value(status -> assertThat(status).isIn(400, 401, 404)).expectBody().returnResult();
    }

    @Test
    void refusalSaysWhyInTheAgreedFormat() {
        client.get().uri("/api/commerce/v1/orders").exchange().expectStatus().isUnauthorized()
                .expectHeader().contentType("application/problem+json")
                .expectBody().jsonPath("$.code").isEqualTo("UNAUTHENTICATED").jsonPath("$.correlationId").isNotEmpty();
    }

    @Test
    void refusesExpiredForeignAndServiceTokens() {
        refused("/api/commerce/v1/orders", token("user", c -> c.issuedAt(Instant.now().minusSeconds(900))
                .expiresAt(Instant.now().minusSeconds(120))), null, 401);
        refused("/api/commerce/v1/orders", token("user", c -> c.issuer("someone-else")), null, 401);
        refused("/api/commerce/v1/orders", token(newKey(), "user", c -> {}), null, 401);
        refused("/api/commerce/v1/orders", token("service", c -> {}), null, 401);
        refused("/api/commerce/v1/orders", token("approval", c -> {}), null, 401);
        // Token máy đã đổi chỉ gateway được dùng, người ngoài không gửi thẳng được.
        refused("/api/workforce/v1/kiosk/attendance", token("device", c -> {}), null, 401);
    }

    @Test
    void registeredTerminalReachesKioskPathsOnly() {
        assertThat(ok("/api/workforce/v1/kiosk/attendance", null, DEVICE)).contains("auth=Bearer ey", "device=null");
        refused("/api/commerce/v1/orders", null, DEVICE, 403);
        refused("/api/workforce/v1/kiosk/attendance", null, "may-la", 401);
    }

    @Test
    void pinSessionWorksOnlyOnItsOwnTerminal() {
        var kiosk = token("kiosk", c -> {});
        assertThat(ok("/api/commerce/v1/pos/orders", kiosk, DEVICE)).contains("auth=Bearer " + kiosk);
        refused("/api/commerce/v1/pos/orders", kiosk, null, 401);
        refused("/api/commerce/v1/pos/orders", kiosk, "may-la", 401);
        refused("/api/commerce/v1/pos/orders", token("kiosk", c -> c.claim("terminal_id", UUID.randomUUID().toString())), DEVICE, 401);
    }

    @Test
    void pinSessionNeverReachesPayrollOrAccounts() {
        var kiosk = token("kiosk", c -> {});
        refused("/api/payroll/v1/payslips/mine", kiosk, DEVICE, 403);
        refused("/api/identity/v1/me", kiosk, DEVICE, 403);
        ok("/api/identity/v1/kiosk/pin-sessions/renew", kiosk, DEVICE);
    }

    /** Bản web chạy khác địa chỉ với Gateway, nên trình duyệt hỏi trước bằng OPTIONS. */
    @Test
    void ourWebAppMayCallAndReadRefusals() {
        client.options().uri("/api/identity/v1/me").header("Origin", "http://web.test")
                .header("Access-Control-Request-Method", "PUT")
                .header("Access-Control-Request-Headers", "authorization,content-type,x-device-token")
                .exchange().expectStatus().isOk()
                .expectHeader().valueEquals("Access-Control-Allow-Origin", "http://web.test")
                .expectHeader().doesNotExist("Access-Control-Allow-Credentials").expectBody().returnResult();
        client.get().uri("/api/identity/v1/me").header("Origin", "http://web.test")
                .exchange().expectStatus().isUnauthorized()
                .expectHeader().valueEquals("Access-Control-Allow-Origin", "http://web.test").expectBody().returnResult();
    }

    @Test
    void otherWebsitesMayNot() {
        client.options().uri("/api/identity/v1/me").header("Origin", "http://la.test")
                .header("Access-Control-Request-Method", "GET")
                .exchange().expectStatus().isForbidden()
                .expectHeader().doesNotExist("Access-Control-Allow-Origin").expectBody().returnResult();
    }

    private String base() {
        return "http://localhost:" + port;
    }

    @org.springframework.boot.test.web.server.LocalServerPort
    int port;

    private String ok(String path, String token, String device) {
        return send(path, token, device).expectStatus().isOk().expectBody(String.class).returnResult().getResponseBody();
    }

    private void refused(String path, String token, String device, int status) {
        send(path, token, device).expectStatus().isEqualTo(status).expectBody().returnResult();
    }

    private WebTestClient.ResponseSpec send(String path, String token, String device) {
        return client.get().uri(path).headers(h -> {
            if (token != null) h.setBearerAuth(token);
            if (device != null) h.set("X-Device-Token", device);
        }).exchange();
    }

    private static String token(String use, Consumer<JwtClaimsSet.Builder> change) {
        return token(KEY, use, change);
    }

    private static String token(RSAKey key, String use, Consumer<JwtClaimsSet.Builder> change) {
        var claims = JwtClaimsSet.builder().issuer("bloomie-identity").subject(UUID.randomUUID().toString())
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(60))
                .claim("token_use", use).claim("terminal_id", TERMINAL);
        change.accept(claims);
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)))
                .encode(JwtEncoderParameters.from(claims.build())).getTokenValue();
    }

    private static RSAKey newKey() {
        try {
            return new RSAKeyGenerator(2048).keyID(UUID.randomUUID().toString()).generate();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
