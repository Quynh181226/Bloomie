package vn.bloomie.commerce;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Trang quản trị của website: đơn (W-20), đổi trả (W-22), đánh giá (W-23), lịch hẹn (W-24) và W-33 → W-36. */
@RestController
class WebAdminController {
    record Id(UUID id) {}

    record PaidRequest(@Size(max = 40) String reference) {}

    record ReferenceRequest(@NotBlank @Size(max = 40) String reference) {}

    record ShipRequest(@NotBlank @Size(max = 60) String carrier, @NotBlank @Size(max = 40) String trackingNo) {}

    record CountRequest(@NotNull UUID lineId, @Min(0) @Max(9999) int good) {}

    record RestockRequest(@NotNull List<@Valid @NotNull CountRequest> lines, @Size(max = 300) String note) {}

    record CancelRequest(@NotBlank @Size(max = 200) String reason, @Size(max = 300) String message) {}

    record TextRequest(@NotBlank @Size(max = 300) String text) {}

    record ReplyRequest(@Size(max = 1000) String text) {}

    record ReceiveRequest(@NotNull UUID branchId) {}

    record PlacedRequest(@NotNull UUID lineId, @NotNull WebReturns.Destination destination) {}

    /** @param note bắt buộc khi hàng khác lời khách, vì đó là lý do từ chối báo cho khách */
    record InspectRequest(boolean asDescribed, @Size(max = 300) String note, @NotNull List<@Valid @NotNull PlacedRequest> lines) {}

    record ProductRequest(@Size(max = 160) String webName, @Size(max = 4000) String description, JsonNode details, @Min(1) @Max(1_000_000_000L) Long was,
                          boolean isNew, boolean reviewsOn, boolean online, @NotNull @Size(max = 8) List<@NotBlank String> photos) {}

    record AssignRequest(UUID personId, @Size(max = 120) String name) {}

    record SeatRequest(@NotNull LocalTime time, @Min(0) @Max(20) int seats) {}

    record SeatsRequest(@NotNull @Size(max = 24) List<@Valid @NotNull SeatRequest> seats) {}

    record BlockRequest(@NotNull UUID store, @NotNull LocalDate day, @NotNull LocalTime from, @NotNull LocalTime to, @NotBlank @Size(max = 120) String reason) {}

    record PromoRequest(@NotBlank @Size(max = 30) String code, @NotNull Promos.Kind kind, @DecimalMin("0.01") @DecimalMax("100") BigDecimal percent,
                        @Min(1) @Max(1_000_000_000L) Long amount, @Min(0) @Max(1_000_000_000L) long minOrder, List<@NotNull Industry> industries,
                        @NotNull Instant startsAt, @NotNull Instant endsAt, @Min(1) Integer maxUses) {
        Promos.Details details() {
            return new Promos.Details(code, kind, percent, amount, minOrder, industries, startsAt, endsAt, maxUses);
        }
    }

    record ActiveRequest(@NotNull Boolean active) {}

    record Settings(WebSettings.Rules rules, int refundDays, int exchangeDays) {}

    private final ShopPlaces places;
    private final WebOrders orders;
    private final WebReturns returns;
    private final WebCatalog catalog;
    private final WebReviews reviews;
    private final Bookings bookings;
    private final Promos promos;
    private final WebSettings settings;

    WebAdminController(ShopPlaces places, WebOrders orders, WebReturns returns, WebCatalog catalog, WebReviews reviews, Bookings bookings,
                       Promos promos, WebSettings settings) {
        this.places = places;
        this.orders = orders;
        this.returns = returns;
        this.catalog = catalog;
        this.reviews = reviews;
        this.bookings = bookings;
        this.promos = promos;
        this.settings = settings;
    }

    @GetMapping("/v1/web-orders")
    WebOrders.Managed orders() {
        return orders.managed(Caller.current());
    }

