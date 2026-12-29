package vn.bloomie.commerce;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Nhà cung cấp, đơn đặt hàng và nhận hàng theo đơn (FR-PUR-01 → 03, FR-INV-04 → 06, D-090, D-091). */
class PurchasingTest extends ApiTest {
    private final LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    private final LocalDate farAway = today.plusDays(400);
    private UUID sweater;
    private UUID cream;
    private UUID supplier;

    @BeforeEach
    void supplierAndProducts() {
        sweater = product("Áo", "FASHION", "size", "M");
        cream = product("Chống nắng", "COSMETIC", "volume", "50 ml");
        supplier = UUID.fromString(post("/v1/suppliers", manager, supplier("Xưởng len")).text("id"));
    }

    // ───────── Nhà cung cấp ─────────

    @Test
    void managersKeepTheSupplierList() {
        assertThat(rows("suppliers", staff)).singleElement().satisfies(s -> assertThat(s)
                .containsEntry("name", "Xưởng len").containsEntry("contact", "Cô Tư").containsEntry("phone", "0983000119")
                .containsEntry("industry", "FASHION").containsEntry("active", true));
        assertThat(post("/v1/suppliers", manager, supplier(" xưởng  LEN ")).body()).containsEntry("code", "NAME_TAKEN");
        assertThat(put("/v1/suppliers/" + supplier, manager, supplier("Xưởng len Hà Nội")).status()).isEqualTo(204);
        assertThat(put("/v1/suppliers/" + supplier + "/active", manager, Map.of("active", false)).status()).isEqualTo(204);
        assertThat(rows("suppliers", owner)).singleElement().satisfies(s -> assertThat(s)
                .containsEntry("name", "Xưởng len Hà Nội").containsEntry("active", false));
        assertThat(send(12).body()).as("ngừng hợp tác thì không đặt thêm").containsEntry("code", "SUPPLIER_INACTIVE");
        assertThat(post("/v1/suppliers", staff, supplier("Khác")).status()).isEqualTo(403);
        assertThat(post("/v1/suppliers", owner, supplier("Khác")).status()).as("Chủ chỉ xem").isEqualTo(403);
    }

    // ───────── Đơn đặt ─────────

    @Test
    void anOrderDoesNotAddStock() {
        var reply = send(12);
        assertThat(reply.status()).isEqualTo(201);
        assertThat(reply.text("code")).matches("PO-\\d{4,}");
        assertThat(order(manager)).containsEntry("status", "SENT").containsEntry("branchId", branch1.toString())
                .containsEntry("expectedOn", today.plusDays(4).toString());
        assertThat(lines(order(manager))).singleElement().satisfies(l -> assertThat(l).containsEntry("ordered", 12)
                .containsEntry("received", 0).containsEntry("unitPrice", 210_000));
        assertThat(onHand(sweater)).isZero();
    }

    @Test
    void aDraftCanBeEditedUntilItIsSent() {
        var id = post("/v1/purchase-orders", manager, order(false, orderLine(sweater, 5, 1000))).text("id");
        assertThat(rows("orders", staff)).as("đơn nháp chưa phải hàng sắp về").isEmpty();
        assertThat(put("/v1/purchase-orders/" + id, manager, order(true, orderLine(sweater, 7, 2000), orderLine(cream, 3, 500)))
                .status()).isEqualTo(204);
        assertThat(lines(order(manager))).hasSize(2);
        assertThat(put("/v1/purchase-orders/" + id, manager, order(true, orderLine(sweater, 1, 1))).body())
                .containsEntry("code", "ORDER_LOCKED");
        assertThat(rows("orders", staff)).hasSize(1);
    }

