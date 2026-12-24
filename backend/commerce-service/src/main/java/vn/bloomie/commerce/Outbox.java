package vn.bloomie.commerce;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** Sự kiện báo cho service khác (ADR-003). Gọi trong giao dịch của việc đang làm để không mất, không báo khống. */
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

    /** Nhật ký FR-SYS-13: ai đổi gì, cũ và mới. identity-service gom về một chỗ. */
    void audit(UUID actorId, String entity, UUID entityId, String action, Object before, Object after) {
        var payload = new LinkedHashMap<String, Object>();
        payload.put("actorId", actorId);
        payload.put("entity", entity);
        payload.put("entityId", entityId);
        payload.put("action", action);
        payload.put("oldValue", before);
        payload.put("newValue", after);
        add("AuditRecorded", null, payload);
    }

    private void add(String type, UUID branchId, Object payload) {
        db.sql("""
                INSERT INTO outbox (event_id, type, occurred_at, branch_id, correlation_id, payload)
                VALUES (?, ?, ?, ?, ?, ?::jsonb)""")
                .params(UUID.randomUUID(), type, Timestamp.from(clock.instant()), branchId, correlationId(), text(payload))
                .update();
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
