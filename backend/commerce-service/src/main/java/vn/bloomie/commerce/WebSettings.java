package vn.bloomie.commerce;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Phí giao, cách trả tiền, tạm đóng website (W-36) và các khối trên trang chủ (W-35). */
@Service
class WebSettings {
    static final String CAPITAL = "Hà Nội";
    private static final long MAX_FEE = 1_000_000;

    /** @param reopenAt website tạm đóng tới lúc này, trống là đang mở */
    record Rules(@Min(0) @Max(MAX_FEE) long capitalFee, @Min(0) @Max(MAX_FEE) long otherFee,
                 @Min(0) @Max(100_000_000) long freeFrom, boolean nationwide, boolean cod, boolean transfer,
                 @Min(1) @Max(72) int replyHours, Instant reopenAt) {
        /** Phí là số MẪU, chờ chốt với đơn vị giao hàng. */
        static final Rules INITIAL = new Rules(20_000, 35_000, 500_000, true, true, true, 24, null);

        long shipping(String province, long subtotal) {
            if (subtotal >= freeFrom) return 0;
            return province.equals(CAPITAL) ? capitalFee : otherFee;
        }
    }

    record Block(@NotBlank @Size(max = 30) String key, boolean on) {}

    record Banner(@NotBlank @Size(max = 80) String title, @NotBlank @Size(max = 30) String button,
                  @NotBlank @Size(max = 200) String href, @NotNull @Size(max = 4) List<@NotBlank @Size(max = 180) String> picks) {}

    record Home(@NotNull @Size(max = 20) List<@Valid @NotNull Block> blocks, @Valid @NotNull Banner banner) {}

    private final JdbcClient db;
    private final Outbox outbox;
    private final ObjectMapper json;
    private final Clock clock;

    WebSettings(JdbcClient db, Outbox outbox, ObjectMapper json, Clock clock) {
        this.db = db;
        this.outbox = outbox;
        this.json = json;
        this.clock = clock;
    }

    Rules rules(UUID store) {
        return read(store, "settings", Rules.class).orElse(Rules.INITIAL);
    }

    /** Trống khi chưa ai sửa, website dùng thứ tự có sẵn. */
    Optional<Home> home(UUID store) {
        return read(store, "home", Home.class);
    }

    /** Khách không đặt được lúc tạm đóng, đơn đã đặt vẫn tra cứu và đổi trả được. */
    Rules requireOpen(UUID store) {
        var rules = rules(store);
        if (rules.reopenAt() != null && rules.reopenAt().isAfter(clock.instant())) {
            throw new ApiException(HttpStatus.CONFLICT, "SHOP_CLOSED", "Website đang tạm đóng nên chưa nhận đơn mới.")
                    .with("reopenAt", rules.reopenAt());
        }
        return rules;
    }

    @Transactional
    void change(Caller caller, Rules next) {
        caller.requireAnywhere(Permission.WEB_SETTINGS, Action.UPDATE);
        if (!next.cod() && !next.transfer()) throw invalid("Cần bật ít nhất một cách trả tiền.");
        if (next.reopenAt() != null && !next.reopenAt().isAfter(clock.instant())) throw invalid("Giờ mở lại phải ở phía trước.");
        var store = caller.requireStore();
        var before = rules(store);
        save(store, "settings", next);
        outbox.audit(caller.userId(), "web_settings", store, "WEB_SETTINGS_CHANGED", before, next);
    }

    @Transactional
    void changeHome(Caller caller, Home next) {
        caller.requireAnywhere(Permission.WEB_HOME, Action.UPDATE);
        // Nút chỉ dẫn tới trang trong website.
        if (!next.banner().href().matches("/(?![/\\\\]).*")) throw invalid("Trang mở ra phải nằm trong website.");
        var store = caller.requireStore();
        var before = home(store).orElse(null);
        save(store, "home", next);
        outbox.audit(caller.userId(), "web_settings", store, "WEB_HOME_CHANGED", before, next);
    }

    private <T> Optional<T> read(UUID store, String column, Class<T> type) {
        return db.sql("SELECT " + column + "::text FROM web_settings WHERE store_id = ? AND " + column + " IS NOT NULL").param(store)
                .query(String.class).optional().map(text -> {
                    try {
                        return json.readValue(text, type);
                    } catch (JsonProcessingException e) {
                        throw new IllegalStateException(e);
                    }
                });
    }

    private void save(UUID store, String column, Object value) {
        try {
            db.sql("INSERT INTO web_settings (store_id, " + column + ", updated_at) VALUES (?, ?::jsonb, ?) ON CONFLICT (store_id) DO UPDATE SET "
                            + column + " = excluded." + column + ", updated_at = excluded.updated_at")
                    .params(store, json.writeValueAsString(value), Timestamp.from(clock.instant())).update();
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "SETTING_INVALID", message);
    }
}
