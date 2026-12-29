package vn.bloomie.commerce;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.commerce.WebAccounts.Account;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Lịch hẹn tư vấn da và phối đồ tại cửa hàng (FR-WEB-11, W-24). */
@Service
class Bookings {
    enum Kind { SKIN, STYLING }

    enum Status { BOOKED, DONE, CANCELLED, NO_SHOW }

    record Draft(UUID store, Kind kind, LocalDate date, LocalTime time, String name, String phone, String note) {}

    record Booking(UUID id, UUID store, Kind kind, LocalDate date, LocalTime time, String name, String phone, String note, Status status,
                   UUID assigneeId, String assigneeName) {}

    record Seat(LocalTime time, int seats) {}

    record Block(UUID id, LocalDate day, LocalTime from, LocalTime to, String reason) {}

    record Board(List<Booking> bookings, List<Seat> seats, List<Block> blocks) {}

    private record Taken(LocalDate day, LocalTime time, int count) {}

    /** Giờ hẹn trong ngày theo Figma S-41. */
    static final List<LocalTime> SLOTS = List.of(LocalTime.of(9, 0), LocalTime.of(10, 0), LocalTime.of(11, 0), LocalTime.of(14, 0), LocalTime.of(15, 0),
            LocalTime.of(16, 0), LocalTime.of(18, 0), LocalTime.of(19, 0));
    /** Khách đặt được trong 6 ngày, tính cả hôm nay. */
    static final int DAYS = 6;
    static final Duration NOTICE = Duration.ofHours(2);
    private static final int PER_HOUR = 5;
    private static final String SELECT = """
            SELECT id, branch_id, service, starts_at, customer_name, phone, note, status, assignee_id, assignee_name FROM booking WHERE\s""";

    private final JdbcClient db;
    private final TransactionTemplate tx;
    private final ShopPlaces places;
    private final Attempts attempts;
    private final Outbox outbox;
    private final Clock clock;

