package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.util.Base64;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import vn.bloomie.security.ApiException;

/** Ảnh sản phẩm, ảnh đánh giá và ảnh hàng lỗi. Địa chỉ ảnh là mã ngẫu nhiên nên không đoán ra được. */
@Component
class WebPhotos {
    record Photo(String type, byte[] data) {}

    /** Kèm tiền tố của ảnh gửi lên và những byte đầu tiên phải có. */
    private static final Pattern FORM = Pattern.compile("data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)");
    private static final int MAX_BYTES = 1_500_000;

    private final JdbcClient db;
    private final Clock clock;

    WebPhotos(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    List<UUID> save(List<String> photos, int max) {
        if (photos == null) return List.of();
        if (photos.size() > max) throw invalid("Chỉ gửi được tối đa " + max + " ảnh.");
        return photos.stream().map(this::save).toList();
    }

    UUID save(String photo) {
        // Chặn trước khi giải mã để ảnh quá lớn không chiếm bộ nhớ.
        if (photo == null || photo.length() > MAX_BYTES * 4 / 3 + 100) throw invalid("Ảnh lớn quá, bạn chọn ảnh khác nhé.");
        var parts = FORM.matcher(photo);
        if (!parts.matches()) throw invalid("Tệp này không phải ảnh.");
        byte[] data;
        try {
            data = Base64.getDecoder().decode(parts.group(2));
        } catch (IllegalArgumentException e) {
            throw invalid("Tệp này không phải ảnh.");
        }
        if (!looksLike(parts.group(1), data)) throw invalid("Tệp này không phải ảnh.");
        var id = UUID.randomUUID();
        db.sql("INSERT INTO web_photo (id, type, data, created_at) VALUES (?, ?, ?, ?)")
                .params(id, parts.group(1), data, Timestamp.from(clock.instant())).update();
        return id;
    }

    Optional<Photo> find(UUID id) {
        return db.sql("SELECT type, data FROM web_photo WHERE id = ?").param(id)
                .query((row, n) -> new Photo(row.getString("type"), row.getBytes("data"))).optional();
    }

    private static boolean looksLike(String type, byte[] data) {
        if (data.length < 12) return false;
        return switch (type) {
            case "image/jpeg" -> (data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xD8;
            case "image/png" -> (data[0] & 0xFF) == 0x89 && data[1] == 'P' && data[2] == 'N' && data[3] == 'G';
            default -> data[0] == 'R' && data[1] == 'I' && data[2] == 'F' && data[3] == 'F' && data[8] == 'W' && data[9] == 'E';
        };
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PHOTO_INVALID", message);
    }
}
