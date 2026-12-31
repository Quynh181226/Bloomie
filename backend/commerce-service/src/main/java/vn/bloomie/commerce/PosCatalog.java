package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import vn.bloomie.commerce.Categories.Industry;

/** Hàng bán được ở quầy. Nhân viên không được biết giá vốn nên không trả giá vốn (DOC-16 dòng 11). */
@Component
class PosCatalog {
    /** @param available số còn bán được của lô này */
    record Lot(String lotNo, LocalDate expiry, int available) {}

    /** @param lots chỉ mỹ phẩm có, lô xuất trước đứng trước (BR-03) */
    record Item(UUID id, UUID productId, String product, String sku, String barcode, String size, String color, String volume,
                String category, Industry industry, long price, int available, List<Lot> lots) {}

    record Goods(UUID id, UUID productId, String product, String sku, String barcode, String size, String color, String volume,
                 String category, Industry industry, long price) {
        String name() {
            return Stock.name(new Stock.Item(id, sku, barcode, product, size, color, volume, industry, 0, false));
        }
    }

    private record LotRow(UUID variantId, String lotNo, LocalDate expiry, int available) {}

    /** Giả định: tab Hay bán là 12 món bán nhiều nhất ở cửa hàng này trong 30 ngày. */
    private static final int POPULAR = 12;
    private static final Duration POPULAR_WINDOW = Duration.ofDays(30);
    private static final String GOODS = """
            SELECT v.id, p.id AS product_id, p.name AS product, v.sku, v.barcode, v.size, v.color, v.volume, c.name AS category,
                   c.industry, v.sale_price AS price
            FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
            WHERE c.store_id = :store AND p.status = 'active'\s""";

    private final JdbcClient db;
    private final StockHolds holds;
    private final Clock clock;

    PosCatalog(JdbcClient db, StockHolds holds, Clock clock) {
        this.db = db;
        this.holds = holds;
        this.clock = clock;
    }

    List<Item> items(UUID store, UUID branch) {
        var available = holds.available(branch);
        var lots = db.sql("""
                SELECT b.variant_id, l.lot_no, l.expiry_date AS expiry, b.on_hand - b.reserved AS available
                FROM stock_balance b JOIN stock_lot l ON l.id = b.lot_id
                WHERE b.branch_id = ? AND b.location = 'SALE' AND b.on_hand > b.reserved AND l.expiry_date > ? ORDER BY l.expiry_date, l.lot_no""")
                .params(branch, CommerceConfig.today(clock)).query(LotRow.class).list().stream()
                .collect(Collectors.groupingBy(LotRow::variantId, Collectors.mapping(l -> new Lot(l.lotNo(), l.expiry(), l.available()), Collectors.toList())));
        return db.sql(GOODS + "ORDER BY p.name, p.id, v.sku").param("store", store).query(Goods.class).list().stream()
                .map(g -> new Item(g.id(), g.productId(), g.product(), g.sku(), g.barcode(), g.size(), g.color(), g.volume(), g.category(), g.industry(), g.price(),
                        available.getOrDefault(g.id(), 0), lots.getOrDefault(g.id(), List.of()))).toList();
    }

    Map<UUID, Goods> find(UUID store, Collection<UUID> variants) {
        return db.sql(GOODS + "AND v.id IN (:ids)").param("store", store).param("ids", variants).query(Goods.class).list().stream()
                .collect(Collectors.toMap(Goods::id, g -> g));
    }

    List<UUID> popular(UUID branch) {
        return db.sql("""
                SELECT v.product_id FROM sales_order o JOIN sales_order_line l ON l.order_id = o.id JOIN product_variant v ON v.id = l.variant_id
                WHERE o.branch_id = ? AND o.channel = 'POS' AND o.status = 'PAID' AND o.completed_at > ?
                GROUP BY v.product_id ORDER BY sum(l.qty) DESC, v.product_id LIMIT ?""")
                .params(branch, Timestamp.from(clock.instant().minus(POPULAR_WINDOW)), POPULAR).query(UUID.class).list();
    }
}
