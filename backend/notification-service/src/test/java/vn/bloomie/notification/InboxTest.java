package vn.bloomie.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.core.AmqpAdmin;
import org.springframework.amqp.core.MessageBuilder;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.containers.RabbitMQContainer;
import org.testcontainers.utility.MountableFile;
import vn.bloomie.security.BloomieJwt;

/** Nhận sự kiện qua RabbitMQ thật rồi thành thông báo của từng người (US-SYS-04, FR-SYS-14, ADR-003). */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"spring.rabbitmq.listener.simple.retry.initial-interval=10ms", "spring.rabbitmq.listener.simple.retry.max-interval=20ms"})
@Import(InboxTest.Keys.class)
class InboxTest {
    private static final RSAKey KEY = newKey();
    private static final UUID STORE = UUID.fromString("00000000-0000-0000-0000-0000000000a1");

    @SuppressWarnings("resource")
    private static final PostgreSQLContainer<?> DB = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("bloomie").withUsername("postgres")
            .withEnv(Map.of("IDENTITY_DB_PASSWORD", "test", "COMMERCE_DB_PASSWORD", "test",
                    "WORKFORCE_DB_PASSWORD", "test", "PAYROLL_DB_PASSWORD", "test", "NOTIFICATION_DB_PASSWORD", "test"))
            .withCopyFileToContainer(MountableFile.forHostPath(Path.of("../../database/01-bootstrap.sql")),
                    "/docker-entrypoint-initdb.d/01-bootstrap.sql");
    private static final RabbitMQContainer BROKER = new RabbitMQContainer("rabbitmq:4-alpine");

