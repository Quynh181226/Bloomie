package vn.bloomie.commerce;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ThreadLocalRandom;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Tồn kho theo nơi, lô và nhập tồn đầu kỳ (FR-INV-01, FR-PRD-07). */
class StockTest extends ApiTest {
    private final LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    private UUID shirt;
    private UUID cream;

    @BeforeEach
    void twoProducts() {
        shirt = product("Áo", "FASHION", "size", "M");
        cream = product("Chống nắng", "COSMETIC", "volume", "50 ml");
    }

    @Test
    void openingStockCanBeSoldAndIsRecorded() {
        var start = today.minusDays(3);
        var reply = post("/v1/stock/opening", manager, opening(branch1, start,
                line(shirt, null, null, 13, 180_000),
                line(cream, " L0726 ", today.plusDays(45), 10, 150_000),
                line(cream, "L0926", today.plusDays(300), 20, 150_000)));
        assertThat(reply.status()).isEqualTo(201);

        assertThat(balances(manager)).containsExactlyInAnyOrder(
                balance(branch1, shirt, null, null, 13, 0, 0),
                balance(branch1, cream, "L0726", today.plusDays(45), 10, 0, 0),
                balance(branch1, cream, "L0926", today.plusDays(300), 20, 0, 0));

        var id = UUID.fromString(reply.text("id"));
        assertThat(db.sql("SELECT sum(qty) FROM stock_movement WHERE ref_type = 'OPENING' AND ref_id = ?").param(id)
                .query(Integer.class).single()).isEqualTo(43);
        assertThat(db.sql("SELECT unit_cost FROM cost_layer WHERE variant_id = ? AND qty_in = 13 AND qty_left = 13").param(shirt)
                .query(Long.class).single()).isEqualTo(180_000);
        assertThat(db.sql("SELECT (received_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM cost_layer WHERE variant_id = ?")
                .param(shirt).query(LocalDate.class).single()).as("tính là đợt nhập của ngày bắt đầu").isEqualTo(start);
        assertThat(db.sql("""
                SELECT payload ->> 'actorId' FROM outbox
                WHERE payload ->> 'action' = 'OPENING_STOCK' AND payload ->> 'entityId' = ?""").param(id.toString())
                .query(String.class).single()).isEqualTo(userId.toString());
    }

    /** Mỗi món chỉ một lần ở mỗi nơi. Sai một dòng thì không lưu dòng nào. */
    @Test
    void anItemOpensOnlyOncePerPlace() {
        assertThat(open(owner, branch1, line(shirt, null, null, 5, 1000)).status()).isEqualTo(201);
        var again = open(owner, branch1, line(cream, "L1", today.plusDays(90), 2, 1000), line(shirt, null, null, 1, 1000));
        assertThat(again.status()).isEqualTo(409);
        assertThat(again.body()).containsEntry("code", "ALREADY_STOCKED").containsEntry("variantId", shirt.toString());
        assertThat(balances(owner)).hasSize(1);
        assertThat(open(owner, branch2, line(shirt, null, null, 7, 1000)).status()).as("nơi khác thì được").isEqualTo(201);
    }

    @Test
    void twoPeopleSavingTogetherCountOnce() {
        var calls = List.of("A", "B", "C", "D").stream().map(lot -> CompletableFuture.supplyAsync(() ->
                open(manager, branch1, line(cream, lot, today.plusDays(90), 2, 1000)).status())).toList();
        assertThat(calls.stream().map(CompletableFuture::join)).containsExactlyInAnyOrder(201, 409, 409, 409);
        assertThat(balances(manager)).hasSize(1);
    }

    /** BR-02, BR-29. */
    @Test
    void cosmeticsNeedAValidLot() {
        refused("LOT_REQUIRED", line(cream, null, null, 1, 1000));
        refused("LOT_REQUIRED", line(cream, "  ", today.plusDays(9), 1, 1000));
        refused("LOT_REQUIRED", line(cream, "L1", null, 1, 1000));
        refused("LOT_EXPIRED", line(cream, "L1", today, 1, 1000));
        refused("LOT_NOT_USED", line(shirt, "L1", today.plusDays(9), 1, 1000));
        refused("LINE_REPEATED", line(shirt, null, null, 1, 1000), line(shirt, null, null, 2, 1000));
        refused("LINE_REPEATED", line(cream, "L1", today.plusDays(9), 1, 1000), line(cream, "l1", today.plusDays(9), 2, 1000));
        assertThat(balances(owner)).isEmpty();
    }

    /** Cùng một lô thì hạn dùng ở mọi nơi phải như nhau. */
    @Test
    void aLotHasOneExpiryEverywhere() {
        open(owner, branch1, line(cream, "L1", today.plusDays(90), 1, 1000));
        var other = open(owner, branch2, line(cream, "l1", today.plusDays(80), 1, 1000));
        assertThat(other.status()).isEqualTo(409);
        assertThat(other.body()).containsEntry("code", "LOT_DATE_DIFFERS").containsEntry("expiry", today.plusDays(90).toString());
        assertThat(open(owner, branch2, line(cream, "l1", today.plusDays(90), 1, 1000)).status()).isEqualTo(201);
    }

