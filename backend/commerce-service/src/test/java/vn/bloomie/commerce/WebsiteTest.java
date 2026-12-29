package vn.bloomie.commerce;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;

/** Website cho khách và phần quản trị của nó (FR-WEB-01 → 15, SM-01, SM-13). branch1 là cửa hàng, branch2 là kho tổng. */
class WebsiteTest extends ApiTest {
    private static final List<SimpleMailMessage> MAILS = new CopyOnWriteArrayList<>();
    private static final String PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    private static volatile ShopPlaces.Shop shop;

    @TestConfiguration
    static class Fakes {
        /** Thay cho identity-service. */
        @Bean
        @Primary
        ShopPlaces testPlaces(RestClient.Builder builder, Clock clock) {
            return new ShopPlaces(builder, clock, "http://localhost") {
                @Override
                Shop get() {
                    return shop;
                }
            };
        }

        @Bean
        @Primary
        JavaMailSender testMail() {
            return new JavaMailSenderImpl() {
                @Override
                public void send(SimpleMailMessage... messages) {
                    MAILS.addAll(List.of(messages));
                }
            };
        }
    }

    @Autowired WebChores chores;

    private String keeper;
    private String phone;
    private UUID shirt;
    private String slug;

    @BeforeEach
    void openShop() {
        shop = new ShopPlaces.Shop(store, "Bloomie", 7, 7, List.of(new ShopPlaces.Place(branch1, "Cửa hàng 1", "STORE", "Hà Nội"),
                new ShopPlaces.Place(branch2, "Kho tổng", "WAREHOUSE", "Hà Nội")));
        keeper = token("STAFF", branch2);
        phone = "09" + ThreadLocalRandom.current().nextLong(10_000_000L, 100_000_000L);
        shirt = product("Áo " + UUID.randomUUID(), "FASHION", "size", "M");
        slug = publish(shirt);
        stock(shirt, 5);
    }

    // ───────── Hàng bán ─────────

    @Test
    void onlyPublishedGoodsAreOnTheWebsite() {
        var hidden = product("Quần " + UUID.randomUUID(), "FASHION", "size", "L");
        assertThat(products()).extracting(p -> p.get("slug")).containsExactly(slug);
        assertThat(variants(products().getFirst())).singleElement().satisfies(v -> assertThat(v)
                .containsEntry("size", "M").containsEntry("price", 349_000).containsEntry("left", 5));

        var details = web(Map.of(), List.of());
        assertThat(put("/v1/web-products/" + productOf(hidden), manager, details).body()).as("chưa có ảnh").containsEntry("code", "WEB_PRODUCT_INVALID");
        assertThat(put("/v1/web-products/" + productOf(hidden), staff, details).status()).isEqualTo(403);
        assertThat(put("/v1/web-products/" + productOf(hidden), manager, web(Map.of(), List.of(PIXEL))).status()).isEqualTo(204);
        assertThat(products()).hasSize(2);

        assertThat(post("/v1/web-products/" + productOf(shirt) + "/hide", manager, null).status()).isEqualTo(204);
        assertThat(products()).extracting(p -> p.get("slug")).doesNotContain(slug);
        assertThat(order(1, "COD").body()).containsEntry("code", "SOLD_OUT");
    }

    // ───────── Đơn hàng ─────────

    @Test
    void cashOnDeliveryHoldsGoodsAndLeavesTheWarehouseWithItsCost() {
        var order = order(2, "COD");
        assertThat(order.status()).isEqualTo(201);
        assertThat(order.body()).containsEntry("status", "NEW").containsEntry("subtotal", 698_000).containsEntry("shipping", 0).containsEntry("total", 698_000);
        assertThat(left()).isEqualTo(3);

        var id = id(order);
        assertThat(act(id, "ship", keeper, Map.of("carrier", "GHN", "trackingNo", "G1")).status()).as("chưa đóng gói").isEqualTo(409);
        assertThat(act(id, "pack", owner, null).status()).as("Chủ chỉ xem").isEqualTo(403);
        assertThat(act(id, "pack", staff, null).status()).as("nhân viên cửa hàng khác").isEqualTo(403);
        assertThat(act(id, "pack", keeper, null).status()).isEqualTo(204);
        assertThat(act(id, "ship", keeper, Map.of("carrier", "GHN", "trackingNo", "G1")).status()).isEqualTo(204);
        assertThat(balance()).isEqualTo(List.of(3, 0));
        assertThat(db.sql("SELECT cost_total FROM sales_order_line WHERE order_id = ?").param(id).query(Long.class).single()).isEqualTo(300_000);
        assertThat(act(id, "complete", keeper, null).status()).isEqualTo(204);
        assertThat(act(id, "cancel", keeper, Map.of("reason", "Khách đổi ý")).status()).isEqualTo(409);
        assertThat(lookup(order, phone).body().get("order").toString()).contains("COMPLETED").contains("G1").doesNotContain(userId.toString());
    }

