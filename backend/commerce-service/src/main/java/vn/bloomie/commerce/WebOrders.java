package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.commerce.ShopPlaces.Shop;
import vn.bloomie.commerce.StockHolds.Need;
import vn.bloomie.commerce.WebAccounts.Account;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Đơn website theo SM-01: khách đặt, tra cứu, hủy; kho tổng xử lý ở W-20. Hàng luôn của kho tổng (BR-42). */
@Service
class WebOrders {
    enum Payment { COD, TRANSFER }

    enum Status { NEW, PACKING, SHIPPING, COMPLETED, RETURNED, CANCELLED }

    record Line(String slug, String variant, int qty) {}

    record Receiver(String name, String phone, String province, String ward, String street, String note) {}

    /**
     * @param requestId do trang đặt hàng tạo, bấm hai lần vẫn chỉ ra một đơn
     * @param total số tiền khách đang thấy trên màn
     */
    record Draft(UUID requestId, List<Line> lines, List<String> codes, Payment payment, Receiver receiver, Long total) {}

    /** @param paid tiền khách thật trả cho cả dòng sau khi trừ mã giảm */
    record Item(UUID id, UUID variantId, String slug, String variant, String name, String sku, int qty, long price, long paid, boolean reviewed) {}

    record Carrier(String name, String code) {}

    record Event(String status, Instant at, UUID actorId, String note) {}

    /** @param refundDue cửa hàng còn phải hoàn đủ tiền đơn này cho khách */
    record Order(UUID id, String code, Instant createdAt, Payment payment, Status status, Instant paidAt, String cancelReason, Carrier carrier,
                 Receiver receiver, String email, List<Item> items, List<String> codes, long subtotal, long discount, long shipping, long total,
                 Long min, String soldOut, Instant restockedAt, boolean refundDue, Instant refundedAt, String refundReference, List<Event> events) {
        /** Bỏ phần chỉ nhân viên xem: ai làm và ghi chú nội bộ. */
        Order forCustomer() {
            return new Order(id, code, createdAt, payment, status, paidAt, cancelReason, carrier, receiver, null, items, codes, subtotal, discount,
                    shipping, total, min, soldOut, null, refundDue, refundedAt, refundReference, withoutActors(events));
        }
    }

    /** @param good số còn bán được, nhập lại kho; phần còn lại hỏng hoặc thiếu */
    record Counted(UUID lineId, int good) {}

    record Managed(List<Order> orders, Map<UUID, Integer> available) {}

    private record Row(UUID id, UUID branchId, String code, Status status, long subtotal, long discount, Long shippingFee, long total, String shipName,
                       String shipPhone, String contactEmail, String shipProvince, String shipWard, String shipAddress, String note, String carrier,
                       String trackingNo, String cancelReason, UUID accountId, Instant createdAt, Instant paidAt, Long promoMin, String soldOut,
                       Instant restockedAt, String refundReference, Instant refundedAt, Payment payment) {
        boolean refundDue() {
            return paidAt != null && payment == Payment.TRANSFER && refundedAt == null
                    && (status == Status.CANCELLED || status == Status.RETURNED && restockedAt != null);
        }

        Order order(List<Item> items, List<String> codes, List<Event> events) {
            return new Order(id, code, createdAt, payment, status, paidAt, cancelReason, trackingNo == null ? null : new Carrier(carrier, trackingNo),
                    new Receiver(shipName, shipPhone, shipProvince, shipWard, shipAddress, Objects.requireNonNullElse(note, "")), contactEmail, items,
                    codes, subtotal, discount, Objects.requireNonNullElse(shippingFee, 0L), total, promoMin, soldOut, restockedAt, refundDue(),
                    refundedAt, refundReference, events);
        }
    }

    private record ItemRow(UUID orderId, UUID id, UUID variantId, String slug, String variant, String name, String sku, int qty, long price,
                           long paid, boolean reviewed) {}

    private record EventRow(UUID refId, String status, Instant at, UUID actorId, String note) {}

