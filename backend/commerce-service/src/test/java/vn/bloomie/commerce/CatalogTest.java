package vn.bloomie.commerce;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ThreadLocalRandom;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Nhóm hàng, thương hiệu, hoa hồng, sản phẩm và biến thể (US-PRD-01, US-PRD-02, US-PRD-03). */
class CatalogTest extends ApiTest {
    private final LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

    // ───────── Nhóm hàng, thương hiệu, hoa hồng ─────────

    @Test
    void managerAddsACategoryWithTheIndustryRate() {
        assertThat(post("/v1/categories", manager, Map.of("name", "  Son   môi ", "industry", "COSMETIC")).status()).isEqualTo(201);
        var son = only("categories", owner);
        assertThat(son).containsEntry("name", "Son môi").containsEntry("industry", "COSMETIC").containsEntry("hidden", false);
        assertThat(rates(son)).containsExactly(Map.of("from", today.toString(), "ratePct", 3.0));
        post("/v1/categories", manager, Map.of("name", "Áo", "industry", "FASHION"));
        assertThat(rates(named("categories", "Áo"))).extracting(r -> r.get("ratePct")).containsExactly(2.0);
    }

    /** D-070: % hoa hồng chỉ Chủ thấy và đặt. */
    @Test
    void onlyTheOwnerSeesAndSetsCommission() {
        var id = category("Son môi", "COSMETIC");
        assertThat(only("categories", manager).get("rates")).isNull();
        assertThat(only("categories", staff).get("rates")).isNull();
        var rate = Map.of("from", today.plusDays(5).toString(), "ratePct", 4.5);
        assertThat(post("/v1/categories", manager, Map.of("name", "Váy", "industry", "FASHION", "rate", rate)).status()).isEqualTo(403);
        assertThat(put("/v1/categories/" + id, manager, Map.of("name", "Son", "rate", rate)).status()).isEqualTo(403);
        assertThat(only("categories", owner)).as("bị từ chối thì tên cũng không đổi").containsEntry("name", "Son môi");

        assertThat(put("/v1/categories/" + id, owner, Map.of("name", "Son môi", "rate", rate)).status()).isEqualTo(204);
        assertThat(put("/v1/categories/" + id, owner, Map.of("name", "Son môi", "rate",
                Map.of("from", today.plusDays(5).toString(), "ratePct", 5))).status()).isEqualTo(204);
        assertThat(rates(only("categories", owner))).containsExactly(
                Map.of("from", today.toString(), "ratePct", 3.0),
                Map.of("from", today.plusDays(5).toString(), "ratePct", 5.0));
        assertThat(audited(id, "COMMISSION_CHANGED")).hasSize(2);
    }

    /** Đơn đã bán giữ mức cũ (BR-11), nên không đặt mức cho ngày đã qua. */
    @Test
    void refusesABadCommission() {
        var id = category("Son môi", "COSMETIC");
        for (var bad : List.of(
                Map.of("from", today.minusDays(1).toString(), "ratePct", 4),
                Map.of("from", today.toString(), "ratePct", 101),
                Map.of("from", today.toString(), "ratePct", -1),
                Map.of("from", today.toString(), "ratePct", 2.345))) {
            var reply = put("/v1/categories/" + id, owner, Map.of("name", "Son môi", "rate", bad));
            assertThat(reply.status()).as("%s", bad).isEqualTo(422);
            assertThat(reply.body()).containsEntry("code", "RATE_INVALID");
        }
    }

