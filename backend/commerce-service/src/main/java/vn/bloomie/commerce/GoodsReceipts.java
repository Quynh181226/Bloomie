package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.commerce.PurchaseOrders.Created;
import vn.bloomie.commerce.PurchaseOrders.Head;
import vn.bloomie.commerce.Stock.Incoming;
import vn.bloomie.commerce.Stock.Item;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Nhận hàng (W-52, FR-INV-04 → 06, SM-11). Xác nhận xong thì tồn tăng, đơn đặt xong và phiếu khóa. */
@Service
class GoodsReceipts {
    /** Ngưỡng nhận hàng của BR-26. ponytail: cố định 60 ngày, đọc từ Cài đặt khi commerce hỏi được identity-service. */
    static final int MIN_DAYS = 60;

    enum Status { DRAFT, CONFIRMED }

    enum Reason { DAMAGED, WRONG_ITEM, EXPIRED, NEAR_EXPIRY, OVER_ORDER }

    enum Decision { ACCEPT, REJECT }

    /** @param unitCost cùng priceDiffers là null với người không được biết giá nhập (D-091) */
    record Line(UUID id, UUID variantId, String lotNo, LocalDate expiry, int delivered, int rejected, Reason rejectReason,
                Decision decision, Long unitCost, Boolean priceDiffers) {}

    /** @param receivedBy mã tài khoản của người nhận, tên thì hỏi identity-service */
    record Receipt(UUID id, String code, UUID branchId, UUID orderId, UUID supplierId, Status status, String noOrderReason,
                   UUID receivedBy, String deliverer, Instant receivedAt, List<Line> lines) {}

    /** @param unitCost để trống thì lấy giá trên đơn đặt */
    record NewLine(UUID variantId, String lotNo, LocalDate expiry, int delivered, int rejected, Reason rejectReason,
                   Decision decision, Long unitCost) {
        int accepted() {
            return delivered - rejected;
        }
    }

    record Details(UUID branchId, UUID orderId, UUID supplierId, String noOrderReason, String deliverer, boolean confirm,
                   List<NewLine> lines) {}

    record Price(UUID lineId, long unitCost) {}

    private record HeadRow(UUID id, String code, UUID branchId, UUID poId, UUID supplierId, Status status, String noPoReason,
                           UUID receivedBy, String delivererName, Instant receivedAt) {}

    private record LineRow(UUID id, UUID receiptId, UUID variantId, String lotNo, LocalDate expiryDate, int receivedQty,
                           int rejectedQty, Reason rejectReason, Decision decision, long unitCost, boolean priceDiff) {}

    private record Ordered(UUID id, UUID variantId, int orderedQty, long unitPrice) {}

    private static final String HEAD = """
            SELECT r.id, r.code, r.branch_id, r.po_id, r.supplier_id, r.status, r.no_po_reason, r.received_by, r.deliverer_name, r.received_at
            FROM goods_receipt r JOIN supplier s ON s.id = r.supplier_id WHERE s.store_id = ?""";

    private final JdbcClient db;
    private final Suppliers suppliers;
    private final PurchaseOrders orders;
    private final Stock stock;
    private final Outbox outbox;
    private final Clock clock;

    GoodsReceipts(JdbcClient db, Suppliers suppliers, PurchaseOrders orders, Stock stock, Outbox outbox, Clock clock) {
        this.db = db;
        this.suppliers = suppliers;
        this.orders = orders;
        this.stock = stock;
        this.outbox = outbox;
        this.clock = clock;
    }

    List<Receipt> all(Caller caller) {
        caller.requireAnywhere(Permission.GOODS_RECEIPT, Action.VIEW);
        var store = caller.requireStore();
        var lines = db.sql("""
                SELECT l.id, l.receipt_id, l.variant_id, l.lot_no, l.expiry_date, l.received_qty, l.rejected_qty, l.reject_reason,
                       l.decision, l.unit_cost, l.price_diff
                FROM goods_receipt_line l JOIN goods_receipt r ON r.id = l.receipt_id JOIN supplier s ON s.id = r.supplier_id
                JOIN product_variant v ON v.id = l.variant_id
                WHERE s.store_id = ? ORDER BY v.sku, l.expiry_date DESC, l.lot_no""").param(store).query(LineRow.class).list()
                .stream().collect(Collectors.groupingBy(LineRow::receiptId));
        return db.sql(HEAD + " ORDER BY r.received_at DESC, r.code DESC").param(store).query(HeadRow.class).list().stream()
                .filter(r -> caller.can(Permission.GOODS_RECEIPT, Action.VIEW, r.branchId()))
                .map(r -> {
                    var priced = PurchaseOrders.seesPrice(caller, r.branchId());
                    return new Receipt(r.id(), r.code(), r.branchId(), r.poId(), r.supplierId(), r.status(), r.noPoReason(),
                            r.receivedBy(), r.delivererName(), r.receivedAt(), lines.getOrDefault(r.id(), List.of()).stream()
                            .map(l -> new Line(l.id(), l.variantId(), l.lotNo(), l.expiryDate(), l.receivedQty(), l.rejectedQty(),
                                    l.rejectReason(), l.decision(), priced ? l.unitCost() : null, priced ? l.priceDiff() : null))
                            .toList());
                }).toList();
    }

