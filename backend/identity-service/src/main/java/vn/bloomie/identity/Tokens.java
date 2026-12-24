package vn.bloomie.identity;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.stream.Collectors;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;
import vn.bloomie.identity.Accounts.Grant;
import vn.bloomie.security.BloomieJwt;
import vn.bloomie.security.TokenUse;

@Component
class Tokens {
    static final Duration ACCESS = Duration.ofMinutes(15);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final JwtEncoder encoder;
    private final Clock clock;

    Tokens(JwtEncoder encoder, Clock clock) {
        this.encoder = encoder;
        this.clock = clock;
    }

    String access(UUID userId, UUID storeId, List<Grant> grants) {
        var roles = grants.stream().collect(Collectors.groupingBy(g -> g.role().name(),
                Collectors.mapping(g -> g.branchId().toString(), Collectors.toList())));
        return sign(TokenUse.USER.claim(), userId, ACCESS, c -> c
                .claim(BloomieJwt.ROLES, roles).claim(BloomieJwt.STORE, storeId.toString()));
    }

    String sign(String use, UUID subject, Duration life, Consumer<JwtClaimsSet.Builder> more) {
        var now = clock.instant();
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).id(UUID.randomUUID().toString())
                .subject(subject.toString()).issuedAt(now).expiresAt(now.plus(life)).claim(BloomieJwt.USE, use);
        more.accept(claims);
        return encoder.encode(JwtEncoderParameters.from(claims.build())).getTokenValue();
    }

    /** Mã ngẫu nhiên 256 bit cho refresh token và token thiết bị. Trong DB chỉ lưu bản băm. */
    static String random() {
        var bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String sixDigits() {
        return "%06d".formatted(RANDOM.nextInt(1_000_000));
    }

    /** Mật khẩu tạm để đọc cho nhau nghe: bỏ các chữ dễ nhầm, luôn có cả chữ và số. */
    static String temporaryPassword() {
        var letters = "abcdefghkmnpqrstuvwxyz";
        var digits = "23456789";
        var password = new StringBuilder();
        for (var i = 0; i < 10; i++) {
            var from = i % 5 == 4 ? digits : i % 5 == 3 ? digits : letters;
            password.append(from.charAt(RANDOM.nextInt(from.length())));
        }
        return password.toString();
    }

    static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