    @Test
    void namesAreNotRepeatedEvenWhenTwoPeopleSaveTogether() {
        category("Son môi", "COSMETIC");
        var again = post("/v1/categories", manager, Map.of("name", "SON  MÔI", "industry", "COSMETIC"));
        assertThat(again.status()).isEqualTo(409);
        assertThat(again.body()).containsEntry("code", "NAME_TAKEN");
        var ao = category("Áo", "FASHION");
        assertThat(put("/v1/categories/" + ao, manager, Map.of("name", "son môi")).status()).isEqualTo(409);
        assertThat(put("/v1/categories/" + ao, manager, Map.of("name", "áo")).status()).as("đổi chữ hoa của chính nó").isEqualTo(204);

        var both = List.of(1, 2).stream().map(i -> CompletableFuture.supplyAsync(
                () -> post("/v1/brands", manager, Map.of("name", "Mộc Skin")).status())).toList();
        assertThat(both.stream().map(CompletableFuture::join).toList()).containsExactlyInAnyOrder(201, 409);
        assertThat(only("brands", staff)).containsEntry("name", "Mộc Skin");
    }

    @Test
    void hidingACategoryKeepsItsProducts() {
        var id = category("Áo", "FASHION");
        addShirt(id);
        assertThat(put("/v1/categories/" + id + "/hidden", manager, Map.of("hidden", true)).status()).isEqualTo(204);
        assertThat(only("categories", owner)).containsEntry("hidden", true);
        assertThat(only("products", owner)).containsEntry("categoryId", id.toString());
        assertThat(addProduct(manager, id, variant("X-" + number(), "S", "Đen", null, 1000)).body())
                .as("nhóm đang ẩn thì không thêm hàng mới").containsEntry("code", "CATEGORY_UNUSABLE");
        assertThat(put("/v1/categories/" + id + "/hidden", owner, Map.of("hidden", false)).status()).isEqualTo(204);
        assertThat(only("categories", owner)).containsEntry("hidden", false);
    }

    // ───────── Sản phẩm ─────────

    @Test
    void addsAProductWithSixVariants() {
        var brand = UUID.fromString(post("/v1/brands", manager, Map.of("name", "Bloomie Studio")).text("id"));
        var variants = new ArrayList<Map<String, Object>>();
        for (var color : List.of("Trắng", "Đen")) for (var size : List.of("S", "M", "L"))
            variants.add(variant("ASM-" + number(), size, color, null, 349_000));
        var body = new HashMap<String, Object>(Map.of("name", " Áo sơ mi  Linen ", "categoryId", category("Áo", "FASHION"),
                "brandId", brand, "variants", variants));
        var added = post("/v1/products", manager, body);
        assertThat(added.status()).isEqualTo(201);

        var shirt = only("products", staff);
        assertThat(shirt).containsEntry("id", added.text("id")).containsEntry("name", "Áo sơ mi Linen")
                .containsEntry("brandId", brand.toString()).containsEntry("hidden", false).containsEntry("minStock", 5)
                .containsEntry("available", Map.of());
        assertThat(variantsOf(shirt)).hasSize(6).allSatisfy(v -> {
            assertThat(v).containsEntry("price", 349_000);
            assertThat(v.get("sku")).isNotNull();
            assertThat(v.get("barcode")).isNotNull();
        });
    }

    /** US-PRD-02 AC2: mã vạch đã dùng thì không lưu, báo của hàng nào. */
    @Test
    void refusesATakenBarcode() {
        var ao = category("Áo", "FASHION");
        var barcode = addShirt(ao);
        var other = variant("VHM-" + number(), "S", null, null, 459_000);
        other.put("barcode", " " + barcode + " ");
        var refused = addProduct(manager, ao, other);
        assertThat(refused.status()).isEqualTo(409);
        assertThat(refused.body()).containsEntry("code", "BARCODE_TAKEN").containsEntry("barcode", barcode).containsEntry("usedBy", "Áo sơ mi");
        assertThat(list("products", owner)).hasSize(1);

        var first = variant("A-" + number(), "S", null, null, 1000);
        var second = variant("B-" + number(), "M", null, null, 1000);
        second.put("barcode", first.get("barcode"));
        assertThat(addProduct(manager, ao, first, second).body()).containsEntry("code", "BARCODE_TAKEN")
                .containsEntry("barcode", first.get("barcode")).doesNotContainKey("usedBy");
    }