    @Transactional
    Created add(Caller caller, Details typed) {
        var order = typed.orderId() == null ? null : openOrder(caller, typed.orderId());
        var branch = order == null ? typed.branchId() : order.branchId();
        caller.require(Permission.GOODS_RECEIPT, Action.CREATE, branch);
        if (order != null) {
            db.sql("SELECT id FROM goods_receipt WHERE po_id = ?").param(order.id()).query(UUID.class).optional().ifPresent(id -> {
                throw new ApiException(HttpStatus.CONFLICT, "RECEIPT_EXISTS", "Đơn " + order.code() + " đang có phiếu nhận lưu nháp.")
                        .with("receiptId", id);
            });
        }
        var id = UUID.randomUUID();
        var code = "PN-%04d".formatted(db.sql("SELECT nextval('goods_receipt_code_seq')").query(Long.class).single());
        db.sql("INSERT INTO goods_receipt (id, code, branch_id, po_id, supplier_id, status, received_by) VALUES (?, ?, ?, ?, ?, 'DRAFT', ?)")
                .params(id, code, branch, typed.orderId(), supplier(caller, order, typed), caller.userId()).update();
        save(caller, id, branch, order, typed, Map.of());
        return new Created(id, code);
    }

    @Transactional
    void change(Caller caller, UUID id, Details typed) {
        var found = find(caller, id);
        // Khóa đơn trước rồi mới tới phiếu, cùng thứ tự với lúc hủy đơn và lập phiếu.
        var order = found.poId() == null ? null : openOrderOr(caller, found);
        var receipt = lock(caller, id);
        caller.require(Permission.GOODS_RECEIPT, Action.UPDATE, receipt.branchId());
        if (receipt.status() == Status.CONFIRMED) throw locked(receipt);
        var costs = new HashMap<UUID, Long>();
        lines(id).forEach(l -> costs.putIfAbsent(l.variantId(), l.unitCost()));
        db.sql("DELETE FROM goods_receipt_line WHERE receipt_id = ?").param(id).update();
        db.sql("UPDATE goods_receipt SET supplier_id = ?, received_by = ? WHERE id = ?")
                .params(supplier(caller, order, typed), caller.userId(), id).update();
        save(caller, id, receipt.branchId(), order, typed, costs);
    }

    /** Giá trên phiếu giao khác giá đặt thì Quản lý sửa lại sau. Số lượng và tồn không đổi (BR-27, D-091). */
    @Transactional
    void correctPrices(Caller caller, UUID id, List<Price> prices) {
        var receipt = lock(caller, id);
        caller.require(Permission.GOODS_RECEIPT, Action.UPDATE, receipt.branchId());
        caller.require(Permission.COST_PRICE, Action.UPDATE, receipt.branchId());
        if (receipt.status() != Status.CONFIRMED) {
            throw new ApiException(HttpStatus.CONFLICT, "RECEIPT_DRAFT", "Phiếu còn nháp, bạn sửa giá ngay trong phiếu nhé.");
        }
        var known = lines(id).stream().collect(Collectors.toMap(LineRow::id, Function.identity()));
        var ordered = ordered(receipt.poId());
        for (var price : prices) {
            var line = known.get(price.lineId());
            if (line == null) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy dòng hàng này.");
            db.sql("UPDATE goods_receipt_line SET unit_cost = ?, price_diff = ? WHERE id = ?")
                    .params(price.unitCost(), differs(ordered.get(line.variantId()), price.unitCost()), line.id()).update();
            db.sql("UPDATE cost_layer SET unit_cost = ? WHERE receipt_line_id = ?").params(price.unitCost(), line.id()).update();
        }
        outbox.audit(caller.userId(), "goods_receipt", id, "RECEIPT_PRICE_CHANGED",
                prices.stream().map(p -> new Price(p.lineId(), known.get(p.lineId()).unitCost())).toList(), prices);
    }

