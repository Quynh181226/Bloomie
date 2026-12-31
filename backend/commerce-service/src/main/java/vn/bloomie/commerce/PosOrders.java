package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.commerce.PosCatalog.Goods;
import vn.bloomie.commerce.StockHolds.Need;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;

/**
 * Đơn bán tại quầy theo SM-02. Mọi lần ghi khóa ca thu ngân của máy trước, rồi tới hàng, nên một máy không ghi hai đơn cùng lúc
 * và hai máy cùng bán món cuối thì chỉ một máy được.
 */
@Service
class PosOrders {
    enum Method { CASH, QR, CARD, EWALLET }

    record Shift(UUID id, UUID terminalId, UUID cashierId, String status, Instant openedAt) {}

    /** @param requestId do máy quầy tạo, gửi lại vẫn chỉ ra một đơn (FR-POS-11) */
    record Draft(UUID requestId, PosCart cart, UUID advisor, UUID approval) {}

    /** @param cashReceived tiền khách đưa, chỉ có khi trả tiền mặt */
    record Payment(Method method, long amount, Long cashReceived, boolean transferConfirmed, String reference) {}

    record Sale(Draft draft, UUID cashShiftId, UUID heldOrderId, Payment payment) {}

    record Sold(UUID id, String code, String status, long subtotal, long discount, long total, long change, Instant paidAt) {}

    /** @param lots các lô đang giữ cho khách này, trống khi hàng không theo lô */
    record HeldLine(UUID variantId, int quantity, long lineDiscount, List<PosCatalog.Lot> lots) {}

    record Held(UUID id, Instant savedAt, UUID salesEmployeeId, UUID approvalId, long orderDiscount, long total, List<HeldLine> lines) {}

    private record HeldRow(UUID id, Timestamp createdAt, UUID salesEmployeeId, UUID discountApprovalId, long orderDiscount, long total) {}

    private record LotRow(UUID lineId, String lotNo, LocalDate expiry, int available) {}

    private record LineRow(UUID id, UUID orderId, UUID variantId, int qty, long lineDiscount) {}

    private record SoldRow(UUID id, String code, String status, long subtotal, long discount, long total, long change, Timestamp paidAt) {}

    static final int MAX_HELD = 5;

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final PosPeers peers;
    private final PosCatalog catalog;
    private final StockHolds holds;
    private final DiscountApprovals approvals;
    private final Outbox outbox;
    private final Clock clock;