    @Test
    void refusesATakenSku() {
        var ao = category("Áo", "FASHION");
        var sku = "ASM-" + number();
        assertThat(addProduct(manager, ao, variant(sku, "S", null, null, 1000)).status()).isEqualTo(201);
        var refused = addProduct(manager, ao, variant(sku, "S", null, null, 1000));
        assertThat(refused.status()).isEqualTo(409);
        assertThat(refused.body()).containsEntry("code", "SKU_TAKEN");
        assertThat(addProduct(manager, ao, variant("Z1", "S", null, null, 1000), variant("Z1", "M", null, null, 1000)).body())
                .containsEntry("code", "SKU_TAKEN");
    }

    /** US-PRD-02 AC3 và BR-01, BR-02: giá phải lớn hơn 0đ, mỹ phẩm không có size và màu. */
    @Test
    void refusesVariantsThatDoNotFit() {
        var ao = category("Áo", "FASHION");
        var son = category("Son môi", "COSMETIC");
        assertThat(addProduct(manager, ao, variant("A" + number(), "S", null, null, 0)).status()).isEqualTo(400);
        assertThat(addProduct(manager, ao).status()).as("không có biến thể").isEqualTo(400);
        assertThat(addProduct(manager, son, variant("A" + number(), "S", null, null, 1000)).body()).containsEntry("code", "VARIANT_INVALID");
        assertThat(addProduct(manager, ao, variant("A" + number(), null, null, "50 ml", 1000)).body()).containsEntry("code", "VARIANT_INVALID");
        assertThat(addProduct(manager, ao, variant("A" + number(), "S", "Đen", null, 1000), variant("A" + number(), " s", "ĐEN", null, 1000)).body())
                .as("hai dòng giống nhau").containsEntry("code", "VARIANT_INVALID");
        assertThat(addProduct(manager, ao, variant("A" + number(), "Size rất là dài", null, null, 1000)).body())
                .containsEntry("code", "VARIANT_INVALID").extractingByKey("detail").asString().contains("Size");
        assertThat(list("products", owner)).isEmpty();
        assertThat(addProduct(manager, son, variant("SL" + number(), null, null, "30 ml", 1000), variant("SL" + number(), null, null, "50 ml", 1000)).status())
                .isEqualTo(201);
    }

    /** FR-PRD-05: đổi giá thì ghi giá cũ, giá mới và ai đổi. */
    @Test
    void changesPriceForEveryVariantAndRecordsIt() {
        var ao = category("Áo", "FASHION");
        addShirt(ao);
        var id = UUID.fromString((String) only("products", owner).get("id"));
        var khac = category("Áo khoác", "FASHION");
        assertThat(put("/v1/products/" + id, manager, Map.of("categoryId", khac, "minStock", 7)).status()).isEqualTo(204);
        assertThat(only("products", owner)).containsEntry("minStock", 7).containsEntry("categoryId", khac.toString());
        assertThat(audited(id, "PRICE_CHANGED")).as("không đổi giá thì không ghi").isEmpty();

        assertThat(put("/v1/products/" + id, manager, Map.of("categoryId", khac, "minStock", 7, "price", 329_000)).status()).isEqualTo(204);
        assertThat(variantsOf(only("products", owner))).allSatisfy(v -> assertThat(v).containsEntry("price", 329_000));
        assertThat(audited(id, "PRICE_CHANGED")).singleElement().asString()
                .contains("349000", "329000", userId.toString());
        put("/v1/products/" + id, manager, Map.of("categoryId", khac, "minStock", 7, "price", 329_000));
        assertThat(audited(id, "PRICE_CHANGED")).as("giá như cũ thì không ghi thêm").hasSize(1);
        assertThat(put("/v1/products/" + id, manager, Map.of("categoryId", khac, "minStock", 7, "price", 0)).status()).isEqualTo(400);
    }

    @Test
    void aProductStaysInItsIndustry() {
        addShirt(category("Áo", "FASHION"));
        var id = only("products", owner).get("id");
        assertThat(put("/v1/products/" + id, manager, Map.of("categoryId", category("Son môi", "COSMETIC"), "minStock", 5)).body())
                .containsEntry("code", "CATEGORY_UNUSABLE");
    }