    private static final String SELECT = """
            SELECT o.id, o.branch_id, o.code, o.status, o.subtotal, o.discount, o.shipping_fee, o.total, o.ship_name, o.ship_phone,
                   o.contact_email, o.ship_province, o.ship_ward, o.ship_address, o.note, o.carrier, o.tracking_no, o.cancel_reason, o.account_id,
                   o.created_at, o.paid_at, o.promo_min, o.sold_out, o.restocked_at, o.refund_reference, o.refunded_at,
                   CASE p.method WHEN 'COD' THEN 'COD' ELSE 'TRANSFER' END AS payment
            FROM sales_order o JOIN payment p ON p.order_id = o.id WHERE o.channel = 'WEBSITE' AND\s""";
    static final int LOOKUP_TRIES = 10;
    static final Duration LOOKUP_WINDOW = Duration.ofHours(1);
    private static final int ORDERS_PER_HOUR = 10;

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final ShopPlaces places;
    private final WebSettings settings;
    private final WebCatalog catalog;
    private final StockHolds holds;
    private final Promos promos;
    private final Attempts attempts;
    private final WebMailer mail;
    private final Outbox outbox;
    private final Clock clock;

    WebOrders(JdbcClient db, TransactionTemplate tx, ShopPlaces places, WebSettings settings, WebCatalog catalog, StockHolds holds, Promos promos,
              Attempts attempts, WebMailer mail, Outbox outbox, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.places = places;
        this.settings = settings;
        this.catalog = catalog;
        this.holds = holds;
        this.promos = promos;
        this.attempts = attempts;
        this.mail = mail;
        this.outbox = outbox;
        this.clock = clock;
    }

    Order place(Account account, Draft draft) {
        var again = byRequest(draft.requestId());
        if (again != null) return again;
        var shop = places.get();
        var rules = settings.requireOpen(shop.storeId());
        var to = draft.receiver();
        if (!(draft.payment() == Payment.COD ? rules.cod() : rules.transfer())) {
            throw refused("PAYMENT_OFF", "Cách trả tiền này đang tạm ngừng. Bạn chọn cách khác nhé.");
        }
        if (!rules.nationwide() && !to.province().equals(WebSettings.CAPITAL)) {
            throw refused("AREA_OFF", "Bloomie đang chỉ giao trong Hà Nội.");
        }
        var phone = Texts.phone(to.phone());
        // Đơn trả khi nhận giữ hàng ngay, nên chặn một số đặt dồn dập làm kho hết hàng ảo.
        attempts.claim("order:" + phone, ORDERS_PER_HOUR, Duration.ofHours(1));
        try {
            return Objects.requireNonNull(tx.execute(t -> create(shop, rules, account, draft, phone)));
        } catch (DuplicateKeyException e) {
            var first = byRequest(draft.requestId());
            if (first == null) throw e;
            return first;
        }
    }

