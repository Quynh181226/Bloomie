package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Tồn kho theo nơi × biến thể × lô (FR-INV-01) và nhập tồn đầu kỳ (FR-PRD-07). */
@Service
class Stock {
    record Item(UUID id, String sku, String barcode, String product, String size, String color, String volume,
                Industry industry, int minStock, boolean hidden) {}

    /** @param onHand số ở vị trí bán, chưa trừ phần đang giữ và không gồm tester (BR-06, BR-21) */
    record Balance(UUID branchId, UUID variantId, String lotNo, LocalDate expiry, int onHand, int reserved, int tester) {}

    record View(List<Item> variants, List<Balance> balances) {}

    record Line(UUID variantId, String lotNo, LocalDate expiry, int quantity, long unitCost) {}

    /** @param receiptLine dòng phiếu nhận tạo ra đợt giá vốn này */
    record Incoming(UUID receiptLine, Line line) {}

    private record Lot(UUID id, LocalDate expiryDate) {}

    private final JdbcClient db;
    private final Outbox outbox;
    private final Clock clock;

    Stock(JdbcClient db, Outbox outbox, Clock clock) {
        this.db = db;
        this.outbox = outbox;
        this.clock = clock;
    }

    View view(Caller caller) {
        caller.requireAnywhere(Permission.STOCK, Action.VIEW);
        var store = caller.requireStore();
        var balances = db.sql("""
                SELECT s.branch_id, s.variant_id, l.lot_no, l.expiry_date AS expiry,
                       coalesce(sum(s.on_hand) FILTER (WHERE s.location = 'SALE'), 0) AS on_hand, sum(s.reserved) AS reserved,
                       coalesce(sum(s.on_hand) FILTER (WHERE s.location = 'TESTER'), 0) AS tester
                FROM stock_balance s JOIN product_variant v ON v.id = s.variant_id
                JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                LEFT JOIN stock_lot l ON l.id = s.lot_id
                WHERE c.store_id = ? GROUP BY s.branch_id, s.variant_id, l.id ORDER BY l.expiry_date, l.lot_no""")
                .param(store).query(Balance.class).list().stream()
                .filter(b -> caller.can(Permission.STOCK, Action.VIEW, b.branchId())).toList();
        return new View(items(store), balances);
    }

    List<Item> items(UUID store) {
        return db.sql("""
                SELECT v.id, v.sku, v.barcode, p.name AS product, v.size, v.color, v.volume, c.industry,
                       coalesce(v.min_stock, 0) AS min_stock, p.status = 'hidden' AS hidden
                FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = ? ORDER BY v.sku""").param(store).query(Item.class).list();
    }

    /**
     * Số đang có trên kệ lúc bắt đầu dùng Bloomie. Mỗi biến thể chỉ một lần ở mỗi nơi, sau đó tồn chỉ đổi qua
     * bán, nhận hàng và kiểm kê. Sai một dòng thì không lưu dòng nào.
     */
    @Transactional
    UUID open(Caller caller, UUID branch, LocalDate startDate, List<Line> typed) {
        // Người thêm được hàng hóa ở nơi đó: Chủ, Quản lý. Nhân viên không được biết giá vốn (DOC-16 dòng 11).
        caller.require(Permission.PRODUCT, Action.CREATE, branch);
        caller.require(Permission.COST_PRICE, Action.VIEW, branch);
        var today = CommerceConfig.today(clock);
        if (startDate.isAfter(today)) throw unprocessable("START_DATE_INVALID", "Ngày bắt đầu không được sau hôm nay.");
        var items = items(caller.requireStore()).stream().collect(Collectors.toMap(Item::id, Function.identity()));
        var lines = typed.stream().map(l -> new Line(l.variantId(), lotNo(l.lotNo()), l.expiry(), l.quantity(), l.unitCost())).toList();
        var seen = new HashSet<List<Object>>();
        for (var line : lines) {
            var item = items.get(line.variantId());
            if (item == null) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy hàng này.");
            check(item, line, today);
            if (!seen.add(Arrays.asList(line.variantId(), line.lotNo()))) {
                throw refused("LINE_REPEATED", name(item) + " bị nhập hai dòng giống nhau.", item);
            }
        }
        lockUnopened(branch, lines, items);

        var id = UUID.randomUUID();
        var received = Timestamp.from(startDate.atStartOfDay(CommerceConfig.SHOP_TIME).toInstant());
        for (var line : lines) {
            add("OPENING", id, null, branch, line, line.lotNo() == null ? null : lot(items.get(line.variantId()), line), received);
        }
        outbox.audit(caller.userId(), "stock", id, "OPENING_STOCK", null, summary(branch, startDate, lines, items));
        return id;
    }

    /** Nhập kho theo phiếu nhận đã xác nhận (FR-INV-06). Phải gọi trong giao dịch của phiếu. */
    void receive(UUID receipt, UUID branch, List<Incoming> incoming, Map<UUID, Item> items) {
        if (incoming.isEmpty()) return;
        lock(incoming.stream().map(i -> i.line().variantId()).collect(Collectors.toSet()));
        var now = Timestamp.from(clock.instant());
        for (var i : incoming) {
            var line = i.line();
            add("RECEIPT", receipt, i.receiptLine(), branch, line, line.lotNo() == null ? null : lot(items.get(line.variantId()), line), now);
        }
    }