    private void save(Caller caller, UUID id, UUID branch, Head order, Details typed, Map<UUID, Long> earlierCosts) {
        var items = stock.items(caller.requireStore()).stream().collect(Collectors.toMap(Item::id, Function.identity()));
        var ordered = ordered(order == null ? null : order.id());
        var today = CommerceConfig.today(clock);
        var lines = typed.lines().stream().map(l -> tidy(items, l, today)).toList();
        if (typed.confirm()) {
            requireReady(caller, branch, typed, order);
            checkLines(lines, items, ordered, order != null, today);
        }

        var incoming = new ArrayList<Incoming>();
        for (var l : lines) {
            var cost = cost(caller, branch, l, ordered.get(l.variantId()), earlierCosts);
            var line = UUID.randomUUID();
            var from = ordered.get(l.variantId());
            db.sql("""
                    INSERT INTO goods_receipt_line (id, receipt_id, po_line_id, variant_id, lot_no, expiry_date, received_qty,
                                                    rejected_qty, reject_reason, unit_cost, price_diff, decision)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""").params(line, id, from == null ? null : from.id(), l.variantId(),
                    l.lotNo(), l.expiry(), l.delivered(), l.rejected(), name(l.rejectReason()), cost, differs(from, cost),
                    name(l.decision())).update();
            if (l.accepted() > 0) incoming.add(new Incoming(line, new Stock.Line(l.variantId(), l.lotNo(), l.expiry(), l.accepted(), cost)));
        }
        db.sql("UPDATE goods_receipt SET status = ?, no_po_reason = ?, deliverer_name = ?, received_at = ? WHERE id = ?")
                .params((typed.confirm() ? Status.CONFIRMED : Status.DRAFT).name(),
                        order == null ? Texts.tidyOrNull(typed.noOrderReason()) : null, Texts.tidyOrNull(typed.deliverer()),
                        Timestamp.from(clock.instant()), id).update();
        if (!typed.confirm()) return;

        stock.receive(id, branch, incoming, items);
        if (order == null) return;
        db.sql("""
                UPDATE purchase_order_line o SET received_qty = coalesce((SELECT sum(l.received_qty - l.rejected_qty)
                    FROM goods_receipt_line l WHERE l.receipt_id = ? AND l.po_line_id = o.id), 0)
                WHERE o.po_id = ?""").params(id, order.id()).update();
        db.sql("UPDATE purchase_order SET status = 'RECEIVED' WHERE id = ?").param(order.id()).update();
    }

    /** Gọn số lô, tự từ chối lô đã hết hạn (BR-29), và soát những lỗi không lưu nổi dù chỉ là nháp. */
    private static NewLine tidy(Map<UUID, Item> items, NewLine l, LocalDate today) {
        var item = items.get(l.variantId());
        if (item == null) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy hàng này.");
        if (l.rejected() > l.delivered()) {
            throw Stock.refused("REJECTED_TOO_MANY", "Số từ chối của " + Stock.name(item) + " nhiều hơn số đã giao.", item);
        }
        var lot = Stock.lotNo(l.lotNo());
        if (item.industry() != Industry.COSMETIC && (lot != null || l.expiry() != null)) {
            throw Stock.refused("LOT_NOT_USED", Stock.name(item) + " không theo lô và hạn dùng.", item);
        }
        var expired = l.expiry() != null && !l.expiry().isAfter(today) && l.delivered() > 0;
        var rejected = expired ? l.delivered() : l.rejected();
        return new NewLine(l.variantId(), lot, l.expiry(), l.delivered(), rejected,
                expired ? Reason.EXPIRED : rejected == 0 ? null : l.rejectReason(), expired ? null : l.decision(), l.unitCost());
    }

    private static void requireReady(Caller caller, UUID branch, Details typed, Head order) {
        caller.require(Permission.RECEIPT_CONFIRMATION, Action.APPROVE, branch);
        if (order == null && Texts.tidyOrNull(typed.noOrderReason()) == null) {
            throw unprocessable("NO_ORDER_REASON_REQUIRED", "Bạn ghi lý do nhận hàng không có đơn đặt nhé.");
        }
        if (Texts.tidyOrNull(typed.deliverer()) == null) {
            throw unprocessable("DELIVERER_REQUIRED", "Bạn ghi tên người giao đã đồng ý số lượng nhé.");
        }
    }

