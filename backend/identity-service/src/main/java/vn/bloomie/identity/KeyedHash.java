package vn.bloomie.identity;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Base64;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;

/**
 * HMAC-SHA256 cho các mã 6 số (D-078). Băm thường thì chỉ cần thử 1 triệu số là dò ra,
 * còn HMAC thì phải có thêm khóa bí mật nằm ngoài DB.
 */
@Component
class KeyedHash {
    private final SecretKeySpec key;

    KeyedHash(IdentityKeys keys) {
        var bytes = Base64.getDecoder().decode(keys.pinHmacKey());
        if (bytes.length < 32) throw new IllegalStateException("PIN_HMAC_KEY needs 32 bytes or more");
        key = new SecretKeySpec(bytes, "HmacSHA256");
    }

    String pin(String pin) {
        return hash("pin:" + pin);
    }

    String emailCode(java.util.UUID codeId, String code) {
        return hash("email:" + codeId + ":" + code);
    }

    private String hash(String value) {
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(key);
            return HexFormat.of().formatHex(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
