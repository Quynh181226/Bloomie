package vn.bloomie.commerce;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.Semaphore;
import java.util.function.Supplier;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.security.ApiException;

/**
 * Tài khoản khách của website, tách hẳn tài khoản nhân viên (US-WEB-05). Phiên là một mã ngẫu nhiên, DB chỉ giữ bản băm.
 * Có số điện thoại trong hồ sơ không có nghĩa là được xem đơn của số đó, vì số chưa ai xác nhận: xem {@link WebOrders#lookup}.
 */
@Service
class WebAccounts {
    record Account(UUID id, UUID customerId, String email, String name, String phone, String size, String shoe, String skin, boolean news) {}

    record Address(UUID id, String name, String phone, String province, String ward, String street, boolean isDefault) {}

    record Profile(String email, String name, String phone, List<Address> addresses, List<String> favorites, String size, String shoe,
                   String skin, boolean news) {}

    /** Mục nào không đổi thì để null. */
    record Change(String name, String phone, String size, String shoe, String skin, Boolean news, List<Address> addresses, List<String> favorites) {}

    record Sent(Instant expiresAt) {}

    record Session(String token) {}

    private record Login(UUID id, String passwordHash) {}

    private record Code(UUID id, String codeHash) {}

    private enum Purpose { VERIFY, RESET }

    static final Duration CODE_LIFE = Duration.ofMinutes(5);
    static final Duration SESSION_LIFE = Duration.ofDays(30);
    static final int CODE_TRIES = 3;
    static final int LOGIN_TRIES = 5;
    static final Duration LOGIN_LOCK = Duration.ofMinutes(15);
    private static final int CODES_PER_HOUR = 5;
    private static final String SELECT = """
            SELECT a.id, a.customer_id, a.email, c.name, a.phone, a.size, a.shoe, a.skin, a.news
            FROM web_account a JOIN customer c ON c.id = a.customer_id""";

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final Attempts attempts;
    private final WebMailer mail;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();
    private final Argon2PasswordEncoder argon2 = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    /** Mỗi lần băm tốn 16 MB, nên chỉ cho vài lượt chạy cùng lúc để không hết bộ nhớ. */
    private final Semaphore turns = new Semaphore(4, true);
    private final String nobody;

    WebAccounts(JdbcClient db, TransactionTemplate tx, Attempts attempts, WebMailer mail, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.attempts = attempts;
        this.mail = mail;
        this.clock = clock;
        this.nobody = argon2.encode(secret());
    }

    Optional<Account> signedIn(String token) {
        if (token == null || token.isBlank()) return Optional.empty();
        return db.sql(SELECT + " JOIN web_session s ON s.account_id = a.id WHERE s.token_hash = ? AND s.expires_at > ?")
                .params(hash(token), Timestamp.from(clock.instant())).query(Account.class).optional();
    }

