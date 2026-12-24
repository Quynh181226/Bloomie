package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import vn.bloomie.identity.Accounts.Grant;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Role;

/** Phiên đăng nhập: access token 15 phút và refresh token dùng một lần, thu hồi được. */
@Service
class Sessions {
    record TokenPair(String accessToken, String refreshToken, long expiresIn, String home) {}

    private record Session(UUID userId, UUID familyId, Client client, Instant expiresAt) {}

    private final JdbcClient db;
    private final Accounts accounts;
    private final Tokens tokens;
    private final Clock clock;

    Sessions(JdbcClient db, Accounts accounts, Tokens tokens, Clock clock) {
        this.db = db;
        this.accounts = accounts;
        this.tokens = tokens;
        this.clock = clock;
    }

    TokenPair open(UUID userId, Client client) {
        var now = clock.instant();
        db.sql("DELETE FROM refresh_token WHERE user_id = ? AND expires_at <= ?").params(userId, Timestamp.from(now)).update();
        return issue(new Session(userId, UUID.randomUUID(), client, now.plus(client.sessionLength)));
    }

    TokenPair refresh(String token) {
        var hash = Tokens.hash(token);
        var now = Timestamp.from(clock.instant());
        // Một câu lệnh vừa kiểm vừa đánh dấu đã dùng, nên hai lần gọi cùng lúc chỉ một lần được.
        var session = db.sql("""
                UPDATE refresh_token t SET used_at = :now
                WHERE token_hash = :hash AND used_at IS NULL AND expires_at > :now
                  AND NOT EXISTS (SELECT FROM refresh_token f WHERE f.family_id = t.family_id AND f.revoked_at IS NOT NULL)
                RETURNING user_id, family_id, client, expires_at""")
                .param("hash", hash).param("now", now)
                .query((row, n) -> new Session(row.getObject(1, UUID.class), row.getObject(2, UUID.class),
                        Client.valueOf(row.getString(3)), row.getTimestamp(4).toInstant())).optional();
        if (session.isEmpty()) {
            // Mã đã dùng mà xuất hiện lại là dấu hiệu bị chép trộm: dừng cả phiên.
            end(token);
            throw expired();
        }
        if (accounts.byId(session.get().userId()).filter(Accounts.Account::active).isEmpty()) throw expired();
        return issue(session.get());
    }

    /** Dừng phiên chứa mã này. Mã lạ thì bỏ qua. */
    void end(String token) {
        db.sql("""
                UPDATE refresh_token SET revoked_at = :now
                WHERE family_id = (SELECT family_id FROM refresh_token WHERE token_hash = :hash) AND revoked_at IS NULL""")
                .param("hash", Tokens.hash(token)).param("now", Timestamp.from(clock.instant())).update();
    }

    void endAll(UUID userId) {
        db.sql("UPDATE refresh_token SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL")
                .params(Timestamp.from(clock.instant()), userId).update();
    }

    private TokenPair issue(Session session) {
        var grants = accounts.grants(session.userId());
        var refresh = Tokens.random();
        db.sql("INSERT INTO refresh_token (token_hash, family_id, user_id, client, expires_at) VALUES (?, ?, ?, ?, ?)")
                .params(Tokens.hash(refresh), session.familyId(), session.userId(), session.client().name(),
                        Timestamp.from(session.expiresAt())).update();
        // Còn mật khẩu tạm thì token không mang vai trò nào, nên chỉ đổi được mật khẩu, không làm được việc gì khác.
        var account = accounts.byId(session.userId()).orElseThrow();
        var usable = account.mustSetPassword() ? List.<Grant>of() : grants;
        return new TokenPair(tokens.access(session.userId(), account.storeId(), usable), refresh, Tokens.ACCESS.toSeconds(),
                home(session.client(), grants));
    }

    /** Màn mở đầu tiên (sitemap N1): Nhân viên cửa hàng vào máy quầy, kho tổng vào tồn kho. */
    private static String home(Client client, List<Grant> grants) {
        if (client == Client.STAFF_APP) return "M-01";
        if (grants.stream().anyMatch(g -> g.role() != Role.STAFF)) return "W-01";
        return grants.stream().anyMatch(g -> "STORE".equals(g.branchKind())) ? "W-02" : "W-40";
    }

    private static ApiException expired() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "SESSION_EXPIRED", "Phiên đã hết, bạn đăng nhập lại nhé.");
    }
}
