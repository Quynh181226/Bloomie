package vn.bloomie.identity;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;

@Repository
class Accounts {
    static final int MAX_FAILURES = 5;

    record Account(UUID id, UUID storeId, String passwordHash, String status, boolean mustSetPassword) {
        boolean active() {
            return "active".equals(status);
        }
    }

    record Grant(Role role, UUID branchId, String branchName, String branchKind) {}

    record Place(UUID id, String name, String kind) {}

    record Profile(UUID id, String phone, String email, UUID employeeId, String employeeCode, String name,
                   boolean mustSetPassword) {}

    record Failure(int count, Instant lockedUntil) {}

    private final JdbcClient db;

    Accounts(JdbcClient db) {
        this.db = db;
    }

    /** Bỏ dấu cách, dấu chấm trong số điện thoại; email về chữ thường. Giống cleanAccount ở frontend. */
    static String clean(String login) {
        var value = login.strip();
        return value.contains("@") ? value.toLowerCase(Locale.ROOT)
                : value.replaceAll("[\\s.-]", "").replaceFirst("^\\+84", "0");
    }

    Optional<Account> byLogin(String cleaned) {
        return db.sql("SELECT id, store_id, password_hash, status, must_set_password FROM app_user WHERE phone = :login OR lower(email) = :login")
                .param("login", cleaned).query(Account.class).optional();
    }

    Optional<Account> byId(UUID id) {
        return db.sql("SELECT id, store_id, password_hash, status, must_set_password FROM app_user WHERE id = ?")
                .param(id).query(Account.class).optional();
    }

    UUID storeOf(Caller caller) {
        return byId(caller.userId()).orElseThrow(Caller::forbidden).storeId();
    }

    List<Grant> grants(UUID userId) {
        return db.sql("""
                SELECT r.code AS role, b.id AS branch_id, b.name AS branch_name, b.kind AS branch_kind
                FROM user_role ur JOIN role r ON r.id = ur.role_id JOIN branch b ON b.id = ur.branch_id
                WHERE ur.user_id = ? AND b.is_active ORDER BY b.kind, b.name, r.code""")
                .param(userId).query(Grant.class).list();
    }

    /** Nơi được xem: Chủ thấy mọi nơi, người khác chỉ nơi mình làm, nơi chính đứng đầu (FR-SYS-16). */
    List<Place> places(UUID userId) {
        return db.sql("""
                SELECT b.id, b.name, b.kind
                FROM app_user u JOIN branch b ON b.store_id = u.store_id LEFT JOIN employee e ON e.user_id = u.id
                WHERE u.id = ? AND b.is_active AND EXISTS (
                    SELECT FROM user_role ur JOIN role r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id AND (r.code = 'OWNER' OR ur.branch_id = b.id))
                ORDER BY EXISTS (SELECT FROM user_role ur JOIN role r ON r.id = ur.role_id
                                 WHERE ur.user_id = u.id AND r.code = 'OWNER') OR b.id = e.branch_id DESC, b.kind, b.name""")
                .param(userId).query(Place.class).list();
    }

    Profile profile(UUID userId) {
        return db.sql("""
                SELECT u.id, u.phone, u.email, e.id AS employee_id, e.code AS employee_code, e.full_name AS name,
                       u.must_set_password
                FROM app_user u LEFT JOIN employee e ON e.user_id = u.id WHERE u.id = ?""")
                .param(userId).query(Profile.class).single();
    }

    Optional<Instant> lockedUntil(UUID id, Instant now) {
        return db.sql("SELECT locked_until FROM app_user WHERE id = ? AND locked_until > ?")
                .params(id, Timestamp.from(now)).query(Timestamp.class).optional().map(Timestamp::toInstant);
    }

    /** Cộng một lần sai trong một câu lệnh, nên đoán song song vẫn đếm đủ. Trống nghĩa là đang khóa sẵn. */
    Optional<Failure> addFailure(UUID id, Instant now, Instant lockUntil) {
        return db.sql("""
                UPDATE app_user SET
                    failed_login_count = CASE WHEN locked_until IS NULL THEN failed_login_count + 1 ELSE 1 END,
                    locked_until = CASE WHEN locked_until IS NULL AND failed_login_count + 1 >= :max THEN CAST(:until AS timestamptz) END
                WHERE id = :id AND (locked_until IS NULL OR locked_until <= :now)
                RETURNING failed_login_count, locked_until""")
                .param("max", MAX_FAILURES).param("until", Timestamp.from(lockUntil))
                .param("id", id).param("now", Timestamp.from(now))
                .query((row, n) -> new Failure(row.getInt(1),
                        row.getTimestamp(2) == null ? null : row.getTimestamp(2).toInstant())).optional();
    }

    /** Trả false nếu tài khoản vừa bị khóa trong lúc đang kiểm mật khẩu. */
    boolean clearFailures(UUID id, Instant now) {
        return db.sql("""
                UPDATE app_user SET failed_login_count = 0, locked_until = NULL
                WHERE id = ? AND (locked_until IS NULL OR locked_until <= ?)""")
                .params(id, Timestamp.from(now)).update() == 1;
    }
}
