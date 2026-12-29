package vn.bloomie.notification;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.events.Event;
import vn.bloomie.security.ApiException;

/** Hộp thư của từng người (M-70, US-SYS-04). */
@Service
class Inbox {
    /** @param deepLink đường dẫn trong app, mở khi bấm */
    record Notification(UUID id, String type, String title, String deepLink, Instant readAt, Instant createdAt) {}

    /** @param unread tính cả thông báo cũ hơn danh sách đang trả */
    record Mine(int unread, List<Notification> notifications) {}

    private static final int MOST = 50;

    private final JdbcClient db;

    Inbox(JdbcClient db) {
        this.db = db;
    }

    @Transactional
    void receive(Event event) {
        if (db.sql("INSERT INTO processed_event (event_id) VALUES (?) ON CONFLICT DO NOTHING").param(event.eventId()).update() == 0) return;
        for (var notice : Notice.of(event)) {
            // Sửa một ca mấy lần liền thì hộp thư vẫn một dòng, giờ mới nhất.
            db.sql("DELETE FROM notification WHERE user_id = ? AND type = ? AND title = ? AND deep_link = ? AND read_at IS NULL")
                    .params(notice.userId(), event.type(), notice.title(), notice.deepLink()).update();
            db.sql("INSERT INTO notification (id, user_id, type, title, deep_link, created_at) VALUES (?, ?, ?, ?, ?, clock_timestamp())")
                    .params(UUID.randomUUID(), notice.userId(), event.type(), notice.title(), notice.deepLink()).update();
        }
    }

    Mine of(UUID userId) {
        return new Mine(db.sql("SELECT count(*) FROM notification WHERE user_id = ? AND read_at IS NULL").param(userId).query(Integer.class).single(),
                db.sql("""
                        SELECT id, type, title, deep_link, read_at, created_at FROM notification
                        WHERE user_id = ? ORDER BY created_at DESC, id LIMIT ?""").params(userId, MOST).query(Notification.class).list());
    }

    void read(UUID userId, UUID id) {
        if (db.sql("UPDATE notification SET read_at = coalesce(read_at, now()) WHERE id = ? AND user_id = ?").params(id, userId).update() == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Thông báo này không còn nữa.");
        }
    }
}
