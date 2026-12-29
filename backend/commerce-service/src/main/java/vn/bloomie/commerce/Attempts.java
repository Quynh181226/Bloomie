package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.security.ApiException;

/** Đếm lượt thử theo từng email hoặc số điện thoại, để không ai dò được mật khẩu hay mã đơn của người khác. */
@Component
class Attempts {
    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final Clock clock;

    Attempts(JdbcClient db, PlatformTransactionManager transactions, Clock clock) {
        this.db = db;
        // Lượt thử phải còn đó dù việc đang làm bị hủy vì sai mã.
        this.tx = new TransactionTemplate(transactions);
        this.tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.clock = clock;
    }

    /**
     * Giữ trước một lượt rồi mới so, nên gửi nhiều yêu cầu cùng lúc cũng không thêm được lượt. Đúng thì gọi {@link #clear}.
     *
     * @return số lượt còn lại sau lần này
     */
    int claim(String key, int max, Duration window) {
        var now = clock.instant();
        var left = tx.execute(t -> {
            db.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))").param(key).query().singleRow();
            var recent = recent(key, max, now.minus(window));
            if (recent.size() >= max) return -1;
            db.sql("INSERT INTO web_attempt (key, at) VALUES (?, ?)").params(key, Timestamp.from(now)).update();
            return max - recent.size() - 1;
        });
        if (left < 0) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_ATTEMPTS", "Bạn thử nhiều lần quá. Chờ một lúc rồi thử lại nhé.")
                    .with("until", until(key, max, window));
        }
        return left;
    }

    /** Lúc được thử lại sau khi hết lượt. */
    Instant until(String key, int max, Duration window) {
        var recent = recent(key, max, clock.instant().minus(window));
        return recent.isEmpty() ? clock.instant() : recent.getLast().plus(window);
    }

    void clear(String key) {
        db.sql("DELETE FROM web_attempt WHERE key = ?").param(key).update();
    }

    boolean any(String key, Duration window) {
        return !recent(key, 1, clock.instant().minus(window)).isEmpty();
    }

    /** Mới nhất đứng đầu. */
    private List<Instant> recent(String key, int max, Instant from) {
        return db.sql("SELECT at FROM web_attempt WHERE key = ? AND at > ? ORDER BY at DESC, id DESC LIMIT ?").params(key, Timestamp.from(from), max)
                .query((row, n) -> row.getTimestamp(1).toInstant()).list();
    }

    void forgetOld() {
        db.sql("DELETE FROM web_attempt WHERE at < ?").param(Timestamp.from(clock.instant().minus(Duration.ofDays(1)))).update();
    }
}
