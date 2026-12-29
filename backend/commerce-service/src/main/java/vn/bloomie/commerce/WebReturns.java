package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.StockHolds.Need;
import vn.bloomie.commerce.WebAccounts.Account;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Phiếu đổi trả khách gửi từ website theo SM-13 và returns-and-refunds.md; nhân viên xử lý ở W-22. */
@Service
class WebReturns {
    enum Kind { REFUND, EXCHANGE }

    enum Reason {
        NOT_FIT, CHANGE_MIND, DEFECT, WRONG_ITEM;

        /** Lỗi của cửa hàng: hoàn đúng số đã trả, cửa hàng chịu phí gửi. */
        boolean fault() {
            return this == DEFECT || this == WRONG_ITEM;
        }
    }

    enum Status { PENDING, NEED_INFO, AWAITING_GOODS, INSPECTING, AWAITING_REFUND, DONE, REJECTED, CANCELLED }

    enum Way { STORE, CARRIER }

    enum Destination { SALEABLE, HOLD, RETURN_SUPPLIER, DISPOSE }

    record To(String slug, String variant) {}

    /** @param line vị trí của món trong đơn gốc */
    record Picked(int line, int qty, To to) {}

    record Bank(String name, String account, String owner) {}

    record Draft(Kind kind, Reason reason, List<Picked> items, List<String> photos, Way way, Bank bank) {}

    record Item(UUID id, int line, String slug, String variant, String name, String sku, int qty, long price, long paid, long refund,
                WebOrders.Item to, Destination destination) {}

    /** @param amount tiền cửa hàng hoàn; âm là khách trả thêm khi đổi món đắt hơn */
    record Ticket(UUID id, String code, Kind kind, String order, UUID orderId, Instant createdAt, Status status, Reason reason, List<Item> items,
                  List<UUID> photos, Way way, long amount, Bank bank, boolean bankWrong, String note, String reference, String customer, String phone,
                  Instant orderCompletedAt, UUID receivedAt, List<WebOrders.Event> events) {
        /** Người không giữ tiền chỉ thấy 4 số cuối. */
        Ticket masked() {
            return bank == null ? this : new Ticket(id, code, kind, order, orderId, createdAt, status, reason, items, photos, way, amount,
                    new Bank(bank.name(), bank.account().substring(Math.max(0, bank.account().length() - 4)), bank.owner()), bankWrong, note, reference,
                    customer, phone, orderCompletedAt, receivedAt, events);
        }

        Ticket forCustomer() {
            var t = masked();
            return new Ticket(id, code, kind, order, orderId, createdAt, status, reason, items, photos, way, amount, t.bank(), bankWrong, note, reference,
                    customer, phone, orderCompletedAt, null, WebOrders.withoutActors(events));
        }
    }

    record Placed(UUID lineId, Destination destination) {}

    private record Row(UUID id, String code, Kind kind, String orderCode, UUID orderId, UUID accountId, Instant createdAt, Status status, Reason reason,
                       List<UUID> photos, Way way, long amount, Bank bank, boolean bankWrong, String note, String reference, String customer, String phone,
                       String email, Instant completedAt, UUID receivedAt, Long promoMin) {}

    private record LineRow(UUID returnId, UUID id, UUID orderLineId, int qty, long refund, UUID toVariant, String toSlug, String toOption, String toName,
                           String toSku, Long toPrice, Destination destination) {}

    private static final String SELECT = """
            SELECT r.id, r.code, r.kind, o.code AS order_code, r.order_id, o.account_id, r.created_at, r.status, r.reason, r.photos, r.way, r.amount,
                   r.refund_bank, r.refund_account_no, r.refund_account_name, r.refund_status, r.decision_note, r.refund_reference, o.ship_name,
                   o.ship_phone, o.contact_email, o.completed_at, r.receive_branch_id, o.promo_min
            FROM sales_return r JOIN sales_order o ON o.id = r.order_id
            WHERE r.place = 'ONLINE' AND\s""";
    private static final int MAX_PHOTOS = 3;

    private final JdbcClient db;
    private final ShopPlaces places;
    private final WebOrders orders;
    private final WebCatalog catalog;
    private final StockHolds holds;
    private final WebPhotos photos;
    private final WebMailer mail;
    private final Outbox outbox;
    private final Clock clock;

