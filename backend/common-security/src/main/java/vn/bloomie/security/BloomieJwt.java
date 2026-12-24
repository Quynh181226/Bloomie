package vn.bloomie.security;

import java.time.Clock;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;

/** Tên các mục trong token và luật kiểm token, dùng chung cho nơi phát và nơi nhận. */
public final class BloomieJwt {
    public static final String ISSUER = "bloomie-identity";
    public static final String USE = "token_use";
    public static final String ROLES = "roles";
    public static final String STORE = "store_id";
    public static final String BRANCH = "branch_id";
    public static final String TERMINAL = "terminal_id";
    public static final String EMPLOYEE = "employee_id";
    public static final String PURPOSE = "purpose";

    private static final List<String> SESSION_USES = Arrays.stream(TokenUse.values()).map(TokenUse::claim).toList();

    private BloomieJwt() {}

    public static OAuth2TokenValidator<Jwt> validator(Clock clock) {
        var time = new JwtTimestampValidator(Duration.ofSeconds(30));
        time.setClock(clock);
        return new DelegatingOAuth2TokenValidator<>(time, new JwtIssuerValidator(ISSUER),
                new JwtClaimValidator<String>(USE, use -> use != null && SESSION_USES.contains(use)));
    }
}
