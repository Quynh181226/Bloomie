package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.core.AmqpAdmin;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.RabbitMQContainer;
import vn.bloomie.events.OutboxRelay;

/** Gửi sự kiện lên RabbitMQ thật: không mất khi hàng đợi hỏng, không gửi hai lần (ADR-003). */
class RelayTest extends ApiTest {
    private static final RabbitMQContainer BROKER = new RabbitMQContainer("rabbitmq:4-alpine");

    @DynamicPropertySource
    static void broker(DynamicPropertyRegistry registry) {
        BROKER.start();
        registry.add("spring.rabbitmq.host", BROKER::getHost);
        registry.add("spring.rabbitmq.port", BROKER::getAmqpPort);
        registry.add("spring.rabbitmq.username", BROKER::getAdminUsername);
        registry.add("spring.rabbitmq.password", BROKER::getAdminPassword);
    }

    @Autowired OutboxRelay relay;
    @Autowired Outbox outbox;
    @Autowired RabbitTemplate broker;
    @Autowired AmqpAdmin admin;
    @Autowired CachingConnectionFactory connections;
    @Autowired ObjectMapper json;

    @BeforeEach
    void emptyOutbox() {
        db.sql("DELETE FROM outbox").update();
        admin.deleteQueue("test");
    }

    @Test
    void eventsGoOutOnceInOrder() throws Exception {
        listen();
        outbox.add("SchedulePublished", store1, Map.of("weekStart", MONDAY));
        at("2026-12-22T10:01");
        outbox.add("ScheduleChanged", store1, Map.of("date", TODAY));
        relay.send();
        relay.send();
        var received = received();
        assertThat(received).extracting(e -> e.get("type").asText()).containsExactly("SchedulePublished", "ScheduleChanged");
        var first = received.getFirst();
        assertThat(first.get("event_id").asText()).isEqualTo(
                db.sql("SELECT event_id FROM outbox WHERE type = 'SchedulePublished'").query(UUID.class).single().toString());
        assertThat(first.get("branch_id").asText()).isEqualTo(store1.toString());
        assertThat(first.get("version").asInt()).isEqualTo(1);
        assertThat(first.get("occurred_at").asText()).isEqualTo("2026-12-22T03:00:00Z");
        assertThat(first.get("payload").get("weekStart").asText()).isEqualTo(MONDAY.toString());
        assertThat(waiting()).isZero();
    }

    @Test
    void eventsWaitWhileNobodyListens() throws Exception {
        outbox.add("SchedulePublished", store1, Map.of("weekStart", MONDAY));
        relay.send();
        assertThat(waiting()).as("chưa có hàng đợi nào nhận thì giữ lại").isEqualTo(1);
        listen();
        relay.send();
        assertThat(received()).hasSize(1);
        assertThat(waiting()).isZero();
    }

    @Test
    void eventsWaitWhileTheBrokerIsDown() throws Exception {
        listen();
        BROKER.execInContainer("rabbitmqctl", "stop_app");
        connections.resetConnection();
        for (var i = 0; i < 3; i++) outbox.add("ScheduleChanged", store1, Map.of("date", TODAY));
        relay.send();
        assertThat(waiting()).isEqualTo(3);
        BROKER.execInContainer("rabbitmqctl", "start_app");
        relay.send();
        assertThat(received()).hasSize(3);
        assertThat(waiting()).isZero();
    }

    @Test
    void theAuditLogStaysUntilSomeoneStoresIt() throws Exception {
        listen();
        outbox.add("AuditRecorded", store1, Map.of("action", "UPDATE"));
        relay.send();
        assertThat(received()).isEmpty();
        assertThat(waiting()).isEqualTo(1);
    }

    private void listen() {
        admin.declareQueue(new Queue("test", true));
        admin.declareBinding(new Binding("test", Binding.DestinationType.QUEUE, "bloomie.events", "workforce.#", null));
    }

    private List<JsonNode> received() throws Exception {
        var found = new ArrayList<JsonNode>();
        for (var message = broker.receive("test", 500); message != null; message = broker.receive("test", 200)) {
            assertThat(message.getMessageProperties().getReceivedRoutingKey()).startsWith("workforce.");
            found.add(json.readTree(message.getBody()));
        }
        return found;
    }

    private int waiting() {
        return db.sql("SELECT count(*) FROM outbox WHERE sent_at IS NULL").query(Integer.class).single();
    }
}
