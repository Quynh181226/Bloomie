package vn.bloomie.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.MessageBuilder;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Đọc bảng `outbox` của service rồi gửi lên RabbitMQ (ADR-003). Chỉ đánh dấu đã gửi khi RabbitMQ báo đã giữ và có hàng đợi
 * nhận, nên RabbitMQ hỏng hay bên nhận chưa chạy lần nào thì sự kiện nằm chờ. Có thể gửi trùng, bên nhận tự bỏ qua.
 */
public class OutboxRelay {
    private static final Logger LOG = LoggerFactory.getLogger(OutboxRelay.class);
    private static final int BATCH = 50;

    private record Row(UUID eventId, String type, int version, java.sql.Timestamp occurredAt, UUID branchId, String correlationId, String payload) {}

    private record Sent(UUID eventId, CorrelationData receipt) {}

    private final JdbcClient db;
    private final TransactionTemplate transaction;
    private final RabbitTemplate broker;
    private final ObjectMapper json;
    private final String source;
    private boolean failing;

    OutboxRelay(JdbcClient db, TransactionTemplate transaction, RabbitTemplate broker, ObjectMapper json, String source) {
        this.db = db;
        this.transaction = transaction;
        this.broker = broker;
        this.json = json;
        this.source = source;
        // Không có hàng đợi nhận thì RabbitMQ trả lại thay vì lặng lẽ bỏ đi.
        broker.setMandatory(true);
    }

    @Scheduled(initialDelayString = "${bloomie.events.delay:PT1S}", fixedDelayString = "${bloomie.events.delay:PT1S}")
    public synchronized void send() {
        try {
            while (Boolean.TRUE.equals(transaction.execute(status -> batch()))) LOG.debug("Còn sự kiện, gửi tiếp");
            if (failing) LOG.info("Đã gửi lại được sự kiện");
            failing = false;
        } catch (RuntimeException e) {
            // Mỗi giây thử một lần, chỉ ghi log lần đầu hỏng.
            if (!failing) LOG.warn("Chưa gửi được sự kiện, sẽ tự thử lại: {}", e.getMessage());
            failing = true;
        }
    }

    /** @return còn nữa không */
    private boolean batch() {
        // AuditRecorded chờ identity-service có chỗ lưu nhật ký, gửi bây giờ là mất.
        var rows = db.sql("""
                SELECT event_id, type, version, occurred_at, branch_id, correlation_id, payload::text AS payload FROM outbox
                WHERE sent_at IS NULL AND type <> 'AuditRecorded' ORDER BY occurred_at, event_id LIMIT ? FOR UPDATE SKIP LOCKED""")
                .param(BATCH).query(Row.class).list();
        var sent = rows.stream().map(this::publish).toList();
        var kept = sent.stream().filter(OutboxRelay::arrived).map(Sent::eventId).toList();
        if (!kept.isEmpty()) db.sql("UPDATE outbox SET sent_at = now() WHERE event_id IN (:ids)").param("ids", kept).update();
        return kept.size() == BATCH;
    }

    private Sent publish(Row row) {
        var receipt = new CorrelationData(row.eventId().toString());
        try {
            var event = new Event(row.eventId(), row.type(), row.version(), row.occurredAt().toInstant(), row.branchId(), row.correlationId(),
                    json.readTree(row.payload()));
            var message = MessageBuilder.withBody(json.writeValueAsBytes(event)).setContentType(MessageProperties.CONTENT_TYPE_JSON).build();
            broker.send(Event.EXCHANGE, source + "." + row.type(), message, receipt);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
        return new Sent(row.eventId(), receipt);
    }

    private static boolean arrived(Sent sent) {
        try {
            return sent.receipt().getFuture().get(5, TimeUnit.SECONDS).isAck() && sent.receipt().getReturned() == null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        } catch (Exception e) {
            throw new IllegalStateException("RabbitMQ không trả lời", e);
        }
    }
}
