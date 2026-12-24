package vn.bloomie.commerce;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class CommerceConfig {
    static final ZoneId SHOP_TIME = ZoneId.of("Asia/Ho_Chi_Minh");

    /** Hôm nay theo giờ của cửa hàng, dù máy chủ đặt ở múi giờ nào. */
    static LocalDate today(Clock clock) {
        return LocalDate.now(clock.withZone(SHOP_TIME));
    }

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
