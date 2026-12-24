package vn.bloomie.commerce;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Nhóm hàng, thương hiệu và % hoa hồng theo nhóm (FR-PRD-01, FR-PRD-02). Dùng chung cả Bloomie. */
@Service
class Categories {
    /** Mức hoa hồng mặc định theo ngành (BR-11). */
    enum Industry {
        FASHION(2), COSMETIC(3), ACCESSORY(3);

        final BigDecimal defaultRate;

        Industry(int percent) {
            defaultRate = BigDecimal.valueOf(percent);
        }
    }

    record Rate(LocalDate from, BigDecimal ratePct) {}

    /** @param rates null khi người xem không được biết hoa hồng (D-070) */
    record Category(UUID id, String name, Industry industry, boolean hidden, List<Rate> rates) {}

    record Brand(UUID id, String name) {}

    private record CategoryRow(UUID id, String name, Industry industry, boolean isHidden) {}

    private record RateRow(UUID categoryId, LocalDate effectiveFrom, BigDecimal ratePct) {}

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final Outbox outbox;
    private final Clock clock;

    Categories(JdbcClient db, TransactionTemplate tx, Outbox outbox, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.outbox = outbox;
        this.clock = clock;
    }

    List<Category> all(Caller caller) {
        var rows = db.sql("SELECT id, name, industry, is_hidden FROM category WHERE store_id = ?")
                .param(caller.requireStore()).query(CategoryRow.class).list();
        var rates = caller.canAnywhere(Permission.SALARY_POLICY, Action.VIEW) ? rates(caller.requireStore()) : null;
        return rows.stream().sorted(Texts.byName(CategoryRow::name))
                .map(c -> new Category(c.id(), c.name(), c.industry(), c.isHidden(),
                        rates == null ? null : rates.getOrDefault(c.id(), List.of())))
                .toList();
    }

    private Map<UUID, List<Rate>> rates(UUID store) {
        return db.sql("""
                SELECT r.category_id, r.effective_from, r.rate_pct
                FROM category_commission r JOIN category c ON c.id = r.category_id
                WHERE c.store_id = ? ORDER BY r.effective_from""").param(store).query(RateRow.class).list().stream()
                .collect(Collectors.groupingBy(RateRow::categoryId,
                        Collectors.mapping(r -> new Rate(r.effectiveFrom(), r.ratePct()), Collectors.toList())));
    }

    List<Brand> brands(Caller caller) {
        return db.sql("SELECT id, name FROM brand WHERE store_id = ?").param(caller.requireStore()).query(Brand.class).list()
                .stream().sorted(Texts.byName(Brand::name)).toList();
    }

    /** Không nêu mức hoa hồng thì lấy mức mặc định của ngành, áp dụng từ hôm nay. */
    UUID add(Caller caller, String typedName, Industry industry, Rate rate) {
        caller.requireAnywhere(Permission.CATEGORY_BRAND, Action.CREATE);
        checkRate(caller, rate);
        var store = caller.requireStore();
        var name = Texts.tidy(typedName);
        var id = UUID.randomUUID();
        tx.executeWithoutResult(t -> {
            requireNewName(store, "category", name, null);
            db.sql("INSERT INTO category (id, store_id, industry, name) VALUES (?, ?, ?, ?)")
                    .params(id, store, industry.name(), name).update();
            setRate(id, rate == null ? new Rate(today(), industry.defaultRate) : rate);
        });
        return id;
    }

    void change(Caller caller, UUID id, String typedName, Rate rate) {
        caller.requireAnywhere(Permission.CATEGORY_BRAND, Action.UPDATE);
        checkRate(caller, rate);
        var store = caller.requireStore();
        var name = Texts.tidy(typedName);
        tx.executeWithoutResult(t -> {
            requireNewName(store, "category", name, id);
            var changed = db.sql("UPDATE category SET name = ? WHERE id = ? AND store_id = ?").params(name, id, store).update();
            if (changed == 0) throw notFound();
            if (rate == null) return;
            var before = rates(store).getOrDefault(id, List.of());
            setRate(id, rate);
            outbox.audit(caller.userId(), "category", id, "COMMISSION_CHANGED", before, rate);
        });
    }

    void setHidden(Caller caller, UUID id, boolean hidden) {
        caller.requireAnywhere(Permission.CATEGORY_BRAND, Action.REMOVE);
        var changed = db.sql("UPDATE category SET is_hidden = ? WHERE id = ? AND store_id = ?")
                .params(hidden, id, caller.requireStore()).update();
        if (changed == 0) throw notFound();
    }

    UUID addBrand(Caller caller, String typedName) {
        caller.requireAnywhere(Permission.CATEGORY_BRAND, Action.CREATE);
        var store = caller.requireStore();
        var name = Texts.tidy(typedName);
        var id = UUID.randomUUID();
        tx.executeWithoutResult(t -> {
            requireNewName(store, "brand", name, null);
            db.sql("INSERT INTO brand (id, store_id, name) VALUES (?, ?, ?)").params(id, store, name).update();
        });
        return id;
    }

    private void checkRate(Caller caller, Rate rate) {
        if (rate == null) return;
        caller.requireAnywhere(Permission.SALARY_POLICY, Action.UPDATE);
        var percent = rate.ratePct();
        if (percent.signum() < 0 || percent.compareTo(BigDecimal.valueOf(100)) > 0
                || percent.stripTrailingZeros().scale() > 2 || rate.from().isBefore(today())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "RATE_INVALID",
                    "Hoa hồng phải từ 0 đến 100, tối đa 2 số lẻ, và áp dụng từ hôm nay trở đi.");
        }
    }

    private void setRate(UUID category, Rate rate) {
        db.sql("""
                INSERT INTO category_commission (category_id, effective_from, rate_pct) VALUES (?, ?, ?)
                ON CONFLICT (category_id, effective_from) DO UPDATE SET rate_pct = excluded.rate_pct""")
                .params(category, rate.from(), rate.ratePct()).update();
    }

    /** Khóa theo doanh nghiệp tới hết giao dịch, để hai người lưu cùng lúc không tạo hai tên giống nhau. */
    private void requireNewName(UUID store, String table, String name, UUID self) {
        db.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))").param(store.toString())
                .query((rs, i) -> true).single();
        db.sql("SELECT id, name FROM " + table + " WHERE store_id = ?").param(store).query(Brand.class).list().stream()
                .filter(other -> !other.id().equals(self) && Texts.same(other.name(), name)).findFirst()
                .ifPresent(other -> {
                    throw new ApiException(HttpStatus.CONFLICT, "NAME_TAKEN", "Đã có “" + other.name() + "”.");
                });
    }

    private LocalDate today() {
        return CommerceConfig.today(clock);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy nhóm hàng.");
    }
}
