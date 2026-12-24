package vn.bloomie.identity;

import java.security.KeyFactory;
import java.security.interfaces.RSAPrivateCrtKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.RSAPublicKeySpec;
import java.time.Clock;
import java.util.Base64;
import java.util.concurrent.Semaphore;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import vn.bloomie.security.BloomieJwt;

@Configuration(proxyBeanMethods = false)
class CryptoConfig {
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }

    @Bean
    RSAKey signingKey(IdentityKeys keys) throws Exception {
        var factory = KeyFactory.getInstance("RSA");
        var secret = (RSAPrivateCrtKey) factory.generatePrivate(
                new PKCS8EncodedKeySpec(Base64.getDecoder().decode(keys.jwtPrivateKey())));
        if (secret.getModulus().bitLength() < 2048) throw new IllegalStateException("JWT_PRIVATE_KEY needs 2048 bits or more");
        var open = (RSAPublicKey) factory.generatePublic(
                new RSAPublicKeySpec(secret.getModulus(), secret.getPublicExponent()));
        return new RSAKey.Builder(open).privateKey(secret).keyIDFromThumbprint().build();
    }

    @Bean
    JwtEncoder jwtEncoder(RSAKey key) {
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)));
    }

    /** Tự kiểm token bằng khóa của mình, không phải gọi vòng qua JWKS. */
    @Bean
    JwtDecoder jwtDecoder(RSAKey key, Clock clock) throws Exception {
        var decoder = NimbusJwtDecoder.withPublicKey(key.toRSAPublicKey()).build();
        decoder.setJwtValidator(BloomieJwt.validator(clock));
        return decoder;
    }

    /** Argon2id tốn 16 MB mỗi lần băm, nên chỉ cho vài lượt chạy cùng lúc để không hết bộ nhớ. */
    @Bean
    PasswordEncoder passwordEncoder() {
        var argon2 = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
        var turns = new Semaphore(4, true);
        return new PasswordEncoder() {
            @Override
            public String encode(CharSequence raw) {
                turns.acquireUninterruptibly();
                try {
                    return argon2.encode(raw);
                } finally {
                    turns.release();
                }
            }

            @Override
            public boolean matches(CharSequence raw, String encoded) {
                turns.acquireUninterruptibly();
                try {
                    return argon2.matches(raw, encoded);
                } finally {
                    turns.release();
                }
            }
        };
    }
}
