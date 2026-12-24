package vn.bloomie.security;

import java.time.Clock;
import java.util.List;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.security.oauth2.resource.servlet.OAuth2ResourceServerAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.HandlerExceptionResolver;

/** Mọi service có thư viện này đều mặc định đóng: không có token hợp lệ thì trả 401. */
@AutoConfiguration(before = OAuth2ResourceServerAutoConfiguration.class)
@EnableConfigurationProperties(SecurityAutoConfiguration.Settings.class)
@Import(ProblemAdvice.class)
public class SecurityAutoConfiguration {

    /**
     * @param jwksUri     nơi lấy khóa công khai của identity-service
     * @param publicPaths các API gọi được khi chưa đăng nhập
     */
    @ConfigurationProperties("bloomie.security")
    public record Settings(String jwksUri, @DefaultValue List<String> publicPaths) {}

    @Bean
    @ConditionalOnMissingBean
    JwtDecoder jwtDecoder(Settings settings, ObjectProvider<Clock> clock) {
        var decoder = NimbusJwtDecoder.withJwkSetUri(settings.jwksUri()).build();
        decoder.setJwtValidator(BloomieJwt.validator(clock.getIfAvailable(Clock::systemUTC)));
        return decoder;
    }

    @Bean
    SecurityFilterChain bloomieSecurity(HttpSecurity http, Settings settings,
            @Qualifier("handlerExceptionResolver") HandlerExceptionResolver problems) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable) // Token nằm ở header, không dùng cookie.
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
                        .requestMatchers(settings.publicPaths().toArray(String[]::new)).permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(j -> {})
                        .authenticationEntryPoint((request, response, e) -> problems.resolveException(request, response,
                                null, new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Bạn cần đăng nhập."))))
                .exceptionHandling(h -> h.accessDeniedHandler((request, response, e) ->
                        problems.resolveException(request, response, null, Caller.forbidden())))
                .build();
    }
}
