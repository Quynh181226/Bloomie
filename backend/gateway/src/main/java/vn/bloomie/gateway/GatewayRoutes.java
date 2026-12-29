package vn.bloomie.gateway;

import java.net.URI;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.server.WebFilter;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(GatewayRoutes.Targets.class)
class GatewayRoutes {
    @ConfigurationProperties("bloomie")
    record Targets(Map<String, URI> services, List<String> webOrigins) {}

    /** Cho bản web ở địa chỉ khác gọi vào. Để trống khi web và Gateway chung một địa chỉ. */
    @Bean
    @ConditionalOnExpression("!'${bloomie.web-origins:}'.isBlank()")
    CorsWebFilter webOrigins(Targets targets) {
        var cors = new CorsConfiguration();
        cors.setAllowedOrigins(targets.webOrigins());
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE"));
        cors.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Device-Token", "X-Customer-Token"));
        cors.setMaxAge(Duration.ofHours(1));
        return new CorsWebFilter(exchange -> cors);
    }

    @Bean
    RouteLocator serviceRoutes(RouteLocatorBuilder builder, Targets targets) {
        var routes = builder.routes();
        targets.services().forEach((name, uri) -> {
            var prefix = "/api/" + name;
            routes.route(name + "-health", r -> r.path(prefix + "/health").and()
                    .method(HttpMethod.GET)
                    .filters(f -> f.setPath("/actuator/health"))
                    .uri(uri));
            // /api/commerce/v1/orders -> /v1/orders. Never proxy arbitrary management paths.
            routes.route(name, r -> r.path(prefix + "/v1/**")
                    .filters(f -> f.stripPrefix(2))
                    .uri(uri));
        });
        return routes.build();
    }

    @Bean
    WebFilter correlationId() {
        return (exchange, chain) -> {
            var id = UUID.randomUUID().toString();
            var header = "X-Correlation-Id";
            exchange.getResponse().getHeaders().set(header, id);
            return chain.filter(exchange.mutate().request(r -> r.headers(h -> h.set(header, id))).build());
        };
    }
}
