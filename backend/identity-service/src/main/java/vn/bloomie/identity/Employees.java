package vn.bloomie.identity;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Supplier;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.bloomie.identity.RoleAssignments.Assignment;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.Role;

/**
 * Hồ sơ nhân viên cùng tài khoản đăng nhập (US-HR-01, W-70). Mức lương không có ở đây: chỉ Chủ xem được (D-070),
 * nằm ở payroll-service.
 */
@Service
class Employees {
    enum EmploymentType { FULL_TIME, PART_TIME }

    enum Status { ACTIVE, INACTIVE }

    /**
     * @param role         vai trò cao nhất đang giữ
     * @param severalRoles giữ hơn một vai trò hoặc làm nhiều nơi, chỉ đổi được ở W-99
     */
    record Employee(UUID id, UUID userId, String code, String fullName, String phone, String email,
                    EmploymentType employmentType, LocalDate startDate, LocalDate endDate, Status status,
                    UUID branchId, String branchName, String branchKind, Role role, boolean severalRoles) {}

    record NewEmployee(String fullName, String phone, String email, EmploymentType employmentType, LocalDate startDate,
                       Role role, UUID branchId) {}

    record Change(String fullName, String phone, String email, EmploymentType employmentType, Role role, UUID branchId) {}

    /** Mã PIN và mật khẩu tạm chỉ có trong câu trả lời này, sau đó không xem lại được. */
    record Added(Employee employee, String pin, String temporaryPassword) {}

    private static final String SELECT = """
            SELECT e.id, e.user_id, e.code, e.full_name, u.phone, u.email, e.employment_type, e.start_date, e.end_date,
                   CASE e.status WHEN 'working' THEN 'ACTIVE' ELSE 'INACTIVE' END AS status,
                   b.id AS branch_id, b.name AS branch_name, b.kind AS branch_kind,
                   CASE WHEN 'OWNER' = ANY (held.roles) THEN 'OWNER' WHEN 'MANAGER' = ANY (held.roles) THEN 'MANAGER'
                        ELSE 'STAFF' END AS role,
                   cardinality(held.roles) > 1 AS several_roles
            FROM employee e JOIN app_user u ON u.id = e.user_id JOIN branch b ON b.id = e.branch_id
            CROSS JOIN LATERAL (SELECT ARRAY(SELECT r.code::text FROM user_role ur JOIN role r ON r.id = ur.role_id
                                             WHERE ur.user_id = u.id) AS roles) held
            WHERE u.store_id = :store""";

    /** Khóa giữ chỗ khi cấp mã nhân viên, để hai người lưu cùng lúc không nhận cùng một mã. */
    private static final int CODE_LOCK = 7001;

    private final JdbcClient db;
    private final Accounts accounts;
    private final RoleAssignments assignments;
    private final Sessions sessions;
    private final Pins pins;
    private final PasswordEncoder encoder;
    private final AuditLog audit;
    private final TransactionTemplate tx;

    Employees(JdbcClient db, Accounts accounts, RoleAssignments assignments, Sessions sessions, Pins pins,
              PasswordEncoder encoder, AuditLog audit, TransactionTemplate tx) {
        this.db = db;
        this.accounts = accounts;
        this.assignments = assignments;
        this.sessions = sessions;
        this.pins = pins;
        this.encoder = encoder;
        this.audit = audit;
        this.tx = tx;
    }

    /** Chủ thấy mọi người. Quản lý thấy người có nơi làm chính ở nơi mình phụ trách, không thấy Chủ. */
    List<Employee> visibleTo(Caller caller) {
        var store = storeOf(caller);
        var places = db.sql("SELECT id FROM branch WHERE store_id = ?").param(store).query(UUID.class).list();
        if (places.stream().noneMatch(place -> maySee(caller, place))) throw Caller.forbidden();
        return db.sql(SELECT + " ORDER BY length(e.code), e.code").param("store", store).query(Employee.class).list().stream()
                .filter(e -> maySee(caller, e.branchId()) && (e.role() != Role.OWNER || maySee(caller, null)))
                .toList();
    }