    @Test
    void theLastItemGoesToOneCustomer() {
        assertThat(order(4, "COD").status()).isEqualTo(201);
        var tries = IntStream.range(0, 4).mapToObj(i -> CompletableFuture.supplyAsync(() -> order(1, "COD", "091234567" + i, List.of()))).toList();
        var replies = tries.stream().map(CompletableFuture::join).toList();
        assertThat(replies).extracting(Reply::status).containsOnlyOnce(201);
        assertThat(replies).filteredOn(r -> r.status() != 201).allSatisfy(r -> assertThat(r.body())
                .containsEntry("code", "SOLD_OUT").containsEntry("slug", slug).containsEntry("left", 0));
        assertThat(balance()).isEqualTo(List.of(5, 5));
    }

    @Test
    void pressingTwiceMakesOneOrder() {
        var body = draft(1, "COD", phone, List.of());
        var both = IntStream.range(0, 2).mapToObj(i -> CompletableFuture.supplyAsync(() -> post("/v1/shop/orders", null, body))).toList().stream()
                .map(CompletableFuture::join).toList();
        assertThat(both).extracting(r -> r.text("code")).containsOnly(both.getFirst().text("code"));
        assertThat(left()).isEqualTo(4);
    }

    @Test
    void transferHoldsOnlyWhenTheMoneyArrives() {
        var first = order(5, "TRANSFER");
        assertThat(left()).as("chưa nhận tiền thì chưa giữ").isEqualTo(5);
        assertThat(act(id(first), "pack", keeper, null).status()).isEqualTo(409);
        var second = order(5, "TRANSFER", "0912345678", List.of());
        assertThat(act(id(second), "paid", keeper, Map.of("reference", "FT1")).status()).isEqualTo(204);
        assertThat(act(id(first), "paid", keeper, Map.of()).status()).isEqualTo(204);

        var late = managed(id(first));
        assertThat(late).containsEntry("status", "CANCELLED").containsEntry("refundDue", true);
        assertThat(late.get("soldOut")).isNotNull();
        assertThat(managed(id(second))).containsEntry("status", "PACKING").containsEntry("refundDue", false);
        assertThat(act(id(first), "refund", keeper, Map.of("reference", "FT2")).status()).isEqualTo(204);
        assertThat(managed(id(first))).containsEntry("refundDue", false).containsEntry("refundReference", "FT2");
        assertThat(act(id(first), "refund", keeper, Map.of("reference", "FT3")).status()).as("chỉ hoàn một lần").isEqualTo(409);
    }

    @Test
    void failedDeliveryPutsOnlyGoodItemsBack() {
        var order = order(3, "COD");
        var id = id(order);
        act(id, "pack", keeper, null);
        act(id, "ship", keeper, Map.of("carrier", "GHN", "trackingNo", "G1"));
        assertThat(act(id, "fail", keeper, null).status()).isEqualTo(204);
        assertThat(balance()).as("hàng còn trên đường").isEqualTo(List.of(2, 0));
        var line = items(managed(id)).getFirst().get("id");
        assertThat(act(id, "restock", keeper, Map.of("lines", List.of(Map.of("lineId", line, "good", 4)))).status()).isEqualTo(422);
        assertThat(act(id, "restock", keeper, Map.of("lines", List.of(Map.of("lineId", line, "good", 2)), "note", "Một áo rách")).status()).isEqualTo(204);
        assertThat(balance()).isEqualTo(List.of(4, 0));
        assertThat(db.sql("SELECT sum(qty_left) FROM cost_layer WHERE variant_id = ?").param(shirt).query(Integer.class).single()).isEqualTo(4);
        assertThat(act(id, "restock", keeper, Map.of("lines", List.of())).status()).isEqualTo(409);
    }

    @Test
    void settingsDecideFeesAndClosing() {
        var open = new HashMap<String, Object>(Map.of("capitalFee", 15_000, "otherFee", 40_000, "freeFrom", 1_000_000, "nationwide", false,
                "cod", true, "transfer", false, "replyHours", 24));
        assertThat(put("/v1/web-settings", manager, open).status()).as("Quản lý chỉ xem").isEqualTo(403);
        assertThat(put("/v1/web-settings", owner, open).status()).isEqualTo(204);
        assertThat(order(1, "COD").body()).containsEntry("shipping", 15_000).containsEntry("total", 364_000);
        assertThat(order(1, "TRANSFER").body()).containsEntry("code", "PAYMENT_OFF");
        var far = draft(1, "COD", phone, List.of());
        far.put("receiver", receiver(phone, "Đà Nẵng"));
        assertThat(post("/v1/shop/orders", null, far).body()).containsEntry("code", "AREA_OFF");

        var seen = draft(1, "COD", phone, List.of());
        seen.put("total", 369_000);
        assertThat(post("/v1/shop/orders", null, seen).body()).as("phí giao vừa đổi so với màn khách đang mở").containsEntry("code", "PRICE_CHANGED");

        open.put("reopenAt", Instant.now().plus(Duration.ofHours(3)).toString());
        assertThat(put("/v1/web-settings", owner, open).status()).isEqualTo(204);
        assertThat(order(1, "COD").body()).containsEntry("code", "SHOP_CLOSED");
    }

