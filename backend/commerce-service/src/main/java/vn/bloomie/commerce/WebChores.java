package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mail.MailException;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Việc máy tự làm cho website: báo có hàng lại, đóng phiếu quá hạn mang hàng tới, dọn mã và phiên cũ. */
@Component
@EnableScheduling
class WebChores {
    private record Waiting(UUID id, String email, UUID variantId, String slug, String name, String variant) {}

    private static final Logger LOG = LoggerFactory.getLogger(WebChores.class);

    private final JdbcClient db;
    private final ShopPlaces places;
    private final StockHolds holds;
    private final WebReturns returns;
    private final WebAccounts accounts;
    private final Attempts attempts;
    private final WebMailer mail;
    private final Clock clock;

    WebChores(JdbcClient db, ShopPlaces places, StockHolds holds, WebReturns returns, WebAccounts accounts, Attempts attempts, WebMailer mail, Clock clock) {
        this.db = db;
        this.places = places;
        this.holds = holds;
        this.returns = returns;
        this.accounts = accounts;
        this.attempts = attempts;
        this.mail = mail;
        this.clock = clock;
    }

    /** Email hỏng thì để đó, lần sau gửi lại. */
    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT5M")
    void tellBackInStock() {
        var waiting = db.sql("SELECT r.id, r.email, r.variant_id, p.web_slug AS slug, coalesce(p.web_name, p.name) AS name, " + WebCatalog.OPTION + """
                 AS variant FROM restock_request r JOIN product_variant v ON v.id = r.variant_id JOIN product p ON p.id = v.product_id
                WHERE r.notified_at IS NULL AND p.web_enabled ORDER BY r.id LIMIT 200""").query(Waiting.class).list();
        if (waiting.isEmpty()) return;
        var left = holds.available(places.get().warehouse());
        for (var w : waiting) {
            if (left.getOrDefault(w.variantId(), 0) <= 0) continue;
            var name = w.variant().isEmpty() ? w.name() : w.name() + " (" + w.variant() + ")";
            try {
                mail.now(w.email(), w.name() + " đã có hàng lại", name + " đã có hàng lại trên website.\n\n" + mail.link("/products/" + w.slug()));
            } catch (MailException e) {
                LOG.warn("Chưa gửi được email báo có hàng: {}", e.getMessage());
                return;
            }
            db.sql("UPDATE restock_request SET notified_at = ? WHERE id = ?").params(Timestamp.from(clock.instant()), w.id()).update();
        }
    }

    @Scheduled(initialDelayString = "PT2M", fixedDelayString = "PT1H")
    void tidyUp() {
        returns.closeLate();
        accounts.forgetOld();
        attempts.forgetOld();
        // Địa chỉ email chỉ giữ tới khi báo xong.
        db.sql("DELETE FROM restock_request WHERE notified_at < ?").param(Timestamp.from(clock.instant().minus(Duration.ofDays(1)))).update();
    }
}
