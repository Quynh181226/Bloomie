package vn.bloomie.commerce;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.commerce.Products.NewVariant;
import vn.bloomie.commerce.Stock.Line;
import vn.bloomie.commerce.WebOrders.Payment;
import vn.bloomie.commerce.WebReturns.Bank;
import vn.bloomie.commerce.WebReturns.Destination;
import vn.bloomie.commerce.WebReturns.Kind;
import vn.bloomie.commerce.WebReturns.Reason;
import vn.bloomie.commerce.WebReturns.Way;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;
import vn.bloomie.security.TokenUse;

/**
 * WEBSITE GIẢ để chạy thử, chỉ có khi bật profile `demo`: 102 món đang bán, tài khoản mailan@example.com và đơn, phiếu đổi trả ở đủ
 * trạng thái. Giống dữ liệu mẫu của website ở frontend/src/mocks. Đơn đi qua đúng các bước thật nên tồn và giá vốn luôn khớp.
 */
@Component
@Order(2)
@Profile("demo")
class DemoWebsite implements ApplicationRunner {
    private record Demo(List<String> categories, List<DemoProduct> products) {}

    /** @param category trống là món đã có trong demo-catalog.json, chỉ thêm phần cho website */
    private record DemoProduct(String name, String category, String brand, Long price, Long was, boolean isNew, String description,
                               JsonNode details, List<JsonNode> reviews, List<DemoVariant> variants) {}

    private record DemoVariant(String sku, String barcode, String size, String color, String volume, boolean soldOut) {}

    private static final String WAREHOUSE = "Kho tổng";
    private static final List<String> STORES = List.of("Cửa hàng 1", "Cửa hàng 2", "Cửa hàng 3");
    private static final String LAN = "0934000512";
    private static final String LAN_EMAIL = "mailan@example.com";
    private static final int STOCK = 12;

    private final JdbcClient db;
    private final Categories categories;
    private final Products products;
    private final Stock stock;
    private final ShopPlaces places;
    private final WebCatalog catalog;
    private final WebOrders orders;
    private final WebReturns returns;
    private final WebReviews reviews;
    private final Promos promos;
    private final Bookings bookings;
    private final ObjectMapper json;
    private final Clock clock;
    private final String password;

    DemoWebsite(JdbcClient db, Categories categories, Products products, Stock stock, ShopPlaces places, WebCatalog catalog, WebOrders orders,
                WebReturns returns, WebReviews reviews, Promos promos, Bookings bookings, ObjectMapper json, Clock clock,
                @Value("${DEMO_PASSWORD}") String password) {
        this.db = db;
        this.categories = categories;
        this.products = products;
        this.stock = stock;
        this.places = places;
        this.catalog = catalog;
        this.orders = orders;
        this.returns = returns;
        this.reviews = reviews;
        this.promos = promos;
        this.bookings = bookings;
        this.json = json;
        this.clock = clock;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        // Đã có món nào lên website thì không đụng vào.
        if (db.sql("SELECT EXISTS (SELECT FROM product WHERE web_slug IS NOT NULL)").query(Boolean.class).single()) return;
        var all = new ArrayList<ShopPlaces.Place>();
        STORES.forEach(name -> all.add(new ShopPlaces.Place(id(name), name, "STORE", null)));
        all.add(new ShopPlaces.Place(id(WAREHOUSE), WAREHOUSE, "WAREHOUSE", null));
        places.remember(new ShopPlaces.Shop(id("Bloomie"), "Bloomie", 7, 7, all));

        var owner = new Caller(id("user NV001"), TokenUse.USER, Map.of(Role.OWNER, Set.of()), null, null, null, null, id("Bloomie"));
        var manager = new Caller(id("user NV002"), TokenUse.USER,
                Map.of(Role.MANAGER, all.stream().map(ShopPlaces.Place::id).collect(Collectors.toSet())), null, null, null, null, id("Bloomie"));
        products(owner);
        var now = clock.instant();
        promos.add(owner, new Promos.Details("BLOOM50", Promos.Kind.DISCOUNT, null, 50_000L, 500_000, List.of(), now, now.plus(java.time.Duration.ofDays(90)), 200));
        promos.add(owner, new Promos.Details("FREESHIP", Promos.Kind.FREESHIP, null, null, 0, List.of(), now, now.plus(java.time.Duration.ofDays(90)), null));
        orders(manager);
        account();
        appointments(manager);
    }

