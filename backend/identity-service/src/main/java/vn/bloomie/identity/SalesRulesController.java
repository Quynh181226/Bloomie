package vn.bloomie.identity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Caller;

/** Phần của bán hàng trong Cài đặt. commerce-service hỏi bằng chính phiên ở máy quầy, không cần quyền xem Cài đặt. */
@RestController
class SalesRulesController {
    /** @param discountPct giảm giá trên mức này thì cần Quản lý duyệt (BR-08) */
    record SalesRules(int discountPct) {}

    private final Terminals terminals;
    private final Settings settings;

    SalesRulesController(Terminals terminals, Settings settings) {
        this.terminals = terminals;
        this.settings = settings;
    }

    @GetMapping("/v1/sales-rules")
    SalesRules rules() {
        return new SalesRules((int) settings.values(terminals.of(Caller.current()).storeId()).get("discountPct"));
    }
}
