package vn.bloomie.commerce;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.MountableFile;
import vn.bloomie.security.BloomieJwt;

import static org.assertj.core.api.Assertions.assertThat;

/** Chạy service thật trên PostgreSQL thật; token do test tự ký thay cho identity-service. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(ApiTest.Keys.class)
abstract class ApiTest {
    static final RSAKey KEY = newKey();

    @SuppressWarnings("resource")
    private static final PostgreSQLContainer<?> DB = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("bloomie").withUsername("postgres")
            .withEnv(Map.of("IDENTITY_DB_PASSWORD", "test", "COMMERCE_DB_PASSWORD", "test",
                    "WORKFORCE_DB_PASSWORD", "test", "PAYROLL_DB_PASSWORD", "test", "NOTIFICATION_DB_PASSWORD", "test"))
            .withCopyFileToContainer(MountableFile.forHostPath(Path.of("../../database/01-bootstrap.sql")),
                    "/docker-entrypoint-initdb.d/01-bootstrap.sql");

    @DynamicPropertySource
    static void settings(DynamicPropertyRegistry registry) {
        DB.start();
        registry.add("spring.datasource.url", DB::getJdbcUrl);
        registry.add("COMMERCE_DB_PASSWORD", () -> "test");
    }

    @TestConfiguration
    static class Keys {
        @Bean
        JwtDecoder jwtDecoder() throws Exception {
            var decoder = NimbusJwtDecoder.withPublicKey(KEY.toRSAPublicKey()).build();
            decoder.setJwtValidator(BloomieJwt.validator(Clock.systemUTC()));
            return decoder;
        }
    }

    record Reply(int status, Map<String, Object> body) {
        String text(String field) {
            return (String) body.get(field);
        }
    }

    @Autowired TestRestTemplate http;
    @Autowired JdbcClient db;

    UUID store;
    UUID branch1;
    UUID branch2;
    UUID userId;
    String owner;
    String manager;
    String staff;

    @BeforeEach
    void freshBusiness() {
        store = UUID.randomUUID();
        branch1 = UUID.randomUUID();
        branch2 = UUID.randomUUID();
        userId = UUID.randomUUID();
        owner = token("OWNER", branch1);
        manager = token("MANAGER", branch1);
        staff = token("STAFF", branch1);
    }

    String token(String role, UUID branch) {
        return token(store, role, branch);
    }

    String token(UUID business, String role, UUID branch) {
        return sign(userId, 900, Map.of(BloomieJwt.USE, "user", BloomieJwt.STORE, business.toString(),
                BloomieJwt.ROLES, Map.of(role, List.of(branch.toString()))));
    }

    static String sign(UUID subject, long seconds, Map<String, Object> extra) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).subject(subject.toString())
                .issuedAt(now.minusSeconds(600)).expiresAt(now.plusSeconds(seconds)).claims(c -> c.putAll(extra)).build();
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(KEY))).encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    @SuppressWarnings("unchecked")
    Reply call(HttpMethod method, String path, String token, Object body) {
        var headers = new HttpHeaders();
        if (token != null) headers.setBearerAuth(token);
        var response = http.exchange(path, method, new HttpEntity<>(body, headers), Map.class);
        return new Reply(response.getStatusCode().value(), response.getBody());
    }

    Reply get(String path, String token) {
        return call(HttpMethod.GET, path, token, null);
    }

    Reply post(String path, String token, Object body) {
        return call(HttpMethod.POST, path, token, body);
    }

    Reply put(String path, String token, Object body) {
        return call(HttpMethod.PUT, path, token, body);
    }

    /** Một món có một biến thể, trả về mã biến thể. */
    UUID product(String category, String industry, String option, String value) {
        var number = ThreadLocalRandom.current().nextLong(1_000_000_000L, 10_000_000_000L);
        var group = post("/v1/categories", manager, Map.of("name", category, "industry", industry)).text("id");
        assertThat(post("/v1/products", manager, Map.of("name", "Hàng " + category, "categoryId", group, "variants",
                List.of(Map.of("sku", "S" + number, "barcode", "893" + number, option, value, "price", 349_000)))).status()).isEqualTo(201);
        return db.sql("SELECT id FROM product_variant WHERE sku = ?").param("S" + number).query(UUID.class).single();
    }

    private static RSAKey newKey() {
        try {
            return new RSAKeyGenerator(2048).keyID(UUID.randomUUID().toString()).generate();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
