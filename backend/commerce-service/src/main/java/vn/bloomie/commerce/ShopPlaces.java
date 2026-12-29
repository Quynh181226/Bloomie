package vn.bloomie.commerce;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import vn.bloomie.security.ApiException;

/** Website bán hàng của kho tổng (BR-42) và nhận lịch hẹn ở các cửa hàng. Tên và địa chỉ do identity-service giữ. */
@Component
class ShopPlaces {
    record Place(UUID id, String name, String kind, String address) {}

    record Shop(UUID storeId, String name, int refundDays, int exchangeDays, List<Place> places) {
        UUID warehouse() {
            return places.stream().filter(p -> p.kind().equals("WAREHOUSE")).findFirst().map(Place::id).orElseThrow(() ->
                    new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "SHOP_UNAVAILABLE", "Website chưa có kho để giao hàng."));
        }

        List<Place> stores() {
            return places.stream().filter(p -> p.kind().equals("STORE")).toList();
        }
    }

    private static final Duration FRESH = Duration.ofMinutes(1);

    private final RestClient identity;
    private final Clock clock;
    private volatile Shop known;
    private volatile Instant readAt = Instant.MIN;

    ShopPlaces(RestClient.Builder builder, Clock clock, @Value("${IDENTITY_URL:http://localhost:8081}") String address) {
        var http = new SimpleClientHttpRequestFactory();
        http.setConnectTimeout(Duration.ofSeconds(2));
        http.setReadTimeout(Duration.ofSeconds(3));
        this.identity = builder.baseUrl(address).requestFactory(http).build();
        this.clock = clock;
    }

    /** Dữ liệu mẫu nạp lúc khởi động, có thể trước khi identity-service sẵn sàng. */
    void remember(Shop shop) {
        if (known == null) known = shop;
    }

    /** Nhớ một phút. identity-service tạm hỏng thì dùng bản đã nhớ để khách vẫn mua được. */
    Shop get() {
        var now = clock.instant();
        var shop = known;
        if (shop != null && readAt.plus(FRESH).isAfter(now)) return shop;
        try {
            shop = identity.get().uri("/internal/v1/shop").retrieve().body(Shop.class);
            known = shop;
            readAt = now;
            return shop;
        } catch (RestClientException e) {
            if (shop != null) return shop;
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "SHOP_UNAVAILABLE", "Website đang bận, bạn thử lại sau nhé.");
        }
    }
}
