package vn.bloomie.commerce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.commerce.GoodsReceipts.Decision;
import vn.bloomie.commerce.GoodsReceipts.Price;
import vn.bloomie.commerce.GoodsReceipts.Reason;
import vn.bloomie.commerce.GoodsReceipts.Receipt;
import vn.bloomie.commerce.PurchaseOrders.Created;
import vn.bloomie.commerce.PurchaseOrders.Order;
import vn.bloomie.commerce.Suppliers.Supplier;
import vn.bloomie.security.Caller;

/** Mua hàng (W-50, W-51, W-52). */
@RestController
class PurchasingController {
    private static final long MAX_PRICE = 1_000_000_000L;

    /** ponytail: trả mọi đơn và phiếu một lần, đủ cho vài trăm đơn. Nhiều hơn thì lọc theo khoảng ngày. */
    record Purchasing(List<Supplier> suppliers, List<Order> orders, List<Receipt> receipts) {}

    record Id(UUID id) {}

    record SupplierRequest(@NotBlank @Size(max = 160) String name, @Size(max = 80) String contact, @Size(max = 15) String phone,
                           @NotNull Industry industry, @Size(max = 200) String address) {
        Suppliers.Details details() {
            return new Suppliers.Details(name, contact, phone, industry, address);
        }
    }

    record ActiveRequest(@NotNull Boolean active) {}

    record OrderLineRequest(@NotNull UUID variantId, @NotNull @Min(1) @Max(99_999) Integer quantity,
                            @NotNull @Min(0) @Max(MAX_PRICE) Long unitPrice) {}

    record OrderRequest(@NotNull UUID branchId, @NotNull UUID supplierId, @NotNull LocalDate orderedOn, LocalDate expectedOn,
                        @Size(max = 300) String note, @NotNull Boolean sent,
                        @NotEmpty @Size(max = 200) List<@Valid @NotNull OrderLineRequest> lines) {
        PurchaseOrders.Details details() {
            return new PurchaseOrders.Details(branchId, supplierId, orderedOn, expectedOn, note, sent, lines.stream()
                    .map(l -> new PurchaseOrders.NewLine(l.variantId(), l.quantity(), l.unitPrice())).toList());
        }
    }

    record CancelRequest(@NotBlank @Size(max = 300) String reason) {}

    record ReceiptLineRequest(@NotNull UUID variantId, @Size(max = 40) String lotNo, LocalDate expiry,
                              @NotNull @Min(0) @Max(99_999) Integer delivered, @NotNull @Min(0) @Max(99_999) Integer rejected,
                              Reason rejectReason, Decision decision, @Min(0) @Max(MAX_PRICE) Long unitCost) {}

    record ReceiptRequest(@NotNull UUID branchId, UUID orderId, UUID supplierId, @Size(max = 300) String noOrderReason,
                          @Size(max = 80) String deliverer, @NotNull Boolean confirm,
                          @NotEmpty @Size(max = 200) List<@Valid @NotNull ReceiptLineRequest> lines) {
        GoodsReceipts.Details details() {
            return new GoodsReceipts.Details(branchId, orderId, supplierId, noOrderReason, deliverer, confirm, lines.stream()
                    .map(l -> new GoodsReceipts.NewLine(l.variantId(), l.lotNo(), l.expiry(), l.delivered(), l.rejected(),
                            l.rejectReason(), l.decision(), l.unitCost())).toList());
        }
    }

    record PriceRequest(@NotNull UUID lineId, @NotNull @Min(0) @Max(MAX_PRICE) Long unitCost) {}

    record PricesRequest(@NotEmpty @Size(max = 200) List<@Valid @NotNull PriceRequest> lines) {}

    private final Suppliers suppliers;
    private final PurchaseOrders orders;
    private final GoodsReceipts receipts;

    PurchasingController(Suppliers suppliers, PurchaseOrders orders, GoodsReceipts receipts) {
        this.suppliers = suppliers;
        this.orders = orders;
        this.receipts = receipts;
    }

    @GetMapping("/v1/purchasing")
    Purchasing all() {
        var caller = Caller.current();
        return new Purchasing(suppliers.all(caller), orders.all(caller), receipts.all(caller));
    }

    @PostMapping("/v1/suppliers")
    @ResponseStatus(HttpStatus.CREATED)
    Id addSupplier(@Valid @RequestBody SupplierRequest request) {
        return new Id(suppliers.add(Caller.current(), request.details()));
    }

    @PutMapping("/v1/suppliers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeSupplier(@PathVariable UUID id, @Valid @RequestBody SupplierRequest request) {
        suppliers.change(Caller.current(), id, request.details());
    }

    @PutMapping("/v1/suppliers/{id}/active")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setSupplierActive(@PathVariable UUID id, @Valid @RequestBody ActiveRequest request) {
        suppliers.setActive(Caller.current(), id, request.active());
    }

    @PostMapping("/v1/purchase-orders")
    @ResponseStatus(HttpStatus.CREATED)
    Created addOrder(@Valid @RequestBody OrderRequest request) {
        return orders.add(Caller.current(), request.details());
    }

    @PutMapping("/v1/purchase-orders/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeOrder(@PathVariable UUID id, @Valid @RequestBody OrderRequest request) {
        orders.change(Caller.current(), id, request.details());
    }

    @PostMapping("/v1/purchase-orders/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancelOrder(@PathVariable UUID id, @Valid @RequestBody CancelRequest request) {
        orders.cancel(Caller.current(), id, request.reason());
    }

    @PostMapping("/v1/purchase-orders/{id}/reorder")
    @ResponseStatus(HttpStatus.CREATED)
    Created reorder(@PathVariable UUID id) {
        return orders.reorder(Caller.current(), id);
    }

    @PostMapping("/v1/goods-receipts")
    @ResponseStatus(HttpStatus.CREATED)
    Created addReceipt(@Valid @RequestBody ReceiptRequest request) {
        return receipts.add(Caller.current(), request.details());
    }

    @PutMapping("/v1/goods-receipts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeReceipt(@PathVariable UUID id, @Valid @RequestBody ReceiptRequest request) {
        receipts.change(Caller.current(), id, request.details());
    }

    @PutMapping("/v1/goods-receipts/{id}/prices")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void correctPrices(@PathVariable UUID id, @Valid @RequestBody PricesRequest request) {
        receipts.correctPrices(Caller.current(), id, request.lines().stream().map(l -> new Price(l.lineId(), l.unitCost())).toList());
    }
}
