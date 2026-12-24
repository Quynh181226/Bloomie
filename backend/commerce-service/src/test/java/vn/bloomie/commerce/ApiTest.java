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

/** Chạy service thật trên PostgreSQL thật; token do test tự ký thay cho identity-service. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(ApiTest.Keys.class)
abstract class ApiTest {
    private static final RSAKey KEY = newKey();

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
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).subject(userId.toString())
                .issuedAt(now).expiresAt(now.plusSeconds(900)).claim(BloomieJwt.USE, "user")
                .claim(BloomieJwt.STORE, business.toString())
                .claim(BloomieJwt.ROLES, Map.of(role, List.of(branch.toString()))).build();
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

    private static RSAKey newKey() {
        try {
            return new RSAKeyGenerator(2048).keyID(UUID.randomUUID().toString()).generate();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
