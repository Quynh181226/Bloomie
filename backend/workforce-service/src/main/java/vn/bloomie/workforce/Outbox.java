package vn.bloomie.workforce;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import vn.bloomie.security.Caller;

/**
 * Sự kiện báo cho service khác (ADR-003), cùng dạng với commerce-service. Gọi trong giao dịch của việc đang làm
 * để không mất, không báo khống. OutboxRelay gửi đi sau đó khoảng một giây.
 */
@Component
class Outbox {
    private final JdbcClient db;
    private final ObjectMapper json;
    private final Clock clock;

    Outbox(JdbcClient db, ObjectMapper json, Clock clock) {
        this.db = db;
        this.json = json;
        this.clock = clock;
    }

    void add(String type, UUID branchId, Map<String, ?> payload) {
        db.sql("""
                INSERT INTO outbox (event_id, type, occurred_at, branch_id, correlation_id, payload)
                VALUES (?, ?, ?, ?, ?, ?::jsonb)""")
                .params(UUID.randomUUID(), type, Timestamp.from(clock.instant()), branchId, correlationId(), text(payload))
                .update();
    }

    /** Dòng nhật ký hệ thống. Người làm, giờ và nơi lấy từ sự kiện. */
    void audit(Caller caller, UUID branchId, String entity, UUID entityId, String action, Object before, Object after, String reason) {
        var entry = new LinkedHashMap<String, Object>();
        entry.put("actorId", caller.userId());
        entry.put("entity", entity);
        entry.put("entityId", entityId);
        entry.put("action", action);
        entry.put("oldValue", before);
        entry.put("newValue", after);
        entry.put("reason", reason);
        add("AuditRecorded", branchId, entry);
    }

    private static String correlationId() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes request
                ? request.getRequest().getHeader("X-Correlation-Id") : null;
    }

    private String text(Object value) {
        try {
            return json.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