    private void products(Caller owner) throws IOException {
        Demo demo;
        try (var file = new ClassPathResource("demo-website.json").getInputStream()) {
            demo = json.readValue(file, Demo.class);
        }
        demo.categories().forEach(name -> categories.add(owner, name, Industry.COSMETIC, null));
        var cosmetics = new HashMap<String, Boolean>();
        var categoryIds = new HashMap<String, UUID>();
        db.sql("SELECT id, name, industry FROM category").query((row, n) -> {
            cosmetics.put(row.getString("name"), row.getString("industry").equals(Industry.COSMETIC.name()));
            return categoryIds.put(row.getString("name"), row.getObject("id", UUID.class));
        }).list();
        var brandIds = new HashMap<String, UUID>();
        db.sql("SELECT id, name FROM brand").query((row, n) -> brandIds.put(row.getString("name"), row.getObject("id", UUID.class))).list();
        var today = CommerceConfig.today(clock);
        var opening = new ArrayList<Line>();
        for (var p : demo.products()) {
            if (p.variants() != null) {
                products.add(owner, p.name(), categoryIds.get(p.category()), brandIds.get(p.brand()), p.variants().stream()
                        .map(v -> new NewVariant(v.sku(), v.barcode(), v.size(), v.color(), v.volume(), p.price())).toList());
                for (var v : p.variants()) {
                    if (v.soldOut()) continue;
                    var variant = db.sql("SELECT id FROM product_variant WHERE sku = ?").param(v.sku()).query(UUID.class).single();
                    var cosmetic = cosmetics.get(p.category());
                    opening.add(new Line(variant, cosmetic ? "L1126" : null, cosmetic ? today.plusMonths(20) : null, STOCK, p.price() / 2));
                }
            }
            var product = db.sql("SELECT id FROM product WHERE name = ?").param(p.name()).query(UUID.class).single();
            catalog.change(owner, product, new WebCatalog.Details(null, p.description(), p.details(), p.was(), p.isNew(), true, true, List.of()));
            for (var r : p.reviews() == null ? List.<JsonNode>of() : p.reviews()) {
                db.sql("""
                        INSERT INTO product_review (id, product_id, rating, content, status, created_at, author, variant_name)
                        VALUES (?, ?, ?, ?, 'VISIBLE', ?, ?, ?)""")
                        .params(UUID.randomUUID(), product, r.get(2).asInt(), r.get(4).asText(),
                                Timestamp.from(LocalDate.parse(r.get(1).asText()).atTime(9, 0).atZone(CommerceConfig.SHOP_TIME).toInstant()),
                                r.get(0).asText(), r.get(3).asText()).update();
            }
        }
        stock.open(owner, id(WAREHOUSE), today, opening);
    }