    // ───────── Mã giảm giá ─────────

    @Test
    void promosNeedTheMinimumAndWorkOncePerPhone() {
        assertThat(post("/v1/promos", manager, promo("GIAM10", 10, null, 500_000)).status()).as("chỉ Chủ đặt mã").isEqualTo(403);
        assertThat(post("/v1/promos", owner, promo("giam10", 10, null, 500_000)).status()).isEqualTo(201);
        assertThat(post("/v1/promos", owner, promo("GIAM10", 5, null, 0)).body()).containsEntry("code", "PROMO_TAKEN");
        assertThat(post("/v1/shop/promos/check", null, Map.of("code", " giam10 ")).body()).containsEntry("label", "giảm 10%").containsEntry("minOrder", 500_000);
        assertThat(list(get2("/v1/shop/site", null), "promos")).as("mã đang chạy hiện sẵn ở giỏ hàng").singleElement().satisfies(p ->
                assertThat((Map<?, ?>) p).extracting("code").isEqualTo("GIAM10"));
        assertThat(post("/v1/shop/promos/check", null, Map.of("code", "KHONGCO")).body()).containsEntry("code", "PROMO_REFUSED");

        assertThat(order(1, "COD", phone, List.of("GIAM10")).body()).as("chưa đủ mức").containsEntry("discount", 0).containsEntry("codes", List.of());
        var used = order(2, "COD", phone, List.of("GIAM10"));
        assertThat(used.body()).containsEntry("discount", 69_800).containsEntry("total", 628_200).containsEntry("min", 500_000);
        assertThat(list(get2("/v1/shop/site", null), "popular")).as("món vừa bán vào khối Đang được mua nhiều").hasSize(1);
        assertThat(order(2, "COD", phone, List.of("GIAM10")).body()).containsEntry("code", "PROMO_REFUSED").containsEntry("promo", "GIAM10");

        assertThat(post("/v1/shop/orders/" + used.text("code") + "/cancel", null, Map.of("phone", phone, "reason", "Đặt nhầm")).body())
                .containsEntry("status", "CANCELLED");
        assertThat(order(2, "COD", phone, List.of("GIAM10")).body()).as("hủy thì trả lượt").containsEntry("discount", 69_800);
    }

    // ───────── Xem đơn của ai ─────────

    @Test
    void aPhoneNumberAloneShowsNothing() {
        var order = order(1, "COD");
        var thief = signUp("trom");
        assertThat(put2("/v1/shop/me", thief, Map.of("phone", phone)).status()).isEqualTo(200);
        assertThat(list(get2("/v1/shop/me", thief), "orders")).as("gõ số người khác không thấy đơn của họ").isEmpty();
        assertThat(customer(HttpMethod.POST, "/v1/shop/orders/lookup", thief, Map.of("code", order.text("code"))).status()).isEqualTo(404);

        var mine = signUp("chu-don");
        assertThat(customer(HttpMethod.POST, "/v1/shop/orders/lookup", mine, Map.of("code", order.text("code"), "phone", phone)).status()).isEqualTo(200);
        assertThat(list(get2("/v1/shop/me", mine), "orders")).as("đọc đúng mã và số thì đơn vào tài khoản").hasSize(1);
        assertThat(customer(HttpMethod.POST, "/v1/shop/orders/" + order.text("code") + "/cancel", mine, Map.of()).body()).containsEntry("status", "CANCELLED");
    }

    @Test
    void guessingAnOrderStopsAfterTenTries() {
        var order = order(1, "COD");
        for (var i = 0; i < 10; i++) assertThat(lookup(order, "098765432" + i).status()).isEqualTo(404);
        assertThat(lookup(order, phone).status()).as("hết lượt thì đúng cũng phải chờ").isEqualTo(429);
    }

    // ───────── Tài khoản ─────────

