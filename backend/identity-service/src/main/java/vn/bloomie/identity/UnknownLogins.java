package vn.bloomie.identity;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Component;
import vn.bloomie.identity.Accounts.Failure;

/**
 * Đếm lần sai cho số điện thoại, email không có tài khoản, theo đúng luật của tài khoản thật.
 * Nếu chỉ tài khoản thật mới bị khóa thì ai cũng dò ra được số nào đang làm ở Bloomie.
 */
@Component
class UnknownLogins {
    private static final int REMEMBERED = 10_000;

    private final Map<String, Failure> failures = new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Failure> eldest) {
            return size() > REMEMBERED;
        }
    };

    synchronized Failure addFailure(String login, Instant now, Instant lockUntil) {
        var last = failures.get(login);
        if (last != null && last.lockedUntil() != null && last.lockedUntil().isAfter(now)) return last;
        var count = last == null || last.lockedUntil() != null ? 1 : last.count() + 1;
        var next = new Failure(count, count >= Accounts.MAX_FAILURES ? lockUntil : null);
        failures.put(login, next);
        return next;
    }
}
