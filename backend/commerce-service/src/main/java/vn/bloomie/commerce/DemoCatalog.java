package vn.bloomie.commerce;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.commerce.Products.NewVariant;
import vn.bloomie.commerce.Stock.Line;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;
import vn.bloomie.security.TokenUse;

/** HÀNG GIẢ để chạy thử, chỉ có khi bật profile `demo`. Giống frontend/src/mocks/products.ts. */
@Component
@Order(1)
@Profile("demo")
class DemoCatalog implements ApplicationRunner {
    private record Demo(List<DemoCategory> categories, List<String> brands, List<DemoProduct> products) {}

    private record DemoCategory(String name, Industry industry) {}

    private record DemoProduct(String name, String category, String brand, List<DemoVariant> variants) {}

    private record DemoVariant(String sku, String barcode, String size, String color, String volume, long price,
                               Map<String, Integer> stock) {}

    private final JdbcClient db;
    private final Categories categories;
    private final Products products;
    private final Stock stock;
    private final Suppliers suppliers;
    private final PurchaseOrders orders;
    private final ObjectMapper json;
    private final Clock clock;

    DemoCatalog(JdbcClient db, Categories categories, Products products, Stock stock, Suppliers suppliers,
                PurchaseOrders orders, ObjectMapper json, Clock clock) {
        this.db = db;
        this.categories = categories;
        this.products = products;
        this.stock = stock;
        this.suppliers = suppliers;
        this.orders = orders;
        this.json = json;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        // Đã có dữ liệu thì không đụng vào.
        if (db.sql("SELECT EXISTS (SELECT FROM category)").query(Boolean.class).single()) return;
        Demo demo;
        try (var file = new ClassPathResource("demo-catalog.json").getInputStream()) {
            demo = json.readValue(file, Demo.class);
        }
        var owner = new Caller(fixedId("owner"), TokenUse.USER, Map.of(Role.OWNER, Set.of()), null, null, null, null,
                fixedId("Bloomie"));
        var categoryIds = new HashMap<String, UUID>();
        var cosmetics = new HashMap<String, Boolean>();
        for (var c : demo.categories()) {
            categoryIds.put(c.name(), categories.add(owner, c.name(), c.industry(), null));
            cosmetics.put(c.name(), c.industry() == Industry.COSMETIC);
        }
        var brandIds = new HashMap<String, UUID>();
        for (var name : demo.brands()) brandIds.put(name, categories.addBrand(owner, name));
        var opening = new HashMap<String, List<Line>>();
        for (var p : demo.products()) {
            products.add(owner, p.name(), categoryIds.get(p.category()), brandIds.get(p.brand()), p.variants().stream()
                    .map(v -> new NewVariant(v.sku(), v.barcode(), v.size(), v.color(), v.volume(), v.price())).toList());
            for (var v : p.variants()) {
                var id = db.sql("SELECT id FROM product_variant WHERE sku = ?").param(v.sku()).query(UUID.class).single();
                v.stock().forEach((place, count) -> opening.computeIfAbsent(place, x -> new ArrayList<>())
                        .addAll(lines(id, v.price(), count, p.category(), cosmetics.get(p.category()))));
            }
        }
        opening.forEach((place, lines) -> stock.open(owner, fixedId(place), CommerceConfig.today(clock), lines));
        purchasing();
    }

    /** Nhà cung cấp theo Figma W-50, một đơn đang soạn và hai đơn đang chờ giao ở Cửa hàng 1 để thử nhận hàng. */
    private void purchasing() {
        var store = fixedId("Cửa hàng 1");
        var manager = new Caller(fixedId("manager"), TokenUse.USER, Map.of(Role.MANAGER, Set.of(store)), null, null, null, null,
                fixedId("Bloomie"));
        var skin = suppliers.add(manager, new Suppliers.Details("Mộc Skin Việt Nam", "Chị Hạnh", "0900000220", Industry.COSMETIC, "Hà Nội"));
        suppliers.add(manager, new Suppliers.Details("Hạ Cosmetics", "Anh Phúc", "0900000221", Industry.COSMETIC, "Hà Nội"));
        var linen = suppliers.add(manager, new Suppliers.Details("Xưởng may Linen Nhà", "Cô Tư", "0900000222", Industry.FASHION, "Hà Nội"));
        suppliers.add(manager, new Suppliers.Details("Bloomie Studio", "Chị Mai", "0900000223", Industry.FASHION, "Hà Nội"));
        order(manager, store, linen, 4, true, "ASM-TR-M", 12, 165_000);
        order(manager, store, skin, 4, true, "KCN-50ML", 200, 155_000);
        order(manager, store, linen, 0, false, "ASM-TR-S", 60, 165_000);
    }

    private void order(Caller manager, UUID store, UUID supplier, int daysAgo, boolean sent, String sku, int quantity, long price) {
        var variant = db.sql("SELECT id FROM product_variant WHERE sku = ?").param(sku).query(UUID.class).single();
        var day = CommerceConfig.today(clock).minusDays(daysAgo);
        orders.add(manager, new PurchaseOrders.Details(store, supplier, day, day.plusDays(5), null, sent,
                List.of(new PurchaseOrders.NewLine(variant, quantity, price))));
    }

    /** Giá vốn mẫu bằng nửa giá bán. Kem chống nắng có thêm một lô sắp hết hạn để xem tab Cận hạn. */
    private List<Line> lines(UUID variant, long price, int count, String category, boolean cosmetic) {
        if (count == 0) return List.of();
        if (!cosmetic) return List.of(new Line(variant, null, null, count, price / 2));
        var today = CommerceConfig.today(clock);
        var good = today.plusMonths(18);
        if (!category.equals("Chống nắng")) return List.of(new Line(variant, "L1026", good, count, price / 2));
        return List.of(new Line(variant, "L0726", today.plusDays(45), 10, price / 2),
                new Line(variant, "L0926", good, count - 10, price / 2));
    }

    /** Phải giống DemoData của identity-service để tồn mẫu nằm đúng cửa hàng. */
    static UUID fixedId(String name) {
        return UUID.nameUUIDFromBytes(("bloomie-demo/" + name).getBytes(StandardCharsets.UTF_8));
    }
}