    private Order create(Shop shop, WebSettings.Rules rules, Account account, Draft draft, String phone) {
        var wanted = new LinkedHashMap<List<String>, Integer>();
        draft.lines().forEach(l -> wanted.merge(List.of(l.slug(), l.variant()), l.qty(), Integer::sum));
        var picks = new ArrayList<WebCatalog.Pick>();
        wanted.keySet().forEach(key -> picks.add(catalog.pick(shop.storeId(), key.get(0), key.get(1))));
        var amounts = picks.stream().map(p -> p.price() * wanted.get(List.of(p.slug(), p.variant()))).toList();
        var goods = new ArrayList<Promos.Goods>();
        for (var i = 0; i < picks.size(); i++) goods.add(new Promos.Goods(picks.get(i).industry(), amounts.get(i)));
        var customer = customer(shop.storeId(), phone, draft.receiver().name());
        var applied = promos.apply(shop.storeId(), draft.codes(), goods, customer);

        var needs = picks.stream().map(p -> new Need(UUID.randomUUID(), p.variantId(), wanted.get(List.of(p.slug(), p.variant())))).toList();
        // Trả khi nhận thì giữ hàng ngay, chuyển khoản chờ nhận được tiền mới giữ (BR-45), nhưng hết hẳn rồi thì không cho đặt.
        // Khóa hàng trước khi ghi dòng đơn, ghi trước thì hai khách mua cùng món sẽ khóa chéo nhau.
        if (draft.payment() == Payment.COD) {
            var missing = holds.hold(shop.warehouse(), needs);
            if (missing.isPresent()) throw soldOut(picks, needs.indexOf(missing.get()), shop.warehouse());
        } else {
            var left = holds.available(shop.warehouse());
            for (var i = 0; i < needs.size(); i++) {
                if (left.getOrDefault(needs.get(i).variantId(), 0) < needs.get(i).qty()) throw soldOut(picks, i, shop.warehouse());
            }
        }

        var subtotal = amounts.stream().mapToLong(Long::longValue).sum();
        var shipping = applied.freeShip() ? 0 : rules.shipping(draft.receiver().province(), subtotal);
        var total = subtotal - applied.discount() + shipping;
        if (draft.total() != null && draft.total() != total) {
            throw refused("PRICE_CHANGED", "Giá hoặc phí giao vừa đổi. Bạn xem lại tổng tiền rồi đặt tiếp nhé.");
        }
        var id = UUID.randomUUID();
        var code = "DO-%04d".formatted(db.sql("SELECT nextval('web_order_no')").query(Long.class).single());
        var to = draft.receiver();
        db.sql("""
                INSERT INTO sales_order (id, branch_id, code, channel, status, customer_id, account_id, request_id, subtotal, discount, shipping_fee,
                                         total, ship_name, ship_phone, contact_email, ship_province, ship_ward, ship_address, note, promo_min, created_at)
                VALUES (?, ?, ?, 'WEBSITE', 'NEW', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""")
                .params(Arrays.asList(id, shop.warehouse(), code, customer, account == null ? null : account.id(), draft.requestId(), subtotal,
                        applied.discount(), shipping, total, Texts.tidy(to.name()), phone, account == null ? null : account.email(), to.province(),
                        Texts.tidy(to.ward()), Texts.tidy(to.street()), Texts.tidyOrNull(to.note()), applied.min(), now())).update();
        for (var i = 0; i < picks.size(); i++) {
            db.sql("""
                    INSERT INTO sales_order_line (id, order_id, variant_id, qty, unit_price, order_discount_share, position) VALUES (?, ?, ?, ?, ?, ?, ?)""")
                    .params(needs.get(i).line(), id, needs.get(i).variantId(), needs.get(i).qty(), picks.get(i).price(), applied.shares().get(i), i).update();
        }
        db.sql("INSERT INTO payment (id, order_id, method, amount, status) VALUES (?, ?, ?, ?, 'PENDING')")
                .params(UUID.randomUUID(), id, draft.payment() == Payment.COD ? "COD" : "QR", total).update();
        promos.use(applied, id, customer);
        event(id, Status.NEW.name(), null, null);
        return one(id);
    }

    private ApiException soldOut(List<WebCatalog.Pick> picks, int index, UUID warehouse) {
        var pick = picks.get(index);
        return new ApiException(HttpStatus.CONFLICT, "SOLD_OUT", pick.name() + " vừa hết hàng.").with("slug", pick.slug()).with("variant", pick.variant())
                .with("left", Math.max(0, holds.available(warehouse).getOrDefault(pick.variantId(), 0)));
    }

    /** Khách theo số điện thoại, để mỗi số chỉ dùng một mã một lần (BR-46). */
    private UUID customer(UUID store, String phone, String name) {
        return db.sql("""
                INSERT INTO customer (id, store_id, phone, name) VALUES (?, ?, ?, ?)
                ON CONFLICT (phone) DO UPDATE SET name = coalesce(customer.name, excluded.name) RETURNING id""")
                .params(UUID.randomUUID(), store, phone, Texts.tidy(name)).query(UUID.class).single();
    }

    private Order byRequest(UUID request) {
        return db.sql("SELECT id FROM sales_order WHERE request_id = ?").param(request).query(UUID.class).optional().map(this::one).orElse(null);
    }

