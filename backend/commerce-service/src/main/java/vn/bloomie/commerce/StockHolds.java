package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/**
 * Giữ, xuất và nhập lại hàng của đơn website và đơn tại quầy (BR-06, BR-43, SM-01, SM-02). Mọi hàm phải gọi trong giao dịch của đơn.
 * Khóa biến thể theo một thứ tự cố định như {@link Stock}, nên hai khách mua món cuối cùng thì chỉ một người được.
 */
@Component
class StockHolds {
    /** @param line dòng đơn hoặc dòng đổi món cần giữ */
    record Need(UUID line, UUID variantId, int qty) {}

    private record Free(UUID id, UUID variantId, int free) {}

    private record Held(UUID lineId, UUID balanceId, int qty, UUID branchId, UUID variantId, UUID lotId) {}

    private record Layer(UUID id, int qtyLeft, long unitCost) {}

    private record Cost(UUID id, UUID layerId, int left, long unitCost, UUID branchId, UUID variantId, UUID lotId, Timestamp receivedAt) {}

    private final JdbcClient db;
    private final Clock clock;

    StockHolds(JdbcClient db, Clock clock) {
        this.db = db;
        this.clock = clock;
    }

    /** Giữ đủ mọi món thì trả về trống, thiếu thì không giữ gì và trả về món thiếu đầu tiên. */
    Optional<Need> hold(UUID branch, List<Need> needs) {
        if (needs.isEmpty()) return Optional.empty();
        lock(needs.stream().map(Need::variantId).collect(Collectors.toSet()));
        // Lô gần hết hạn xuất trước, lô đã hết hạn thì bỏ qua (BR-03).
        var free = db.sql("""
                SELECT b.id, b.variant_id, b.on_hand - b.reserved AS free
                FROM stock_balance b LEFT JOIN stock_lot l ON l.id = b.lot_id
                WHERE b.branch_id = :branch AND b.variant_id IN (:variants) AND b.location = 'SALE' AND b.on_hand > b.reserved
                  AND (l.id IS NULL OR l.expiry_date > :today)
                ORDER BY l.expiry_date, l.lot_no""")
                .param("branch", branch).param("variants", needs.stream().map(Need::variantId).collect(Collectors.toSet()))
                .param("today", today()).query(Free.class).list();
        var left = new LinkedHashMap<UUID, Integer>();
        free.forEach(f -> left.put(f.id(), f.free()));
        var plan = new LinkedHashMap<List<UUID>, Integer>();
        for (var need : needs) {
            var rest = need.qty();
            for (var f : free) {
                var take = f.variantId().equals(need.variantId()) ? Math.min(rest, left.get(f.id())) : 0;
                if (take == 0) continue;
                plan.put(List.of(need.line(), f.id()), take);
                left.merge(f.id(), -take, Integer::sum);
                rest -= take;
            }
            if (rest > 0) return Optional.of(need);
        }
        plan.forEach((key, qty) -> {
            db.sql("INSERT INTO stock_hold (line_id, balance_id, qty) VALUES (?, ?, ?)").params(key.get(0), key.get(1), qty).update();
            db.sql("UPDATE stock_balance SET reserved = reserved + ?, version = version + 1 WHERE id = ?").params(qty, key.get(1)).update();
        });
        return Optional.empty();
    }

    void release(Collection<UUID> lines) {
        for (var held : take(lines)) {
            db.sql("UPDATE stock_balance SET reserved = reserved - ?, version = version + 1 WHERE id = ?")
                    .params(held.qty(), held.balanceId()).update();
        }
    }

    /**
     * Hàng rời kho: thực và giữ cùng giảm, giá vốn lấy đợt nhập trước (BR-07).
     *
     * @param sale dòng đơn bán thì ghi lại giá vốn, dòng đổi món thì không
     */
    void ship(Collection<UUID> lines, UUID document, boolean sale) {
        ship(lines, document, sale, "WEB_SHIP", "WEB");
    }

    /** Khách trả tiền ở quầy rồi cầm hàng về luôn. */
    void sell(Collection<UUID> lines, UUID order) {
        ship(lines, order, true, "SALE", "POS");
    }

    private void ship(Collection<UUID> lines, UUID document, boolean sale, String type, String source) {
        var now = Timestamp.from(clock.instant());
        for (var held : take(lines)) {
            db.sql("UPDATE stock_balance SET on_hand = on_hand - :qty, reserved = reserved - :qty, version = version + 1 WHERE id = :id")
                    .param("qty", held.qty()).param("id", held.balanceId()).update();
            move(held.balanceId(), type, -held.qty(), source, document, now);
            var rest = held.qty();
            for (var layer : db.sql("""
                    SELECT id, qty_left, unit_cost FROM cost_layer
                    WHERE branch_id = ? AND variant_id = ? AND lot_id IS NOT DISTINCT FROM ?::uuid AND qty_left > 0
                    ORDER BY received_at, id FOR UPDATE""")
                    .params(held.branchId(), held.variantId(), held.lotId()).query(Layer.class).list()) {
                var used = Math.min(rest, layer.qtyLeft());
                if (used == 0) break;
                db.sql("UPDATE cost_layer SET qty_left = qty_left - ? WHERE id = ?").params(used, layer.id()).update();
                if (sale) {
                    db.sql("INSERT INTO sales_line_cost (id, order_line_id, layer_id, qty, unit_cost) VALUES (?, ?, ?, ?, ?)")
                            .params(UUID.randomUUID(), held.lineId(), layer.id(), used, layer.unitCost()).update();
                }
                rest -= used;
            }
        }
        if (sale) {
            db.sql("""
                    UPDATE sales_order_line l SET cost_total = (SELECT sum(qty * unit_cost) FROM sales_line_cost WHERE order_line_id = l.id)
                    WHERE id IN (:lines)""").param("lines", lines).update();
        }
    }

