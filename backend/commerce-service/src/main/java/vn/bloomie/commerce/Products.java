package vn.bloomie.commerce;

import java.time.Clock;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Sản phẩm, biến thể và giá bán (FR-PRD-03, FR-PRD-05). */
@Service
class Products {
    /** Mức tồn tối thiểu của hàng mới, sửa được ở W-31. */
    private static final int NEW_MIN_STOCK = 5;

    record Variant(UUID id, String sku, String barcode, String size, String color, String volume, long price) {}

    /** @param available tồn khả dụng theo nơi, chỉ những nơi người gọi được xem */
    record Product(UUID id, String name, UUID categoryId, UUID brandId, boolean hidden, int minStock,
                   Map<UUID, Long> available, List<Variant> variants) {}

    record NewVariant(String sku, String barcode, String size, String color, String volume, long price) {}

    private record ProductRow(UUID id, String name, UUID categoryId, UUID brandId, boolean hidden) {}

    private record VariantRow(UUID productId, UUID id, String sku, String barcode, String size, String color,
                              String volume, long price, int minStock) {}

    private record StockRow(UUID productId, UUID branchId, long available) {}

    private record CategoryState(UUID id, Industry industry, boolean isHidden) {}

    private record Price(String sku, long price) {}

    private record Taken(String sku, String barcode, String product, UUID storeId) {}

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final Outbox outbox;
    private final Clock clock;

    Products(JdbcClient db, TransactionTemplate tx, Outbox outbox, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.outbox = outbox;
        this.clock = clock;
    }

    List<Product> all(Caller caller) {
        var store = caller.requireStore();
        var variants = db.sql("""
                SELECT v.product_id, v.id, v.sku, v.barcode, v.size, v.color, v.volume, v.sale_price AS price,
                       coalesce(v.min_stock, 0) AS min_stock
                FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? ORDER BY v.sku""").param(store).query(VariantRow.class).list().stream()
                .collect(Collectors.groupingBy(VariantRow::productId));
        // Tồn khả dụng = thực − đang giữ, không tính hàng tester và lô hết hạn (BR-03, BR-06, BR-21).
        var stock = db.sql("""
                SELECT v.product_id, s.branch_id, sum(s.on_hand - s.reserved) AS available
                FROM stock_balance s JOIN product_variant v ON v.id = s.variant_id
                JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                LEFT JOIN stock_lot l ON l.id = s.lot_id
                WHERE c.store_id = ? AND s.location = 'SALE' AND (l.id IS NULL OR l.expiry_date > ?)
                GROUP BY v.product_id, s.branch_id""")
                .params(store, CommerceConfig.today(clock)).query(StockRow.class).list().stream()
                .filter(s -> caller.can(Permission.STOCK, Action.VIEW, s.branchId()))
                .collect(Collectors.groupingBy(StockRow::productId, Collectors.toMap(StockRow::branchId, StockRow::available)));
        return db.sql("""
                SELECT p.id, p.name, p.category_id, p.brand_id, p.status = 'hidden' AS hidden
                FROM product p JOIN category c ON c.id = p.category_id WHERE c.store_id = ?""")
                .param(store).query(ProductRow.class).list().stream().sorted(Texts.byName(ProductRow::name))
                .map(p -> {
                    var own = variants.getOrDefault(p.id(), List.of());
                    return new Product(p.id(), p.name(), p.categoryId(), p.brandId(), p.hidden(),
                            own.stream().mapToInt(VariantRow::minStock).max().orElse(0), stock.getOrDefault(p.id(), Map.of()),
                            own.stream().map(v -> new Variant(v.id(), v.sku(), v.barcode(), v.size(), v.color(), v.volume(), v.price()))
                                    .toList());
                }).toList();
    }

