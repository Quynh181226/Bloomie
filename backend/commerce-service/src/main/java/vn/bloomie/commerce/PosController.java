package vn.bloomie.commerce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.commerce.PosOrders.Draft;
import vn.bloomie.commerce.PosOrders.Payment;
import vn.bloomie.commerce.PosOrders.Sale;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.TokenUse;

/** Màn bán hàng W-10. Chỉ máy quầy gọi được, bằng phiên PIN xin để bán hàng. */
@RestController
class PosController {
    private static final long MONEY = 100_000_000_000L;

    record LineRequest(@NotNull UUID variantId, @NotNull @Min(1) @Max(99_999) Integer quantity, @NotNull @Min(0) @Max(MONEY) Long unitPrice,
                       @Min(0) @Max(MONEY) Long lineDiscount) {}

    record HoldRequest(@NotNull UUID requestId, @NotEmpty @Size(max = 200) List<@Valid @NotNull LineRequest> lines,
                       @Min(0) @Max(MONEY) Long orderDiscount, @NotNull UUID salesEmployeeId, UUID approvalId) {
        Draft draft() {
            return new Draft(requestId, cart(lines, orderDiscount), salesEmployeeId, approvalId);
        }
    }

    record PaymentRequest(@NotNull PosOrders.Method method, @NotNull @Min(0) Long amount, @Min(0) @Max(MONEY) Long cashReceived,
                          Boolean transferConfirmedByCashier, @Size(max = 40) String reference) {}

    record SaleRequest(@NotNull UUID requestId, @NotEmpty @Size(max = 200) List<@Valid @NotNull LineRequest> lines,
                       @Min(0) @Max(MONEY) Long orderDiscount, @NotNull UUID salesEmployeeId, UUID approvalId, @NotNull UUID cashShiftId,
                       UUID heldOrderId, @NotNull @Valid PaymentRequest payment) {}

    record ApprovalRequest(@NotBlank @Size(max = 4000) String approvalToken, @NotEmpty @Size(max = 200) List<@Valid @NotNull LineRequest> lines,
                           @Min(0) @Max(MONEY) Long orderDiscount) {}

    record Id(UUID id) {}

    /** @param popular sản phẩm bán nhiều nhất gần đây, nhiều nhất đứng đầu */
    record Counter(int discountPct, List<PosCatalog.Item> items, List<UUID> popular) {}

    record People(List<PosPeers.Colleague> people) {}

    record HeldOrders(List<PosOrders.Held> orders) {}

    private final PosOrders orders;
    private final PosCatalog catalog;
    private final PosPeers peers;
    private final DiscountApprovals approvals;

    PosController(PosOrders orders, PosCatalog catalog, PosPeers peers, DiscountApprovals approvals) {
        this.orders = orders;
        this.catalog = catalog;
        this.peers = peers;
        this.approvals = approvals;
    }

    @GetMapping("/v1/cash-shifts/current")
    PosOrders.Shift shift() {
        return orders.shift(seller()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SHIFT_NOT_OPEN", "Quầy chưa có ca thu ngân đang mở."));
    }

    @GetMapping("/v1/pos/catalog")
    Counter catalog() {
        var caller = seller();
        return new Counter(peers.rules().discountPct(), catalog.items(caller.requireStore(), caller.branchId()), catalog.popular(caller.branchId()));
    }

    @GetMapping("/v1/pos/advisors")
    People advisors() {
        seller();
        return new People(peers.onDuty());
    }

    @GetMapping("/v1/pos/held-orders")
    HeldOrders held() {
        return new HeldOrders(orders.held(seller()));
    }

    @PostMapping("/v1/pos/held-orders")
    @ResponseStatus(HttpStatus.CREATED)
    Id hold(@Valid @RequestBody HoldRequest r) {
        return new Id(orders.hold(seller(), r.draft()));
    }

    @PutMapping("/v1/pos/held-orders/{id}")
    Id change(@PathVariable UUID id, @Valid @RequestBody HoldRequest r) {
        orders.change(seller(), id, r.draft());
        return new Id(id);
    }

    @DeleteMapping("/v1/pos/held-orders/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void drop(@PathVariable UUID id) {
        orders.drop(seller(), id);
    }

    @PostMapping("/v1/pos/discount-approvals")
    @ResponseStatus(HttpStatus.CREATED)
    Id approve(@Valid @RequestBody ApprovalRequest r) {
        return new Id(approvals.add(seller(), r.approvalToken(), cart(r.lines(), r.orderDiscount())));
    }

    @PostMapping("/v1/pos/orders")
    @ResponseStatus(HttpStatus.CREATED)
    PosOrders.Sold sell(@Valid @RequestBody SaleRequest r) {
        var p = r.payment();
        return orders.sell(seller(), new Sale(new Draft(r.requestId(), cart(r.lines(), r.orderDiscount()), r.salesEmployeeId(), r.approvalId()),
                r.cashShiftId(), r.heldOrderId(),
                new Payment(p.method(), p.amount(), p.cashReceived(), Boolean.TRUE.equals(p.transferConfirmedByCashier()), p.reference())));
    }

    private static PosCart cart(List<LineRequest> lines, Long orderDiscount) {
        return new PosCart(lines.stream().map(l -> new PosCart.Line(l.variantId(), l.quantity(), l.unitPrice(),
                Objects.requireNonNullElse(l.lineDiscount(), 0L))).toList(), Objects.requireNonNullElse(orderDiscount, 0L));
    }

    private static Caller seller() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.KIOSK);
        if (!"SELL".equals(caller.purpose())) throw Caller.forbidden();
        caller.require(Permission.POS_SALE, Action.CREATE, caller.branchId());
        return caller;
    }
}
