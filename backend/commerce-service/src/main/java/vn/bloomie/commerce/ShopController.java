package vn.bloomie.commerce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.ApiException;

/**
 * Các API của website, không cần tài khoản nhân viên. Khách đăng nhập thì gửi mã phiên ở {@code X-Customer-Token}.
 * Khách không đăng nhập mà xem hay sửa đơn thì phải gửi kèm số điện thoại đặt hàng.
 */
@RestController
@RequestMapping("/v1/shop")
class ShopController {
    private static final String TOKEN = "X-Customer-Token";
    /** 0 hoặc +84 rồi 9 số, cho phép dấu cách, dấu chấm. */
    private static final String PHONE = "\\s*(?:\\+?84|0)(?:[\\s.\\-\\u00a0]*\\d){9}\\s*";
    private static final String CODE = "\\d{6}";

    record Site(String name, int refundDays, int exchangeDays, List<ShopPlaces.Place> stores, WebSettings.Rules rules, WebSettings.Home home,
                List<Promos.Offer> promos, List<String> popular) {}

    record LineRequest(@NotBlank @Size(max = 180) String slug, @NotNull @Size(max = 80) String variant, @Min(1) @Max(99) int qty) {}

    record ReceiverRequest(@NotBlank @Size(max = 120) String name, @NotNull @Pattern(regexp = PHONE) String phone, @NotBlank @Size(max = 40) String province,
                           @NotBlank @Size(max = 80) String ward, @NotBlank @Size(max = 200) String street, @Size(max = 300) String note) {}

    record OrderRequest(@NotNull UUID requestId, @NotEmpty @Size(max = 50) List<@Valid @NotNull LineRequest> lines,
                        @NotNull @Size(max = 2) List<@NotBlank @Size(max = 30) String> codes, @NotNull WebOrders.Payment payment,
                        @Valid @NotNull ReceiverRequest receiver, Long total) {}

    record PromoRequest(@NotBlank @Size(max = 30) String code) {}

    /** @param phone số điện thoại đặt hàng, bỏ trống khi đơn thuộc tài khoản đang đăng nhập */
    record LookupRequest(@NotBlank @Size(max = 30) String code, @Size(max = 30) String phone) {}

    record PhoneRequest(@Size(max = 30) String phone, @Size(max = 200) String reason) {}

    record Found(WebOrders.Order order, List<WebReturns.Ticket> returns) {}

    record ReviewRequest(@Min(0) @Max(49) int line, @Min(1) @Max(5) int stars, @Size(max = 2000) String text, @Size(max = 3) List<@NotNull String> photos) {}

    record ReviewsRequest(@Size(max = 30) String phone, @NotBlank @Size(max = 120) String name,
                          @NotEmpty @Size(max = 50) List<@Valid @NotNull ReviewRequest> reviews) {}

    record ToRequest(@NotBlank @Size(max = 180) String slug, @NotNull @Size(max = 80) String variant) {}

    record ReturnLineRequest(@Min(0) @Max(49) int line, @Min(1) @Max(99) int qty, @Valid ToRequest to) {}

    record BankRequest(@NotBlank @Size(max = 80) String name, @NotBlank @Size(max = 30) String account, @NotBlank @Size(max = 120) String owner) {
        WebReturns.Bank bank() {
            return new WebReturns.Bank(name, account, owner);
        }
    }

    record ReturnRequest(@Size(max = 30) String phone, @NotBlank @Size(max = 20) String order, @NotNull WebReturns.Kind kind, @NotNull WebReturns.Reason reason,
                         @NotEmpty @Size(max = 50) List<@Valid @NotNull ReturnLineRequest> items, @Size(max = 3) List<@NotNull String> photos,
                         @NotNull WebReturns.Way way, @Valid BankRequest bank) {}

    record PhotosRequest(@Size(max = 30) String phone, @NotEmpty @Size(max = 3) List<@NotNull String> photos) {}

    record BankChange(@Size(max = 30) String phone, @Valid @NotNull BankRequest bank) {}

    record BookingRequest(@NotNull UUID store, @NotNull Bookings.Kind kind, @NotNull LocalDate date, @NotNull LocalTime time,
                          @NotBlank @Size(max = 120) String name, @NotNull @Pattern(regexp = PHONE) String phone, @Size(max = 500) String note) {}