    @Test
    void refusesBadOrders() {
        assertThat(post("/v1/purchase-orders", manager, order(true)).status()).as("không có món nào").isEqualTo(400);
        assertThat(post("/v1/purchase-orders", manager, order(true, orderLine(sweater, 0, 1))).status()).isEqualTo(400);
        assertThat(post("/v1/purchase-orders", manager, order(true, orderLine(sweater, 1, 1), orderLine(sweater, 2, 1))).body())
                .containsEntry("code", "LINE_REPEATED");
        assertThat(post("/v1/purchase-orders", manager, order(true, orderLine(UUID.randomUUID(), 1, 1))).status()).isEqualTo(404);
        var early = new HashMap<>(order(true, orderLine(sweater, 1, 1)));
        early.put("expectedOn", today.minusDays(1).toString());
        assertThat(post("/v1/purchase-orders", manager, early).body()).containsEntry("code", "EXPECTED_DATE_INVALID");
        assertThat(post("/v1/purchase-orders", staff, order(true, orderLine(sweater, 1, 1))).status()).isEqualTo(403);
        assertThat(post("/v1/purchase-orders", token("MANAGER", branch2), order(true, orderLine(sweater, 1, 1))).status()).isEqualTo(403);
        assertThat(rows("orders", owner)).isEmpty();
    }

    @Test
    void anUndeliveredOrderIsCancelledWithAReason() {
        var id = send(12).text("id");
        receive(false, id, received(sweater, 3));
        assertThat(post("/v1/purchase-orders/" + id + "/cancel", manager, Map.of("reason", " ")).status()).isEqualTo(400);
        assertThat(post("/v1/purchase-orders/" + id + "/cancel", staff, Map.of("reason", "Hết vải")).status()).isEqualTo(403);
        assertThat(post("/v1/purchase-orders/" + id + "/cancel", manager, Map.of("reason", "Hết vải")).status()).isEqualTo(204);
        assertThat(order(manager)).containsEntry("status", "CANCELLED").containsEntry("cancelReason", "Hết vải");
        assertThat(rows("receipts", manager)).as("phiếu nháp của đơn cũng bỏ").isEmpty();
        assertThat(receive(true, id, received(sweater, 12)).body()).containsEntry("code", "ORDER_LOCKED");
        assertThat(post("/v1/purchase-orders/" + id + "/cancel", manager, Map.of("reason", "Hết vải")).status()).isEqualTo(409);
    }

    @Test
    void eachPersonSeesOrdersOfTheirPlace() {
        send(12);
        assertThat(rows("orders", staff)).hasSize(1);
        assertThat(rows("orders", owner)).hasSize(1);
        assertThat(rows("orders", token("STAFF", branch2))).isEmpty();
        assertThat(rows("orders", token(UUID.randomUUID(), "OWNER", branch1))).isEmpty();
        assertThat(get("/v1/purchasing", null).status()).isEqualTo(401);
    }

    // ───────── Nhận hàng ─────────

    /** D-090: đặt 12 áo, đếm đủ 12, xác nhận thì kho có 12. */
    @Test
    void aMatchingDeliveryClosesTheOrder() {
        var id = send(12).text("id");
        var reply = receive(true, id, received(sweater, 12));
        assertThat(reply.status()).isEqualTo(201);
        assertThat(reply.text("code")).matches("PN-\\d{4,}");
        assertThat(onHand(sweater)).isEqualTo(12);
        assertThat(order(staff)).containsEntry("status", "RECEIVED");
        assertThat(lines(order(staff))).singleElement().satisfies(l -> assertThat(l).containsEntry("ordered", 12).containsEntry("received", 12));
        assertThat(rows("receipts", staff)).singleElement().satisfies(r -> assertThat(r).containsEntry("status", "CONFIRMED")
                .containsEntry("receivedBy", userId.toString()).containsEntry("deliverer", "Anh Khoa").containsEntry("orderId", id));
        assertThat(cost(sweater)).as("giá trên đơn đặt").isEqualTo(210_000);
        assertThat(db.sql("SELECT sum(m.qty) FROM stock_movement m WHERE m.ref_type = 'RECEIPT' AND m.ref_id = ?")
                .param(UUID.fromString(reply.text("id"))).query(Integer.class).single()).isEqualTo(12);
        assertThat(receive(true, id, received(sweater, 12)).body()).containsEntry("code", "ORDER_LOCKED");
        assertThat(onHand(sweater)).isEqualTo(12);
    }