    @Test
    void hidesAndShowsAProduct() {
        addShirt(category("Áo", "FASHION"));
        var id = only("products", owner).get("id");
        assertThat(put("/v1/products/" + id + "/hidden", owner, Map.of("hidden", true)).status()).isEqualTo(204);
        assertThat(only("products", owner)).containsEntry("hidden", true);
        assertThat(put("/v1/products/" + id + "/hidden", manager, Map.of("hidden", false)).status()).isEqualTo(204);
        assertThat(only("products", owner)).containsEntry("hidden", false);
    }

    /** BR-06, BR-21: khả dụng = thực − đang giữ, không tính tester. Ai xem được nơi nào thì thấy số nơi đó. */
    @Test
    void showsAvailableStockOfThePlacesTheCallerMaySee() {
        addShirt(category("Áo", "FASHION"));
        var variant = UUID.fromString((String) variantsOf(only("products", owner)).getFirst().get("id"));
        stock(variant, branch1, "SALE", 10, 3);
        stock(variant, branch1, "TESTER", 2, 0);
        stock(variant, branch2, "SALE", 4, 0);
        assertThat(only("products", owner)).containsEntry("available", Map.of(branch1.toString(), 7, branch2.toString(), 4));
        assertThat(only("products", staff)).containsEntry("available", Map.of(branch1.toString(), 7));
    }

    /** Lô hết hạn không bán được (BR-03). Hạn dùng đúng hôm nay cũng là hết hạn, như lúc nhận hàng (BR-29). */
    @Test
    void expiredLotsAreNotAvailable() {
        addProduct(manager, category("Son môi", "COSMETIC"), variant("SL" + number(), null, null, "3 g", 1000));
        var variant = UUID.fromString((String) variantsOf(only("products", owner)).getFirst().get("id"));
        lot(variant, today, 5);
        lot(variant, today.plusDays(1), 3);
        assertThat(only("products", owner)).containsEntry("available", Map.of(branch1.toString(), 3));
    }

    @Test
    void staffOnlyLooks() {
        var ao = category("Áo", "FASHION");
        addShirt(ao);
        var id = only("products", staff).get("id");
        assertThat(post("/v1/categories", staff, Map.of("name", "Váy", "industry", "FASHION")).status()).isEqualTo(403);
        assertThat(put("/v1/categories/" + ao, staff, Map.of("name", "Váy")).status()).isEqualTo(403);
        assertThat(put("/v1/categories/" + ao + "/hidden", staff, Map.of("hidden", true)).status()).isEqualTo(403);
        assertThat(post("/v1/brands", staff, Map.of("name", "Mộc Skin")).status()).isEqualTo(403);
        assertThat(addProduct(staff, ao, variant("A" + number(), "S", null, null, 1000)).status()).isEqualTo(403);
        assertThat(put("/v1/products/" + id, staff, Map.of("categoryId", ao, "minStock", 5)).status()).isEqualTo(403);
        assertThat(put("/v1/products/" + id + "/hidden", staff, Map.of("hidden", true)).status()).isEqualTo(403);
        assertThat(get("/v1/catalog", null).status()).isEqualTo(401);
    }

    @Test
    void anotherBusinessIsInvisible() {
        var ao = category("Áo", "FASHION");
        var barcode = addShirt(ao);
        var id = only("products", owner).get("id");
        var stranger = token(UUID.randomUUID(), "OWNER", UUID.randomUUID());
        assertThat(list("products", stranger)).isEmpty();
        assertThat(list("categories", stranger)).isEmpty();
        assertThat(put("/v1/products/" + id, stranger, Map.of("categoryId", ao, "minStock", 5)).status()).isEqualTo(404);
        assertThat(put("/v1/products/" + id + "/hidden", stranger, Map.of("hidden", true)).status()).isEqualTo(404);
        assertThat(put("/v1/categories/" + ao, stranger, Map.of("name", "Của tôi")).status()).isEqualTo(404);
        assertThat(put("/v1/categories/" + ao + "/hidden", stranger, Map.of("hidden", true)).status()).isEqualTo(404);
        assertThat(addProduct(stranger, ao, variant("A" + number(), "S", null, null, 1000)).body()).containsEntry("code", "CATEGORY_UNUSABLE");
        var theirs = UUID.fromString(post("/v1/categories", stranger, Map.of("name", "Áo", "industry", "FASHION")).text("id"));
        var copy = variant("A" + number(), "S", null, null, 1000);
        copy.put("barcode", barcode);
        assertThat(addProduct(stranger, theirs, copy).body()).containsEntry("code", "BARCODE_TAKEN")
                .as("không lộ tên hàng của doanh nghiệp khác").doesNotContainValue("Áo sơ mi");
    }