    @Test
    void accountsNeedTheCodeFromTheEmail() {
        var email = "khach-" + UUID.randomUUID() + "@example.com";
        assertThat(post("/v1/shop/auth/sign-up", null, Map.of("name", "Mai Lan", "email", email, "password", "matkhau-thu-1")).status()).isEqualTo(200);
        assertThat(signIn(email, "matkhau-thu-1").status()).as("chưa xác nhận").isEqualTo(401);
        var code = code(email);
        var wrong = code.equals("000000") ? "111111" : "000000";
        assertThat(confirm(email, wrong).body()).containsEntry("code", "CODE_WRONG").containsEntry("left", 2);
        confirm(email, wrong);
        assertThat(confirm(email, wrong).body()).containsEntry("code", "CODE_EXPIRED");
        assertThat(confirm(email, code).body()).as("sai 3 lần thì mã bỏ").containsEntry("code", "CODE_EXPIRED");

        post("/v1/shop/auth/sign-up", null, Map.of("name", "Mai Lan", "email", email, "password", "matkhau-thu-2"));
        var session = confirm(email, code(email));
        assertThat(session.status()).isEqualTo(200);
        assertThat(db.sql("SELECT count(*) FROM web_session WHERE token_hash = ?").param(session.text("token")).query(Integer.class).single())
                .as("DB không giữ mã phiên").isZero();
        assertThat(signIn(email.toUpperCase(java.util.Locale.ROOT), "matkhau-thu-2").status()).isEqualTo(200);
        assertThat(post("/v1/shop/auth/sign-up", null, Map.of("name", "Ai", "email", email, "password", "matkhau-thu-3")).body())
                .containsEntry("code", "EMAIL_TAKEN");
    }

    @Test
    void fiveWrongPasswordsLockTheAccountAndResetOpensIt() {
        var email = "khoa-" + UUID.randomUUID() + "@example.com";
        var old = signUp(email, "matkhau-thu-1");
        for (var i = 0; i < 4; i++) assertThat(signIn(email, "sai").body()).doesNotContainKey("until");
        assertThat(signIn(email, "sai").body()).containsKey("until");
        assertThat(signIn(email, "matkhau-thu-1").status()).isEqualTo(429);

        assertThat(post("/v1/shop/auth/code", null, Map.of("email", email)).body()).containsKey("expiresAt");
        assertThat(post("/v1/shop/auth/code", null, Map.of("email", "khong-co-" + email)).body()).as("không lộ email nào có tài khoản").containsKey("expiresAt");
        var code = code(email);
        assertThat(post("/v1/shop/auth/code/check", null, Map.of("email", email, "code", code)).status()).isEqualTo(204);
        assertThat(post("/v1/shop/auth/reset", null, Map.of("email", email, "code", code, "password", "matkhau-thu-9")).status()).isEqualTo(200);
        assertThat(get2("/v1/shop/me", old).status()).as("phiên cũ hết hiệu lực").isEqualTo(401);
        assertThat(signIn(email, "matkhau-thu-9").status()).isEqualTo(200);
    }

    @Test
    void customersKeepAddressesAndFavoritesAndCanLeave() {
        var token = signUp("ho-so");
        var change = Map.of("phone", "0912 345 678", "size", "M", "news", true, "favorites", List.of(slug, "khong-co"), "addresses", List.of(
                address("Nhà", false), address("Công ty", true)));
        assertThat(put2("/v1/shop/me", token, change).status()).isEqualTo(200);
        var profile = map(get2("/v1/shop/me", token).body().get("profile"));
        assertThat(profile).containsEntry("phone", "0912345678").containsEntry("size", "M").containsEntry("news", true).containsEntry("favorites", List.of(slug));
        assertThat(list(profile, "addresses")).extracting(a -> a.get("name") + "/" + a.get("isDefault")).containsExactly("Công ty/true", "Nhà/false");

        customer(HttpMethod.POST, "/v1/shop/orders", token, draft(1, "COD", phone, List.of()));
        assertThat(customer(HttpMethod.DELETE, "/v1/shop/me", token, null).body()).containsEntry("code", "ACCOUNT_BUSY");
        var id = UUID.fromString((String) list(get2("/v1/shop/me", token), "orders").getFirst().get("id"));
        act(id, "cancel", keeper, Map.of("reason", "Hết hàng"));
        assertThat(customer(HttpMethod.DELETE, "/v1/shop/me", token, null).status()).isEqualTo(204);
        assertThat(get2("/v1/shop/me", token).status()).isEqualTo(401);
        assertThat(managed(id)).as("đơn vẫn còn để đối soát").containsEntry("status", "CANCELLED");
    }

    // ───────── Đổi trả ─────────