    @Test
    void refusesBadNumbersAndDates() {
        assertThat(open(owner, branch1, line(shirt, null, null, 0, 1000)).status()).isEqualTo(400);
        assertThat(open(owner, branch1, line(shirt, null, null, 1, -1)).status()).isEqualTo(400);
        assertThat(open(owner, branch1).status()).as("không có dòng nào").isEqualTo(400);
        assertThat(post("/v1/stock/opening", owner, opening(branch1, today.plusDays(1), line(shirt, null, null, 1, 1000))).body())
                .containsEntry("code", "START_DATE_INVALID");
        assertThat(open(owner, branch1, line(shirt, null, null, 1, 0)).status()).as("hàng được tặng").isEqualTo(201);
    }

    @Test
    void eachPersonSeesTheirPlace() {
        open(owner, branch1, line(shirt, null, null, 5, 1000));
        open(owner, branch2, line(shirt, null, null, 7, 1000));
        db.sql("UPDATE stock_balance SET reserved = 2 WHERE branch_id = ?").param(branch1).update();
        db.sql("INSERT INTO stock_balance (id, branch_id, variant_id, location, on_hand) VALUES (?, ?, ?, 'TESTER', 1)")
                .params(UUID.randomUUID(), branch1, shirt).update();
        assertThat(balances(staff)).containsExactly(balance(branch1, shirt, null, null, 5, 2, 1));
        assertThat(balances(owner)).hasSize(2);
        assertThat(get("/v1/stock", token("STAFF", branch2)).body().toString()).as("không lộ giá vốn").doesNotContainIgnoringCase("cost");
    }

    @Test
    void onlyLeadersOfThePlaceMayOpen() {
        assertThat(open(staff, branch1, line(shirt, null, null, 1, 1000)).status()).isEqualTo(403);
        assertThat(open(manager, branch2, line(shirt, null, null, 1, 1000)).status()).isEqualTo(403);
        assertThat(get("/v1/stock", null).status()).isEqualTo(401);
        var stranger = token(UUID.randomUUID(), "OWNER", branch1);
        assertThat(open(stranger, branch1, line(shirt, null, null, 1, 1000)).status()).isEqualTo(404);
        assertThat(list("variants", stranger)).isEmpty();
    }

    @Test
    void listsItemsThatHaveNoStockYet() {
        assertThat(list("variants", staff)).hasSize(2).anySatisfy(v -> assertThat(v)
                .containsEntry("id", cream.toString()).containsEntry("product", "Hàng Chống nắng").containsEntry("volume", "50 ml")
                .containsEntry("industry", "COSMETIC").containsEntry("minStock", 5).containsEntry("hidden", false));
        assertThat(balances(staff)).isEmpty();
    }

    // ───────── Phụ ─────────

    private void refused(String code, Map<?, ?>... lines) {
        var reply = open(owner, branch1, lines);
        assertThat(reply.status()).as(code).isEqualTo(422);
        assertThat(reply.body()).containsEntry("code", code);
    }

    private Reply open(String token, UUID branch, Map<?, ?>... lines) {
        return post("/v1/stock/opening", token, opening(branch, today, lines));
    }

    private static Map<String, Object> opening(UUID branch, LocalDate start, Map<?, ?>... lines) {
        return Map.of("branchId", branch, "startDate", start.toString(), "lines", List.of(lines));
    }

    private static Map<String, Object> line(UUID variant, String lot, LocalDate expiry, int quantity, long cost) {
        var line = new HashMap<String, Object>(Map.of("variantId", variant, "quantity", quantity, "unitCost", cost));
        if (lot != null) line.put("lotNo", lot);
        if (expiry != null) line.put("expiry", expiry.toString());
        return line;
    }

    private static Map<String, Object> balance(UUID branch, UUID variant, String lot, LocalDate expiry, int onHand, int reserved, int tester) {
        var row = new HashMap<String, Object>(Map.of("branchId", branch.toString(), "variantId", variant.toString(),
                "onHand", onHand, "reserved", reserved, "tester", tester));
        row.put("lotNo", lot);
        row.put("expiry", expiry == null ? null : expiry.toString());
        return row;
    }

    private UUID product(String category, String industry, String option, String value) {
        var number = ThreadLocalRandom.current().nextLong(1_000_000_000L, 10_000_000_000L);
        var group = post("/v1/categories", manager, Map.of("name", category, "industry", industry)).text("id");
        assertThat(post("/v1/products", manager, Map.of("name", "Hàng " + category, "categoryId", group, "variants",
                List.of(Map.of("sku", "S" + number, "barcode", "893" + number, option, value, "price", 349_000)))).status()).isEqualTo(201);
        return db.sql("SELECT id FROM product_variant WHERE sku = ?").param("S" + number).query(UUID.class).single();
    }

    private List<Map<String, Object>> balances(String token) {
        return list("balances", token);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> list(String part, String token) {
        return (List<Map<String, Object>>) get("/v1/stock", token).body().get(part);
    }
}
