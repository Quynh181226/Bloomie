package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.BloomieJwt;
import vn.bloomie.security.Caller;
import vn.bloomie.security.SecurityAutoConfiguration;

/**
 * Quản lý duyệt giảm giá bằng PIN (FR-POS-06, FR-POS-07). identity-service đã kiểm người nhập có quyền duyệt ở cửa hàng này
 * và phát mã sống 2 phút. Ở đây đổi mã đó lấy một lượt duyệt gắn với đúng giỏ, dùng được tới lúc khách trả tiền.
 */
@Component
class DiscountApprovals {
    private final JdbcClient db;
    private final Outbox outbox;
    private final Clock clock;
    private final JwtDecoder tokens;

    DiscountApprovals(JdbcClient db, Outbox outbox, Clock clock, SecurityAutoConfiguration.Settings settings) {
        this.db = db;
        this.outbox = outbox;
        this.clock = clock;
        // Bộ đọc token chung chỉ nhận phiên đăng nhập, cố ý không nhận mã duyệt.
        var decoder = NimbusJwtDecoder.withJwkSetUri(settings.jwksUri()).build();
        var time = new JwtTimestampValidator();
        time.setClock(clock);
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(time, new JwtIssuerValidator(BloomieJwt.ISSUER),
                new JwtClaimValidator<String>(BloomieJwt.USE, "approval"::equals)));
        this.tokens = decoder;
    }

    @Transactional
    UUID add(Caller cashier, String approvalToken, PosCart cart) {
        var token = read(approvalToken);
        if (!cashier.terminalId().toString().equals(token.getClaimAsString(BloomieJwt.TERMINAL))) throw invalid();
        var approver = UUID.fromString(token.getClaimAsString(BloomieJwt.EMPLOYEE));
        if (approver.equals(cashier.employeeId())) {
            throw PosCart.refused("SELF_APPROVAL", "Bạn không tự duyệt được giảm giá của mình. Nhờ Quản lý khác nhập PIN nhé.");
        }
        var id = UUID.randomUUID();
        try {
            db.sql("""
                    INSERT INTO discount_approval (id, token_id, terminal_id, cashier_id, approved_by, cart_hash, subtotal, discount, approved_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""")
                    .params(id, UUID.fromString(token.getId()), cashier.terminalId(), cashier.employeeId(), approver, cart.hash(), cart.subtotal(),
                            cart.discount(), Timestamp.from(clock.instant())).update();
        } catch (DuplicateKeyException used) {
            throw invalid();
        }
        outbox.audit(UUID.fromString(token.getSubject()), "discount_approval", id, "DISCOUNT_APPROVED", null,
                java.util.Map.of("subtotal", cart.subtotal(), "discount", cart.discount(), "cashierId", cashier.employeeId()));
        return id;
    }

    /** Lượt duyệt này còn đúng cho giỏ này không, tức là chưa đổi gì và chưa dùng cho đơn khác. */
    boolean fits(UUID approval, UUID terminal, PosCart cart, UUID order) {
        return approval != null && db.sql("""
                SELECT EXISTS (SELECT FROM discount_approval a WHERE a.id = :id AND a.terminal_id = :terminal AND a.cart_hash = :hash
                               AND NOT EXISTS (SELECT FROM sales_order o WHERE o.discount_approval_id = a.id AND o.id <> :order))""")
                .param("id", approval).param("terminal", terminal).param("hash", cart.hash()).param("order", order).query(Boolean.class).single();
    }

    UUID approver(UUID approval) {
        return db.sql("SELECT approved_by FROM discount_approval WHERE id = ?").param(approval).query(UUID.class).single();
    }

    private Jwt read(String token) {
        try {
            return tokens.decode(token);
        } catch (JwtException e) {
            throw invalid();
        }
    }

    private static ApiException invalid() {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "APPROVAL_INVALID", "Lượt duyệt này không còn dùng được. Nhờ Quản lý nhập PIN lại nhé.");
    }
}