    Bookings(JdbcClient db, TransactionTemplate tx, ShopPlaces places, Attempts attempts, Outbox outbox, Clock clock) {
        this.db = db;
        this.tx = tx;
        this.places = places;
        this.attempts = attempts;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** Các giờ đã hết chỗ hoặc bị khóa, theo từng ngày khách còn đặt được. */
    Map<LocalDate, List<LocalTime>> full(UUID store) {
        requireStore(store);
        var today = CommerceConfig.today(clock);
        var seats = seats(store).stream().collect(Collectors.toMap(Seat::time, Seat::seats));
        var blocks = blocks(store, today);
        var taken = db.sql("""
                SELECT (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS day, (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time AS time, count(*)::int AS count
                FROM booking WHERE branch_id = ? AND status <> 'CANCELLED' AND starts_at >= ? GROUP BY 1, 2""")
                .params(store, Timestamp.from(at(today, LocalTime.MIN))).query(Taken.class).list();
        var full = new LinkedHashMap<LocalDate, List<LocalTime>>();
        for (var i = 0; i < DAYS; i++) {
            var day = today.plusDays(i);
            full.put(day, SLOTS.stream().filter(time -> blocked(blocks, day, time)
                    || taken.stream().filter(t -> t.day().equals(day) && t.time().equals(time)).mapToInt(Taken::count).sum() >= seats.get(time)).toList());
        }
        return full;
    }

    Booking book(Account account, Draft draft) {
        requireStore(draft.store());
        var phone = Texts.phone(draft.phone());
        attempts.claim("booking:" + phone, PER_HOUR, Duration.ofHours(1));
        return tx.execute(t -> create(account, draft, phone));
    }

    private Booking create(Account account, Draft draft, String phone) {
        requireFree(draft.store(), draft.date(), draft.time());
        var id = UUID.randomUUID();
        db.sql("""
                INSERT INTO booking (id, branch_id, service, customer_name, phone, email, starts_at, status, note, account_id, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'BOOKED', ?, ?, ?)""")
                .params(Arrays.asList(id, draft.store(), draft.kind().name(), Texts.tidy(draft.name()), phone, account == null ? null : account.email(),
                        Timestamp.from(at(draft.date(), draft.time())), Texts.tidyOrNull(draft.note()), account == null ? null : account.id(),
                        Timestamp.from(clock.instant()))).update();
        return one(id);
    }

    /** Đổi giờ ở cùng cửa hàng. */
    @Transactional
    Booking move(Account account, UUID id, LocalDate date, LocalTime time) {
        var booking = changeable(account, id);
        requireFree(booking.store(), date, time);
        db.sql("UPDATE booking SET starts_at = ?, assignee_id = NULL, assignee_name = NULL WHERE id = ?").params(Timestamp.from(at(date, time)), id).update();
        return one(id);
    }

    @Transactional
    Booking cancel(Account account, UUID id) {
        changeable(account, id);
        db.sql("UPDATE booking SET status = 'CANCELLED' WHERE id = ?").param(id).update();
        return one(id);
    }

    List<Booking> of(Account account) {
        return db.sql(SELECT + "account_id = ? AND status = 'BOOKED' AND starts_at > ? ORDER BY starts_at")
                .params(account.id(), Timestamp.from(clock.instant().minus(Duration.ofHours(1)))).query(Bookings::row).list();
    }

    Board board(Caller caller, UUID store) {
        requireStore(store);
        caller.require(Permission.BOOKING, Action.VIEW, store);
        var today = CommerceConfig.today(clock);
        return new Board(db.sql(SELECT + "branch_id = ? AND status <> 'CANCELLED' AND starts_at >= ? ORDER BY starts_at, created_at")
                .params(store, Timestamp.from(at(today, LocalTime.MIN))).query(Bookings::row).list(), seats(store), blocks(store, today));
    }

    @Transactional
    void assign(Caller caller, UUID id, UUID person, String name) {
        requireStatus(staff(caller, id), Status.BOOKED);
        db.sql("UPDATE booking SET assignee_id = ?, assignee_name = ? WHERE id = ?")
                .params(Arrays.asList(person, person == null ? null : Texts.tidyOrNull(name), id)).update();
        outbox.audit(caller.userId(), "booking", id, "BOOKING_ASSIGNED", null, person);
    }

    @Transactional
    void noShow(Caller caller, UUID id) {
        var booking = staff(caller, id);
        requireStatus(booking, Status.BOOKED);
        if (at(booking.date(), booking.time()).isAfter(clock.instant())) {
            throw new ApiException(HttpStatus.CONFLICT, "BOOKING_AHEAD", "Chưa tới giờ hẹn nên chưa ghi được Khách không tới.");
        }
        db.sql("UPDATE booking SET status = 'NO_SHOW' WHERE id = ?").param(id).update();
        outbox.audit(caller.userId(), "booking", id, "BOOKING_NO_SHOW", null, null);
    }

    /** Số khách đón được ở mỗi giờ. Giảm xuống không đụng tới lịch đã đặt. */
    @Transactional
    void setSeats(Caller caller, UUID store, List<Seat> seats) {
        requireStore(store);
        caller.require(Permission.BOOKING, Action.UPDATE, store);
        for (var seat : seats) {
            if (!SLOTS.contains(seat.time())) throw invalid("Giờ này không nhận lịch hẹn.");
            db.sql("INSERT INTO booking_slot (branch_id, time, seats) VALUES (?, ?, ?) ON CONFLICT (branch_id, time) DO UPDATE SET seats = excluded.seats")
                    .params(store, seat.time(), seat.seats()).update();
        }
        outbox.audit(caller.userId(), "booking_slot", store, "BOOKING_SEATS_CHANGED", null, seats);
    }

    @Transactional
    UUID block(Caller caller, UUID store, LocalDate day, LocalTime from, LocalTime to, String reason) {
        requireStore(store);
        caller.require(Permission.BOOKING, Action.CREATE, store);
        if (to.isBefore(from)) throw invalid("Giờ kết thúc phải sau giờ bắt đầu.");
        if (day.isBefore(CommerceConfig.today(clock))) throw invalid("Chọn từ hôm nay trở đi.");
        var id = UUID.randomUUID();
        db.sql("INSERT INTO booking_block (id, branch_id, day, from_time, to_time, reason, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .params(id, store, day, from, to, Texts.tidy(reason), caller.userId()).update();
        outbox.audit(caller.userId(), "booking_block", id, "BOOKING_BLOCKED", null, Map.of("store", store, "day", day, "from", from, "to", to));
        return id;
    }

    @Transactional
    void unblock(Caller caller, UUID id) {
        var store = db.sql("SELECT branch_id FROM booking_block WHERE id = ?").param(id).query(UUID.class).optional().orElseThrow(Bookings::notFound);
        caller.require(Permission.BOOKING, Action.UPDATE, store);
        db.sql("DELETE FROM booking_block WHERE id = ?").param(id).update();
        outbox.audit(caller.userId(), "booking_block", id, "BOOKING_UNBLOCKED", null, null);
    }

    /** Khóa theo cửa hàng rồi mới đếm, nên hai khách không cùng lấy chỗ cuối. */
    private void requireFree(UUID store, LocalDate date, LocalTime time) {
        db.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))").param("booking-day:" + store + date).query().singleRow();
        var full = full(store).get(date);
        if (full == null || !SLOTS.contains(time) || !at(date, time).isAfter(clock.instant()) || full.contains(time)) {
            throw new ApiException(HttpStatus.CONFLICT, "SLOT_FULL", "Giờ %s ngày %02d/%02d vừa hết chỗ. Chọn giờ khác."
                    .formatted(time, date.getDayOfMonth(), date.getMonthValue()));
        }
    }

