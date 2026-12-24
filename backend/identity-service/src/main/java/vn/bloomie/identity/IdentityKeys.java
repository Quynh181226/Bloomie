package vn.bloomie.identity;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Khóa bí mật, chỉ lấy từ biến môi trường.
 *
 * @param jwtPrivateKey khóa RSA ký token, dạng PKCS#8 DER mã hóa base64
 * @param pinHmacKey    khóa HMAC của mã PIN, ít nhất 32 byte, mã hóa base64
 */
@ConfigurationProperties("bloomie.identity")
record IdentityKeys(String jwtPrivateKey, String pinHmacKey) {
    @Override
    public String toString() {
        return "IdentityKeys[hidden]";
    }
}