    /**
     * Tra cứu phải đúng cả mã đơn và số điện thoại đặt hàng. Đang đăng nhập thì đơn được gắn luôn vào tài khoản: biết cả hai
     * là đủ chứng tỏ đơn của mình, nên không cần gửi SMS xác nhận số (D-072).
     */
    Order lookup(Account account, String typed, String phone) {
        var id = authorize(account, code(typed), phone);
        if (account != null) db.sql("UPDATE sales_order SET account_id = ? WHERE id = ? AND account_id IS NULL").params(account.id(), id).update();
        return one(id);
    }

    /**
     * Khách chỉ đụng được vào đơn của tài khoản mình, hoặc đơn mà mình đọc đúng số điện thoại. Sai thì không nói đơn có thật hay không.
     * Gọi ngoài giao dịch, vì lượt thử được ghi riêng.
     */
    UUID authorize(Account account, String code, String phone) {
        if (account != null) {
            var own = db.sql("SELECT id FROM sales_order WHERE code = ? AND channel = 'WEBSITE' AND account_id = ?").params(code, account.id())
                    .query(UUID.class).optional();
            if (own.isPresent()) return own.get();
        }
        if (phone == null) throw notFound();
        var number = Texts.phone(phone);
        // Đếm theo cả số và mã: dò nhiều mã cho một số, hay nhiều số cho một mã, đều hết lượt.
        attempts.claim("lookup:" + number, LOOKUP_TRIES, LOOKUP_WINDOW);
        attempts.claim("lookup:" + code, LOOKUP_TRIES, LOOKUP_WINDOW);
        var id = db.sql("SELECT id FROM sales_order WHERE code = ? AND channel = 'WEBSITE' AND ship_phone = ?").params(code, number)
                .query(UUID.class).optional().orElseThrow(WebOrders::notFound);
        attempts.clear("lookup:" + number);
        attempts.clear("lookup:" + code);
        return id;
    }

    List<Order> of(Account account) {
        return views(" o.account_id = ? ORDER BY o.created_at DESC", account.id());
    }

    /** Khách tự hủy. Đơn đã giao đi thì trả về như hiện có. */
    @Transactional
    Order cancel(UUID id, String reason) {
        var order = lock(id);
        if (order.status() == Status.NEW || order.status() == Status.PACKING) cancel(order, reason, null, null);
        return one(order.id());
    }

    Managed managed(Caller caller) {
        var shop = places.get();
        caller.require(Permission.WEB_ORDER, Action.VIEW, shop.warehouse());
        return new Managed(views(" o.branch_id = ? ORDER BY o.created_at DESC", shop.warehouse()), holds.available(shop.warehouse()));
    }

    /** Chuyển khoản đã vào. Lúc này mới giữ hàng, nếu món vừa hết thì hủy đơn và phải hoàn đủ tiền (BR-45). */
    @Transactional
    void paid(Caller caller, UUID id, String reference) {
        var order = staff(caller, id, Permission.WEB_ORDER_PROGRESS);
        require(order.status() == Status.NEW && order.payment() == Payment.TRANSFER && order.paidAt() == null);
        db.sql("UPDATE sales_order SET paid_at = ? WHERE id = ?").params(now(), id).update();
        db.sql("UPDATE payment SET status = 'CONFIRMED', reference = ?, confirmed_by = ? WHERE order_id = ?")
                .params(Arrays.asList(Texts.tidyOrNull(reference), caller.userId(), id)).update();
        var items = items(List.of(id)).get(id);
        var missing = holds.hold(order.branchId(), items.stream().map(i -> new Need(i.id(), i.variantId(), i.qty())).toList());
        if (missing.isEmpty()) {
            step(caller, order, Status.PACKING, null);
            return;
        }
        var name = items.stream().filter(i -> i.id().equals(missing.get().line())).findFirst().orElseThrow().name();
        db.sql("UPDATE sales_order SET sold_out = ? WHERE id = ?").params(name, id).update();
        promos.release(id);
        step(caller, order, Status.CANCELLED, name + " vừa hết hàng");
        mail.later(order.contactEmail(), "Đơn " + order.code() + " đã hủy vì hết hàng", """
                %s vừa hết hàng nên đơn %s đã hủy.

                Bloomie hoàn đủ %s cho bạn trong 1 – 3 ngày làm việc.""".formatted(name, order.code(), Texts.money(order.total())));
    }