    @Test
    void aRefundGoesFromRequestToMoney() {
        var order = delivered(2);
        assertThat(sendReturn(order, "REFUND", "DEFECT", Map.of("line", 0, "qty", 1), List.of(), bank()).body()).containsEntry("code", "PHOTO_REQUIRED");
        var ticket = sendReturn(order, "REFUND", "DEFECT", Map.of("line", 0, "qty", 1), List.of(PIXEL), bank());
        assertThat(ticket.status()).isEqualTo(201);
        assertThat(ticket.body()).containsEntry("amount", 349_000).containsEntry("status", "PENDING");
        assertThat(map(ticket.body().get("bank"))).as("chỉ trả 4 số cuối").containsEntry("account", "3456");
        assertThat(sendReturn(order, "REFUND", "NOT_FIT", Map.of("line", 0, "qty", 2), List.of(), bank()).body()).containsEntry("code", "RETURN_TAKEN");

        var id = id(ticket);
        assertThat(handle(id, "approve", staff, null).status()).as("nhân viên không duyệt").isEqualTo(403);
        assertThat(handle(id, "ask", manager, Map.of("text", "Chụp rõ chỗ rách")).status()).isEqualTo(204);
        assertThat(handle(id, "approve", manager, null).status()).as("đang chờ khách trả lời").isEqualTo(409);
        assertThat(post("/v1/shop/returns/" + ticket.text("code") + "/photos", null, Map.of("phone", phone, "photos", List.of(PIXEL))).body())
                .containsEntry("status", "PENDING");
        assertThat(handle(id, "approve", manager, null).status()).isEqualTo(204);
        assertThat(handle(id, "receive", staff, Map.of("branchId", branch1)).status()).isEqualTo(204);
        assertThat(post("/v1/shop/returns/" + ticket.text("code") + "/cancel", null, Map.of("phone", phone)).body()).as("hàng tới rồi thì không rút")
                .containsEntry("status", "INSPECTING");
        var line = list(ticket.body(), "items").getFirst().get("id");
        assertThat(handle(id, "inspect", staff, Map.of("asDescribed", true, "lines", List.of(Map.of("lineId", line, "destination", "SALEABLE")))).status())
                .isEqualTo(204);
        assertThat(db.sql("SELECT on_hand FROM stock_balance WHERE variant_id = ? AND branch_id = ?").params(shirt, branch1).query(Integer.class).single())
                .as("nhận ở đâu cộng tồn ở đó").isEqualTo(1);

        assertThat(map(returned(staff, id).get("bank"))).containsEntry("account", "3456");
        assertThat(map(returned(manager, id).get("bank"))).containsEntry("account", "0123456");
        assertThat(handle(id, "refund", staff, Map.of("reference", "FT1")).status()).isEqualTo(403);
        assertThat(handle(id, "bank-wrong", manager, null).status()).isEqualTo(204);
        assertThat(handle(id, "refund", manager, Map.of("reference", "FT1")).status()).as("chờ khách sửa tài khoản").isEqualTo(409);
        assertThat(put("/v1/shop/returns/" + ticket.text("code") + "/bank", null, Map.of("phone", phone, "bank", bank())).status()).isEqualTo(200);
        assertThat(handle(id, "refund", manager, Map.of("reference", "FT1")).status()).isEqualTo(204);
        assertThat(returned(owner, id)).containsEntry("status", "DONE").containsEntry("reference", "FT1");
    }

    @Test
    void droppingUnderThePromoMinimumCostsTheDiscount() {
        post("/v1/promos", owner, promo("BOT50", null, 50_000, 500_000));
        var order = delivered(2, List.of("BOT50"));
        assertThat(order.body()).containsEntry("total", 648_000);
        assertThat(sendReturn(order, "REFUND", "CHANGE_MIND", Map.of("line", 0, "qty", 1), List.of(), bank()).body())
                .as("648.000 đã trả trừ 349.000 giữ lại").containsEntry("amount", 299_000);
    }

    @Test
    void anExchangeHoldsTheNewItemAndLateOnesClose() {
        var cream = product("Kem " + UUID.randomUUID(), "COSMETIC", "volume", "50 ml");
        var other = publish(cream);
        stock(cream, 2);
        var order = delivered(1);
        var to = Map.of("line", 0, "qty", 1, "to", Map.of("slug", other, "variant", "50 ml"));
        var ticket = sendReturn(order, "EXCHANGE", "NOT_FIT", to, List.of(), null);
        assertThat(ticket.body()).containsEntry("amount", 0).containsEntry("status", "PENDING");
        assertThat(held(cream)).isEqualTo(1);

        handle(id(ticket), "approve", manager, null);
        db.sql("UPDATE web_event SET at = at - interval '8 days' WHERE ref_id = ?").param(id(ticket)).update();
        chores.tidyUp();
        assertThat(returned(manager, id(ticket))).containsEntry("status", "CANCELLED");
        assertThat(held(cream)).as("trả lại hàng đã giữ").isZero();

        var again = sendReturn(order, "EXCHANGE", "NOT_FIT", to, List.of(), null);
        handle(id(again), "approve", manager, null);
        handle(id(again), "receive", staff, Map.of("branchId", branch1));
        var line = list(again.body(), "items").getFirst().get("id");
        assertThat(handle(id(again), "inspect", staff, Map.of("asDescribed", true, "lines", List.of(Map.of("lineId", line, "destination", "HOLD")))).status())
                .isEqualTo(204);
        assertThat(returned(manager, id(again))).containsEntry("status", "DONE");
        assertThat(db.sql("SELECT sum(on_hand) FROM stock_balance WHERE variant_id = ?").param(cream).query(Integer.class).single()).isEqualTo(1);
    }

    @Test
    void returnsStopAfterSevenDays() {
        var order = delivered(1);
        db.sql("UPDATE web_event SET at = at - interval '9 days' WHERE ref_id = ?").param(id(order)).update();
        assertThat(sendReturn(order, "REFUND", "CHANGE_MIND", Map.of("line", 0, "qty", 1), List.of(), bank()).body()).containsEntry("code", "RETURN_LATE");
    }