    /** Khóa biến thể theo một thứ tự cố định, để hai người cùng nhập một món thì người sau chờ. */
    private void lock(Set<UUID> variants) {
        db.sql("SELECT id FROM product_variant WHERE id IN (:ids) ORDER BY id FOR UPDATE").param("ids", variants)
                .query(UUID.class).list();
    }

    private void check(Item item, Line line, LocalDate today) {
        if (item.industry() != Industry.COSMETIC) {
            if (line.lotNo() != null || line.expiry() != null) {
                throw refused("LOT_NOT_USED", name(item) + " không theo lô và hạn dùng.", item);
            }
            return;
        }
        if (line.lotNo() == null || line.expiry() == null) {
            throw refused("LOT_REQUIRED", name(item) + " còn thiếu số lô hoặc hạn dùng.", item);
        }
        if (!line.expiry().isAfter(today)) {
            throw refused("LOT_EXPIRED", "Lô " + line.lotNo() + " của " + name(item) + " đã hết hạn, không nhập được.", item);
        }
    }

    private void lockUnopened(UUID branch, List<Line> lines, Map<UUID, Item> items) {
        var variants = lines.stream().map(Line::variantId).collect(Collectors.toSet());
        lock(variants);
        db.sql("SELECT variant_id FROM stock_balance WHERE branch_id = :branch AND variant_id IN (:ids) LIMIT 1")
                .param("branch", branch).param("ids", variants).query(UUID.class).optional().ifPresent(variant -> {
                    var item = items.get(variant);
                    throw new ApiException(HttpStatus.CONFLICT, "ALREADY_STOCKED",
                            name(item) + " đã có tồn ở nơi này rồi nên không nhập đầu kỳ được nữa.").with("variantId", variant);
                });
    }

    /** Lô đã có ở nơi khác thì dùng lại, hạn dùng phải giống. */
    private UUID lot(Item item, Line line) {
        var known = db.sql("SELECT id, expiry_date FROM stock_lot WHERE variant_id = ? AND lot_no = ?")
                .params(line.variantId(), line.lotNo()).query(Lot.class).optional().orElse(null);
        if (known == null) {
            var id = UUID.randomUUID();
            db.sql("INSERT INTO stock_lot (id, variant_id, lot_no, expiry_date) VALUES (?, ?, ?, ?)")
                    .params(id, line.variantId(), line.lotNo(), line.expiry()).update();
            return id;
        }
        if (!known.expiryDate().equals(line.expiry())) {
            throw new ApiException(HttpStatus.CONFLICT, "LOT_DATE_DIFFERS", "Lô " + line.lotNo() + " của " + name(item)
                    + " đã ghi hạn dùng " + Texts.date(known.expiryDate()) + ". Bạn xem lại hạn in trên hộp nhé.")
                    .with("variantId", item.id()).with("expiry", known.expiryDate());
        }
        return known.id();
    }

    /** Số dư, một dòng biến động và một đợt giá vốn luôn đi cùng nhau (I-1, I-13). */
    private void add(String type, UUID document, UUID receiptLine, UUID branch, Line line, UUID lot, Timestamp received) {
        var balance = db.sql("""
                INSERT INTO stock_balance (id, branch_id, variant_id, lot_id, location, on_hand) VALUES (?, ?, ?, ?, 'SALE', ?)
                ON CONFLICT (branch_id, variant_id, lot_id, location)
                DO UPDATE SET on_hand = stock_balance.on_hand + excluded.on_hand, version = stock_balance.version + 1
                RETURNING id""").params(UUID.randomUUID(), branch, line.variantId(), lot, line.quantity()).query(UUID.class).single();
        db.sql("INSERT INTO stock_movement (balance_id, type, qty, ref_type, ref_id, at) VALUES (?, 'RECEIVE', ?, ?, ?, ?)")
                .params(balance, line.quantity(), type, document, Timestamp.from(clock.instant())).update();
        db.sql("""
                INSERT INTO cost_layer (id, branch_id, variant_id, lot_id, receipt_line_id, unit_cost, qty_in, qty_left, received_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""")
                .params(UUID.randomUUID(), branch, line.variantId(), lot, receiptLine, line.unitCost(), line.quantity(), line.quantity(), received)
                .update();
    }

    private static Map<String, Object> summary(UUID branch, LocalDate startDate, List<Line> lines, Map<UUID, Item> items) {
        var written = new LinkedHashMap<String, Object>();
        written.put("branchId", branch);
        written.put("startDate", startDate.toString());
        written.put("lines", lines.stream().map(l -> {
            var row = new LinkedHashMap<String, Object>();
            row.put("sku", items.get(l.variantId()).sku());
            row.put("lotNo", l.lotNo());
            row.put("quantity", l.quantity());
            row.put("unitCost", l.unitCost());
            return row;
        }).toList());
        return written;
    }

    /** Số lô in chữ hoa trên hộp, gõ "l0726" vẫn là L0726. */
    static String lotNo(String typed) {
        var lot = Texts.tidyOrNull(typed);
        return lot == null ? null : lot.toUpperCase(Locale.ROOT);
    }

    static String name(Item item) {
        var option = Stream.of(item.color(), item.size(), item.volume())
                .filter(Objects::nonNull).collect(Collectors.joining(" / "));
        return option.isEmpty() ? item.product() : item.product() + " " + option;
    }

    static ApiException refused(String code, String message, Item item) {
        return unprocessable(code, message).with("variantId", item.id());
    }

    private static ApiException unprocessable(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }
}