    /** Đơn DO-0120 → DO-0148 theo Figma. Ngày tính lùi từ hôm nay nên sửa lại sau khi đơn đã chạy xong các bước. */
    private void orders(Caller staff) throws IOException {
        var shirt = "ao-so-mi-linen|Trắng / M";
        var dress = "vay-hoa-midi|S";
        var bag = "tui-deo-cheo-ban-nguyet|Đen";
        var lipstick = "son-li|2.4 g";
        var sunscreen = "kem-chong-nang|50 ml";

        var o120 = order("DO-0120", LAN, Payment.COD, "", shirt, lipstick);
        finish(staff, o120);
        var o131 = order("DO-0131", LAN, Payment.TRANSFER, "BLOOM50", dress, lipstick);
        finish(staff, o131);
        var o134 = order("DO-0134", LAN, Payment.COD, "", shirt, dress, lipstick, sunscreen);
        finish(staff, o134);
        var o145 = order("DO-0145", LAN, Payment.TRANSFER, "", shirt, bag, lipstick);
        orders.paid(staff, o145, "FT26359 01120");
        var o146 = order("DO-0146", LAN, Payment.COD, "", shirt, bag, lipstick);
        send(staff, o146);
        var o147 = order("DO-0147", LAN, Payment.COD, "", shirt, bag, lipstick);
        send(staff, o147);
        orders.fail(staff, o147);
        var o148 = order("DO-0148", LAN, Payment.COD, "", shirt);
        var o128 = order("DO-0128", "0934000620", Payment.TRANSFER, "", "blazer-mot-cuc|Be / M", "chan-vay-xep-ly|Be / S", "khan-lua-hoa-tiet|Xanh dương");
        finish(staff, o128);
        var o139 = order("DO-0139", "0934000631", Payment.TRANSFER, "", "sneaker-de-bang|Hồng / 37");
        orders.paid(staff, o139, "FT26357 00871");
        orders.cancel(staff, o139, "Khách đổi ý", null);
        var o143 = order("DO-0143", "0934000642", Payment.TRANSFER, "FREESHIP", "serum-vitamin-c|30 ml", "kem-duong-am|");

        // Phiếu đổi trả làm trước khi lùi ngày, vì server chỉ nhận trong 7 ngày sau khi giao.
        var lan = new Bank("Ngân hàng mẫu", "19034474471", "MAI LAN");
        var ha = new Bank("Ngân hàng mẫu", "0011002288", "NGUYEN THU HA");
        var t35 = ticket("TH-0035", o120, Kind.REFUND, Reason.NOT_FIT, 0, null, lan);
        accept(staff, t35);
        returns.refunded(staff, t35, "FT26358 04417");
        var t36 = ticket("TH-0036", o134, Kind.REFUND, Reason.CHANGE_MIND, 2, null, lan);
        returns.reject(staff, t36, "Son đã mở nắp, không còn niêm phong.");
        var t37 = ticket("TH-0037", o134, Kind.REFUND, Reason.DEFECT, 3, null, lan);
        returns.ask(staff, t37, "Chụp rõ chỗ vòi bị hỏng.");
        var t38 = ticket("TH-0038", o134, Kind.REFUND, Reason.NOT_FIT, 1, null, lan);
        returns.approve(staff, t38);
        var d20 = ticket("DH-0020", o134, Kind.EXCHANGE, Reason.NOT_FIT, 0, new WebReturns.To("ao-so-mi-linen", "Trắng / L"), null);
        returns.approve(staff, d20);
        var t32 = ticket("TH-0032", o128, Kind.REFUND, Reason.CHANGE_MIND, 1, null, ha);
        returns.approve(staff, t32);
        returns.receive(staff, t32, id("Cửa hàng 1"));
        var t33 = ticket("TH-0033", o128, Kind.REFUND, Reason.NOT_FIT, 0, null, ha);
        accept(staff, t33);
        var t34 = ticket("TH-0034", o128, Kind.REFUND, Reason.DEFECT, 2, null, ha);

        history(o120, at(24, 9, 5), at(24, 15, 0), at(23, 8, 30), at(22, 16, 20));
        history(o128, at(6, 9, 30), at(6, 9, 50), at(5, 9, 0), at(4, 17, 10));
        history(o131, at(5, 10, 15), at(5, 10, 20), at(4, 8, 30), at(3, 15, 10));
        history(o134, at(6, 11, 30), at(6, 15, 0), at(5, 8, 30), at(4, 10, 40));
        history(o139, at(2, 9, 0), at(2, 9, 20), at(2, 10, 45));
        history(o143, at(1, 8, 20));
        history(o145, at(1, 10, 15), at(1, 10, 20));
        history(o146, at(2, 10, 15), at(2, 14, 20), at(1, 8, 30));
        history(o147, at(4, 10, 15), at(4, 14, 20), at(3, 8, 30), at(1, 18, 40));
        history(o148, at(1, 9, 40));
        history(t35, at(20, 9, 10), at(20, 11, 0), at(19, 18, 40), at(19, 18, 55), at(18, 10, 15));
        history(t32, at(3, 9, 0), at(3, 9, 45), at(1, 17, 20));
        history(t33, at(3, 9, 10), at(3, 9, 50), at(2, 16, 0), at(2, 16, 15));
        history(t34, at(1, 20, 5));
        history(t36, at(3, 14, 20), at(3, 17, 5));
        history(t37, at(3, 14, 25), at(2, 9, 30));
        history(t38, at(3, 14, 30), at(3, 16, 20));
        history(d20, at(3, 14, 35), at(3, 16, 25));

        reviews.reply(staff, db.sql("SELECT id FROM product_review WHERE author = 'Ngọc Ánh' ORDER BY created_at LIMIT 1").query(UUID.class).single(),
                "Cảm ơn bạn. Bạn mang áo tới cửa hàng, Bloomie lên tay miễn phí nhé.");
        // Đơn mới tiếp theo số lớn nhất, như trên Figma.
        db.sql("SELECT setval('web_order_no', 149, false), setval('web_refund_no', 39, false), setval('web_exchange_no', 21, false)")
                .query((row, n) -> 0).list();
    }

