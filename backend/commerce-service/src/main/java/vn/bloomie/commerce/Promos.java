package vn.bloomie.commerce;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Mã giảm giá của website (BR-46, W-34). */
@Service
class Promos {
    enum Kind { DISCOUNT, FREESHIP }

    /** @param industries ngành được giảm, trống là mọi ngành */
    record Promo(UUID id, String code, Kind kind, BigDecimal percent, Long amount, long minOrder, List<Industry> industries,
                 Instant startsAt, Instant endsAt, Integer maxUses, int used, boolean active) {}

    record Details(String code, Kind kind, BigDecimal percent, Long amount, long minOrder, List<Industry> industries,
                   Instant startsAt, Instant endsAt, Integer maxUses) {}

    /** Phần khách cần biết để tính thử tiền trong giỏ. */
    record Offer(String code, String label, Kind kind, BigDecimal percent, Long amount, long minOrder, List<Industry> industries) {}

    record Goods(Industry industry, long amount) {}

    /** @param shares tiền giảm của từng dòng hàng, cùng thứ tự với đơn */
    record Applied(List<Promo> used, long discount, List<Long> shares, boolean freeShip, Long min) {}

    private static final String SELECT = """
            SELECT p.id, p.code, p.kind, p.percent, p.amount, p.min_order, p.industries, p.starts_at, p.ends_at, p.max_uses, p.is_active,
                   (SELECT count(*) FROM promo_use u WHERE u.promo_id = p.id AND u.released_at IS NULL) AS used
            FROM promo_code p WHERE p.store_id = :store""";

    private final JdbcClient db;
    private final Outbox outbox;
    private final Clock clock;