    /** BR-23, BR-25: giao 18 rách 1 thì nhập 17, đơn vẫn xong, số đặt giữ nguyên. */
    @Test
    void aShortDeliveryStillClosesTheOrder() {
        var id = send(20).text("id");
        assertThat(receive(true, id, rejected(received(sweater, 18), 1, null)).body()).containsEntry("code", "REASON_REQUIRED");
        assertThat(receive(true, id, rejected(received(sweater, 18), 19, "DAMAGED")).body()).containsEntry("code", "REJECTED_TOO_MANY");
        assertThat(receive(true, id, received(sweater, 0)).body()).containsEntry("code", "NOTHING_DELIVERED");
        assertThat(receive(true, id, rejected(received(sweater, 18), 1, "DAMAGED")).status()).isEqualTo(201);
        assertThat(onHand(sweater)).isEqualTo(17);
        assertThat(lines(order(manager))).singleElement().satisfies(l -> assertThat(l).containsEntry("ordered", 20).containsEntry("received", 17));

        var again = post("/v1/purchase-orders/" + id + "/reorder", manager, null);
        assertThat(again.status()).isEqualTo(201);
        assertThat(rows("orders", manager)).anySatisfy(o -> {
            assertThat(o).containsEntry("id", again.text("id")).containsEntry("status", "DRAFT").containsEntry("reorderOf", id);
            assertThat(lines(o)).singleElement().satisfies(l -> assertThat(l).containsEntry("ordered", 3).containsEntry("unitPrice", 210_000));
        });
        assertThat(post("/v1/purchase-orders/" + id + "/reorder", manager, null).body()).containsEntry("code", "ALREADY_REORDERED");
    }

    @Test
    void aFullOrderHasNothingToReorder() {
        var id = send(12).text("id");
        assertThat(post("/v1/purchase-orders/" + id + "/reorder", manager, null).body()).containsEntry("code", "NOTHING_MISSING");
        receive(true, id, received(sweater, 12));
        assertThat(post("/v1/purchase-orders/" + id + "/reorder", manager, null).body()).containsEntry("code", "NOTHING_MISSING");
    }

    @Test
    void aDraftReceiptKeepsTheCountWithoutAddingStock() {
        var id = send(12).text("id");
        var draft = receive(false, id, received(sweater, 5)).text("id");
        assertThat(onHand(sweater)).isZero();
        assertThat(order(staff)).containsEntry("status", "SENT");
        var second = receive(false, id, received(sweater, 1));
        assertThat(second.status()).as("một đơn chỉ có một phiếu").isEqualTo(409);
        assertThat(second.body()).containsEntry("code", "RECEIPT_EXISTS").containsEntry("receiptId", draft);

        assertThat(put("/v1/goods-receipts/" + draft, staff, receipt(true, id, received(sweater, 12))).status()).isEqualTo(204);
        assertThat(onHand(sweater)).isEqualTo(12);
        assertThat(put("/v1/goods-receipts/" + draft, manager, receipt(true, id, received(sweater, 11))).body())
                .as("đã xác nhận thì khóa").containsEntry("code", "RECEIPT_LOCKED");
        assertThat(onHand(sweater)).isEqualTo(12);
    }

    @Test
    void twoPeopleConfirmingTogetherCountOnce() {
        var id = send(12).text("id");
        var calls = List.of(1, 2, 3, 4).stream().map(i -> CompletableFuture.supplyAsync(() ->
                receive(true, id, received(sweater, 12)).status())).toList();
        assertThat(calls.stream().map(CompletableFuture::join)).containsExactlyInAnyOrder(201, 409, 409, 409);
        assertThat(onHand(sweater)).isEqualTo(12);
    }