    private UUID order(String code, String phone, Payment payment, String promo, String... items) {
        var name = switch (phone) {
            case LAN -> "Mai Lan";
            case "0934000620" -> "Nguyễn Thu Hà";
            case "0934000631" -> "Trần Minh Châu";
            default -> "Lê Bảo Ngân";
        };
        var lines = Arrays.stream(items).map(i -> i.split("\\|", 2)).map(i -> new WebOrders.Line(i[0], i[1], 1)).toList();
        var order = orders.place(null, new WebOrders.Draft(UUID.randomUUID(), lines, promo.isEmpty() ? List.of() : List.of(promo), payment,
                new WebOrders.Receiver(name, phone, "Hà Nội", "Thanh Xuân", "12 Nguyễn Trãi", ""), null));
        db.sql("UPDATE sales_order SET code = ? WHERE id = ?").params(code, order.id()).update();
        return order.id();
    }

    private void send(Caller staff, UUID id) {
        if (orders.one(id).payment() == Payment.TRANSFER) orders.paid(staff, id, "FT26354 03318");
        else orders.pack(staff, id);
        orders.ship(staff, id, "Giao Nhanh Mẫu", "VD-" + (88_213_000 + Integer.parseInt(orders.one(id).code().substring(3))));
    }

    private void finish(Caller staff, UUID id) {
        send(staff, id);
        orders.complete(staff, id);
    }

    private UUID ticket(String code, UUID order, Kind kind, Reason reason, int line, WebReturns.To to, Bank bank) throws IOException {
        var photos = reason == Reason.DEFECT ? List.of(photo()) : List.<String>of();
        var sent = returns.send(order, new WebReturns.Draft(kind, reason, List.of(new WebReturns.Picked(line, 1, to)), photos, Way.STORE, bank));
        db.sql("UPDATE sales_return SET code = ? WHERE id = ?").params(code, sent.id()).update();
        return sent.id();
    }

    private void accept(Caller staff, UUID id) {
        returns.approve(staff, id);
        returns.receive(staff, id, id("Cửa hàng 1"));
        var line = db.sql("SELECT id FROM sales_return_line WHERE return_id = ?").param(id).query(UUID.class).single();
        returns.inspect(staff, id, true, null, List.of(new WebReturns.Placed(line, Destination.SALEABLE)));
    }

    /** Ảnh khách gửi kèm phiếu: một chai màu trơn, vì dữ liệu mẫu không dùng ảnh thật. */
    private static String photo() throws IOException {
        var image = new BufferedImage(360, 480, BufferedImage.TYPE_INT_RGB);
        var pen = image.createGraphics();
        pen.setColor(new Color(0xF5F0E6));
        pen.fillRect(0, 0, 360, 480);
        pen.setColor(new Color(0xE9C9A0));
        pen.fillRoundRect(120, 160, 120, 250, 40, 40);
        pen.setColor(new Color(0x373F44));
        pen.fillRect(155, 110, 50, 55);
        pen.dispose();
        var out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(out.toByteArray());
    }

    private Instant at(int daysAgo, int hour, int minute) {
        return CommerceConfig.today(clock).minusDays(daysAgo).atTime(hour, minute).atZone(CommerceConfig.SHOP_TIME).toInstant();
    }

    /** Đặt lại giờ của từng mốc theo thứ tự, rồi giờ đặt, giờ trả tiền và giờ hoàn thành theo các mốc đó. */
    private void history(UUID ref, Instant... times) {
        var events = db.sql("SELECT id FROM web_event WHERE ref_id = ? ORDER BY id").param(ref).query(Long.class).list();
        if (events.size() != times.length) throw new IllegalStateException("Demo history of " + ref + " has " + events.size() + " steps");
        for (var i = 0; i < times.length; i++) {
            db.sql("UPDATE web_event SET at = ? WHERE id = ?").params(Timestamp.from(times[i]), events.get(i)).update();
        }
        var first = Timestamp.from(times[0]);
        db.sql("""
                UPDATE sales_order o SET created_at = ?, completed_at = (SELECT at FROM web_event WHERE ref_id = o.id AND status = 'COMPLETED'),
                       paid_at = CASE WHEN o.paid_at IS NOT NULL THEN (SELECT at FROM web_event e JOIN payment p ON p.order_id = o.id
                           WHERE e.ref_id = o.id AND e.status = CASE p.method WHEN 'COD' THEN 'COMPLETED' ELSE 'PACKING' END) END
                WHERE id = ?""").params(first, ref).update();
        db.sql("""
                UPDATE sales_return r SET created_at = ?, returned_at = (SELECT at FROM web_event WHERE ref_id = r.id AND status = 'INSPECTING')
                WHERE id = ?""").params(first, ref).update();
    }