    record MoveRequest(@NotNull LocalDate date, @NotNull LocalTime time) {}

    record RestockRequest(@NotBlank @Size(max = 180) String slug, @NotNull @Size(max = 80) String variant, @NotBlank @Email @Size(max = 120) String email) {}

    record MessageRequest(@NotBlank @Size(max = 120) String name, @NotNull @Pattern(regexp = PHONE) String phone, @NotBlank @Size(max = 2000) String text) {}

    record LoginRequest(@NotBlank @Size(max = 120) String email, @NotBlank @Size(max = 200) String password) {}

    record SignUpRequest(@NotBlank @Size(max = 120) String name, @NotBlank @Email @Size(max = 120) String email, @NotNull @Size(min = 8, max = 64) String password) {}

    record EmailRequest(@NotBlank @Email @Size(max = 120) String email) {}

    record CodeRequest(@NotBlank @Size(max = 120) String email, @NotNull @Pattern(regexp = CODE) String code) {}

    record ResetRequest(@NotBlank @Size(max = 120) String email, @NotNull @Pattern(regexp = CODE) String code, @NotNull @Size(min = 8, max = 64) String password) {}

    record AddressRequest(@NotBlank @Size(max = 120) String name, @NotNull @Pattern(regexp = PHONE) String phone, @NotBlank @Size(max = 40) String province,
                          @NotBlank @Size(max = 80) String ward, @NotBlank @Size(max = 200) String street, boolean isDefault) {}

    record ProfileRequest(@Size(min = 1, max = 120) String name, @Pattern(regexp = "|" + PHONE) String phone, @Size(max = 10) String size,
                          @Size(max = 10) String shoe, @Size(max = 40) String skin, Boolean news, @Size(max = 20) List<@Valid @NotNull AddressRequest> addresses,
                          @Size(max = 200) List<@NotBlank @Size(max = 180) String> favorites) {}

    record Me(WebAccounts.Profile profile, List<WebOrders.Order> orders, List<WebReturns.Ticket> returns, List<Bookings.Booking> bookings) {}

    private final JdbcClient db;
    private final ShopPlaces places;
    private final WebSettings settings;
    private final WebCatalog catalog;
    private final Promos promos;
    private final WebOrders orders;
    private final WebReturns returns;
    private final WebReviews reviews;
    private final Bookings bookings;
    private final WebAccounts accounts;
    private final WebPhotos photos;
    private final Attempts attempts;
    private final WebMailer mail;
    private final Clock clock;

    ShopController(JdbcClient db, ShopPlaces places, WebSettings settings, WebCatalog catalog, Promos promos, WebOrders orders, WebReturns returns,
                   WebReviews reviews, Bookings bookings, WebAccounts accounts, WebPhotos photos, Attempts attempts, WebMailer mail, Clock clock) {
        this.db = db;
        this.places = places;
        this.settings = settings;
        this.catalog = catalog;
        this.promos = promos;
        this.orders = orders;
        this.returns = returns;
        this.reviews = reviews;
        this.bookings = bookings;
        this.accounts = accounts;
        this.photos = photos;
        this.attempts = attempts;
        this.mail = mail;
        this.clock = clock;
    }

    @GetMapping("/site")
    Site site() {
        var shop = places.get();
        return new Site(shop.name(), shop.refundDays(), shop.exchangeDays(), shop.stores(), settings.rules(shop.storeId()),
                settings.home(shop.storeId()).orElse(null), promos.open(shop.storeId()), catalog.popular(shop.storeId()));
    }

    @GetMapping("/products")
    List<WebCatalog.Item> products() {
        return catalog.onSale(places.get());
    }

    @GetMapping("/stock")
    Map<UUID, Integer> stock() {
        return catalog.left(places.get());
    }

