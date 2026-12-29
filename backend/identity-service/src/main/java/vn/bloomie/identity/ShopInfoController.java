package vn.bloomie.identity;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.ApiException;

/** Cửa hàng, kho tổng và hạn đổi trả cho website, chỉ gọi trong mạng nội bộ. Khách không đăng nhập nên không có token. */
@RestController
class ShopInfoController {
    record Place(UUID id, String name, String kind, String address) {}

    record ShopInfo(UUID storeId, String name, int refundDays, int exchangeDays, List<Place> places) {}

    private record Store(UUID id, String name) {}

    private final JdbcClient db;
    private final Settings settings;

    ShopInfoController(JdbcClient db, Settings settings) {
        this.db = db;
        this.settings = settings;
    }

    /** Mỗi bản cài đặt phục vụ một doanh nghiệp, có nhiều hơn thì website là của doanh nghiệp đầu tiên. */
    @GetMapping("/internal/v1/shop")
    ShopInfo shop() {
        var store = db.sql("SELECT id, name FROM store ORDER BY created_at, id LIMIT 1").query(Store.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Chưa có cửa hàng nào."));
        var values = settings.values(store.id());
        return new ShopInfo(store.id(), store.name(), (int) values.get("webRefund"), (int) values.get("webExchange"),
                db.sql("""
                        SELECT id, name, kind, coalesce(address, '') AS address FROM branch
                        WHERE store_id = ? AND is_active ORDER BY kind, name""").param(store.id()).query(Place.class).list());
    }
}