    Promos(JdbcClient db, Outbox outbox, Clock clock) {
        this.db = db;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Mã khách gõ ở giỏ hàng. */
    Offer check(UUID store, String typed) {
        var code = clean(typed);
        var promo = db.sql(SELECT + " AND p.code = :code").param("store", store).param("code", code).query(Promos::row).optional()
                .orElseThrow(() -> refused(code, "Mã " + code + " không có hoặc đã hết hạn."));
        requireUsable(promo);
        return offer(promo);
    }

    /** Các mã đang dùng được, gợi ý sẵn ở giỏ hàng và trang Khuyến mãi. */
    List<Offer> open(UUID store) {
        return db.sql(SELECT + " AND p.is_active AND p.starts_at <= :now AND p.ends_at > :now ORDER BY p.kind, p.starts_at DESC, p.code")
                .param("store", store).param("now", Timestamp.from(clock.instant())).query(Promos::row).list().stream()
                .filter(p -> p.maxUses() == null || p.used() < p.maxUses()).map(Promos::offer).toList();
    }

    private static Offer offer(Promo promo) {
        return new Offer(promo.code(), label(promo), promo.kind(), promo.percent(), promo.amount(), promo.minOrder(), promo.industries());
    }

    /**
     * Tính mã cho một đơn, phải gọi trong giao dịch đặt hàng. Khóa mã để hai người không cùng lấy lượt cuối.
     * Đơn chưa đủ mức của mã thì mã không được tính và không mất lượt.
     */
    Applied apply(UUID store, List<String> typed, List<Goods> goods, UUID customer) {
        var codes = typed.stream().map(Promos::clean).distinct().sorted().toList();
        var used = new ArrayList<Promo>();
        var shares = goods.stream().map(g -> 0L).toList();
        if (codes.isEmpty()) return new Applied(used, 0, shares, false, null);
        db.sql("SELECT id FROM promo_code WHERE store_id = :store AND code IN (:codes) ORDER BY id FOR UPDATE")
                .param("store", store).param("codes", codes).query(UUID.class).list();
        var found = db.sql(SELECT + " AND p.code IN (:codes)").param("store", store).param("codes", codes).query(Promos::row).list();
        if (found.size() < codes.size()) {
            var known = found.stream().map(Promo::code).collect(Collectors.toSet());
            var gone = codes.stream().filter(c -> !known.contains(c)).findFirst().orElseThrow();
            throw refused(gone, "Mã " + gone + " không có hoặc đã hết hạn. Bỏ mã để đặt tiếp.");
        }
        if (found.stream().map(Promo::kind).distinct().count() < found.size()) {
            throw refused(codes.getFirst(), "Mỗi đơn chỉ dùng một mã giảm tiền và một mã miễn phí giao.");
        }
        var subtotal = goods.stream().mapToLong(Goods::amount).sum();
        long discount = 0;
        Long min = null;
        for (var promo : found) {
            requireUsable(promo);
            if (subtotal < promo.minOrder()) continue;
            if (promo.kind() == Kind.DISCOUNT) {
                var fits = goods.stream().map(g -> promo.industries().isEmpty() || promo.industries().contains(g.industry()) ? g.amount() : 0L).toList();
                var base = fits.stream().mapToLong(Long::longValue).sum();
                if (base == 0) continue;
                discount = Math.min(base, promo.amount() != null ? promo.amount() : percent(base, promo.percent()));
                shares = Refunds.share(fits, discount);
                min = promo.minOrder() > 0 ? promo.minOrder() : null;
            }
            if (db.sql("SELECT EXISTS (SELECT FROM promo_use WHERE promo_id = ? AND customer_id = ? AND released_at IS NULL)")
                    .params(promo.id(), customer).query(Boolean.class).single()) {
                throw refused(promo.code(), "Số điện thoại này đã dùng mã " + promo.code() + ". Bỏ mã để đặt tiếp.");
            }
            used.add(promo);
        }
        return new Applied(used, discount, shares, used.stream().anyMatch(p -> p.kind() == Kind.FREESHIP), min);
    }

    void use(Applied applied, UUID order, UUID customer) {
        for (var promo : applied.used()) {
            db.sql("INSERT INTO promo_use (id, promo_id, order_id, customer_id) VALUES (?, ?, ?, ?)")
                    .params(UUID.randomUUID(), promo.id(), order, customer).update();
        }
    }

    /** Đơn hủy thì khách dùng lại mã được. */
    void release(UUID order) {
        db.sql("UPDATE promo_use SET released_at = ? WHERE order_id = ? AND released_at IS NULL")
                .params(Timestamp.from(clock.instant()), order).update();
    }

    List<Promo> all(Caller caller) {
        caller.requireAnywhere(Permission.PROMO_CODE, Action.VIEW);
        return db.sql(SELECT + " ORDER BY p.starts_at DESC, p.code").param("store", caller.requireStore()).query(Promos::row).list();
    }

    @Transactional
    UUID add(Caller caller, Details typed) {
        caller.requireAnywhere(Permission.PROMO_CODE, Action.CREATE);
        var id = UUID.randomUUID();
        save(caller, id, checked(typed), true);
        outbox.audit(caller.userId(), "promo_code", id, "PROMO_ADDED", null, typed);
        return id;
    }

    @Transactional
    void change(Caller caller, UUID id, Details typed) {
        caller.requireAnywhere(Permission.PROMO_CODE, Action.UPDATE);
        var before = find(caller, id);
        save(caller, id, checked(typed), false);
        outbox.audit(caller.userId(), "promo_code", id, "PROMO_CHANGED", before, typed);
    }

    @Transactional
    void setActive(Caller caller, UUID id, boolean active) {
        caller.requireAnywhere(Permission.PROMO_CODE, Action.REMOVE);
        find(caller, id);
        db.sql("UPDATE promo_code SET is_active = ? WHERE id = ?").params(active, id).update();
        outbox.audit(caller.userId(), "promo_code", id, active ? "PROMO_RESUMED" : "PROMO_STOPPED", null, null);
    }

    private Promo find(Caller caller, UUID id) {
        return db.sql(SELECT + " AND p.id = :id").param("store", caller.requireStore()).param("id", id).query(Promos::row).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy mã này."));
    }

    private static Details checked(Details d) {
        var code = clean(d.code());
        if (!code.matches("[A-Z0-9]{3,20}")) throw invalid("Mã gồm 3 đến 20 chữ không dấu và số, không có khoảng trắng.");
        if (!d.endsAt().isAfter(d.startsAt())) throw invalid("Ngày kết thúc phải sau ngày bắt đầu.");
        var ship = d.kind() == Kind.FREESHIP;
        if (!ship && (d.percent() == null) == (d.amount() == null)) throw invalid("Nhập mức giảm theo % hoặc theo số tiền.");
        if (!ship && d.percent() != null && (d.percent().signum() <= 0 || d.percent().compareTo(BigDecimal.valueOf(100)) > 0)) {
            throw invalid("Mức giảm từ 1% đến 100%.");
        }
        if (!ship && d.amount() != null && d.amount() <= 0) throw invalid("Số tiền giảm phải lớn hơn 0.");
        return new Details(code, d.kind(), ship ? null : d.percent(), ship ? null : d.amount(), d.minOrder(),
                ship || d.industries() == null ? List.of() : d.industries().stream().distinct().toList(), d.startsAt(), d.endsAt(), d.maxUses());
    }

    private void save(Caller caller, UUID id, Details d, boolean fresh) {
        var industries = d.industries().stream().map(Enum::name).toArray(String[]::new);
        try {
            db.sql(fresh ? """
                    INSERT INTO promo_code (id, store_id, code, kind, percent, amount, min_order, industries, starts_at, ends_at, max_uses)
                    VALUES (:id, :store, :code, :kind, :percent, :amount, :min, :industries, :starts, :ends, :max)""" : """
                    UPDATE promo_code SET code = :code, kind = :kind, percent = :percent, amount = :amount, min_order = :min,
                           industries = :industries, starts_at = :starts, ends_at = :ends, max_uses = :max WHERE id = :id AND store_id = :store""")
                    .param("id", id).param("store", caller.requireStore()).param("code", d.code()).param("kind", d.kind().name())
                    .param("percent", d.percent(), java.sql.Types.NUMERIC).param("amount", d.amount(), java.sql.Types.BIGINT)
                    .param("min", d.minOrder()).param("industries", industries).param("starts", Timestamp.from(d.startsAt()))
                    .param("ends", Timestamp.from(d.endsAt())).param("max", d.maxUses(), java.sql.Types.INTEGER).update();
        } catch (DuplicateKeyException e) {
            throw new ApiException(HttpStatus.CONFLICT, "PROMO_TAKEN", "Mã " + d.code() + " đã có. Bạn đặt mã khác nhé.");
        }
    }

    private void requireUsable(Promo promo) {
        var now = clock.instant();
        if (!promo.active() || !promo.endsAt().isAfter(now)) throw refused(promo.code(), "Mã " + promo.code() + " đã hết hạn.");
        if (promo.startsAt().isAfter(now)) throw refused(promo.code(), "Mã " + promo.code() + " chưa tới ngày dùng.");
        if (promo.maxUses() != null && promo.used() >= promo.maxUses()) throw refused(promo.code(), "Mã " + promo.code() + " đã hết lượt dùng.");
    }

    static String label(Promo promo) {
        if (promo.kind() == Kind.FREESHIP) return "miễn phí giao";
        return "giảm " + (promo.percent() != null ? promo.percent().stripTrailingZeros().toPlainString().replace('.', ',') + "%" : Texts.money(promo.amount()));
    }

    /** Làm tròn tới 100đ. */
    private static long percent(long base, BigDecimal percent) {
        return BigDecimal.valueOf(base).multiply(percent).divide(BigDecimal.valueOf(10_000), 0, RoundingMode.HALF_UP).longValueExact() * 100;
    }

    private static String clean(String typed) {
        return typed.strip().toUpperCase(Locale.ROOT);
    }

    private static Promo row(java.sql.ResultSet row, int n) throws java.sql.SQLException {
        var industries = Arrays.stream((String[]) row.getArray("industries").getArray()).map(Industry::valueOf).toList();
        return new Promo(row.getObject("id", UUID.class), row.getString("code"), Kind.valueOf(row.getString("kind")), row.getBigDecimal("percent"),
                row.getObject("amount", Long.class), row.getLong("min_order"), industries, row.getTimestamp("starts_at").toInstant(),
                row.getTimestamp("ends_at").toInstant(), row.getObject("max_uses", Integer.class), row.getInt("used"), row.getBoolean("is_active"));
    }

    private static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PROMO_REFUSED", message).with("promo", code);
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PROMO_INVALID", message);
    }
}
