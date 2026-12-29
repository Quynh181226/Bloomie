package vn.bloomie.commerce;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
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

/** Hàng bán trên website (FR-WEB-01 → 03) và màn W-33 quản lý hàng trên website. */
@Service
class WebCatalog {
    record Variant(UUID id, String color, String size, String volume, long price, int left) {}

    record Review(String name, LocalDate date, int stars, String variant, String text, List<UUID> photos, String reply) {}

    /** @param details chữ và hình của trang sản phẩm, chỉ website dùng nên server giữ nguyên như gửi lên */
    record Item(String slug, String name, String brand, Industry industry, long price, Long was, boolean isNew, boolean reviewsOn,
                String description, JsonNode details, LocalDate expiry, List<UUID> photos, List<Variant> variants, List<Review> reviews) {}

    /** @param webName tên riêng trên website, trống thì dùng tên ở Hàng hóa */
    record Managed(UUID id, String name, String webName, String slug, String category, Industry industry, long price, Long was, int available,
                   boolean online, boolean isNew, boolean reviewsOn, boolean hidden, String description, JsonNode details, List<UUID> photos) {}

    /** @param photos mã ảnh đã có, hoặc ảnh mới dạng data:image/… */
    record Details(String webName, String description, JsonNode details, Long was, boolean isNew, boolean reviewsOn, boolean online,
                   List<String> photos) {}

    /** Một biến thể khách chọn, tìm theo địa chỉ trang và tên lựa chọn. */
    record Pick(UUID variantId, UUID productId, String slug, String variant, String name, Industry industry, long price) {}

    record Option(UUID productId, UUID id, String color, String size, String volume, long price) {}

    private record Photo(UUID productId, UUID photo) {}

    private record Row(UUID id, String name, String webName, String webSlug, String brand, String category, Industry industry, Long wasPrice,
                       boolean webEnabled, boolean webIsNew, boolean webReviewsOn, boolean hidden, String webDescription, String details) {}

    /** "Trắng / M", rỗng khi món chỉ có một loại. Khớp với `variantOf` của website. */
    static final String OPTION = "concat_ws(' / ', v.color, v.size, v.volume)";
    private static final String ROWS = """
            SELECT p.id, p.name, p.web_name, p.web_slug, b.name AS brand, c.name AS category, c.industry, p.was_price, p.web_enabled,
                   p.web_is_new, p.web_reviews_on, (p.status = 'hidden' OR c.is_hidden) AS hidden, p.web_description, p.web_details::text AS details
            FROM product p JOIN category c ON c.id = p.category_id LEFT JOIN brand b ON b.id = p.brand_id
            WHERE c.store_id = ?""";
    private static final int MAX_DETAILS = 8_000;
    private static final int MAX_PHOTOS = 8;

    private final JdbcClient db;
    private final StockHolds holds;
    private final WebPhotos photos;
    private final Outbox outbox;
    private final ObjectMapper json;
    private final Clock clock;

    WebCatalog(JdbcClient db, StockHolds holds, WebPhotos photos, Outbox outbox, ObjectMapper json, Clock clock) {
        this.db = db;
        this.holds = holds;
        this.photos = photos;
        this.outbox = outbox;
        this.json = json;
        this.clock = clock;
    }

    List<Item> onSale(ShopPlaces.Shop shop) {
        var left = holds.available(shop.warehouse());
        var variants = variants(shop.storeId());
        var pictures = photos(shop.storeId());
        var expiry = db.sql("""
                SELECT v.product_id AS id, min(l.expiry_date) AS day FROM stock_balance b JOIN stock_lot l ON l.id = b.lot_id
                JOIN product_variant v ON v.id = b.variant_id
                WHERE b.branch_id = ? AND b.location = 'SALE' AND b.on_hand > b.reserved AND l.expiry_date > ? GROUP BY v.product_id""")
                .params(shop.warehouse(), CommerceConfig.today(clock))
                .query((row, n) -> Map.entry(row.getObject(1, UUID.class), row.getObject(2, LocalDate.class))).list().stream()
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
        var reviews = db.sql("""
                SELECT r.product_id, r.author, r.created_at, r.rating, r.variant_name, r.content, r.photos, r.reply
                FROM product_review r JOIN product p ON p.id = r.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? AND r.status = 'VISIBLE' ORDER BY r.created_at DESC, r.id""").param(shop.storeId())
                .query((row, n) -> Map.entry(row.getObject("product_id", UUID.class), new Review(row.getString("author"),
                        row.getTimestamp("created_at").toInstant().atZone(CommerceConfig.SHOP_TIME).toLocalDate(), row.getInt("rating"),
                        row.getString("variant_name"), Objects.requireNonNullElse(row.getString("content"), ""),
                        uuids(row.getArray("photos")), row.getString("reply")))).list().stream()
                .collect(Collectors.groupingBy(Map.Entry::getKey, Collectors.mapping(Map.Entry::getValue, Collectors.toList())));
        return db.sql(ROWS + " AND p.web_enabled AND p.status = 'active' AND NOT c.is_hidden ORDER BY p.web_slug").param(shop.storeId())
                .query(Row.class).list().stream().map(p -> {
                    var own = variants.getOrDefault(p.id(), List.of());
                    return new Item(p.webSlug(), name(p), p.brand(), p.industry(), price(own), was(p, own), p.webIsNew(), p.webReviewsOn(),
                            Objects.requireNonNullElse(p.webDescription(), ""), tree(p.details()), expiry.get(p.id()),
                            pictures.getOrDefault(p.id(), List.of()),
                            own.stream().map(v -> new Variant(v.id(), v.color(), v.size(), v.volume(), v.price(), left.getOrDefault(v.id(), 0))).toList(),
                            p.webReviewsOn() ? reviews.getOrDefault(p.id(), List.of()) : List.of());
                }).toList();
    }