    // ───────── Đánh giá, lịch hẹn, báo có hàng ─────────

    @Test
    void buyersReviewOnceAndManagersModerate() {
        var order = delivered(1);
        var path = "/v1/shop/orders/" + order.text("code") + "/reviews";
        var body = Map.of("phone", phone, "name", "Mai Lan", "reviews", List.of(Map.of("line", 0, "stars", 5, "text", "Vải mát", "photos", List.of(PIXEL))));
        assertThat(post(path, null, body).body()).containsEntry("sent", 1);
        assertThat(post(path, null, body).body()).containsEntry("sent", 0);
        var shown = list(products().getFirst(), "reviews");
        assertThat(shown).singleElement().satisfies(r -> assertThat(r).containsEntry("name", "Mai Lan").containsEntry("stars", 5));
        assertThat(http.getForEntity("/v1/shop/photos/" + ((List<?>) shown.getFirst().get("photos")).getFirst(), byte[].class).getHeaders().getContentType())
                .hasToString("image/png");

        assertThat(get("/v1/web-reviews", staff).status()).isEqualTo(403);
        var id = rows("/v1/web-reviews", manager).getFirst().get("id");
        assertThat(put("/v1/web-reviews/" + id + "/reply", manager, Map.of("text", "Cảm ơn bạn")).status()).isEqualTo(204);
        assertThat(list(products().getFirst(), "reviews").getFirst()).containsEntry("reply", "Cảm ơn bạn");
        assertThat(post("/v1/web-reviews/" + id + "/hide", manager, Map.of("text", "Có số điện thoại")).status()).isEqualTo(204);
        assertThat(list(products().getFirst(), "reviews")).isEmpty();
        assertThat(rows("/v1/web-reviews", owner).getFirst()).containsEntry("hiddenReason", "Có số điện thoại");
    }

    @Test
    void bookingsFollowTheSeatsOfEachStore() {
        var day = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusDays(2);
        assertThat(book(day, "15:00", null).status()).isEqualTo(201);
        assertThat(book(day, "15:00", null).body()).as("mặc định mỗi giờ một khách").containsEntry("code", "SLOT_FULL");
        assertThat(put("/v1/booking-seats/" + branch1, manager, Map.of("seats", List.of(Map.of("time", "15:00", "seats", 2)))).status()).isEqualTo(204);
        assertThat(put("/v1/booking-seats/" + branch1, staff, Map.of("seats", List.of())).status()).isEqualTo(403);
        var token = signUp("lich-hen");
        var mine = book(day, "15:00", token);
        assertThat(mine.status()).isEqualTo(201);
        assertThat(book(day.plusDays(9), "15:00", null).body()).as("xa quá 6 ngày").containsEntry("code", "SLOT_FULL");

        assertThat(post("/v1/booking-blocks", manager, Map.of("store", branch1, "day", day.toString(), "from", "09:00", "to", "11:00", "reason", "Họp")).status())
                .isEqualTo(201);
        assertThat(list(map(get("/v1/shop/stores/" + branch1 + "/slots", null).body()), day.toString()).toString()).contains("09:00").contains("15:00")
                .doesNotContain("16:00");
        assertThat(customer(HttpMethod.POST, "/v1/shop/bookings/" + mine.text("id") + "/move", token, Map.of("date", day.toString(), "time", "10:00")).body())
                .containsEntry("code", "SLOT_FULL");
        assertThat(customer(HttpMethod.POST, "/v1/shop/bookings/" + mine.text("id") + "/move", token, Map.of("date", day.toString(), "time", "16:00")).body())
                .containsEntry("time", "16:00:00");
        assertThat(customer(HttpMethod.POST, "/v1/shop/bookings/" + mine.text("id") + "/cancel", signUp("khac"), null).status()).isEqualTo(404);

        assertThat(put("/v1/bookings/" + mine.text("id") + "/assignee", manager, Map.of("personId", userId, "name", "Vy")).status()).isEqualTo(204);
        assertThat(post("/v1/bookings/" + mine.text("id") + "/no-show", manager, null).body()).containsEntry("code", "BOOKING_AHEAD");
        assertThat(list(get("/v1/bookings?store=" + branch1, staff), "bookings")).hasSize(2).anySatisfy(b -> assertThat(b).containsEntry("assigneeName", "Vy"));
        db.sql("UPDATE booking SET starts_at = now() + interval '1 hour' WHERE id = ?").param(UUID.fromString(mine.text("id"))).update();
        assertThat(customer(HttpMethod.POST, "/v1/shop/bookings/" + mine.text("id") + "/cancel", token, null).body()).containsEntry("code", "BOOKING_LATE");
    }