    @PostMapping("/v1/web-orders/{id}/paid")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void paid(@PathVariable UUID id, @Valid @RequestBody PaidRequest request) {
        orders.paid(Caller.current(), id, request.reference());
    }

    @PostMapping("/v1/web-orders/{id}/pack")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pack(@PathVariable UUID id) {
        orders.pack(Caller.current(), id);
    }

    @PostMapping("/v1/web-orders/{id}/ship")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void ship(@PathVariable UUID id, @Valid @RequestBody ShipRequest request) {
        orders.ship(Caller.current(), id, request.carrier(), request.trackingNo());
    }

    @PostMapping("/v1/web-orders/{id}/complete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void complete(@PathVariable UUID id) {
        orders.complete(Caller.current(), id);
    }

    @PostMapping("/v1/web-orders/{id}/fail")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void fail(@PathVariable UUID id) {
        orders.fail(Caller.current(), id);
    }

    @PostMapping("/v1/web-orders/{id}/restock")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void restock(@PathVariable UUID id, @Valid @RequestBody RestockRequest request) {
        orders.restock(Caller.current(), id, request.lines().stream().map(l -> new WebOrders.Counted(l.lineId(), l.good())).toList(), request.note());
    }

    @PostMapping("/v1/web-orders/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@PathVariable UUID id, @Valid @RequestBody CancelRequest request) {
        orders.cancel(Caller.current(), id, request.reason(), request.message());
    }

    @PostMapping("/v1/web-orders/{id}/refund")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void refundOrder(@PathVariable UUID id, @Valid @RequestBody ReferenceRequest request) {
        orders.refunded(Caller.current(), id, request.reference());
    }

    @GetMapping("/v1/web-returns")
    List<WebReturns.Ticket> returns() {
        return returns.all(Caller.current());
    }

    @PostMapping("/v1/web-returns/{id}/ask")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void ask(@PathVariable UUID id, @Valid @RequestBody TextRequest request) {
        returns.ask(Caller.current(), id, request.text());
    }

    @PostMapping("/v1/web-returns/{id}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reject(@PathVariable UUID id, @Valid @RequestBody TextRequest request) {
        returns.reject(Caller.current(), id, request.text());
    }

    @PostMapping("/v1/web-returns/{id}/approve")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void approve(@PathVariable UUID id) {
        returns.approve(Caller.current(), id);
    }

    @PostMapping("/v1/web-returns/{id}/receive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void receive(@PathVariable UUID id, @Valid @RequestBody ReceiveRequest request) {
        returns.receive(Caller.current(), id, request.branchId());
    }

    @PostMapping("/v1/web-returns/{id}/inspect")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void inspect(@PathVariable UUID id, @Valid @RequestBody InspectRequest request) {
        returns.inspect(Caller.current(), id, request.asDescribed(), request.note(),
                request.lines().stream().map(l -> new WebReturns.Placed(l.lineId(), l.destination())).toList());
    }

    @PostMapping("/v1/web-returns/{id}/refund")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void refundReturn(@PathVariable UUID id, @Valid @RequestBody ReferenceRequest request) {
        returns.refunded(Caller.current(), id, request.reference());
    }

    @PostMapping("/v1/web-returns/{id}/bank-wrong")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void bankWrong(@PathVariable UUID id) {
        returns.wrongBank(Caller.current(), id);
    }

    @GetMapping("/v1/web-products")
    List<WebCatalog.Managed> products() {
        return catalog.all(Caller.current(), places.get().warehouse());
    }

    @PutMapping("/v1/web-products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeProduct(@PathVariable UUID id, @Valid @RequestBody ProductRequest r) {
        catalog.change(Caller.current(), id, new WebCatalog.Details(r.webName(), r.description(), r.details(), r.was(), r.isNew(), r.reviewsOn(), r.online(),
                r.photos()));
    }

    @PostMapping("/v1/web-products/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hideProduct(@PathVariable UUID id) {
        catalog.hide(Caller.current(), id);
    }

