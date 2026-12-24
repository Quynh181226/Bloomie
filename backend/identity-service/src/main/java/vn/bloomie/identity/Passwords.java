package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.identity.Sessions.TokenPair;
import vn.bloomie.security.ApiException;

/** Quên và đổi mật khẩu (FR-SYS-03, D-072). */
@Service
class Passwords {
    static final Duration CODE_LIFE = Duration.ofMinutes(5);
    static final Duration RESEND_WAIT = Duration.ofSeconds(60);
    private static final int MAX_GUESSES = 5;
    /** Giả định của bản đầu, để không ai làm đầy hộp thư hay dò mã liên tục. */
    private static final int MAX_CODES_PER_HOUR = 5;

    private static final Pattern STRONG = Pattern.compile("(?=.*\\p{L})(?=.*\\d).{8,128}", Pattern.DOTALL);
    private static final Logger log = LoggerFactory.getLogger(Passwords.class);

    private record NewCode(String email, String code) {}

    private record Guess(UUID id, String codeHash) {}

    private final JdbcClient db;
    private final Accounts accounts;
    private final Login login;
    private final Sessions sessions;
    private final PasswordEncoder encoder;
    private final KeyedHash keyedHash;
    private final CodeMailer mailer;
    private final TransactionTemplate tx;
    private final Clock clock;

    Passwords(JdbcClient db, Accounts accounts, Login login, Sessions sessions, PasswordEncoder encoder,
              KeyedHash keyedHash, CodeMailer mailer, TransactionTemplate tx, Clock clock) {
        this.db = db;
        this.accounts = accounts;
        this.login = login;
        this.sessions = sessions;
        this.encoder = encoder;
        this.keyedHash = keyedHash;
        this.mailer = mailer;
        this.tx = tx;
        this.clock = clock;
    }

    /** Chạy nền: người gọi nhận câu trả lời giống nhau, nhanh như nhau, dù email có tài khoản hay không. */
    @Async
    void sendCode(String email) {
        try {
            var created = tx.execute(status -> createCode(Accounts.clean(email)));
            if (created != null) mailer.send(created.email(), created.code());
        } catch (RuntimeException e) {
            log.error("Could not send password reset code: {}", e.getClass().getSimpleName());
        }
    }

    private NewCode createCode(String email) {
        // Khóa dòng tài khoản để hai yêu cầu cùng lúc không tạo ra hai mã.
        var user = db.sql("SELECT id FROM app_user WHERE lower(email) = ? AND status = 'active' FOR UPDATE")
                .param(email).query(UUID.class).optional().orElse(null);
        if (user == null) return null;
        var now = clock.instant();
        var recent = db.sql("""
                SELECT count(*) FILTER (WHERE expires_at > ?) >= 1 OR count(*) >= ?
                FROM email_code WHERE user_id = ? AND expires_at > ?""")
                .params(Timestamp.from(now.plus(CODE_LIFE).minus(RESEND_WAIT)), MAX_CODES_PER_HOUR, user,
                        Timestamp.from(now.plus(CODE_LIFE).minus(Duration.ofHours(1))))
                .query(Boolean.class).single();
        if (recent) return null;

        db.sql("UPDATE email_code SET used_at = ? WHERE user_id = ? AND used_at IS NULL")
                .params(Timestamp.from(now), user).update();
        var id = UUID.randomUUID();
        var code = Tokens.sixDigits();
        db.sql("INSERT INTO email_code (id, user_id, code_hash, expires_at) VALUES (?, ?, ?, ?)")
                .params(id, user, keyedHash.emailCode(id, code), Timestamp.from(now.plus(CODE_LIFE))).update();
        return new NewCode(email, code);
    }

    TokenPair reset(String email, String code, String newPassword, Client client) {
        requireStrong(newPassword);
        var account = accounts.byLogin(Accounts.clean(email)).filter(Accounts.Account::active).orElseThrow(Passwords::invalidCode);
        // Tính lượt đoán trước khi so mã, và ghi hẳn xuống DB dù đoán sai.
        var guess = db.sql("""
                UPDATE email_code SET attempts = attempts + 1
                WHERE user_id = ? AND used_at IS NULL AND expires_at > ? AND attempts < ?
                RETURNING id, code_hash""")
                .params(account.id(), Timestamp.from(clock.instant()), MAX_GUESSES)
                .query(Guess.class).optional().orElseThrow(Passwords::invalidCode);
        if (!guess.codeHash().equals(keyedHash.emailCode(guess.id(), code))) throw invalidCode();

        var hash = encoder.encode(newPassword);
        return tx.execute(status -> {
            var used = db.sql("UPDATE email_code SET used_at = ? WHERE id = ? AND used_at IS NULL")
                    .params(Timestamp.from(clock.instant()), guess.id()).update();
            if (used == 0) throw invalidCode();
            return replace(account.id(), hash, client);
        });
    }

    TokenPair change(UUID userId, String current, String next, Client client) {
        login.verify(accounts.byId(userId).orElseThrow(), current);
        requireStrong(next);
        if (next.equals(current)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PASSWORD_UNCHANGED", "Mật khẩu mới phải khác mật khẩu đang dùng.");
        }
        var hash = encoder.encode(next);
        return tx.execute(status -> replace(userId, hash, client));
    }

    private TokenPair replace(UUID userId, String hash, Client client) {
        db.sql("UPDATE app_user SET password_hash = ?, must_set_password = false, failed_login_count = 0, locked_until = NULL WHERE id = ?")
                .params(hash, userId).update();
        sessions.endAll(userId);
        return sessions.open(userId, client);
    }

    private static void requireStrong(String password) {
        if (!STRONG.matcher(password).matches()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "WEAK_PASSWORD", "Mật khẩu cần ít nhất 8 ký tự, có chữ và số.");
        }
    }

    private static ApiException invalidCode() {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "CODE_INVALID", "Mã chưa đúng hoặc đã hết hạn.");
    }
}