    // ───────── Phụ ─────────

    private UUID category(String name, String industry) {
        return UUID.fromString(post("/v1/categories", manager, Map.of("name", name, "industry", industry)).text("id"));
    }

    /** Thêm "Áo sơ mi" hai size, trả mã vạch của size S. */
    private String addShirt(UUID category) {
        var small = variant("ASM-" + number(), "S", "Trắng", null, 349_000);
        var reply = post("/v1/products", manager, Map.of("name", "Áo sơ mi", "categoryId", category,
                "variants", List.of(small, variant("ASM-" + number(), "M", "Trắng", null, 349_000))));
        assertThat(reply.status()).isEqualTo(201);
        return (String) small.get("barcode");
    }

    @SafeVarargs
    private Reply addProduct(String token, UUID category, Map<String, Object>... variants) {
        return post("/v1/products", token, Map.of("name", "Hàng thử", "categoryId", category, "variants", List.of(variants)));
    }

    private static Map<String, Object> variant(String sku, String size, String color, String volume, long price) {
        var v = new HashMap<String, Object>(Map.of("sku", sku, "barcode", "893" + number(), "price", price));
        if (size != null) v.put("size", size);
        if (color != null) v.put("color", color);
        if (volume != null) v.put("volume", volume);
        return v;
    }

    private static long number() {
        return ThreadLocalRandom.current().nextLong(1_000_000_000L, 10_000_000_000L);
    }

    private void stock(UUID variant, UUID branch, String location, int onHand, int reserved) {
        db.sql("INSERT INTO stock_balance (id, branch_id, variant_id, location, on_hand, reserved) VALUES (?, ?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), branch, variant, location, onHand, reserved).update();
    }

    private void lot(UUID variant, LocalDate expiry, int onHand) {
        var lot = UUID.randomUUID();
        db.sql("INSERT INTO stock_lot (id, variant_id, lot_no, expiry_date) VALUES (?, ?, ?, ?)")
                .params(lot, variant, "L" + number(), expiry).update();
        db.sql("INSERT INTO stock_balance (id, branch_id, variant_id, lot_id, location, on_hand) VALUES (?, ?, ?, ?, 'SALE', ?)")
                .params(UUID.randomUUID(), branch1, variant, lot, onHand).update();
    }

    private List<String> audited(UUID entity, String action) {
        return db.sql("""
                SELECT payload::text FROM outbox
                WHERE type = 'AuditRecorded' AND payload ->> 'entityId' = ? AND payload ->> 'action' = ?""")
                .params(entity.toString(), action).query(String.class).list();
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> list(String part, String token) {
        return (List<Map<String, Object>>) get("/v1/catalog", token).body().get(part);
    }

    private Map<String, Object> only(String part, String token) {
        assertThat(list(part, token)).hasSize(1);
        return list(part, token).getFirst();
    }

    private Map<String, Object> named(String part, String name) {
        return list(part, owner).stream().filter(x -> name.equals(x.get("name"))).findFirst().orElseThrow();
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> rates(Map<String, Object> category) {
        return (List<Map<String, Object>>) category.get("rates");
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> variantsOf(Map<String, Object> product) {
        return (List<Map<String, Object>>) product.get("variants");
    }
}