    WebReturns(JdbcClient db, ShopPlaces places, WebOrders orders, WebCatalog catalog, StockHolds holds, WebPhotos photos, WebMailer mail,
               Outbox outbox, Clock clock) {
        this.db = db;
        this.places = places;
        this.orders = orders;
        this.catalog = catalog;
        this.holds = holds;
        this.photos = photos;
        this.mail = mail;
        this.outbox = outbox;
        this.clock = clock;
    }

    @Transactional
    Ticket send(UUID orderId, Draft draft) {
        // Khóa đơn để một món không nằm trong hai phiếu (R-16).
        db.sql("SELECT id FROM sales_order WHERE id = ? FOR UPDATE").param(orderId).query(UUID.class).single();
        var order = orders.one(orderId);
        var shop = places.get();
        var refund = draft.kind() == Kind.REFUND;
        var completed = order.events().stream().filter(e -> e.status().equals("COMPLETED")).map(WebOrders.Event::at).findFirst().orElse(null);
        if (order.status() != WebOrders.Status.COMPLETED || completed == null || CommerceConfig.today(clock)
                .isAfter(completed.atZone(CommerceConfig.SHOP_TIME).toLocalDate().plusDays(refund ? shop.refundDays() : shop.exchangeDays()))) {
            throw refused("RETURN_LATE", "Đơn này đã hết hạn đổi trả.");
        }
        var before = views("r.order_id = ? AND r.status NOT IN ('REJECTED', 'CANCELLED')", orderId);
        var left = new HashMap<Integer, Integer>();
        for (var i = 0; i < order.items().size(); i++) left.put(i, order.items().get(i).qty());
        before.stream().flatMap(t -> t.items().stream()).forEach(i -> left.merge(i.line(), -i.qty(), Integer::sum));
        for (var item : draft.items()) {
            if (item.qty() < 1 || left.merge(item.line(), -item.qty(), (a, b) -> a + b) < 0) {
                throw refused("RETURN_TAKEN", "Món này đã có phiếu đổi trả khác.");
            }
        }
        if (draft.reason().fault() && (draft.photos() == null || draft.photos().isEmpty())) {
            throw refused("PHOTO_REQUIRED", "Hàng lỗi hoặc giao nhầm cần ít nhất một ảnh.");
        }

        var id = UUID.randomUUID();
        var picks = new ArrayList<WebCatalog.Pick>();
        long amount = 0;
        if (refund) {
            amount = refundAmount(order, before, draft);
            if (amount <= 0) throw refused("REFUND_ZERO", "Số tiền hoàn là 0đ nên chỉ đổi món được.");
        } else {
            for (var item : draft.items()) {
                var old = order.items().get(item.line());
                if (item.to() == null || item.to().slug().equals(old.slug()) && item.to().variant().equals(old.variant())) {
                    throw refused("EXCHANGE_MISSING", "Chọn món muốn đổi sang.");
                }
                var next = catalog.pick(shop.storeId(), item.to().slug(), item.to().variant());
                if (next.price() * 2 < old.price()) {
                    throw refused("EXCHANGE_CHEAP", next.name() + " rẻ hơn một nửa nên không đổi được. Chọn Hoàn tiền rồi mua món mới.");
                }
                picks.add(next);
                amount += (old.price() - next.price()) * item.qty();
            }
        }
        var bank = amount > 0 ? checked(draft.bank()) : null;
        var lines = draft.items().stream().map(i -> UUID.randomUUID()).toList();
        // Giữ sẵn món mới từ lúc khách gửi yêu cầu đổi. Khóa hàng trước khi ghi dòng phiếu, như lúc đặt đơn.
        var needs = new ArrayList<Need>();
        for (var i = 0; i < picks.size(); i++) needs.add(new Need(lines.get(i), picks.get(i).variantId(), draft.items().get(i).qty()));
        holds.hold(shop.warehouse(), needs).ifPresent(gone -> {
            var pick = picks.get(needs.indexOf(gone));
            throw new ApiException(HttpStatus.CONFLICT, "SOLD_OUT", (pick.name() + " " + pick.variant()).strip() + " vừa hết hàng.")
                    .with("slug", pick.slug()).with("variant", pick.variant()).with("left", 0);
        });
        var code = (refund ? "TH-%04d" : "DH-%04d").formatted(
                db.sql("SELECT nextval('" + (refund ? "web_refund_no" : "web_exchange_no") + "')").query(Long.class).single());
        db.sql("""
                INSERT INTO sales_return (id, code, order_id, place, kind, reason, status, amount, refund_method, refund_status, created_at, way, photos,
                                          refund_bank, refund_account_no, refund_account_name)
                VALUES (?, ?, ?, 'ONLINE', ?, ?, 'PENDING', ?, ?, 'NOT_DUE', ?, ?, ?, ?, ?, ?)""")
                .params(Arrays.asList(id, code, orderId, draft.kind().name(), draft.reason().name(), amount, amount > 0 ? "TRANSFER" : null, now(),
                        draft.way().name(), photos.save(draft.photos(), MAX_PHOTOS).toArray(UUID[]::new), bank == null ? null : bank.name(),
                        bank == null ? null : bank.account(), bank == null ? null : bank.owner())).update();
        var amounts = Refunds.share(draft.items().stream().map(i -> (long) order.items().get(i.line()).paid()).toList(), refund ? amount : 0);
        for (var i = 0; i < draft.items().size(); i++) {
            var item = draft.items().get(i);
            var to = refund ? null : picks.get(i).variantId();
            db.sql("INSERT INTO sales_return_line (id, return_id, order_line_id, qty, refund_amount, exchange_variant_id) VALUES (?, ?, ?, ?, ?, ?)")
                    .params(Arrays.asList(lines.get(i), id, order.items().get(item.line()).id(), item.qty(), amounts.get(i), to)).update();
        }
        orders.event(id, Status.PENDING.name(), null, null);
        return views("r.id = ?", id).getFirst().forCustomer();
    }

