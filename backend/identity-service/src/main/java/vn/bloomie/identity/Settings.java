package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.UUID;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/**
 * Cài đặt chung của cả Bloomie (W-98, W-99): ngưỡng, quy định đổi trả, ngày lễ, tên và địa chỉ.
 * Bảng `setting` chỉ giữ mục đã đổi, mục chưa đổi lấy mức ban đầu ở đây.
 */
@Service
class Settings {
    /** @param initial mức đã duyệt; min và max là giả định, PO chưa chốt */
    private record Rule(Object initial, int min, int max) {
        boolean accepts(Object value) {
            return initial instanceof Boolean ? value instanceof Boolean : value instanceof Integer n && n >= min && n <= max;
        }
    }

    private static final int MONEY = 10_000_000;
    private static final Map<String, Rule> RULES = Map.ofEntries(
            // Ngưỡng (FR-SYS-12)
            number("discountPct", 10, 0, 100), number("nearExpiryDays", 60, 1, 365), number("receivingMinDays", 60, 0, 365),
            number("lateGraceMin", 5, 0, 60), number("cashGap", 200_000, 0, MONEY), number("earlyMin", 30, 0, 120),
            number("lateCount", 3, 1, 31), number("gapCount", 3, 1, 31),
            // Máy quầy, ảnh chấm công, mức để lại két (BR-40), cách trả tiền
            number("autoLockMin", 15, 1, 60), number("photoDays", 60, 1, 365), flag("takePhoto", true),
            number("floatKeep", 1_000_000, 0, MONEY), number("floatGap", 50_000, 0, MONEY),
            flag("payTransfer", true), flag("payCard", true), flag("payWallet", true),
            // Đổi trả (BR-05). Hạn tính bằng ngày, 0 là trong ngày mua.
            number("storeRefund", 0, 0, 90), number("storeExchange", 7, 0, 90),
            number("webRefund", 7, 0, 90), number("webExchange", 7, 0, 90),
            flag("dropCodeBelowLevel", true), flag("chargeKeptGift", true),
            flag("refundCheaperSwap", true), flag("chargeFirstDelivery", false));

    private static final String HOLIDAYS = "holidays";
    /** Hệ số ngày lễ thấp nhất theo luật (BR-17). */
    private static final int MIN_HOLIDAY_RATE = 300;

    record Holiday(UUID id, String name, LocalDate from, LocalDate to, int rate) {}

    record View(Map<String, Object> values, String shopName, Map<UUID, String> addresses, List<Holiday> holidays) {}

    /** Chỉ gồm mục muốn đổi, phần không có thì để null. */
    record Change(Map<String, Object> values, String shopName, Map<UUID, String> addresses) {}

    /** Phần của chấm công. Máy quầy đọc được, không cần quyền xem Cài đặt. */
    record AttendanceRules(int lateGraceMin, int earlyMin, int lateCount, int photoDays, boolean takePhoto) {}

    private record Address(UUID id, String address) {}

    private final JdbcClient db;
    private final Accounts accounts;
    private final AuditLog audit;
    private final ObjectMapper json;
    private final Clock clock;

    Settings(JdbcClient db, Accounts accounts, AuditLog audit, ObjectMapper json, Clock clock) {
        this.db = db;
        this.accounts = accounts;
        this.audit = audit;
        this.json = json;
        this.clock = clock;
    }

    View view(Caller caller) {
        var store = accounts.storeOf(caller);
        var addresses = addresses(store);
        if (addresses.keySet().stream().noneMatch(place -> caller.can(Permission.THRESHOLD, Action.VIEW, place))) {
            throw Caller.forbidden();
        }
        return new View(values(store), shopName(store), addresses, holidays(store));
    }

    /** Mức mới chỉ áp cho giao dịch từ lúc này trở đi: giao dịch đã lưu giữ mức của nó (FR-SYS-12). */
    @Transactional
    void change(Caller caller, Change wanted) {
        var store = lock(caller);
        var before = new LinkedHashMap<String, Object>();
        var after = new LinkedHashMap<String, Object>();

        if (wanted.values() != null) {
            var current = values(store);
            var next = new TreeMap<>(current);
            wanted.values().forEach((key, value) -> {
                var rule = RULES.get(key);
                if (rule == null || !rule.accepts(value)) throw invalid("Mức nhập cho " + key + " chưa đúng.");
                next.put(key, value);
            });
            if ((int) next.get("floatGap") >= (int) next.get("floatKeep")) {
                throw invalid("Mức được lệch phải nhỏ hơn mức để lại két.");
            }
            if ((int) next.get("storeExchange") < (int) next.get("storeRefund")
                    || (int) next.get("webExchange") < (int) next.get("webRefund")) {
                throw invalid("Hạn đổi món không được ngắn hơn hạn hoàn tiền.");
            }
            next.forEach((key, value) -> {
                if (value.equals(current.get(key))) return;
                save(caller, store, key, value);
                before.put(key, current.get(key));
                after.put(key, value);
            });
        }

        if (wanted.shopName() != null) {
            var old = shopName(store);
            var name = wanted.shopName().strip();
            if (name.isEmpty()) throw invalid("Nhập tên cửa hàng.");
            if (!name.equals(old)) {
                db.sql("UPDATE store SET name = ? WHERE id = ?").params(name, store).update();
                before.put("shopName", old);
                after.put("shopName", name);
            }
        }

        if (wanted.addresses() != null) {
            var current = addresses(store);
            wanted.addresses().forEach((place, typed) -> {
                if (!current.containsKey(place)) throw notFound();
                var address = Objects.requireNonNullElse(typed, "").strip();
                if (address.equals(current.get(place))) return;
                db.sql("UPDATE branch SET address = ? WHERE id = ?").params(address, place).update();
                before.put("address " + place, current.get(place));
                after.put("address " + place, address);
            });
        }

        if (!after.isEmpty()) audit.add(null, caller.userId(), "setting", store, "SETTINGS_CHANGED", before, after);
    }