    @Test
    void customersHearWhenAnItemIsBack() {
        var email = "bao-" + UUID.randomUUID() + "@example.com";
        order(5, "COD");
        assertThat(post("/v1/shop/restock", null, Map.of("slug", slug, "variant", "M", "email", email)).status()).isEqualTo(204);
        post("/v1/shop/restock", null, Map.of("slug", slug, "variant", "M", "email", email));
        chores.tellBackInStock();
        assertThat(mails(email)).isEmpty();
        db.sql("UPDATE stock_balance SET on_hand = 9 WHERE variant_id = ?").param(shirt).update();
        chores.tellBackInStock();
        chores.tellBackInStock();
        assertThat(mails(email)).singleElement().satisfies(m -> assertThat(m.getText()).contains("/products/" + slug));
    }

    // ───────── Cách gọi ─────────

    private String publish(UUID variant) {
        var id = productOf(variant);
        assertThat(put("/v1/web-products/" + id, manager, web(Map.of("art", "ao"), List.of())).status()).isEqualTo(204);
        return db.sql("SELECT web_slug FROM product WHERE id = ?").param(id).query(String.class).single();
    }

    private static Map<String, Object> web(Map<String, Object> details, List<String> photos) {
        return Map.of("description", "Vải mềm.", "details", details, "isNew", false, "reviewsOn", true, "online", true, "photos", photos);
    }

    private UUID productOf(UUID variant) {
        return db.sql("SELECT product_id FROM product_variant WHERE id = ?").param(variant).query(UUID.class).single();
    }

    /** Hàng trong kho tổng, giá vốn 150.000đ. */
    private void stock(UUID variant, int count) {
        var cosmetic = db.sql("SELECT c.industry = 'COSMETIC' FROM product_variant v JOIN product p ON p.id = v.product_id JOIN category c ON c.id = p.category_id WHERE v.id = ?")
                .param(variant).query(Boolean.class).single();
        var lot = cosmetic ? UUID.randomUUID() : null;
        if (cosmetic) {
            db.sql("INSERT INTO stock_lot (id, variant_id, lot_no, expiry_date) VALUES (?, ?, 'L1', current_date + 400)").params(lot, variant).update();
        }
        var values = new ArrayList<Object>(java.util.Arrays.asList(UUID.randomUUID(), branch2, variant, lot, count));
        db.sql("INSERT INTO stock_balance (id, branch_id, variant_id, lot_id, location, on_hand) VALUES (?, ?, ?, ?, 'SALE', ?)").params(values).update();
        values.set(0, UUID.randomUUID());
        values.add(count);
        db.sql("INSERT INTO cost_layer (id, branch_id, variant_id, lot_id, unit_cost, qty_in, qty_left, received_at) VALUES (?, ?, ?, ?, 150000, ?, ?, now())")
                .params(values).update();
    }

    private Map<String, Object> draft(int qty, String payment, String phone, List<String> codes) {
        return new HashMap<>(Map.of("requestId", UUID.randomUUID(), "lines", List.of(Map.of("slug", slug, "variant", "M", "qty", qty)), "codes", codes,
                "payment", payment, "receiver", receiver(phone, "Hà Nội")));
    }

    private static Map<String, Object> receiver(String phone, String province) {
        return Map.of("name", "Mai Lan", "phone", phone, "province", province, "ward", "Phường Mẫu", "street", "Số 1");
    }

    private static Map<String, Object> address(String name, boolean main) {
        return Map.of("name", name, "phone", "0912345678", "province", "Hà Nội", "ward", "Phường Mẫu", "street", "Số 1", "isDefault", main);
    }

    private static Map<String, Object> bank() {
        return Map.of("name", "Ngân hàng mẫu", "account", "0123 456", "owner", "MAI LAN");
    }

    private static Map<String, Object> promo(String code, Integer percent, Integer amount, int min) {
        var promo = new HashMap<String, Object>(Map.of("code", code, "kind", "DISCOUNT", "minOrder", min, "startsAt", Instant.now().minusSeconds(60).toString(),
                "endsAt", Instant.now().plus(Duration.ofDays(9)).toString()));
        promo.put("percent", percent);
        promo.put("amount", amount);
        return promo;
    }

    private Reply order(int qty, String payment) {
        return order(qty, payment, phone, List.of());
    }

    private Reply order(int qty, String payment, String phone, List<String> codes) {
        return post("/v1/shop/orders", null, draft(qty, payment, phone, codes));
    }

    private Reply delivered(int qty) {
        return delivered(qty, List.of());
    }

    private Reply delivered(int qty, List<String> codes) {
        var order = order(qty, "COD", phone, codes);
        act(id(order), "pack", keeper, null);
        act(id(order), "ship", keeper, Map.of("carrier", "GHN", "trackingNo", "G1"));
        assertThat(act(id(order), "complete", keeper, null).status()).isEqualTo(204);
        return order;
    }