    /** Tiền hoàn của lần này, đã trừ các phiếu trước của cùng đơn (BR-37). */
    private static long refundAmount(WebOrders.Order order, List<Ticket> before, Draft draft) {
        var lines = order.items().stream().map(i -> new Refunds.Line(i.price(), i.qty(), i.paid())).toList();
        var earlier = before.stream().filter(t -> t.kind() == Kind.REFUND).toList();
        var backs = new ArrayList<Refunds.Back>();
        earlier.forEach(t -> t.items().forEach(i -> backs.add(new Refunds.Back(i.line(), i.qty(), t.reason().fault()))));
        draft.items().forEach(i -> backs.add(new Refunds.Back(i.line(), i.qty(), draft.reason().fault())));
        return Refunds.total(lines, Objects.requireNonNullElse(order.min(), 0L), backs) - earlier.stream().mapToLong(Ticket::amount).sum();
    }

    private static Bank checked(Bank bank) {
        var account = bank == null || bank.account() == null ? "" : bank.account().replaceAll("[\\s.-]", "");
        if (bank == null || Texts.tidyOrNull(bank.name()) == null || Texts.tidyOrNull(bank.owner()) == null || !account.matches("\\d{6,19}")) {
            throw refused("BANK_MISSING", "Còn thiếu tài khoản nhận tiền.");
        }
        return new Bank(Texts.tidy(bank.name()), account, Texts.tidy(bank.owner()));
    }

    List<Ticket> of(Account account) {
        return views("o.account_id = ? ORDER BY r.created_at DESC", account.id()).stream().map(Ticket::forCustomer).toList();
    }

    List<Ticket> ofOrder(UUID order) {
        return views("r.order_id = ? ORDER BY r.created_at DESC", order).stream().map(Ticket::forCustomer).toList();
    }

    /** Khách rút yêu cầu được tới trước khi hàng tới cửa hàng. */
    @Transactional
    Ticket cancel(UUID id) {
        var ticket = lock("r.id = ?", id);
        if (Set.of(Status.PENDING, Status.NEED_INFO, Status.AWAITING_GOODS).contains(ticket.status())) {
            holds.release(lines(ticket.id()));
            step(null, ticket, Status.CANCELLED, null);
        }
        return views("r.id = ?", ticket.id()).getFirst().forCustomer();
    }

    @Transactional
    Ticket addPhotos(UUID id, List<String> more) {
        var ticket = lock("r.id = ?", id);
        if (ticket.status() == Status.NEED_INFO && more != null && !more.isEmpty()) {
            db.sql("UPDATE sales_return SET photos = photos || ?, decision_note = NULL WHERE id = ?")
                    .params(photos.save(more, MAX_PHOTOS).toArray(UUID[]::new), ticket.id()).update();
            step(null, ticket, Status.PENDING, null);
        }
        return views("r.id = ?", ticket.id()).getFirst().forCustomer();
    }