    UUID add(Caller caller, String name, UUID categoryId, UUID brandId, List<NewVariant> typed) {
        caller.requireAnywhere(Permission.PRODUCT, Action.CREATE);
        var store = caller.requireStore();
        var category = category(store, categoryId);
        if (category == null || category.isHidden()) throw categoryUnusable();
        if (brandId != null && !db.sql("SELECT EXISTS (SELECT FROM brand WHERE id = ? AND store_id = ?)")
                .params(brandId, store).query(Boolean.class).single()) {
            throw unprocessable("BRAND_UNUSABLE", "Thương hiệu này không còn. Bạn chọn thương hiệu khác nhé.");
        }
        var variants = typed.stream().map(v -> new NewVariant(v.sku().strip(), v.barcode().strip(), Texts.tidyOrNull(v.size()),
                Texts.tidyOrNull(v.color()), Texts.tidyOrNull(v.volume()), v.price())).toList();
        checkVariants(category.industry(), variants);
        var id = UUID.randomUUID();
        try {
            tx.executeWithoutResult(t -> {
                db.sql("INSERT INTO product (id, category_id, brand_id, name, status) VALUES (?, ?, ?, ?, 'active')")
                        .params(id, categoryId, brandId, Texts.tidy(name)).update();
                for (var v : variants) {
                    db.sql("""
                            INSERT INTO product_variant (id, product_id, sku, barcode, size, color, volume, sale_price, min_stock)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""")
                            .params(UUID.randomUUID(), id, v.sku(), v.barcode(), v.size(), v.color(), v.volume(), v.price(), NEW_MIN_STOCK)
                            .update();
                }
            });
        } catch (DuplicateKeyException e) {
            throw takenByAnother(store, variants, e);
        }
        return id;
    }

    /** Giá mới áp cho mọi biến thể. Đơn đã bán giữ giá lúc bán vì giá được chép vào dòng đơn. */
    void change(Caller caller, UUID id, UUID categoryId, int minStock, Long price) {
        caller.requireAnywhere(Permission.PRODUCT, Action.UPDATE);
        if (price != null) caller.requireAnywhere(Permission.SELLING_PRICE, Action.UPDATE);
        var store = caller.requireStore();
        tx.executeWithoutResult(t -> {
            var now = db.sql("""
                    SELECT c.id, c.industry, c.is_hidden FROM product p JOIN category c ON c.id = p.category_id
                    WHERE p.id = ? AND c.store_id = ? FOR UPDATE OF p""")
                    .params(id, store).query(CategoryState.class).optional().orElseThrow(Products::notFound);
            if (!categoryId.equals(now.id())) {
                var next = category(store, categoryId);
                // Mỗi ngành có kiểu biến thể riêng (BR-01, BR-02) nên không chuyển sang ngành khác được.
                if (next == null || next.isHidden() || next.industry() != now.industry()) throw categoryUnusable();
                db.sql("UPDATE product SET category_id = ? WHERE id = ?").params(categoryId, id).update();
            }
            db.sql("UPDATE product_variant SET min_stock = ? WHERE product_id = ?").params(minStock, id).update();
            if (price != null) changePrice(caller, id, price);
        });
    }

    private void changePrice(Caller caller, UUID id, long price) {
        var before = new LinkedHashMap<String, Long>();
        db.sql("SELECT sku, sale_price AS price FROM product_variant WHERE product_id = ? AND sale_price <> ? ORDER BY sku")
                .params(id, price).query(Price.class).list().forEach(v -> before.put(v.sku(), v.price()));
        if (before.isEmpty()) return;
        db.sql("UPDATE product_variant SET sale_price = ? WHERE product_id = ?").params(price, id).update();
        var after = new LinkedHashMap<>(before);
        after.replaceAll((sku, old) -> price);
        outbox.audit(caller.userId(), "product", id, "PRICE_CHANGED", before, after);
    }

    void setHidden(Caller caller, UUID id, boolean hidden) {
        caller.requireAnywhere(Permission.PRODUCT, Action.REMOVE);
        var changed = db.sql("""
                UPDATE product p SET status = ? FROM category c
                WHERE c.id = p.category_id AND p.id = ? AND c.store_id = ?""")
                .params(hidden ? "hidden" : "active", id, caller.requireStore()).update();
        if (changed == 0) throw notFound();
    }

