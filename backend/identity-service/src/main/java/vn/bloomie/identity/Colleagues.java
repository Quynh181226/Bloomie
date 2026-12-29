package vn.bloomie.identity;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;
import vn.bloomie.security.TokenUse;

/**
 * Tên những người làm ở một nơi, ai làm ở đó cũng xem được. Service khác gọi bằng chính token của người đang dùng,
 * vì không đọc được schema này (ADR-004). Không có số điện thoại, email hay lương.
 */
@RestController
class Colleagues {
    /**
     * @param homePlace nơi làm chính, null khi chính là nơi đang hỏi
     * @param working   người đã nghỉ vẫn có tên để đọc lại việc cũ
     * @param manager   là Quản lý ở nơi đang hỏi, để service khác biết báo cho ai
     */
    record Colleague(UUID id, UUID userId, String name, Employees.EmploymentType employmentType, String homePlace, boolean working,
                     boolean manager) {}

    private final JdbcClient db;

    Colleagues(JdbcClient db) {
        this.db = db;
    }

    @GetMapping("/v1/branches/{branchId}/people")
    List<Colleague> at(@PathVariable UUID branchId) {
        var caller = Caller.current();
        var allowed = caller.use() == TokenUse.DEVICE ? branchId.equals(caller.branchId())
                : caller.roles().containsKey(Role.OWNER)
                || caller.roles().values().stream().anyMatch(places -> places.contains(branchId));
        if (!allowed) throw Caller.forbidden();
        var known = db.sql("""
                SELECT EXISTS (SELECT FROM branch b WHERE b.id = :branch AND (CAST(:user AS uuid) IS NULL
                               OR b.store_id = (SELECT store_id FROM app_user WHERE id = :user)))""")
                .param("branch", branchId).param("user", caller.userId()).query(Boolean.class).single();
        if (!known) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy.");
        return db.sql("""
                SELECT e.id, e.user_id, e.full_name AS name, e.employment_type,
                       CASE WHEN e.branch_id <> :branch THEN home.name END AS home_place, e.status = 'working' AS working,
                       EXISTS (SELECT FROM user_role ur JOIN role r ON r.id = ur.role_id
                               WHERE ur.user_id = e.user_id AND ur.branch_id = :branch AND r.code = 'MANAGER') AS manager
                FROM employee e JOIN branch home ON home.id = e.branch_id
                WHERE EXISTS (SELECT FROM user_role ur JOIN role r ON r.id = ur.role_id
                              WHERE ur.user_id = e.user_id AND ur.branch_id = :branch AND r.code <> 'OWNER')
                ORDER BY e.employment_type, length(e.code), e.code""")
                .param("branch", branchId).query(Colleague.class).list();
    }
}