    /** Ngân hàng báo sai tài khoản thì khách gõ lại, phiếu quay về danh sách chờ chuyển. */
    @Transactional
    Ticket changeBank(UUID id, Bank typed) {
        var ticket = lock("r.id = ?", id);
        if (ticket.status() == Status.AWAITING_REFUND && ticket.bankWrong()) {
            var bank = checked(typed);
            db.sql("UPDATE sales_return SET refund_bank = ?, refund_account_no = ?, refund_account_name = ?, refund_status = 'WAITING' WHERE id = ?")
                    .params(bank.name(), bank.account(), bank.owner(), ticket.id()).update();
            orders.event(ticket.id(), "BANK_CHANGED", null, null);
        }
        return views("r.id = ?", ticket.id()).getFirst().forCustomer();
    }

    /** Ai xem được đơn gốc thì đụng được vào phiếu. */
    UUID authorize(Account account, String code, String phone) {
        var order = db.sql("SELECT o.code FROM sales_return r JOIN sales_order o ON o.id = r.order_id WHERE r.code = ? AND r.place = 'ONLINE'").param(code)
                .query(String.class).optional().orElseThrow(WebReturns::notFound);
        orders.authorize(account, order, phone);
        return db.sql("SELECT id FROM sales_return WHERE code = ?").param(code).query(UUID.class).single();
    }

    List<Ticket> all(Caller caller) {
        caller.requireAnywhere(Permission.WEB_RETURN_REQUEST, Action.VIEW);
        var money = caller.canAnywhere(Permission.REFUND_APPROVAL, Action.APPROVE);
        return views("o.branch_id = ? ORDER BY r.created_at DESC", places.get().warehouse()).stream().map(t -> money ? t : t.masked()).toList();
    }

    @Transactional
    void ask(Caller caller, UUID id, String question) {
        var ticket = staff(caller, id, Action.UPDATE, Status.PENDING);
        note(id, question);
        step(caller, ticket, Status.NEED_INFO, question);
        tell(ticket, "cần thêm ảnh", "Bloomie cần thêm ảnh: " + question);
    }

    @Transactional
    void reject(Caller caller, UUID id, String reason) {
        var ticket = staff(caller, id, Action.APPROVE, Status.PENDING);
        turnDown(caller, ticket, reason);
    }

    @Transactional
    void approve(Caller caller, UUID id) {
        var ticket = staff(caller, id, Action.APPROVE, Status.PENDING);
        db.sql("UPDATE sales_return SET approved_by = ?, decision_note = NULL WHERE id = ?").params(caller.userId(), id).update();
        step(caller, ticket, Status.AWAITING_GOODS, null);
        tell(ticket, "đã được duyệt", ticket.way() == Way.STORE
                ? "Bạn mang hàng tới cửa hàng trong 7 ngày, đọc mã " + ticket.code() + " tại quầy."
                : "Bạn gửi hàng đi trong 7 ngày, ghi mã " + ticket.code() + " lên gói hàng.");
    }

    /** Hàng đã tới tay nhân viên ở một nơi. Hàng nhận ở đâu thì cộng tồn ở đó. */
    @Transactional
    void receive(Caller caller, UUID id, UUID branch) {
        var ticket = staff(caller, id, Action.UPDATE, Status.AWAITING_GOODS);
        caller.require(Permission.WEB_RETURN_REQUEST, Action.UPDATE, branch);
        if (places.get().places().stream().noneMatch(p -> p.id().equals(branch))) throw notFound();
        db.sql("UPDATE sales_return SET receive_branch_id = ?, returned_at = ? WHERE id = ?").params(branch, now(), id).update();
        step(caller, ticket, Status.INSPECTING, null);
    }

    /** Hàng đúng như khách nói thì cất và sang bước trả tiền. Hàng khác lời khách thì từ chối, trả lại hàng cho khách. */
    @Transactional
    void inspect(Caller caller, UUID id, boolean asDescribed, String note, List<Placed> placed) {
        var ticket = staff(caller, id, Action.UPDATE, Status.INSPECTING);
        if (!asDescribed) {
            turnDown(caller, ticket, note);
            return;
        }
        var where = placed.stream().collect(Collectors.toMap(Placed::lineId, Placed::destination, (a, b) -> a));
        var lines = lineRows(List.of(id)).getOrDefault(id, List.of());
        for (var line : lines) {
            var destination = where.get(line.id());
            if (destination == null) throw refused("DESTINATION_MISSING", "Chọn nơi cất cho từng món.");
            db.sql("UPDATE sales_return_line SET stock_destination = ? WHERE id = ?").params(destination.name(), line.id()).update();
            if (destination == Destination.SALEABLE) holds.putBack(line.orderLineId(), line.qty(), ticket.receivedAt(), id);
        }
        // Món đổi rời kho lúc này: đưa tại cửa hàng hoặc gửi cho khách.
        holds.ship(lines(id), id, false);
        if (ticket.amount() > 0) {
            db.sql("UPDATE sales_return SET refund_status = 'WAITING' WHERE id = ?").param(id).update();
            step(caller, ticket, Status.AWAITING_REFUND, note);
            tell(ticket, "đã kiểm xong", "Hàng đạt. Bloomie chuyển trả " + Texts.money(ticket.amount()) + " trong 3 ngày làm việc.");
        } else {
            step(caller, ticket, Status.DONE, note);
        }
    }