    private Reply sendReturn(Reply order, String kind, String reason, Map<String, Object> item, List<String> photos, Map<String, Object> bank) {
        var body = new HashMap<String, Object>(Map.of("phone", phone, "order", order.text("code"), "kind", kind, "reason", reason, "items", List.of(item),
                "photos", photos, "way", "STORE"));
        body.put("bank", bank);
        return post("/v1/shop/returns", null, body);
    }

    private Reply lookup(Reply order, String phone) {
        return post("/v1/shop/orders/lookup", null, Map.of("code", order.text("code"), "phone", phone));
    }

    private Reply act(UUID id, String action, String token, Object body) {
        return post("/v1/web-orders/" + id + "/" + action, token, body);
    }

    private Reply handle(UUID id, String action, String token, Object body) {
        return post("/v1/web-returns/" + id + "/" + action, token, body);
    }

    private Reply book(LocalDate day, String time, String token) {
        var phone = "09" + ThreadLocalRandom.current().nextLong(10_000_000L, 100_000_000L);
        return customer(HttpMethod.POST, "/v1/shop/bookings", token, Map.of("store", branch1, "kind", "SKIN", "date", day.toString(), "time", time,
                "name", "Mai Lan", "phone", phone));
    }

    private Map<String, Object> managed(UUID id) {
        return list(get("/v1/web-orders", keeper), "orders").stream().filter(o -> o.get("id").equals(id.toString())).findFirst().orElseThrow();
    }

    private Map<String, Object> returned(String token, UUID id) {
        return rows("/v1/web-returns", token).stream().filter(t -> t.get("id").equals(id.toString())).findFirst().orElseThrow();
    }

    private List<Map<String, Object>> products() {
        return rows("/v1/shop/products", null);
    }

    private static List<Map<String, Object>> variants(Map<String, Object> product) {
        return list(product, "variants");
    }

    private static List<Map<String, Object>> items(Map<String, Object> order) {
        return list(order, "items");
    }

    private int left() {
        return (int) variants(products().getFirst()).getFirst().get("left");
    }

    /** Thực và giữ ở kho tổng. */
    private List<Integer> balance() {
        return db.sql("SELECT on_hand, reserved FROM stock_balance WHERE variant_id = ? AND branch_id = ?").params(shirt, branch2)
                .query((row, n) -> List.of(row.getInt(1), row.getInt(2))).single();
    }

    private int held(UUID variant) {
        return db.sql("SELECT sum(reserved) FROM stock_balance WHERE variant_id = ?").param(variant).query(Integer.class).single();
    }

    private String signUp(String name) {
        return signUp(name + "-" + UUID.randomUUID() + "@example.com", "matkhau-thu-1");
    }

    private String signUp(String email, String password) {
        post("/v1/shop/auth/sign-up", null, Map.of("name", "Mai Lan", "email", email, "password", password));
        return confirm(email, code(email)).text("token");
    }

    private Reply signIn(String email, String password) {
        return post("/v1/shop/auth/sign-in", null, Map.of("email", email, "password", password));
    }

    private Reply confirm(String email, String code) {
        return post("/v1/shop/auth/sign-up/confirm", null, Map.of("email", email, "code", code));
    }

    /** Email gửi ở luồng khác nên chờ một chút. */
    private static String code(String email) {
        var until = System.nanoTime() + Duration.ofSeconds(5).toNanos();
        while (System.nanoTime() < until) {
            var mails = mails(email);
            if (!mails.isEmpty()) {
                MAILS.removeAll(mails);
                return mails.getLast().getText().replaceAll("(?s).*?(\\d{6}).*", "$1");
            }
            Thread.onSpinWait();
        }
        throw new AssertionError("Không thấy email gửi tới " + email);
    }

    private static List<SimpleMailMessage> mails(String to) {
        return MAILS.stream().filter(m -> List.of(m.getTo()).contains(to)).toList();
    }

    private Reply get2(String path, String customer) {
        return customer(HttpMethod.GET, path, customer, null);
    }

    private Reply put2(String path, String customer, Object body) {
        return customer(HttpMethod.PUT, path, customer, body);
    }

    @SuppressWarnings("unchecked")
    private Reply customer(HttpMethod method, String path, String customer, Object body) {
        var headers = new HttpHeaders();
        if (customer != null) headers.set("X-Customer-Token", customer);
        var response = http.exchange(path, method, new HttpEntity<>(body, headers), Map.class);
        return new Reply(response.getStatusCode().value(), response.getBody());
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> rows(String path, String token) {
        var headers = new HttpHeaders();
        if (token != null) headers.setBearerAuth(token);
        return http.exchange(path, HttpMethod.GET, new HttpEntity<>(headers), List.class).getBody();
    }

    private static UUID id(Reply reply) {
        return UUID.fromString(reply.text("id"));
    }

    private static List<Map<String, Object>> list(Reply reply, String field) {
        return list(reply.body(), field);
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> list(Map<String, Object> body, String field) {
        return (List<Map<String, Object>>) body.get(field);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> map(Object value) {
        return (Map<String, Object>) value;
    }
}