    @Transactional
    void pack(Caller caller, UUID id) {
        var order = staff(caller, id, Permission.WEB_ORDER_PROGRESS);
        require(order.status() == Status.NEW && order.payment() == Payment.COD);
        step(caller, order, Status.PACKING, null);
    }

    @Transactional
    void ship(Caller caller, UUID id, String carrier, String trackingNo) {
        var order = staff(caller, id, Permission.WEB_ORDER_PROGRESS);
        require(order.status() == Status.PACKING);
        holds.ship(lines(id), id, true);
        db.sql("UPDATE sales_order SET carrier = ?, tracking_no = ?, stock_held = false WHERE id = ?")
                .params(Texts.tidy(carrier), Texts.tidy(trackingNo), id).update();
        step(caller, order, Status.SHIPPING, null);
        mail.later(order.contactEmail(), "Đơn " + order.code() + " đang giao", "Đơn %s đã giao cho %s, mã vận đơn %s.%s"
                .formatted(order.code(), Texts.tidy(carrier), Texts.tidy(trackingNo),
                        order.payment() == Payment.COD ? " Bạn chuẩn bị " + Texts.money(order.total()) + " khi nhận nhé." : ""));
    }

    /** Giao xong và đã đối soát tiền thu hộ. Doanh thu của ngày này không gồm phí giao (BR-16). */
    @Transactional
    void complete(Caller caller, UUID id) {
        var order = staff(caller, id, Permission.WEB_ORDER_COMPLETION);
        require(order.status() == Status.SHIPPING);
        db.sql("UPDATE sales_order SET completed_at = ?, paid_at = coalesce(paid_at, ?) WHERE id = ?").params(now(), now(), id).update();
        db.sql("UPDATE payment SET status = 'CONFIRMED', confirmed_by = coalesce(confirmed_by, ?) WHERE order_id = ?").params(caller.userId(), id).update();
        step(caller, order, Status.COMPLETED, null);
    }

    /** Giao không được, hàng đang quay về kho nên chưa cộng tồn. */
    @Transactional
    void fail(Caller caller, UUID id) {
        var order = staff(caller, id, Permission.WEB_ORDER_COMPLETION);
        require(order.status() == Status.SHIPPING);
        promos.release(id);
        step(caller, order, Status.RETURNED, null);
    }

    @Transactional
    void restock(Caller caller, UUID id, List<Counted> counted, String note) {
        var order = staff(caller, id, Permission.WEB_ORDER_RESTOCK);
        require(order.status() == Status.RETURNED && order.restockedAt() == null);
        var good = counted.stream().collect(Collectors.toMap(Counted::lineId, Counted::good, (a, b) -> a));
        var items = items(List.of(id)).get(id);
        for (var item : items) {
            var back = good.getOrDefault(item.id(), 0);
            if (back < 0 || back > item.qty()) throw refused("COUNT_WRONG", item.name() + " trong đơn chỉ có " + item.qty() + ".");
            holds.putBack(item.id(), back, order.branchId(), id);
        }
        db.sql("UPDATE sales_order SET restocked_at = ?, restock_note = ? WHERE id = ?")
                .params(Arrays.asList(now(), Texts.tidyOrNull(note), id)).update();
        event(id, "RESTOCKED", caller.userId(), Texts.tidyOrNull(note));
        outbox.audit(caller.userId(), "sales_order", id, "WEB_ORDER_RESTOCKED", null, counted);
    }

    @Transactional
    void cancel(Caller caller, UUID id, String reason, String message) {
        var order = staff(caller, id, Permission.WEB_ORDER_CANCEL);
        require(order.status() == Status.NEW || order.status() == Status.PACKING);
        cancel(order, Texts.tidy(reason), caller, message);
        mail.later(order.contactEmail(), "Đơn " + order.code() + " đã hủy", "Bloomie đã hủy đơn %s. Lý do: %s.%s%s".formatted(order.code(),
                Texts.tidy(reason), message == null || message.isBlank() ? "" : "\n\n" + message.strip(),
                order.paidAt() == null ? "" : "\n\nBloomie hoàn đủ " + Texts.money(order.total()) + " cho bạn trong 1 – 3 ngày làm việc."));
    }