    @GetMapping("/v1/web-reviews")
    List<WebReviews.Managed> reviews() {
        return reviews.all(Caller.current());
    }

    @PutMapping("/v1/web-reviews/{id}/reply")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reply(@PathVariable UUID id, @Valid @RequestBody ReplyRequest request) {
        reviews.reply(Caller.current(), id, request.text());
    }

    @PostMapping("/v1/web-reviews/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hideReview(@PathVariable UUID id, @Valid @RequestBody TextRequest request) {
        reviews.hide(Caller.current(), id, request.text());
    }

    @PostMapping("/v1/web-reviews/{id}/show")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void showReview(@PathVariable UUID id) {
        reviews.show(Caller.current(), id);
    }

    @GetMapping("/v1/bookings")
    Bookings.Board bookings(@RequestParam UUID store) {
        return bookings.board(Caller.current(), store);
    }

    @PutMapping("/v1/bookings/{id}/assignee")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void assign(@PathVariable UUID id, @Valid @RequestBody AssignRequest request) {
        bookings.assign(Caller.current(), id, request.personId(), request.name());
    }

    @PostMapping("/v1/bookings/{id}/no-show")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void noShow(@PathVariable UUID id) {
        bookings.noShow(Caller.current(), id);
    }

    @PutMapping("/v1/booking-seats/{store}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void seats(@PathVariable UUID store, @Valid @RequestBody SeatsRequest request) {
        bookings.setSeats(Caller.current(), store, request.seats().stream().map(s -> new Bookings.Seat(s.time(), s.seats())).toList());
    }

    @PostMapping("/v1/booking-blocks")
    @ResponseStatus(HttpStatus.CREATED)
    Id block(@Valid @RequestBody BlockRequest r) {
        return new Id(bookings.block(Caller.current(), r.store(), r.day(), r.from(), r.to(), r.reason()));
    }

    @DeleteMapping("/v1/booking-blocks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void unblock(@PathVariable UUID id) {
        bookings.unblock(Caller.current(), id);
    }

    @GetMapping("/v1/promos")
    List<Promos.Promo> promos() {
        return promos.all(Caller.current());
    }

    @PostMapping("/v1/promos")
    @ResponseStatus(HttpStatus.CREATED)
    Id addPromo(@Valid @RequestBody PromoRequest request) {
        return new Id(promos.add(Caller.current(), request.details()));
    }

    @PutMapping("/v1/promos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changePromo(@PathVariable UUID id, @Valid @RequestBody PromoRequest request) {
        promos.change(Caller.current(), id, request.details());
    }

    @PutMapping("/v1/promos/{id}/active")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void stopPromo(@PathVariable UUID id, @Valid @RequestBody ActiveRequest request) {
        promos.setActive(Caller.current(), id, request.active());
    }

    @GetMapping("/v1/web-settings")
    Settings settings() {
        var caller = Caller.current();
        caller.requireAnywhere(Permission.WEB_SETTINGS, Action.VIEW);
        var shop = places.get();
        return new Settings(settings.rules(caller.requireStore()), shop.refundDays(), shop.exchangeDays());
    }

    @PutMapping("/v1/web-settings")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeSettings(@Valid @RequestBody WebSettings.Rules request) {
        settings.change(Caller.current(), request);
    }

    /** Trống khi chưa ai sửa, app dùng thứ tự có sẵn. */
    @GetMapping("/v1/web-home")
    HomeReply home() {
        var caller = Caller.current();
        caller.requireAnywhere(Permission.WEB_HOME, Action.VIEW);
        return new HomeReply(settings.home(caller.requireStore()).orElse(null));
    }

    record HomeReply(WebSettings.Home home) {}

    @PutMapping("/v1/web-home")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeHome(@Valid @RequestBody WebSettings.Home request) {
        settings.changeHome(Caller.current(), request);
    }
}
