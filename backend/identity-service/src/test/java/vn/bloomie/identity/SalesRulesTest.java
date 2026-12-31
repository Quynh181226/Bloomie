package vn.bloomie.identity;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** Mức giảm giá phải xin duyệt, màn bán hàng hỏi bằng phiên PIN (FR-POS-06, TC-SYS-03-04). */
class SalesRulesTest extends ApiTest {

    @Test
    void theTillReadsTheDiscountLimitFromSettings() {
        var owner = tokenOf(person("OWNER", store1));
        var terminal = post("/v1/terminals", owner, Map.of("branchId", store1, "name", "Máy quầy 01"));
        var headers = new HttpHeaders();
        headers.set("X-Device-Token", terminal.text("deviceToken"));
        var device = (String) http.exchange("/internal/v1/device-sessions", HttpMethod.POST, new HttpEntity<>(headers), Map.class).getBody().get("token");
        var pin = post("/v1/me/pin", tokenOf(person("STAFF", store1)), Map.of("password", PASSWORD)).text("pin");
        var kiosk = post("/v1/kiosk/pin-sessions", device, Map.of("pin", pin, "purpose", "SELL")).text("kioskSessionToken");
        assertThat(call(HttpMethod.GET, "/v1/sales-rules", kiosk, null).body()).isEqualTo(Map.of("discountPct", 10));
        try {
            assertThat(call(HttpMethod.PATCH, "/v1/settings", owner, Map.of("values", Map.of("discountPct", 8))).status()).isEqualTo(204);
            assertThat(call(HttpMethod.GET, "/v1/sales-rules", kiosk, null).body()).isEqualTo(Map.of("discountPct", 8));
        } finally {
            call(HttpMethod.PATCH, "/v1/settings", owner, Map.of("values", Map.of("discountPct", 10)));
        }
        assertThat(call(HttpMethod.GET, "/v1/sales-rules", owner, null).status()).as("không phải máy quầy").isEqualTo(403);
    }
}