    /** Đã chuyển tiền cho khách. Người duyệt phiếu cũng chuyển được, vì mỗi nơi thường chỉ có một Quản lý. */
    @Transactional
    void refunded(Caller caller, UUID id, String reference) {
        caller.requireAnywhere(Permission.REFUND_APPROVAL, Action.APPROVE);
        var ticket = staff(caller, id, Action.VIEW, Status.AWAITING_REFUND);
        if (ticket.bankWrong()) throw changed();
        db.sql("UPDATE sales_return SET refund_status = 'REFUNDED', refund_reference = ?, refunded_by = ? WHERE id = ?")
                .params(Texts.tidy(reference), caller.userId(), id).update();
        step(caller, ticket, Status.DONE, null);
        tell(ticket, "đã hoàn tiền", "Bloomie đã chuyển " + Texts.money(ticket.amount()) + ", mã giao dịch " + Texts.tidy(reference) + ".");
    }

    @Transactional
    void wrongBank(Caller caller, UUID id) {
        caller.requireAnywhere(Permission.REFUND_APPROVAL, Action.APPROVE);
        var ticket = staff(caller, id, Action.VIEW, Status.AWAITING_REFUND);
        db.sql("UPDATE sales_return SET refund_status = 'FAILED' WHERE id = ?").param(id).update();
        orders.event(id, "BANK_WRONG", caller.userId(), null);
        tell(ticket, "cần sửa tài khoản nhận tiền", "Ngân hàng báo tài khoản nhận tiền chưa đúng. Bạn mở phiếu trên website và nhập lại nhé.");
    }

    /** Quá 7 ngày không mang hàng tới thì phiếu tự hủy. Gửi vận chuyển thì chờ thêm 7 ngày hàng đi đường. */
    @Transactional
    void closeLate() {
        var late = db.sql("""
                SELECT r.id FROM sales_return r WHERE r.place = 'ONLINE' AND r.status = 'AWAITING_GOODS'
                AND (SELECT max(at) FROM web_event WHERE ref_id = r.id) < ?::timestamptz - CASE r.way WHEN 'CARRIER' THEN interval '14 days' ELSE interval '7 days' END""")
                .param(now()).query(UUID.class).list();
        for (var id : late) {
            var ticket = lock("r.id = ?", id);
            if (ticket.status() != Status.AWAITING_GOODS) continue;
            holds.release(lines(id));
            step(null, ticket, Status.CANCELLED, "Quá hạn mang hàng tới");
            tell(ticket, "đã đóng", "Đã quá hạn mang hàng tới nên phiếu tự đóng.");
        }
    }

    private void turnDown(Caller caller, Row ticket, String reason) {
        holds.release(lines(ticket.id()));
        note(ticket.id(), reason);
        step(caller, ticket, Status.REJECTED, reason);
        tell(ticket, "không được nhận", "Lý do: " + reason);
    }

    private void note(UUID id, String text) {
        db.sql("UPDATE sales_return SET decision_note = ? WHERE id = ?").params(Texts.tidy(text), id).update();
    }

    private void tell(Row ticket, String what, String text) {
        mail.later(ticket.email(), "Phiếu " + ticket.code() + " " + what, text);
    }

    private void step(Caller caller, Row ticket, Status next, String note) {
        db.sql("UPDATE sales_return SET status = ? WHERE id = ?").params(next.name(), ticket.id()).update();
        var actor = caller == null ? null : caller.userId();
        orders.event(ticket.id(), next.name(), actor, Texts.tidyOrNull(note));
        outbox.audit(actor, "sales_return", ticket.id(), "RETURN_" + next, Map.of("status", ticket.status()), Map.of("status", next));
    }

