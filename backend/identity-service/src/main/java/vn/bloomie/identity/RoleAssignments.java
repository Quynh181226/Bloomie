package vn.bloomie.identity;

import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.Role;

/** Gán vai trò theo từng nơi (FR-SYS-07). */
@Service
class RoleAssignments {
    record Assignment(Role role, UUID branchId) {}

    record Holder(UUID userId, String name, List<Assignment> roles) {}

    private record Row(UUID userId, String name, Role role, UUID branchId) {}

    private final JdbcClient db;
    private final Accounts accounts;
    private final Sessions sessions;
    private final AuditLog audit;

    RoleAssignments(JdbcClient db, Accounts accounts, Sessions sessions, AuditLog audit) {
        this.db = db;
        this.accounts = accounts;
        this.sessions = sessions;
        this.audit = audit;
    }

    /** Người còn tài khoản, kèm vai trò ở từng nơi (W-99). */
    List<Holder> holders(Caller caller) {
        caller.require(Permission.ROLE_ASSIGNMENT, Action.VIEW, null);
        var rows = db.sql("""
                SELECT u.id AS user_id, coalesce(e.full_name, u.phone) AS name, r.code AS role, ur.branch_id
                FROM app_user u JOIN user_role ur ON ur.user_id = u.id JOIN role r ON r.id = ur.role_id
                LEFT JOIN employee e ON e.user_id = u.id
                WHERE u.store_id = ? AND u.status = 'active' ORDER BY length(e.code), e.code, u.id, r.code""")
                .param(accounts.storeOf(caller)).query(Row.class).list();
        return rows.stream().map(Row::userId).distinct().map(id -> {
            var own = rows.stream().filter(row -> row.userId().equals(id)).toList();
            return new Holder(id, own.getFirst().name(), own.stream().map(row -> new Assignment(row.role(), row.branchId())).toList());
        }).toList();
    }

    @Transactional
    void replace(Caller caller, UUID userId, List<Assignment> wanted) {
        caller.require(Permission.ROLE_ASSIGNMENT, Action.UPDATE, null);
        var storeId = accounts.byId(caller.userId()).orElseThrow().storeId();
        // Khóa dòng tài khoản để hai lần gán cùng lúc không trộn vào nhau.
        db.sql("SELECT id FROM app_user WHERE id = ? AND store_id = ? FOR UPDATE").params(userId, storeId)
                .query(UUID.class).optional().orElseThrow(RoleAssignments::notFound);
        if (userId.equals(caller.userId()) && wanted.stream().noneMatch(a -> a.role() == Role.OWNER)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "OWNER_REQUIRED", "Bạn không thể tự bỏ vai trò Chủ của mình.");
        }

        var before = db.sql("SELECT r.code AS role, ur.branch_id FROM user_role ur JOIN role r ON r.id = ur.role_id WHERE ur.user_id = ?")
                .param(userId).query(Assignment.class).list();
        db.sql("DELETE FROM user_role WHERE user_id = ?").param(userId).update();
        for (var a : new LinkedHashSet<>(wanted)) add(userId, storeId, a);
        sessions.endAll(userId); // Quyền mới có hiệu lực ngay ở lần làm mới phiên.
        audit.add(null, caller.userId(), "app_user", userId, "ROLES_CHANGED", sorted(before), sorted(wanted));
    }

    /** Thêm một vai trò, không kiểm quyền: nơi gọi phải kiểm trước và đang mở giao dịch. */
    void add(UUID userId, UUID storeId, Assignment a) {
        var added = db.sql("""
                INSERT INTO user_role (user_id, role_id, branch_id)
                SELECT ?, r.id, b.id FROM role r JOIN branch b ON b.store_id = r.store_id
                WHERE r.store_id = ? AND r.code = ? AND b.id = ? AND b.is_active""")
                .params(userId, storeId, a.role().name(), a.branchId()).update();
        if (added == 0) throw notFound();
    }

    private static List<Assignment> sorted(List<Assignment> list) {
        return list.stream().distinct().sorted(Comparator.comparing(Assignment::role).thenComparing(Assignment::branchId)).toList();
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy.");
    }
}