    PosOrders(JdbcClient db, TransactionTemplate tx, PosPeers peers, PosCatalog catalog, StockHolds holds, DiscountApprovals approvals,
              Outbox outbox, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.peers = peers;
        this.catalog = catalog;
        this.holds = holds;
        this.approvals = approvals;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Ca chưa đóng của máy này, đang đếm két cũng tính. */
    Optional<Shift> shift(Caller caller) {
        return db.sql("SELECT id, terminal_id, cashier_id, status, opened_at FROM cash_shift WHERE terminal_id = ? AND status <> 'CLOSED'")
                .param(caller.terminalId()).query(PosOrders::shift).optional();
    }

    List<Held> held(Caller caller) {
        var rows = db.sql("""
                SELECT id, created_at, sales_employee_id, discount_approval_id, order_discount, total FROM sales_order
                WHERE terminal_id = ? AND status = 'HELD' ORDER BY created_at, id""").param(caller.terminalId()).query(HeldRow.class).list();
        if (rows.isEmpty()) return List.of();
        var ids = rows.stream().map(HeldRow::id).toList();
        var lots = db.sql("""
                SELECT h.line_id, l.lot_no, l.expiry_date AS expiry, h.qty AS available FROM stock_hold h
                JOIN sales_order_line s ON s.id = h.line_id JOIN stock_balance b ON b.id = h.balance_id JOIN stock_lot l ON l.id = b.lot_id
                WHERE s.order_id IN (:ids) ORDER BY l.expiry_date, l.lot_no""").param("ids", ids).query(LotRow.class).list().stream()
                .collect(Collectors.groupingBy(LotRow::lineId, Collectors.mapping(l -> new PosCatalog.Lot(l.lotNo(), l.expiry(), l.available()),
                        Collectors.toList())));
        var lines = db.sql("SELECT id, order_id, variant_id, qty, line_discount FROM sales_order_line WHERE order_id IN (:ids) ORDER BY position")
                .param("ids", ids).query(LineRow.class).list().stream()
                .collect(Collectors.groupingBy(LineRow::orderId, Collectors.mapping(l -> new HeldLine(l.variantId(), l.qty(), l.lineDiscount(),
                        lots.getOrDefault(l.id(), List.of())), Collectors.toList())));
        return rows.stream().map(o -> new Held(o.id(), o.createdAt().toInstant(), o.salesEmployeeId(), o.discountApprovalId(), o.orderDiscount(),
                o.total(), lines.getOrDefault(o.id(), List.of()))).toList();
    }

    /** Lưu đơn chờ và giữ hàng cho khách (BR-43). Gửi lại cùng mã thì vẫn một đơn, theo giỏ mới nhất. */
    UUID hold(Caller caller, Draft draft) {
        requireAdvisor(caller, draft.advisor(), null);
        return tx.execute(t -> {
            var shift = openShift(caller);
            var again = byRequest(caller, draft.requestId(), "HELD");
            if (again.isPresent()) {
                rewrite(caller, again.get(), draft);
                return again.get();
            }
            var count = db.sql("SELECT count(*) FROM sales_order WHERE terminal_id = ? AND status = 'HELD'").param(caller.terminalId())
                    .query(Integer.class).single();
            if (count >= MAX_HELD) {
                throw PosCart.refused("TOO_MANY_HELD", "Mỗi máy giữ tối đa " + MAX_HELD + " đơn chờ. Bạn bán hoặc xóa bớt một đơn trước nhé.");
            }
            var id = UUID.randomUUID();
            var needs = reserve(caller, draft.cart(), List.of());
            insert(caller, shift, id, "DC-%04d".formatted(next("pos_held_no")), draft);
            lines(id, draft.cart(), needs);
            audit(caller, id, "POS_ORDER_HELD", draft.cart());
            return id;
        });
    }

    /** Thêm, bớt món của đơn chờ. Món bỏ ra bán lại được ngay. */
    void change(Caller caller, UUID id, Draft draft) {
        requireAdvisor(caller, draft.advisor(), id);
        tx.executeWithoutResult(t -> {
            openShift(caller);
            rewrite(caller, id, draft);
        });
    }

    private void rewrite(Caller caller, UUID id, Draft draft) {
        var cart = draft.cart();
        lockHeld(caller, id);
        replace(caller, id, cart);
        db.sql("""
                UPDATE sales_order SET subtotal = ?, discount = ?, order_discount = ?, total = ?, sales_employee_id = ?, discount_approval_id = ?
                WHERE id = ?""")
                .params(Arrays.asList(cart.subtotal(), cart.discount(), cart.orderDiscount(), cart.total(), draft.advisor(),
                        fitting(caller, draft, id), id)).update();
        audit(caller, id, "POS_ORDER_HELD_CHANGED", cart);
    }

    void drop(Caller caller, UUID id) {
        tx.executeWithoutResult(t -> {
            openShift(caller);
            lockHeld(caller, id);
            holds.release(lineIds(id));
            db.sql("DELETE FROM sales_order_line WHERE order_id = ?").param(id).update();
            db.sql("DELETE FROM sales_order WHERE id = ?").param(id).update();
            audit(caller, id, "POS_ORDER_HELD_DELETED", null);
        });
    }

    /** Chốt đơn trong một giao dịch, lỗi ở bước nào thì không ghi gì (FR-POS-10). */
    Sold sell(Caller caller, Sale sale) {
        var draft = sale.draft();
        var cart = draft.cart();
        var again = byRequest(caller, draft.requestId(), "PAID");
        if (again.isPresent()) return sold(again.get());
        check(sale.payment(), cart.total());
        requireAdvisor(caller, draft.advisor(), sale.heldOrderId());
        var needsApproval = cart.discount() > 0 && cart.needsApproval(peers.rules().discountPct());
        return tx.execute(t -> {
            var shift = openShift(caller);
            var first = byRequest(caller, draft.requestId(), "PAID");
            if (first.isPresent()) return sold(first.get());
            if (!shift.id().equals(sale.cashShiftId())) throw shiftNotOpen();
            var id = sale.heldOrderId() == null ? UUID.randomUUID() : sale.heldOrderId();
            if (sale.heldOrderId() != null) lockHeld(caller, id);
            if (needsApproval && draft.approval() == null) {
                throw PosCart.refused("DISCOUNT_NEEDS_APPROVAL", "Mức giảm này cần Quản lý nhập PIN duyệt.");
            }
            if (needsApproval && !approvals.fits(draft.approval(), caller.terminalId(), cart, id)) {
                throw conflict("APPROVAL_STALE", "Giỏ đã đổi sau khi duyệt giảm giá. Nhờ Quản lý nhập PIN lại nhé.");
            }
            if (sale.heldOrderId() == null) {
                var needs = reserve(caller, cart, List.of());
                insert(caller, shift, id, "HD-" + id.toString().substring(0, 8), draft);
                lines(id, cart, needs);
            } else {
                replace(caller, id, cart);
            }
            holds.sell(lineIds(id), id);
            var now = Timestamp.from(clock.instant());
            var code = "HD-%s-%04d".formatted(CommerceConfig.today(clock).format(DateTimeFormatter.BASIC_ISO_DATE), next("pos_order_no"));
            db.sql("""
                    UPDATE sales_order SET code = ?, status = 'PAID', request_id = ?, cash_shift_id = ?, cashier_id = ?, sales_employee_id = ?,
                           subtotal = ?, discount = ?, order_discount = ?, total = ?, discount_approval_id = ?, discount_approved_by = ?,
                           stock_held = false, paid_at = ?, completed_at = ?
                    WHERE id = ?""")
                    .params(Arrays.asList(code, draft.requestId(), shift.id(), caller.employeeId(), draft.advisor(), cart.subtotal(), cart.discount(),
                            cart.orderDiscount(), cart.total(), needsApproval ? draft.approval() : null,
                            needsApproval ? approvals.approver(draft.approval()) : null, now, now, id)).update();
            var payment = sale.payment();
            db.sql("""
                    INSERT INTO payment (id, order_id, cash_shift_id, method, amount, status, reference, confirmed_by, cash_received)
                    VALUES (?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?)""")
                    .params(Arrays.asList(UUID.randomUUID(), id, shift.id(), payment.method().name(), payment.amount(),
                            Texts.tidyOrNull(payment.reference()), caller.employeeId(),
                            payment.method() == Method.CASH ? payment.cashReceived() : null)).update();
            outbox.add("SalesOrderPaid", caller.branchId(), Map.of("orderId", id, "code", code, "total", cart.total(),
                    "salesEmployeeId", draft.advisor(), "variantIds", cart.lines().stream().map(PosCart.Line::variantId).toList()));
            audit(caller, id, "POS_ORDER_PAID", cart);
            return sold(id);
        });
    }

    /** Người đang bán thì luôn được. Đổi sang người khác thì người đó phải đang trong ca (FR-POS-08). */
    private void requireAdvisor(Caller caller, UUID advisor, UUID order) {
        if (advisor.equals(caller.employeeId())) return;
        // Đã chọn lúc lưu đơn chờ thì giữ, dù người đó vừa hết ca.
        if (order != null && db.sql("SELECT EXISTS (SELECT FROM sales_order WHERE id = ? AND terminal_id = ? AND status = 'HELD' AND sales_employee_id = ?)")
                .params(order, caller.terminalId(), advisor).query(Boolean.class).single()) return;
        if (peers.onDuty().stream().noneMatch(p -> p.id().equals(advisor))) {
            throw PosCart.refused("ADVISOR_NOT_ON_DUTY", "Người tư vấn phải đang trong ca. Bạn chọn người khác nhé.");
        }
    }

    /** Máy phải có ca đang mở của chính người bán (BR-07). Đang đếm két thì không bán (BR-43). */
    private Shift openShift(Caller caller) {
        var shift = db.sql("""
                SELECT id, terminal_id, cashier_id, status, opened_at FROM cash_shift
                WHERE terminal_id = ? AND status <> 'CLOSED' FOR UPDATE""").param(caller.terminalId()).query(PosOrders::shift).optional()
                .orElseThrow(PosOrders::shiftNotOpen);
        if (!shift.status().equals("OPEN")) throw conflict("SHIFT_NOT_OPEN", "Quầy đang đếm két nên chưa bán được.");
        if (!shift.cashierId().equals(caller.employeeId())) {
            throw conflict("SHIFT_OF_ANOTHER", "Quầy đang có ca của người khác. Người đó đóng ca rồi bạn mở ca mới nhé.");
        }
        return shift;
    }

    private void lockHeld(Caller caller, UUID id) {
        db.sql("SELECT id FROM sales_order WHERE id = ? AND terminal_id = ? AND status = 'HELD' FOR UPDATE").params(id, caller.terminalId())
                .query(UUID.class).optional().orElseThrow(() -> conflict("ORDER_CHANGED", "Đơn chờ này không còn nữa."));
    }

    /** Kiểm giá rồi giữ hàng cho giỏ. Thiếu món nào thì báo món đó còn bán được mấy cái. */
    private List<Need> reserve(Caller caller, PosCart cart, List<UUID> oldLines) {
        var goods = catalog.find(caller.requireStore(), cart.lines().stream().map(PosCart.Line::variantId).toList());
        for (var line : cart.lines()) {
            var item = goods.get(line.variantId());
            if (item == null) throw PosCart.refused("NOT_FOR_SALE", "Trong giỏ có món không còn bán.").with("variantId", line.variantId());
            if (item.price() != line.unitPrice()) {
                throw conflict("PRICE_CHANGED", item.name() + " vừa đổi giá thành " + Texts.money(item.price()) + ".")
                        .with("variantId", item.id()).with("price", item.price());
            }
        }
        holds.release(oldLines);
        var needs = cart.lines().stream().map(l -> new Need(UUID.randomUUID(), l.variantId(), l.quantity())).toList();
        holds.hold(caller.branchId(), needs).ifPresent(missing -> {
            throw notEnough(goods.get(missing.variantId()), Math.max(0, holds.available(caller.branchId()).getOrDefault(missing.variantId(), 0)));
        });
        return needs;
    }

    private void replace(Caller caller, UUID id, PosCart cart) {
        var old = lineIds(id);
        // Khóa món cũ và món mới cùng một lượt, khóa hai lượt thì hai máy có thể chờ nhau mãi.
        var variants = db.sql("SELECT variant_id FROM sales_order_line WHERE order_id = ?").param(id).query(UUID.class).set();
        cart.lines().forEach(l -> variants.add(l.variantId()));
        holds.lock(variants);
        var needs = reserve(caller, cart, old);
        db.sql("DELETE FROM sales_order_line WHERE order_id = ?").param(id).update();
        lines(id, cart, needs);
    }

    private void insert(Caller caller, Shift shift, UUID id, String code, Draft draft) {
        var cart = draft.cart();
        db.sql("""
                INSERT INTO sales_order (id, branch_id, code, channel, status, request_id, terminal_id, cash_shift_id, cashier_id, sales_employee_id,
                                         subtotal, discount, order_discount, total, discount_approval_id, stock_held, created_at)
                VALUES (?, ?, ?, 'POS', 'HELD', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?)""")
                .params(Arrays.asList(id, caller.branchId(), code, draft.requestId(), caller.terminalId(), shift.id(), caller.employeeId(),
                        draft.advisor(), cart.subtotal(), cart.discount(), cart.orderDiscount(), cart.total(), fitting(caller, draft, id),
                        Timestamp.from(clock.instant()))).update();
    }

    /** Lượt duyệt không còn đúng với giỏ thì bỏ, lúc trả tiền máy hỏi lại. */
    private UUID fitting(Caller caller, Draft draft, UUID order) {
        return approvals.fits(draft.approval(), caller.terminalId(), draft.cart(), order) ? draft.approval() : null;
    }

    private void lines(UUID order, PosCart cart, List<Need> needs) {
        var shares = cart.shares();
        for (var i = 0; i < needs.size(); i++) {
            var line = cart.lines().get(i);
            db.sql("""
                    INSERT INTO sales_order_line (id, order_id, variant_id, qty, unit_price, line_discount, order_discount_share, position)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)""")
                    .params(needs.get(i).line(), order, line.variantId(), line.quantity(), line.unitPrice(), line.discount(), shares.get(i), i).update();
        }
    }

    private List<UUID> lineIds(UUID order) {
        return db.sql("SELECT id FROM sales_order_line WHERE order_id = ?").param(order).query(UUID.class).list();
    }

    private Optional<UUID> byRequest(Caller caller, UUID request, String status) {
        return db.sql("SELECT id FROM sales_order WHERE request_id = ? AND terminal_id = ? AND status = ?")
                .params(request, caller.terminalId(), status).query(UUID.class).optional();
    }

    private Sold sold(UUID id) {
        var o = db.sql("""
                SELECT o.id, o.code, o.status, o.subtotal, o.discount, o.total, coalesce(p.cash_received - p.amount, 0) AS change, o.paid_at
                FROM sales_order o JOIN payment p ON p.order_id = o.id WHERE o.id = ?""").param(id).query(SoldRow.class).single();
        return new Sold(o.id(), o.code(), o.status(), o.subtotal(), o.discount(), o.total(), o.change(), o.paidAt().toInstant());
    }

    /** Mỗi đơn một khoản thu, bằng đúng tổng đơn (BR-39). */
    private static void check(Payment payment, long total) {
        if (payment.amount() != total) throw PosCart.refused("PAYMENT_MISMATCH", "Số tiền thu phải bằng " + Texts.money(total) + ".");
        switch (payment.method()) {
            case CASH -> {
                if (payment.cashReceived() == null || payment.cashReceived() < total) {
                    throw PosCart.refused("CASH_NOT_ENOUGH", "Tiền khách đưa chưa đủ.");
                }
            }
            case QR -> {
                if (!payment.transferConfirmed()) throw PosCart.refused("TRANSFER_NOT_CONFIRMED", "Thấy tiền vào rồi bấm Đã nhận tiền nhé.");
            }
            case CARD, EWALLET -> {
                if (payment.reference() == null || payment.reference().isBlank()) {
                    throw PosCart.refused("PAYMENT_NOT_CONFIRMED", "Khoản thu này chưa có mã giao dịch.");
                }
            }
        }
    }

    private void audit(Caller caller, UUID order, String action, PosCart cart) {
        outbox.audit(caller.userId(), "sales_order", order, action, null, cart == null ? null
                : Map.of("total", cart.total(), "discount", cart.discount(), "items", cart.lines().stream().mapToInt(PosCart.Line::quantity).sum()));
    }

    private long next(String sequence) {
        return db.sql("SELECT nextval('" + sequence + "')").query(Long.class).single();
    }

    private static Shift shift(java.sql.ResultSet r, int n) throws java.sql.SQLException {
        return new Shift(r.getObject(1, UUID.class), r.getObject(2, UUID.class), r.getObject(3, UUID.class), r.getString(4), r.getTimestamp(5).toInstant());
    }

    private static ApiException notEnough(Goods item, int available) {
        return conflict("STOCK_NOT_ENOUGH", item.name() + (available == 0 ? " đã hết hàng để bán." : " chỉ còn bán được " + available + "."))
                .with("variantId", item.id()).with("available", available);
    }

    private static ApiException shiftNotOpen() {
        return conflict("SHIFT_NOT_OPEN", "Quầy chưa có ca thu ngân đang mở.");
    }

    private static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }
}
