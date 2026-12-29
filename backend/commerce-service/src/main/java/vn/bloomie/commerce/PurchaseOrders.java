package vn.bloomie.commerce;

import java.time.Clock;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Đơn đặt hàng nhà cung cấp (W-51, FR-PUR-02, FR-PUR-03, SM-10). Đặt hàng không làm tăng tồn. */
@Service
class PurchaseOrders {
    enum Status { DRAFT, SENT, RECEIVED, CANCELLED }

    /** @param unitPrice null với người không được biết giá nhập (D-091) */
    record Line(UUID variantId, int ordered, int received, Long unitPrice) {}

    record Order(UUID id, String code, UUID branchId, UUID supplierId, Status status, LocalDate orderedOn, LocalDate expectedOn,
                 String note, String cancelReason, UUID reorderOf, List<Line> lines) {}

    record NewLine(UUID variantId, int quantity, long unitPrice) {}

    /** @param sent false là lưu nháp, true là đã báo cho nhà cung cấp */
    record Details(UUID branchId, UUID supplierId, LocalDate orderedOn, LocalDate expectedOn, String note, boolean sent,
                   List<NewLine> lines) {}

    record Created(UUID id, String code) {}

    record Head(UUID id, String code, UUID branchId, UUID supplierId, Status status, LocalDate orderedOn, LocalDate expectedOn,
                String note, String cancelReason, UUID reorderOf) {}

    private record LineRow(UUID poId, UUID variantId, int orderedQty, int receivedQty, long unitPrice) {}

    private static final String HEAD = """
            SELECT o.id, o.code, o.branch_id, o.supplier_id, o.status, o.ordered_on, o.expected_on, o.note, o.cancel_reason, o.reorder_of
            FROM purchase_order o JOIN supplier s ON s.id = o.supplier_id WHERE s.store_id = ?""";

    private final JdbcClient db;
    private final Suppliers suppliers;
    private final Outbox outbox;
    private final Clock clock;