    /** Hàng khách trả còn bán được: cộng lại đúng lô, đúng giá vốn. Nhận ở nơi khác thì tồn và giá vốn sang nơi đó. */
    void putBack(UUID orderLine, int qty, UUID branch, UUID document) {
        if (qty == 0) return;
        var costs = db.sql("""
                SELECT c.id, c.layer_id, c.qty - c.returned_qty AS left, c.unit_cost, y.branch_id, y.variant_id, y.lot_id, y.received_at
                FROM sales_line_cost c JOIN cost_layer y ON y.id = c.layer_id
                WHERE c.order_line_id = ? AND c.qty > c.returned_qty ORDER BY y.received_at DESC, c.id""")
                .param(orderLine).query(Cost.class).list();
        lock(costs.stream().map(Cost::variantId).collect(Collectors.toSet()));
        var now = Timestamp.from(clock.instant());
        var rest = qty;
        for (var cost : costs) {
            var back = Math.min(rest, cost.left());
            if (back == 0) break;
            db.sql("UPDATE sales_line_cost SET returned_qty = returned_qty + ? WHERE id = ?").params(back, cost.id()).update();
            if (cost.branchId().equals(branch)) {
                db.sql("UPDATE cost_layer SET qty_left = qty_left + ? WHERE id = ?").params(back, cost.layerId()).update();
            } else {
                db.sql("""
                        INSERT INTO cost_layer (id, branch_id, variant_id, lot_id, unit_cost, qty_in, qty_left, received_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""")
                        .params(UUID.randomUUID(), branch, cost.variantId(), cost.lotId(), cost.unitCost(), back, back, cost.receivedAt()).update();
            }
            var balance = db.sql("""
                    INSERT INTO stock_balance (id, branch_id, variant_id, lot_id, location, on_hand) VALUES (?, ?, ?, ?, 'SALE', ?)
                    ON CONFLICT (branch_id, variant_id, lot_id, location)
                    DO UPDATE SET on_hand = stock_balance.on_hand + excluded.on_hand, version = stock_balance.version + 1
                    RETURNING id""").params(UUID.randomUUID(), branch, cost.variantId(), cost.lotId(), back).query(UUID.class).single();
            move(balance, "RETURN", back, "WEB", document, now);
            rest -= back;
        }
        if (rest > 0) throw new IllegalStateException("Order line " + orderLine + " has no cost for " + rest + " items");
    }

    /** Số khách còn đặt được của mỗi biến thể ở một nơi. */
    Map<UUID, Integer> available(UUID branch) {
        return db.sql("""
                SELECT b.variant_id AS id, b.variant_id, sum(b.on_hand - b.reserved)::int AS free
                FROM stock_balance b LEFT JOIN stock_lot l ON l.id = b.lot_id
                WHERE b.branch_id = ? AND b.location = 'SALE' AND (l.id IS NULL OR l.expiry_date > ?) GROUP BY b.variant_id""")
                .params(branch, today()).query(Free.class).list().stream().collect(Collectors.toMap(Free::variantId, Free::free));
    }

    private List<Held> take(Collection<UUID> lines) {
        if (lines.isEmpty()) return List.of();
        lock(db.sql("SELECT DISTINCT b.variant_id FROM stock_hold h JOIN stock_balance b ON b.id = h.balance_id WHERE h.line_id IN (:lines)")
                .param("lines", lines).query(UUID.class).set());
        return db.sql("""
                DELETE FROM stock_hold h USING stock_balance b WHERE b.id = h.balance_id AND h.line_id IN (:lines)
                RETURNING h.line_id, h.balance_id, h.qty, b.branch_id, b.variant_id, b.lot_id""")
                .param("lines", lines).query(Held.class).list();
    }

    void lock(Collection<UUID> variants) {
        if (variants.isEmpty()) return;
        db.sql("SELECT id FROM product_variant WHERE id IN (:ids) ORDER BY id FOR UPDATE").param("ids", variants).query(UUID.class).list();
    }

    private void move(UUID balance, String type, int qty, String source, UUID document, Timestamp at) {
        db.sql("INSERT INTO stock_movement (balance_id, type, qty, ref_type, ref_id, at) VALUES (?, ?, ?, ?, ?, ?)")
                .params(balance, type, qty, source, document, at).update();
    }

    private LocalDate today() {
        return CommerceConfig.today(clock);
    }
}