    @Transactional
    UUID addHoliday(Caller caller, Holiday holiday) {
        var store = lock(caller);
        saveHoliday(caller, store, null, holiday);
        return holiday.id();
    }

    @Transactional
    void changeHoliday(Caller caller, Holiday holiday) {
        var store = lock(caller);
        var old = holidays(store).stream().filter(h -> h.id().equals(holiday.id())).findFirst().orElseThrow(Settings::notFound);
        saveHoliday(caller, store, old, holiday);
    }

    private void saveHoliday(Caller caller, UUID store, Holiday old, Holiday wanted) {
        if (wanted.to().isBefore(wanted.from())) throw invalid("Ngày cuối không được trước ngày bắt đầu.");
        if (wanted.rate() < MIN_HOLIDAY_RATE) throw invalid("Hệ số ngày lễ không thấp hơn " + MIN_HOLIDAY_RATE + "%.");
        var list = new ArrayList<>(holidays(store));
        list.remove(old);
        list.stream().filter(h -> !h.from().isAfter(wanted.to()) && !h.to().isBefore(wanted.from())).findFirst().ifPresent(h -> {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "HOLIDAY_CLASH", "Trùng ngày với " + h.name() + ".");
        });
        list.add(wanted);
        list.sort(Comparator.comparing(Holiday::from));
        save(caller, store, HOLIDAYS, list);
        audit.add(null, caller.userId(), "setting", store, "HOLIDAY_CHANGED", old, wanted);
    }

    /** Chỉ Chủ sửa cài đặt (DOC-16 dòng 4). Khóa dòng cửa hàng để hai lần lưu cùng lúc không đè nhau. */
    private UUID lock(Caller caller) {
        caller.require(Permission.THRESHOLD, Action.UPDATE, null);
        return db.sql("SELECT id FROM store WHERE id = ? FOR UPDATE").param(accounts.storeOf(caller)).query(UUID.class).single();
    }

    AttendanceRules attendance(UUID store) {
        return json.convertValue(values(store), AttendanceRules.class);
    }

    Map<String, Object> values(UUID store) {
        var values = new TreeMap<String, Object>();
        RULES.forEach((key, rule) -> values.put(key, rule.initial()));
        db.sql("SELECT key, value::text FROM setting WHERE store_id = ? AND key <> ?").params(store, HOLIDAYS)
                .query((row, n) -> Map.entry(row.getString(1), read(row.getString(2), new TypeReference<Object>() {}))).list()
                .forEach(saved -> values.replace(saved.getKey(), saved.getValue()));
        return values;
    }

    private List<Holiday> holidays(UUID store) {
        return db.sql("SELECT value::text FROM setting WHERE store_id = ? AND key = ?").params(store, HOLIDAYS)
                .query(String.class).optional().map(text -> read(text, new TypeReference<List<Holiday>>() {})).orElse(List.of());
    }

    private String shopName(UUID store) {
        return db.sql("SELECT name FROM store WHERE id = ?").param(store).query(String.class).single();
    }

    private Map<UUID, String> addresses(UUID store) {
        var addresses = new LinkedHashMap<UUID, String>();
        db.sql("SELECT id, coalesce(address, '') AS address FROM branch WHERE store_id = ? AND is_active ORDER BY kind, name")
                .param(store).query(Address.class).list().forEach(a -> addresses.put(a.id(), a.address()));
        return addresses;
    }

    private void save(Caller caller, UUID store, String key, Object value) {
        try {
            db.sql("""
                    INSERT INTO setting (store_id, key, value, updated_by, updated_at) VALUES (?, ?, ?::jsonb, ?, ?)
                    ON CONFLICT (store_id, key) DO UPDATE
                    SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at""")
                    .params(store, key, json.writeValueAsString(value), caller.userId(), Timestamp.from(clock.instant())).update();
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private <T> T read(String text, TypeReference<T> type) {
        try {
            return json.readValue(text, type);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }

    private static Map.Entry<String, Rule> number(String key, int initial, int min, int max) {
        return Map.entry(key, new Rule(initial, min, max));
    }

    private static Map.Entry<String, Rule> flag(String key, boolean initial) {
        return Map.entry(key, new Rule(initial, 0, 0));
    }

    private static ApiException invalid(String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "SETTING_INVALID", message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy.");
    }
}