    private static void checkLines(List<NewLine> lines, Map<UUID, Item> items, Map<UUID, Ordered> ordered, boolean hasOrder, LocalDate today) {
        if (lines.stream().allMatch(l -> l.delivered() == 0)) {
            throw unprocessable("NOTHING_DELIVERED", "Chưa có món nào được giao. Nhà cung cấp không giao nữa thì hủy đơn đặt.");
        }
        var accepted = lines.stream().collect(Collectors.groupingBy(NewLine::variantId, Collectors.summingInt(NewLine::accepted)));
        var seen = new HashSet<List<Object>>();
        for (var l : lines) {
            var item = items.get(l.variantId());
            var name = Stock.name(item);
            if (!seen.add(Arrays.asList(l.variantId(), l.lotNo()))) {
                throw Stock.refused("LINE_REPEATED", name + " bị nhập hai dòng giống nhau.", item);
            }
            if (l.rejected() > 0 && l.rejectReason() == null) {
                throw Stock.refused("REASON_REQUIRED", "Bạn chọn lý do từ chối " + name + " nhé.", item);
            }
            if (l.accepted() == 0) continue;
            if (item.industry() == Industry.COSMETIC && (l.lotNo() == null || l.expiry() == null)) {
                throw Stock.refused("LOT_REQUIRED", name + " còn thiếu số lô hoặc hạn dùng.", item);
            }
            if (l.decision() == Decision.ACCEPT) continue;
            var from = ordered.get(l.variantId());
            var issue = hasOrder && from == null ? "EXTRA"
                    : hasOrder && accepted.get(l.variantId()) > from.orderedQty() ? "OVER"
                    : l.expiry() != null && ChronoUnit.DAYS.between(today, l.expiry()) < MIN_DAYS ? "NEAR_EXPIRY" : null;
            if (issue != null) {
                throw Stock.refused("DECISION_REQUIRED", "Bạn chọn nhận hay từ chối " + name + " nhé.", item).with("issue", issue);
            }
        }
    }

    /** Người không được biết giá thì không gửi giá. Lấy giá đã gõ trong phiếu nháp, giá đặt, rồi tới giá nhập gần nhất. */
    private long cost(Caller caller, UUID branch, NewLine line, Ordered from, Map<UUID, Long> earlier) {
        if (line.unitCost() != null) {
            caller.require(Permission.COST_PRICE, Action.VIEW, branch);
            return line.unitCost();
        }
        if (earlier.containsKey(line.variantId())) return earlier.get(line.variantId());
        if (from != null) return from.unitPrice();
        return db.sql("SELECT unit_cost FROM cost_layer WHERE variant_id = ? ORDER BY received_at DESC LIMIT 1")
                .param(line.variantId()).query(Long.class).optional().orElse(0L);
    }

    private Head openOrder(Caller caller, UUID id) {
        var order = orders.lock(caller, id);
        if (order.status() != PurchaseOrders.Status.SENT) throw PurchaseOrders.locked(order);
        return order;
    }

    /** Đơn đã nhận thì phiếu của nó đã khóa, báo theo phiếu cho dễ hiểu. */
    private Head openOrderOr(Caller caller, HeadRow receipt) {
        var order = orders.lock(caller, receipt.poId());
        if (order.status() == PurchaseOrders.Status.RECEIVED) throw locked(receipt);
        if (order.status() != PurchaseOrders.Status.SENT) throw PurchaseOrders.locked(order);
        return order;
    }

    private UUID supplier(Caller caller, Head order, Details typed) {
        if (order != null) return order.supplierId();
        if (typed.supplierId() == null) throw unprocessable("SUPPLIER_REQUIRED", "Bạn chọn nhà cung cấp nhé.");
        suppliers.requireActive(caller.requireStore(), typed.supplierId());
        return typed.supplierId();
    }

    private Map<UUID, Ordered> ordered(UUID order) {
        if (order == null) return Map.of();
        return db.sql("SELECT id, variant_id, ordered_qty, unit_price FROM purchase_order_line WHERE po_id = ?").param(order)
                .query(Ordered.class).list().stream().collect(Collectors.toMap(Ordered::variantId, Function.identity()));
    }

    private HeadRow find(Caller caller, UUID id) {
        return db.sql(HEAD + " AND r.id = ?").params(caller.requireStore(), id).query(HeadRow.class).optional()
                .orElseThrow(GoodsReceipts::notFound);
    }

    private HeadRow lock(Caller caller, UUID id) {
        return db.sql(HEAD + " AND r.id = ? FOR UPDATE OF r").params(caller.requireStore(), id).query(HeadRow.class).optional()
                .orElseThrow(GoodsReceipts::notFound);
    }

    private List<LineRow> lines(UUID receipt) {
        return db.sql("""
                SELECT id, receipt_id, variant_id, lot_no, expiry_date, received_qty, rejected_qty, reject_reason, decision,
                       unit_cost, price_diff
                FROM goods_receipt_line WHERE receipt_id = ?""").param(receipt).query(LineRow.class).list();
    }

    private static boolean differs(Ordered from, long cost) {
        return from != null && from.unitPrice() != cost;
    }

    private static String name(Enum<?> value) {
        return value == null ? null : value.name();
    }

    private static ApiException locked(HeadRow receipt) {
        return new ApiException(HttpStatus.CONFLICT, "RECEIPT_LOCKED", "Phiếu " + receipt.code() + " đã nhập kho nên không sửa được nữa.");
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy phiếu nhận.");
    }

    private static ApiException unprocessable(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }
}