    /** Ảnh không đổi nội dung nên trình duyệt giữ luôn. */
    @GetMapping("/photos/{id}")
    ResponseEntity<byte[]> photo(@PathVariable UUID id) {
        return photos.find(id).map(p -> ResponseEntity.ok().contentType(MediaType.parseMediaType(p.type()))
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable()).body(p.data()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/promos/check")
    Promos.Offer checkPromo(@Valid @RequestBody PromoRequest request) {
        return promos.check(places.get().storeId(), request.code());
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    WebOrders.Order order(@RequestHeader(name = TOKEN, required = false) String token, @Valid @RequestBody OrderRequest r) {
        var to = r.receiver();
        return orders.place(accounts.signedIn(token).orElse(null), new WebOrders.Draft(r.requestId(),
                r.lines().stream().map(l -> new WebOrders.Line(l.slug(), l.variant(), l.qty())).toList(), r.codes(), r.payment(),
                new WebOrders.Receiver(to.name(), to.phone(), to.province(), to.ward(), to.street(), to.note()), r.total())).forCustomer();
    }

    @PostMapping("/orders/lookup")
    Found lookup(@RequestHeader(name = TOKEN, required = false) String token, @Valid @RequestBody LookupRequest request) {
        var order = orders.lookup(accounts.signedIn(token).orElse(null), request.code(), request.phone());
        return new Found(order.forCustomer(), returns.ofOrder(order.id()));
    }

    @PostMapping("/orders/{code}/cancel")
    WebOrders.Order cancel(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable String code, @Valid @RequestBody PhoneRequest request) {
        return orders.cancel(own(token, code, request.phone()), request.reason()).forCustomer();
    }

    @PostMapping("/orders/{code}/reviews")
    Map<String, Integer> review(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable String code, @Valid @RequestBody ReviewsRequest r) {
        return Map.of("sent", reviews.send(own(token, code, r.phone()), r.name(),
                r.reviews().stream().map(d -> new WebReviews.Draft(d.line(), d.stars(), d.text(), d.photos())).toList()));
    }

    @PostMapping("/returns")
    @ResponseStatus(HttpStatus.CREATED)
    WebReturns.Ticket sendReturn(@RequestHeader(name = TOKEN, required = false) String token, @Valid @RequestBody ReturnRequest r) {
        return returns.send(own(token, r.order(), r.phone()), new WebReturns.Draft(r.kind(), r.reason(),
                r.items().stream().map(i -> new WebReturns.Picked(i.line(), i.qty(), i.to() == null ? null : new WebReturns.To(i.to().slug(), i.to().variant())))
                        .toList(), r.photos(), r.way(), r.bank() == null ? null : r.bank().bank()));
    }

    @PostMapping("/returns/{code}/cancel")
    WebReturns.Ticket cancelReturn(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable String code, @Valid @RequestBody PhoneRequest request) {
        return returns.cancel(ownReturn(token, code, request.phone()));
    }

    @PostMapping("/returns/{code}/photos")
    WebReturns.Ticket addPhotos(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable String code, @Valid @RequestBody PhotosRequest request) {
        return returns.addPhotos(ownReturn(token, code, request.phone()), request.photos());
    }

    @PutMapping("/returns/{code}/bank")
    WebReturns.Ticket changeBank(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable String code, @Valid @RequestBody BankChange request) {
        return returns.changeBank(ownReturn(token, code, request.phone()), request.bank().bank());
    }

    @GetMapping("/stores/{id}/slots")
    Map<LocalDate, List<LocalTime>> fullSlots(@PathVariable UUID id) {
        return bookings.full(id);
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    Bookings.Booking book(@RequestHeader(name = TOKEN, required = false) String token, @Valid @RequestBody BookingRequest r) {
        return bookings.book(accounts.signedIn(token).orElse(null),
                new Bookings.Draft(r.store(), r.kind(), r.date(), r.time(), r.name(), r.phone(), r.note()));
    }

    @PostMapping("/bookings/{id}/move")
    Bookings.Booking move(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable UUID id, @Valid @RequestBody MoveRequest request) {
        return bookings.move(accounts.require(token), id, request.date(), request.time());
    }

    @PostMapping("/bookings/{id}/cancel")
    Bookings.Booking cancelBooking(@RequestHeader(name = TOKEN, required = false) String token, @PathVariable UUID id) {
        return bookings.cancel(accounts.require(token), id);
    }

    /** Có hàng lại thì gửi một email, xem {@link WebChores}. */
    @PostMapping("/restock")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void restock(@Valid @RequestBody RestockRequest request) {
        var email = request.email().strip().toLowerCase(java.util.Locale.ROOT);
        attempts.claim("restock:" + email, 10, Duration.ofHours(1));
        db.sql("INSERT INTO restock_request (id, variant_id, email) SELECT gen_random_uuid(), v.id, :email " + """
                FROM product_variant v JOIN product p ON p.id = v.product_id WHERE p.web_slug = :slug AND p.web_enabled AND\s""" + WebCatalog.OPTION + """
                 = :variant AND NOT EXISTS (SELECT FROM restock_request WHERE variant_id = v.id AND email = :email AND notified_at IS NULL)""")
                .param("email", email).param("slug", request.slug()).param("variant", request.variant()).update();
    }

    @PostMapping("/messages")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void message(@Valid @RequestBody MessageRequest request) {
        var phone = Texts.phone(request.phone());
        attempts.claim("message:" + phone, 5, Duration.ofHours(1));
        var name = Texts.tidy(request.name());
        db.sql("INSERT INTO web_message (id, store_id, name, phone, text, created_at) VALUES (?, ?, ?, ?, ?, ?)")
                .params(UUID.randomUUID(), places.get().storeId(), name, phone, request.text().strip(), Timestamp.from(clock.instant())).update();
        mail.toShop("Khách nhắn trên website: " + name, name + ", số điện thoại " + phone + ", nhắn:\n\n" + request.text().strip());
    }

    @PostMapping("/auth/sign-in")
    WebAccounts.Session signIn(@Valid @RequestBody LoginRequest request) {
        return accounts.signIn(request.email(), request.password());
    }

    @PostMapping("/auth/sign-out")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void signOut(@RequestHeader(name = TOKEN, required = false) String token) {
        accounts.signOut(token);
    }

    @PostMapping("/auth/sign-up")
    WebAccounts.Sent signUp(@Valid @RequestBody SignUpRequest request) {
        return accounts.startSignUp(places.get().storeId(), request.name(), request.email(), request.password());
    }

    @PostMapping("/auth/sign-up/confirm")
    WebAccounts.Session confirmSignUp(@Valid @RequestBody CodeRequest request) {
        return accounts.finishSignUp(request.email(), request.code());
    }

    @PostMapping("/auth/code")
    WebAccounts.Sent requestCode(@Valid @RequestBody EmailRequest request) {
        return accounts.requestCode(request.email());
    }

    @PostMapping("/auth/code/check")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void checkCode(@Valid @RequestBody CodeRequest request) {
        accounts.checkCode(request.email(), request.code());
    }

    @PostMapping("/auth/reset")
    WebAccounts.Session reset(@Valid @RequestBody ResetRequest request) {
        return accounts.reset(request.email(), request.code(), request.password());
    }

    @GetMapping("/me")
    Me me(@RequestHeader(name = TOKEN, required = false) String token) {
        var account = accounts.require(token);
        return new Me(accounts.profile(account), orders.of(account).stream().map(WebOrders.Order::forCustomer).toList(), returns.of(account),
                bookings.of(account));
    }

    @PutMapping("/me")
    WebAccounts.Profile change(@RequestHeader(name = TOKEN, required = false) String token, @Valid @RequestBody ProfileRequest r) {
        var account = accounts.require(token);
        if (r.name() != null && r.name().isBlank()) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Nhập họ tên.");
        accounts.save(account, new WebAccounts.Change(r.name(), r.phone(), r.size(), r.shoe(), r.skin(), r.news(), r.addresses() == null ? null
                : r.addresses().stream().map(a -> new WebAccounts.Address(null, a.name(), a.phone(), a.province(), a.ward(), a.street(), a.isDefault())).toList(),
                r.favorites()));
        return accounts.profile(accounts.require(token));
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@RequestHeader(name = TOKEN, required = false) String token) {
        accounts.remove(accounts.require(token));
    }

    private UUID own(String token, String code, String phone) {
        return orders.authorize(accounts.signedIn(token).orElse(null), code, phone);
    }

    private UUID ownReturn(String token, String code, String phone) {
        return returns.authorize(accounts.signedIn(token).orElse(null), code, phone);
    }
}
