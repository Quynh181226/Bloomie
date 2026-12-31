package vn.bloomie.workforce;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.file.Path;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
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
import org.springframework.context.annotation.Primary;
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

/**
 * Chạy service thật trên PostgreSQL thật. Test tự ký token, và một máy chủ HTTP nhỏ đóng vai identity-service
 * để trả tên người làm. Đồng hồ đứng yên ở 10:00 thứ Ba 22/12/2026, giờ Việt Nam.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(ApiTest.Doubles.class)
abstract class ApiTest {
    static final LocalDate TODAY = LocalDate.of(2026, 12, 22);
    static final LocalDate MONDAY = LocalDate.of(2026, 12, 21);
    private static final RSAKey KEY = newKey();
    private static final Map<String, List<Map<String, Object>>> PEOPLE = new HashMap<>();
    /** Mức trong Cài đặt mà identity-service trả về. */
    static final Map<String, Object> RULES = new HashMap<>();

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
        var identity = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        identity.createContext("/v1/branches/", exchange -> {
            var signed = String.valueOf(exchange.getRequestHeaders().getFirst("Authorization")).startsWith("Bearer ey");
            var body = new ObjectMapper().writeValueAsBytes(PEOPLE.getOrDefault(exchange.getRequestURI().getPath().split("/")[3], List.of()));
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(signed ? 200 : 401, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        identity.createContext("/v1/attendance-rules", exchange -> {
            var body = new ObjectMapper().writeValueAsBytes(RULES);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        // W-98: Quản lý và Chủ đọc được Cài đặt. Đường attendance-rules ở trên chỉ dành cho máy quầy.
        identity.createContext("/v1/settings", exchange -> {
            var body = new ObjectMapper().writeValueAsBytes(Map.of("values", RULES));
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        identity.start();
        registry.add("spring.datasource.url", DB::getJdbcUrl);
        registry.add("WORKFORCE_DB_PASSWORD", () -> "test");
        // Test tự gọi phần gửi sự kiện khi cần.
        registry.add("RABBITMQ_PASSWORD", () -> "test");
        registry.add("bloomie.events.delay", () -> "PT24H");
        registry.add("IDENTITY_URL", () -> "http://127.0.0.1:" + identity.getAddress().getPort());
    }

    static class TestClock extends Clock {
        volatile Instant now;

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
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

        @Bean
        JwtDecoder jwtDecoder() throws Exception {
            var decoder = NimbusJwtDecoder.withPublicKey(KEY.toRSAPublicKey()).build();
            decoder.setJwtValidator(BloomieJwt.validator(Clock.systemUTC()));
            return decoder;
        }
    }

    record Person(UUID userId, UUID employeeId, String name) {}

    record Reply(int status, Map<String, Object> body) {
        String text(String field) {
            return (String) body.get(field);
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> list(String field) {
            return (List<Map<String, Object>>) body.get(field);
        }
    }

    @Autowired TestRestTemplate http;
    @Autowired JdbcClient db;
    @Autowired TestClock clock;

    UUID store1;
    UUID store2;
    UUID thisWeek;
    Person tung;
    Person vy;
    Person minh;

    @BeforeEach
    void freshWeek() {
        at("2026-12-22T10:00");
        RULES.putAll(Map.of("lateGraceMin", 5, "earlyMin", 30, "lateCount", 3, "photoDays", 60, "takePhoto", true));
        store1 = UUID.randomUUID();
        store2 = UUID.randomUUID();
        tung = worksAt(store1, new Person(UUID.randomUUID(), UUID.randomUUID(), "Ngô Thanh Tùng"), "FULL_TIME", true, true);
        vy = person("Phạm Thảo Vy", store1);
        minh = person("Trần Minh Anh", store1);
        thisWeek = schedule(store1, MONDAY, "PUBLISHED");
    }

    /** Giờ Việt Nam. */
    void at(String local) {
        clock.now = java.time.LocalDateTime.parse(local).atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
    }

    Person managerAt(UUID branch, String name) {
        return worksAt(branch, new Person(UUID.randomUUID(), UUID.randomUUID(), name), "FULL_TIME", true, true);
    }

    /** Chủ đi được mọi nơi và không nằm trong danh sách người làm của nơi nào. */
    String owner() {
        return user(new Person(UUID.randomUUID(), UUID.randomUUID(), "Lê Thị Hà"), "OWNER", store1);
    }

    Person person(String name, UUID branch) {
        return worksAt(branch, new Person(UUID.randomUUID(), UUID.randomUUID(), name), "FULL_TIME", true);
    }

    /** Một người có thể làm ở nhiều nơi. */
    Person worksAt(UUID branch, Person person, String employmentType, boolean working) {
        return worksAt(branch, person, employmentType, working, false);
    }

    private Person worksAt(UUID branch, Person person, String employmentType, boolean working, boolean manager) {
        PEOPLE.computeIfAbsent(branch.toString(), b -> new ArrayList<>()).add(Map.of("id", person.employeeId(), "manager", manager,
                "userId", person.userId(), "name", person.name(), "employmentType", employmentType, "working", working));
        return person;
    }

    UUID schedule(UUID branch, LocalDate week, String status) {
        var id = UUID.randomUUID();
        db.sql("INSERT INTO weekly_schedule (id, branch_id, week_start, status, published_at) VALUES (?, ?, ?, ?, ?)")
                .params(id, branch, week, status, "PUBLISHED".equals(status) ? Timestamp.from(clock.now) : null).update();
        return id;
    }

    UUID shift(UUID schedule, Person person, LocalDate day, String start, String end) {
        var id = UUID.randomUUID();
        db.sql("INSERT INTO shift_assignment (id, schedule_id, employee_id, work_date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)")
                .params(id, schedule, person.employeeId(), day, LocalTime.parse(start), LocalTime.parse(end)).update();
        return id;
    }

    /** Chấm công ở máy quầy như thật. Giờ ra null là quên Ra ca. */
    void clocked(Person person, UUID branch, UUID shift, LocalDate day, String in, String out) {
        press(person, branch, shift, day, "IN", in);
        if (out != null) press(person, branch, shift, day, "OUT", out);
    }

    private void press(Person person, UUID branch, UUID shift, LocalDate day, String action, String time) {
        at(day + "T" + time);
        var reply = post("/v1/kiosk/attendance", pin(person, branch, "ATTENDANCE"),
                Map.of("shiftId", shift, "action", action, "photo", "data:image/jpeg;base64,AAAA"));
        if (reply.status() != 201) throw new AssertionError(reply);
    }

    String manager() {
        return user(tung, "MANAGER", store1);
    }

    String user(Person person, String role, UUID branch) {
        return token(person, Map.of(role, List.of(branch.toString())));
    }

    /** Người giữ vai trò ở nhiều nơi. */
    String token(Person person, Map<String, List<String>> roles) {
        return sign(person.userId().toString(), Map.of(BloomieJwt.USE, "user", BloomieJwt.ROLES, roles));
    }

    /** Phiên PIN ở máy quầy. */
    String pin(Person person, UUID branch) {
        return pin(person, branch, "TASKS");
    }

    String pin(Person person, UUID branch, String purpose) {
        return sign(person.userId().toString(), Map.of(BloomieJwt.USE, "kiosk", BloomieJwt.PURPOSE, purpose,
                BloomieJwt.BRANCH, branch.toString(), BloomieJwt.TERMINAL, UUID.randomUUID().toString(),
                BloomieJwt.EMPLOYEE, person.employeeId().toString(), BloomieJwt.ROLES, Map.of("STAFF", List.of(branch.toString()))));
    }

    String device(UUID branch) {
        var terminal = UUID.randomUUID().toString();
        return sign(terminal, Map.of(BloomieJwt.USE, "device", BloomieJwt.BRANCH, branch.toString(), BloomieJwt.TERMINAL, terminal));
    }

    private static String sign(String subject, Map<String, Object> extra) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).subject(subject).issuedAt(now)
                .expiresAt(now.plus(Duration.ofMinutes(15))).claims(c -> c.putAll(extra)).build();
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(KEY))).encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    @SuppressWarnings("unchecked")
    Reply call(HttpMethod method, String path, String token, Object body) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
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
