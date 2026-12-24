package vn.bloomie.identity;

import java.nio.file.Path;
import java.security.KeyPairGenerator;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Base64;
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
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.MountableFile;

/** Chạy service thật trên PostgreSQL thật; chỉ thay đồng hồ và hộp thư. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(ApiTest.Doubles.class)
abstract class ApiTest {
    static final String PASSWORD = "matkhau123";

    @SuppressWarnings("resource")
    private static final PostgreSQLContainer<?> DB = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("bloomie").withUsername("postgres")
            .withEnv(Map.of("IDENTITY_DB_PASSWORD", "test", "COMMERCE_DB_PASSWORD", "test",
                    "WORKFORCE_DB_PASSWORD", "test", "PAYROLL_DB_PASSWORD", "test", "NOTIFICATION_DB_PASSWORD", "test"))
            .withCopyFileToContainer(MountableFile.forHostPath(Path.of("../../database/01-bootstrap.sql")),
                    "/docker-entrypoint-initdb.d/01-bootstrap.sql");

    @DynamicPropertySource
    static void settings(DynamicPropertyRegistry registry) throws Exception {
        DB.start();
        var generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        var key = Base64.getEncoder().encodeToString(generator.generateKeyPair().getPrivate().getEncoded());
        registry.add("spring.datasource.url", DB::getJdbcUrl);
        registry.add("IDENTITY_DB_PASSWORD", () -> "test");
        registry.add("JWT_PRIVATE_KEY", () -> key);
        registry.add("PIN_HMAC_KEY", () -> Base64.getEncoder().encodeToString(new byte[32]));
    }

    static class TestClock extends Clock {
        volatile Duration ahead = Duration.ZERO;

        @Override
        public Instant instant() {
            return Instant.now().plus(ahead);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }

    @TestConfiguration
    static class Doubles {
        @Bean
        @Primary
        TestClock testClock() {
            return new TestClock();
        }
    }

    record Person(UUID userId, UUID employeeId, String phone, String email) {}

    record Reply(int status, Map<String, Object> body) {
        String text(String field) {
            return (String) body.get(field);
        }
    }

    @Autowired TestRestTemplate http;
    @Autowired JdbcClient db;
    @Autowired PasswordEncoder passwords;
    @Autowired TestClock clock;

    UUID store;
    UUID store1;
    UUID store2;
    UUID warehouse;

    @BeforeEach
    void freshBusiness() {
        clock.ahead = Duration.ZERO;
        store = UUID.randomUUID();
        db.sql("INSERT INTO store VALUES (?, 'Bloomie', now())").param(store).update();
        store1 = branch("Cửa hàng 1", "STORE");
        store2 = branch("Cửa hàng 2", "STORE");
        warehouse = branch("Kho tổng", "WAREHOUSE");
        for (var code : List.of("OWNER", "MANAGER", "STAFF")) {
            db.sql("INSERT INTO role VALUES (?, ?, ?, ?, true)").params(UUID.randomUUID(), store, code, code).update();
        }
    }

    private UUID branch(String name, String kind) {
        var id = UUID.randomUUID();
        db.sql("INSERT INTO branch VALUES (?, ?, ?, ?, null, true)").params(id, store, name, kind).update();
        return id;
    }

    Person person(String role, UUID... branches) {
        var userId = UUID.randomUUID();
        var employeeId = UUID.randomUUID();
        var number = ThreadLocalRandom.current().nextInt(100_000_000, 1_000_000_000);
        var phone = "0" + number;
        var email = "nv" + number + "@bloomie.example";
        db.sql("INSERT INTO app_user (id, store_id, phone, email, password_hash, status) VALUES (?, ?, ?, ?, ?, 'active')")
                .params(userId, store, phone, email, passwords.encode(PASSWORD)).update();
        for (var branch : branches) grant(userId, role, branch);
        db.sql("""
                INSERT INTO employee (id, user_id, branch_id, code, full_name, employment_type, start_date, status)
                VALUES (?, ?, ?, ?, 'Phạm Thảo Vy', 'FULL_TIME', '2026-01-01', 'working')""")
                .params(employeeId, userId, branches[0], "T" + number).update();
        return new Person(userId, employeeId, phone, email);
    }

    void grant(UUID userId, String role, UUID branch) {
        db.sql("INSERT INTO user_role SELECT ?, id, ? FROM role WHERE store_id = ? AND code = ?")
                .params(userId, branch, store, role).update();
    }

    Reply call(HttpMethod method, String path, String token, Object body) {
        var headers = new HttpHeaders();
        if (token != null) headers.setBearerAuth(token);
        return call(method, path, headers, body);
    }

    @SuppressWarnings("unchecked")
    Reply call(HttpMethod method, String path, HttpHeaders headers, Object body) {
        var response = http.exchange(path, method, new HttpEntity<>(body, headers), Map.class);
        return new Reply(response.getStatusCode().value(), response.getBody());
    }

    Reply post(String path, String token, Object body) {
        return call(HttpMethod.POST, path, token, body);
    }

    Reply login(String login, String password) {
        return post("/v1/auth/login", null, Map.of("login", login, "password", password, "client", "ADMIN_WEB"));
    }

    String tokenOf(Person person) {
        return login(person.phone(), PASSWORD).text("accessToken");
    }
}