    /** Đã chuyển trả tiền cho đơn hủy hoặc giao không được. */
    @Transactional
    void refunded(Caller caller, UUID id, String reference) {
        caller.requireAnywhere(Permission.WEB_ORDER_CANCEL, Action.UPDATE);
        var order = staff(caller, id, Permission.WEB_ORDER_CANCEL);
        require(order.refundDue());
        db.sql("UPDATE sales_order SET refund_reference = ?, refunded_at = ?, refunded_by = ? WHERE id = ?")
                .params(Texts.tidy(reference), now(), caller.userId(), id).update();
        event(id, "REFUNDED", caller.userId(), Texts.tidy(reference));
        outbox.audit(caller.userId(), "sales_order", id, "WEB_ORDER_REFUNDED", null, Map.of("amount", order.total(), "reference", Texts.tidy(reference)));
        mail.later(order.contactEmail(), "Đã hoàn tiền đơn " + order.code(),
                "Bloomie đã chuyển trả %s cho đơn %s, mã giao dịch %s.".formatted(Texts.money(order.total()), order.code(), Texts.tidy(reference)));
    }

    private void cancel(Row order, String reason, Caller caller, String message) {
        holds.release(lines(order.id()));
        promos.release(order.id());
        db.sql("UPDATE sales_order SET cancel_reason = ? WHERE id = ?").params(Arrays.asList(Texts.tidyOrNull(reason), order.id())).update();
        if (order.paidAt() == null) db.sql("UPDATE payment SET status = 'FAILED' WHERE order_id = ?").param(order.id()).update();
        step(caller, order, Status.CANCELLED, Texts.tidyOrNull(message));
    }

    private void step(Caller caller, Row order, Status next, String note) {
        db.sql("UPDATE sales_order SET status = ? WHERE id = ?").params(next.name(), order.id()).update();
        var actor = caller == null ? null : caller.userId();
        event(order.id(), next.name(), actor, note);
        outbox.audit(actor, "sales_order", order.id(), "WEB_ORDER_" + next, Map.of("status", order.status()), Map.of("status", next));
    }

    void event(UUID ref, String status, UUID actor, String note) {
        db.sql("INSERT INTO web_event (ref_id, status, at, actor_id, note) VALUES (?, ?, ?, ?, ?)")
                .params(Arrays.asList(ref, status, now(), actor, note)).update();
    }

    static List<Event> withoutActors(List<Event> events) {
        return events.stream().map(e -> new Event(e.status(), e.at(), null, null)).toList();
    }

    private Row staff(Caller caller, UUID id, Permission permission) {
        var order = lock(id);
        caller.require(permission, Action.UPDATE, order.branchId());
        return order;
    }

    /** Khóa đơn để hai người bấm cùng lúc thì người sau thấy trạng thái mới (ST-4). */
    private Row lock(UUID id) {
        return db.sql(SELECT + "o.id = ? FOR UPDATE OF o").param(id).query(WebOrders::row).optional().orElseThrow(WebOrders::notFound);
    }

    private static void require(boolean allowed) {
        if (!allowed) throw new ApiException(HttpStatus.CONFLICT, "ORDER_CHANGED", "Đơn này vừa đổi trạng thái. Bạn tải lại rồi xem lại nhé.");
    }

    private List<UUID> lines(UUID order) {
        return db.sql("SELECT id FROM sales_order_line WHERE order_id = ?").param(order).query(UUID.class).list();
    }

    Order one(UUID id) {
        return views("o.id = ?", id).stream().findFirst().orElseThrow(WebOrders::notFound);
    }