    /** Số khách còn đặt được của từng lựa chọn, để trang đang mở cập nhật mà không tải lại cả danh sách. */
    Map<UUID, Integer> left(ShopPlaces.Shop shop) {
        return holds.available(shop.warehouse());
    }

    /** Các món bán nhiều nhất 30 ngày qua, cả ở quầy lẫn trên website. */
    List<String> popular(UUID store) {
        return db.sql("""
                SELECT p.web_slug FROM sales_order o JOIN sales_order_line l ON l.order_id = o.id JOIN product_variant v ON v.id = l.variant_id
                JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? AND p.web_slug IS NOT NULL AND p.web_enabled AND p.status = 'active' AND NOT c.is_hidden
                  AND o.status NOT IN ('HELD', 'CANCELLED', 'RETURNED') AND o.created_at > now() - interval '30 days'
                GROUP BY p.web_slug ORDER BY sum(l.qty) DESC, p.web_slug LIMIT 8""").param(store).query(String.class).list();
    }

    Pick pick(UUID store, String slug, String variant) {
        return db.sql("SELECT v.id AS variant_id, p.id AS product_id, p.web_slug AS slug, " + OPTION + """
                 AS variant, coalesce(p.web_name, p.name) AS name, c.industry, v.sale_price AS price
                FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? AND p.web_slug = ? AND p.web_enabled AND p.status = 'active' AND NOT c.is_hidden AND\s""" + OPTION + " = ?")
                .params(store, slug, variant).query(Pick.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "SOLD_OUT", "Món này không còn bán trên website.")
                        .with("slug", slug).with("variant", variant).with("left", 0));
    }

    List<Managed> all(Caller caller, UUID warehouse) {
        caller.requireAnywhere(Permission.WEB_PRODUCT, Action.VIEW);
        var store = caller.requireStore();
        var left = holds.available(warehouse);
        var variants = variants(store);
        var pictures = photos(store);
        return db.sql(ROWS).param(store).query(Row.class).list().stream().sorted(Texts.byName(WebCatalog::name)).map(p -> {
            var own = variants.getOrDefault(p.id(), List.of());
            return new Managed(p.id(), p.name(), p.webName(), p.webSlug(), p.category(), p.industry(), price(own), p.wasPrice(),
                    own.stream().mapToInt(v -> left.getOrDefault(v.id(), 0)).sum(), p.webEnabled(), p.webIsNew(), p.webReviewsOn(), p.hidden(),
                    Objects.requireNonNullElse(p.webDescription(), ""), tree(p.details()), pictures.getOrDefault(p.id(), List.of()));
        }).toList();
    }

    @Transactional
    void change(Caller caller, UUID id, Details typed) {
        caller.requireAnywhere(Permission.WEB_PRODUCT, Action.UPDATE);
        var store = caller.requireStore();
        var now = db.sql(ROWS + " AND p.id = ? FOR UPDATE OF p").params(store, id).query(Row.class).optional().orElseThrow(WebCatalog::notFound);
        var details = typed.details() == null ? "{}" : typed.details().toString();
        if (typed.details() != null && !typed.details().isObject() || details.length() > MAX_DETAILS) throw invalid("Thông tin sản phẩm dài quá.");
        var was = typed.was();
        if (was != null && was <= price(variants(store).getOrDefault(id, List.of()))) throw invalid("Giá trước khi giảm phải cao hơn giá đang bán.");
        savePhotos(id, typed.photos() == null ? List.of() : typed.photos());
        // Hàng mẫu có hình minh họa (`art`) nên không cần ảnh.
        var pictured = !photos(store).getOrDefault(id, List.of()).isEmpty() || tree(details).hasNonNull("art");
        if (typed.online() && !pictured) throw invalid("Cần ít nhất một ảnh mới đăng được. Bạn thêm ảnh hoặc lưu nháp nhé.");
        if (typed.online() && now.hidden()) throw invalid("Sản phẩm này đang ẩn ở Hàng hóa nên chưa đăng được.");
        db.sql("""
                UPDATE product SET web_name = ?, web_description = ?, web_details = ?::jsonb, was_price = ?, web_is_new = ?, web_reviews_on = ?,
                       web_enabled = ? WHERE id = ?""")
                .params(Arrays.asList(Texts.tidyOrNull(typed.webName()), Texts.tidyOrNull(typed.description()), details, was, typed.isNew(),
                        typed.reviewsOn(), typed.online(), id)).update();
        if (typed.online() && now.webSlug() == null) giveSlug(id, Objects.requireNonNullElse(Texts.tidyOrNull(typed.webName()), now.name()));
        if (typed.online() != now.webEnabled()) audit(caller, id, typed.online());
    }

    /** Ẩn khỏi website, hàng vẫn bán ở cửa hàng. */
    @Transactional
    void hide(Caller caller, UUID id) {
        caller.requireAnywhere(Permission.WEB_PRODUCT, Action.UPDATE);
        var changed = db.sql("""
                UPDATE product p SET web_enabled = false FROM category c
                WHERE c.id = p.category_id AND p.id = ? AND c.store_id = ? AND p.web_enabled""").params(id, caller.requireStore()).update();
        if (changed > 0) audit(caller, id, false);
    }

    private void audit(Caller caller, UUID id, boolean online) {
        outbox.audit(caller.userId(), "product", id, online ? "WEB_PUBLISHED" : "WEB_HIDDEN", null, null);
    }

    /** Địa chỉ trang cố định từ lần đăng đầu, đổi tên sau này không làm hỏng đường dẫn khách đã lưu. */
    private void giveSlug(UUID id, String name) {
        var slug = Texts.slug(name);
        if (slug.isEmpty()) slug = "san-pham";
        var taken = db.sql("SELECT web_slug FROM product WHERE web_slug = ? OR web_slug LIKE ?").params(slug, slug + "-%").query(String.class).set();
        var next = slug;
        for (var n = 2; taken.contains(next); n++) next = slug + "-" + n;
        try {
            db.sql("UPDATE product SET web_slug = ? WHERE id = ?").params(next, id).update();
        } catch (DuplicateKeyException e) {
            throw new ApiException(HttpStatus.CONFLICT, "SLUG_TAKEN", "Có người vừa đăng món trùng tên. Bạn lưu lại lần nữa nhé.");
        }
    }

    private void savePhotos(UUID product, List<String> wanted) {
        if (wanted.size() > MAX_PHOTOS) throw invalid("Mỗi sản phẩm tối đa " + MAX_PHOTOS + " ảnh.");
        var known = db.sql("SELECT url FROM product_media WHERE product_id = ?").param(product).query(String.class).set();
        var next = wanted.stream().map(photo -> known.contains(photo) ? photo : photos.save(photo).toString()).toList();
        db.sql("DELETE FROM product_media WHERE product_id = ?").param(product).update();
        for (var i = 0; i < next.size(); i++) {
            db.sql("INSERT INTO product_media (id, product_id, url, sort) VALUES (?, ?, ?, ?)").params(UUID.randomUUID(), product, next.get(i), i).update();
        }
    }

    private Map<UUID, List<Option>> variants(UUID store) {
        return db.sql("""
                SELECT v.product_id, v.id, v.color, v.size, v.volume, v.sale_price AS price
                FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? ORDER BY v.barcode, v.sku""").param(store).query(Option.class).list().stream()
                .collect(Collectors.groupingBy(Option::productId));
    }

    private Map<UUID, List<UUID>> photos(UUID store) {
        return db.sql("""
                SELECT m.product_id, m.url::uuid AS photo FROM product_media m JOIN product p ON p.id = m.product_id
                JOIN category c ON c.id = p.category_id WHERE c.store_id = ? ORDER BY m.sort""").param(store).query(Photo.class).list().stream()
                .collect(Collectors.groupingBy(Photo::productId, Collectors.mapping(Photo::photo, Collectors.toList())));
    }

    /** Mọi biến thể của một sản phẩm cùng giá, đổi giá ở Hàng hóa là đổi cả. */
    private static long price(List<Option> variants) {
        return variants.stream().mapToLong(Option::price).max().orElse(0);
    }

    /** Giá bán vừa tăng lên bằng hoặc hơn giá cũ thì không còn là giảm giá. */
    private static Long was(Row p, List<Option> variants) {
        return p.wasPrice() != null && p.wasPrice() > price(variants) ? p.wasPrice() : null;
    }

    private static String name(Row p) {
        return Objects.requireNonNullElse(p.webName(), p.name());
    }

    static List<UUID> uuids(java.sql.Array array) {
        try {
            return List.of((UUID[]) array.getArray());
        } catch (java.sql.SQLException e) {
            throw new IllegalStateException(e);
        }
    }

    private JsonNode tree(String text) {
        try {
            return json.readTree(text);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "WEB_PRODUCT_INVALID", message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy sản phẩm.");
    }
}
