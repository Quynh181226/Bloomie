package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Clock;
import java.util.UUID;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Nhật ký chỉ thêm (FR-SYS-13). Không bao giờ đưa mật khẩu, mã PIN hay token vào đây. */
@Component
class AuditLog {
    private final JdbcClient db;
    private final ObjectMapper json;
    private final Clock clock;

    AuditLog(JdbcClient db, ObjectMapper json, Clock clock) {
        this.db = db;
        this.json = json;
        this.clock = clock;
    }

    void add(UUID branchId, UUID actorId, String entity, UUID entityId, String action, Object before, Object after) {
        db.sql("""
                INSERT INTO audit_log (branch_id, actor_id, entity, entity_id, action, old_value, new_value, at)
                VALUES (?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?)""")
                .params(branchId, actorId, entity, entityId, action, text(before), text(after), Timestamp.from(clock.instant()))
                .update();
    }

    private String text(Object value) {
        try {
            return value == null ? null : json.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