    private List<Order> views(String where, UUID param) {
        var rows = db.sql(SELECT + where).param(param).query(WebOrders::row).list();
        if (rows.isEmpty()) return List.of();
        var ids = rows.stream().map(Row::id).toList();
        var items = items(ids);
        var codes = new HashMap<UUID, List<String>>();
        db.sql("SELECT u.order_id, p.code FROM promo_use u JOIN promo_code p ON p.id = u.promo_id WHERE u.order_id IN (:ids) ORDER BY p.kind, p.code")
                .param("ids", ids).query((row, n) -> codes.computeIfAbsent(row.getObject(1, UUID.class), k -> new ArrayList<>()).add(row.getString(2))).list();
        var events = events(ids);
        return rows.stream().map(o -> o.order(items.getOrDefault(o.id(), List.of()), codes.getOrDefault(o.id(), List.of()),
                events.getOrDefault(o.id(), List.of()))).toList();
    }

    Map<UUID, List<Event>> events(Collection<UUID> refs) {
        return db.sql("SELECT ref_id, status, at, actor_id, note FROM web_event WHERE ref_id IN (:ids) ORDER BY id").param("ids", refs)
                .query((row, n) -> new EventRow(row.getObject(1, UUID.class), row.getString(2), row.getTimestamp(3).toInstant(),
                        row.getObject(4, UUID.class), row.getString(5))).list().stream()
                .collect(Collectors.groupingBy(EventRow::refId, Collectors.mapping(e -> new Event(e.status(), e.at(), e.actorId(), e.note()), Collectors.toList())));
    }

    Map<UUID, List<Item>> items(Collection<UUID> orders) {
        return db.sql("SELECT l.order_id, l.id, l.variant_id, coalesce(p.web_slug, '') AS slug, " + WebCatalog.OPTION + """
                 AS variant, coalesce(p.web_name, p.name) AS name, v.sku, l.qty, l.unit_price AS price,
                       l.unit_price * l.qty - l.line_discount - l.order_discount_share AS paid,
                       EXISTS (SELECT FROM product_review r WHERE r.order_line_id = l.id) AS reviewed
                FROM sales_order_line l JOIN product_variant v ON v.id = l.variant_id JOIN product p ON p.id = v.product_id
                WHERE l.order_id IN (:ids) ORDER BY l.position, l.id""").param("ids", orders).query(ItemRow.class).list().stream()
                .collect(Collectors.groupingBy(ItemRow::orderId, Collectors.mapping(i -> new Item(i.id(), i.variantId(), i.slug(), i.variant(), i.name(),
                        i.sku(), i.qty(), i.price(), i.paid(), i.reviewed()), Collectors.toList())));
    }

    private static Row row(java.sql.ResultSet r, int n) throws java.sql.SQLException {
        return new Row(r.getObject("id", UUID.class), r.getObject("branch_id", UUID.class), r.getString("code"), Status.valueOf(r.getString("status")),
                r.getLong("subtotal"), r.getLong("discount"), r.getObject("shipping_fee", Long.class), r.getLong("total"), r.getString("ship_name"),
                r.getString("ship_phone"), r.getString("contact_email"), r.getString("ship_province"), r.getString("ship_ward"),
                r.getString("ship_address"), r.getString("note"), r.getString("carrier"), r.getString("tracking_no"), r.getString("cancel_reason"),
                r.getObject("account_id", UUID.class), time(r, "created_at"), time(r, "paid_at"), r.getObject("promo_min", Long.class),
                r.getString("sold_out"), time(r, "restocked_at"), r.getString("refund_reference"), time(r, "refunded_at"),
                Payment.valueOf(r.getString("payment")));
    }

    static Instant time(java.sql.ResultSet row, String column) throws java.sql.SQLException {
        var at = row.getTimestamp(column);
        return at == null ? null : at.toInstant();
    }

    /** "do 149", "0149" hay "DO0149" đều là DO-0149, giống `cleanCode` của website. */
    static String code(String typed) {
        var text = typed.strip().toUpperCase(Locale.ROOT);
        var digits = text.replaceFirst("^(?:DO)?[\\s-]*", "");
        return digits.matches("\\d{1,8}") ? "DO-%04d".formatted(Integer.parseInt(digits)) : text;
    }

    private Timestamp now() {
        return Timestamp.from(clock.instant());
    }

    private static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Không tìm thấy đơn. Bạn xem lại mã đơn và số điện thoại nhé.");
    }
}