    private static boolean maySee(Caller caller, UUID branch) {
        return caller.can(Permission.EMPLOYEE_PROFILE, Action.VIEW, branch);
    }

    /** Quản lý chỉ thêm Nhân viên ở nơi mình phụ trách, vai trò khác do Chủ thêm (D-080). */
    Added add(Caller caller, NewEmployee wanted) {
        caller.require(Permission.EMPLOYEE_PROFILE, Action.CREATE, wanted.branchId());
        caller.require(Permission.ROLE_ASSIGNMENT, Action.CREATE, wanted.branchId());
        if (wanted.role() != Role.STAFF) caller.require(Permission.ROLE_ASSIGNMENT, Action.UPDATE, null);

        var store = storeOf(caller);
        var phone = phone(wanted.phone());
        var password = Tokens.temporaryPassword();
        var hash = encoder.encode(password);
        var id = UUID.randomUUID();
        refusingTaken(() -> tx.execute(status -> {
            var user = UUID.randomUUID();
            db.sql("""
                    INSERT INTO app_user (id, store_id, phone, email, password_hash, status, must_set_password)
                    VALUES (?, ?, ?, ?, ?, 'active', true)""")
                    .params(user, store, phone, Accounts.clean(wanted.email()), hash).update();
            assignments.add(user, store, new Assignment(wanted.role(), wanted.branchId()));
            db.sql("""
                    INSERT INTO employee (id, user_id, branch_id, code, full_name, employment_type, start_date, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, 'working')""")
                    .params(id, user, wanted.branchId(), nextCode(), wanted.fullName().strip(),
                            wanted.employmentType().name(), wanted.startDate()).update();
            audit.add(wanted.branchId(), caller.userId(), "employee", id, "EMPLOYEE_CREATED", null, wanted);
            return id;
        }));
        // Cấp PIN sau khi đã lưu: trùng mã thì phải thử lại, mà lỗi trùng làm hỏng cả giao dịch đang mở.
        return new Added(find(store, id), pins.issueFor(caller.userId(), id), password);
    }

    private String nextCode() {
        db.sql("SELECT pg_advisory_xact_lock(?)").param(CODE_LOCK).query().singleRow();
        var last = db.sql("SELECT coalesce(max(substr(code, 3)::int), 0) FROM employee WHERE code ~ '^NV[0-9]+$'")
                .query(Integer.class).single();
        return "NV%03d".formatted(last + 1);
    }

    void change(Caller caller, UUID id, Change wanted) {
        var before = manageable(caller, id);
        var phone = phone(wanted.phone());
        var email = Accounts.clean(wanted.email());
        var name = wanted.fullName().strip();
        refusingTaken(() -> tx.execute(status -> {
            if (wanted.role() != before.role() || !wanted.branchId().equals(before.branchId())) {
                caller.require(Permission.ROLE_ASSIGNMENT, Action.UPDATE, null);
                if (before.severalRoles()) {
                    throw refused("SEVERAL_ROLES", "Người này giữ nhiều vai trò, bạn đổi ở phần Vai trò và quyền.");
                }
                assignments.replace(caller, before.userId(), List.of(new Assignment(wanted.role(), wanted.branchId())));
            }
            db.sql("UPDATE app_user SET phone = ?, email = ? WHERE id = ?").params(phone, email, before.userId()).update();
            db.sql("UPDATE employee SET full_name = ?, employment_type = ?, branch_id = ? WHERE id = ?")
                    .params(name, wanted.employmentType().name(), wanted.branchId(), id).update();
            audit.add(before.branchId(), caller.userId(), "employee", id, "EMPLOYEE_UPDATED",
                    new Change(before.fullName(), before.phone(), before.email(), before.employmentType(), before.role(),
                            before.branchId()),
                    new Change(name, phone, email, wanted.employmentType(), wanted.role(), wanted.branchId()));
            return id;
        }));
    }