    private Booking changeable(Account account, UUID id) {
        var booking = db.sql(SELECT + "id = ? AND account_id = ? FOR UPDATE").params(id, account.id()).query(Bookings::row).optional()
                .orElseThrow(Bookings::notFound);
        requireStatus(booking, Status.BOOKED);
        if (at(booking.date(), booking.time()).isBefore(clock.instant().plus(NOTICE))) {
            throw new ApiException(HttpStatus.CONFLICT, "BOOKING_LATE", "Còn dưới 2 tiếng là tới giờ hẹn nên không đổi hoặc hủy trên web được.");
        }
        return booking;
    }

    private Booking staff(Caller caller, UUID id) {
        var booking = db.sql(SELECT + "id = ? FOR UPDATE").param(id).query(Bookings::row).optional().orElseThrow(Bookings::notFound);
        caller.require(Permission.BOOKING, Action.UPDATE, booking.store());
        return booking;
    }

    private static void requireStatus(Booking booking, Status status) {
        if (booking.status() != status) throw new ApiException(HttpStatus.CONFLICT, "BOOKING_CHANGED", "Lịch hẹn này vừa thay đổi. Bạn tải lại nhé.");
    }

    /** Kho tổng không tiếp khách nên không nhận lịch hẹn. */
    private void requireStore(UUID store) {
        if (places.get().stores().stream().noneMatch(p -> p.id().equals(store))) throw notFound();
    }

    private Booking one(UUID id) {
        return db.sql(SELECT + "id = ?").param(id).query(Bookings::row).single();
    }

    private List<Seat> seats(UUID store) {
        var set = db.sql("SELECT time, seats FROM booking_slot WHERE branch_id = ?").param(store).query(Seat.class).list().stream()
                .collect(Collectors.toMap(Seat::time, Seat::seats));
        return SLOTS.stream().map(time -> new Seat(time, set.getOrDefault(time, 1))).toList();
    }

    private List<Block> blocks(UUID store, LocalDate from) {
        return db.sql("""
                SELECT id, day, from_time AS "from", to_time AS "to", reason FROM booking_block
                WHERE branch_id = ? AND day >= ? ORDER BY day, from_time""").params(store, from).query(Block.class).list();
    }

    private static boolean blocked(List<Block> blocks, LocalDate day, LocalTime time) {
        return blocks.stream().anyMatch(b -> b.day().equals(day) && !time.isBefore(b.from()) && !time.isAfter(b.to()));
    }

    private static Instant at(LocalDate date, LocalTime time) {
        return date.atTime(time).atZone(CommerceConfig.SHOP_TIME).toInstant();
    }

    private static Booking row(java.sql.ResultSet r, int n) throws java.sql.SQLException {
        var start = r.getTimestamp("starts_at").toInstant().atZone(CommerceConfig.SHOP_TIME);
        var note = r.getString("note");
        return new Booking(r.getObject("id", UUID.class), r.getObject("branch_id", UUID.class), Kind.valueOf(r.getString("service")), start.toLocalDate(),
                start.toLocalTime(), r.getString("customer_name"), r.getString("phone"), note == null ? "" : note, Status.valueOf(r.getString("status")),
                r.getObject("assignee_id", UUID.class), r.getString("assignee_name"));
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "BOOKING_INVALID", message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy lịch hẹn hoặc cửa hàng này.");
    }
}