    PurchaseOrders(JdbcClient db, Suppliers suppliers, Outbox outbox, Clock clock) {
        this.db = db;
        this.suppliers = suppliers;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Đơn của những nơi người gọi được xem. Nhân viên chỉ thấy hàng sắp về, không thấy đơn đang soạn và giá đặt. */
    List<Order> all(Caller caller) {
        caller.requireAnywhere(Permission.PURCHASE_ORDER, Action.VIEW);
        var store = caller.requireStore();
        var lines = db.sql("""
                SELECT l.po_id, l.variant_id, l.ordered_qty, l.received_qty, l.unit_price
                FROM purchase_order_line l JOIN purchase_order o ON o.id = l.po_id JOIN supplier s ON s.id = o.supplier_id
                JOIN product_variant v ON v.id = l.variant_id
                WHERE s.store_id = ? ORDER BY v.sku""").param(store).query(LineRow.class).list().stream()
                .collect(Collectors.groupingBy(LineRow::poId));
        return db.sql(HEAD + " ORDER BY o.ordered_on DESC, o.code DESC").param(store).query(Head.class).list().stream()
                .filter(o -> caller.can(Permission.PURCHASE_ORDER, Action.VIEW, o.branchId()))
                .filter(o -> o.status() != Status.DRAFT || seesPrice(caller, o.branchId()))
                .map(o -> new Order(o.id(), o.code(), o.branchId(), o.supplierId(), o.status(), o.orderedOn(), o.expectedOn(),
                        o.note(), o.cancelReason(), o.reorderOf(), lines.getOrDefault(o.id(), List.of()).stream()
                        .map(l -> new Line(l.variantId(), l.orderedQty(), l.receivedQty(),
                                seesPrice(caller, o.branchId()) ? l.unitPrice() : null)).toList()))
                .toList();
    }

    static boolean seesPrice(Caller caller, UUID branch) {
        return caller.can(Permission.COST_PRICE, Action.VIEW, branch);
    }

    @Transactional
    Created add(Caller caller, Details typed) {
        caller.require(Permission.PURCHASE_ORDER, Action.CREATE, typed.branchId());
        check(caller, typed);
        return insert(typed, null);
    }

    @Transactional
    void change(Caller caller, UUID id, Details typed) {
        var order = lock(caller, id);
        caller.require(Permission.PURCHASE_ORDER, Action.UPDATE, order.branchId());
        caller.require(Permission.PURCHASE_ORDER, Action.UPDATE, typed.branchId());
        if (order.status() != Status.DRAFT) throw locked(order);
        check(caller, typed);
        db.sql("""
                UPDATE purchase_order SET branch_id = ?, supplier_id = ?, status = ?, ordered_on = ?, expected_on = ?, note = ?
                WHERE id = ?""").params(typed.branchId(), typed.supplierId(), status(typed), typed.orderedOn(),
                typed.expectedOn(), Texts.tidyOrNull(typed.note()), id).update();
        db.sql("DELETE FROM purchase_order_line WHERE po_id = ?").param(id).update();
        addLines(id, typed.lines());
    }

    /** Nhà cung cấp không giao nữa, hoặc bỏ đơn đang soạn. Phiếu nhận còn nháp của đơn cũng bỏ, vì chưa vào kho. */
    @Transactional
    void cancel(Caller caller, UUID id, String reason) {
        var order = lock(caller, id);
        caller.require(Permission.PURCHASE_ORDER_CANCEL, Action.APPROVE, order.branchId());
        if (order.status() != Status.DRAFT && order.status() != Status.SENT) throw locked(order);
        db.sql("DELETE FROM goods_receipt_line WHERE receipt_id IN (SELECT id FROM goods_receipt WHERE po_id = ?)").param(id).update();
        db.sql("DELETE FROM goods_receipt WHERE po_id = ?").param(id).update();
        db.sql("UPDATE purchase_order SET status = 'CANCELLED', cancel_reason = ? WHERE id = ?").params(Texts.tidy(reason), id).update();
        outbox.audit(caller.userId(), "purchase_order", id, "ORDER_CANCELLED", order.status(), Texts.tidy(reason));
    }

    /** Đơn mới ở Nháp với đúng số còn thiếu của đơn đã nhận (BR-23). */
    @Transactional
    Created reorder(Caller caller, UUID id) {
        var order = lock(caller, id);
        caller.require(Permission.PURCHASE_ORDER, Action.CREATE, order.branchId());
        db.sql("SELECT code FROM purchase_order WHERE reorder_of = ? AND status <> 'CANCELLED' LIMIT 1").param(id)
                .query(String.class).optional().ifPresent(code -> {
                    throw new ApiException(HttpStatus.CONFLICT, "ALREADY_REORDERED", "Phần thiếu đã được đặt lại ở đơn " + code + ".")
                            .with("orderCode", code);
                });
        var missing = order.status() != Status.RECEIVED ? List.<NewLine>of() : lines(id).stream()
                .filter(l -> l.receivedQty() < l.orderedQty())
                .map(l -> new NewLine(l.variantId(), l.orderedQty() - l.receivedQty(), l.unitPrice())).toList();
        if (missing.isEmpty()) {
            throw new ApiException(HttpStatus.CONFLICT, "NOTHING_MISSING", "Đơn " + order.code() + " không có phần thiếu để đặt lại.");
        }
        return insert(new Details(order.branchId(), order.supplierId(), CommerceConfig.today(clock), null, null, false, missing), id);
    }

    /** Khóa đơn tới hết giao dịch, để hai người không cùng nhận hay vừa nhận vừa hủy một đơn. */
    Head lock(Caller caller, UUID id) {
        return db.sql(HEAD + " AND o.id = ? FOR UPDATE OF o").params(caller.requireStore(), id).query(Head.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy đơn đặt."));
    }

    static ApiException locked(Head order) {
        return new ApiException(HttpStatus.CONFLICT, "ORDER_LOCKED", "Đơn " + order.code() + switch (order.status()) {
            case DRAFT -> " còn là nháp, chưa gửi nhà cung cấp.";
            case SENT -> " đã gửi nhà cung cấp nên không sửa được nữa.";
            case RECEIVED -> " đã nhận hàng rồi.";
            case CANCELLED -> " đã hủy.";
        }).with("status", order.status());
    }

    private List<LineRow> lines(UUID order) {
        return db.sql("SELECT po_id, variant_id, ordered_qty, received_qty, unit_price FROM purchase_order_line WHERE po_id = ?")
                .param(order).query(LineRow.class).list();
    }

    private void check(Caller caller, Details typed) {
        suppliers.requireActive(caller.requireStore(), typed.supplierId());
        if (typed.expectedOn() != null && typed.expectedOn().isBefore(typed.orderedOn())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "EXPECTED_DATE_INVALID", "Ngày dự kiến về phải từ ngày đặt trở đi.");
        }
        var variants = typed.lines().stream().map(NewLine::variantId).collect(Collectors.toCollection(HashSet::new));
        if (variants.size() < typed.lines().size()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "LINE_REPEATED", "Một món đang nằm ở hai dòng, bạn gộp lại nhé.");
        }
        var known = db.sql("""
                SELECT count(*) FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id
                WHERE c.store_id = :store AND v.id IN (:ids)""").param("store", caller.requireStore()).param("ids", variants)
                .query(Integer.class).single();
        if (known < variants.size()) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy hàng này.");
    }

    private Created insert(Details d, UUID reorderOf) {
        var id = UUID.randomUUID();
        var code = "PO-%04d".formatted(db.sql("SELECT nextval('purchase_order_code_seq')").query(Long.class).single());
        db.sql("""
                INSERT INTO purchase_order (id, branch_id, supplier_id, code, status, ordered_on, expected_on, note, reorder_of)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""").params(id, d.branchId(), d.supplierId(), code, status(d), d.orderedOn(),
                d.expectedOn(), Texts.tidyOrNull(d.note()), reorderOf).update();
        addLines(id, d.lines());
        return new Created(id, code);
    }

    private void addLines(UUID order, List<NewLine> lines) {
        for (var l : lines) {
            db.sql("INSERT INTO purchase_order_line (id, po_id, variant_id, ordered_qty, unit_price) VALUES (?, ?, ?, ?, ?)")
                    .params(UUID.randomUUID(), order, l.variantId(), l.quantity(), l.unitPrice()).update();
        }
    }

    private static String status(Details typed) {
        return (typed.sent() ? Status.SENT : Status.DRAFT).name();
    }
}