    /** BR-02, BR-26, BR-29. */
    @Test
    void cosmeticsAreCheckedByLot() {
        var id = post("/v1/purchase-orders", manager, order(true, orderLine(cream, 20, 80_000))).text("id");
        assertThat(receive(true, id, received(cream, 10)).body()).containsEntry("code", "LOT_REQUIRED");
        assertThat(receive(true, id, lot(received(cream, 10), "L1", today.plusDays(59))).body()).containsEntry("code", "DECISION_REQUIRED");
        var reply = receive(true, id,
                lot(received(cream, 6), "l1126", farAway),
                lot(received(cream, 4), "L1224", today),
                accepted(lot(received(cream, 3), "L0127", today.plusDays(59))),
                lot(received(cream, 2), "L0227", today.plusDays(60)));
        assertThat(reply.status()).isEqualTo(201);
        assertThat(onHand(cream)).as("4 hộp hết hạn không vào kho").isEqualTo(11);
        assertThat(lines(rows("receipts", staff).getFirst())).anySatisfy(l -> assertThat(l).containsEntry("lotNo", "L1224")
                .containsEntry("rejected", 4).containsEntry("rejectReason", "EXPIRED"));
        assertThat(db.sql("SELECT count(*) FROM stock_lot WHERE variant_id = ? AND lot_no = 'L1126'").param(cream)
                .query(Integer.class).single()).isEqualTo(1);
    }

    /** Dòng bị từ chối hết thì không cần số lô. */
    @Test
    void aRejectedLineNeedsNoLot() {
        var id = post("/v1/purchase-orders", manager, order(true, orderLine(cream, 5, 80_000))).text("id");
        assertThat(receive(true, id, rejected(received(cream, 5), 5, "DAMAGED")).status()).isEqualTo(201);
        assertThat(onHand(cream)).isZero();
        assertThat(order(staff)).containsEntry("status", "RECEIVED");
    }

    /** BR-24. */
    @Test
    void extraGoodsNeedADecision() {
        var id = send(12).text("id");
        assertThat(receive(true, id, received(sweater, 15)).body()).containsEntry("code", "DECISION_REQUIRED").containsEntry("issue", "OVER");
        var stray = lot(received(cream, 2), "L1", farAway);
        assertThat(receive(true, id, received(sweater, 12), stray).body()).containsEntry("code", "DECISION_REQUIRED").containsEntry("issue", "EXTRA");
        assertThat(receive(true, id, accepted(received(sweater, 15)), rejected(stray, 2, "OVER_ORDER")).status()).isEqualTo(201);
        assertThat(onHand(sweater)).isEqualTo(15);
        assertThat(onHand(cream)).isZero();
    }

    /** BR-28. */
    @Test
    void goodsWithoutAnOrderNeedAReason() {
        var body = new HashMap<>(receipt(true, null, received(sweater, 4)));
        assertThat(post("/v1/goods-receipts", staff, body).body()).containsEntry("code", "SUPPLIER_REQUIRED");
        body.put("supplierId", supplier);
        assertThat(post("/v1/goods-receipts", staff, body).body()).containsEntry("code", "NO_ORDER_REASON_REQUIRED");
        body.put("noOrderReason", "Mua gấp vì hết hàng cuối tuần");
        assertThat(post("/v1/goods-receipts", staff, body).status()).isEqualTo(201);
        assertThat(onHand(sweater)).isEqualTo(4);
    }

