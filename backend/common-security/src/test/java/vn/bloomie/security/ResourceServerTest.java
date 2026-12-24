package vn.bloomie.security;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Consumer;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Bean;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Một service mẫu dùng thư viện: mặc định phải đóng, chỉ mở khi token đúng và đủ quyền. */
@SpringBootTest(properties = "bloomie.security.jwks-uri=http://127.0.0.1:1/unused")
@AutoConfigureMockMvc
class ResourceServerTest {
    private static final RSAKey KEY = newKey();
    private static final UUID STORE_1 = UUID.randomUUID();
    private static final UUID STORE_2 = UUID.randomUUID();
    private static final UUID VY = UUID.randomUUID();

    @SpringBootApplication
    static class SampleService {
        @Bean
        NimbusJwtDecoder keyForTest() throws Exception {
            var decoder = NimbusJwtDecoder.withPublicKey(KEY.toRSAPublicKey()).build();
            decoder.setJwtValidator(BloomieJwt.validator(java.time.Clock.systemUTC()));
            return decoder;
        }

        @RestController
        static class Payslips {
            @GetMapping("/v1/payslips")
            String read(@RequestParam UUID branch, @RequestParam UUID of) {
                Caller.current().requireForUser(Permission.PAYSLIP, Action.VIEW, branch, of);
                return "phiếu lương";
            }
        }
    }

    @Autowired
    MockMvc mvc;

    @Test
    void refusesAnonymousCallersEvenOnUnknownPaths() throws Exception {
        mvc.perform(get("/v1/payslips")).andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
        mvc.perform(get("/v1/nothing-here")).andExpect(status().isUnauthorized());
    }

    @Test
    void staffReadsOwnPayslip() throws Exception {
        mvc.perform(payslip(STORE_1, VY, c -> {})).andExpect(status().isOk());
    }

    @Test
    void staffCannotReadAColleaguesPayslip() throws Exception {
        mvc.perform(payslip(STORE_1, UUID.randomUUID(), c -> {})).andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void refusesAnotherBranch() throws Exception {
        mvc.perform(payslip(STORE_2, VY, c -> {})).andExpect(status().isForbidden());
    }

    @Test
    void refusesExpiredForeignOrUnusableTokens() throws Exception {
        mvc.perform(payslip(STORE_1, VY, c -> c.issuedAt(Instant.now().minusSeconds(7200))
                .expiresAt(Instant.now().minusSeconds(3600)))).andExpect(status().isUnauthorized());
        mvc.perform(payslip(STORE_1, VY, c -> c.issuer("someone-else"))).andExpect(status().isUnauthorized());
        // Mã duyệt của Quản lý không phải là phiên đăng nhập.
        mvc.perform(payslip(STORE_1, VY, c -> c.claim("token_use", "approval"))).andExpect(status().isUnauthorized());
        mvc.perform(payslip(STORE_1, VY, c -> c.claims(m -> m.remove("token_use")))).andExpect(status().isUnauthorized());
    }

    @Test
    void refusesATokenSignedWithAnotherKey() throws Exception {
        mvc.perform(get("/v1/payslips").header("Authorization", "Bearer " + sign(newKey(), c -> {})))
                .andExpect(status().isUnauthorized());
    }

    private MockHttpServletRequestBuilder payslip(UUID branch, UUID of, Consumer<JwtClaimsSet.Builder> change) {
        return get("/v1/payslips").param("branch", branch.toString()).param("of", of.toString())
                .header("Authorization", "Bearer " + sign(KEY, change));
    }

    private static String sign(RSAKey key, Consumer<JwtClaimsSet.Builder> change) {
        var claims = JwtClaimsSet.builder().issuer(BloomieJwt.ISSUER).subject(VY.toString())
                .issuedAt(Instant.now()).expiresAt(Instant.now().plus(Duration.ofMinutes(15)))
                .claim("token_use", "user")
                .claim("roles", Map.of("STAFF", List.of(STORE_1.toString())));
        change.accept(claims);
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)))
                .encode(JwtEncoderParameters.from(claims.build())).getTokenValue();
    }

    private static RSAKey newKey() {
        try {
            return new RSAKeyGenerator(2048).keyID(UUID.randomUUID().toString()).generate();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
