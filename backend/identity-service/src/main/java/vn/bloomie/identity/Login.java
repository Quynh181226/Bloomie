package vn.bloomie.identity;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import vn.bloomie.identity.Accounts.Account;
import vn.bloomie.identity.Accounts.Failure;
import vn.bloomie.identity.Sessions.TokenPair;
import vn.bloomie.security.ApiException;

/** FR-SYS-01, FR-SYS-02: sai 5 lần liên tiếp thì khóa 15 phút. */
@Service
class Login {
    private static final Duration LOCK = Duration.ofMinutes(15);

    private final Accounts accounts;
    private final UnknownLogins unknown;
    private final Sessions sessions;
    private final PasswordEncoder passwords;
    private final Clock clock;
    private final String decoyHash;

    Login(Accounts accounts, UnknownLogins unknown, Sessions sessions, PasswordEncoder passwords, Clock clock) {
        this.accounts = accounts;
        this.unknown = unknown;
        this.sessions = sessions;
        this.passwords = passwords;
        this.clock = clock;
        this.decoyHash = passwords.encode(Tokens.random());
    }

    TokenPair login(String login, String password, Client client) {
        var cleaned = Accounts.clean(login);
        var account = accounts.byLogin(cleaned);
        if (account.isEmpty()) {
            passwords.matches(password, decoyHash); // Tốn thời gian như thật, để không đoán được qua tốc độ trả lời.
            var now = clock.instant();
            throw refusal(unknown.addFailure(cleaned, now, now.plus(LOCK)));
        }
        verify(account.get(), password);
        if (!account.get().active()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "Tài khoản đã ngừng dùng. Bạn hỏi Chủ cửa hàng nhé.");
        }
        return sessions.open(account.get().id(), client);
    }

    /** Kiểm mật khẩu và đếm lần sai. Dùng cả khi đổi mật khẩu và lấy mã PIN mới. */
    void verify(Account account, String password) {
        var correct = passwords.matches(password, account.passwordHash());
        var now = clock.instant();
        if (correct && accounts.clearFailures(account.id(), now)) return;
        if (!correct) {
            var failure = accounts.addFailure(account.id(), now, now.plus(LOCK));
            if (failure.isPresent()) throw refusal(failure.get());
        }
        throw locked(accounts.lockedUntil(account.id(), now).orElse(now));
    }

    private static ApiException refusal(Failure failure) {
        if (failure.lockedUntil() != null) return locked(failure.lockedUntil());
        return new ApiException(HttpStatus.UNAUTHORIZED, "WRONG_CREDENTIALS", "Tài khoản hoặc mật khẩu chưa đúng.")
                .with("attemptsLeft", Accounts.MAX_FAILURES - failure.count());
    }

    private static ApiException locked(Instant until) {
        return new ApiException(HttpStatus.TOO_MANY_REQUESTS, "ACCOUNT_LOCKED",
                "Bạn đã nhập sai 5 lần, tài khoản tạm khóa 15 phút.").with("lockedUntil", until.toString());
    }
}
