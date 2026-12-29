package vn.bloomie.identity;

import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Role;

/**
 * DỮ LIỆU GIẢ để chạy thử, chỉ có khi bật profile `demo`. Người, số điện thoại, email đều không có thật,
 * giống frontend/src/mocks/accounts.ts. Mật khẩu chung lấy từ biến DEMO_PASSWORD.
 */
@Component
@Profile("demo")
class DemoData implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoData.class);

    private record Person(String code, String name, String email, Role role, String place) {}

    private static final Map<String, String> PLACES = Map.of(
            "Cửa hàng 1", "STORE", "Cửa hàng 2", "STORE", "Cửa hàng 3", "STORE", "Kho tổng", "WAREHOUSE");

    private static final List<Person> PEOPLE = List.of(
            new Person("NV001", "Lê Thị Hà", "ha@bloomie.example", Role.OWNER, "Cửa hàng 1"),
            new Person("NV002", "Ngô Thanh Tùng", "tung@bloomie.example", Role.MANAGER, "Cửa hàng 1"),
            new Person("NV003", "Phạm Thảo Vy", "vy@bloomie.example", Role.STAFF, "Cửa hàng 1"),
            new Person("NV004", "Đỗ Minh Quân", "quan@bloomie.example", Role.STAFF, "Kho tổng"),
            new Person("NV005", "Nguyễn Thảo", "thao@bloomie.example", Role.STAFF, "Cửa hàng 2"));
    /** Địa chỉ mẫu, website hiện cho khách. */
    private static final Map<String, String> ADDRESSES = Map.of("Cửa hàng 1", "Số 12 đường Mẫu 1, Hà Nội", "Cửa hàng 2", "Số 34 đường Mẫu 2, Hà Nội",
            "Cửa hàng 3", "Số 56 đường Mẫu 3, Hà Nội");

    private final JdbcClient db;
    private final PasswordEncoder passwords;
    private final Clock clock;
    private final String password;

    DemoData(JdbcClient db, PasswordEncoder passwords, Clock clock, @Value("${DEMO_PASSWORD}") String password) {
        this.db = db;
        this.passwords = passwords;
        this.clock = clock;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // Đã có dữ liệu thì không đụng vào.
        if (db.sql("SELECT EXISTS (SELECT FROM store)").query(Boolean.class).single()) return;
        var store = fixedId("Bloomie");
        db.sql("INSERT INTO store (id, name, created_at) VALUES (?, 'Bloomie', ?)")
                .params(store, Timestamp.from(clock.instant())).update();
        var places = new HashMap<String, UUID>();
        PLACES.forEach((name, kind) -> {
            places.put(name, fixedId(name));
            db.sql("INSERT INTO branch (id, store_id, name, kind, address) VALUES (?, ?, ?, ?, ?)")
                    .params(Arrays.asList(places.get(name), store, name, kind, ADDRESSES.get(name))).update();
        });
        var roles = new EnumMap<Role, UUID>(Role.class);
        Map.of(Role.OWNER, "Chủ", Role.MANAGER, "Quản lý", Role.STAFF, "Nhân viên").forEach((role, name) -> {
            roles.put(role, UUID.randomUUID());
            db.sql("INSERT INTO role (id, store_id, code, name, is_system) VALUES (?, ?, ?, ?, true)")
                    .params(roles.get(role), store, role.name(), name).update();
        });
        var phone = 900_000_000;
        for (var p : PEOPLE) {
            var user = fixedId("user " + p.code());
            var place = places.get(p.place());
            db.sql("INSERT INTO app_user (id, store_id, phone, email, password_hash, status) VALUES (?, ?, ?, ?, ?, 'active')")
                    .params(user, store, "0" + ++phone, p.email(), passwords.encode(password)).update();
            db.sql("INSERT INTO user_role (user_id, role_id, branch_id) VALUES (?, ?, ?)")
                    .params(user, roles.get(p.role()), place).update();
            db.sql("""
                    INSERT INTO employee (id, user_id, branch_id, code, full_name, employment_type, start_date, status)
                    VALUES (?, ?, ?, ?, ?, 'FULL_TIME', ?, 'working')""")
                    .params(fixedId(p.code()), user, place, p.code(), p.name(), LocalDate.of(2026, 12, 1)).update();
        }
        log.warn("Demo accounts created. Do not use the demo profile with real data.");
    }

    /** Mã cố định theo tên, để dữ liệu mẫu của commerce-service và workforce-service trỏ đúng cửa hàng, đúng người. */
    private static UUID fixedId(String name) {
        return UUID.nameUUIDFromBytes(("bloomie-demo/" + name).getBytes(StandardCharsets.UTF_8));
    }
}
