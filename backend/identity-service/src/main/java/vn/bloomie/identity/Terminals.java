package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.BloomieJwt;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;

/** Máy quầy đã đăng ký (FR-SYS-10, FR-SYS-11). */
@Service
class Terminals {
    private static final Duration DEVICE_SESSION = Duration.ofSeconds(60);

    record Terminal(UUID id, String name, boolean canClockIn, UUID branchId, String branchName, String branchKind, UUID storeId) {}

    record Listed(UUID id, String name, UUID branchId, boolean canClockIn, Instant registeredAt) {}

    record Registered(UUID terminalId, String deviceToken) {}

    private static final String ACTIVE = """
            SELECT t.id, t.name, t.can_clock_in, b.id AS branch_id, b.name AS branch_name, b.kind AS branch_kind, b.store_id
            FROM store_terminal t JOIN branch b ON b.id = t.branch_id
            WHERE t.revoked_at IS NULL AND b.is_active AND\s""";

    private final JdbcClient db;
    private final Accounts accounts;
    private final Tokens tokens;
    private final AuditLog audit;
    private final Clock clock;

    Terminals(JdbcClient db, Accounts accounts, Tokens tokens, AuditLog audit, Clock clock) {
        this.db = db;
        this.accounts = accounts;
        this.tokens = tokens;
        this.audit = audit;
        this.clock = clock;
    }

    /** Máy đang dùng ở những nơi người gọi phụ trách, Chủ thấy mọi nơi. */
    List<Listed> visibleTo(Caller caller) {
        var store = accounts.storeOf(caller);
        var places = db.sql("SELECT id FROM branch WHERE store_id = ? AND is_active").param(store).query(UUID.class).list().stream()
                .filter(place -> caller.can(Permission.PLACE, Action.VIEW, place)).toList();
        if (places.isEmpty()) throw Caller.forbidden();
        return db.sql("""
                SELECT id, name, branch_id, can_clock_in, registered_at FROM store_terminal
                WHERE revoked_at IS NULL AND branch_id IN (:places) ORDER BY registered_at""")
                .param("places", places).query((row, n) -> new Listed(row.getObject(1, UUID.class), row.getString(2),
                        row.getObject(3, UUID.class), row.getBoolean(4), row.getTimestamp(5).toInstant())).list();
    }

    @Transactional
    Registered register(Caller caller, UUID branchId, String name, boolean canClockIn) {
        caller.require(Permission.PLACE, Action.UPDATE, branchId);
        var known = db.sql("""
                SELECT EXISTS (SELECT FROM branch b JOIN app_user u ON u.store_id = b.store_id
                               WHERE b.id = ? AND b.is_active AND u.id = ?)""")
                .params(branchId, caller.userId()).query(Boolean.class).single();
        if (!known) throw notFound();
        var id = UUID.randomUUID();
        var token = Tokens.random();
        db.sql("""
                INSERT INTO store_terminal (id, branch_id, name, device_token_hash, can_clock_in, registered_by, registered_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)""")
                .params(id, branchId, name, Tokens.hash(token), canClockIn, caller.userId(), Timestamp.from(clock.instant())).update();
        audit.add(branchId, caller.userId(), "store_terminal", id, "REGISTER", null, Map.of("name", name, "canClockIn", canClockIn));
        return new Registered(id, token);
    }

    @Transactional
    void revoke(Caller caller, UUID terminalId) {
        var terminal = byId(terminalId).orElseThrow(Terminals::notFound);
        caller.require(Permission.PLACE, Action.UPDATE, terminal.branchId());
        db.sql("UPDATE store_terminal SET revoked_at = ? WHERE id = ?")
                .params(Timestamp.from(clock.instant()), terminalId).update();
        audit.add(terminal.branchId(), caller.userId(), "store_terminal", terminalId, "REVOKE", null, null);
    }

    /** Đổi token thiết bị dài hạn lấy token 60 giây, để các service khác tự kiểm được mà không cần hỏi lại. */
    String openDeviceSession(String deviceToken) {
        var terminal = db.sql(ACTIVE + "t.device_token_hash = ?").param(Tokens.hash(deviceToken))
                .query(Terminal.class).optional().orElseThrow(Terminals::unregistered);
        return tokens.sign(TokenUse.DEVICE.claim(), terminal.id(), DEVICE_SESSION, c -> c
                .claim(BloomieJwt.TERMINAL, terminal.id().toString())
                .claim(BloomieJwt.BRANCH, terminal.branchId().toString()));
    }

    Optional<Terminal> byId(UUID id) {
        return db.sql(ACTIVE + "t.id = ?").param(id).query(Terminal.class).optional();
    }

    /** Máy của người gọi, đọc lại từ DB để máy vừa thu hồi thì dừng ngay. */
    Terminal of(Caller caller) {
        if (caller.terminalId() == null) throw Caller.forbidden();
        return byId(caller.terminalId()).orElseThrow(Terminals::unregistered);
    }

    private static ApiException unregistered() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "TERMINAL_NOT_REGISTERED", "Máy này chưa được đăng ký.");
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy.");
    }
}