    /** FR-HR-02: khóa tài khoản và PIN ngay, hồ sơ và lịch sử vẫn giữ. */
    void leave(Caller caller, UUID id, LocalDate lastDay) {
        var who = manageable(caller, id);
        notYourself(caller, who);
        if (lastDay.isBefore(who.startDate())) throw refused("END_BEFORE_START", "Ngày nghỉ phải từ ngày vào làm trở đi.");
        tx.executeWithoutResult(status -> {
            var left = db.sql("UPDATE employee SET status = 'left', end_date = ?, pin_hmac = NULL WHERE id = ? AND status = 'working'")
                    .params(lastDay, id).update();
            if (left == 0) throw notFound();
            db.sql("UPDATE app_user SET status = 'disabled' WHERE id = ?").param(who.userId()).update();
            sessions.endAll(who.userId());
            audit.add(who.branchId(), caller.userId(), "employee", id, "EMPLOYEE_LEFT", null, Map.of("lastDay", lastDay));
        });
    }

    /** Trả mật khẩu tạm, chỉ hiện một lần. Sửa tài khoản người khác là việc của Chủ (DOC-16 dòng 1). */
    String resetPassword(Caller caller, UUID id) {
        var who = manageable(caller, id);
        caller.require(Permission.ACCOUNT, Action.UPDATE, who.branchId());
        notYourself(caller, who);
        var password = Tokens.temporaryPassword();
        var hash = encoder.encode(password);
        tx.executeWithoutResult(status -> {
            db.sql("""
                    UPDATE app_user SET password_hash = ?, must_set_password = true, failed_login_count = 0, locked_until = NULL
                    WHERE id = ?""").params(hash, who.userId()).update();
            sessions.endAll(who.userId());
            audit.add(who.branchId(), caller.userId(), "employee", id, "PASSWORD_RESET", null, null);
        });
        return password;
    }

    String newPin(Caller caller, UUID id) {
        manageable(caller, id);
        return pins.issueFor(caller.userId(), id);
    }

    /** Người đang làm mà người gọi được sửa. Hồ sơ, PIN của Quản lý và Chủ thì chỉ Chủ đụng được. */
    private Employee manageable(Caller caller, UUID id) {
        var who = find(storeOf(caller), id);
        caller.require(Permission.EMPLOYEE_PROFILE, Action.UPDATE, who.branchId());
        if (who.role() != Role.STAFF) caller.require(Permission.ROLE_ASSIGNMENT, Action.UPDATE, null);
        if (who.status() != Status.ACTIVE) throw notFound();
        return who;
    }

    private Employee find(UUID store, UUID id) {
        return db.sql(SELECT + " AND e.id = :id").param("store", store).param("id", id)
                .query(Employee.class).optional().orElseThrow(Employees::notFound);
    }

    private UUID storeOf(Caller caller) {
        return accounts.byId(caller.userId()).orElseThrow(Caller::forbidden).storeId();
    }

    private static String phone(String typed) {
        var phone = Accounts.clean(typed);
        if (!phone.matches("0\\d{9}")) throw refused("PHONE_INVALID", "Số điện thoại gồm 10 số, bắt đầu bằng 0.");
        return phone;
    }

    private static void refusingTaken(Supplier<UUID> work) {
        try {
            work.get();
        } catch (DuplicateKeyException e) {
            var reason = String.valueOf(e.getMessage());
            if (reason.contains("app_user_phone_key")) throw refused("PHONE_TAKEN", "Số điện thoại này đã có người dùng.");
            if (reason.contains("app_user_email_key")) throw refused("EMAIL_TAKEN", "Email này đã có người dùng.");
            throw e;
        }
    }

    private static void notYourself(Caller caller, Employee who) {
        if (who.userId().equals(caller.userId())) throw refused("NOT_YOURSELF", "Bạn không tự làm việc này với tài khoản của mình được.");
    }

    private static ApiException refused(String code, String message) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy nhân viên.");
    }
}
