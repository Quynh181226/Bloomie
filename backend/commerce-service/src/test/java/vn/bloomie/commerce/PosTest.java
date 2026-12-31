package vn.bloomie.commerce;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.jwk.JWKSet;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.function.Supplier;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import vn.bloomie.security.BloomieJwt;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Bán tại quầy W-10 (US-POS-01, 02, 04 và phần chốt đơn của US-POS-03). Kết quả mong đợi lấy từ BR-03, 06, 07, 08, 11, 39, 41, 43.
 * Một máy chủ HTTP nhỏ đóng vai identity-service và workforce-service.
 */
class PosTest extends ApiTest {
    private static volatile int discountPct;
    private static volatile boolean workforceUp;
    private static final List<Map<String, Object>> ON_DUTY = new java.util.concurrent.CopyOnWriteArrayList<>();

    private record Person(UUID userId, UUID employeeId, String name) {}

    @DynamicPropertySource
    static void otherServices(DynamicPropertyRegistry registry) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        answer(server, "/internal/v1/jwks", () -> new JWKSet(KEY.toPublicJWK()).toJSONObject());
        answer(server, "/v1/sales-rules", () -> Map.of("discountPct", discountPct));
        answer(server, "/v1/kiosk/on-duty", () -> workforceUp ? ON_DUTY : null);
        server.start();
        var address = "http://127.0.0.1:" + server.getAddress().getPort();
        registry.add("IDENTITY_URL", () -> address);
        registry.add("WORKFORCE_URL", () -> address);
    }

    private static void answer(HttpServer server, String path, Supplier<Object> body) {
        server.createContext(path, exchange -> {
            var signed = String.valueOf(exchange.getRequestHeaders().getFirst("Authorization")).startsWith("Bearer ey");
            var value = body.get();
            var bytes = new ObjectMapper().writeValueAsBytes(value);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(value == null ? 503 : signed || path.startsWith("/internal") ? 200 : 401, bytes.length);
            try (var out = exchange.getResponseBody()) {
                out.write(bytes);
            } catch (IOException e) {
                throw new IllegalStateException(e);
            }
        });
    }

    private Person vy;
    private Person mai;
    private Person tung;
    private UUID till;
    private UUID shift;
    private UUID shirt;

    @BeforeEach
    void vyOpensTheTill() {
        discountPct = 10;
        workforceUp = true;
        ON_DUTY.clear();
        vy = person("Phạm Thảo Vy");
        mai = person("Lý Ngọc Mai");
        tung = person("Ngô Thanh Tùng");
        ON_DUTY.add(Map.of("id", vy.employeeId(), "name", vy.name()));
        till = UUID.randomUUID();
        shift = cashShift(till, vy, "OPEN");
        shirt = product("Áo " + UUID.randomUUID(), "FASHION", "size", "M");
        stock(shirt, 5);
    }

    // ───── Ca thu ngân (BR-07, BR-43) ─────

    @Test
    void withoutAnOpenCashShiftNothingIsSold() {
        var other = UUID.randomUUID();
        var token = pin(vy, other);
        assertThat(get("/v1/cash-shifts/current", token).status()).isEqualTo(404);
        assertThat(post("/v1/pos/orders", token, sale(line(shirt, 1))).body()).containsEntry("code", "SHIFT_NOT_OPEN");
        assertThat(post("/v1/pos/held-orders", token, cart(line(shirt, 1))).body()).containsEntry("code", "SHIFT_NOT_OPEN");
        assertThat(get("/v1/cash-shifts/current", vySells()).body()).containsEntry("id", shift.toString())
                .containsEntry("status", "OPEN").containsEntry("cashierId", vy.employeeId().toString());
        assertUntouched();
    }

    @Test
    void whileTheTillIsBeingCountedNothingIsSold() {
        db.sql("UPDATE cash_shift SET status = 'CLOSING' WHERE id = ?").param(shift).update();
        assertThat(get("/v1/cash-shifts/current", vySells()).body()).containsEntry("status", "CLOSING");
        assertThat(sell(sale(line(shirt, 1))).status()).isEqualTo(409);
        assertThat(sell(sale(line(shirt, 1))).body()).containsEntry("code", "SHIFT_NOT_OPEN");
        assertUntouched();
    }

    /** BR-07: đổi người đứng két giữa chừng phải đóng ca cũ và mở ca mới. */
    @Test
    void nobodySellsOnSomeoneElsesShift() {
        assertThat(post("/v1/pos/orders", pin(mai, till), sale(line(shirt, 1))).body()).containsEntry("code", "SHIFT_OF_ANOTHER");
        assertUntouched();
    }

    @Test
    void onlyThePinForSellingOpensTheCounter() {
        for (var token : List.of(session(vy, till, "TASKS"), staff, manager, owner)) {
            assertThat(get("/v1/pos/catalog", token).status()).isEqualTo(403);
            assertThat(get("/v1/pos/held-orders", token).status()).isEqualTo(403);
            assertThat(post("/v1/pos/orders", token, sale(line(shirt, 1))).status()).isEqualTo(403);
        }
        assertUntouched();
    }

    // ───── Hàng để bán ─────

    @Test
    void theCounterSeesWhatItCanSellButNeverTheCost() {
        var hidden = product("Cũ " + UUID.randomUUID(), "FASHION", "size", "S");
        db.sql("UPDATE product SET status = 'hidden' WHERE id = (SELECT product_id FROM product_variant WHERE id = ?)").param(hidden).update();
        var cream = product("Kem " + UUID.randomUUID(), "COSMETIC", "volume", "50 ml");
        lots(cream, Map.of("A", 4, "B", 6));
        expire(cream, "A");
        hold(cart(line(shirt, 3)));

        var reply = get("/v1/pos/catalog", vySells());
        assertThat(reply.body()).containsEntry("discountPct", 10);
        assertThat(reply.body().toString().toLowerCase()).doesNotContain("cost");
        var items = list(reply.body(), "items");
        assertThat(items).extracting(i -> i.get("id")).containsExactlyInAnyOrder(shirt.toString(), cream.toString());
        assertThat(item(items, shirt)).containsEntry("available", 2).containsEntry("price", 349_000).containsEntry("size", "M").containsKey("category");
        assertThat(item(items, cream)).containsEntry("available", 6);
        assertThat(list(item(items, cream), "lots")).as("lô hết hạn không bán").singleElement()
                .satisfies(l -> assertThat(l).containsEntry("lotNo", "B").containsEntry("available", 6));
    }

    @Test
    void whatSellsMostComesFirst() {
        var dress = product("Váy " + UUID.randomUUID(), "FASHION", "size", "S");
        stock(dress, 5);
        assertThat((List<?>) get("/v1/pos/catalog", vySells()).body().get("popular")).isEmpty();
        assertThat(sell(sale(line(shirt, 1))).status()).isEqualTo(201);
        assertThat(sell(sale(line(dress, 2))).status()).isEqualTo(201);
        var products = List.of(productOf(dress).toString(), productOf(shirt).toString());
        assertThat(get("/v1/pos/catalog", vySells()).body().get("popular")).isEqualTo(products);
    }

    // ───── Trừ tồn (BR-03, BR-06, BR-41) ─────

    /** TC-INV-02-07 */
    @Test
    void aSaleTakesOneOffTheShelfAndLeavesATrace() {
        hold(cart(line(shirt, 3)));
        var sold = sell(sale(line(shirt, 1)));
        assertThat(sold.status()).isEqualTo(201);
        assertThat(sold.body()).containsEntry("status", "PAID").containsEntry("total", 349_000);
        assertThat(sold.text("code")).matches("HD-\\d{8}-\\d{4,}");
        assertThat(shelf(shirt)).as("thực, giữ").isEqualTo(List.of(4, 3));
        assertThat(db.sql("""
                SELECT m.qty || ' ' || o.code || ' ' || o.cashier_id FROM stock_movement m JOIN stock_balance b ON b.id = m.balance_id
                JOIN sales_order o ON o.id = m.ref_id WHERE b.variant_id = ? AND m.type = 'SALE' AND m.ref_type = 'POS'""")
                .param(shirt).query(String.class).list()).containsExactly("-1 " + sold.text("code") + " " + vy.employeeId());
    }

    /** T01-2: tồn thực 5, giữ 3, mua 3 thì chỉ được 2. */
    @Test
    void nobodyBuysMoreThanIsLeft() {
        hold(cart(line(shirt, 3)));
        var refused = sell(sale(line(shirt, 3)));
        assertThat(refused.status()).isEqualTo(409);
        assertThat(refused.body()).containsEntry("code", "STOCK_NOT_ENOUGH").containsEntry("variantId", shirt.toString()).containsEntry("available", 2);
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 3));
        assertThat(paid()).isZero();
        assertThat(sell(sale(line(shirt, 2))).status()).isEqualTo(201);
    }

    /** Thiếu một món thì món còn đủ cũng không được trừ. */
    @Test
    void oneMissingItemStopsTheWholeOrder() {
        var gone = product("Quần " + UUID.randomUUID(), "FASHION", "size", "L");
        assertThat(sell(sale(line(shirt, 1), line(gone, 1))).body()).containsEntry("code", "STOCK_NOT_ENOUGH").containsEntry("available", 0);
        assertUntouched();
    }

    /** T01-3: lô A đã hết hạn, lô B gần nhất còn 2, lô C còn 3, mua 3 thì lấy 2 của B và 1 của C. */
    @Test
    void theLotThatExpiresFirstGoesFirstAndExpiredOnesStay() {
        var cream = product("Kem " + UUID.randomUUID(), "COSMETIC", "volume", "50 ml");
        lots(cream, Map.of("A", 4, "B", 2, "C", 3));
        expire(cream, "A");
        assertThat(sell(sale(line(cream, 3))).status()).isEqualTo(201);
        assertThat(db.sql("SELECT l.lot_no || b.on_hand FROM stock_balance b JOIN stock_lot l ON l.id = b.lot_id WHERE b.variant_id = ? ORDER BY 1")
                .param(cream).query(String.class).list()).containsExactly("A4", "B0", "C2");
        assertThat(sell(sale(line(cream, 3))).body()).containsEntry("code", "STOCK_NOT_ENOUGH").containsEntry("available", 2);
    }

    /** BR-21 */
    @Test
    void testersAreNotForSale() {
        db.sql("INSERT INTO stock_balance (id, branch_id, variant_id, location, on_hand) VALUES (?, ?, ?, 'TESTER', 2)")
                .params(UUID.randomUUID(), branch1, shirt).update();
        assertThat(sell(sale(line(shirt, 6))).body()).containsEntry("available", 5);
    }

    /** BR-41: 5 cái nhập 100.000đ, rồi 5 cái nhập 120.000đ. Bán 6 thì vốn là 5 × 100.000 + 120.000. */
    @Test
    void theOldestCostLayerIsUsedFirst() {
        db.sql("UPDATE stock_balance SET on_hand = 10 WHERE variant_id = ?").param(shirt).update();
        db.sql("INSERT INTO cost_layer (id, branch_id, variant_id, unit_cost, qty_in, qty_left, received_at) VALUES (?, ?, ?, 120000, 5, 5, now())")
                .params(UUID.randomUUID(), branch1, shirt).update();
        assertThat(sell(sale(line(shirt, 6))).status()).isEqualTo(201);
        assertThat(db.sql("SELECT cost_total FROM sales_order_line WHERE variant_id = ?").param(shirt).query(Long.class).single()).isEqualTo(620_000);
    }

    @Test
    void theLastItemGoesToOneTill() {
        assertThat(sell(sale(line(shirt, 4))).status()).isEqualTo(201);
        var tills = IntStream.range(0, 4).mapToObj(i -> UUID.randomUUID()).toList();
        var tries = tills.stream().map(t -> {
            var body = sale(cashShift(t, vy, "OPEN"), line(shirt, 1));
            var token = pin(vy, t);
            return CompletableFuture.supplyAsync(() -> post("/v1/pos/orders", token, body));
        }).toList();
        assertThat(tries.stream().map(CompletableFuture::join).map(Reply::status)).containsExactlyInAnyOrder(201, 409, 409, 409);
        assertThat(shelf(shirt)).isEqualTo(List.of(0, 0));
    }

    /** FR-POS-11: máy gửi lại cùng lệnh thì vẫn là một đơn. */
    @Test
    void sendingTwiceMakesOneOrder() {
        var body = sale(line(shirt, 1));
        var token = vySells();
        var both = IntStream.range(0, 3).mapToObj(i -> CompletableFuture.supplyAsync(() -> post("/v1/pos/orders", token, body))).toList().stream()
                .map(CompletableFuture::join).toList();
        assertThat(both).extracting(Reply::status).containsOnly(201);
        assertThat(both).extracting(r -> r.text("code")).containsOnly(both.getFirst().text("code"));
        assertThat(shelf(shirt)).isEqualTo(List.of(4, 0));
        assertThat(paid()).isEqualTo(1);
    }

    // ───── Đơn chờ (BR-43) ─────

    /** US-POS-01 AC5 và TC-INV-02-03 */
    @Test
    void aHeldOrderKeepsTheGoodsUntilTheyAreTakenOut() {
        var held = hold(cart(line(shirt, 5)));
        assertThat(sell(sale(line(shirt, 1))).body()).containsEntry("code", "STOCK_NOT_ENOUGH").containsEntry("available", 0);
        assertThat(put("/v1/pos/held-orders/" + held, vySells(), cart(line(shirt, 4))).status()).isEqualTo(200);
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 4));
        assertThat(sell(sale(line(shirt, 1))).status()).isEqualTo(201);
        assertThat(call(HttpMethod.DELETE, "/v1/pos/held-orders/" + held, vySells(), null).status()).isEqualTo(204);
        assertThat(shelf(shirt)).isEqualTo(List.of(4, 0));
        assertThat(held()).isEmpty();
    }

    /** US-POS-01 AC3 */
    @Test
    void aTillHoldsAtMostFiveOrders() {
        for (var i = 0; i < 5; i++) hold(cart(line(shirt, 1)));
        stock2(shirt, 5);
        var sixth = post("/v1/pos/held-orders", vySells(), cart(line(shirt, 1)));
        assertThat(sixth.status()).isEqualTo(422);
        assertThat(sixth.body()).containsEntry("code", "TOO_MANY_HELD");
        assertThat(held()).hasSize(5);
        assertThat(shelf(shirt)).isEqualTo(List.of(10, 5));
        var nextTill = UUID.randomUUID();
        cashShift(nextTill, mai, "OPEN");
        assertThat(post("/v1/pos/held-orders", pin(mai, nextTill), cart(line(shirt, 1))).status()).as("máy khác đếm riêng").isEqualTo(201);
    }

    @Test
    void pressingHoldTwiceMakesOneHeldOrder() {
        var body = cart(line(shirt, 2));
        assertThat(hold(body)).isEqualTo(hold(body));
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 2));
    }

    /** Mất mạng lúc lưu nên thu ngân sửa giỏ rồi bấm lại: vẫn một đơn chờ, theo giỏ mới nhất. */
    @Test
    void holdingAgainAfterAChangeKeepsTheLatestCart() {
        var body = cart(line(shirt, 2));
        var held = hold(body);
        body.put("lines", List.of(line(shirt, 3)));
        assertThat(hold(body)).isEqualTo(held);
        assertThat(held()).singleElement().satisfies(o -> assertThat(o).containsEntry("total", 1_047_000));
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 3));
    }

    /** BR-03: thu ngân phải lấy đúng lô máy đang giữ, kể cả khi lô đó đã giữ hết. */
    @Test
    void aHeldOrderSaysWhichLotsItKeeps() {
        var cream = product("Kem " + UUID.randomUUID(), "COSMETIC", "volume", "50 ml");
        lots(cream, Map.of("B", 2, "C", 3));
        hold(cart(line(cream, 3), line(shirt, 1)));
        var lines = list(held().getFirst(), "lines");
        assertThat(list(lines.get(0), "lots")).extracting(l -> l.get("lotNo") + " " + l.get("available")).containsExactly("B 2", "C 1");
        assertThat(list(lines.get(1), "lots")).isEmpty();
    }

    /** SM-02 dòng 3: phần đã giữ tính cho chính đơn này. */
    @Test
    void aRecalledOrderIsPaidWithItsOwnGoods() {
        var held = hold(cart(line(shirt, 5)));
        var body = sale(line(shirt, 5));
        body.put("heldOrderId", held);
        var sold = sell(body);
        assertThat(sold.status()).isEqualTo(201);
        assertThat(sold.body()).containsEntry("id", held.toString());
        assertThat(shelf(shirt)).isEqualTo(List.of(0, 0));
        assertThat(held()).isEmpty();
        assertThat(sell(body).body()).as("gửi lại").containsEntry("code", sold.text("code"));
        body.put("requestId", UUID.randomUUID());
        assertThat(sell(body).body()).as("đơn đã trả tiền").containsEntry("code", "ORDER_CHANGED");
    }

    @Test
    void aFailedUpdateKeepsWhatWasHeld() {
        var held = hold(cart(line(shirt, 2)));
        assertThat(put("/v1/pos/held-orders/" + held, vySells(), cart(line(shirt, 6))).body())
                .containsEntry("code", "STOCK_NOT_ENOUGH").containsEntry("available", 5);
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 2));
    }

    @Test
    void heldOrdersMoveToTheNextShift() {
        var held = hold(cart(line(shirt, 2)));
        db.sql("UPDATE cash_shift SET status = 'CLOSED' WHERE id = ?").param(shift).update();
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 2));
        var next = cashShift(till, mai, "OPEN");
        ON_DUTY.add(Map.of("id", mai.employeeId(), "name", mai.name()));
        assertThat(list(get("/v1/pos/held-orders", pin(mai, till)).body(), "orders")).singleElement()
                .satisfies(o -> assertThat(o).containsEntry("id", held.toString()).containsEntry("total", 698_000));
        var body = sale(next, line(shirt, 2));
        body.put("heldOrderId", held);
        body.put("salesEmployeeId", mai.employeeId());
        assertThat(post("/v1/pos/orders", pin(mai, till), body).status()).isEqualTo(201);
        assertThat(db.sql("SELECT cash_shift_id FROM sales_order WHERE id = ?").param(held).query(UUID.class).single()).isEqualTo(next);
    }

    @Test
    void anotherTillCannotTouchAHeldOrder() {
        var held = hold(cart(line(shirt, 2)));
        var other = UUID.randomUUID();
        cashShift(other, mai, "OPEN");
        var token = pin(mai, other);
        assertThat(list(get("/v1/pos/held-orders", token).body(), "orders")).isEmpty();
        assertThat(call(HttpMethod.DELETE, "/v1/pos/held-orders/" + held, token, null).body()).containsEntry("code", "ORDER_CHANGED");
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 2));
    }

    // ───── Giảm giá (BR-08, D-034) ─────

    /** US-POS-02 AC1, AC2 */
    @Test
    void onlyMoreThanTenPercentNeedsAManager() {
        price(shirt, 1_000_000);
        assertThat(sell(discounted(100_000, null, line(shirt, 1))).status()).isEqualTo(201);
        assertThat(sell(discounted(120_000, null, line(shirt, 1))).status()).isEqualTo(422);
        assertThat(sell(discounted(120_000, null, line(shirt, 1))).body()).containsEntry("code", "DISCOUNT_NEEDS_APPROVAL");
        var approval = approve(tung, 120_000, line(shirt, 1));
        assertThat(sell(discounted(120_000, approval, line(shirt, 1))).body()).containsEntry("total", 880_000);
        assertThat(db.sql("SELECT discount_approved_by FROM sales_order WHERE discount = 120000 AND branch_id = ?").param(branch1)
                .query(UUID.class).single()).isEqualTo(tung.employeeId());
    }

    /** Tổng giảm gồm cả giảm từng dòng: 60.000 + 60.000 trên 1.000.000 là 12%. */
    @Test
    void lineAndOrderDiscountsAreAddedUp() {
        price(shirt, 1_000_000);
        assertThat(sell(discounted(60_000, null, line(shirt, 1, 60_000))).body()).containsEntry("code", "DISCOUNT_NEEDS_APPROVAL");
        assertThat(sell(discounted(40_000, null, line(shirt, 1, 60_000))).body()).containsEntry("total", 900_000);
    }

    /** TC-SYS-03-04 */
    @Test
    void theLimitComesFromSettings() {
        price(shirt, 1_000_000);
        assertThat(sell(discounted(90_000, null, line(shirt, 1))).status()).isEqualTo(201);
        discountPct = 8;
        assertThat(sell(discounted(90_000, null, line(shirt, 1))).body()).containsEntry("code", "DISCOUNT_NEEDS_APPROVAL");
    }

    /** US-POS-02 AC3, T01-9 và T01-5 */
    @Test
    void anApprovalOnlyFitsTheCartItWasGivenFor() {
        var scarf = product("Khăn " + UUID.randomUUID(), "ACCESSORY", "color", "Be");
        stock(scarf, 2);
        price(shirt, 800_000);
        price(scarf, 200_000);
        var approval = approve(tung, 120_000, line(shirt, 1), line(scarf, 1));
        assertThat(sell(discounted(120_000, approval, line(shirt, 1))).status()).isEqualTo(409);
        assertThat(sell(discounted(120_000, approval, line(shirt, 1))).body()).containsEntry("code", "APPROVAL_STALE");
        assertThat(sell(discounted(130_000, approval, line(shirt, 1), line(scarf, 1))).body()).containsEntry("code", "APPROVAL_STALE");
        assertThat(sell(discounted(64_000, approval, line(shirt, 1))).status()).as("8% thì không cần duyệt").isEqualTo(201);
        assertThat(sell(discounted(120_000, approval, line(scarf, 1), line(shirt, 1))).status()).as("đúng giỏ, khác thứ tự").isEqualTo(201);
    }

    @Test
    void anApprovalIsUsedOnce() {
        price(shirt, 1_000_000);
        var token = approvalToken(tung, till, 100);
        var approval = id(post("/v1/pos/discount-approvals", vySells(), approval(token, 150_000, line(shirt, 1))));
        assertThat(post("/v1/pos/discount-approvals", vySells(), approval(token, 150_000, line(shirt, 2))).body()).containsEntry("code", "APPROVAL_INVALID");
        assertThat(sell(discounted(150_000, approval, line(shirt, 1))).status()).isEqualTo(201);
        assertThat(sell(discounted(150_000, approval, line(shirt, 1))).body()).as("đơn sau giống hệt").containsEntry("code", "APPROVAL_STALE");
    }

    /** FR-POS-06, Q4 */
    @Test
    void nobodyApprovesTheirOwnDiscountOrWithAFakeToken() {
        price(shirt, 1_000_000);
        var own = post("/v1/pos/discount-approvals", vySells(), approval(approvalToken(vy, till, 100), 150_000, line(shirt, 1)));
        assertThat(own.status()).isEqualTo(422);
        assertThat(own.body()).containsEntry("code", "SELF_APPROVAL");
        for (var token : List.of(approvalToken(tung, UUID.randomUUID(), 100), approvalToken(tung, till, -60), manager, pin(tung, till), "bịa")) {
            assertThat(post("/v1/pos/discount-approvals", vySells(), approval(token, 150_000, line(shirt, 1))).body())
                    .containsEntry("code", "APPROVAL_INVALID");
        }
    }

    /** Khách để đơn chờ rồi quay lại, giỏ không đổi thì không phải gọi Quản lý lần nữa. */
    @Test
    void aHeldOrderKeepsItsApproval() {
        price(shirt, 1_000_000);
        var body = cart(line(shirt, 1));
        body.put("orderDiscount", 150_000);
        body.put("approvalId", approve(tung, 150_000, line(shirt, 1)));
        var held = hold(body);
        assertThat(held()).singleElement().satisfies(o -> assertThat(o).containsEntry("approvalId", body.get("approvalId").toString())
                .containsEntry("orderDiscount", 150_000).containsEntry("total", 850_000));
        var sale = discounted(150_000, (UUID) body.get("approvalId"), line(shirt, 1));
        sale.put("heldOrderId", held);
        assertThat(sell(sale).status()).isEqualTo(201);
    }

    /** FR-POS-05 */
    @Test
    void aDiscountIsNeverMoreThanTheGoods() {
        assertThat(sell(discounted(0, null, line(shirt, 1, 349_001))).body()).containsEntry("code", "DISCOUNT_TOO_BIG");
        assertThat(sell(discounted(300_000, null, line(shirt, 1, 50_000))).body()).containsEntry("code", "DISCOUNT_TOO_BIG");
        assertThat(sell(discounted(-1, null, line(shirt, 1))).status()).isEqualTo(400);
        assertThat(sell(discounted(0, null, line(shirt, 1, -1))).status()).isEqualTo(400);
        assertUntouched();
    }

    /** R-06 của returns-and-refunds.md: 50.000đ giảm cả đơn chia 27.400 cho áo, 22.600 cho kem. */
    @Test
    void theOrderDiscountIsSharedSoCommissionAndRefundsAreRight() {
        var cream = product("Kem " + UUID.randomUUID(), "COSMETIC", "volume", "50 ml");
        lots(cream, Map.of("A", 2));
        price(cream, 289_000);
        assertThat(sell(discounted(50_000, null, line(shirt, 1), line(cream, 1))).body()).containsEntry("total", 588_000);
        assertThat(net()).containsExactly(321_600L, 266_400L);
    }

    /** TC-POS-04-05 */
    @Test
    void aLineDiscountStaysOnItsLine() {
        var lipstick = product("Son " + UUID.randomUUID(), "COSMETIC", "volume", "3.2 g");
        lots(lipstick, Map.of("A", 2));
        price(lipstick, 199_000);
        assertThat(sell(sale(line(shirt, 1, 49_000), line(lipstick, 1))).body()).containsEntry("total", 499_000).containsEntry("discount", 49_000);
        assertThat(net()).containsExactly(300_000L, 199_000L);
    }

    // ───── Người tư vấn (BR-11) ─────

    /** TC-POS-04-02, 03 */
    @Test
    void theAdvisorMustBeOnDuty() {
        var linh = person("Trần Linh");
        ON_DUTY.add(Map.of("id", mai.employeeId(), "name", mai.name()));
        assertThat(list(get("/v1/pos/advisors", vySells()).body(), "people")).extracting(p -> p.get("name")).containsExactly(vy.name(), mai.name());
        var body = sale(line(shirt, 1));
        body.put("salesEmployeeId", linh.employeeId());
        assertThat(sell(body).status()).isEqualTo(422);
        assertThat(sell(body).body()).containsEntry("code", "ADVISOR_NOT_ON_DUTY");
        body.put("salesEmployeeId", mai.employeeId());
        assertThat(sell(body).status()).isEqualTo(201);
        assertThat(db.sql("SELECT sales_employee_id FROM sales_order WHERE branch_id = ?").param(branch1).query(UUID.class).single())
                .isEqualTo(mai.employeeId());
    }

    /** US-POS-04 AC3, TC-POS-04-04 */
    @Test
    void aPaidOrderCannotBeChanged() {
        var id = id(sell(sale(line(shirt, 1))));
        var change = cart(line(shirt, 1));
        change.put("salesEmployeeId", mai.employeeId());
        ON_DUTY.add(Map.of("id", mai.employeeId(), "name", mai.name()));
        assertThat(put("/v1/pos/held-orders/" + id, vySells(), change).body()).containsEntry("code", "ORDER_CHANGED");
        assertThat(call(HttpMethod.DELETE, "/v1/pos/held-orders/" + id, vySells(), null).body()).containsEntry("code", "ORDER_CHANGED");
        assertThat(db.sql("SELECT sales_employee_id FROM sales_order WHERE id = ?").param(id).query(UUID.class).single()).isEqualTo(vy.employeeId());
    }

    /** Hỏi không được workforce-service thì người đang bán vẫn bán cho mình được, chỉ không đổi được người khác. */
    @Test
    void sellingGoesOnWhenWorkforceIsDown() {
        workforceUp = false;
        var body = sale(line(shirt, 1));
        body.put("salesEmployeeId", mai.employeeId());
        assertThat(sell(body).status()).isEqualTo(503);
        assertThat(sell(sale(line(shirt, 1))).status()).isEqualTo(201);
    }

    // ───── Khoản thu (BR-39) ─────

    /** US-POS-03 AC1 */
    @Test
    void cashGivesChangeAndBelongsToTheShift() {
        price(shirt, 800_000);
        var body = sale(line(shirt, 1));
        body.put("payment", Map.of("method", "CASH", "amount", 800_000, "cashReceived", 1_000_000));
        assertThat(sell(body).body()).containsEntry("total", 800_000).containsEntry("change", 200_000);
        assertThat(db.sql("SELECT method || ' ' || amount || ' ' || status || ' ' || cash_shift_id FROM payment WHERE cash_shift_id = ?").param(shift)
                .query(String.class).list()).containsExactly("CASH 800000 CONFIRMED " + shift);
        assertThat(db.sql("SELECT count(*) FROM outbox WHERE type = 'SalesOrderPaid' AND branch_id = ?").param(branch1).query(Integer.class).single()).isEqualTo(1);
    }

    /** T01-6 và các khoản thu chưa đủ */
    @Test
    void withoutTheFullPaymentNothingIsWritten() {
        var payments = List.<Map.Entry<String, Map<String, Object>>>of(
                Map.entry("PAYMENT_MISMATCH", Map.of("method", "CASH", "amount", 300_000, "cashReceived", 400_000)),
                Map.entry("CASH_NOT_ENOUGH", Map.of("method", "CASH", "amount", 349_000, "cashReceived", 300_000)),
                Map.entry("CASH_NOT_ENOUGH", Map.of("method", "CASH", "amount", 349_000)),
                Map.entry("TRANSFER_NOT_CONFIRMED", Map.of("method", "QR", "amount", 349_000)),
                Map.entry("PAYMENT_NOT_CONFIRMED", Map.of("method", "CARD", "amount", 349_000)));
        for (var payment : payments) {
            var body = sale(line(shirt, 1));
            body.put("payment", payment.getValue());
            var refused = sell(body);
            assertThat(refused.status()).isEqualTo(422);
            assertThat(refused.body()).containsEntry("code", payment.getKey());
        }
        assertUntouched();
        var body = sale(line(shirt, 1));
        body.put("payment", Map.of("method", "QR", "amount", 349_000, "transferConfirmedByCashier", true));
        assertThat(sell(body).status()).isEqualTo(201);
    }

    /** TC-PRD-02-05 */
    @Test
    void anOldOrderKeepsItsPriceAndANewOneUsesTheNewPrice() {
        var old = id(sell(sale(line(shirt, 1))));
        var stale = sale(line(shirt, 1));
        price(shirt, 379_000);
        assertThat(sell(stale).status()).isEqualTo(409);
        assertThat(sell(stale).body()).containsEntry("code", "PRICE_CHANGED");
        assertThat(sell(sale(line(shirt, 1))).body()).containsEntry("total", 379_000);
        assertThat(db.sql("SELECT total FROM sales_order WHERE id = ?").param(old).query(Long.class).single()).isEqualTo(349_000);
    }

    @Test
    void anEmptyOrRepeatedCartIsRefused() {
        assertThat(sell(sale()).status()).isEqualTo(400);
        assertThat(sell(sale(line(shirt, 0))).status()).isEqualTo(400);
        assertThat(sell(sale(line(shirt, 1), line(shirt, 1))).status()).isEqualTo(422);
        assertUntouched();
    }

    // ───── Đồ dùng ─────

    private static Person person(String name) {
        return new Person(UUID.randomUUID(), UUID.randomUUID(), name);
    }

    private String vySells() {
        return pin(vy, till);
    }

    private String pin(Person person, UUID terminal) {
        return session(person, terminal, "SELL");
    }

    private String session(Person person, UUID terminal, String purpose) {
        return sign(person.userId(), 900, Map.of(BloomieJwt.USE, "kiosk", BloomieJwt.PURPOSE, purpose, BloomieJwt.STORE, store.toString(),
                BloomieJwt.BRANCH, branch1.toString(), BloomieJwt.TERMINAL, terminal.toString(), BloomieJwt.EMPLOYEE, person.employeeId().toString(),
                BloomieJwt.ROLES, Map.of("STAFF", List.of(branch1.toString()))));
    }

    private String approvalToken(Person person, UUID terminal, long seconds) {
        return sign(person.userId(), seconds, Map.of(BloomieJwt.USE, "approval", "jti", UUID.randomUUID().toString(),
                BloomieJwt.BRANCH, branch1.toString(), BloomieJwt.TERMINAL, terminal.toString(), BloomieJwt.EMPLOYEE, person.employeeId().toString()));
    }

    private UUID cashShift(UUID terminal, Person cashier, String status) {
        var id = UUID.randomUUID();
        db.sql("""
                INSERT INTO cash_shift (id, branch_id, terminal_id, cashier_id, attendance_id, opened_at, opening_cash, status)
                VALUES (?, ?, ?, ?, ?, now(), 1000000, ?)""")
                .params(id, branch1, terminal, cashier.employeeId(), UUID.randomUUID(), status).update();
        return id;
    }

    private void stock(UUID variant, int quantity) {
        assertThat(post("/v1/stock/opening", manager, Map.of("branchId", branch1, "startDate", LocalDate.now().minusDays(3).toString(),
                "lines", List.of(Map.of("variantId", variant, "quantity", quantity, "unitCost", 100_000)))).status()).isEqualTo(201);
    }

    /** Hàng về thêm một đợt. */
    private void stock2(UUID variant, int quantity) {
        db.sql("UPDATE stock_balance SET on_hand = on_hand + ? WHERE variant_id = ?").params(quantity, variant).update();
    }

    /** Lô có chữ cái đứng trước thì hết hạn trước. */
    private void lots(UUID variant, Map<String, Integer> lots) {
        var lines = new ArrayList<Map<String, Object>>();
        lots.forEach((lot, quantity) -> lines.add(Map.of("variantId", variant, "quantity", quantity, "unitCost", 100_000, "lotNo", lot,
                "expiry", LocalDate.now().plusYears(1).plusDays(lot.charAt(0)).toString())));
        assertThat(post("/v1/stock/opening", manager, Map.of("branchId", branch1, "startDate", LocalDate.now().minusDays(3).toString(),
                "lines", lines)).status()).isEqualTo(201);
    }

    private void expire(UUID variant, String lot) {
        db.sql("UPDATE stock_lot SET expiry_date = current_date - 2 WHERE variant_id = ? AND lot_no = ?").params(variant, lot).update();
    }

    private void price(UUID variant, long price) {
        db.sql("UPDATE product_variant SET sale_price = ? WHERE id = ?").params(price, variant).update();
    }

    private long priceOf(UUID variant) {
        return db.sql("SELECT sale_price FROM product_variant WHERE id = ?").param(variant).query(Long.class).single();
    }

    private UUID productOf(UUID variant) {
        return db.sql("SELECT product_id FROM product_variant WHERE id = ?").param(variant).query(UUID.class).single();
    }

    private Map<String, Object> line(UUID variant, int quantity) {
        return line(variant, quantity, 0);
    }

    private Map<String, Object> line(UUID variant, int quantity, long discount) {
        return Map.of("variantId", variant, "quantity", quantity, "unitPrice", priceOf(variant), "lineDiscount", discount);
    }

    @SafeVarargs
    private Map<String, Object> cart(Map<String, Object>... lines) {
        return new HashMap<>(Map.of("requestId", UUID.randomUUID(), "lines", List.of(lines), "salesEmployeeId", vy.employeeId(), "orderDiscount", 0));
    }

    @SafeVarargs
    private Map<String, Object> sale(Map<String, Object>... lines) {
        return sale(shift, lines);
    }

    @SafeVarargs
    private Map<String, Object> sale(UUID cashShift, Map<String, Object>... lines) {
        var body = cart(lines);
        body.put("cashShiftId", cashShift);
        pay(body, 0);
        return body;
    }

    @SafeVarargs
    private Map<String, Object> discounted(long orderDiscount, UUID approval, Map<String, Object>... lines) {
        var body = sale(lines);
        body.put("orderDiscount", orderDiscount);
        body.put("approvalId", approval);
        pay(body, orderDiscount);
        return body;
    }

    @SuppressWarnings("unchecked")
    private static void pay(Map<String, Object> body, long orderDiscount) {
        var total = ((List<Map<String, Object>>) body.get("lines")).stream()
                .mapToLong(l -> (int) l.get("quantity") * (long) l.get("unitPrice") - (long) l.get("lineDiscount")).sum() - orderDiscount;
        body.put("payment", Map.of("method", "CASH", "amount", Math.max(0, total), "cashReceived", Math.max(0, total)));
    }

    @SafeVarargs
    private Map<String, Object> approval(String token, long orderDiscount, Map<String, Object>... lines) {
        return Map.of("approvalToken", token, "orderDiscount", orderDiscount, "lines", List.of(lines));
    }

    @SafeVarargs
    private UUID approve(Person by, long orderDiscount, Map<String, Object>... lines) {
        return id(post("/v1/pos/discount-approvals", vySells(), approval(approvalToken(by, till, 100), orderDiscount, lines)));
    }

    private Reply sell(Map<String, Object> body) {
        return post("/v1/pos/orders", vySells(), body);
    }

    private UUID hold(Map<String, Object> body) {
        return id(post("/v1/pos/held-orders", vySells(), body));
    }

    private List<Map<String, Object>> held() {
        return list(get("/v1/pos/held-orders", vySells()).body(), "orders");
    }

    private static UUID id(Reply reply) {
        assertThat(reply.status()).as(String.valueOf(reply.body())).isEqualTo(201);
        return UUID.fromString(reply.text("id"));
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> list(Map<String, Object> body, String field) {
        return (List<Map<String, Object>>) body.get(field);
    }

    private static Map<String, Object> item(List<Map<String, Object>> items, UUID id) {
        return items.stream().filter(i -> i.get("id").equals(id.toString())).findFirst().orElseThrow();
    }

    /** Tồn thực và tồn giữ ở vị trí bán. */
    private List<Integer> shelf(UUID variant) {
        return db.sql("SELECT sum(on_hand)::int, sum(reserved)::int FROM stock_balance WHERE variant_id = ? AND location = 'SALE'").param(variant)
                .query((row, n) -> List.of(row.getInt(1), row.getInt(2))).single();
    }

    private int paid() {
        return db.sql("SELECT count(*) FROM sales_order WHERE branch_id = ? AND status = 'PAID'").param(branch1).query(Integer.class).single();
    }

    /** Doanh thu thuần từng dòng của đơn duy nhất ở cửa hàng này. */
    private List<Long> net() {
        return db.sql("""
                SELECT l.qty * l.unit_price - l.line_discount - l.order_discount_share FROM sales_order_line l
                JOIN sales_order o ON o.id = l.order_id WHERE o.branch_id = ? ORDER BY l.position""").param(branch1).query(Long.class).list();
    }

    private void assertUntouched() {
        assertThat(shelf(shirt)).isEqualTo(List.of(5, 0));
        assertThat(paid()).isZero();
        assertThat(db.sql("SELECT count(*) FROM payment WHERE cash_shift_id = ?").param(shift).query(Integer.class).single()).isZero();
        assertThat(db.sql("SELECT count(*) FROM sales_order WHERE branch_id = ?").param(branch1).query(Integer.class).single()).isZero();
    }
}