    /** Tài khoản khách để đăng nhập thử, mật khẩu chung lấy từ biến DEMO_PASSWORD như tài khoản nhân viên. */
    private void account() {
        var customer = db.sql("UPDATE customer SET email = ? WHERE phone = ? RETURNING id").params(LAN_EMAIL, LAN).query(UUID.class).single();
        var account = UUID.randomUUID();
        var now = Timestamp.from(clock.instant());
        db.sql("""
                INSERT INTO web_account (id, customer_id, email, password_hash, email_verified_at, created_at, phone, size, shoe, skin)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'M', '37', 'Da nhạy cảm')""")
                .params(account, customer, LAN_EMAIL, Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8().encode(password), now, now, LAN).update();
        for (var home : List.of(true, false)) {
            db.sql("""
                    INSERT INTO customer_address (id, customer_id, receiver_name, phone, province, ward, detail, is_default)
                    VALUES (?, ?, ?, ?, 'Hà Nội', ?, ?, ?)""")
                    .params(UUID.randomUUID(), customer, home ? "Mai Lan" : "Mai Lan, công ty", LAN, home ? "Thanh Xuân" : "Cầu Giấy",
                            home ? "12 Nguyễn Trãi" : "Tầng 3, tòa nhà Mẫu", home).update();
        }
        db.sql("""
                INSERT INTO wishlist_item (account_id, product_id, created_at) SELECT ?, id, ? FROM product
                WHERE web_slug IN ('dam-hai-day-satin', 'bong-tai-giot-nuoc', 'phan-nuoc-min-nhe')""").params(account, now).update();
        db.sql("UPDATE sales_order SET account_id = ?, contact_email = ? WHERE ship_phone = ?").params(account, LAN_EMAIL, LAN).update();
    }

    private void appointments(Caller manager) {
        // Mỗi giờ đón mấy khách tùy cửa hàng và lúc đó có mấy người, 0 là không nhận.
        var seats = Map.of("Cửa hàng 1", List.of(2, 2, 1, 1, 1, 1, 2, 2), "Cửa hàng 2", List.of(0, 1, 1, 1, 1, 0, 2, 2),
                "Cửa hàng 3", List.of(1, 1, 1, 0, 1, 1, 1, 1));
        seats.forEach((store, counts) -> {
            var typed = new ArrayList<Bookings.Seat>();
            for (var i = 0; i < counts.size(); i++) typed.add(new Bookings.Seat(Bookings.SLOTS.get(i), counts.get(i)));
            bookings.setSeats(manager, id(store), typed);
        });
        var tomorrow = CommerceConfig.today(clock).plusDays(1);
        var lan = bookings.book(null, new Bookings.Draft(id("Cửa hàng 2"), Bookings.Kind.SKIN, tomorrow, LocalTime.of(15, 0), "Mai Lan", LAN,
                "Da hay đỏ khi đổi kem dưỡng"));
        db.sql("UPDATE booking b SET account_id = a.id, email = a.email FROM web_account a WHERE a.email = ? AND b.id = ?")
                .params(LAN_EMAIL, lan.id()).update();
        var ha = bookings.book(null, new Bookings.Draft(id("Cửa hàng 1"), Bookings.Kind.STYLING, tomorrow, LocalTime.of(9, 0), "Nguyễn Thu Hà",
                "0934000620", "Phối đồ đi tiệc cưới"));
        bookings.assign(manager, ha.id(), id("NV003"), "Phạm Thảo Vy");
        bookings.book(null, new Bookings.Draft(id("Cửa hàng 1"), Bookings.Kind.SKIN, tomorrow, LocalTime.of(10, 0), "Lê Bảo Ngân", "0934000642", null));
        bookings.block(manager, id("Cửa hàng 1"), tomorrow.plusDays(1), LocalTime.of(14, 0), LocalTime.of(15, 0), "Họp cửa hàng");
    }

    private static UUID id(String name) {
        return DemoCatalog.fixedId(name);
    }
}