    @Test
    void receivingAddsToWhatIsAlreadyThere() {
        receive(true, send(12).text("id"), received(sweater, 12));
        receive(true, send(5).text("id"), received(sweater, 5));
        assertThat(onHand(sweater)).isEqualTo(17);
        assertThat(db.sql("SELECT count(*) FROM stock_balance WHERE variant_id = ?").param(sweater).query(Integer.class).single()).isEqualTo(1);
        assertThat(db.sql("SELECT count(*) FROM cost_layer WHERE variant_id = ?").param(sweater).query(Integer.class).single())
                .as("mỗi lần nhận là một đợt giá vốn").isEqualTo(2);
    }

    @Test
    void onlyPeopleOfThePlaceReceive() {
        var id = send(12).text("id");
        assertThat(post("/v1/goods-receipts", token("STAFF", branch2), receipt(true, id, received(sweater, 12))).status()).isEqualTo(403);
        assertThat(post("/v1/goods-receipts", owner, receipt(true, id, received(sweater, 12))).status()).isEqualTo(403);
        assertThat(post("/v1/goods-receipts", token(UUID.randomUUID(), "STAFF", branch1), receipt(true, id, received(sweater, 12))).status())
                .isEqualTo(404);
        var unsigned = new HashMap<>(receipt(true, id, received(sweater, 12)));
        unsigned.remove("deliverer");
        assertThat(post("/v1/goods-receipts", staff, unsigned).body()).containsEntry("code", "DELIVERER_REQUIRED");
        assertThat(onHand(sweater)).isZero();
    }

    // ───────── Giá nhập (D-091) ─────────

    @Test
    void staffNeverSeeOrSetThePrice() {
        var id = send(12).text("id");
        var body = received(sweater, 12);
        body.put("unitCost", 1);
        assertThat(receive(true, id, body).status()).as("Nhân viên gửi giá thì từ chối").isEqualTo(403);
        receive(true, id, received(sweater, 12));
        assertThat(get("/v1/purchasing", staff).body().toString()).doesNotContain("210000");
        assertThat(lines(order(staff)).getFirst()).containsEntry("unitPrice", null);
        assertThat(lines(rows("receipts", staff).getFirst()).getFirst()).containsEntry("unitCost", null).containsEntry("priceDiffers", null);
        assertThat(lines(rows("receipts", manager).getFirst()).getFirst()).containsEntry("unitCost", 210_000).containsEntry("priceDiffers", false);
    }

    @Test
    void theManagerCorrectsThePriceAfterwards() {
        receive(true, send(12).text("id"), received(sweater, 12));
        var receipt = rows("receipts", manager).getFirst();
        var line = lines(receipt).getFirst().get("id");
        var path = "/v1/goods-receipts/" + receipt.get("id") + "/prices";
        var body = Map.of("lines", List.of(Map.of("lineId", line, "unitCost", 215_000)));
        assertThat(put(path, staff, body).status()).isEqualTo(403);
        assertThat(put(path, owner, body).status()).isEqualTo(403);
        assertThat(put(path, manager, body).status()).isEqualTo(204);
        assertThat(cost(sweater)).isEqualTo(215_000);
        assertThat(lines(rows("receipts", owner).getFirst()).getFirst()).containsEntry("unitCost", 215_000).containsEntry("priceDiffers", true);
        assertThat(onHand(sweater)).isEqualTo(12);
        assertThat(db.sql("SELECT payload ->> 'actorId' FROM outbox WHERE payload ->> 'action' = 'RECEIPT_PRICE_CHANGED' AND payload ->> 'entityId' = ?")
                .param(receipt.get("id")).query(String.class).single()).isEqualTo(userId.toString());
        assertThat(put(path, manager, Map.of("lines", List.of(Map.of("lineId", UUID.randomUUID(), "unitCost", 1)))).status()).isEqualTo(404);
    }

    /** Hàng không có trong đơn thì lấy giá của lần nhập gần nhất, chưa từng nhập thì để 0 cho Quản lý điền. */
    @Test
    void goodsWithoutAPriceUseTheLastOne() {
        var body = new HashMap<>(receipt(true, null, received(sweater, 4)));
        body.put("supplierId", supplier);
        body.put("noOrderReason", "Mua gấp");
        post("/v1/goods-receipts", staff, body);
        assertThat(cost(sweater)).isZero();
        receive(true, send(12).text("id"), received(sweater, 12));
        post("/v1/goods-receipts", staff, body);
        assertThat(cost(sweater)).isEqualTo(210_000);
    }

