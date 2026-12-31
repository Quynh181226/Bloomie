package vn.bloomie.commerce;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import vn.bloomie.security.ApiException;

/** Giỏ ở máy quầy và cách tính tiền giảm (FR-POS-05, BR-08). */
record PosCart(List<Line> lines, long orderDiscount) {
    /** @param discount tiền giảm riêng của cả dòng */
    record Line(UUID variantId, int quantity, long unitPrice, long discount) {
        long amount() {
            return unitPrice * quantity;
        }
    }

    PosCart {
        if (lines.stream().map(Line::variantId).distinct().count() < lines.size()) {
            throw refused("LINE_REPEATED", "Một món đang nằm ở hai dòng.");
        }
        if (lines.stream().anyMatch(l -> l.discount() > l.amount())
                || orderDiscount > lines.stream().mapToLong(l -> l.amount() - l.discount()).sum()) {
            throw refused("DISCOUNT_TOO_BIG", "Tiền giảm không được lớn hơn tiền hàng.");
        }
    }

    long subtotal() {
        return lines.stream().mapToLong(Line::amount).sum();
    }

    /** Giảm từng dòng cộng giảm cả đơn. */
    long discount() {
        return lines.stream().mapToLong(Line::discount).sum() + orderDiscount;
    }

    long total() {
        return subtotal() - discount();
    }

    /** Đúng bằng ngưỡng thì chưa cần duyệt (US-POS-02 AC1). */
    boolean needsApproval(int limitPct) {
        return discount() * 100 > subtotal() * limitPct;
    }

    /** Phần giảm cả đơn của từng dòng, để tính hoa hồng và tiền hoàn. */
    List<Long> shares() {
        return new ArrayList<>(Refunds.share(lines.stream().map(l -> l.amount() - l.discount()).toList(), orderDiscount));
    }

    /** Dấu vân tay của giỏ và mức giảm. Đổi món, số lượng, giá hay tiền giảm thì khác, đổi thứ tự thì không. */
    String hash() {
        var text = lines.stream().map(l -> l.variantId() + ":" + l.quantity() + ":" + l.unitPrice() + ":" + l.discount()).sorted()
                .collect(Collectors.joining(";")) + "|" + orderDiscount;
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }
}