    private CategoryState category(UUID store, UUID id) {
        return db.sql("SELECT id, industry, is_hidden FROM category WHERE id = ? AND store_id = ?")
                .params(id, store).query(CategoryState.class).optional().orElse(null);
    }

    private static void checkVariants(Industry industry, List<NewVariant> variants) {
        var options = new HashSet<List<String>>();
        for (var v : variants) {
            var cosmetic = industry == Industry.COSMETIC;
            if (cosmetic && (v.size() != null || v.color() != null)) throw invalid("Mỹ phẩm chỉ có dung tích, không có size và màu.");
            if (!cosmetic && v.volume() != null) throw invalid("Chỉ mỹ phẩm mới có dung tích.");
            checkLength("Size", v.size(), 10);
            checkLength("Màu", v.color(), 30);
            checkLength("Dung tích", v.volume(), 20);
            if (!options.add(List.of(lower(v.size()), lower(v.color()), lower(v.volume())))) {
                throw invalid("Có hai biến thể giống hệt nhau.");
            }
        }
        repeated(variants, NewVariant::barcode).ifPresent(barcode -> {
            throw barcodeTaken(barcode, "Mã vạch " + barcode + " dùng cho hai biến thể.");
        });
        repeated(variants, NewVariant::sku).ifPresent(sku -> {
            throw skuTaken(sku);
        });
    }

    private static Optional<String> repeated(List<NewVariant> variants, Function<NewVariant, String> code) {
        var seen = new HashSet<String>();
        return variants.stream().map(code).filter(c -> !seen.add(c)).findFirst();
    }

    private static void checkLength(String label, String value, int max) {
        if (value != null && value.length() > max) {
            throw invalid(label + " “" + value + "” dài quá, tối đa " + max + " ký tự.");
        }
    }

    private static String lower(String text) {
        return text == null ? "" : text.toLowerCase(Locale.ROOT);
    }

    /** Tên hàng chỉ nói ra khi là hàng của chính doanh nghiệp này. */
    private ApiException takenByAnother(UUID store, List<NewVariant> variants, DuplicateKeyException cause) {
        var barcodes = variants.stream().map(NewVariant::barcode).collect(Collectors.toSet());
        var skus = variants.stream().map(NewVariant::sku).collect(Collectors.toSet());
        var taken = db.sql("""
                SELECT v.sku, v.barcode, p.name AS product, c.store_id
                FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE v.barcode IN (:barcodes) OR v.sku IN (:skus)""")
                .param("barcodes", barcodes).param("skus", skus).query(Taken.class).list();
        for (var other : taken) {
            if (!barcodes.contains(other.barcode())) continue;
            return other.storeId().equals(store)
                    ? barcodeTaken(other.barcode(), "Mã vạch " + other.barcode() + " đang dùng cho " + other.product() + ".")
                            .with("usedBy", other.product())
                    : barcodeTaken(other.barcode(), "Mã vạch " + other.barcode() + " đã có người dùng.");
        }
        return taken.stream().findFirst().map(other -> skuTaken(other.sku())).orElseThrow(() -> cause);
    }

    private static ApiException barcodeTaken(String barcode, String message) {
        return new ApiException(HttpStatus.CONFLICT, "BARCODE_TAKEN", message).with("barcode", barcode);
    }

    private static ApiException skuTaken(String sku) {
        return new ApiException(HttpStatus.CONFLICT, "SKU_TAKEN",
                "Mã SKU " + sku + " đã có. Bạn tải lại trang rồi thêm lại sản phẩm nhé.").with("sku", sku);
    }

    private static ApiException categoryUnusable() {
        return unprocessable("CATEGORY_UNUSABLE", "Nhóm hàng này đang ẩn hoặc khác ngành. Bạn chọn nhóm khác nhé.");
    }

    private static ApiException invalid(String message) {
        return unprocessable("VARIANT_INVALID", message);
    }

    private static ApiException unprocessable(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy sản phẩm.");
    }
}