    @Test
    void theManagerMayTypeThePriceOnTheDeliveryNote() {
        var id = send(12).text("id");
        var line = received(sweater, 10);
        line.put("unitCost", 220_000);
        var draft = post("/v1/goods-receipts", manager, receipt(false, id, line)).text("id");
        put("/v1/goods-receipts/" + draft, staff, receipt(true, id, received(sweater, 12)));
        assertThat(cost(sweater)).as("Nhân viên lưu tiếp thì giữ giá Quản lý đã gõ").isEqualTo(220_000);
        assertThat(lines(rows("receipts", manager).getFirst()).getFirst()).containsEntry("priceDiffers", true);
    }

    // ───────── Phụ ─────────

    private static Map<String, Object> supplier(String name) {
        return Map.of("name", name, "contact", "Cô Tư", "phone", "0983000119", "industry", "FASHION", "address", "Hà Đông");
    }

    private Reply send(int quantity) {
        return post("/v1/purchase-orders", manager, order(true, orderLine(sweater, quantity, 210_000)));
    }

    private Map<String, Object> order(boolean sent, Map<?, ?>... lines) {
        return Map.of("branchId", branch1, "supplierId", supplier, "orderedOn", today.toString(),
                "expectedOn", today.plusDays(4).toString(), "note", "Giao giờ hành chính", "sent", sent, "lines", List.of(lines));
    }

    private static Map<String, Object> orderLine(UUID variant, int quantity, long price) {
        return Map.of("variantId", variant, "quantity", quantity, "unitPrice", price);
    }

    private Reply receive(boolean confirm, String order, Map<?, ?>... lines) {
        return post("/v1/goods-receipts", staff, receipt(confirm, order, lines));
    }

    private Map<String, Object> receipt(boolean confirm, String order, Map<?, ?>... lines) {
        var body = new HashMap<String, Object>(Map.of("branchId", branch1, "confirm", confirm, "deliverer", "Anh Khoa", "lines", List.of(lines)));
        if (order != null) body.put("orderId", order);
        return body;
    }

    private static Map<String, Object> received(UUID variant, int delivered) {
        return new HashMap<>(Map.of("variantId", variant, "delivered", delivered, "rejected", 0));
    }

    private static Map<String, Object> rejected(Map<String, Object> line, int count, String reason) {
        line.put("rejected", count);
        line.put("rejectReason", reason);
        return line;
    }

    private static Map<String, Object> lot(Map<String, Object> line, String lot, LocalDate expiry) {
        line.put("lotNo", lot);
        line.put("expiry", expiry.toString());
        return line;
    }

    private static Map<String, Object> accepted(Map<String, Object> line) {
        line.put("decision", "ACCEPT");
        return line;
    }

    private int onHand(UUID variant) {
        return db.sql("SELECT coalesce(sum(on_hand), 0) FROM stock_balance WHERE branch_id = ? AND variant_id = ?")
                .params(branch1, variant).query(Integer.class).single();
    }

    /** Giá vốn của đợt nhập gần nhất. */
    private long cost(UUID variant) {
        return db.sql("SELECT unit_cost FROM cost_layer WHERE variant_id = ? ORDER BY received_at DESC LIMIT 1").param(variant)
                .query(Long.class).single();
    }

    private Map<String, Object> order(String token) {
        return rows("orders", token).getFirst();
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> lines(Map<String, Object> document) {
        return (List<Map<String, Object>>) document.get("lines");
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> rows(String part, String token) {
        return (List<Map<String, Object>>) get("/v1/purchasing", token).body().get(part);
    }
}