    private Row staff(Caller caller, UUID id, Action action, Status... from) {
        caller.requireAnywhere(Permission.WEB_RETURN_REQUEST, action);
        caller.requireStore();
        var ticket = lock("r.id = ?", id);
        if (!Set.of(from).contains(ticket.status())) throw changed();
        return ticket;
    }

    private Row lock(String where, Object param) {
        return db.sql(SELECT + where + " FOR UPDATE OF r").param(param).query(WebReturns::row).optional().orElseThrow(WebReturns::notFound);
    }

    private List<UUID> lines(UUID id) {
        return db.sql("SELECT id FROM sales_return_line WHERE return_id = ?").param(id).query(UUID.class).list();
    }

    private List<Ticket> views(String where, UUID param) {
        var rows = db.sql(SELECT + where).param(param).query(WebReturns::row).list();
        if (rows.isEmpty()) return List.of();
        var ids = rows.stream().map(Row::id).toList();
        var lines = lineRows(ids);
        var events = orders.events(ids);
        var items = orders.items(rows.stream().map(Row::orderId).collect(Collectors.toSet()));
        return rows.stream().map(r -> {
            var bought = items.get(r.orderId());
            var own = lines.getOrDefault(r.id(), List.of()).stream().map(l -> {
                var index = 0;
                while (!bought.get(index).id().equals(l.orderLineId())) index++;
                var old = bought.get(index);
                return new Item(l.id(), index, old.slug(), old.variant(), old.name(), old.sku(), l.qty(), old.price(), old.paid(), l.refund(),
                        l.toVariant() == null ? null : new WebOrders.Item(l.id(), l.toVariant(), l.toSlug(), l.toOption(), l.toName(), l.toSku(), l.qty(),
                                l.toPrice(), l.toPrice() * l.qty(), false), l.destination());
            }).sorted(java.util.Comparator.comparingInt(Item::line)).toList();
            return new Ticket(r.id(), r.code(), r.kind(), r.orderCode(), r.orderId(), r.createdAt(), r.status(), r.reason(), own, r.photos(), r.way(),
                    r.amount(), r.bank(), r.bankWrong(), r.note(), r.reference(), r.customer(), r.phone(), r.completedAt(), r.receivedAt(),
                    events.getOrDefault(r.id(), List.of()));
        }).toList();
    }

    private Map<UUID, List<LineRow>> lineRows(List<UUID> tickets) {
        return db.sql("SELECT l.return_id, l.id, l.order_line_id, l.qty, l.refund_amount AS refund, l.exchange_variant_id AS to_variant, "
                + "coalesce(p.web_slug, '') AS to_slug, " + WebCatalog.OPTION + """
                 AS to_option, coalesce(p.web_name, p.name) AS to_name, v.sku AS to_sku, v.sale_price AS to_price, l.stock_destination AS destination
                FROM sales_return_line l LEFT JOIN product_variant v ON v.id = l.exchange_variant_id LEFT JOIN product p ON p.id = v.product_id
                WHERE l.return_id IN (:ids)""").param("ids", tickets).query(LineRow.class).list().stream().collect(Collectors.groupingBy(LineRow::returnId));
    }

    private static Row row(java.sql.ResultSet r, int n) throws java.sql.SQLException {
        var account = r.getString("refund_account_no");
        return new Row(r.getObject("id", UUID.class), r.getString("code"), Kind.valueOf(r.getString("kind")), r.getString("order_code"),
                r.getObject("order_id", UUID.class), r.getObject("account_id", UUID.class), WebOrders.time(r, "created_at"),
                Status.valueOf(r.getString("status")), Reason.valueOf(r.getString("reason")), WebCatalog.uuids(r.getArray("photos")),
                Way.valueOf(r.getString("way")), r.getLong("amount"),
                account == null ? null : new Bank(r.getString("refund_bank"), account, r.getString("refund_account_name")),
                "FAILED".equals(r.getString("refund_status")), r.getString("decision_note"), r.getString("refund_reference"), r.getString("ship_name"),
                r.getString("ship_phone"), r.getString("contact_email"), WebOrders.time(r, "completed_at"), r.getObject("receive_branch_id", UUID.class),
                r.getObject("promo_min", Long.class));
    }

    private Timestamp now() {
        return Timestamp.from(clock.instant());
    }

    private static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    private static ApiException changed() {
        return new ApiException(HttpStatus.CONFLICT, "RETURN_CHANGED", "Phiếu này vừa đổi trạng thái. Bạn tải lại rồi xem lại nhé.");
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "RETURN_NOT_FOUND", "Không tìm thấy phiếu này.");
    }
}
