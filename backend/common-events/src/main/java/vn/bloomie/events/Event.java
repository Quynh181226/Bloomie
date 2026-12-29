package vn.bloomie.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.PropertyNamingStrategies.SnakeCaseStrategy;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import java.time.Instant;
import java.util.UUID;

/** Phong bì chung của mọi sự kiện (ADR-003 mục 4). */
@JsonNaming(SnakeCaseStrategy.class)
public record Event(UUID eventId, String type, int version, Instant occurredAt, UUID branchId, String correlationId, JsonNode payload) {
    public static final String EXCHANGE = "bloomie.events";
}
