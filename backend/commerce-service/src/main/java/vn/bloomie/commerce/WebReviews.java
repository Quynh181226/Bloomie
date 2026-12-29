package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Đánh giá của khách đã mua (FR-WEB-09) và màn W-23. */
@Service
class WebReviews {
    /** @param line vị trí của món trong đơn */
    record Draft(int line, int stars, String text, List<String> photos) {}

    /** @param hiddenReason trống là đang hiện trên website */
    record Managed(UUID id, String product, String slug, String variant, String author, String orderCode, int stars, String text, List<UUID> photos,
                   Instant createdAt, String reply, String hiddenReason) {}

    private static final int MAX_PHOTOS = 3;

    private final JdbcClient db;
    private final WebOrders orders;
    private final WebPhotos photos;
    private final Outbox outbox;
    private final Clock clock;

    WebReviews(JdbcClient db, WebOrders orders, WebPhotos photos, Outbox outbox, Clock clock) {
        this.db = db;
        this.orders = orders;
        this.photos = photos;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** @return số bài đã đăng. Mỗi món của đơn viết một bài, món đã viết thì bỏ qua. */
    @Transactional
    int send(UUID orderId, String name, List<Draft> drafts) {
        var order = orders.one(orderId);
        if (order.status() != WebOrders.Status.COMPLETED) return 0;
        var sent = 0;
        for (var draft : drafts) {
            if (draft.line() < 0 || draft.line() >= order.items().size()) continue;
            var item = order.items().get(draft.line());
            if (item.reviewed()) continue;
            sent += db.sql("""
                    INSERT INTO product_review (id, product_id, order_line_id, rating, content, status, created_at, author, variant_name, photos)
                    SELECT ?, product_id, ?, ?, ?, 'VISIBLE', ?, ?, ?, ? FROM product_variant WHERE id = ? ON CONFLICT (order_line_id) DO NOTHING""")
                    .params(Arrays.asList(UUID.randomUUID(), item.id(), draft.stars(), draft.text() == null ? "" : draft.text().strip(),
                            Timestamp.from(clock.instant()), Texts.tidy(name), item.variant(),
                            photos.save(draft.photos(), MAX_PHOTOS).toArray(UUID[]::new), item.variantId())).update();
        }
        return sent;
    }

    List<Managed> all(Caller caller) {
        caller.requireAnywhere(Permission.WEB_REVIEW, Action.VIEW);
        return db.sql("""
                SELECT r.id, coalesce(p.web_name, p.name) AS product, p.web_slug, r.variant_name, r.author, o.code, r.rating, r.content, r.photos,
                       r.created_at, r.reply, CASE r.status WHEN 'HIDDEN' THEN coalesce(r.hidden_reason, '') END AS hidden_reason
                FROM product_review r JOIN product p ON p.id = r.product_id JOIN category c ON c.id = p.category_id
                LEFT JOIN sales_order_line l ON l.id = r.order_line_id LEFT JOIN sales_order o ON o.id = l.order_id
                WHERE c.store_id = ? ORDER BY r.created_at DESC, r.id""").param(caller.requireStore())
                .query((row, n) -> new Managed(row.getObject("id", UUID.class), row.getString("product"), row.getString("web_slug"),
                        row.getString("variant_name"), row.getString("author"), row.getString("code"), row.getInt("rating"), row.getString("content"),
                        WebCatalog.uuids(row.getArray("photos")), row.getTimestamp("created_at").toInstant(), row.getString("reply"),
                        row.getString("hidden_reason"))).list();
    }

    @Transactional
    void reply(Caller caller, UUID id, String text) {
        caller.requireAnywhere(Permission.WEB_REVIEW, Action.UPDATE);
        change(caller, id, "reply = ?, replied_by = ?", "REVIEW_REPLIED", Texts.tidyOrNull(text), caller.userId());
    }

    /** Bài ẩn vẫn còn trong W-23 kèm lý do, không xóa. */
    @Transactional
    void hide(Caller caller, UUID id, String reason) {
        caller.requireAnywhere(Permission.WEB_REVIEW, Action.REMOVE);
        change(caller, id, "status = 'HIDDEN', hidden_reason = ?", "REVIEW_HIDDEN", Texts.tidy(reason));
    }

    @Transactional
    void show(Caller caller, UUID id) {
        caller.requireAnywhere(Permission.WEB_REVIEW, Action.REMOVE);
        change(caller, id, "status = 'VISIBLE', hidden_reason = ?", "REVIEW_SHOWN", (Object) null);
    }

    private void change(Caller caller, UUID id, String set, String action, Object... values) {
        var params = new java.util.ArrayList<>(Arrays.asList(values));
        params.add(id);
        params.add(caller.requireStore());
        var changed = db.sql("UPDATE product_review r SET " + set + " " + """
                 FROM product p JOIN category c ON c.id = p.category_id WHERE p.id = r.product_id AND r.id = ? AND c.store_id = ?""").params(params).update();
        if (changed == 0) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy đánh giá.");
        outbox.audit(caller.userId(), "product_review", id, action, null, values[0]);
    }
}