    @DynamicPropertySource
    static void settings(DynamicPropertyRegistry registry) {
        DB.start();
        BROKER.start();
        registry.add("spring.datasource.url", DB::getJdbcUrl);
        registry.add("NOTIFICATION_DB_PASSWORD", () -> "test");
        registry.add("spring.rabbitmq.host", BROKER::getHost);
        registry.add("spring.rabbitmq.port", BROKER::getAmqpPort);
        registry.add("spring.rabbitmq.username", BROKER::getAdminUsername);
        registry.add("spring.rabbitmq.password", BROKER::getAdminPassword);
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

    @Autowired TestRestTemplate http;
    @Autowired RabbitTemplate broker;
    @Autowired AmqpAdmin admin;
    @Autowired ObjectMapper json;

    private final UUID vy = UUID.randomUUID();
    private final UUID minh = UUID.randomUUID();

    @Test
    void aPublishedScheduleReachesEveryoneWithAShift() {
        send("SchedulePublished", Map.of("userIds", List.of(vy, minh), "weekStart", "2026-12-28"));
        assertThat(only(vy)).containsEntry("title", "Lịch tuần 28/12 đã công bố").containsEntry("deepLink", "/app/schedule?day=2026-12-28")
                .containsEntry("type", "SchedulePublished").containsEntry("readAt", null);
        assertThat(only(minh)).containsEntry("title", "Lịch tuần 28/12 đã công bố");
        assertThat(inbox(UUID.randomUUID())).isEmpty();
    }

    @Test
    void aChangedShiftOpensThatDay() {
        send("ScheduleChanged", Map.of("userId", vy, "date", "2026-12-24", "weekStart", "2026-12-21"));
        assertThat(only(vy)).containsEntry("title", "Ca của bạn T5 24/12 đã được sửa").containsEntry("deepLink", "/app/schedule?day=2026-12-24");
    }

    @Test
    void unreadCopiesOfTheSameChangeStayOneLine() {
        var change = Map.of("userId", vy, "date", "2026-12-24", "weekStart", "2026-12-21");
        send("ScheduleChanged", change);
        send("ScheduleChanged", change);
        send("ScheduleChanged", Map.of("userId", vy, "date", "2026-12-25", "weekStart", "2026-12-21"));
        await().untilAsserted(() -> assertThat(titles(vy)).containsExactly("Ca của bạn T6 25/12 đã được sửa", "Ca của bạn T5 24/12 đã được sửa"));
        read(vy, inbox(vy).getLast());
        send("ScheduleChanged", change);
        await().untilAsserted(() -> assertThat(inbox(vy)).as("đọc rồi mà ca lại đổi thì báo lại").hasSize(3));
    }

    @Test
    void aDeclinedShiftOpensTheManagersWeek() {
        send("ShiftDeclined", Map.of("userId", minh, "name", "Phạm Thảo Vy", "date", "2026-12-27", "weekStart", "2026-12-21"));
        assertThat(only(minh)).containsEntry("title", "Phạm Thảo Vy không làm được ca CN 27/12")
                .containsEntry("deepLink", "/admin/shifts?week=2026-12-21&place=" + STORE);
    }

    @Test
    void attendanceProblemsGoToTheManagers() {
        send("LateRepeated", Map.of("userIds", List.of(minh), "name", "Phạm Thảo Vy", "count", 3, "date", "2026-12-24", "weekStart", "2026-12-21"));
        send("AttendancePhotoMissing", Map.of("userIds", List.of(vy), "name", "Trần Minh Anh", "at", "2026-12-23T23:42:00Z", "weekStart", "2026-12-21"));
        assertThat(only(minh)).containsEntry("title", "Phạm Thảo Vy đi muộn lần thứ 3 trong tháng 12")
                .containsEntry("deepLink", "/admin/attendance?month=2026-12&place=" + STORE);
        assertThat(only(vy)).containsEntry("title", "Trần Minh Anh chấm công lúc 06:42 T5 24/12 thiếu ảnh, webcam lỗi")
                .containsEntry("deepLink", "/admin/attendance?month=2026-12&place=" + STORE);
    }

    @Test
    void aCorrectionRequestOpensTheRequestList() {
        send("RequestSubmitted", Map.of("userIds", List.of(minh), "name", "Phạm Thảo Vy", "date", "2026-12-10"));
        assertThat(only(minh)).containsEntry("title", "Phạm Thảo Vy xin chỉnh công ca T5 10/12")
                .containsEntry("deepLink", "/admin/attendance/requests?month=2026-12&place=" + STORE);
    }

    @Test
    void theRequesterHearsTheDecisionAndTheReason() {
        send("RequestDecided", Map.of("userId", vy, "approved", true, "date", "2026-12-10", "note", ""));
        send("RequestDecided", Map.of("userId", minh, "approved", false, "date", "2026-12-10", "note", "Camera thấy bạn về lúc 13:00"));
        assertThat(only(vy)).containsEntry("title", "Yêu cầu chỉnh công ca T5 10/12 đã được duyệt")
                .containsEntry("deepLink", "/app/schedule/attendance?month=2026-12");
        assertThat(only(minh)).as("TC-SYS-04-04")
                .containsEntry("title", "Yêu cầu chỉnh công ca T5 10/12 bị từ chối: Camera thấy bạn về lúc 13:00")
                .containsEntry("deepLink", "/app/schedule/attendance?month=2026-12");
    }

    @Test
    void aLongReasonStillFits() {
        send("RequestDecided", Map.of("userId", vy, "approved", false, "date", "2026-12-10", "note", "dài ".repeat(75)));
        assertThat((String) only(vy).get("title")).hasSizeLessThanOrEqualTo(160).endsWith("…");
    }

    @Test
    void overtimeAndTheMonthsHoursOpenTheirOwnTimesheet() {
        send("OvertimeDecided", Map.of("userId", vy, "approved", true, "date", "2026-12-10", "minutes", 60, "note", ""));
        send("OvertimeDecided", Map.of("userId", vy, "approved", false, "date", "2026-12-11", "minutes", 20, "note", "Không có việc"));
        send("TimesheetSent", Map.of("userIds", List.of(vy, minh), "month", "2026-12"));
        send("TimesheetPeriodClosed", Map.of("periodId", UUID.randomUUID(), "month", "2026-12"));
        await().untilAsserted(() -> assertThat(titles(vy)).containsExactly("Bảng công tháng 12 đã có, bạn xem rồi xác nhận nhé",
                "20 phút làm thêm T6 11/12 không được duyệt: Không có việc", "60 phút làm thêm T5 10/12 đã được duyệt"));
        assertThat(only(minh)).containsEntry("deepLink", "/app/schedule/attendance?month=2026-12");
    }

    @Test
    void tasksSayWhatAndWhen() {
        var id = UUID.randomUUID();
        // 03:00 UTC là 10:00 ở Việt Nam.
        var task = Map.<String, Object>of("userId", vy, "taskId", id, "title", "Dán tem", "dueAt", "2026-12-24T03:00:00Z", "dates", List.of("2026-12-24"));
        var several = new LinkedHashMap<>(task);
        several.put("dates", List.of("2026-12-24", "2026-12-25", "2026-12-26"));
        send("TaskAssigned", task);
        send("TaskAssigned", several);
        send("TaskMoved", task);
        send("TaskReturned", task);
        send("TaskReassigned", task);
        send("TaskCancelled", task);
        await().untilAsserted(() -> assertThat(titles(vy)).containsExactly(
                "Việc Dán tem ngày T5 24/12 đã bỏ",
                "Việc Dán tem ngày T5 24/12 đã chuyển cho người khác",
                "Việc Dán tem cần làm lại, hạn 10:00 T5 24/12",
                "Việc Dán tem đổi hạn thành 10:00 T5 24/12",
                "Việc mới: Dán tem, 3 ngày từ T5 24/12",
                "Việc mới: Dán tem, hạn 10:00 T5 24/12"));
        assertThat(inbox(vy)).extracting(n -> n.get("deepLink")).containsExactly("/app/tasks", "/app/tasks", "/app/tasks/" + id,
                "/app/tasks/" + id, "/app/tasks", "/app/tasks/" + id);
    }

    @Test
    void aVeryLongTaskNameStillFits() {
        send("TaskAssigned", Map.of("userId", vy, "taskId", UUID.randomUUID(), "title", "a".repeat(160), "dueAt", "2026-12-24T03:00:00Z",
                "dates", List.of("2026-12-24")));
        assertThat((String) only(vy).get("title")).contains("…").endsWith("hạn 10:00 T5 24/12").hasSizeLessThanOrEqualTo(160);
    }

    @Test
    void theSameEventTwiceIsOneNotification() {
        var event = event("SchedulePublished", Map.of("userIds", List.of(vy), "weekStart", "2026-12-28"));
        publish("SchedulePublished", event);
        read(vy, only(vy));
        publish("SchedulePublished", event);
        send("ScheduleChanged", Map.of("userId", vy, "date", "2026-12-24", "weekStart", "2026-12-21"));
        await().untilAsserted(() -> assertThat(titles(vy)).contains("Ca của bạn T5 24/12 đã được sửa"));
        assertThat(inbox(vy)).hasSize(2);
    }

    @Test
    void aBrokenEventGoesAsideAndTheNextOneStillArrives() {
        var before = count("notification.events.dead");
        send("ScheduleChanged", Map.of("date", "2026-12-24"));
        send("SomethingNew", Map.of("userId", vy));
        send("SchedulePublished", Map.of("userIds", List.of(vy), "weekStart", "2026-12-28"));
        assertThat(only(vy)).containsEntry("title", "Lịch tuần 28/12 đã công bố");
        await().untilAsserted(() -> assertThat(count("notification.events.dead")).isEqualTo(before + 1));
    }

    @Test
    void readingIsOnlyForTheOwner() {
        send("SchedulePublished", Map.of("userIds", List.of(vy), "weekStart", "2026-12-28"));
        var one = only(vy);
        assertThat(call(vy, HttpMethod.GET, "/v1/notifications")).containsEntry("unread", 1);
        assertThat(read(minh, one)).isEqualTo(404);
        assertThat(read(vy, one)).isEqualTo(204);
        assertThat(only(vy).get("readAt")).isNotNull();
        var readAt = only(vy).get("readAt");
        assertThat(read(vy, one)).isEqualTo(204);
        assertThat(only(vy)).as("bấm lại không đổi giờ đọc").containsEntry("readAt", readAt);
        assertThat(call(vy, HttpMethod.GET, "/v1/notifications")).containsEntry("unread", 0);
    }

    @Test
    void theCounterHasNoInbox() {
        var counter = sign(vy.toString(), Map.of(BloomieJwt.USE, "device", BloomieJwt.BRANCH, STORE.toString(), BloomieJwt.TERMINAL, vy.toString()));
        assertThat(http.exchange("/v1/notifications", HttpMethod.GET, signed(counter), Map.class).getStatusCode().value()).isEqualTo(403);
    }

    // ───── Giúp viết ngắn ─────

    private Map<String, Object> event(String type, Map<String, ?> payload) {
        return Map.of("event_id", UUID.randomUUID(), "type", type, "version", 1, "occurred_at", Instant.now().toString(), "branch_id", STORE,
                "payload", payload);
    }

    private void send(String type, Map<String, ?> payload) {
        publish(type, event(type, payload));
    }

    private void publish(String type, Map<String, Object> event) {
        try {
            broker.send("bloomie.events", "workforce." + type, MessageBuilder.withBody(json.writeValueAsBytes(event)).build());
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private int count(String queue) {
        var info = admin.getQueueInfo(queue);
        return info == null ? 0 : info.getMessageCount();
    }

    private Map<String, Object> only(UUID user) {
        await().untilAsserted(() -> assertThat(inbox(user)).hasSize(1));
        return inbox(user).getFirst();
    }

    private List<Object> titles(UUID user) {
        return inbox(user).stream().map(n -> n.get("title")).toList();
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> inbox(UUID user) {
        return (List<Map<String, Object>>) call(user, HttpMethod.GET, "/v1/notifications").get("notifications");
    }

    private int read(UUID user, Map<String, Object> notification) {
        return http.exchange("/v1/notifications/" + notification.get("id") + "/read", HttpMethod.POST, signed(token(user)), Map.class)
                .getStatusCode().value();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> call(UUID user, HttpMethod method, String path) {
        return http.exchange(path, method, signed(token(user)), Map.class).getBody();
    }

    private static HttpEntity<Void> signed(String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return new HttpEntity<>(headers);
    }

    private static String token(UUID user) {
        return sign(user.toString(), Map.of(BloomieJwt.USE, "user", BloomieJwt.ROLES, Map.of("STAFF", List.of(STORE.toString()))));
    }

    private static String sign(String subject, Map<String, Object> extra) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).subject(subject).issuedAt(now)
                .expiresAt(now.plus(Duration.ofMinutes(15))).claims(c -> c.putAll(extra)).build();
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(KEY))).encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    private static RSAKey newKey() {
        try {
            return new RSAKeyGenerator(2048).keyID(UUID.randomUUID().toString()).generate();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