    Account require(String token) {
        return signedIn(token).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "SIGNED_OUT", "Bạn cần đăng nhập lại."));
    }

    /** Email không có tài khoản vẫn băm và đếm như thật, để không ai dò được email nào đã đăng ký. */
    Session signIn(String typed, String password) {
        var email = email(typed);
        var key = "login:" + email;
        var left = attempts.claim(key, LOGIN_TRIES, LOGIN_LOCK);
        var found = db.sql("SELECT id, password_hash FROM web_account WHERE email = ? AND email_verified_at IS NOT NULL").param(email)
                .query(Login.class).optional().orElse(null);
        var right = limited(() -> argon2.matches(password, found == null ? nobody : found.passwordHash()));
        if (found == null || !right) {
            var wrong = new ApiException(HttpStatus.UNAUTHORIZED, "LOGIN_WRONG", "Email hoặc mật khẩu chưa đúng.");
            throw left == 0 ? wrong.with("until", attempts.until(key, LOGIN_TRIES, LOGIN_LOCK)) : wrong;
        }
        attempts.clear(key);
        return open(found.id());
    }

    void signOut(String token) {
        if (token != null) db.sql("DELETE FROM web_session WHERE token_hash = ?").param(hash(token)).update();
    }

    /** Tài khoản chỉ dùng được sau khi nhập đúng mã gửi tới email. */
    Sent startSignUp(UUID store, String name, String typed, String password) {
        var email = email(typed);
        var hashed = limited(() -> argon2.encode(password));
        limitCodes(email);
        var id = tx.execute(t -> {
            db.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))").param("account:" + email).query().singleRow();
            var known = db.sql("SELECT id, email_verified_at IS NOT NULL AS used, customer_id FROM web_account WHERE email = ?").param(email)
                    .query((row, n) -> row.getBoolean("used") ? null : row.getObject("id", UUID.class)).list();
            if (known.contains(null)) throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "Email này đã có tài khoản.");
            if (!known.isEmpty()) {
                db.sql("UPDATE web_account SET password_hash = ? WHERE id = ?").params(hashed, known.getFirst()).update();
                db.sql("UPDATE customer SET name = ? WHERE id = (SELECT customer_id FROM web_account WHERE id = ?)")
                        .params(Texts.tidy(name), known.getFirst()).update();
                return known.getFirst();
            }
            var customer = UUID.randomUUID();
            var account = UUID.randomUUID();
            db.sql("INSERT INTO customer (id, store_id, name, email) VALUES (?, ?, ?, ?)").params(customer, store, Texts.tidy(name), email).update();
            db.sql("INSERT INTO web_account (id, customer_id, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)")
                    .params(account, customer, email, hashed, now()).update();
            return account;
        });
        return sendCode(id, email, Purpose.VERIFY);
    }

    Session finishSignUp(String typed, String code) {
        var account = useCode(email(typed), code, Purpose.VERIFY, true);
        db.sql("UPDATE web_account SET email_verified_at = ? WHERE id = ?").params(now(), account).update();
        return open(account);
    }

    /** Luôn báo đã gửi, kể cả khi email chưa có tài khoản. */
    Sent requestCode(String typed) {
        var email = email(typed);
        limitCodes(email);
        var account = db.sql("SELECT id FROM web_account WHERE email = ? AND email_verified_at IS NOT NULL").param(email).query(UUID.class).optional();
        return account.map(id -> sendCode(id, email, Purpose.RESET)).orElseGet(() -> {
            attempts.clear("code:" + email);
            return new Sent(clock.instant().plus(CODE_LIFE));
        });
    }

    void checkCode(String email, String code) {
        useCode(email(email), code, Purpose.RESET, false);
    }

    /** Đổi mật khẩu thì mọi nơi đang đăng nhập đều phải đăng nhập lại. */
    Session reset(String typed, String code, String password) {
        var email = email(typed);
        var account = useCode(email, code, Purpose.RESET, true);
        var hashed = limited(() -> argon2.encode(password));
        tx.executeWithoutResult(t -> {
            db.sql("UPDATE web_account SET password_hash = ? WHERE id = ?").params(hashed, account).update();
            db.sql("DELETE FROM web_session WHERE account_id = ?").param(account).update();
        });
        attempts.clear("login:" + email);
        return open(account);
    }

    Profile profile(Account a) {
        var addresses = db.sql("""
                SELECT id, receiver_name AS name, phone, province, ward, detail AS street, is_default FROM customer_address
                WHERE customer_id = ? ORDER BY is_default DESC, receiver_name, id""").param(a.customerId()).query(Address.class).list();
        var favorites = db.sql("""
                SELECT p.web_slug FROM wishlist_item w JOIN product p ON p.id = w.product_id
                WHERE w.account_id = ? AND p.web_slug IS NOT NULL ORDER BY w.created_at""").param(a.id()).query(String.class).list();
        return new Profile(a.email(), a.name(), text(a.phone()), addresses, favorites, text(a.size()), text(a.shoe()), text(a.skin()), a.news());
    }

    @Transactional
    void save(Account a, Change c) {
        if (c.name() != null) db.sql("UPDATE customer SET name = ? WHERE id = ?").params(Texts.tidy(c.name()), a.customerId()).update();
        db.sql("""
                UPDATE web_account SET phone = coalesce(?, phone), size = coalesce(?, size), shoe = coalesce(?, shoe), skin = coalesce(?, skin),
                       news = coalesce(?, news) WHERE id = ?""")
                .params(Arrays.asList(c.phone() == null ? null : Texts.phone(c.phone()), c.size(), c.shoe(), c.skin(), c.news(), a.id())).update();
        if (c.addresses() != null) {
            db.sql("DELETE FROM customer_address WHERE customer_id = ?").param(a.customerId()).update();
            for (var i = 0; i < c.addresses().size(); i++) {
                var d = c.addresses().get(i);
                var index = i;
                var main = c.addresses().stream().noneMatch(Address::isDefault) ? i == 0
                        : d.isDefault() && c.addresses().subList(0, index).stream().noneMatch(Address::isDefault);
                db.sql("""
                        INSERT INTO customer_address (id, customer_id, receiver_name, phone, province, ward, detail, is_default)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""")
                        .params(UUID.randomUUID(), a.customerId(), Texts.tidy(d.name()), Texts.phone(d.phone()), d.province(), Texts.tidy(d.ward()),
                                Texts.tidy(d.street()), main).update();
            }
        }
        if (c.favorites() != null) {
            db.sql("DELETE FROM wishlist_item WHERE account_id = ?").param(a.id()).update();
            var at = clock.instant();
            for (var i = 0; i < c.favorites().size(); i++) {
                db.sql("""
                        INSERT INTO wishlist_item (account_id, product_id, created_at) SELECT ?, id, ? FROM product WHERE web_slug = ?
                        ON CONFLICT DO NOTHING""").params(a.id(), Timestamp.from(at.plusMillis(i)), c.favorites().get(i)).update();
            }
        }
    }

    /** Xóa hẳn thông tin cá nhân. Đơn đã đặt vẫn còn để đối soát, nhưng không gắn với tài khoản nữa. */
    @Transactional
    void remove(Account a) {
        db.sql("SELECT id FROM web_account WHERE id = ? FOR UPDATE").param(a.id()).query(UUID.class).single();
        var running = db.sql("SELECT count(*) FROM sales_order WHERE account_id = ? AND status IN ('NEW', 'PACKING', 'SHIPPING')").param(a.id())
                .query(Integer.class).single();
        if (running > 0) throw blocked("Còn " + running + " đơn đang xử lý. Chờ đơn xong rồi mới xóa được.");
        var tickets = db.sql("""
                SELECT count(*) FROM sales_return r JOIN sales_order o ON o.id = r.order_id
                WHERE o.account_id = ? AND r.status NOT IN ('DONE', 'REJECTED', 'CANCELLED')""").param(a.id()).query(Integer.class).single();
        if (tickets > 0) throw blocked("Còn " + tickets + " phiếu đổi trả đang xử lý. Chờ phiếu xong rồi mới xóa được.");
        for (var sql : List.of("UPDATE sales_order SET account_id = NULL WHERE account_id = ?", "UPDATE booking SET account_id = NULL WHERE account_id = ?",
                "DELETE FROM web_session WHERE account_id = ?", "DELETE FROM web_code WHERE account_id = ?",
                "DELETE FROM wishlist_item WHERE account_id = ?")) {
            db.sql(sql).param(a.id()).update();
        }
        db.sql("DELETE FROM customer_address WHERE customer_id = ?").param(a.customerId()).update();
        db.sql("DELETE FROM web_account WHERE id = ?").param(a.id()).update();
        db.sql("DELETE FROM customer WHERE id = ?").param(a.customerId()).update();
    }

    /** Phiên hết hạn, mã cũ và người đăng ký dở quá một ngày. */
    @Transactional
    void forgetOld() {
        db.sql("DELETE FROM web_session WHERE expires_at < ?").param(now()).update();
        var dayAgo = Timestamp.from(clock.instant().minus(Duration.ofDays(1)));
        db.sql("DELETE FROM web_code WHERE expires_at < ?").param(dayAgo).update();
        var left = db.sql("""
                DELETE FROM web_account a WHERE email_verified_at IS NULL AND created_at < ?
                AND NOT EXISTS (SELECT FROM web_code WHERE account_id = a.id) RETURNING customer_id""").param(dayAgo).query(UUID.class).list();
        if (!left.isEmpty()) db.sql("DELETE FROM customer WHERE id IN (:ids)").param("ids", left).update();
    }

    private void limitCodes(String email) {
        attempts.claim("sent:" + email, CODES_PER_HOUR, Duration.ofHours(1));
    }

    private Sent sendCode(UUID account, String email, Purpose purpose) {
        var code = "%06d".formatted(random.nextInt(1_000_000));
        var expires = clock.instant().plus(CODE_LIFE);
        // Băm bằng Argon2 nên lộ DB cũng không kịp dò ra mã trong 5 phút.
        var hashed = limited(() -> argon2.encode(code));
        db.sql("UPDATE web_code SET used_at = ? WHERE account_id = ? AND used_at IS NULL").params(now(), account).update();
        db.sql("INSERT INTO web_code (id, account_id, purpose, code_hash, expires_at) VALUES (?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), account, purpose.name(), hashed, Timestamp.from(expires)).update();
        attempts.clear("code:" + email);
        mail.later(email, purpose == Purpose.VERIFY ? "Mã xác nhận email Bloomie" : "Mã đặt lại mật khẩu Bloomie", """
                Mã của bạn là %s, dùng được trong 5 phút.

                Đừng đưa mã này cho ai. Nếu bạn không yêu cầu, bạn bỏ qua email này nhé.""".formatted(code));
        return new Sent(expires);
    }

    /** Sai đủ số lần, quá giờ hoặc chưa từng xin mã thì đều phải xin mã mới. */
    private UUID useCode(String email, String typed, Purpose purpose, boolean finish) {
        int left;
        try {
            left = attempts.claim("code:" + email, CODE_TRIES, CODE_LIFE);
        } catch (ApiException e) {
            throw expired();
        }
        if (!attempts.any("sent:" + email, CODE_LIFE)) throw expired();
        var sent = db.sql("""
                SELECT c.id, c.code_hash FROM web_code c JOIN web_account a ON a.id = c.account_id
                WHERE a.email = ? AND c.purpose = ? AND c.used_at IS NULL AND c.expires_at > ? ORDER BY c.expires_at DESC LIMIT 1""")
                .params(email, purpose.name(), now()).query(Code.class).optional().orElse(null);
        var right = limited(() -> argon2.matches(typed, sent == null ? nobody : sent.codeHash()));
        if (sent == null || !right) {
            if (left == 0) throw expired();
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "CODE_WRONG", "Mã chưa đúng, còn " + left + " lần thử.").with("left", left);
        }
        attempts.clear("code:" + email);
        if (finish && db.sql("UPDATE web_code SET used_at = ? WHERE id = ? AND used_at IS NULL").params(now(), sent.id()).update() == 0) throw expired();
        return db.sql("SELECT account_id FROM web_code WHERE id = ?").param(sent.id()).query(UUID.class).single();
    }

    private Session open(UUID account) {
        var token = secret();
        db.sql("INSERT INTO web_session (token_hash, account_id, expires_at) VALUES (?, ?, ?)")
                .params(hash(token), account, Timestamp.from(clock.instant().plus(SESSION_LIFE))).update();
        return new Session(token);
    }

    private <T> T limited(Supplier<T> work) {
        turns.acquireUninterruptibly();
        try {
            return work.get();
        } finally {
            turns.release();
        }
    }

    private String secret() {
        var bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private Timestamp now() {
        return Timestamp.from(clock.instant());
    }

    private static String email(String typed) {
        return typed.strip().toLowerCase(Locale.ROOT);
    }

    private static String text(String value) {
        return Objects.requireNonNullElse(value, "");
    }

    private static ApiException expired() {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "CODE_EXPIRED", "Mã đã hết hạn. Bạn bấm Gửi lại mã nhé.");
    }

    private static ApiException blocked(String message) {
        return new ApiException(HttpStatus.CONFLICT, "ACCOUNT_BUSY", message);
    }
}
