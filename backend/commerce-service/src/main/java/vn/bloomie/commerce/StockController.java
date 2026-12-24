package vn.bloomie.commerce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Caller;

/** Tồn kho (W-40, W-41). */
@RestController
class StockController {
    record LineRequest(@NotNull UUID variantId, @Size(max = 40) String lotNo, LocalDate expiry,
                       @NotNull @Min(1) @Max(99_999) Integer quantity, @NotNull @Min(0) @Max(1_000_000_000L) Long unitCost) {}

    record OpeningRequest(@NotNull UUID branchId, @NotNull LocalDate startDate,
                          @NotEmpty @Size(max = 500) List<@Valid @NotNull LineRequest> lines) {}

    record Id(UUID id) {}

    private final Stock stock;

    StockController(Stock stock) {
        this.stock = stock;
    }

    @GetMapping("/v1/stock")
    Stock.View view() {
        return stock.view(Caller.current());
    }

    @PostMapping("/v1/stock/opening")
    @ResponseStatus(HttpStatus.CREATED)
    Id open(@Valid @RequestBody OpeningRequest request) {
        var lines = request.lines().stream()
                .map(l -> new Stock.Line(l.variantId(), l.lotNo(), l.expiry(), l.quantity(), l.unitCost())).toList();
        return new Id(stock.open(Caller.current(), request.branchId(), request.startDate(), lines));
    }
}
